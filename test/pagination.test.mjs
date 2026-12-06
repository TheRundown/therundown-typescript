import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { InvalidArgumentError } from "../dist/esm/index.js";
import { clientWith, isolateKeyEnv, jsonResponse } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

async function collect(iterator) {
  const out = [];
  for await (const item of iterator) {
    out.push(item);
  }
  return out;
}

const futuresPage = (ids, next) => ({
  meta: next === undefined ? { has_more: false } : { next_cursor: next, has_more: true },
  events: ids.map((id) => ({ event_id: id })),
});

/** Serves pages keyed by the `cursor` query value ("" for the first request). */
function pagedByCursor(pages, queryName = "cursor") {
  return clientWith((call) => {
    const cursor = call.parsed.searchParams.get(queryName) ?? "";
    const page = pages[cursor];
    return page === undefined
      ? jsonResponse({ message: `no page ${cursor}` }, 404)
      : jsonResponse(page);
  });
}

describe("futures.listAll", () => {
  it("follows meta.next_cursor across pages and yields items in order", async () => {
    const { client, calls } = pagedByCursor({
      "": futuresPage(["a", "b"], "c1"),
      c1: futuresPage(["c"], "c2"),
      c2: futuresPage(["d", "e"]),
    });
    const items = await collect(client.futures.listAll(4, { limit: 2 }));
    assert.deepEqual(
      items.map((item) => item.event_id),
      ["a", "b", "c", "d", "e"],
    );
    assert.equal(calls.length, 3);
    assert.deepEqual(
      calls.map((call) => call.parsed.searchParams.get("cursor")),
      [null, "c1", "c2"],
    );
    for (const call of calls) {
      assert.equal(call.parsed.pathname, "/api/v2/sports/4/futures");
      assert.equal(call.parsed.searchParams.get("limit"), "2");
    }
  });

  it("starts from a cursor given in params", async () => {
    const { client, calls } = pagedByCursor({ start: futuresPage(["x"]) });
    const items = await collect(client.futures.listAll(4, { cursor: "start" }));
    assert.equal(items.length, 1);
    assert.equal(calls[0].parsed.searchParams.get("cursor"), "start");
  });

  it("is lazy: no request until the loop reads", async () => {
    const { client, calls } = pagedByCursor({ "": futuresPage(["a"]) });
    const iterator = client.futures.listAll(4);
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(calls.length, 0);
    await collect(iterator);
    assert.equal(calls.length, 1);
  });

  it("stops when the cursor is missing", async () => {
    const { client, calls } = pagedByCursor({ "": futuresPage(["a", "b"]) });
    const items = await collect(client.futures.listAll(4));
    assert.equal(items.length, 2);
    assert.equal(calls.length, 1);
  });

  it("stops when the cursor is empty or null", async () => {
    for (const next of ["", null]) {
      const { client, calls } = clientWith(() =>
        jsonResponse({ meta: { next_cursor: next }, events: [{ event_id: "a" }] }),
      );
      const items = await collect(client.futures.listAll(4));
      assert.equal(items.length, 1);
      assert.equal(calls.length, 1);
    }
  });

  it("stops when a page is empty, even with a cursor", async () => {
    const { client, calls } = pagedByCursor({
      "": futuresPage(["a"], "c1"),
      c1: futuresPage([], "c2"),
      c2: futuresPage(["never"]),
    });
    const items = await collect(client.futures.listAll(4));
    assert.deepEqual(
      items.map((item) => item.event_id),
      ["a"],
    );
    assert.equal(calls.length, 2);
  });

  it("stops when a page has no events field", async () => {
    const { client, calls } = clientWith(() => jsonResponse({ meta: { next_cursor: "c1" } }));
    const items = await collect(client.futures.listAll(4));
    assert.deepEqual(items, []);
    assert.equal(calls.length, 1);
  });

  it("stops when a cursor repeats", async () => {
    const { client, calls } = pagedByCursor({
      "": futuresPage(["a"], "c1"),
      c1: futuresPage(["b"], "c1"),
    });
    const items = await collect(client.futures.listAll(4));
    assert.deepEqual(
      items.map((item) => item.event_id),
      ["a", "b"],
    );
    assert.equal(calls.length, 2);
  });

  it("stops when the cursors loop back to an earlier one", async () => {
    const { client, calls } = pagedByCursor({
      "": futuresPage(["a"], "c1"),
      c1: futuresPage(["b"], "c2"),
      c2: futuresPage(["c"], "c1"),
    });
    const items = await collect(client.futures.listAll(4));
    assert.equal(items.length, 3);
    assert.equal(calls.length, 3);
  });

  it("breaking out of the loop stops further requests", async () => {
    const { client, calls } = pagedByCursor({
      "": futuresPage(["a", "b"], "c1"),
      c1: futuresPage(["c", "d"], "c2"),
      c2: futuresPage(["e"]),
    });
    const seen = [];
    for await (const item of client.futures.listAll(4)) {
      seen.push(item.event_id);
      if (item.event_id === "c") {
        break;
      }
    }
    assert.deepEqual(seen, ["a", "b", "c"]);
    assert.equal(calls.length, 2);
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(calls.length, 2);
  });

  it("breaking inside the first page makes no second request", async () => {
    const { client, calls } = pagedByCursor({
      "": futuresPage(["a", "b"], "c1"),
      c1: futuresPage(["c"]),
    });
    for await (const _item of client.futures.listAll(4)) {
      break;
    }
    assert.equal(calls.length, 1);
  });

  it("passes per call options to every page", async () => {
    const { client, calls } = pagedByCursor({
      "": futuresPage(["a"], "c1"),
      c1: futuresPage(["b"]),
    });
    await collect(client.futures.listAll(4, {}, { headers: { "X-Page": "yes" } }));
    for (const call of calls) {
      assert.equal(call.headers.get("X-Page"), "yes");
    }
  });

  it("propagates an error from a later page", async () => {
    const { client } = pagedByCursor({ "": futuresPage(["a"], "missing") });
    const seen = [];
    await assert.rejects(
      async () => {
        for await (const item of client.futures.listAll(4)) {
          seen.push(item.event_id);
        }
      },
      (error) => error.status === 404,
    );
    assert.deepEqual(seen, ["a"]);
  });

  it("validates arguments when the loop starts", async () => {
    const { client, calls } = clientWith(() => jsonResponse(futuresPage([])));
    await assert.rejects(collect(client.futures.listAll(4, { marketIds: [] })), (error) => {
      return error instanceof InvalidArgumentError;
    });
    assert.equal(calls.length, 0);
  });
});

