import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { inspect } from "node:util";
import { InvalidArgumentError, TheRundown, VERSION } from "../dist/esm/index.js";
import { KEY, clientWith, isolateKeyEnv, jsonResponse, recorder, withEnv } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const ok = () => jsonResponse({ sports: [] });

describe("options", () => {
  // Refused by the client and by a single call.
  const bad = {
    timeoutMs: [0, -1, Number.NaN, Number.POSITIVE_INFINITY, "100", null],
    maxRetries: [-1, 1.5, 11, Number.NaN, "2", null],
    headers: [["a"], { a: 1 }, null],
  };
  const badForTheClient = {
    ...bad,
    apiKey: ["", "   ", "\t\n", "bad\nkey", "bad\u0000key", "caf€", 123, null],
    auth: ["cookie", ""],
    baseUrl: [
      "",
      "   ",
      "not a url",
      "ftp://therundown.io",
      "https://user:pass@therundown.io",
      "https://user@therundown.io",
      "https://therundown.io?x=1",
      "https://therundown.io/#frag",
      42,
    ],
    fetch: ["fetch", {}],
  };

  it("the client refuses bad values and unknown options", () => {
    for (const [name, values] of Object.entries(badForTheClient)) {
      for (const value of values) {
        const create = () => new TheRundown({ apiKey: KEY, [name]: value });
        assert.throws(create, InvalidArgumentError, inspect({ [name]: value }));
      }
    }
    assert.throws(
      () => new TheRundown({ apikey: KEY }),
      /InvalidArgumentError: unknown option "apikey"/,
    );
    assert.throws(() => new TheRundown("nope"), InvalidArgumentError);
    assert.throws(() => new TheRundown(null), InvalidArgumentError);
    // The limits themselves are fine.
    new TheRundown({ apiKey: KEY, auth: "header", timeoutMs: 1, maxRetries: 10 });
  });

  it("a call refuses bad values and unknown options before any request", async () => {
    const { client, calls } = clientWith(ok);
    for (const [name, values] of Object.entries(bad)) {
      for (const value of values) {
        const call = client.sports.list({ [name]: value });
        await assert.rejects(call, InvalidArgumentError, inspect({ [name]: value }));
      }
    }
    await assert.rejects(
      client.sports.list({ timeout: 5 }),
      /InvalidArgumentError: unknown option "timeout"/,
    );
    await assert.rejects(client.sports.list("fast"), InvalidArgumentError);
    assert.equal(calls.length, 0);
  });

  it("baseUrl keeps its path and loses trailing slashes", async () => {
    const { client, calls } = clientWith(ok, { baseUrl: "https://127.0.0.1:9/proxy//" });
    await client.sports.list();
    assert.equal(client.baseUrl, "https://127.0.0.1:9/proxy");
    assert.equal(calls[0].url, "https://127.0.0.1:9/proxy/api/v2/sports");
  });
});

describe("api key", () => {
  it("comes from the option, THERUNDOWN_API_KEY or RUNDOWN_KEY, in that order", async () => {
    const both = { THERUNDOWN_API_KEY: "new", RUNDOWN_KEY: "old" };
    for (const [env, options, expected] of [
      [both, { apiKey: "  given  " }, "given"],
      [both, {}, "new"],
      [{ ...both, THERUNDOWN_API_KEY: "   " }, {}, "old"],
    ]) {
      await withEnv(env, async () => {
        const { fetch, calls } = recorder(ok);
        await new TheRundown({ fetch, ...options }).sports.list();
        assert.equal(calls[0].headers.get("X-TheRundown-Key"), expected);
      });
    }
  });

  it("with auth query goes last in the URL, encoded, and in no header", async () => {
    const { client, calls } = clientWith(ok, { auth: "query", apiKey: "a&b=c d" });
    await client.events.list(4, "2026-12-06", { oddsFormat: "decimal" });
    await client.reference.affiliates();
    assert.deepEqual(
      calls.map((call) => call.url),
      [
        "https://therundown.io/api/v2/sports/4/events/2026-12-06?odds_format=decimal&key=a%26b%3Dc%20d",
        "https://therundown.io/api/v2/affiliates?key=a%26b%3Dc%20d",
      ],
    );
    assert.equal(calls[0].headers.get("X-TheRundown-Key"), null);
  });

  it("does not show when the client is logged", () => {
    const client = new TheRundown({ apiKey: KEY, auth: "query" });
    assert.ok(!inspect(client, { depth: 5, showHidden: true }).includes(KEY));
    assert.deepEqual(JSON.parse(JSON.stringify(client)), {
      baseUrl: "https://therundown.io",
      auth: "query",
      hasApiKey: true,
    });
  });
});

describe("request headers", () => {
  it("sends Accept and User-Agent, and does not follow redirects", async () => {
    const { client, calls } = clientWith(ok);
    await client.sports.list();
    assert.equal(calls[0].headers.get("Accept"), "application/json");
    assert.equal(calls[0].headers.get("User-Agent"), `therundown-typescript/${VERSION}`);
    assert.equal(calls[0].init.redirect, "manual");
  });

  it("custom headers replace the defaults in any letter case, but never the key", async () => {
    const { client, calls } = clientWith(ok, {
      headers: {
        "user-agent": "my-app/2",
        accept: "text/csv",
        "X-Trace": "abc",
        "x-therundown-key": "other",
      },
    });
    await client.sports.list({ headers: { "USER-AGENT": "one-call/1", "X-Extra": "1" } });
    const { headers } = calls[0];
    assert.equal(headers.get("User-Agent"), "one-call/1");
    assert.equal(headers.get("Accept"), "text/csv");
    assert.equal(headers.get("X-Trace"), "abc");
    assert.equal(headers.get("X-Extra"), "1");
    assert.equal(headers.get("X-TheRundown-Key"), KEY);
  });
});

describe("client.request", () => {
  it("sends a GET with a query, and needs no key when keyless", async () => {
    const { fetch, calls } = recorder(() => jsonResponse({ hello: "world" }));
    const result = await new TheRundown({ fetch }).request({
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
    assert.equal(calls[0].method, "GET");
    assert.equal(calls[0].url, "https://therundown.io/api/v2/sports?a=1&b=x&b=y");
  });

  it("sends a POST body as JSON and takes per call options", async () => {
    const { client, calls } = clientWith(ok);
    await client.request(
      { method: "POST", path: "/api/v2/thing", body: { a: [1, 2] } },
      { headers: { "X-One": "1" } },
    );
    assert.equal(calls[0].method, "POST");
    assert.deepEqual(JSON.parse(calls[0].body), { a: [1, 2] });
    assert.equal(calls[0].headers.get("X-One"), "1");
  });
});
