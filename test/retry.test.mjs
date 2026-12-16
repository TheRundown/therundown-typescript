// Which failures are tried again, how often, and after how long.
import assert from "node:assert/strict";
import { test } from "node:test";
import { inspect } from "node:util";
import { api, failure } from "./helpers.mjs";

const ATTEMPT = 30000;

/** The waits between attempts. They are written down, not waited out. */
function record(t, random = 0.5) {
  const { setTimeout } = globalThis;
  const waits = [];
  t.mock.method(Math, "random", () => random);
  t.mock.method(globalThis, "setTimeout", (done, ms) => {
    if (ms === ATTEMPT) {
      return setTimeout(done, ms);
    }
    waits.push(ms);
    return setTimeout(done, 0);
  });
  return waits;
}

test("which failures are tried again", async (t) => {
  const waits = record(t);
  const rate = { error: "Rate limit exceeded" };
  for (const [answer, wait] of [
    ...[408, 500, 502, 503, 504].map((status) => [[status, {}], 500]),
    ...[302, 400, 401, 403, 404, 409, 422, 501, 505].map((status) => [[status, {}], null]),
    [new TypeError("fetch failed"), 500],
    [[429, rate], 500],
    [[429, {}], 500],
    [[200, "no JSON"], null],
    // The server can name the wait. Up to a quarter of a second is added to it.
    [[429, rate, { "Retry-After": "0" }], 125],
    [[503, {}, { "Retry-After": "60" }], 60125],
    [[503, {}, { "Retry-After": "61" }], null],
    [[404, {}, { "Retry-After": "1" }], null],
    // A limit on data points does not clear within a second, whatever the header says.
    [[429, { error: "Daily data point limit reached" }, { "Retry-After": "1" }], null],
    [[429, { error: "Monthly data point limit reached" }], null],
  ]) {
    waits.length = 0;
    const call = api([answer, [200, {}]]).client.sports.list();
    if (wait === null) {
      await failure(call);
    } else {
      assert.equal((await call).response.retries, 1);
    }
    assert.deepEqual(waits, wait === null ? [] : [wait], inspect(answer));
  }
});

test("a timeout is tried again, with a signal of its own", async () => {
  const slow = ({ init }) =>
    new Promise((resolve) => {
      init.signal.addEventListener("abort", () => resolve(new Error("aborted")));
    });
  const { client, calls } = api([slow, [200, {}]], { timeoutMs: 20, retry: { initialDelayMs: 1 } });
  assert.equal((await client.sports.list()).response.retries, 1);
  assert.notEqual(calls[0].init.signal, calls[1].init.signal);
  assert.equal(calls[1].init.signal.aborted, false);
});

test("how often", async (t) => {
  const waits = record(t);
  for (const [ofClient, ofCall, retries] of [
    [undefined, undefined, 2],
    [0, undefined, 0],
    [10, 1, 1],
    [0, 10, 10],
  ]) {
    waits.length = 0;
    const { client, calls } = api([[500, {}]], { maxRetries: ofClient });
    const error = await failure(client.sports.list({ maxRetries: ofCall }));
    assert.equal(error.status, 500);
    assert.deepEqual(
      [error.response.retries, waits.length, calls.length],
      [retries, retries, retries + 1],
    );
  }
});

for (const [retry, random, expected] of [
  [undefined, 0.5, [500, 1000, 2000, 4000, 8000, 8000]],
  [undefined, 0, [375, 750, 1500, 3000, 6000, 6000]],
  [undefined, 1, [625, 1250, 2500, 5000, 10000, 10000]],
  [{ initialDelayMs: 2, maxDelayMs: 3 }, 0.5, [2, 3, 3, 3, 3, 3]],
]) {
  test(`the waits are ${expected}`, async (t) => {
    const waits = record(t, random);
    await failure(api([[500, {}]], { maxRetries: 6, retry }).client.sports.list());
    assert.deepEqual(waits, expected);
  });
}

test("the longest wait a server may ask for", async (t) => {
  const waits = record(t);
  const answers = ["1", "2"].map((seconds) => [503, {}, { "Retry-After": seconds }]);
  await failure(api(answers, { retry: { maxRetryAfterMs: 1000 } }).client.sports.list());
  assert.deepEqual(waits, [1125]);
});

test("each attempt sends the same request", async (t) => {
  record(t);
  const { client, calls } = api([[500, {}], new Error("reset"), [404, {}]], { auth: "query" });
  const error = await failure(client.odds.parlayBook({ legs: [{ event_id: "e", market_id: 1 }] }));
  assert.equal(error.response.retries, 2);
  const sent = calls.map(({ url, init }) => [url, init.method, init.body, init.headers]);
  assert.deepEqual(sent, [sent[0], sent[0], sent[0]]);
});