describe("promotions.listAll", () => {
  const page = (ids, next) => ({
    next_cursor: next,
    promotions: ids.map((id) => ({ promo_id: id })),
  });

  it("follows the top-level next_cursor and stops on null", async () => {
    const { client, calls } = pagedByCursor({
      "": page(["p1", "p2"], "n1"),
      n1: page(["p3"], "n2"),
      n2: page(["p4"], null),
    });
    const items = await collect(client.promotions.listAll());
    assert.deepEqual(
      items.map((item) => item.promo_id),
      ["p1", "p2", "p3", "p4"],
    );
    assert.deepEqual(
      calls.map((call) => call.parsed.searchParams.get("cursor")),
      [null, "n1", "n2"],
    );
    assert.equal(calls[0].parsed.pathname, "/api/v2/promotions");
  });

  it("stops when next_cursor is absent", async () => {
    const { client, calls } = clientWith(() => jsonResponse({ promotions: [{ promo_id: "x" }] }));
    const items = await collect(client.promotions.listAll());
    assert.equal(items.length, 1);
    assert.equal(calls.length, 1);
  });

  it("keeps other params on every page", async () => {
    const { client, calls } = pagedByCursor({
      "": page(["a"], "n1"),
      n1: page(["b"], null),
    });
    await collect(client.promotions.listAll({ affiliateIds: [19, 23] }));
    for (const call of calls) {
      assert.equal(call.parsed.searchParams.get("affiliate_ids"), "19,23");
    }
  });

  it("stops on a repeated cursor and on an empty page", async () => {
    const repeat = pagedByCursor({ "": page(["a"], "n1"), n1: page(["b"], "n1") });
    assert.equal((await collect(repeat.client.promotions.listAll())).length, 2);
    const empty = pagedByCursor({ "": page(["a"], "n1"), n1: page([], "n2") });
    assert.equal((await collect(empty.client.promotions.listAll())).length, 1);
    assert.equal(empty.calls.length, 2);
  });

  it("break stops further requests", async () => {
    const { client, calls } = pagedByCursor({
      "": page(["a"], "n1"),
      n1: page(["b"], null),
    });
    for await (const _item of client.promotions.listAll()) {
      break;
    }
    assert.equal(calls.length, 1);
  });
});

