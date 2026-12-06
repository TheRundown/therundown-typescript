import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { inspect } from "node:util";
import {
  InvalidArgumentError,
  MissingAPIKeyError,
  TheRundown,
  VERSION,
} from "../dist/esm/index.js";
import { KEY, clientWith, isolateKeyEnv, jsonResponse, recorder, withEnv } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const ok = () => jsonResponse({ sports: [] });
const rejectsInvalid = (fn) => assert.throws(fn, (error) => error instanceof InvalidArgumentError);

describe("constructor validation", () => {
  it("rejects an unknown option", () => {
    assert.throws(
      () => new TheRundown({ apiKey: KEY, apikey: KEY }),
      (error) =>
        error instanceof InvalidArgumentError && /unknown option "apikey"/.test(error.message),
    );
  });

  it("rejects a non-object options argument", () => {
    rejectsInvalid(() => new TheRundown("nope"));
    rejectsInvalid(() => new TheRundown(null));
  });

  it("accepts auth header and query, rejects anything else", () => {
    new TheRundown({ apiKey: KEY, auth: "header" });
    new TheRundown({ apiKey: KEY, auth: "query" });
    rejectsInvalid(() => new TheRundown({ apiKey: KEY, auth: "cookie" }));
    rejectsInvalid(() => new TheRundown({ apiKey: KEY, auth: "" }));
  });

  it("rejects a bad baseUrl", () => {
    for (const baseUrl of [
      "",
      "   ",
      "not a url",
      "ftp://therundown.io",
      "https://user:pass@therundown.io",
      "https://user@therundown.io",
      "https://therundown.io?x=1",
      "https://therundown.io/#frag",
      "https://therundown.io/?key=abc",
      42,
    ]) {
      rejectsInvalid(() => new TheRundown({ apiKey: KEY, baseUrl }));
    }
  });

  it("normalises a baseUrl: trailing slashes removed, path kept", () => {
    assert.equal(
      new TheRundown({ apiKey: KEY, baseUrl: "https://example.test/" }).baseUrl,
      "https://example.test",
    );
    assert.equal(
      new TheRundown({ apiKey: KEY, baseUrl: "https://example.test/proxy//" }).baseUrl,
      "https://example.test/proxy",
    );
    assert.equal(new TheRundown({ apiKey: KEY }).baseUrl, "https://therundown.io");
  });

  it("a baseUrl path prefix is used in requests", async () => {
    const { client, calls } = clientWith(ok, { baseUrl: "http://127.0.0.1:9/proxy/" });
    await client.sports.list();
    assert.equal(calls[0].parsed.pathname, "/proxy/api/v2/sports");
  });

  it("rejects a bad timeoutMs", () => {
    for (const timeoutMs of [0, -1, Number.NaN, Number.POSITIVE_INFINITY, "100", null]) {
      rejectsInvalid(() => new TheRundown({ apiKey: KEY, timeoutMs }));
    }
    new TheRundown({ apiKey: KEY, timeoutMs: 1 });
  });

  it("rejects a bad maxRetries", () => {
    for (const maxRetries of [-1, 1.5, 11, Number.NaN, "2", null]) {
      rejectsInvalid(() => new TheRundown({ apiKey: KEY, maxRetries }));
    }
    new TheRundown({ apiKey: KEY, maxRetries: 0 });
    new TheRundown({ apiKey: KEY, maxRetries: 10 });
  });

  it("rejects a non-function fetch", () => {
    rejectsInvalid(() => new TheRundown({ apiKey: KEY, fetch: "fetch" }));
    rejectsInvalid(() => new TheRundown({ apiKey: KEY, fetch: {} }));
  });

  it("rejects a blank or malformed key", () => {
    for (const apiKey of ["", "   ", "\t\n", "bad\nkey", "bad\u0000key", "caf€", 123, null]) {
      rejectsInvalid(() => new TheRundown({ apiKey }));
    }
  });

  it("trims whitespace around a key", async () => {
    const { client, calls } = clientWith(ok, { apiKey: `  ${KEY}  ` });
    await client.sports.list();
    assert.equal(calls[0].headers.get("X-TheRundown-Key"), KEY);
  });

  it("rejects bad headers and bad retry options", () => {
    rejectsInvalid(() => new TheRundown({ apiKey: KEY, headers: ["a"] }));
    rejectsInvalid(() => new TheRundown({ apiKey: KEY, headers: { a: 1 } }));
    rejectsInvalid(() => new TheRundown({ apiKey: KEY, headers: null }));
  });
});

