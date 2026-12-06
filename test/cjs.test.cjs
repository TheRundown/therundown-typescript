"use strict";
// Tests the CommonJS build by loading it with require(), the way a CommonJS app would.
const assert = require("node:assert/strict");
const { after, describe, it } = require("node:test");

const names = ["THERUNDOWN_API_KEY", "RUNDOWN_KEY"];
const saved = {};
for (const name of names) {
  saved[name] = process.env[name];
  delete process.env[name];
}
after(() => {
  for (const name of names) {
    if (saved[name] === undefined) {
      delete process.env[name];
    } else {
      process.env[name] = saved[name];
    }
  }
});

const sdk = require("../dist/cjs/index.js");

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

describe("require('../dist/cjs/index.js')", () => {
  it("loads without a syntax error", () => {
    assert.equal(typeof sdk, "object");
  });

  it("exports a working TheRundown class", async () => {
    const calls = [];
    const client = new sdk.TheRundown({
      apiKey: "test-key-123",
      fetch: async (url, init) => {
        calls.push({ url, init });
        return json({ sports: [{ sport_id: 4 }] });
      },
    });
    assert.equal(client.hasApiKey, true);
    const result = await client.sports.list();
    assert.deepEqual(result.data, { sports: [{ sport_id: 4 }] });
    assert.equal(result.response.status, 200);
    assert.equal(calls.length, 1);
    assert.equal(new URL(calls[0].url).pathname, "/api/v2/sports");
    assert.equal(new Headers(calls[0].init.headers).get("X-TheRundown-Key"), "test-key-123");
  });

  it("exports the default and VERSION", () => {
    assert.equal(sdk.default, sdk.TheRundown);
    assert.match(sdk.VERSION, /^\d+\.\d+\.\d+/);
    assert.equal(sdk.VERSION, require("../package.json").version);
  });

  it("exports the error classes and they work with instanceof", async () => {
    for (const name of [
      "TheRundownError",
      "APIError",
      "AuthenticationError",
      "RateLimitError",
      "MissingAPIKeyError",
      "StreamClosedError",
    ]) {
      assert.equal(typeof sdk[name], "function", name);
    }
    const client = new sdk.TheRundown({
      apiKey: "test-key-123",
      maxRetries: 0,
      fetch: async () => json({ message: "bad key" }, 401),
    });
    await assert.rejects(client.sports.list(), (error) => {
      assert.ok(error instanceof sdk.AuthenticationError);
      assert.ok(error instanceof sdk.APIError);
      assert.ok(error instanceof sdk.TheRundownError);
      return true;
    });
    const keyless = new sdk.TheRundown({ fetch: async () => json({}) });
    await assert.rejects(keyless.events.get("e1"), sdk.MissingAPIKeyError);
  });

  it("exports the same names as the ESM build", async () => {
    const esm = await import("../dist/esm/index.js");
    assert.deepEqual(Object.keys(sdk).sort(), Object.keys(esm).sort());
  });
});
