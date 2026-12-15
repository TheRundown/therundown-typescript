import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { APIConnectionError, APITimeoutError } from "../dist/esm/index.js";
import { FAST_RETRY, clientWith, isolateKeyEnv, jsonResponse } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const OK = { sports: [] };

describe("what is retried", () => {
  it("only some statuses, twice by default, and then the last error is thrown", async () => {
    for (const [status, error, attempts] of [
      [408, "", 3],
      [429, "Rate limit exceeded", 3],
      [500, "", 3],
      [502, "", 3],
      [503, "", 3],
      [504, "", 3],
      [400, "", 1],
      [404, "", 1],
      [501, "", 1],
      [429, "Daily data point limit reached", 1],
      [429, "Monthly data point limit reached", 1],
    ]) {
      const { client, calls } = clientWith(
        (_call, index) => jsonResponse({ error, message: `attempt ${index + 1}` }, status),
        { retry: FAST_RETRY },
      );
      await assert.rejects(client.sports.list(), { status, message: `attempt ${attempts}` });
      assert.equal(calls.length, attempts, `${status} ${error}`);
    }
  });

  it("connection errors and timeouts, each attempt with a signal of its own", async () => {
    const down = clientWith(
      () => {
        throw new TypeError("fetch failed");
      },
      { retry: FAST_RETRY },
    );
    await assert.rejects(down.client.sports.list(), APIConnectionError);
    assert.equal(down.calls.length, 3);

    const slow = clientWith(
      (call) =>
        new Promise((_resolve, reject) => {
          call.init.signal.addEventListener("abort", () => reject(new Error("aborted")));
        }),
      { retry: FAST_RETRY, timeoutMs: 20 },
    );
    await assert.rejects(slow.client.sports.list(), APITimeoutError);
    assert.equal(new Set(slow.calls.map((call) => call.init.signal)).size, 3);
  });

  it("maxRetries can be set for the client and for one call", async () => {
    for (const [ofClient, ofCall, attempts] of [
      [0, undefined, 1],
      [4, undefined, 5],
      [0, 3, 4],
      [undefined, 0, 1],
    ]) {
      const { client, calls } = clientWith(() => jsonResponse({}, 500), {
        retry: FAST_RETRY,
        maxRetries: ofClient,
      });
      await assert.rejects(client.sports.list({ maxRetries: ofCall }), { status: 500 });
      assert.equal(calls.length, attempts);
    }
  });
});

describe("how long it waits", () => {
  it("not at all for Retry-After 0, whatever the backoff", async () => {
    const { client } = clientWith(
      (_call, index) =>
        index < 2 ? jsonResponse({}, 429, { "Retry-After": "0" }) : jsonResponse(OK),
      { retry: { initialDelayMs: 5000, maxDelayMs: 5000 } },
    );
    const start = Date.now();
    const result = await client.sports.list();
    assert.equal(result.response.retries, 2);
    assert.deepEqual(result.data, OK);
    assert.ok(Date.now() - start < 2000, "did not use the backoff");
  });

  it("as long as a short Retry-After says", async () => {
    const { client } = clientWith(
      (_call, index) =>
        index === 0 ? jsonResponse({}, 503, { "Retry-After": "0.15" }) : jsonResponse(OK),
      { retry: FAST_RETRY },
    );
    const start = Date.now();
    await client.sports.list();
    assert.ok(Date.now() - start >= 140, "waited about 150 ms");
  });

  it("never for a Retry-After above maxRetryAfterMs, one minute by default", async () => {
    for (const [retryAfter, retry] of [
      ["5", { ...FAST_RETRY, maxRetryAfterMs: 1000 }],
      ["61", FAST_RETRY],
    ]) {
      const { client, calls } = clientWith(
        () => jsonResponse({}, 503, { "Retry-After": retryAfter }),
        { retry },
      );
      await assert.rejects(client.sports.list(), { status: 503 });
      assert.equal(calls.length, 1);
    }
  });

  it("until the signal is aborted, which rejects with the signal's reason", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}, 500), {
      retry: { initialDelayMs: 2000, maxDelayMs: 2000 },
    });
    const controller = new AbortController();
    const reason = new Error("stop now");
    const start = Date.now();
    const pending = client.sports.list({ signal: controller.signal });
    setTimeout(() => controller.abort(reason), 40);
    await assert.rejects(pending, (error) => error === reason);
    assert.equal(calls.length, 1);
    assert.ok(Date.now() - start < 1000, "did not wait out the backoff");
  });
});