describe("api key sources", () => {
  it("reads THERUNDOWN_API_KEY", async () => {
    await withEnv({ THERUNDOWN_API_KEY: "env-key-1" }, async () => {
      const rec = recorder(ok);
      const client = new TheRundown({ fetch: rec.fetch });
      assert.equal(client.hasApiKey, true);
      await client.sports.list();
      assert.equal(rec.calls[0].headers.get("X-TheRundown-Key"), "env-key-1");
    });
  });

  it("falls back to RUNDOWN_KEY", async () => {
    await withEnv({ RUNDOWN_KEY: "legacy-key-2" }, async () => {
      const rec = recorder(ok);
      const client = new TheRundown({ fetch: rec.fetch });
      await client.sports.list();
      assert.equal(rec.calls[0].headers.get("X-TheRundown-Key"), "legacy-key-2");
    });
  });

  it("prefers THERUNDOWN_API_KEY over RUNDOWN_KEY", async () => {
    await withEnv({ THERUNDOWN_API_KEY: "new-key", RUNDOWN_KEY: "old-key" }, async () => {
      const rec = recorder(ok);
      const client = new TheRundown({ fetch: rec.fetch });
      await client.sports.list();
      assert.equal(rec.calls[0].headers.get("X-TheRundown-Key"), "new-key");
    });
  });

  it("an explicit apiKey wins over the environment", async () => {
    await withEnv({ THERUNDOWN_API_KEY: "env-key", RUNDOWN_KEY: "legacy" }, async () => {
      const rec = recorder(ok);
      const client = new TheRundown({ apiKey: "explicit-key", fetch: rec.fetch });
      await client.sports.list();
      assert.equal(rec.calls[0].headers.get("X-TheRundown-Key"), "explicit-key");
    });
  });

  it("ignores blank environment values", async () => {
    await withEnv({ THERUNDOWN_API_KEY: "   ", RUNDOWN_KEY: "legacy-key" }, async () => {
      const rec = recorder(ok);
      const client = new TheRundown({ fetch: rec.fetch });
      await client.sports.list();
      assert.equal(rec.calls[0].headers.get("X-TheRundown-Key"), "legacy-key");
    });
  });

  it("hasApiKey reflects whether a key is set", async () => {
    await withEnv({}, async () => {
      assert.equal(new TheRundown().hasApiKey, false);
      assert.equal(new TheRundown({ apiKey: KEY }).hasApiKey, true);
    });
    await withEnv({ THERUNDOWN_API_KEY: "env-key" }, async () => {
      assert.equal(new TheRundown().hasApiKey, true);
    });
  });

  it("a keyed call without any key throws MissingAPIKeyError", async () => {
    await withEnv({}, async () => {
      const rec = recorder(ok);
      const client = new TheRundown({ fetch: rec.fetch });
      await assert.rejects(
        client.events.list(4, "2026-12-06"),
        (e) => e instanceof MissingAPIKeyError,
      );
      assert.equal(rec.calls.length, 0);
    });
  });
});

describe("authentication placement", () => {
  it("default auth sends the header and no key in the URL", async () => {
    const { client, calls } = clientWith(ok);
    await client.events.list(4, "2026-12-06");
    assert.equal(calls[0].headers.get("X-TheRundown-Key"), KEY);
    assert.equal(calls[0].parsed.searchParams.has("key"), false);
    assert.ok(!calls[0].url.includes(KEY));
  });

  it("auth query puts key= in the URL and sends no header", async () => {
    const { client, calls } = clientWith(ok, { auth: "query" });
    await client.events.list(4, "2026-12-06");
    assert.equal(calls[0].parsed.searchParams.get("key"), KEY);
    assert.equal(calls[0].headers.get("X-TheRundown-Key"), null);
  });

  it("auth query appends key after the other parameters", async () => {
    const { client, calls } = clientWith(ok, { auth: "query" });
    await client.events.list(4, "2026-12-06", { oddsFormat: "decimal" });
    const names = [...calls[0].parsed.searchParams.keys()];
    assert.equal(names[names.length - 1], "key");
    assert.ok(names.includes("odds_format"));
  });

  it("auth query uses ? when there are no other parameters", async () => {
    const { client, calls } = clientWith(ok, { auth: "query" });
    await client.reference.affiliates();
    assert.equal(calls[0].url, `https://therundown.io/api/v2/affiliates?key=${KEY}`);
  });

  it("percent-encodes a key in the query", async () => {
    const { client, calls } = clientWith(ok, { auth: "query", apiKey: "a&b=c d" });
    await client.sports.list();
    assert.equal(calls[0].parsed.searchParams.get("key"), "a&b=c d");
  });
});

