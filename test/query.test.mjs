import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { InvalidArgumentError } from "../dist/esm/index.js";
import { clientWith, isolateKeyEnv, jsonResponse } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const ok = () => jsonResponse({ events: [] });
const invalid = (error) => error instanceof InvalidArgumentError;
/**
 * Asserts that `make()` ends in an InvalidArgumentError, whether the SDK throws it
 * synchronously or rejects the returned promise. The strict form (a rejection only) is checked
 * once in the "validation errors reject" group at the end of this file.
 */
const rejectsInvalid = (make, label) => assert.rejects(async () => make(), invalid, label);

/** Makes one events.list call and returns the query of the request it sent. */
async function queryOf(params, date = "2026-12-06") {
  const { client, calls } = clientWith(ok);
  await client.events.list(4, date, params);
  assert.equal(calls.length, 1);
  return calls[0].parsed.searchParams;
}

describe("list parameters", () => {
  it("accepts an array", async () => {
    assert.equal((await queryOf({ marketIds: [1, 2, 3] })).get("market_ids"), "1,2,3");
  });

  it("accepts a single number", async () => {
    assert.equal((await queryOf({ marketIds: 7 })).get("market_ids"), "7");
  });

  it("accepts a ready comma string and sends it unchanged", async () => {
    assert.equal((await queryOf({ marketIds: "1,2,3" })).get("market_ids"), "1,2,3");
  });

  it("accepts an array of numeric strings and mixed items", async () => {
    assert.equal((await queryOf({ marketIds: ["1", 2] })).get("market_ids"), "1,2");
  });

  it("sends a single comma-separated value, not a repeated parameter", async () => {
    const search = await queryOf({ affiliateIds: [19, 23] });
    assert.deepEqual(search.getAll("affiliate_ids"), ["19,23"]);
  });

  it("accepts string lists such as event status", async () => {
    assert.equal(
      (await queryOf({ eventStatus: ["STATUS_FINAL", "STATUS_CANCELED"] })).get("event_status"),
      "STATUS_FINAL,STATUS_CANCELED",
    );
    assert.equal(
      (await queryOf({ eventStatus: "STATUS_FINAL" })).get("event_status"),
      "STATUS_FINAL",
    );
  });

  it("rejects an empty array with InvalidArgumentError before any fetch", async () => {
    for (const name of [
      "marketIds",
      "affiliateIds",
      "participantIds",
      "eventStatus",
      "excludeStatus",
    ]) {
      const { client, calls } = clientWith(ok);
      await rejectsInvalid(() => client.events.list(4, "2026-12-06", { [name]: [] }), name);
      assert.equal(calls.length, 0, name);
    }
  });

  it("rejects non-finite numbers and objects in a list", async () => {
    const { client, calls } = clientWith(ok);
    for (const marketIds of [Number.NaN, [1, Number.POSITIVE_INFINITY], [{}], [null], [[1]]]) {
      await rejectsInvalid(() => client.events.list(4, "2026-12-06", { marketIds }));
    }
    assert.equal(calls.length, 0);
  });

  it("treats undefined and null lists as not set", async () => {
    const search = await queryOf({ marketIds: undefined, affiliateIds: null });
    assert.equal(search.has("market_ids"), false);
    assert.equal(search.has("affiliate_ids"), false);
  });

  it("repeats a parameter for list values that use repeated form", async () => {
    const { client, calls } = clientWith(() => jsonResponse({ schedules: [] }));
    await client.v1.sports.schedule(4, { include: ["teams", "scores"] });
    assert.deepEqual(calls[0].parsed.searchParams.getAll("include"), ["teams", "scores"]);
    await client.v1.sports.schedule(4, { include: "teams" });
    assert.deepEqual(calls[1].parsed.searchParams.getAll("include"), ["teams"]);
  });

  it("keeps query entries in the declared order, skipping unset ones", async () => {
    const search = await queryOf({ mainLine: true, oddsFormat: "decimal", marketIds: [1] });
    assert.deepEqual([...search.keys()], ["odds_format", "market_ids", "main_line"]);
  });

  it("encodes special characters in values", async () => {
    const { client, calls } = clientWith(ok);
    await client.events.list(4, "2026-12-06", { participantType: "a b&c=d#e" });
    assert.equal(calls[0].parsed.searchParams.get("participant_type"), "a b&c=d#e");
    assert.equal(calls[0].parsed.pathname, "/api/v2/sports/4/events/2026-12-06");
    assert.equal(calls[0].parsed.hash, "");
  });
});

