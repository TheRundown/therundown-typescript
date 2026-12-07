import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, describe, it } from "node:test";
import { MissingAPIKeyError, TheRundown } from "../dist/esm/index.js";
import { KEY, isolateKeyEnv, jsonResponse, recorder } from "./helpers.mjs";

const operations = JSON.parse(readFileSync(new URL("./operations.json", import.meta.url), "utf8"));
const fixture = (id) =>
  JSON.parse(readFileSync(new URL(`./fixtures/${id}.json`, import.meta.url), "utf8"));

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

function resolveCall(client, call) {
  const parts = call.split(".");
  const method = parts.pop();
  let owner = client;
  for (const part of parts) {
    owner = owner[part];
    assert.ok(owner, `resource ${part} of ${call} exists`);
  }
  return { owner, method };
}

function buildArgs(op) {
  const args = op.pathArgs.map((arg) => arg.value);
  if (op.hasBody) {
    args.push(op.body);
  }
  const params = {};
  for (const arg of op.queryArgs) {
    params[arg.option] = arg.value;
  }
  if (op.queryArgs.length > 0) {
    args.push(params);
  }
  return args;
}

describe("operations.json", () => {
  it("has 82 rows with unique operation ids and calls", () => {
    assert.equal(operations.length, 82);
    assert.equal(new Set(operations.map((op) => op.operationId)).size, 82);
    assert.equal(new Set(operations.map((op) => op.call)).size, 82);
  });

  it("resolves every call to a function on the client", () => {
    const client = new TheRundown({ apiKey: KEY });
    for (const op of operations) {
      const { owner, method } = resolveCall(client, op.call);
      assert.equal(typeof owner[method], "function", `${op.call} is a function`);
    }
  });

  it("gives every paged operation an All method", () => {
    const client = new TheRundown({ apiKey: KEY });
    const paged = operations.filter((op) => op.paged);
    assert.ok(paged.length > 0);
    for (const op of operations) {
      const { owner, method } = resolveCall(client, op.call);
      if (op.paged) {
        assert.equal(typeof owner[`${method}All`], "function", `${op.call}All`);
      }
    }
  });
});

describe("request contract", () => {
  for (const op of operations) {
    it(`${op.call} (${op.httpMethod} ${op.expectedPath})`, async () => {
      const data = fixture(op.operationId);
      const rec = recorder(() => jsonResponse(data));
      const client = new TheRundown({ apiKey: KEY, fetch: rec.fetch });
      const { owner, method } = resolveCall(client, op.call);
      const result = await owner[method](...buildArgs(op));

      assert.equal(rec.calls.length, 1);
      const call = rec.calls[0];
      assert.equal(call.method, op.httpMethod);
      assert.equal(call.parsed.pathname, op.expectedPath);
      assert.deepEqual([...call.parsed.searchParams.entries()], op.expectedQuery);
      assert.equal(call.headers.get("X-TheRundown-Key"), KEY);
      if (op.hasBody) {
        assert.deepEqual(JSON.parse(call.body), op.body);
        assert.equal(call.headers.get("Content-Type"), "application/json");
      } else {
        assert.equal(call.body, undefined);
      }
      assert.deepEqual(result.data, data);
      assert.equal(result.response.status, 200);
    });
  }
});

describe("keyless operations", () => {
  const keyless = operations.filter((op) => op.keyless);
  const keyed = operations.filter((op) => !op.keyless);

  it("splits the rows into both groups", () => {
    assert.ok(keyless.length > 0);
    assert.ok(keyed.length > 0);
    assert.equal(keyless.length + keyed.length, 82);
  });

  for (const op of keyless) {
    it(`${op.call} works without a key and sends none`, async () => {
      const rec = recorder(() => jsonResponse(fixture(op.operationId)));
      const client = new TheRundown({ fetch: rec.fetch });
      assert.equal(client.hasApiKey, false);
      const { owner, method } = resolveCall(client, op.call);
      const result = await owner[method](...buildArgs(op));
      assert.equal(result.response.status, 200);
      assert.equal(rec.calls.length, 1);
      assert.equal(rec.calls[0].headers.get("X-TheRundown-Key"), null);
      assert.equal(rec.calls[0].parsed.searchParams.has("key"), false);
    });
  }

  for (const op of keyed) {
    it(`${op.call} rejects without a key and never calls fetch`, async () => {
      const rec = recorder(() => jsonResponse(fixture(op.operationId)));
      const client = new TheRundown({ fetch: rec.fetch });
      const { owner, method } = resolveCall(client, op.call);
      await assert.rejects(
        async () => owner[method](...buildArgs(op)),
        (error) => error instanceof MissingAPIKeyError,
      );
      assert.equal(rec.calls.length, 0);
    });
  }
});
