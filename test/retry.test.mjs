import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import {
  APIConnectionError,
  APITimeoutError,
  AuthenticationError,
  RateLimitError,
  ServerError,
} from "../dist/esm/index.js";
import { FAST_RETRY, clientWith, isolateKeyEnv, jsonResponse } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const OK = { sports: [] };

/** Answers with the given statuses in order, then 200. Returns the client and the call log. */
function sequence(statuses, options = {}, headers = {}) {
  return clientWith(
    (_call, index) => {
      const status = statuses[index];
      return status === undefined || status === 200
        ? jsonResponse(OK, 200, headers[index] ?? {})
        : jsonResponse({ message: `status ${status}` }, status, headers[index] ?? {});
    },
    { retry: FAST_RETRY, ...options },
  );
}

describe("default retries", () => {
  for (const status of [500, 502, 503, 504]) {
    it(`retries ${status} twice (3 attempts) and then throws`, async () => {
      const { client, calls } = clientWith(() => jsonResponse({ message: "down" }, status), {
        retry: FAST_RETRY,
      });
      await assert.rejects(client.sports.list(), (error) => {
        assert.ok(error instanceof ServerError);
        assert.equal(error.status, status);
        return true;
      });
      assert.equal(calls.length, 3);
    });
  }

  it("retries 408", async () => {
    const { client, calls } = sequence([408]);
    const result = await client.sports.list();
    assert.equal(calls.length, 2);
    assert.equal(result.response.retries, 1);
  });

  it("retries a 429 with a short Retry-After and reports response.retries", async () => {
    const { client, calls } = clientWith(
      (_call, index) =>
        index < 2
          ? jsonResponse({ error: "Rate limit exceeded" }, 429, { "Retry-After": "0" })
          : jsonResponse(OK),
      { retry: FAST_RETRY },
    );
    const result = await client.sports.list();
    assert.equal(calls.length, 3);
    assert.equal(result.response.retries, 2);
    assert.deepEqual(result.data, OK);
  });

  it("retries a 429 with no Retry-After using the backoff", async () => {
    const { client, calls } = clientWith(
      (_call, index) =>
        index < 1 ? jsonResponse({ error: "Rate limit exceeded" }, 429) : jsonResponse(OK),
      { retry: FAST_RETRY },
    );
    const result = await client.sports.list();
    assert.equal(calls.length, 2);
    assert.equal(result.response.retries, 1);
  });

  it("reports retries: 1 after a single retry and 0 with no retry", async () => {
    const first = await sequence([500]).client.sports.list();
    assert.equal(first.response.retries, 1);
    const none = await sequence([]).client.sports.list();
    assert.equal(none.response.retries, 0);
  });

  it("gives up with the last error after the retries are spent", async () => {
    const { client, calls } = clientWith(
      (_call, index) => jsonResponse({ message: `attempt ${index + 1}` }, 500),
      { retry: FAST_RETRY },
    );
    await assert.rejects(client.sports.list(), (error) => error.message === "attempt 3");
    assert.equal(calls.length, 3);
  });

  it("succeeds on the last allowed attempt", async () => {
    const { client, calls } = sequence([500, 503]);
    const result = await client.sports.list();
    assert.equal(calls.length, 3);
    assert.equal(result.response.retries, 2);
  });
});

describe("maxRetries", () => {
  it("maxRetries 0 means one attempt", async () => {
    const { client, calls } = sequence([500, 500, 500], { maxRetries: 0 });
    await assert.rejects(client.sports.list(), (error) => error instanceof ServerError);
    assert.equal(calls.length, 1);
  });

  it("a client maxRetries of 4 allows 5 attempts", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}, 503), {
      retry: FAST_RETRY,
      maxRetries: 4,
    });
    await assert.rejects(client.sports.list());
    assert.equal(calls.length, 5);
  });

  it("a per call maxRetries overrides the client's", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}, 500), {
      retry: FAST_RETRY,
      maxRetries: 0,
    });
    await assert.rejects(client.sports.list({ maxRetries: 3 }));
    assert.equal(calls.length, 4);
  });

  it("a per call maxRetries of 0 turns retries off", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}, 500), { retry: FAST_RETRY });
    await assert.rejects(client.sports.list({ maxRetries: 0 }));
    assert.equal(calls.length, 1);
  });
});

describe("errors that are not retried", () => {
  for (const status of [400, 401, 403, 404, 405, 422]) {
    it(`does not retry ${status}`, async () => {
      const { client, calls } = clientWith(() => jsonResponse({ message: "no" }, status), {
        retry: FAST_RETRY,
        maxRetries: 5,
      });
      await assert.rejects(client.sports.list());
      assert.equal(calls.length, 1);
    });
  }

  it("does not retry a 401 and surfaces AuthenticationError", async () => {
    const { client } = clientWith(() => jsonResponse({ message: "bad key" }, 401), {
      retry: FAST_RETRY,
    });
    await assert.rejects(client.sports.list(), (error) => error instanceof AuthenticationError);
  });

  it("does not retry a daily 429, even with Retry-After 0", async () => {
    const { client, calls } = clientWith(
      () => jsonResponse({ error: "Daily data point limit reached" }, 429, { "Retry-After": "0" }),
      { retry: FAST_RETRY },
    );
    await assert.rejects(client.sports.list(), (error) => {
      assert.ok(error instanceof RateLimitError);
      assert.equal(error.limitType, "daily");
      return true;
    });
    assert.equal(calls.length, 1);
  });

  it("does not retry a monthly 429", async () => {
    const { client, calls } = clientWith(
      () => jsonResponse({ error: "Monthly data point limit reached" }, 429),
      { retry: FAST_RETRY },
    );
    await assert.rejects(client.sports.list(), (error) => error.limitType === "monthly");
    assert.equal(calls.length, 1);
  });

  it("does not retry a response that is not JSON on a 200", async () => {
    const { client, calls } = clientWith(() => new Response("oops", { status: 200 }), {
      retry: FAST_RETRY,
    });
    await assert.rejects(client.sports.list());
    assert.equal(calls.length, 1);
  });
});

