// Every API operation against the table in operations.json.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { KEY, api } from "./helpers.mjs";

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));

for (const op of read("./operations.json")) {
  test(`${op.call} (${op.httpMethod} ${op.expectedPath})`, async () => {
    const answer = read(`./fixtures/${op.operationId}.json`);
    const args = op.pathArgs.map(({ value }) => value);
    if (op.hasBody) {
      args.push(op.body);
    }
    if (op.queryArgs.length > 0) {
      args.push(Object.fromEntries(op.queryArgs.map(({ option, value }) => [option, value])));
    }
    const names = op.call.split(".");
    const method = names.pop();
    const call = (client) =>
      names
        .reduce((owner, name) => owner[name], client)
        [method](...args, {
          headers: { "X-Mark": "1" },
        });

    const { client, calls } = api([[200, answer]]);
    const { data } = await call(client);
    assert.deepEqual(data, answer);
    const [{ url, init, headers }] = calls;
    const { pathname, searchParams } = new URL(url);
    assert.deepEqual([init.method, pathname], [op.httpMethod, op.expectedPath]);
    assert.deepEqual([...searchParams], op.expectedQuery);
    assert.deepEqual(JSON.parse(init.body ?? "null"), op.body);
    assert.deepEqual(
      ["X-Mark", "X-TheRundown-Key", "Accept", "Content-Type"].map((name) => headers.get(name)),
      ["1", KEY, "application/json", op.hasBody ? "application/json" : null],
    );

    const keyless = api([[200, answer]], { apiKey: undefined });
    if (op.keyless) {
      await call(keyless.client);
      assert.equal(keyless.calls[0].headers.get("X-TheRundown-Key"), null);
    } else {
      await assert.rejects(call(keyless.client), { name: "MissingAPIKeyError" });
      assert.equal(keyless.calls.length, 0);
    }
  });
}
