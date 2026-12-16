// Turning arguments into the text of a URL.
import assert from "node:assert/strict";
import { test } from "node:test";
import { inspect } from "node:util";
import { api, failure, paths } from "./helpers.mjs";

const DAY = "2026-12-06";

// The contract tests send every parameter as a list, `true` or a plain string. These are the
// other forms a value can take.
test("values are sent in the form each parameter needs", async (t) => {
  const { client, calls } = api([[200, {}]]);
  const { TZ } = process.env;
  t.after(() => (TZ === undefined ? delete process.env.TZ : (process.env.TZ = TZ)));
  process.env.TZ = "America/Chicago";
  const midnight = new Date("2026-12-07T00:00:00Z");
  assert.equal(midnight.getDate(), 6, "here it is still the day before");
  await client.events.list(4, midnight, {
    marketIds: ["1", 2],
    affiliateIds: "19,23",
    participantIds: 7,
    hideClosed: false,
    participantType: "a b&c=d#e",
    mainLine: null,
    eventStatus: undefined,
  });
  await client.markets.available(4, DAY, { includeCounts: false });
  await client.v1.sports.schedule(4, { include: "teams" });
  await client.promotions.list({ date: midnight });
  await client.markets.history("../x?y", { from: midnight });
  await client.events.get("  a b%cé ");
  await client.events.get("...");
  assert.deepEqual(paths(calls), [
    "v2/sports/4/events/2026-12-07?market_ids=1%2C2&participant_ids=7&participant_type=a+b%26c%3Dd%23e&affiliate_ids=19%2C23&hide_closed=false",
    "v2/sports/4/markets/2026-12-06?include_counts=0",
    "v1/sports/4/schedule?include=teams",
    "v2/promotions?date=2026-12-07",
    "v2/events/..%2Fx%3Fy/markets/history?from=2026-12-07T00%3A00%3A00.000Z",
    "v2/events/a%20b%25c%C3%A9",
    "v2/events/...",
  ]);
});

test("values that are refused reject the promise before anything is sent", async () => {
  const { client, calls } = api([[200, {}]]);
  const { events, markets, v1 } = client;
  const list = (params) => () => events.list(4, DAY, params);
  for (const [call, message] of [
    [
      list({ marketIds: [] }),
      "a list parameter must not be empty: leave it out to apply no filter",
    ],
    [list({ marketIds: NaN }), "a list parameter must be a string or a finite number"],
    [list({ marketIds: [1, Infinity] }), "a list item must be a string or a finite number"],
    [list({ marketIds: [null] }), "a list item must be a string or a finite number"],
    [list({ mainLine: "yes" }), "a boolean parameter must be true or false"],
    [list({ participantType: {} }), "a parameter must be a string or a finite number"],
    [
      () => v1.sports.schedule(4, { include: [1, {}] }),
      "a list item must be a string or a finite number",
    ],
    [
      () => markets.history("e", { from: true }),
      "a time parameter must be a string or a finite number",
    ],
    [() => events.list(4, new Date("nope")), "a date parameter is an invalid Date"],
    [() => events.list(4, { year: 2026 }), "a date parameter must be a string or a finite number"],
    ...["", " \t", ".", " .. "].map((value) => [
      () => events.get(value),
      "a path parameter must not be empty, '.' or '..'",
    ]),
    ...[undefined, null, {}, true, NaN].map((value) => [
      () => events.get(value),
      "a path parameter must be a string or a finite number",
    ]),
  ]) {
    // A method gives a promise, so it must never throw on the spot.
    const promise = call();
    assert.equal(String(await failure(promise)), `InvalidArgumentError: ${message}`, inspect(call));
  }
  assert.equal(calls.length, 0);
});
