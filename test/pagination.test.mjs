// The methods that go through every page.
import assert from "node:assert/strict";
import { test } from "node:test";
import { api, paths } from "./helpers.mjs";

const page = (ids, next_cursor) => [
  200,
  { meta: { next_cursor }, events: [...ids].map((id) => ({ event_id: id })) },
];

async function collect(iterator) {
  const out = [];
  for await (const item of iterator) {
    out.push(item);
  }
  return out;
}

for (const [name, all, pages, url] of [
  [
    "futures.listAll",
    ({ futures }, cursor, options) =>
      futures.listAll(4, { limit: 1, marketIds: [1, 2], cursor }, options),
    [
      { meta: { next_cursor: "c2" }, events: [{ event_id: "a" }, { event_id: "b" }] },
      { events: [{ event_id: "c" }] },
    ],
    "v2/sports/4/futures?limit=1&cursor={}&market_ids=1%2C2",
  ],
  [
    "markets.historyAll",
    ({ markets }, cursor, options) => markets.historyAll("e1", { limit: 2, cursor }, options),
    [
      { meta: { next_cursor: "c2" }, history: [{ id: 3 }, { id: 2 }] },
      { meta: { has_more: false }, history: [{ id: 1 }] },
    ],
    "v2/events/e1/markets/history?limit=2&cursor={}",
  ],
  [
    "promotions.listAll",
    ({ promotions }, cursor, options) =>
      promotions.listAll({ affiliateIds: [19], cursor }, options),
    [
      { next_cursor: "c2", promotions: [{ promo_id: "a" }] },
      { meta: { next_cursor: "other" }, promotions: [{ promo_id: "b" }] },
    ],
    "v2/promotions?affiliate_ids=19&cursor={}",
  ],
  [
    "v1.sports.scheduleAll",
    ({ v1 }, lastEventUuid, options) =>
      v1.sports.scheduleAll(4, { limit: 2, lastEventUuid }, options),
    [
      { schedules: [{ event_uuid: "x" }, { event_uuid: "c2" }] },
      { schedules: [{ event_id: "b" }] },
    ],
    "v1/sports/4/schedule?limit=2&last_event_uuid={}",
  ],
]) {
  test(`${name} reads every page`, async () => {
    const { client, calls } = api(pages.map((body) => [200, body]));
    const items = await collect(all(client, "c1", { headers: { "X-Mark": "1" } }));
    assert.deepEqual(
      items,
      pages.flatMap((body) => Object.values(body).find(Array.isArray)),
    );
    assert.deepEqual(paths(calls), [url.replace("{}", "c1"), url.replace("{}", "c2")]);
    assert.ok(calls.every(({ headers }) => headers.get("X-Mark") === "1"));
  });
}

test("where the pages end", async () => {
  for (const [pages, items, cursors] of [
    [[page("ab", "c2"), page("c", "c3"), page("d")], "abcd", [null, "c2", "c3"]],
    [[page("a", ""), page("x")], "a", [null]],
    [[page("a", null), page("x")], "a", [null]],
    // A page without items, or without its list, does not end the walk.
    [[page("a", "c2"), page("", "c3"), page("x")], "ax", [null, "c2", "c3"]],
    [[[200, { meta: { next_cursor: "c2" } }], page("x")], "x", [null, "c2"]],
    // A cursor that comes back would go round for ever.
    [[page("a", "c2"), page("b", "c2"), page("x")], "ab", [null, "c2"]],
    [[page("a", "c2"), page("", "c2"), page("x")], "a", [null, "c2"]],
    [[page("a", "c2"), page("b", "c3"), page("c", "c2"), page("x")], "abc", [null, "c2", "c3"]],
  ]) {
    const { client, calls } = api(pages);
    const found = await collect(client.futures.listAll(4));
    assert.equal(found.map((item) => item.event_id).join(""), items);
    const sent = calls.map(({ url }) => new URL(url).searchParams.get("cursor"));
    assert.deepEqual(sent, cursors);
  }
  for (const body of [{}, { schedules: [] }]) {
    const { client, calls } = api([[200, body]]);
    assert.deepEqual(await collect(client.v1.sports.scheduleAll(4)), []);
    assert.equal(calls.length, 1);
  }
});

test("the cursor it started from ends the pages", async () => {
  const { client, calls } = api([page("a", "c1"), page("x")]);
  const found = await collect(client.futures.listAll(4, { cursor: "c1" }));
  assert.equal(found.map((item) => item.event_id).join(""), "a");
  assert.equal(calls.length, 1);
});

// A page is empty when the plan may see none of its rows. Older rows still follow.
test("markets.historyAll reads past an empty page to the older rows", async () => {
  const { client, calls } = api(
    [
      { meta: { has_more: true, next_cursor: "c2" }, history: [{ id: 3 }] },
      { meta: { has_more: true, next_cursor: "c3" }, history: [] },
      { meta: { has_more: false }, history: [{ id: 1 }] },
    ].map((body) => [200, body]),
  );
  const items = await collect(client.markets.historyAll("e1", { limit: 2 }));
  assert.deepEqual(items, [{ id: 3 }, { id: 1 }]);
  assert.deepEqual(paths(calls), [
    "v2/events/e1/markets/history?limit=2",
    "v2/events/e1/markets/history?limit=2&cursor=c2",
    "v2/events/e1/markets/history?limit=2&cursor=c3",
  ]);
});

test("a page is read when the loop gets there", async () => {
  const { client, calls } = api([page("ab", "c2"), page("c", "c3"), [404, {}]]);
  const iterator = client.futures.listAll(4);
  assert.equal(calls.length, 0);
  for (const [id, requests] of [
    ["a", 1],
    ["b", 1],
    ["c", 2],
  ]) {
    const { value } = await iterator.next();
    assert.deepEqual([value.event_id, calls.length], [id, requests]);
  }
  await assert.rejects(iterator.next(), { name: "NotFoundError" });
});