describe("v1.sports.scheduleAll", () => {
  const schedule = (uuids) => ({ schedules: uuids.map((uuid) => ({ event_uuid: uuid })) });

  function byLastUuid(pages) {
    return pagedByCursor(pages, "last_event_uuid");
  }

  it("pages by the last item's event_uuid, sent as last_event_uuid", async () => {
    const { client, calls } = byLastUuid({
      "": schedule(["u1", "u2"]),
      u2: schedule(["u3", "u4"]),
      u4: schedule(["u5"]),
      u5: schedule([]),
    });
    const items = await collect(client.v1.sports.scheduleAll(4, { limit: 2 }));
    assert.deepEqual(
      items.map((item) => item.event_uuid),
      ["u1", "u2", "u3", "u4", "u5"],
    );
    assert.deepEqual(
      calls.map((call) => call.parsed.searchParams.get("last_event_uuid")),
      [null, "u2", "u4", "u5"],
    );
    for (const call of calls) {
      assert.equal(call.parsed.pathname, "/api/v1/sports/4/schedule");
      assert.equal(call.parsed.searchParams.get("limit"), "2");
    }
  });

  it("starts from params.lastEventUuid", async () => {
    const { client, calls } = byLastUuid({ begin: schedule(["u9"]), u9: schedule([]) });
    const items = await collect(client.v1.sports.scheduleAll(4, { lastEventUuid: "begin" }));
    assert.equal(items.length, 1);
    assert.equal(calls[0].parsed.searchParams.get("last_event_uuid"), "begin");
  });

  it("stops when the last item has no event_uuid", async () => {
    const { client, calls } = clientWith(() => jsonResponse({ schedules: [{ id: "1" }] }));
    const items = await collect(client.v1.sports.scheduleAll(4));
    assert.equal(items.length, 1);
    assert.equal(calls.length, 1);
  });

  it("stops when a page repeats the same last event_uuid", async () => {
    const { client, calls } = byLastUuid({
      "": schedule(["u1"]),
      u1: schedule(["u1"]),
    });
    const items = await collect(client.v1.sports.scheduleAll(4));
    assert.equal(items.length, 2);
    assert.equal(calls.length, 2);
  });

  it("stops on a page with no schedules", async () => {
    const { client, calls } = clientWith(() => jsonResponse({}));
    const items = await collect(client.v1.sports.scheduleAll(4));
    assert.deepEqual(items, []);
    assert.equal(calls.length, 1);
  });

  it("break stops further requests", async () => {
    const { client, calls } = byLastUuid({
      "": schedule(["u1", "u2"]),
      u2: schedule(["u3"]),
    });
    for await (const _item of client.v1.sports.scheduleAll(4)) {
      break;
    }
    assert.equal(calls.length, 1);
  });

  it("keeps the other params on every page", async () => {
    const { client, calls } = byLastUuid({
      "": schedule(["u1"]),
      u1: schedule([]),
    });
    await collect(
      client.v1.sports.scheduleAll(4, { seasonYear: 2026, include: ["teams", "scores"] }),
    );
    for (const call of calls) {
      assert.equal(call.parsed.searchParams.get("season_year"), "2026");
      assert.deepEqual(call.parsed.searchParams.getAll("include"), ["teams", "scores"]);
    }
  });
});
