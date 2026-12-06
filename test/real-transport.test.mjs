// Real HTTP through the default transport.
// The other tests pass a fake `fetch`. These start a small server on 127.0.0.1, build the client
// without a `fetch` option, and send real requests, so the code path users run is covered.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createServer as createNetServer } from "node:net";
import { after, describe, it } from "node:test";
import {
  APIConnectionError,
  APITimeoutError,
  AuthenticationError,
  TheRundown,
} from "../dist/esm/index.js";
import { FAST_RETRY, KEY, isolateKeyEnv } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const SPORTS = { sports: [{ sport_id: 4, sport_name: "NBA" }] };

/** A scripted server. Entry N answers request N and the last entry repeats. */
async function startServer(script) {
  const seen = [];
  const server = createServer((req, res) => {
    const index = Math.min(seen.length, script.length - 1);
    const url = new URL(req.url, "http://127.0.0.1");
    const entry = { rawTarget: req.url, path: url.pathname, query: url.searchParams, req };
    seen.push(entry);
    const answer = script[index];
    if (answer === null) {
      // Never answers. The test closes the connection when it ends.
      return;
    }
    const body = typeof answer.body === "function" ? answer.body(entry) : answer.body;
    res.writeHead(answer.status, { "Content-Type": "application/json", ...answer.headers });
    res.end(JSON.stringify(body));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const stop = () =>
    new Promise((resolve) => {
      server.closeAllConnections?.();
      server.close(() => resolve());
    });
  return { baseUrl, seen, stop };
}

/** Runs `fn` with a started server and always stops it. */
async function withServer(script, fn) {
  const server = await startServer(script);
  try {
    return await fn(server);
  } finally {
    await server.stop();
  }
}

/** A port on 127.0.0.1 that nothing listens on. */
async function closedPort() {
  const server = createNetServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(() => resolve()));
  return port;
}

const ok = (headers = {}) => ({ status: 200, body: SPORTS, headers });

/** Own enumerable fields of an error as JSON, as a logger would print them. */
function dump(error) {
  return JSON.stringify(error);
}

function assertNoKey(error) {
  assert.ok(!error.message.includes(KEY), "message");
  assert.ok(!String(error).includes(KEY), "String(error)");
  assert.ok(!dump(error).includes(KEY), "JSON.stringify(error)");
  if (error.cause !== undefined) {
    assert.ok(!String(error.cause?.message ?? error.cause).includes(KEY), "cause");
  }
}

describe("real transport", () => {
  it("returns data, status and a response header, and sends the key and a user agent", async () => {
    await withServer([ok({ "X-Tier": "pro" })], async (server) => {
      const client = new TheRundown({ apiKey: KEY, baseUrl: server.baseUrl, retry: FAST_RETRY });
      const result = await client.sports.list();
      assert.equal(result.data.sports[0].sport_name, "NBA");
      assert.equal(result.response.status, 200);
      assert.equal(result.response.headers.get("X-Tier"), "pro");
      assert.equal(result.response.retries, 0);
      assert.equal(server.seen.length, 1);
      const seen = server.seen[0];
      assert.equal(seen.path, "/api/v2/sports");
      assert.equal(seen.req.headers["x-therundown-key"], KEY);
      assert.notEqual((seen.req.headers["user-agent"] ?? "").trim(), "");
      assert.equal([...seen.query].length, 0);
    });
  });

  it("sends the key in the query only with query authentication", async () => {
    await withServer([ok()], async (server) => {
      const client = new TheRundown({
        apiKey: KEY,
        auth: "query",
        baseUrl: server.baseUrl,
        retry: FAST_RETRY,
      });
      await client.sports.list();
      const seen = server.seen[0];
      assert.equal(seen.query.get("key"), KEY);
      assert.equal([...seen.query].length, 1);
      assert.equal(seen.req.headers["x-therundown-key"], undefined);
    });
  });

  it("retries a 503 once and then succeeds", async () => {
    await withServer([{ status: 503, body: { message: "down" } }, ok()], async (server) => {
      const client = new TheRundown({ apiKey: KEY, baseUrl: server.baseUrl, retry: FAST_RETRY });
      const result = await client.sports.list();
      assert.equal(result.response.status, 200);
      assert.equal(result.response.retries, 1);
      assert.equal(server.seen.length, 2);
    });
  });

  it("retries a 429 with Retry-After 0 once and then succeeds", async () => {
    const limited = {
      status: 429,
      body: { error: "Rate limit exceeded" },
      headers: { "Retry-After": "0" },
    };
    await withServer([limited, ok()], async (server) => {
      const client = new TheRundown({ apiKey: KEY, baseUrl: server.baseUrl, retry: FAST_RETRY });
      const result = await client.sports.list();
      assert.equal(result.response.status, 200);
      assert.equal(result.response.retries, 1);
      assert.equal(server.seen.length, 2);
    });
  });

  it("throws APIConnectionError, not a timeout, when the connection is refused", async () => {
    const client = new TheRundown({
      apiKey: KEY,
      baseUrl: `http://127.0.0.1:${await closedPort()}`,
      maxRetries: 0,
    });
    await assert.rejects(client.sports.list(), (error) => {
      assert.ok(error instanceof APIConnectionError);
      assert.ok(!(error instanceof APITimeoutError));
      assert.match(error.message, /^Could not reach the API/);
      return true;
    });
  });

  it("throws APITimeoutError when the server answers slower than the timeout", async () => {
    await withServer([null], async (server) => {
      const client = new TheRundown({
        apiKey: KEY,
        baseUrl: server.baseUrl,
        timeoutMs: 200,
        maxRetries: 0,
      });
      await assert.rejects(client.sports.list(), (error) => {
        assert.ok(error instanceof APITimeoutError);
        assert.ok(error instanceof APIConnectionError);
        assert.equal(error.timeoutMs, 200);
        return true;
      });
      assert.equal(server.seen.length, 1);
    });
  });

  it("throws AuthenticationError with the message from a 401 body", async () => {
    const body = { message: "The API key is not valid", code: "invalid_key" };
    await withServer([{ status: 401, body }], async (server) => {
      const client = new TheRundown({ apiKey: KEY, baseUrl: server.baseUrl, maxRetries: 0 });
      await assert.rejects(client.sports.list(), (error) => {
        assert.ok(error instanceof AuthenticationError);
        assert.equal(error.status, 401);
        assert.equal(error.message, "The API key is not valid");
        assert.equal(error.code, "invalid_key");
        assert.equal(error.method, "GET");
        assert.equal(error.path, "/api/v2/sports");
        return true;
      });
      assert.equal(server.seen.length, 1);
    });
  });

  it("reads the 401 message from the error field too", async () => {
    await withServer([{ status: 401, body: { error: "Invalid API key" } }], async (server) => {
      const client = new TheRundown({ apiKey: KEY, baseUrl: server.baseUrl, maxRetries: 0 });
      await assert.rejects(client.sports.list(), (error) => {
        assert.ok(error instanceof AuthenticationError);
        assert.equal(error.message, "Invalid API key");
        return true;
      });
    });
  });

  it("does not leak the key from a refused connection with query authentication", async () => {
    const client = new TheRundown({
      apiKey: KEY,
      auth: "query",
      baseUrl: `http://127.0.0.1:${await closedPort()}`,
      maxRetries: 0,
    });
    await assert.rejects(client.sports.list(), (error) => {
      assert.ok(error instanceof APIConnectionError);
      assertNoKey(error);
      return true;
    });
  });

  it("does not leak the key from a 401 that echoes the request URL", async () => {
    // A proxy error page can repeat the request target, key included.
    const body = (entry) => ({ message: `Invalid key in ${entry.rawTarget}` });
    await withServer([{ status: 401, body }], async (server) => {
      const client = new TheRundown({
        apiKey: KEY,
        auth: "query",
        baseUrl: server.baseUrl,
        maxRetries: 0,
      });
      await assert.rejects(client.sports.list(), (error) => {
        assert.ok(error instanceof AuthenticationError);
        assert.equal(error.status, 401);
        assert.match(error.message, /^Invalid key in /);
        assertNoKey(error);
        return true;
      });
      // The server really did receive the key and echo it.
      assert.equal(server.seen[0].query.get("key"), KEY);
    });
  });
});
