// What a client sends, and what it refuses to send.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import { inspect } from "node:util";
import { TheRundown, VERSION } from "../dist/esm/index.js";
import { KEY, api, failure } from "./helpers.mjs";

const OK = [200, {}];

test("options that are refused", async () => {
  // By the client, and by a single call.
  const always = [
    [
      "timeoutMs",
      [0, -1, NaN, Infinity, "100", null],
      "timeoutMs must be a positive number of milliseconds",
    ],
    ["maxRetries", [-1, 1.5, 11, NaN, "2", null], "maxRetries must be an integer from 0 to 10"],
    ["headers", [["a"], "x", null], "headers must be an object of header names and values"],
    ["headers", [{ a: 1 }], "headers: the value of a must be a string"],
  ];
  const byTheClient = [
    ...always,
    ["apiKey", [123, null], "apiKey must be a string"],
    ["apiKey", ["", " \t\n"], "apiKey must not be empty or blank"],
    ["apiKey", ["a\nb", "a\0b", "a\x7fb"], "apiKey must not contain control characters"],
    ["apiKey", ["caf€"], "apiKey contains characters that cannot be sent in an HTTP header"],
    ["auth", ["cookie", "", null], 'auth must be "header" or "query"'],
    ["baseUrl", ["", " ", 42, null], "baseUrl must be a URL string"],
    ["baseUrl", ["not a url"], "baseUrl must be a valid URL"],
    ["baseUrl", ["ftp://a.io"], "baseUrl must start with https:// or http://"],
    [
      "baseUrl",
      ["https://me@a.io", "https://:secret@a.io", "https://a.io?x=1", "https://a.io/#x"],
      "baseUrl must not hold credentials, a query or a fragment",
    ],
    ["fetch", ["fetch", {}], "fetch must be a function"],
  ];
  const { client, calls } = api([OK]);
  const create = async (options) => new TheRundown(options);
  const call = (options) => client.sports.list(options);
  for (const [refuse, table] of [
    [create, byTheClient],
    [call, always],
  ]) {
    for (const [name, values, message] of table) {
      for (const value of values) {
        const error = await failure(refuse({ [name]: value }));
        assert.equal(String(error), `InvalidArgumentError: ${message}`, inspect(value));
      }
    }
    for (const value of ["nope", null]) {
      await assert.rejects(refuse(value), /^InvalidArgumentError: options must be an object$/);
    }
    const unknown = /^InvalidArgumentError: unknown option "timeout"; the options are [a-z]+, /i;
    await assert.rejects(refuse({ timeout: 5 }), unknown);
  }
  assert.equal(calls.length, 0);
});

// ---- the key ----

test("the key comes from the option or from the environment", async (t) => {
  const set = (values) => {
    delete process.env.THERUNDOWN_API_KEY;
    delete process.env.RUNDOWN_KEY;
    Object.assign(process.env, values);
  };
  t.after(() => set({}));
  for (const [variables, apiKey, sent] of [
    [{ THERUNDOWN_API_KEY: "primary", RUNDOWN_KEY: "fallback" }, undefined, "primary"],
    [{ THERUNDOWN_API_KEY: " ", RUNDOWN_KEY: "fallback" }, undefined, "fallback"],
    [{ THERUNDOWN_API_KEY: "bad\x01key" }, " given\n", "given"],
    [{}, undefined, null],
  ]) {
    set(variables);
    const { client, calls } = api([OK], { apiKey });
    await client.sports.list();
    assert.equal(calls[0].headers.get("X-TheRundown-Key"), sent);
    assert.equal(client.hasApiKey, sent !== null);
  }
  for (const name of ["THERUNDOWN_API_KEY", "RUNDOWN_KEY"]) {
    set({ [name]: "bad\x01key" });
    const message = new RegExp(`the ${name} environment variable must not contain control`);
    assert.throws(() => new TheRundown(), message);
  }
});

