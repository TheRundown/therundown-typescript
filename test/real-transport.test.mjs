// Real HTTP through the default transport.
// The other tests pass a fake `fetch`. These start a small server on 127.0.0.1, build the client
// without a `fetch` option, and send real requests, so the code path users run is covered.
import assert from "node:assert/strict";
import { createServer } from "node:http";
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

/** Runs `fn(client, requests)` with a server that gives `answers` in turn, then none. */
async function withServer(answers, fn, options = {}) {
  const requests = [];
  const server = createServer((request, response) => {
    const answer = answers[requests.length];
    requests.push(request);
    if (answer !== undefined) {
      response.writeHead(answer.status, { "Content-Type": "application/json", "X-Tier": "pro" });
      response.end(JSON.stringify(answer.body));
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const stop = () => {
    server.closeAllConnections?.();
    return new Promise((resolve) => server.close(resolve));
  };
  const client = new TheRundown({ apiKey: KEY, baseUrl, retry: FAST_RETRY, ...options });
  try {
    await fn(client, requests, stop);
  } finally {
    await stop();
  }
}

describe("real transport", () => {
  it("sends the key and a user agent, retries a 503, and returns data and headers", async () => {
    const answers = [
      { status: 503, body: { message: "down" } },
      { status: 200, body: SPORTS },
    ];
    await withServer(answers, async (client, requests) => {
      const result = await client.sports.list();
      assert.deepEqual(result.data, SPORTS);
      assert.equal(result.response.status, 200);
      assert.equal(result.response.retries, 1);
      assert.equal(result.response.headers.get("X-Tier"), "pro");
      assert.equal(requests.length, 2);
      assert.equal(requests[1].url, "/api/v2/sports");
      assert.equal(requests[1].headers["x-therundown-key"], KEY);
      assert.match(requests[1].headers["user-agent"], /^therundown-typescript\//);
    });
  });

  it("a refused connection is an APIConnectionError, not a timeout", async () => {
    await withServer([], async (client, _requests, stop) => {
      await stop();
      await assert.rejects(client.sports.list({ maxRetries: 0 }), (error) => {
        assert.equal(error.constructor, APIConnectionError);
        assert.match(error.message, /^Could not reach the API/);
        return true;
      });
    });
  });

  it("no answer within the timeout is an APITimeoutError", async () => {
    const options = { timeoutMs: 200, maxRetries: 0 };
    await withServer(
      [],
      async (client, requests) => {
        await assert.rejects(client.sports.list(), APITimeoutError);
        assert.equal(requests.length, 1);
      },
      options,
    );
  });

  it("a 401 is an AuthenticationError with the API's message", async () => {
    const body = { message: "The API key is not valid", code: "invalid_key" };
    await withServer([{ status: 401, body }], async (client, requests) => {
      await assert.rejects(client.sports.list(), (error) => {
        assert.ok(error instanceof AuthenticationError);
        assert.equal(error.message, "The API key is not valid");
        assert.equal(error.code, "invalid_key");
        return true;
      });
      assert.equal(requests.length, 1);
    });
  });
});
