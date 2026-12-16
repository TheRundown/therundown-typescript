// Live checks that call the real API. They only read data. The last one needs a plan with
// streams.
//
//   THERUNDOWN_API_KEY=... npm run test:integration
import assert from "node:assert/strict";
import { test } from "node:test";
import { APIError, AuthenticationError, TheRundown } from "../../dist/esm/index.js";

const NFL = 2;
const NBA = 4;

/** A date with NBA games. */
async function gameDay(client) {
  const { data } = await client.sports.dates(NBA);
  return String(data.dates[0]).slice(0, 10);
}

test("lists with the key in the URL", async () => {
  const client = new TheRundown({ auth: "query" });
  const sports = await client.sports.list();
  const teams = await client.sports.teams(NBA);
  const markets = await client.markets.list();
  const books = await client.reference.affiliates();
  for (const list of [sports.data.sports, teams.data.teams, markets.data, books.data.affiliates]) {
    assert.ok(list.length > 0);
  }
});

test("events, their prices and the changes since", async () => {
  const client = new TheRundown();
  const options = { marketIds: [1, 2, 3], mainLine: true };
  const { data, response } = await client.events.list(NBA, await gameDay(client), options);
  assert.equal(typeof response.datapoints, "number");
  assert.ok(response.requestId);
  assert.ok(data.events.length > 0);
  assert.ok(data.events.every((event) => event.sport_id === NBA));
  await client.markets.delta({ lastId: data.meta.delta_last_id });
});

test("futures page by page", async () => {
  const seen = new Set();
  for await (const { event_id: id } of new TheRundown().futures.listAll(NFL, { limit: 5 })) {
    assert.ok(id && !seen.has(id), `the ID ${id} is empty or repeated`);
    if (seen.add(id).size === 12) {
      break;
    }
  }
  assert.ok(seen.size > 5, `one page only: ${[...seen]}`);
});

test("errors", async () => {
  const wrong = new TheRundown({ apiKey: "not-a-real-key" });
  await assert.rejects(wrong.events.get("evt-1"), AuthenticationError);
  await assert.rejects(new TheRundown().events.get("no-such-event"), (error) => {
    assert.ok(error instanceof APIError, error);
    assert.ok([400, 404].includes(error.status) && error.requestId, error.message);
    return true;
  });
});

// One after the other, because a plan may allow only one open stream.
test("streams", { timeout: 60_000 }, async () => {
  const client = new TheRundown();

  const prices = client.stream.markets();
  assert.equal((await prices.next()).value.type, "market_price");
  assert.equal(prices.state, "open");
  prices.close();
  assert.equal(prices.state, "closed");

  const v1 = client.stream.v1();
  const line = (await v1.next()).value;
  assert.ok(line.type && line.data, JSON.stringify(line));
  v1.close();

  const all = client.stream.multiplexed();
  const types = [];
  await all.subscribe("scores", { sportIds: [NBA], date: await gameDay(client), snapshot: true });
  for await (const { type } of all) {
    types.push(type);
    if (type.startsWith("snapshot_")) {
      break;
    }
  }
  all.close();
  assert.deepEqual(new Set(types), new Set(["subscribed", "snapshot", "snapshot_complete"]));
});
