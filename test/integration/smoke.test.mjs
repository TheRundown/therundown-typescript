// Integration smoke test: calls the live API. Skipped unless THERUNDOWN_API_KEY is set.
//
//   THERUNDOWN_API_KEY=... npm run test:integration
//
// It reads data, opens one WebSocket connection at a time and closes it as soon as each check
// is done. The stream checks are skipped when the key's plan has no WebSocket access.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  APIError,
  AuthenticationError,
  PermissionDeniedError,
  RateLimitError,
  TheRundown,
} from "../../dist/esm/index.js";

const key = process.env.THERUNDOWN_API_KEY;
const skip = key ? false : "THERUNDOWN_API_KEY is not set";
const NBA = 4;
const NFL = 2;

/** Skips the test when the plan has no WebSocket access or its connection slot is in use. */
function skipWithoutStreamAccess(t, error) {
  if (error instanceof PermissionDeniedError || error instanceof RateLimitError) {
    t.skip(`stream not available for this key: ${error.message}`);
    return true;
  }
  return false;
}

describe("REST", { skip }, () => {
  const client = new TheRundown({ apiKey: key });

  it("lists sports without a key", async () => {
    // A client built while no key variable is set has no key.
    const saved = {};
    for (const name of ["THERUNDOWN_API_KEY", "RUNDOWN_KEY"]) {
      saved[name] = process.env[name];
      delete process.env[name];
    }
    let keyless;
    try {
      keyless = new TheRundown();
    } finally {
      for (const [name, value] of Object.entries(saved)) {
        if (value !== undefined) {
          process.env[name] = value;
        }
      }
    }
    assert.equal(keyless.hasApiKey, false);
    const { data, response } = await keyless.sports.list();
    assert.equal(response.status, 200);
    assert.ok(Array.isArray(data.sports) && data.sports.length > 0);
    assert.equal(typeof data.sports[0].sport_id, "number");
    assert.equal(typeof data.sports[0].sport_name, "string");
  });

  it("gets events with markets and reports usage headers", async () => {
    const { data, response } = await client.events.list(NBA, new Date(), {
      marketIds: [1, 2, 3],
      mainLine: true,
    });
    assert.equal(response.status, 200);
    assert.ok(Array.isArray(data.events ?? []));
    assert.equal(typeof response.tier, "string");
    assert.equal(typeof response.datapoints, "number");
    assert.equal(typeof response.requestId, "string");
    for (const event of data.events ?? []) {
      assert.equal(typeof event.event_id, "string");
      assert.equal(event.sport_id, NBA);
    }
  });

  it("accepts the key as a query parameter", async () => {
    const { data, response } = await new TheRundown({ apiKey: key, auth: "query" }).sports.dates(
      NBA,
    );
    assert.equal(response.status, 200);
    assert.ok(Array.isArray(data.dates));
  });

  it("pages through futures", async () => {
    const seen = new Set();
    for await (const competition of client.futures.listAll(NFL, { limit: 5 })) {
      assert.equal(typeof competition.event_id, "string");
      assert.ok(!seen.has(competition.event_id), "no competition is repeated");
      seen.add(competition.event_id);
      if (seen.size >= 12) {
        break;
      }
    }
    assert.ok(seen.size > 0);
  });

  it("lists market definitions, sportsbooks and teams", async () => {
    const [markets, affiliates, teams] = await Promise.all([
      client.markets.list(),
      client.reference.affiliates(),
      client.sports.teams(NBA),
    ]);
    assert.ok((markets.data.length ?? 0) > 0);
    assert.ok((affiliates.data.affiliates?.length ?? 0) > 0);
    assert.ok((teams.data.teams?.length ?? 0) > 0);
  });

  it("rejects a key that is not valid with AuthenticationError", async () => {
    const bad = new TheRundown({ apiKey: "sdk-integration-test-invalid-key", maxRetries: 0 });
    await assert.rejects(bad.events.list(NBA, new Date()), (error) => {
      assert.ok(error instanceof AuthenticationError, `got ${error?.constructor?.name}`);
      assert.equal(error.status, 401);
      return true;
    });
  });

  it("reports an unknown event as an APIError with a request id", async () => {
    await assert.rejects(client.events.get("sdk-integration-test-no-such-event"), (error) => {
      assert.ok(error instanceof APIError, `got ${error?.constructor?.name}`);
      assert.ok(error.status === 400 || error.status === 404);
      assert.equal(typeof error.message, "string");
      assert.equal(typeof error.requestId, "string");
      return true;
    });
  });
});

describe("WebSocket streams", { skip }, () => {
  const client = new TheRundown({ apiKey: key });

  it("opens the markets stream and closes it cleanly", { timeout: 60_000 }, async (t) => {
    const stream = client.stream.markets({ usageFrames: 15 }, { reconnect: false });
    try {
      await stream.opened();
    } catch (error) {
      if (skipWithoutStreamAccess(t, error)) {
        return;
      }
      throw error;
    }
    assert.equal(stream.state, "open");
    // Prices move all day; a usage message arrives within 15 seconds in any case.
    const first = await stream.next();
    assert.equal(first.done, false);
    assert.ok(["market_price", "usage"].includes(first.value.type), first.value.type);
    stream.close();
    assert.equal(stream.state, "closed");
    assert.equal((await stream.next()).done, true);
  });

  it(
    "subscribes on the multiplexed stream and receives a snapshot",
    { timeout: 60_000 },
    async (t) => {
      const stream = client.stream.multiplexed({ reconnect: false });
      try {
        let subscription;
        try {
          subscription = await stream.subscribe("scores", {
            sportIds: [NBA],
            date: new Date(),
            snapshot: true,
          });
        } catch (error) {
          if (skipWithoutStreamAccess(t, error)) {
            return;
          }
          throw error;
        }
        assert.equal(subscription.channel, "scores");
        const types = [];
        for await (const frame of stream) {
          types.push(frame.type);
          if (frame.type === "snapshot_complete" || frame.type === "snapshot_error") {
            break;
          }
          assert.ok(types.length < 500, "the snapshot ends");
        }
        // A usage message can come first; the snapshot follows the subscription.
        assert.ok(types.includes("subscribed"), types.join(","));
        assert.ok(types.includes("snapshot"), types.join(","));
        assert.equal(types.at(-1), "snapshot_complete");
      } finally {
        stream.close();
      }
    },
  );
});