test("the key in the URL", async () => {
  const { client, calls } = api([OK], { auth: "query", apiKey: "a&b=c d" });
  await client.sports.dates(4, { offset: 25 });
  await client.sports.list();
  const key = "key=a%26b%3Dc%20d";
  assert.deepEqual(
    calls.map(({ url, headers }) => [url, headers.get("X-TheRundown-Key")]),
    [
      [`https://therundown.io/api/v2/sports/4/dates?offset=25&${key}`, null],
      [`https://therundown.io/api/v2/sports?${key}`, null],
    ],
  );
});

test("a client never shows its key", () => {
  const client = new TheRundown({ apiKey: KEY, auth: "query" });
  assert.ok(!inspect(client, { depth: 5, showHidden: true }).includes(KEY));
  const shown = { baseUrl: "https://therundown.io", auth: "query", hasApiKey: true };
  assert.deepEqual(JSON.parse(JSON.stringify(client)), shown);
});

// ---- the request ----

test("the base URL keeps its path and loses its last slashes", async () => {
  const { client, calls } = api([OK], { baseUrl: " http://127.0.0.1:9/proxy// " });
  await client.sports.list();
  assert.equal(client.baseUrl, "http://127.0.0.1:9/proxy");
  assert.equal(calls[0].url, "http://127.0.0.1:9/proxy/api/v2/sports");
});

test("headers replace each other in any letter case, but never the key", async () => {
  const { client, calls } = api([OK], {
    headers: { "X-Team": "red", "user-agent": "my-app/2", "x-therundown-key": "other" },
  });
  const headers = { "x-team": "blue", "USER-AGENT": "one/1", "X-THERUNDOWN-KEY": "other" };
  await client.sports.list({ headers });
  await client.sports.list();
  const names = ["X-Team", "User-Agent", "X-TheRundown-Key"];
  assert.deepEqual(
    calls.map((call) => names.map((name) => call.headers.get(name))),
    [
      ["blue", "one/1", KEY],
      ["red", "my-app/2", KEY],
    ],
  );
  assert.equal(calls[0].init.redirect, "manual");
});

test("request calls what has no method yet", async () => {
  const { client, calls } = api([[200, { a: 1 }]], { apiKey: undefined });
  const query = [
    ["a", "1"],
    ["b", ["x", "y"]],
    ["none", undefined],
  ];
  const spec = { method: "POST", path: "/api/v2/thing", body: { a: [1, 2] }, query };
  await assert.rejects(client.request(spec), /^MissingAPIKeyError: This call needs an API key/);
  assert.equal(calls.length, 0);
  const options = { headers: { "X-One": "1" } };
  const { data } = await client.request({ ...spec, keyless: true }, options);
  assert.deepEqual(data, { a: 1 });
  const [{ url, init, headers }] = calls;
  assert.equal(url, "https://therundown.io/api/v2/thing?a=1&b=x&b=y");
  assert.deepEqual([init.method, init.body, headers.get("X-One")], ["POST", '{"a":[1,2]}', "1"]);
});

test("real HTTP, through the fetch of the runtime", async (t) => {
  const requests = [];
  const server = createServer((request, response) => {
    requests.push(request);
    // The first request is refused, and /slow never gets an answer.
    if (!request.url.endsWith("/slow")) {
      response.writeHead(requests.length === 1 ? 503 : 200);
      response.end(JSON.stringify([request.url, request.headers["x-therundown-key"]]));
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => {
    server.closeAllConnections?.();
    server.close();
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const client = new TheRundown({ apiKey: KEY, baseUrl, retry: { initialDelayMs: 5 } });
  const { data, response } = await client.sports.list();
  assert.deepEqual([data, response.retries], [["/api/v2/sports", KEY], 1]);
  assert.equal(requests[1].headers["user-agent"], `therundown-typescript/${VERSION}`);
  const slow = { method: "GET", path: "/slow" };
  await assert.rejects(client.request(slow, { timeoutMs: 100, maxRetries: 0 }), {
    name: "APITimeoutError",
    message: "The request timed out after 100 ms",
  });
  const nobody = new TheRundown({ baseUrl: "http://127.0.0.1:9", maxRetries: 0 });
  await assert.rejects(nobody.sports.list(), /^APIConnectionError: Could not reach the API: ./);
});