describe("Retry-After handling", () => {
  it("a Retry-After above retry.maxRetryAfterMs is not waited for", async () => {
    const { client, calls } = clientWith(
      () => jsonResponse({ error: "Rate limit exceeded" }, 429, { "Retry-After": "5" }),
      { retry: { ...FAST_RETRY, maxRetryAfterMs: 1000 } },
    );
    const start = Date.now();
    await assert.rejects(client.sports.list(), (error) => {
      assert.ok(error instanceof RateLimitError);
      assert.equal(error.retryAfter, 5);
      return true;
    });
    assert.equal(calls.length, 1);
    assert.ok(Date.now() - start < 500, "rejected at once");
  });

  it("a 503 with a long Retry-After is not waited for either", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}, 503, { "Retry-After": "600" }), {
      retry: FAST_RETRY,
    });
    await assert.rejects(client.sports.list());
    assert.equal(calls.length, 1);
  });

  it("Retry-After 0 retries immediately", async () => {
    const { client, calls } = clientWith(
      (_call, index) =>
        index === 0 ? jsonResponse({}, 429, { "Retry-After": "0" }) : jsonResponse(OK),
      // A default 500 ms backoff would show up in the elapsed time if Retry-After were ignored.
      { retry: { initialDelayMs: 5000, maxDelayMs: 5000 } },
    );
    const start = Date.now();
    const result = await client.sports.list();
    assert.equal(calls.length, 2);
    assert.equal(result.response.retries, 1);
    assert.ok(Date.now() - start < 1000, "no long wait");
  });

  it("a Retry-After HTTP date in the past retries immediately", async () => {
    const past = new Date(Date.now() - 60000).toUTCString();
    const { client, calls } = clientWith(
      (_call, index) =>
        index === 0 ? jsonResponse({}, 503, { "Retry-After": past }) : jsonResponse(OK),
      { retry: { initialDelayMs: 5000, maxDelayMs: 5000 } },
    );
    const start = Date.now();
    await client.sports.list();
    assert.equal(calls.length, 2);
    assert.ok(Date.now() - start < 1000);
  });

  it("waits for a short Retry-After before retrying", async () => {
    const { client, calls } = clientWith(
      (_call, index) =>
        index === 0 ? jsonResponse({}, 503, { "Retry-After": "0.15" }) : jsonResponse(OK),
      { retry: FAST_RETRY },
    );
    const start = Date.now();
    await client.sports.list();
    assert.equal(calls.length, 2);
    assert.ok(Date.now() - start >= 140, "waited about 150 ms");
  });
});

describe("connection errors and timeouts", () => {
  it("retries a connection error", async () => {
    const { client, calls } = clientWith(
      (_call, index) => {
        if (index < 2) {
          throw new TypeError("fetch failed");
        }
        return jsonResponse(OK);
      },
      { retry: FAST_RETRY },
    );
    const result = await client.sports.list();
    assert.equal(calls.length, 3);
    assert.equal(result.response.retries, 2);
  });

  it("gives up on a persistent connection error with APIConnectionError", async () => {
    const { client, calls } = clientWith(
      () => {
        throw new TypeError("fetch failed");
      },
      { retry: FAST_RETRY },
    );
    await assert.rejects(client.sports.list(), (error) => error instanceof APIConnectionError);
    assert.equal(calls.length, 3);
  });

  it("retries a timeout", async () => {
    const { client, calls } = clientWith(
      (call, index) =>
        index === 0
          ? new Promise((_resolve, reject) => {
              call.init.signal.addEventListener("abort", () => reject(new Error("aborted")));
            })
          : jsonResponse(OK),
      { retry: FAST_RETRY, timeoutMs: 30 },
    );
    const result = await client.sports.list();
    assert.equal(calls.length, 2);
    assert.equal(result.response.retries, 1);
  });

  it("a timeout that keeps happening ends in APITimeoutError after 3 attempts", async () => {
    const { client, calls } = clientWith(
      (call) =>
        new Promise((_resolve, reject) => {
          call.init.signal.addEventListener("abort", () => reject(new Error("aborted")));
        }),
      { retry: FAST_RETRY, timeoutMs: 20 },
    );
    await assert.rejects(client.sports.list(), (error) => error instanceof APITimeoutError);
    assert.equal(calls.length, 3);
  });

  it("each attempt gets a fresh abort signal", async () => {
    const signals = [];
    const { client } = clientWith(
      (call, index) => {
        signals.push(call.init.signal);
        return index === 0 ? jsonResponse({}, 500) : jsonResponse(OK);
      },
      { retry: FAST_RETRY },
    );
    await client.sports.list();
    assert.equal(signals.length, 2);
    assert.notEqual(signals[0], signals[1]);
    assert.equal(signals[1].aborted, false);
  });
});

describe("abort during backoff", () => {
  it("stops retrying and rejects with the signal's reason", async () => {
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

  it("stops while waiting out a Retry-After", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}, 503, { "Retry-After": "30" }), {
      retry: FAST_RETRY,
    });
    const controller = new AbortController();
    const pending = client.sports.list({ signal: controller.signal });
    setTimeout(() => controller.abort(), 40);
    await assert.rejects(pending, (error) => error.name === "AbortError");
    assert.equal(calls.length, 1);
  });
});
