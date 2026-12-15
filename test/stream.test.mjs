import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, describe, it } from "node:test";
import { inspect } from "node:util";
import { WebSocketServer } from "ws";
import {
  APIConnectionError,
  AuthenticationError,
  BadRequestError,
  InvalidArgumentError,
  MissingAPIKeyError,
  PermissionDeniedError,
  RateLimitError,
  ServerError,
  StreamActionError,
  StreamBufferOverflowError,
  StreamClosedError,
  TheRundown,
} from "../dist/esm/index.js";
import { KEY, isolateKeyEnv, sleep, waitFor } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const RECONNECT = { initialDelayMs: 5, maxDelayMs: 20 };
const RETRY_CLOSE = "server_shutdown:retry_with_backoff";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Defines a test with a generous timeout so a hang fails fast instead of stalling the run. */
function test(name, fn) {
  it(name, { timeout: 15000 }, fn);
}

/**
 * Runs `fn(server)` with a local WebSocket server. `server.stream.markets()` and the other
 * stream methods open a stream on it, which is closed at the end.
 *
 * `refuse(attempt)` may return `[status, body, headers]` to refuse a connection, or "drop" to
 * end it without an answer.
 */
async function run(fn, { refuse, onConnection } = {}) {
  const server = { attempts: 0, connections: [] };
  const wss = new WebSocketServer({
    host: "127.0.0.1",
    port: 0,
    verifyClient: ({ req }, done) => {
      server.attempts += 1;
      const refusal = refuse?.(server.attempts, req);
      if (refusal === undefined) {
        done(true);
      } else if (refusal === "drop") {
        req.socket.destroy();
      } else {
        const [status, body, headers] = refusal;
        done(false, status, JSON.stringify(body), {
          "Content-Type": "application/json",
          ...headers,
        });
      }
    },
  });
  await new Promise((resolve) => wss.once("listening", resolve));
  wss.on("connection", (ws, { url, headers }) => {
    const connection = {
      ws,
      url,
      headers,
      received: [],
      closed: null,
      send: (...frames) => {
        for (const frame of frames) {
          ws.send(typeof frame === "string" ? frame : JSON.stringify(frame));
        }
      },
    };
    server.connections.push(connection);
    ws.on("message", (data) => connection.received.push(JSON.parse(data.toString())));
    ws.on("close", (code, reason) => {
      connection.closed = { code, reason: reason.toString() };
    });
    onConnection?.(connection, server.connections.length);
  });
  const baseUrl = `http://127.0.0.1:${wss.address().port}`;
  const opened = [];
  server.client = (options) => {
    const { stream } = new TheRundown({ apiKey: KEY, baseUrl, ...options });
    const track = (created) => {
      opened.push(created);
      return created;
    };
    return {
      markets: (...args) => track(stream.markets(...args)),
      multiplexed: (...args) => track(stream.multiplexed(...args)),
      v1: (...args) => track(stream.v1(...args)),
    };
  };
  server.stream = server.client();
  server.keyless = new TheRundown({ baseUrl }).stream;
  try {
    await fn(server);
  } finally {
    for (const stream of opened) {
      stream.close();
    }
    for (const ws of wss.clients) {
      ws.terminate();
    }
    await new Promise((resolve) => wss.close(resolve));
  }
}

async function take(stream, count) {
  const out = [];
  while (out.length < count) {
    const { value, done } = await stream.next();
    assert.equal(done, false, "the stream ended early");
    out.push(value);
  }
  return out;
}

const DONE = { value: undefined, done: true };
const HEARTBEAT = { meta: { type: "heartbeat" }, data: {} };
const price = (n) => ({
  meta: { type: "market_price" },
  data: { price: String(n) },
});
const prices = (messages) => messages.map((message) => message.data.price);
const delta = (id, kind, data, extra) => ({
  type: "delta",
  id,
  data: { meta: { type: kind }, data },
  ...extra,
});
const play = (id, event_id, sequence) => delta(id, "play", { event_id, sequence });

/** Answers every `subscribe` action with a `subscribed` frame. */
function autoSubscribe(connection) {
  connection.ws.on("message", (data) => {
    const { action, id } = JSON.parse(data.toString());
    if (action === "subscribe") {
      connection.send({ type: "subscribed", id });
    }
  });
}

/** Closes connection `index` and returns what the client sends on the next one. */
async function afterReconnect(server, count) {
  server.connections[0].ws.close(1001, RETRY_CLOSE);
  await waitFor(() => server.connections[1]?.received.length >= count, 3000, "the next connection");
  await sleep(40);
  return server.connections[1].received;
}

// ---------------------------------------------------------------------------
// Any stream. Captured frames of every kind are in stream-frames.test.mjs.
// ---------------------------------------------------------------------------

