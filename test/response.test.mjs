import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { clientWith, isolateKeyEnv, jsonResponse } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

async function infoFor(headers) {
  const { client } = clientWith(() => jsonResponse({ sports: [] }, 200, headers));
  return (await client.sports.list()).response;
}

describe("ResponseInfo", () => {
  it("reads every usage header", async () => {
    const info = await infoFor({
      "X-Datapoints": "12",
      "X-Datapoints-Used": "10000",
      "X-Datapoints-Remaining": "0",
      "X-Datapoints-Limit": "-1",
      "X-Datapoints-Period": "daily",
      "X-Datapoints-Reset": "2026-12-07T00:00:00Z",
      "X-Tier": "ultra",
      "X-Rate-Limit": "20",
      "X-Data-Delay-Seconds": "5",
      "X-Request-Id": "req-42",
    });
    assert.ok(info.headers instanceof Headers);
    assert.ok(Object.isFrozen(info));
    assert.deepEqual(
      { ...info, headers: null },
      {
        status: 200,
        headers: null,
        requestId: "req-42",
        retries: 0,
        datapoints: 12,
        datapointsUsed: 10000,
        datapointsRemaining: 0,
        datapointsLimit: -1,
        datapointsPeriod: "daily",
        datapointsReset: "2026-12-07T00:00:00Z",
        tier: "ultra",
        rateLimit: 20,
        dataDelaySeconds: 5,
        retryAfter: null,
      },
    );
  });

  it("is null for a header that is missing, blank or malformed", async () => {
    const info = await infoFor({
      "X-Datapoints": "many",
      "X-Datapoints-Used": "12abc",
      "X-Datapoints-Remaining": "1.5",
      "X-Datapoints-Limit": "",
      "X-Tier": "   ",
    });
    const { status, headers, retries, ...rest } = info;
    for (const [name, value] of Object.entries(rest)) {
      assert.equal(value, null, name);
    }
  });

  it("reads Retry-After as seconds or as an HTTP date", async () => {
    for (const [value, expected] of [
      ["17", 17],
      ["1.5", 1.5],
      [new Date(Date.now() - 10_000).toUTCString(), 0],
      ["soon", null],
      ["-3", null],
      ["1e3", null],
      ["12 seconds", null],
    ]) {
      assert.equal((await infoFor({ "Retry-After": value })).retryAfter, expected, value);
    }
    const later = new Date(Date.now() + 90_000).toUTCString();
    const { retryAfter } = await infoFor({ "Retry-After": later });
    assert.ok(retryAfter > 80 && retryAfter <= 90, `got ${retryAfter}`);
  });
});
