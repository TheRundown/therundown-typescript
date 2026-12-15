import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { inspect } from "node:util";
import { InvalidArgumentError } from "../dist/esm/index.js";
import { clientWith, isolateKeyEnv, jsonResponse } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const DAY = "2026-12-06";
const ok = () => jsonResponse({});

// The contract tests send every parameter as a list, `true` or a plain string. These are the
// other forms a value can take.
describe("query values", () => {
  it("are sent in the form each parameter needs", async () => {
    const { client, calls } = clientWith(ok);
    await client.events.list(4, DAY, {
      marketIds: ["1", 2],
      affiliateIds: "19,23",
      participantIds: 7,
      hideClosed: false,
      participantType: "a b&c=d#e",
      mainLine: null,
      eventStatus: undefined,
    });
    assert.deepEqual(Object.fromEntries(calls[0].parsed.searchParams), {
      market_ids: "1,2",
      affiliate_ids: "19,23",
      participant_ids: "7",
      hide_closed: "false",
      participant_type: "a b&c=d#e",
    });
    await client.markets.available(4, DAY, { includeCounts: false });
    assert.equal(calls[1].parsed.search, "?include_counts=0");
    await client.v1.sports.schedule(4, { include: "teams" });
    assert.equal(calls[2].parsed.search, "?include=teams");
  });

  it("a Date becomes its UTC day, or a full timestamp where the API wants a time", async () => {
    const zone = process.env.TZ;
    process.env.TZ = "America/Chicago";
    try {
      const midnight = new Date("2026-12-07T00:00:00Z");
      assert.equal(midnight.getDate(), 6, "the local day is the day before");
      const { client, calls } = clientWith(ok);
      await client.events.list(4, midnight);
      await client.promotions.list({ date: midnight });
      await client.markets.history("e1", { from: midnight });
      assert.deepEqual(
        calls.map((call) => call.parsed.pathname + call.parsed.search),
        [
          "/api/v2/sports/4/events/2026-12-07",
          "/api/v2/promotions?date=2026-12-07",
          "/api/v2/events/e1/markets/history?from=2026-12-07T00%3A00%3A00.000Z",
        ],
      );
    } finally {
      if (zone === undefined) {
        delete process.env.TZ;
      } else {
        process.env.TZ = zone;
      }
    }
  });
});

describe("path arguments", () => {
  it("become one encoded segment each", async () => {
    for (const [value, segment] of [
      ["evt/1?x=y#z", "evt%2F1%3Fx%3Dy%23z"],
      ["../admin", "..%2Fadmin"],
      ["a b%cé", "a%20b%25c%C3%A9"],
      ["  evt-9  ", "evt-9"],
      ["...", "..."],
    ]) {
      const { client, calls } = clientWith(ok);
      await client.events.get(value);
      assert.equal(calls[0].url, `https://therundown.io/api/v2/events/${segment}`);
    }
  });
});

describe("bad arguments", () => {
  it("reject the promise before any request is sent", async () => {
    const { client, calls } = clientWith(ok);
    for (const [method, ...args] of [
      ["list", 4, DAY, { marketIds: [] }],
      ["list", 4, DAY, { marketIds: Number.NaN }],
      ["list", 4, DAY, { marketIds: [1, Number.POSITIVE_INFINITY] }],
      ["list", 4, DAY, { marketIds: [null] }],
      ["list", 4, DAY, { mainLine: "yes" }],
      ["list", 4, new Date("nope")],
      ["list", 4, { year: 2026 }],
      ["get", ""],
      ["get", "   "],
      ["get", "."],
      ["get", " .. "],
      ["get", undefined],
      ["get", null],
      ["get", {}],
      ["get", true],
      ["get", Number.NaN],
    ]) {
      // A resource method returns a promise, so it must never throw on the spot.
      const promise = client.events[method](...args);
      await assert.rejects(promise, InvalidArgumentError, inspect([method, ...args]));
    }
    assert.equal(calls.length, 0);
  });
});