describe("opening and closing", () => {
  test("the URL holds every filter, and the key and custom headers are sent", async () => {
    await run(async (server) => {
      const stream = server.client({ headers: { "X-Trace": "abc" } }).markets(
        {
          sportIds: [4, 6],
          eventIds: ["e1", "e2"],
          marketIds: [1, 2, 3],
          affiliateIds: [19],
          mainLine: true,
          includeLive: false,
          excludeLiquidityOnly: true,
          excludeAlternatesAffiliateIds: [3, 22],
        },
        { usageFrames: 30 },
      );
      await stream.opened();
      const [{ url, headers }] = server.connections;
      const { pathname, searchParams } = new URL(url, "http://localhost");
      assert.equal(pathname, "/api/v2/ws/markets");
      assert.deepEqual(Object.fromEntries(searchParams), {
        sport_ids: "4,6",
        event_ids: "e1,e2",
        market_ids: "1,2,3",
        affiliate_ids: "19",
        main_line: "true",
        include_live: "false",
        exclude_liquidity_only: "true",
        exclude_alternates_affiliate_ids: "3,22",
        usage_frames: "30",
      });
      assert.equal(headers["x-therundown-key"], KEY);
      assert.equal(headers["x-trace"], "abc");
      assert.match(headers["user-agent"], /^therundown-typescript\//);
    });
  });

  test("false switches are left out, and auth query puts the key in the URL", async () => {
    await run(async (server) => {
      const streams = server.client({ auth: "query" });
      await streams.markets({ mainLine: false, excludeLiquidityOnly: false }).opened();
      const [{ url, headers }] = server.connections;
      assert.equal(url, `/api/v2/ws/markets?key=${KEY}`);
      assert.equal(headers["x-therundown-key"], undefined);
    });
  });

  test("the V1 stream has its own path and filters", async () => {
    await run(async (server) => {
      const date = new Date("2026-12-06T12:00:00Z");
      await server.stream.v1({ sportIds: [4], eventIds: ["e1"], date, v2Prices: false }).opened();
      await server.stream.v1({ affiliateIds: [0, 19], v2Prices: true }).opened();
      assert.deepEqual(
        server.connections.map((connection) => decodeURIComponent(connection.url)),
        [
          "/api/v1/ws?sport_ids=4&event_ids=e1&date=2026-12-06&v2_prices=0",
          "/api/v1/ws?affiliate_ids=0,19",
        ],
      );
    });
  });

  test("a missing key or a bad option throws before any connection", async () => {
    await run(async (server) => {
      for (const kind of ["markets", "multiplexed", "v1"]) {
        assert.throws(() => server.keyless[kind](), MissingAPIKeyError, kind);
      }
      for (const options of [
        { maxBufferedMessages: 0 },
        { heartbeatTimeoutMs: -1 },
        { connectTimeoutMs: 0 },
        { reconnect: { initialDelayMs: -5 } },
        { usageFrames: 1.5 },
        { usageFrames: -1 },
        { subscribeTimeoutMs: 0 },
        { subscribeTimeoutMs: Number.NaN },
        { subscribeTimeoutMs: "30" },
      ]) {
        const open = () => server.stream.multiplexed(options);
        assert.throws(open, InvalidArgumentError, inspect(options));
      }
      await sleep(40);
      assert.equal(server.attempts, 0);
    });
  });

  test("state and opened() follow the connection, with a wait before the next one", async () => {
    await run(async (server) => {
      const stream = server.stream.markets(
        {},
        { reconnect: { initialDelayMs: 200, maxDelayMs: 200 } },
      );
      assert.equal(stream.state, "connecting");
      await stream.opened();
      assert.equal(stream.state, "open");
      const closing = Date.now();
      server.connections[0].ws.close(1001, RETRY_CLOSE);
      await waitFor(() => stream.state === "reconnecting", 2000, "reconnecting");
      await stream.opened();
      // 200 ms, less up to a quarter.
      assert.ok(Date.now() - closing >= 149, "waited before it connected again");
      assert.equal(stream.state, "open");
      const early = server.stream.markets();
      const opened = early.opened();
      for (const each of [stream, early]) {
        each.close();
        assert.equal(each.state, "closed");
        await assert.rejects(each.opened(), StreamClosedError);
      }
      await assert.rejects(opened, StreamClosedError);
    });
  });

  test("close() ends a waiting loop quietly, with code 1000", async () => {
    await run(async (server) => {
      const stream = server.stream.markets();
      await stream.opened();
      const waiting = stream.next();
      stream.close();
      stream.close();
      assert.deepEqual(await waiting, DONE);
      assert.deepEqual(await stream.next(), DONE);
      await waitFor(() => server.connections[0].closed, 2000, "server close");
      assert.equal(server.connections[0].closed.code, 1000);
    });
  });

  test("leaving the loop closes the stream for good", async () => {
    await run(
      async (server) => {
        const stream = server.stream.markets({}, { reconnect: RECONNECT });
        for await (const _message of stream) {
          break;
        }
        assert.equal(stream.state, "closed");
        assert.deepEqual(await stream.next(), DONE, "the unread message is dropped");
        await waitFor(() => server.connections[0].closed, 2000, "server close");
        assert.equal(server.connections[0].closed.code, 1000);
        await sleep(60);
        assert.equal(server.attempts, 1);
      },
      { onConnection: (c) => c.send(price(1), price(2)) },
    );
  });

  test("an aborted signal closes the stream, or keeps it from connecting", async () => {
    await run(async (server) => {
      const controller = new AbortController();
      const options = { signal: controller.signal };
      const stream = server.stream.markets({}, options);
      await stream.opened();
      controller.abort();
      const late = server.stream.markets({}, options);
      assert.equal(stream.state, "closed");
      assert.equal(late.state, "closed");
      assert.deepEqual(await late.next(), DONE);
      await sleep(40);
      assert.equal(server.attempts, 1);
    });
  });
});

describe("messages", () => {
  test("a frame keeps its own type, and what is not a JSON object is skipped", async () => {
    const usage = { type: "usage", meta: { type: "other" }, data: {} };
    await run(
      async (server) => {
        assert.deepEqual(await take(server.stream.markets(), 1), [usage]);
      },
      { onConnection: (c) => c.send("not json", "[1,2]", "null", usage) },
    );
  });

  test("too many unread messages end the stream after the ones it kept", async () => {
    await run(
      async (server) => {
        const stream = server.stream.markets({}, { maxBufferedMessages: 3, reconnect: RECONNECT });
        await waitFor(() => stream.state === "closed", 3000, "overflow");
        assert.deepEqual(prices(await take(stream, 3)), ["0", "1", "2"]);
        await assert.rejects(stream.next(), (error) => {
          assert.ok(error instanceof StreamBufferOverflowError);
          assert.equal(error.limit, 3);
          return true;
        });
        assert.deepEqual(await stream.next(), DONE);
        await sleep(50);
        assert.equal(server.attempts, 1);
      },
      {
        onConnection: (c) => c.send(price(0), price(1), price(2), price(3), price(4)),
      },
    );
  });

  test("silence for heartbeatTimeoutMs means a new connection", async () => {
    const closes = [];
    await run(async (server) => {
      server.stream.markets(
        {},
        {
          heartbeatTimeoutMs: 100,
          reconnect: RECONNECT,
          onClose: (info) => closes.push(info),
        },
      );
      await waitFor(() => server.connections.length >= 2, 4000, "a second connection");
      assert.equal(closes[0].code, 1006);
      assert.equal(closes[0].reason, "heartbeat_timeout");
      assert.equal(closes[0].willReconnect, true);
    });
  });

  test("heartbeats, or a heartbeatTimeoutMs of 0, keep the connection", async () => {
    let timer;
    await run(
      async (server) => {
        server.stream.markets({}, { heartbeatTimeoutMs: 150, reconnect: RECONNECT });
        await waitFor(() => server.connections.length === 1, 2000, "the first stream");
        server.stream.markets({}, { heartbeatTimeoutMs: 0, reconnect: RECONNECT });
        await sleep(450);
        clearInterval(timer);
        assert.equal(server.attempts, 2);
      },
      {
        onConnection: (c, number) => {
          if (number === 1) {
            timer = setInterval(() => c.send(HEARTBEAT), 40);
          }
        },
      },
    );
  });
});

// ---------------------------------------------------------------------------
// Reconnecting
// ---------------------------------------------------------------------------

describe("reconnecting", () => {
  test("a server close is reported and followed by a new connection", async () => {
    const opens = [];
    const closes = [];
    await run(
      async (server) => {
        const stream = server.stream.markets(
          {},
          {
            reconnect: RECONNECT,
            onOpen: (info) => opens.push(info),
            onClose: (info) => closes.push(info),
          },
        );
        assert.deepEqual(prices(await take(stream, 2)), ["1", "2"]);
        assert.deepEqual(opens, [{ reconnected: false }, { reconnected: true }]);
        const [{ retryInMs, ...close }] = closes;
        assert.deepEqual(close, {
          code: 1001,
          reason: RETRY_CLOSE,
          willReconnect: true,
        });
        assert.equal(typeof retryInMs, "number");
      },
      {
        onConnection: (c, number) => {
          c.send(price(number));
          if (number === 1) {
            c.ws.close(1001, RETRY_CLOSE);
          }
        },
      },
    );
  });

  test("a close that says not to reconnect ends the stream, after the messages before it", async () => {
    const closes = [];
    const reason = "quota_exceeded:do_not_reconnect_until_reset";
    await run(
      async (server) => {
        const stream = server.stream.markets(
          {},
          { reconnect: RECONNECT, onClose: (info) => closes.push(info) },
        );
        await waitFor(() => stream.state === "closed", 2000, "the close");
        assert.deepEqual(prices(await take(stream, 1)), ["1"]);
        await assert.rejects(stream.next(), (error) => {
          assert.ok(error instanceof StreamClosedError);
          assert.equal(error.code, 4001);
          assert.equal(error.reason, reason);
          return true;
        });
        assert.deepEqual(await stream.next(), DONE);
        assert.deepEqual(closes, [{ code: 4001, reason, willReconnect: false, retryInMs: null }]);
        await sleep(50);
        assert.equal(server.attempts, 1);
      },
      {
        onConnection: (c) => {
          c.send(price(1));
          c.ws.close(4001, reason);
        },
      },
    );
  });

  test("with reconnect false any close ends a waiting loop with StreamClosedError", async () => {
    await run(
      async (server) => {
        const stream = server.stream.markets({}, { reconnect: false });
        await assert.rejects(
          (async () => {
            for await (const _message of stream) {
              // Nothing arrives before the close.
            }
          })(),
          (error) => error instanceof StreamClosedError && error.code === 1001,
        );
        assert.deepEqual(await stream.next(), DONE);
        await sleep(50);
        assert.equal(server.attempts, 1);
      },
      {
        onConnection: (c) => setTimeout(() => c.ws.close(1001, RETRY_CLOSE), 10),
      },
    );
  });

  test("a first connection is tried five times by default", async () => {
    await run(
      async (server) => {
        const stream = server.stream.markets({}, { reconnect: RECONNECT });
        await assert.rejects(stream.next(), {
          name: "ServerError",
          status: 503,
        });
        assert.equal(server.attempts, 5);
        assert.equal(stream.state, "closed");
      },
      { refuse: () => [503, { error: "try again shortly" }] },
    );
  });

  test("a connection that closes right after opening counts as a failed attempt", async () => {
    await run(
      async (server) => {
        const stream = server.stream.markets({}, { reconnect: { ...RECONNECT, maxAttempts: 3 } });
        await assert.rejects(stream.next(), {
          name: "StreamClosedError",
          code: 1001,
          message: /could not be restored in 3 attempts/,
        });
        assert.equal(server.attempts, 3);
      },
      { onConnection: (c) => c.ws.close(1001, RETRY_CLOSE) },
    );
  });

  test("after a healthy connection the limit counts the attempts to reconnect", async () => {
    // A connection counts as healthy once it has been open for five seconds: move the clock.
    const realNow = Date.now;
    let ahead = 0;
    Date.now = () => realNow() + ahead;
    const closes = [];
    try {
      await run(
        async (server) => {
          const stream = server.stream.markets(
            {},
            {
              reconnect: { ...RECONNECT, maxAttempts: 2 },
              onClose: (info) => closes.push(info.willReconnect),
            },
          );
          await stream.opened();
          ahead = 6000;
          server.connections[0].ws.close(1001, RETRY_CLOSE);
          await assert.rejects(stream.next(), {
            name: "StreamClosedError",
            message: /could not be restored in 2 attempts/,
          });
          assert.equal(server.attempts, 3, "the healthy connection and two attempts");
          assert.deepEqual(closes, [true, true, false]);
        },
        { refuse: (attempt) => (attempt === 1 ? undefined : "drop") },
      );
    } finally {
      Date.now = realNow;
    }
  });

  for (const [status, body, headers, cls] of [
    [401, { message: "unauthorized" }, {}, AuthenticationError],
    [403, { message: "needs a higher plan" }, {}, PermissionDeniedError],
    [429, { error: "Rate limit exceeded" }, {}, RateLimitError],
    // A stream waits two minutes at most.
    [503, { message: "down for hours" }, { "Retry-After": "121" }, ServerError],
  ]) {
    test(`a first connection refused with ${status} ends with ${cls.name} at once`, async () => {
      await run(
        async (server) => {
          const stream = server.stream.markets({}, { reconnect: RECONNECT });
          await assert.rejects(stream.next(), (error) => {
            assert.equal(error.constructor, cls);
            assert.equal(error.message, body.message ?? body.error);
            assert.equal(`${error.method} ${error.path}`, "GET /api/v2/ws/markets");
            return true;
          });
          await sleep(50);
          assert.equal(server.attempts, 1);
          assert.equal(stream.state, "closed");
        },
        { refuse: () => [status, body, headers] },
      );
    });
  }

  test("once open, a 429 is retried after its Retry-After unless it is a daily limit", async () => {
    const refusals = {
      2: [429, { error: "Rate limit exceeded" }, { "Retry-After": "0.3" }],
      4: [429, { error: "Daily data point limit reached" }, { "Retry-After": "0" }],
    };
    await run(
      async (server) => {
        const stream = server.stream.markets({}, { reconnect: RECONNECT });
        await take(stream, 1);
        const start = Date.now();
        await take(stream, 1);
        assert.ok(Date.now() - start >= 290, "waited for the Retry-After, not the backoff");
        await assert.rejects(stream.next(), {
          name: "RateLimitError",
          limitType: "daily",
        });
        assert.equal(server.attempts, 4);
      },
      {
        refuse: (attempt) => refusals[attempt],
        onConnection: (c) => {
          c.send(price(1));
          c.ws.close(1001, RETRY_CLOSE);
        },
      },
    );
  });

  test("with the key in the URL, a refusal that echoes it hides it everywhere", async () => {
    await run(
      async (server) => {
        const stream = server.client({ auth: "query" }).markets();
        await assert.rejects(stream.next(), (error) => {
          assert.equal(error.message, "no access for /api/v2/ws/markets?key=[redacted]");
          assert.equal(error.headers.get("x-echo"), "/api/v2/ws/markets?key=[redacted]");
          assert.ok(!inspect(error, { depth: 6, showHidden: true }).includes(KEY));
          return true;
        });
      },
      {
        refuse: (_attempt, { url }) => [
          401,
          { message: `no access for ${url}` },
          { "X-Echo": url },
        ],
      },
    );
  });
});

// ---------------------------------------------------------------------------
// Multiplexed stream
// ---------------------------------------------------------------------------

describe("subscribing", () => {
  test("sends every parameter by its API name and resolves when the server accepts", async () => {
    await run(
      async (server) => {
        const stream = server.stream.multiplexed({ usageFrames: 60 });
        const { id, channel } = await stream.subscribe(
          "markets",
          {
            sportIds: [4],
            eventIds: ["e1"],
            marketIds: [1, 2],
            affiliateIds: [19],
            mainLine: true,
            includeLive: false,
            excludeLiquidityOnly: true,
            excludeAlternatesAffiliateIds: [3],
            snapshot: true,
            date: new Date("2026-12-06T10:00:00Z"),
            offset: 300,
            participantIds: [7],
            participantType: "TYPE_TEAM",
            hideNoMarkets: true,
            eventStatus: "STATUS_SCHEDULED",
            excludeStatus: "STATUS_FINAL",
            limit: 50,
            beforeSequence: 90,
            afterSequence: 10,
            resume: { plays: { e1: 3 } },
          },
          { id: "m1" },
        );
        assert.deepEqual([id, channel], ["m1", "markets"]);
        await stream.subscribe("live", undefined, { id: "l1" });
        const [{ url, received }] = server.connections;
        assert.equal(url, "/api/v2/ws?usage_frames=60");
        assert.deepEqual(received, [
          {
            action: "subscribe",
            id: "m1",
            channel: "markets",
            params: {
              sport_ids: [4],
              event_ids: ["e1"],
              market_ids: [1, 2],
              affiliate_ids: [19],
              main_line: true,
              include_live: false,
              exclude_liquidity_only: true,
              exclude_alternates_affiliate_ids: [3],
              snapshot: true,
              date: "2026-12-06",
              offset: "300",
              participant_ids: [7],
              participant_type: "TYPE_TEAM",
              hide_no_markets: true,
              event_status: "STATUS_SCHEDULED",
              exclude_status: "STATUS_FINAL",
              limit: 50,
              before_sequence: 90,
              after_sequence: 10,
              resume: { plays: { e1: 3 } },
            },
          },
          { action: "subscribe", id: "l1", channel: "live", params: {} },
        ]);
        assert.deepEqual(await take(stream, 1), [{ type: "subscribed", id: "m1" }]);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("made-up ids skip a taken one, and a taken id is refused", async () => {
    await run(
      async (server) => {
        const stream = server.stream.multiplexed();
        await stream.subscribe("markets", {}, { id: "markets-1" });
        const second = await stream.subscribe("markets");
        const third = await stream.subscribe("scores");
        assert.equal(new Set(["markets-1", second.id, third.id]).size, 3);
        assert.deepEqual(stream.subscriptionIds, ["markets-1", second.id, third.id]);
        await assert.rejects(stream.subscribe("scores", {}, { id: "markets-1" }), {
          name: "StreamActionError",
          code: "duplicate_id",
          id: "markets-1",
        });
        assert.deepEqual(
          server.connections[0].received.map((action) => action.id),
          stream.subscriptionIds,
        );
      },
      { onConnection: autoSubscribe },
    );
  });

  test("a refusal rejects with the server's code and frees the id", async () => {
    const refusal = {
      code: "forbidden",
      message: "plan does not include markets",
      id: "x",
    };
    await run(
      async (server) => {
        const stream = server.stream.multiplexed();
        for (let attempt = 1; attempt <= 2; attempt += 1) {
          await assert.rejects(stream.subscribe("markets", {}, { id: "x" }), {
            name: "StreamActionError",
            ...refusal,
          });
          assert.deepEqual(stream.subscriptionIds, []);
          assert.equal(server.connections[0].received.length, attempt);
        }
      },
      {
        onConnection: (c) => c.ws.on("message", () => c.send({ type: "error", ...refusal })),
      },
    );
  });

  test("a bad parameter, channel or id is refused before anything is sent", async () => {
    await run(async (server) => {
      const stream = server.stream.multiplexed();
      for (const [args, message] of [
        [["markets", { sportIDs: [4] }], /"sportIDs"/],
        [["weather", {}], /channel must be one of/],
        [["markets", {}, { id: "" }], /id must be/],
      ]) {
        await assert.rejects(stream.subscribe(...args), {
          name: "InvalidArgumentError",
          message,
        });
      }
      await stream.opened();
      await sleep(30);
      assert.deepEqual(stream.subscriptionIds, []);
      assert.deepEqual(server.connections[0].received, []);
    });
  });

  test("no answer within subscribeTimeoutMs rejects and takes the subscribe back", async () => {
    await run(async (server) => {
      const stream = server.stream.multiplexed({ subscribeTimeoutMs: 60 });
      await stream.opened();
      await assert.rejects(stream.subscribe("markets", {}, { id: "slow" }), {
        name: "StreamActionError",
        id: "slow",
        code: null,
        message: /did not answer the subscribe within 60 ms/,
      });
      assert.deepEqual(stream.subscriptionIds, []);
      const { received } = server.connections[0];
      await waitFor(() => received.length >= 2, 2000, "unsubscribe sent");
      assert.deepEqual(received[1], { action: "unsubscribe", id: "slow" });
    });
  });

  test("a subscribe that times out between connections is not sent later", async () => {
    await run(
      async (server) => {
        const stream = server.stream.multiplexed({
          subscribeTimeoutMs: 300,
          reconnect: { initialDelayMs: 1000, maxDelayMs: 1000 },
        });
        await stream.subscribe("scores", {}, { id: "kept" });
        server.connections[0].ws.close(1012, RETRY_CLOSE);
        await waitFor(() => stream.state === "reconnecting", 2000, "reconnecting");
        await assert.rejects(stream.subscribe("markets", {}, { id: "late" }), StreamActionError);
        await waitFor(() => server.connections[1]?.received.length >= 1, 6000, "resubscribe");
        await sleep(40);
        assert.deepEqual(
          server.connections[1].received.map(({ action, id }) => [action, id]),
          [["subscribe", "kept"]],
        );
      },
      { onConnection: autoSubscribe },
    );
  });

  test("closing the stream rejects a waiting subscribe and any later one", async () => {
    await run(async (server) => {
      const stream = server.stream.multiplexed();
      const pending = stream.subscribe("markets");
      await waitFor(() => server.connections[0]?.received.length >= 1, 2000, "subscribe sent");
      stream.close();
      await assert.rejects(pending, StreamActionError);
      await assert.rejects(stream.subscribe("markets"), StreamActionError);
    });
  });
});

describe("a subscription", () => {
  test("can be refreshed and ended, by its handle or by id", async () => {
    await run(
      async (server) => {
        const stream = server.stream.multiplexed();
        const subscription = await stream.subscribe("markets", {}, { id: "m1" });
        subscription.snapshot({ eventIds: ["e9"] });
        subscription.resync();
        stream.resync("m1", { sportIds: [4], includeLive: false });
        stream.requestUsage();
        subscription.unsubscribe();
        stream.unsubscribe("m1"); // Already gone: sends nothing.
        assert.deepEqual(stream.subscriptionIds, []);
        const { received } = server.connections[0];
        await waitFor(() => received.length >= 6, 2000, "the actions");
        await sleep(30);
        assert.deepEqual(received.slice(1), [
          { action: "snapshot", id: "m1", params: { event_ids: ["e9"] } },
          { action: "resync", id: "m1" },
          {
            action: "resync",
            id: "m1",
            params: { sport_ids: [4], include_live: false },
          },
          { action: "usage" },
          { action: "unsubscribe", id: "m1" },
        ]);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("an action without a connection or for an unknown id throws", async () => {
    await run(async (server) => {
      const stream = server.stream.multiplexed();
      assert.throws(() => stream.requestUsage(), StreamActionError);
      await stream.opened();
      for (const action of ["snapshot", "resync"]) {
        assert.throws(() => stream[action]("ghost"), {
          name: "StreamActionError",
          code: "not_found",
          id: "ghost",
        });
      }
    });
  });

  test("is forgotten when the server removes it, and late frames for it are harmless", async () => {
    await run(
      async (server) => {
        const stream = server.stream.multiplexed();
        await stream.subscribe("markets", {}, { id: "m1" });
        await stream.subscribe("scores", {}, { id: "s1" });
        const late = [
          { type: "unsubscribed", id: "m1" },
          { type: "unsubscribed", id: "m1" },
          { type: "subscribed", id: "m1" },
          { type: "error", id: "m1" },
          { type: "resume_complete", id: "m1", cursors: { e1: 1 } },
          delta("m1", "play", { event_id: "e1", sequence: 1 }, { sub_sequence: 9 }),
        ];
        server.connections[0].send(...late);
        assert.equal((await take(stream, 2 + late.length)).length, 8);
        assert.deepEqual(stream.subscriptionIds, ["s1"]);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("onGap reports each skipped sub_sequence, and may throw", async () => {
    const gaps = [];
    const onGap = (gap) => {
      gaps.push(gap);
      throw new Error("callback bug");
    };
    await run(
      async (server) => {
        const stream = server.stream.multiplexed({ onGap });
        await stream.subscribe("scores", {}, { id: "a" });
        await stream.subscribe("scores", {}, { id: "b" });
        assert.equal(stream.lastDeltaId, null);
        const sent = [
          ["a", 1, "100-0"],
          ["b", 1],
          ["a", 3],
          ["a", 4, "101-5"],
          ["b", 2, ""], // An empty position does not erase the last one.
          ["a", 7],
        ];
        server.connections[0].send(
          HEARTBEAT,
          ...sent.map(([id, sub_sequence, delta_last_id]) =>
            delta(id, "score", {}, { sub_sequence, delta_last_id }),
          ),
        );
        const frames = await take(stream, 2 + sent.length);
        assert.deepEqual(
          frames.slice(2).map((frame) => [frame.kind, frame.id, frame.sub_sequence]),
          sent.map(([id, sub_sequence]) => ["score", id, sub_sequence]),
        );
        assert.deepEqual(gaps, [
          { id: "a", expected: 2, received: 3 },
          { id: "a", expected: 5, received: 7 },
        ]);
        assert.equal(stream.lastDeltaId, "101-5");
      },
      { onConnection: autoSubscribe },
    );
  });
});

describe("subscriptions after a reconnect", () => {
  test("are sent again as they were, without the ones that ended", async () => {
    await run(
      async (server) => {
        const stream = server.stream.multiplexed({ reconnect: RECONNECT });
        await stream.subscribe("markets", { eventIds: ["e1"], snapshot: true }, { id: "m1" });
        await stream.subscribe("stats", {}, { id: "gone" });
        await stream.subscribe("scores", { sportIds: [4] }, { id: "s1" });
        stream.unsubscribe("gone");
        const params = { event_ids: ["e1"], snapshot: true };
        assert.deepEqual(await afterReconnect(server, 2), [
          { action: "subscribe", id: "m1", channel: "markets", params },
          {
            action: "subscribe",
            id: "s1",
            channel: "scores",
            params: { sport_ids: [4] },
          },
        ]);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("include one the server had not answered yet", async () => {
    await run(
      async (server) => {
        const stream = server.stream.multiplexed({ reconnect: RECONNECT });
        const subscription = await stream.subscribe("markets", {}, { id: "m1" });
        assert.equal(subscription.id, "m1");
        assert.equal(server.connections.length, 2);
      },
      {
        onConnection: (c, number) => {
          if (number === 1) {
            c.ws.once("message", () => c.ws.close(1001, RETRY_CLOSE));
          } else {
            autoSubscribe(c);
          }
        },
      },
    );
  });

  test("resume plays after the last one seen for each event", async () => {
    await run(
      async (server) => {
        const stream = server.stream.multiplexed({ reconnect: RECONNECT });
        const page = {
          snapshot: true,
          limit: 5,
          beforeSequence: 90,
          afterSequence: 1,
        };
        await stream.subscribe("plays", { eventIds: ["e1", "e2"], ...page }, { id: "p1" });
        await stream.subscribe("plays", { eventIds: ["e3"] }, { id: "p2" });
        const frames = [
          play("p1", "e1", 5),
          play("p1", "e1", 9),
          play("p1", "e1", 4), // Never moves back.
          { type: "resume_complete", id: "p1", cursors: { e1: 3, e2: 12 } },
          play("p1", "e2", 11),
          play("p2", "e3", 1),
        ];
        server.connections[0].send(...frames);
        await take(stream, 2 + frames.length);
        const again = await afterReconnect(server, 2);
        assert.deepEqual(
          again.map((action) => action.params),
          [
            {
              event_ids: ["e1", "e2"],
              limit: 5,
              resume: { plays: { e1: 9, e2: 12 } },
            },
            { event_ids: ["e3"], resume: { plays: { e3: 1 } } },
          ],
        );
      },
      { onConnection: autoSubscribe },
    );
  });

  test("do not resume without a position for every event, by sport, past 256 events or on another channel", async () => {
    const many = Array.from({ length: 257 }, (_, n) => `e${n}`);
    const subscriptions = [
      ["plays", { eventIds: ["e1", "e2"], snapshot: true }, { e1: 3 }],
      ["plays", { sportIds: [4], snapshot: true }, { e1: 3 }],
      ["plays", { eventIds: many }, Object.fromEntries(many.map((event) => [event, 3]))],
      ["live", { eventIds: ["e1"], snapshot: true }, { e1: 3 }],
    ];
    await run(
      async (server) => {
        const stream = server.stream.multiplexed({ reconnect: RECONNECT });
        for (const [channel, params] of subscriptions) {
          await stream.subscribe(channel, params);
        }
        const [{ send, received }] = server.connections;
        subscriptions.forEach(([, , cursors], index) => {
          send({
            type: "resume_complete",
            id: stream.subscriptionIds[index],
            cursors,
          });
        });
        await take(stream, 2 * subscriptions.length);
        assert.deepEqual(await afterReconnect(server, subscriptions.length), received);
      },
      { onConnection: autoSubscribe },
    );
  });
});

// ---------------------------------------------------------------------------
// A WebSocket that hides the HTTP answer to a refused upgrade
// ---------------------------------------------------------------------------

/**
 * Runs `fn({ client, attempts, requests })` with a WebSocket whose upgrade always fails. Like the
 * one built into Node.js 22 and browsers, it reports an error and a 1006 close and nothing about
 * the HTTP status. `answer(number)` gives the API's `[status, body]` to a plain GET.
 */
async function runHidden(answer, fn) {
  const attempts = [];
  const requests = [];
  class FailingSocket extends EventTarget {
    constructor(url) {
      super();
      attempts.push(url);
      setTimeout(() => {
        this.dispatchEvent(new Event("error"));
        this.dispatchEvent(Object.assign(new Event("close"), { code: 1006, reason: "" }));
      }, 1);
    }
    close() {}
  }
  const api = createServer(async (request, response) => {
    requests.push(request);
    const [status, body] = await answer(requests.length, request);
    response.writeHead(status, { "X-Request-Id": "req-9" });
    response.end(typeof body === "string" ? body : JSON.stringify(body));
  });
  await new Promise((resolve) => api.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${api.address().port}`;
  const open = (kind, params, options, client) =>
    new TheRundown({ apiKey: KEY, baseUrl, ...client }).stream[kind](
      ...(kind === "multiplexed" ? [] : [params]),
      { WebSocket: FailingSocket, reconnect: RECONNECT, ...options },
    );
  try {
    await fn({ open, attempts, requests });
  } finally {
    api.closeAllConnections?.();
    await new Promise((resolve) => api.close(resolve));
  }
}

describe("a WebSocket that hides the upgrade answer", () => {
  for (const [status, body, cls] of [
    [401, { message: "unauthorized" }, AuthenticationError],
    [400, { message: "sport_ids must be numbers" }, BadRequestError],
  ]) {
    test(`the API is asked why, and its ${status} ends the stream`, async () => {
      await runHidden(
        () => [status, body],
        async ({ open, attempts, requests }) => {
          const stream = open("markets", { sportIds: [4] });
          await assert.rejects(stream.next(), (error) => {
            assert.equal(error.constructor, cls);
            assert.equal(error.message, body.message);
            assert.equal(error.requestId, "req-9");
            return true;
          });
          assert.equal(stream.state, "closed");
          assert.equal(attempts.length, 1);
          assert.equal(requests.length, 1);
          assert.equal(requests[0].method, "GET");
          assert.equal(requests[0].url, "/api/v2/ws/markets?sport_ids=4");
          assert.equal(requests[0].headers["x-therundown-key"], KEY);
        },
      );
    });
  }

  test("a waiting subscribe is rejected with the same error", async () => {
    await runHidden(
      () => [403, { required_tier: "ultra" }],
      async ({ open }) => {
        const stream = open("multiplexed");
        await assert.rejects(stream.subscribe("markets"), PermissionDeniedError);
        await assert.rejects(stream.next(), { requiredTier: "ultra" });
      },
    );
  });

  test("with the key in the URL the question carries it there too, and errors hide it", async () => {
    await runHidden(
      (_number, { url }) => [401, { message: `no access for ${url}` }],
      async ({ open, requests }) => {
        const stream = open("markets", {}, {}, { auth: "query" });
        await assert.rejects(stream.next(), (error) => {
          assert.ok(!inspect(error, { depth: 6, showHidden: true }).includes(KEY));
          return true;
        });
        assert.equal(requests[0].url, `/api/v2/ws/markets?key=${KEY}`);
        assert.equal(requests[0].headers["x-therundown-key"], undefined);
      },
    );
  });

  test("an API without an objection, or out of reach, leaves a connection error", async () => {
    // What the API says to a plain GET on a stream path when all is well.
    const fine = [
      [400, 'handshake error: bad "Upgrade" header'],
      [426, "Upgrade Required"],
    ];
    await runHidden(
      (number) => fine[number - 1],
      async ({ open, attempts, requests }) => {
        const twice = open("markets", {}, { reconnect: { ...RECONNECT, maxAttempts: 2 } });
        const failed = {
          name: "APIConnectionError",
          message: /after 2 attempts/,
        };
        await assert.rejects(twice.next(), failed);
        assert.equal(attempts.length, 2);
        assert.equal(requests.length, 2);
        for (const [reconnect, tried] of [
          [{ ...RECONNECT, maxAttempts: 1 }, " after 1 attempt"],
          [false, ""],
        ]) {
          const stream = open("markets", {}, { reconnect }, { baseUrl: "http://127.0.0.1:9" });
          await assert.rejects(stream.next(), {
            name: "APIConnectionError",
            message: `Could not open the stream${tried}. Check the API key and that the plan includes WebSocket access.`,
          });
        }
      },
    );
  });

  test("closing the stream while the question is open ends quietly", async () => {
    let release;
    const answer = new Promise((resolve) => {
      release = () => resolve([401, { message: "unauthorized" }]);
    });
    await runHidden(
      () => answer,
      async ({ open, requests }) => {
        const stream = open("markets");
        await waitFor(() => requests.length === 1, 2000, "the question");
        stream.close();
        release();
        await sleep(30);
        assert.deepEqual(await stream.next(), DONE);
      },
    );
  });
});

// ---------------------------------------------------------------------------
// The WebSocket built into Node.js 22 and later
// ---------------------------------------------------------------------------

describe("built-in WebSocket", { skip: typeof globalThis.WebSocket !== "function" }, () => {
  const builtIn = { WebSocket: globalThis.WebSocket, reconnect: RECONNECT };

  test("sends the key, subscribes again after a server close, and closes with code 1000", async () => {
    await run(
      async (server) => {
        const stream = server.stream.multiplexed(builtIn);
        await stream.subscribe("scores", { sportIds: [4] }, { id: "s" });
        assert.equal(server.connections[0].headers["x-therundown-key"], KEY);
        assert.match(server.connections[0].headers["user-agent"], /^therundown-typescript\//);
        const params = { sport_ids: [4] };
        assert.deepEqual(await afterReconnect(server, 1), [
          { action: "subscribe", id: "s", channel: "scores", params },
        ]);
        stream.close();
        await waitFor(() => server.connections[1].closed, 2000, "server saw the close");
        assert.equal(server.connections[1].closed.code, 1000);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("a close that says not to reconnect keeps its code and reason", async () => {
    const reason = "plan_changed:do_not_reconnect";
    await run(
      async (server) => {
        const stream = server.stream.markets({}, builtIn);
        await assert.rejects(stream.next(), {
          name: "StreamClosedError",
          code: 4403,
          reason,
        });
      },
      { onConnection: (c) => c.ws.close(4403, reason) },
    );
  });

  test("a refused upgrade is explained by the API's answer", async () => {
    // One server plays both parts: it refuses the upgrade and answers the plain GET.
    await runHidden(
      () => [401, { message: "unauthorized" }],
      async ({ open, requests }) => {
        const start = Date.now();
        await assert.rejects(open("markets", {}, builtIn).next(), AuthenticationError);
        assert.ok(Date.now() - start < 5000, "the refusal is reported at once");
        assert.equal(requests[0].headers.upgrade, "websocket");
        assert.equal(requests.at(-1).headers.upgrade, undefined);
      },
    );
  });
});