describe("booleans", () => {
  it("sends true and false as text", async () => {
    const search = await queryOf({ mainLine: true, hideClosed: false });
    assert.equal(search.get("main_line"), "true");
    assert.equal(search.get("hide_closed"), "false");
  });

  it("leaves an unset boolean out", async () => {
    const search = await queryOf({});
    assert.equal(search.has("main_line"), false);
  });

  it("rejects a non-boolean value", async () => {
    const { client, calls } = clientWith(ok);
    await rejectsInvalid(() => client.events.list(4, "2026-12-06", { mainLine: "yes" }));
    await rejectsInvalid(() => client.events.list(4, "2026-12-06", { mainLine: 1 }));
    assert.equal(calls.length, 0);
  });

  it("sends 1 and 0 for the flag parameters of markets.available", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}));
    await client.markets.available(4, "2026-12-06", {
      hideClosedMarkets: true,
      includeCounts: false,
    });
    assert.equal(calls[0].parsed.searchParams.get("hide_closed_markets"), "1");
    assert.equal(calls[0].parsed.searchParams.get("include_counts"), "0");
  });

  it("numbers are sent as text", async () => {
    const search = await queryOf({ offset: 300 });
    assert.equal(search.get("offset"), "300");
  });
});

describe("dates", () => {
  it("turns a Date path argument into the UTC YYYY-MM-DD", async () => {
    const { client, calls } = clientWith(ok);
    await client.events.list(4, new Date(Date.UTC(2026, 11, 6, 23, 59, 59)));
    assert.equal(calls[0].parsed.pathname, "/api/v2/sports/4/events/2026-12-06");
  });

  it("uses the UTC day, not the local day, near midnight", async () => {
    const { client, calls } = clientWith(ok);
    await client.events.list(4, new Date("2026-12-07T00:00:00.000Z"));
    await client.events.list(4, new Date("2026-12-06T23:59:59.999Z"));
    assert.equal(calls[0].parsed.pathname, "/api/v2/sports/4/events/2026-12-07");
    assert.equal(calls[1].parsed.pathname, "/api/v2/sports/4/events/2026-12-06");
  });

  it("works for a date path argument with no sport id", async () => {
    const { client, calls } = clientWith(ok);
    await client.events.listByDate(new Date("2026-01-02T12:00:00Z"), { sportIds: [4, 6] });
    assert.equal(calls[0].parsed.pathname, "/api/v2/sports/events/2026-01-02");
    assert.equal(calls[0].parsed.searchParams.get("sport_ids"), "4,6");
  });

  it("turns a Date date parameter into YYYY-MM-DD", async () => {
    const { client, calls } = clientWith(() => jsonResponse({ promotions: [] }));
    await client.promotions.list({ date: new Date("2026-12-06T18:30:00Z") });
    assert.equal(calls[0].parsed.searchParams.get("date"), "2026-12-06");
  });

  it("turns a Date date parameter of the V1 schedule into YYYY-MM-DD", async () => {
    const { client, calls } = clientWith(() => jsonResponse({ schedules: [] }));
    await client.v1.sports.schedule(4, { from: new Date("2026-02-03T05:00:00Z") });
    assert.equal(calls[0].parsed.searchParams.get("from"), "2026-02-03");
  });

  it("sends a Date time parameter as a full ISO timestamp", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}));
    await client.markets.history("evt-1", {
      from: new Date("2026-12-06T01:02:03.456Z"),
      to: "2026-12-07T00:00:00Z",
    });
    assert.equal(calls[0].parsed.searchParams.get("from"), "2026-12-06T01:02:03.456Z");
    assert.equal(calls[0].parsed.searchParams.get("to"), "2026-12-07T00:00:00Z");
  });

  it("passes a date string through unchanged", async () => {
    const { client, calls } = clientWith(ok);
    await client.events.list(4, "2026-12-06");
    assert.equal(calls[0].parsed.pathname, "/api/v2/sports/4/events/2026-12-06");
  });

  it("rejects an invalid Date before any fetch", async () => {
    const { client, calls } = clientWith(ok);
    await rejectsInvalid(() => client.events.list(4, new Date("nope")));
    await rejectsInvalid(() => client.events.listByDate(new Date(Number.NaN), { sportIds: [4] }));
    await rejectsInvalid(() => client.promotions.list({ date: new Date("nope") }));
    await rejectsInvalid(() => client.markets.history("e", { from: new Date("nope") }));
    assert.equal(calls.length, 0);
  });

  it("rejects a non-string, non-Date date", async () => {
    const { client, calls } = clientWith(ok);
    await rejectsInvalid(() => client.events.list(4, { year: 2026 }));
    assert.equal(calls.length, 0);
  });
});

