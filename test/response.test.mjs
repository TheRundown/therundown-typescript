import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { clientWith, isolateKeyEnv, jsonResponse } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

async function infoFor(headers, status = 200) {
  const { client } = clientWith(() => jsonResponse({ sports: [] }, status, headers), {
    maxRetries: 0,
  });
  return (await client.sports.list()).response;
}

describe("ResponseInfo", () => {
  it("parses every usage header", async () => {
    const info = await infoFor({
      "X-Datapoints": "12",
      "X-Datapoints-Used": "340",
      "X-Datapoints-Remaining": "9660",
      "X-Datapoints-Limit": "10000",
      "X-Datapoints-Period": "daily",
      "X-Datapoints-Reset": "2026-12-07T00:00:00Z",
      "X-Tier": "ultra",
      "X-Rate-Limit": "20",
      "X-Data-Delay-Seconds": "5",
      "X-Request-Id": "req-42",
    });
    assert.equal(info.status, 200);
    assert.equal(info.datapoints, 12);
    assert.equal(info.datapointsUsed, 340);
    assert.equal(info.datapointsRemaining, 9660);
    assert.equal(info.datapointsLimit, 10000);
    assert.equal(info.datapointsPeriod, "daily");
    assert.equal(info.datapointsReset, "2026-12-07T00:00:00Z");
    assert.equal(info.tier, "ultra");
    assert.equal(info.rateLimit, 20);
    assert.equal(info.dataDelaySeconds, 5);
    assert.equal(info.requestId, "req-42");
    assert.equal(info.retries, 0);
    assert.equal(info.retryAfter, null);
  });

  it("is null for every field when the headers are missing", async () => {
    const info = await infoFor({});
    for (const name of [
      "datapoints",
      "datapointsUsed",
      "datapointsRemaining",
      "datapointsLimit",
      "datapointsPeriod",
      "datapointsReset",
      "tier",
      "rateLimit",
      "dataDelaySeconds",
      "retryAfter",
      "requestId",
    ]) {
      assert.equal(info[name], null, name);
    }
  });

  it("is null for malformed numeric headers", async () => {
    const info = await infoFor({
      "X-Datapoints": "many",
      "X-Datapoints-Used": "12abc",
      "X-Datapoints-Remaining": "1.5",
      "X-Datapoints-Limit": "",
      "X-Rate-Limit": "fast",
      "X-Data-Delay-Seconds": "--",
    });
    assert.equal(info.datapoints, null);
    assert.equal(info.datapointsUsed, null);
    assert.equal(info.datapointsRemaining, null);
    assert.equal(info.datapointsLimit, null);
    assert.equal(info.rateLimit, null);
    assert.equal(info.dataDelaySeconds, null);
  });

  it("trims whitespace and reads zero and negative integers", async () => {
    const info = await infoFor({
      "X-Datapoints": "  7 ",
      "X-Datapoints-Remaining": "0",
      "X-Datapoints-Used": "-1",
    });
    assert.equal(info.datapoints, 7);
    assert.equal(info.datapointsRemaining, 0);
    assert.equal(info.datapointsUsed, -1);
  });

  it("is null for a blank text header", async () => {
    const info = await infoFor({ "X-Tier": "   " });
    assert.equal(info.tier, null);
  });

  it("reads headers case-insensitively", async () => {
    const info = await infoFor({ "x-datapoints": "3", "x-tier": "pro" });
    assert.equal(info.datapoints, 3);
    assert.equal(info.tier, "pro");
  });

  it("parses Retry-After in seconds", async () => {
    const info = await infoFor({ "Retry-After": "17" });
    assert.equal(info.retryAfter, 17);
  });

  it("parses a fractional Retry-After", async () => {
    const info = await infoFor({ "Retry-After": "1.5" });
    assert.equal(info.retryAfter, 1.5);
  });

  it("parses Retry-After as an HTTP date", async () => {
    const when = new Date(Date.now() + 90_000).toUTCString();
    const info = await infoFor({ "Retry-After": when });
    assert.ok(info.retryAfter > 80 && info.retryAfter <= 90, `got ${info.retryAfter}`);
  });

  it("a Retry-After date in the past is 0", async () => {
    const info = await infoFor({ "Retry-After": new Date(Date.now() - 10_000).toUTCString() });
    assert.equal(info.retryAfter, 0);
  });

  it("a malformed Retry-After is null", async () => {
    for (const value of ["soon", "-3", "abc 12", "1e3", "12 seconds"]) {
      const info = await infoFor({ "Retry-After": value });
      assert.equal(info.retryAfter, null, value);
    }
  });

  it("headers.get still exposes any other header", async () => {
    const info = await infoFor({ "X-Anything": "value", "Content-Type": "application/json" });
    assert.equal(info.headers.get("X-Anything"), "value");
    assert.equal(info.headers.get("x-anything"), "value");
    assert.equal(info.headers.get("X-Missing"), null);
    assert.equal(info.headers.get("Content-Type"), "application/json");
    assert.ok(info.headers instanceof Headers);
  });

  it("requestId falls back to CF-Ray and prefers X-Request-Id", async () => {
    assert.equal((await infoFor({ "CF-Ray": "ray-9" })).requestId, "ray-9");
    assert.equal(
      (await infoFor({ "CF-Ray": "ray-9", "X-Request-Id": "req-9" })).requestId,
      "req-9",
    );
  });

  it("the info object is frozen", async () => {
    const info = await infoFor({});
    assert.ok(Object.isFrozen(info));
  });

  it("is also carried on usage headers of an error response", async () => {
    const { client } = clientWith(
      () => jsonResponse({ error: "Rate limit exceeded" }, 429, { "X-Datapoints-Remaining": "0" }),
      { maxRetries: 0 },
    );
    await assert.rejects(client.sports.list(), (error) => {
      assert.equal(error.response.datapointsRemaining, 0);
      return true;
    });
  });
});