describe("key secrecy", () => {
  const secret = "super-secret-key-98765";

  it("never appears in JSON, inspect or String output", () => {
    const client = new TheRundown({ apiKey: secret });
    assert.ok(!JSON.stringify(client).includes(secret));
    assert.ok(!inspect(client, { depth: 5 }).includes(secret));
    assert.ok(!inspect(client, { depth: 5, showHidden: true }).includes(secret));
    assert.ok(!String(client).includes(secret));
    assert.ok(!`${client}`.includes(secret));
  });

  it("is not an own or enumerable property of the client or its resources", () => {
    const client = new TheRundown({ apiKey: secret });
    const seen = new Set();
    const walk = (value, depth) => {
      if (depth > 4 || value === null || typeof value !== "object" || seen.has(value)) {
        return;
      }
      seen.add(value);
      for (const name of Reflect.ownKeys(value)) {
        const item = Object.getOwnPropertyDescriptor(value, name)?.value;
        assert.notEqual(item, secret, `property ${String(name)} must not hold the key`);
        walk(item, depth + 1);
      }
    };
    walk(client, 0);
  });

  it("toJSON exposes only baseUrl, auth and hasApiKey", () => {
    const client = new TheRundown({ apiKey: secret, auth: "query" });
    assert.deepEqual(JSON.parse(JSON.stringify(client)), {
      baseUrl: "https://therundown.io",
      auth: "query",
      hasApiKey: true,
    });
  });
});

describe("request headers", () => {
  it("sends Accept, User-Agent and redirect manual", async () => {
    const { client, calls } = clientWith(ok);
    await client.sports.list();
    assert.equal(calls[0].headers.get("Accept"), "application/json");
    assert.ok(calls[0].headers.get("User-Agent").startsWith("therundown-typescript/"));
    assert.equal(calls[0].headers.get("User-Agent"), `therundown-typescript/${VERSION}`);
    assert.equal(calls[0].init.redirect, "manual");
    assert.ok(calls[0].init.signal instanceof AbortSignal);
  });

  it("sends client level custom headers", async () => {
    const { client, calls } = clientWith(ok, { headers: { "X-Trace": "abc" } });
    await client.sports.list();
    assert.equal(calls[0].headers.get("X-Trace"), "abc");
  });

  it("sends per call headers and they override client headers", async () => {
    const { client, calls } = clientWith(ok, { headers: { "X-Trace": "client", "X-Keep": "yes" } });
    await client.sports.list({ headers: { "X-Trace": "call", "X-Extra": "1" } });
    assert.equal(calls[0].headers.get("X-Trace"), "call");
    assert.equal(calls[0].headers.get("X-Keep"), "yes");
    assert.equal(calls[0].headers.get("X-Extra"), "1");
  });

  it("a custom header cannot replace the API key header", async () => {
    const { client, calls } = clientWith(ok, { headers: { "X-TheRundown-Key": "other" } });
    await client.sports.list();
    assert.equal(calls[0].headers.get("X-TheRundown-Key"), KEY);
  });

  it("a custom User-Agent replaces the default", async () => {
    const { client, calls } = clientWith(ok, { headers: { "User-Agent": "my-app/2" } });
    await client.sports.list();
    assert.equal(calls[0].headers.get("User-Agent"), "my-app/2");
  });

  it("does not send a body or Content-Type on GET", async () => {
    const { client, calls } = clientWith(ok);
    await client.sports.list();
    assert.equal(calls[0].body, undefined);
    assert.equal(calls[0].headers.get("Content-Type"), null);
  });
});

