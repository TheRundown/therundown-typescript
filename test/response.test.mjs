// What a call reports about the HTTP response.
import assert from "node:assert/strict";
import { test } from "node:test";
import { api } from "./helpers.mjs";

/** The details of the answer to a call, for each set of headers. */
async function details(sets) {
  const { client } = api(sets.map((headers) => [200, {}, headers]));
  const out = [];
  for (const _set of sets) {
    out.push((await client.sports.list()).response);
  }
  return out;
}

test("the figures come from headers", async () => {
  const figures = {
    requestId: ["X-Request-Id", "req-42"],
    datapoints: ["X-Datapoints", 12],
    datapointsUsed: ["X-Datapoints-Used", 10000],
    datapointsRemaining: ["X-Datapoints-Remaining", 0],
    datapointsLimit: ["X-Datapoints-Limit", -1],
    datapointsPeriod: ["X-Datapoints-Period", "daily"],
    datapointsReset: ["X-Datapoints-Reset", "2026-12-07T00:00:00Z"],
    tier: ["X-Tier", "ultra"],
    rateLimit: ["X-Rate-Limit", 20],
    dataDelaySeconds: ["X-Data-Delay-Seconds", 5],
    retryAfter: ["Retry-After", 3],
  };
  const named = (change) =>
    Object.fromEntries(Object.entries(figures).map(([field, pair]) => change(field, ...pair)));
  const [full, blank] = await details([
    named((_field, name, value) => [name, String(value)]),
    named((_field, name) => [name, ""]),
  ]);
  const { headers, ...said } = full;
  assert.equal(headers.get("X-Tier"), "ultra");
  assert.deepEqual(said, {
    status: 200,
    retries: 0,
    ...named((field, _name, value) => [field, value]),
  });
  assert.ok(Object.isFrozen(full));
  const nothing = named((field) => [field, null]);
  assert.deepEqual({ ...blank, headers: 0 }, { status: 200, retries: 0, headers: 0, ...nothing });
});

test("numbers, and the request id of Cloudflare", async () => {
  const bad = ["abc", "1.5", "12abc", "1e3", "0x10", "--1", "+1", "1 2"];
  const responses = await details(bad.map((value) => ({ "X-Datapoints": value })));
  assert.deepEqual(new Set(responses.map(({ datapoints }) => datapoints)), new Set([null]));
  const [ray, both] = await details([
    { "CF-Ray": "ray-7" },
    { "CF-Ray": "ray-7", "X-Request-Id": "req-9" },
  ]);
  assert.deepEqual([ray.requestId, both.requestId], ["ray-7", "req-9"]);
});

test("Retry-After is a number of seconds or an HTTP date", async (t) => {
  t.mock.method(Date, "now", () => Date.UTC(2026, 11, 6, 12));
  const expected = {
    0: 0,
    17: 17,
    1.5: 1.5,
    "Sun, 06 Dec 2026 12:01:30 GMT": 90,
    "Sun, 06 Dec 2026 11:00:00 GMT": 0,
  };
  for (const bad of ["soon", "-3", "+3", "1,5", "5.", "NaN", "1e3", "12 seconds", "2026-12-07"]) {
    expected[bad] = null;
  }
  const values = Object.keys(expected);
  const responses = await details(values.map((value) => ({ "Retry-After": value })));
  const read = responses.map(({ retryAfter }, index) => [values[index], retryAfter]);
  assert.deepEqual(Object.fromEntries(read), expected);
});