describe("path arguments", () => {
  it("percent-encodes a value as one segment", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}));
    await client.events.get("evt/1?x=y#z");
    const call = calls[0];
    assert.equal(call.parsed.pathname, "/api/v2/events/evt%2F1%3Fx%3Dy%23z");
    assert.equal(call.parsed.search, "");
    assert.equal(call.parsed.hash, "");
  });

  it("a value with a slash cannot add path segments", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}));
    await client.markets.history("a/b/c");
    assert.equal(calls[0].parsed.pathname, "/api/v2/events/a%2Fb%2Fc/markets/history");
  });

  it("a value that looks like a traversal is encoded, not resolved", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}));
    await client.events.get("../admin");
    assert.equal(calls[0].parsed.pathname, "/api/v2/events/..%2Fadmin");
  });

  it("encodes spaces, percent signs and unicode", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}));
    await client.events.get("a b%cé");
    assert.equal(calls[0].url.split("?")[0].endsWith("/api/v2/events/a%20b%25c%C3%A9"), true);
  });

  it("a date path argument with a slash cannot change the path either", async () => {
    const { client, calls } = clientWith(ok);
    await client.events.list(4, "2026-12-06/../../x?y=1");
    assert.equal(calls[0].parsed.search, "");
    assert.equal(
      calls[0].parsed.pathname.split("/").length,
      "/api/v2/sports/4/events/x".split("/").length,
    );
  });

  it("trims surrounding whitespace of a string argument", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}));
    await client.events.get("  evt-9  ");
    assert.equal(calls[0].parsed.pathname, "/api/v2/events/evt-9");
  });

  it("rejects an empty string, a blank string, '.' and '..' before any fetch", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}));
    for (const value of ["", "   ", ".", "..", " . ", " .. "]) {
      await rejectsInvalid(() => client.events.get(value), JSON.stringify(value));
      await rejectsInvalid(() => client.markets.history(value), JSON.stringify(value));
    }
    assert.equal(calls.length, 0);
  });

  it("rejects an empty or dot date argument", async () => {
    const { client, calls } = clientWith(ok);
    for (const value of ["", ".", ".."]) {
      await rejectsInvalid(() => client.events.list(4, value), JSON.stringify(value));
    }
    assert.equal(calls.length, 0);
  });

  it("rejects non-string, non-number path values", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}));
    for (const value of [undefined, null, {}, [], true, Number.NaN, Number.POSITIVE_INFINITY]) {
      await rejectsInvalid(() => client.events.get(value));
    }
    assert.equal(calls.length, 0);
  });

  it("accepts a number path value", async () => {
    const { client, calls } = clientWith(ok);
    await client.events.list(6, "2026-12-06");
    assert.equal(calls[0].parsed.pathname, "/api/v2/sports/6/events/2026-12-06");
  });

  it("allows a dot inside a longer value", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}));
    await client.events.get("a.b");
    await client.events.get("...");
    assert.equal(calls[0].parsed.pathname, "/api/v2/events/a.b");
    assert.equal(calls[1].parsed.pathname, "/api/v2/events/...");
  });
});

describe("validation errors reject", () => {
  // Every resource method returns a promise, so a bad argument rejects that promise like any
  // other failure and never throws synchronously.
  const cases = {
    "empty list": (client) => client.events.list(4, "2026-12-06", { marketIds: [] }),
    "invalid Date": (client) => client.events.list(4, new Date("nope")),
    "empty path value": (client) => client.events.get(""),
    "dot path value": (client) => client.events.get(".."),
    "non-boolean": (client) => client.events.list(4, "2026-12-06", { mainLine: "yes" }),
  };

  for (const [name, call] of Object.entries(cases)) {
    it(`${name} gives a rejected promise, not a synchronous throw`, async () => {
      const { client, calls } = clientWith(ok);
      let promise;
      try {
        promise = call(client);
      } catch (error) {
        assert.fail(`threw synchronously: ${error.message}`);
      }
      await assert.rejects(promise, invalid);
      assert.equal(calls.length, 0);
    });
  }
});