describe("header names are case-insensitive", () => {
  it("a lowercase user-agent replaces the default User-Agent", async () => {
    const { client, calls } = clientWith(ok, { headers: { "user-agent": "my-app/2" } });
    await client.sports.list();
    assert.equal(calls[0].headers.get("User-Agent"), "my-app/2");
  });

  it("a lowercase accept replaces the default Accept", async () => {
    const { client, calls } = clientWith(ok, { headers: { accept: "text/csv" } });
    await client.sports.list();
    assert.equal(calls[0].headers.get("Accept"), "text/csv");
  });

  it("a lowercase per call user-agent replaces the default too", async () => {
    const { client, calls } = clientWith(ok);
    await client.sports.list({ headers: { "user-agent": "per-call/1" } });
    assert.equal(calls[0].headers.get("User-Agent"), "per-call/1");
  });

  it("a lowercase x-therundown-key never changes or adds to the key that is sent", async () => {
    const { client, calls } = clientWith(ok, { headers: { "x-therundown-key": "other-key" } });
    await client.sports.list();
    assert.equal(calls[0].headers.get("X-TheRundown-Key"), KEY);
  });
});

describe("per call options", () => {
  it("rejects an unknown per call option", async () => {
    const { client, calls } = clientWith(ok);
    await assert.rejects(
      client.sports.list({ timeout: 5 }),
      (error) =>
        error instanceof InvalidArgumentError && /unknown option "timeout"/.test(error.message),
    );
    assert.equal(calls.length, 0);
  });

  it("validates per call timeoutMs", async () => {
    const { client, calls } = clientWith(ok);
    for (const timeoutMs of [0, -5, Number.NaN, "10"]) {
      await assert.rejects(
        client.sports.list({ timeoutMs }),
        (e) => e instanceof InvalidArgumentError,
      );
    }
    assert.equal(calls.length, 0);
  });

  it("validates per call maxRetries", async () => {
    const { client, calls } = clientWith(ok);
    for (const maxRetries of [-1, 1.5, 11, "1"]) {
      await assert.rejects(
        client.sports.list({ maxRetries }),
        (e) => e instanceof InvalidArgumentError,
      );
    }
    assert.equal(calls.length, 0);
  });

  it("validates per call headers", async () => {
    const { client } = clientWith(ok);
    await assert.rejects(
      client.sports.list({ headers: { a: 1 } }),
      (e) => e instanceof InvalidArgumentError,
    );
  });

  it("rejects non-object options", async () => {
    const { client } = clientWith(ok);
    await assert.rejects(client.sports.list("fast"), (e) => e instanceof InvalidArgumentError);
  });

  it("accepts valid per call options", async () => {
    const { client, calls } = clientWith(ok);
    await client.sports.list({ timeoutMs: 5000, maxRetries: 0, headers: { "X-A": "b" } });
    assert.equal(calls.length, 1);
  });
});

describe("client.request", () => {
  it("sends a GET with a query, honouring keyless", async () => {
    const { client, calls } = clientWith(() => jsonResponse({ hello: "world" }), {});
    const result = await client.request({
      method: "GET",
      path: "/api/v2/sports",
      query: [
        ["a", "1"],
        ["b", ["x", "y"]],
        ["skip", undefined],
      ],
      keyless: true,
    });
    assert.deepEqual(result.data, { hello: "world" });
    assert.equal(calls[0].parsed.pathname, "/api/v2/sports");
    assert.equal(calls[0].parsed.search, `?a=1&b=x&b=y`);
    assert.equal(calls[0].method, "GET");
  });

  it("works without a key when keyless is true and sends no key", async () => {
    await withEnv({}, async () => {
      const rec = recorder(() => jsonResponse({ ok: true }));
      const client = new TheRundown({ fetch: rec.fetch });
      await client.request({ method: "GET", path: "/x", keyless: true });
      assert.equal(rec.calls[0].headers.get("X-TheRundown-Key"), null);
    });
  });

  it("needs a key when keyless is not set", async () => {
    await withEnv({}, async () => {
      const rec = recorder(() => jsonResponse({ ok: true }));
      const client = new TheRundown({ fetch: rec.fetch });
      await assert.rejects(
        client.request({ method: "GET", path: "/x" }),
        (e) => e instanceof MissingAPIKeyError,
      );
      assert.equal(rec.calls.length, 0);
    });
  });

  it("sends a POST body as JSON and supports per call options", async () => {
    const { client, calls } = clientWith(() => jsonResponse({ ok: true }));
    await client.request(
      { method: "POST", path: "/api/v2/thing", body: { a: [1, 2] } },
      { headers: { "X-One": "1" } },
    );
    assert.deepEqual(JSON.parse(calls[0].body), { a: [1, 2] });
    assert.equal(calls[0].headers.get("Content-Type"), "application/json");
    assert.equal(calls[0].headers.get("X-One"), "1");
    assert.equal(calls[0].headers.get("X-TheRundown-Key"), KEY);
  });
});
