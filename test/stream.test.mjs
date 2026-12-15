import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, describe, it } from "node:test";
import { WebSocketServer } from "ws";
import {
  APIConnectionError,
  AuthenticationError,
  InvalidArgumentError,
  MissingAPIKeyError,
  PermissionDeniedError,
  RateLimitError,
  StreamActionError,
  StreamBufferOverflowError,
  StreamClosedError,
  TheRundown,
  isV1LineMessage,
} from "../dist/esm/index.js";
import { KEY, isolateKeyEnv, sleep, waitFor } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const RECONNECT = { initialDelayMs: 5, maxDelayMs: 20 };
const RETRY_CLOSE = "server_shutdown:retry_with_backoff";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** A local WebSocket server that records every connection and the frames it receives. */
async function startServer({ verifyClient, onConnection } = {}) {
  const attempts = { count: 0 };
  const wss = new WebSocketServer({
    host: "127.0.0.1",
    port: 0,
    verifyClient:
      verifyClient === undefined
        ? undefined
        : (info, done) => {
            attempts.count += 1;
            verifyClient(info, done, attempts.count);
          },
  });
  await new Promise((resolve) => wss.once("listening", resolve));
  const connections = [];
  wss.on("connection", (ws, request) => {
    const connection = {
      ws,
      url: request.url,
      headers: request.headers,
      received: [],
      closed: null,
    };
    connections.push(connection);
    ws.on("message", (data) => connection.received.push(JSON.parse(data.toString())));
    ws.on("close", (code, reason) => {
      connection.closed = { code, reason: reason.toString() };
    });
    onConnection?.(connection, connections.length - 1);
  });
  const port = wss.address().port;
  return {
    port,
    connections,
    attempts,
    baseUrl: `http://127.0.0.1:${port}`,
    client: (options = {}) =>
      new TheRundown({ apiKey: KEY, baseUrl: `http://127.0.0.1:${port}`, ...options }),
    async close() {
      for (const ws of wss.clients) {
        ws.terminate();
      }
      await new Promise((resolve) => wss.close(resolve));
    },
  };
}

/** Runs `fn(server, track)` and always closes the server and every tracked stream. */
async function run(fn, serverOptions) {
  const server = await startServer(serverOptions);
  const streams = [];
  const track = (stream) => {
    streams.push(stream);
    return stream;
  };
  try {
    await fn(server, track);
  } finally {
    for (const stream of streams) {
      stream.close();
    }
    await server.close();
  }
}

/** Defines a test with a generous timeout so a hang fails fast instead of stalling the run. */
function test(name, fn, extra = {}) {
  it(name, { timeout: 15000, ...extra }, fn);
}

const frame = (type, data = {}) => JSON.stringify({ meta: { type }, data });
const price = (n = 1) => frame("market_price", { event_id: "e1", price: String(n) });

async function take(stream, count) {
  const out = [];
  while (out.length < count) {
    const result = await stream.next();
    if (result.done) {
      break;
    }
    out.push(result.value);
  }
  return out;
}

/** Answers every `subscribe` action with a `subscribed` frame. */
function autoSubscribe(connection) {
  connection.ws.on("message", (data) => {
    const message = JSON.parse(data.toString());
    if (message.action === "subscribe") {
      connection.ws.send(
        JSON.stringify({
          type: "subscribed",
          id: message.id,
          sequence: 1,
          message: `subscribed to ${message.channel}`,
        }),
      );
    }
  });
}

const json = (body, status, headers = {}) => ({
  body: JSON.stringify(body),
  status,
  headers: { "Content-Type": "application/json", ...headers },
});

/** A verifyClient that refuses the upgrade with an HTTP status. */
const refuse = (status, body, headers) => (_info, done) => {
  const answer = json(body, status, headers);
  done(false, answer.status, answer.body, answer.headers);
};

const urlOf = (connection) => new URL(connection.url, "http://localhost");

// ---------------------------------------------------------------------------
// Markets stream
// ---------------------------------------------------------------------------

describe("markets stream", () => {
  test("copies meta.type to a top-level type", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets());
        const [message] = await take(stream, 1);
        assert.equal(message.type, "market_price");
        assert.equal(message.meta.type, "market_price");
        assert.deepEqual(message.data, { event_id: "e1", price: "5" });
      },
      { onConnection: (c) => c.ws.send(price(5)) },
    );
  });

  test("keeps an existing top-level type", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets());
        const [message] = await take(stream, 1);
        assert.equal(message.type, "usage");
      },
      {
        onConnection: (c) =>
          c.ws.send(JSON.stringify({ type: "usage", meta: { type: "other" }, data: {} })),
      },
    );
  });

  test("hides heartbeats by default", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets());
        const [first, second] = await take(stream, 2);
        assert.equal(first.type, "market_price");
        assert.equal(first.data.price, "1");
        assert.equal(second.data.price, "2");
      },
      {
        onConnection: (c) => {
          c.ws.send(frame("heartbeat", { now: "2026-12-06T10:00:00Z" }));
          c.ws.send(price(1));
          c.ws.send(frame("heartbeat", { now: "2026-12-06T10:00:15Z" }));
          c.ws.send(price(2));
        },
      },
    );
  });

  test("delivers heartbeats with includeHeartbeats", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { includeHeartbeats: true }));
        const messages = await take(stream, 2);
        assert.equal(messages[0].type, "heartbeat");
        assert.equal(messages[0].data.now, "2026-12-06T10:00:00Z");
        assert.equal(messages[1].type, "market_price");
      },
      {
        onConnection: (c) => {
          c.ws.send(frame("heartbeat", { now: "2026-12-06T10:00:00Z" }));
          c.ws.send(price(1));
        },
      },
    );
  });

  test("ignores frames that are not JSON objects", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets());
        const [message] = await take(stream, 1);
        assert.equal(message.data.price, "9");
      },
      {
        onConnection: (c) => {
          c.ws.send("not json");
          c.ws.send("[1,2]");
          c.ws.send("null");
          c.ws.send(price(9));
        },
      },
    );
  });

  test("builds the upgrade URL from the params", async () => {
    await run(async (server, track) => {
      const stream = track(
        server.client().stream.markets(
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
        ),
      );
      await stream.opened();
      const url = urlOf(server.connections[0]);
      assert.equal(url.pathname, "/api/v2/ws/markets");
      assert.equal(url.searchParams.get("sport_ids"), "4,6");
      assert.equal(url.searchParams.get("event_ids"), "e1,e2");
      assert.equal(url.searchParams.get("market_ids"), "1,2,3");
      assert.equal(url.searchParams.get("affiliate_ids"), "19");
      assert.equal(url.searchParams.get("main_line"), "true");
      assert.equal(url.searchParams.get("include_live"), "false");
      assert.equal(url.searchParams.get("exclude_liquidity_only"), "true");
      assert.equal(url.searchParams.get("exclude_alternates_affiliate_ids"), "3,22");
      assert.equal(url.searchParams.get("usage_frames"), "30");
    });
  });

  test("sends no query for no params, and omits false flags", async () => {
    await run(async (server, track) => {
      const stream = track(
        server.client().stream.markets({ mainLine: false, excludeLiquidityOnly: false }),
      );
      await stream.opened();
      assert.equal(server.connections[0].url, "/api/v2/ws/markets");
    });
  });

  test("sends the key in the x-therundown-key header, not in the URL", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.markets({ sportIds: [4] }));
      await stream.opened();
      const connection = server.connections[0];
      assert.equal(connection.headers["x-therundown-key"], KEY);
      assert.ok(connection.headers["user-agent"].startsWith("therundown-typescript/"));
      assert.equal(urlOf(connection).searchParams.has("key"), false);
      assert.ok(!connection.url.includes(KEY));
    });
  });

  test("with auth query the URL has key= and there is no key header", async () => {
    await run(async (server, track) => {
      const stream = track(server.client({ auth: "query" }).stream.markets({ sportIds: [4] }));
      await stream.opened();
      const connection = server.connections[0];
      assert.equal(urlOf(connection).searchParams.get("key"), KEY);
      assert.equal(urlOf(connection).searchParams.get("sport_ids"), "4");
      assert.equal(connection.headers["x-therundown-key"], undefined);
    });
  });

  test("with auth query and no params the key starts the query string", async () => {
    await run(async (server, track) => {
      const stream = track(server.client({ auth: "query" }).stream.markets());
      await stream.opened();
      assert.equal(server.connections[0].url, `/api/v2/ws/markets?key=${KEY}`);
    });
  });

  test("custom client headers are sent on the upgrade", async () => {
    await run(async (server, track) => {
      const stream = track(server.client({ headers: { "X-Trace": "abc" } }).stream.markets());
      await stream.opened();
      assert.equal(server.connections[0].headers["x-trace"], "abc");
    });
  });

  test("a client with no key cannot open a stream", async () => {
    await run(async (server) => {
      const keyless = new TheRundown({ baseUrl: server.baseUrl });
      assert.throws(
        () => keyless.stream.markets(),
        (error) => error instanceof MissingAPIKeyError,
      );
      assert.throws(
        () => keyless.stream.multiplexed(),
        (error) => error instanceof MissingAPIKeyError,
      );
      assert.throws(
        () => keyless.stream.v1(),
        (error) => error instanceof MissingAPIKeyError,
      );
      await sleep(30);
      assert.equal(server.connections.length, 0);
    });
  });

  test("rejects bad stream options", async () => {
    await run(async (server) => {
      const client = server.client();
      for (const options of [
        { maxBufferedMessages: 0 },
        { heartbeatTimeoutMs: -1 },
        { connectTimeoutMs: 0 },
        { reconnect: { initialDelayMs: -5 } },
        { usageFrames: 1.5 },
        { usageFrames: -1 },
      ]) {
        assert.throws(
          () => client.stream.markets({}, options),
          (error) => error instanceof InvalidArgumentError,
          JSON.stringify(options),
        );
      }
      await sleep(30);
      assert.equal(server.connections.length, 0);
    });
  });

  test("opened() resolves and state moves from connecting to open", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.markets());
      assert.equal(stream.state, "connecting");
      await stream.opened();
      assert.equal(stream.state, "open");
      stream.close();
      assert.equal(stream.state, "closed");
      await assert.rejects(stream.opened());
    });
  });

  test("opened() rejects when the stream is closed before it connects", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.markets());
      const opened = stream.opened();
      stream.close();
      await assert.rejects(opened, (error) => error instanceof StreamClosedError);
    });
  });

  test("close() ends the for-await loop and the server sees code 1000", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets());
        const seen = [];
        const loop = (async () => {
          for await (const message of stream) {
            seen.push(message.data.price);
            stream.close();
          }
          return "done";
        })();
        assert.equal(await loop, "done");
        assert.deepEqual(seen, ["1"]);
        assert.equal(stream.state, "closed");
        await waitFor(() => server.connections[0].closed, 2000, "server close");
        assert.equal(server.connections[0].closed.code, 1000);
      },
      { onConnection: (c) => c.ws.send(price(1)) },
    );
  });

  test("close() from outside ends a loop that is waiting", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.markets());
      const loop = (async () => {
        const seen = [];
        for await (const message of stream) {
          seen.push(message);
        }
        return seen;
      })();
      await stream.opened();
      stream.close();
      assert.deepEqual(await loop, []);
      await waitFor(() => server.connections[0].closed, 2000, "server close");
      assert.equal(server.connections[0].closed.code, 1000);
    });
  });

  test("close() is safe to call twice and next() then reports done", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.markets());
      await stream.opened();
      stream.close();
      stream.close();
      assert.deepEqual(await stream.next(), { value: undefined, done: true });
    });
  });

  test("break out of the loop closes the stream", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets());
        for await (const _message of stream) {
          break;
        }
        assert.equal(stream.state, "closed");
        await waitFor(() => server.connections[0].closed, 2000, "server close");
        assert.equal(server.connections[0].closed.code, 1000);
        await sleep(60);
        assert.equal(server.connections.length, 1, "no reconnect after break");
      },
      { onConnection: (c) => c.ws.send(price(1)) },
    );
  });

  test("an aborted signal closes the stream", async () => {
    await run(async (server, track) => {
      const controller = new AbortController();
      const stream = track(server.client().stream.markets({}, { signal: controller.signal }));
      await stream.opened();
      controller.abort();
      assert.equal(stream.state, "closed");
      await waitFor(() => server.connections[0].closed, 2000, "server close");
      assert.equal(server.connections[0].closed.code, 1000);
    });
  });

  test("an already aborted signal never connects", async () => {
    await run(async (server, track) => {
      const controller = new AbortController();
      controller.abort();
      const stream = track(server.client().stream.markets({}, { signal: controller.signal }));
      assert.equal(stream.state, "closed");
      assert.deepEqual(await stream.next(), { value: undefined, done: true });
      await sleep(40);
      assert.equal(server.connections.length, 0);
    });
  });
});

// ---------------------------------------------------------------------------
// Reconnecting
// ---------------------------------------------------------------------------

describe("reconnecting", () => {
  test("reconnects after a retryable server close and reports onOpen and onClose", async () => {
    const opens = [];
    const closes = [];
    await run(
      async (server, track) => {
        const stream = track(
          server.client().stream.markets(
            {},
            {
              reconnect: RECONNECT,
              onOpen: (info) => opens.push(info),
              onClose: (info) => closes.push(info),
            },
          ),
        );
        const messages = await take(stream, 2);
        assert.deepEqual(
          messages.map((m) => m.data.price),
          ["1", "2"],
        );
        assert.equal(server.connections.length, 2);
        assert.deepEqual(opens, [{ reconnected: false }, { reconnected: true }]);
        assert.equal(closes.length, 1);
        assert.equal(closes[0].code, 1001);
        assert.equal(closes[0].reason, RETRY_CLOSE);
        assert.equal(closes[0].willReconnect, true);
        assert.equal(typeof closes[0].retryInMs, "number");
      },
      {
        onConnection: (c, index) => {
          c.ws.send(price(index + 1));
          if (index === 0) {
            setTimeout(() => c.ws.close(1001, RETRY_CLOSE), 10);
          }
        },
      },
    );
  });

  test("a first connection is tried five times by default", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { reconnect: RECONNECT }));
        await assert.rejects(stream.next(), (error) => {
          assert.equal(error.constructor.name, "ServerError");
          assert.equal(error.status, 503);
          return true;
        });
        assert.equal(server.attempts.count, 5);
        assert.equal(stream.state, "closed");
      },
      { verifyClient: refuse(503, { error: "try again shortly" }) },
    );
  });

  test("maxAttempts sets how many connection attempts in a row may fail", async () => {
    await run(
      async (server, track) => {
        const stream = track(
          server.client().stream.markets({}, { reconnect: { ...RECONNECT, maxAttempts: 2 } }),
        );
        await assert.rejects(stream.next(), (error) => error.status === 503);
        assert.equal(server.attempts.count, 2);
      },
      { verifyClient: refuse(503, { error: "try again shortly" }) },
    );
  });

  test("after a healthy connection the limit counts the attempts to reconnect", async () => {
    // A connection counts as healthy once it has been open for five seconds: move the clock.
    const realNow = Date.now;
    let ahead = 0;
    Date.now = () => realNow() + ahead;
    try {
      await run(
        async (server, track) => {
          const closes = [];
          const stream = track(
            server.client().stream.markets(
              {},
              {
                reconnect: { ...RECONNECT, maxAttempts: 2 },
                onClose: (info) => closes.push(info),
              },
            ),
          );
          await stream.opened();
          ahead = 6000;
          server.connections[0].ws.close(1001, RETRY_CLOSE);
          await assert.rejects(stream.next(), (error) => {
            assert.ok(error instanceof StreamClosedError, `got ${error?.constructor?.name}`);
            assert.match(error.message, /could not be restored in 2 attempts/);
            return true;
          });
          assert.equal(server.attempts.count, 3, "the healthy connection and two attempts");
          assert.deepEqual(
            closes.map((info) => info.willReconnect),
            [true, true, false],
          );
        },
        {
          // The first connection is accepted; later ones are dropped without an answer.
          verifyClient: (info, done, attempt) =>
            attempt === 1 ? done(true) : info.req.socket.destroy(),
        },
      );
    } finally {
      Date.now = realNow;
    }
  });

  test("a connection that closes right after opening counts as a failed attempt", async () => {
    await run(
      async (server, track) => {
        const stream = track(
          server.client().stream.markets({}, { reconnect: { ...RECONNECT, maxAttempts: 3 } }),
        );
        await assert.rejects(stream.next(), (error) => {
          assert.ok(error instanceof StreamClosedError, `got ${error?.constructor?.name}`);
          assert.equal(error.code, 1001);
          assert.match(error.message, /could not be restored in 3 attempts/);
          return true;
        });
        assert.equal(server.connections.length, 3);
      },
      { onConnection: (c) => c.ws.close(1001, RETRY_CLOSE) },
    );
  });

  test("state goes open, reconnecting, open and closed", async () => {
    await run(async (server, track) => {
      const stream = track(
        server.client().stream.markets({}, { reconnect: { initialDelayMs: 200, maxDelayMs: 200 } }),
      );
      await stream.opened();
      assert.equal(stream.state, "open");
      server.connections[0].ws.close(1001, RETRY_CLOSE);
      await waitFor(() => stream.state === "reconnecting", 2000, "reconnecting state");
      await waitFor(() => stream.state === "open", 3000, "open again");
      assert.equal(server.connections.length, 2);
      stream.close();
      assert.equal(stream.state, "closed");
    });
  });

  test("a close with do_not_reconnect throws StreamClosedError and does not reconnect", async () => {
    const closes = [];
    await run(
      async (server, track) => {
        const stream = track(
          server
            .client()
            .stream.markets({}, { reconnect: RECONNECT, onClose: (info) => closes.push(info) }),
        );
        await assert.rejects(stream.next(), (error) => {
          assert.ok(error instanceof StreamClosedError);
          assert.equal(error.code, 1000);
          assert.equal(error.reason, "quota_exceeded:do_not_reconnect_until_reset");
          return true;
        });
        await sleep(100);
        assert.equal(server.connections.length, 1);
        assert.equal(stream.state, "closed");
        assert.equal(closes.length, 1);
        assert.equal(closes[0].willReconnect, false);
        assert.equal(closes[0].retryInMs, null);
        assert.deepEqual(await stream.next(), { value: undefined, done: true });
      },
      {
        onConnection: (c) =>
          setTimeout(() => c.ws.close(1000, "quota_exceeded:do_not_reconnect_until_reset"), 5),
      },
    );
  });

  test("the error from do_not_reconnect also ends a for-await loop with a throw", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { reconnect: RECONNECT }));
        await assert.rejects(
          (async () => {
            for await (const _message of stream) {
              // Nothing arrives before the close.
            }
          })(),
          (error) => error instanceof StreamClosedError && error.code === 4001,
        );
      },
      {
        onConnection: (c) =>
          setTimeout(() => c.ws.close(4001, "account_suspended:do_not_reconnect"), 5),
      },
    );
  });

  test("messages received before a terminal close are still delivered first", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { reconnect: RECONNECT }));
        await waitFor(() => server.connections[0]?.closed, 2000, "server saw close");
        await waitFor(() => stream.state === "closed", 2000, "stream closed");
        const first = await stream.next();
        assert.equal(first.value.data.price, "1");
        await assert.rejects(stream.next(), (error) => error instanceof StreamClosedError);
      },
      {
        onConnection: (c) => {
          c.ws.send(price(1));
          c.ws.close(1000, "credential_revoked:do_not_reconnect");
        },
      },
    );
  });

  test("reconnect false makes any server close throw StreamClosedError", async () => {
    const closes = [];
    await run(
      async (server, track) => {
        const stream = track(
          server.client().stream.markets({}, { reconnect: false, onClose: (i) => closes.push(i) }),
        );
        await assert.rejects(
          take(stream, 5),
          (error) => error instanceof StreamClosedError && error.code === 1001,
        );
        await sleep(80);
        assert.equal(server.connections.length, 1);
        assert.equal(closes.length, 1);
        assert.equal(closes[0].willReconnect, false);
      },
      { onConnection: (c) => setTimeout(() => c.ws.close(1001, RETRY_CLOSE), 10) },
    );
  });

  test("an upgrade refused with 401 throws AuthenticationError without retrying", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { reconnect: RECONNECT }));
        await assert.rejects(stream.next(), (error) => {
          assert.ok(error instanceof AuthenticationError);
          assert.equal(error.status, 401);
          assert.equal(error.message, "unauthorized");
          assert.equal(error.method, "GET");
          assert.equal(error.path, "/api/v2/ws/markets");
          return true;
        });
        await sleep(100);
        assert.equal(server.attempts.count, 1);
        assert.equal(stream.state, "closed");
      },
      { verifyClient: refuse(401, { message: "unauthorized" }) },
    );
  });

  test("with the key in the URL, a refused upgrade hides it in the whole error", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client({ auth: "query" }).stream.markets());
        await assert.rejects(stream.next(), (error) => {
          assert.ok(error instanceof AuthenticationError);
          assert.equal(error.message, "no access for /api/v2/ws/markets?key=[redacted]");
          assert.deepEqual(error.body, {
            message: "no access for /api/v2/ws/markets?key=[redacted]",
          });
          assert.equal(error.headers.get("x-echo"), "/api/v2/ws/markets?key=[redacted]");
          assert.ok(!JSON.stringify([...error.response.headers]).includes(KEY));
          return true;
        });
      },
      {
        verifyClient: (info, done) =>
          refuse(
            401,
            { message: `no access for ${info.req.url}` },
            { "X-Echo": info.req.url },
          )(info, done),
      },
    );
  });

  test("an upgrade refused with 403 throws PermissionDeniedError", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { reconnect: RECONNECT }));
        await assert.rejects(stream.next(), (error) => {
          assert.ok(error instanceof PermissionDeniedError);
          assert.equal(error.requiredTier, "ultra");
          assert.equal(error.upgradeUrl, "https://therundown.io/pricing");
          return true;
        });
        await sleep(100);
        assert.equal(server.attempts.count, 1);
      },
      {
        verifyClient: refuse(403, {
          message: "WebSocket access needs a higher plan",
          required_tier: "ultra",
          upgrade_url: "/pricing",
        }),
      },
    );
  });

  test("a 429 on the first connection throws RateLimitError without endless retries", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { reconnect: RECONNECT }));
        await assert.rejects(stream.next(), (error) => {
          assert.ok(error instanceof RateLimitError);
          assert.equal(error.status, 429);
          return true;
        });
        await sleep(100);
        assert.equal(server.attempts.count, 1);
      },
      { verifyClient: refuse(429, { error: "Rate limit exceeded" }) },
    );
  });

  test("a daily limit 429 after the stream was open also ends it", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { reconnect: RECONNECT }));
        await stream.opened();
        server.connections[0].ws.close(1001, RETRY_CLOSE);
        await assert.rejects(stream.next(), (error) => {
          assert.ok(error instanceof RateLimitError);
          assert.equal(error.limitType, "daily");
          return true;
        });
        assert.equal(server.attempts.count, 2);
      },
      {
        verifyClient: (info, done, attempt) =>
          attempt === 1
            ? done(true)
            : refuse(
                429,
                { error: "Daily data point limit reached" },
                { "Retry-After": "0" },
              )(info, done),
      },
    );
  });

  test("a 429 with a short Retry-After after the stream was open is retried", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { reconnect: RECONNECT }));
        const messages = await take(stream, 2);
        assert.equal(messages.length, 2);
        assert.equal(server.attempts.count, 3);
        assert.equal(server.connections.length, 2);
      },
      {
        verifyClient: (info, done, attempt) =>
          attempt === 2
            ? refuse(429, { error: "Rate limit exceeded" }, { "Retry-After": "0" })(info, done)
            : done(true),
        onConnection: (c, index) => {
          c.ws.send(price(index + 1));
          if (index === 0) {
            setTimeout(() => c.ws.close(1001, RETRY_CLOSE), 10);
          }
        },
      },
    );
  });

  test("a silent server triggers a reconnect when heartbeatTimeoutMs is set", async () => {
    const closes = [];
    await run(async (server, track) => {
      const stream = track(
        server.client().stream.markets(
          {},
          {
            heartbeatTimeoutMs: 100,
            reconnect: RECONNECT,
            onClose: (info) => closes.push(info),
          },
        ),
      );
      await waitFor(() => server.connections.length >= 2, 4000, "a second connection");
      assert.ok(closes.length >= 1);
      assert.equal(closes[0].reason, "heartbeat_timeout");
      assert.equal(closes[0].code, 1006);
      assert.equal(closes[0].willReconnect, true);
      stream.close();
    });
  });

  test("regular messages keep the heartbeat timer from firing", async () => {
    let timer;
    await run(
      async (server, track) => {
        const stream = track(
          server.client().stream.markets({}, { heartbeatTimeoutMs: 150, reconnect: RECONNECT }),
        );
        await sleep(450);
        assert.equal(server.connections.length, 1);
        assert.equal(stream.state, "open");
      },
      {
        onConnection: (c) => {
          timer = setInterval(() => c.ws.readyState === 1 && c.ws.send(frame("heartbeat", {})), 40);
          c.ws.on("close", () => clearInterval(timer));
        },
      },
    );
    clearInterval(timer);
  });

  test("heartbeatTimeoutMs 0 turns the silence check off", async () => {
    await run(async (server, track) => {
      const stream = track(
        server.client().stream.markets({}, { heartbeatTimeoutMs: 0, reconnect: RECONNECT }),
      );
      await sleep(250);
      assert.equal(server.connections.length, 1);
      assert.equal(stream.state, "open");
    });
  });

  test("more than maxBufferedMessages unread throws StreamBufferOverflowError after the buffer drains", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { maxBufferedMessages: 5 }));
        await stream.opened();
        await waitFor(() => stream.state === "closed", 3000, "overflow");
        const drained = [];
        for (let i = 0; i < 5; i += 1) {
          const result = await stream.next();
          assert.equal(result.done, false);
          drained.push(result.value.data.price);
        }
        assert.deepEqual(drained, ["0", "1", "2", "3", "4"]);
        await assert.rejects(stream.next(), (error) => {
          assert.ok(error instanceof StreamBufferOverflowError);
          assert.equal(error.limit, 5);
          return true;
        });
        assert.deepEqual(await stream.next(), { value: undefined, done: true });
        await sleep(50);
        assert.equal(server.connections.length, 1, "no reconnect after overflow");
      },
      {
        onConnection: (c) => {
          setTimeout(() => {
            for (let i = 0; i < 20; i += 1) {
              c.ws.send(price(i));
            }
          }, 20);
        },
      },
    );
  });

  test("a waiting reader is never counted against the buffer", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { maxBufferedMessages: 1 }));
        const seen = [];
        for await (const message of stream) {
          seen.push(message.data.price);
          if (seen.length === 10) {
            break;
          }
          await sleep(1);
        }
        assert.equal(seen.length, 10);
      },
      {
        onConnection: (c) => {
          let n = 0;
          const timer = setInterval(() => {
            if (c.ws.readyState === 1) {
              c.ws.send(price(n++));
            }
          }, 5);
          c.ws.on("close", () => clearInterval(timer));
        },
      },
    );
  });
});

// ---------------------------------------------------------------------------
// Multiplexed stream
// ---------------------------------------------------------------------------

describe("multiplexed stream", () => {
  test("connects to /api/v2/ws with the key header and usage_frames", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.multiplexed({ usageFrames: 60 }));
      await stream.opened();
      const connection = server.connections[0];
      assert.equal(urlOf(connection).pathname, "/api/v2/ws");
      assert.equal(urlOf(connection).searchParams.get("usage_frames"), "60");
      assert.equal(connection.headers["x-therundown-key"], KEY);
    });
  });

  test("subscribe sends the action in the wire format and resolves on subscribed", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        const subscription = await stream.subscribe(
          "markets",
          { eventIds: ["e1"], marketIds: [1, 2], mainLine: true, snapshot: true },
          { id: "m1" },
        );
        assert.equal(subscription.id, "m1");
        assert.equal(subscription.channel, "markets");
        assert.equal(typeof subscription.unsubscribe, "function");
        assert.equal(
          JSON.stringify(server.connections[0].received[0]),
          '{"action":"subscribe","id":"m1","channel":"markets","params":{"event_ids":["e1"],"market_ids":[1,2],"main_line":true,"snapshot":true}}',
        );
        assert.deepEqual(stream.subscriptionIds, ["m1"]);
        // The subscribed frame is also delivered to the reader.
        const [frameRead] = await take(stream, 1);
        assert.deepEqual(frameRead, {
          type: "subscribed",
          id: "m1",
          sequence: 1,
          message: "subscribed to markets",
        });
      },
      { onConnection: autoSubscribe },
    );
  });

  test("a subscribe made before the connection is open is sent once it opens", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        const pending = stream.subscribe("scores", { sportIds: [4] }, { id: "s1" });
        assert.equal(stream.state, "connecting");
        const subscription = await pending;
        assert.equal(subscription.id, "s1");
        assert.deepEqual(server.connections[0].received[0].params, { sport_ids: [4] });
      },
      { onConnection: autoSubscribe },
    );
  });

  test("subscribe without params sends an empty params object", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        await stream.subscribe("live", undefined, { id: "l1" });
        assert.deepEqual(server.connections[0].received[0], {
          action: "subscribe",
          id: "l1",
          channel: "live",
          params: {},
        });
      },
      { onConnection: autoSubscribe },
    );
  });

  test("wire format: date and offset conversions", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        await stream.subscribe(
          "markets",
          { sportIds: [4], date: new Date("2026-12-06T10:00:00Z"), offset: 300, snapshot: true },
          { id: "d1" },
        );
        assert.deepEqual(server.connections[0].received[0].params, {
          sport_ids: [4],
          date: "2026-12-06",
          offset: "300",
          snapshot: true,
        });
      },
      { onConnection: autoSubscribe },
    );
  });

  test("generates a unique id when none is given", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        const first = await stream.subscribe("markets", { sportIds: [4] });
        const second = await stream.subscribe("scores", { sportIds: [4] });
        assert.equal(typeof first.id, "string");
        assert.ok(first.id.length > 0);
        assert.notEqual(first.id, second.id);
        const received = server.connections[0].received;
        assert.equal(received[0].id, first.id);
        assert.equal(received[1].id, second.id);
        assert.deepEqual(stream.subscriptionIds, [first.id, second.id]);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("an auto id skips an id the caller already used", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        await stream.subscribe("markets", {}, { id: "markets-1" });
        const next = await stream.subscribe("markets", {});
        assert.notEqual(next.id, "markets-1");
      },
      { onConnection: autoSubscribe },
    );
  });

  test("a server error in answer to a subscribe rejects with StreamActionError", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        await assert.rejects(stream.subscribe("markets", {}, { id: "x" }), (error) => {
          assert.ok(error instanceof StreamActionError);
          assert.equal(error.code, "forbidden");
          assert.equal(error.id, "x");
          assert.equal(error.message, "plan does not include markets");
          return true;
        });
        assert.deepEqual(stream.subscriptionIds, []);
        // The id is free again after a refusal.
        await assert.rejects(stream.subscribe("markets", {}, { id: "x" }), StreamActionError);
        assert.equal(server.connections[0].received.length, 2);
      },
      {
        onConnection: (c) =>
          c.ws.on("message", (data) => {
            const message = JSON.parse(data.toString());
            c.ws.send(
              JSON.stringify({
                type: "error",
                id: message.id,
                code: "forbidden",
                message: "plan does not include markets",
              }),
            );
          }),
      },
    );
  });

  test("a second subscribe with an existing id rejects", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        await stream.subscribe("markets", {}, { id: "dup" });
        await assert.rejects(stream.subscribe("scores", {}, { id: "dup" }), (error) => {
          assert.ok(error instanceof StreamActionError);
          assert.equal(error.code, "duplicate_id");
          return true;
        });
        await sleep(30);
        assert.equal(server.connections[0].received.length, 1, "second subscribe never sent");
      },
      { onConnection: autoSubscribe },
    );
  });

  test("a second subscribe with an id that is still pending rejects too", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.multiplexed());
      const first = stream.subscribe("markets", {}, { id: "p" });
      await assert.rejects(stream.subscribe("markets", {}, { id: "p" }), StreamActionError);
      stream.close();
      await assert.rejects(first);
    });
  });

  test("rejects unknown subscription params and an invalid channel", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.multiplexed());
      await assert.rejects(
        stream.subscribe("markets", { sportIDs: [4] }),
        (error) => error instanceof InvalidArgumentError && /sportIDs/.test(error.message),
      );
      await assert.rejects(
        stream.subscribe("markets", { bogus: true }),
        (error) => error instanceof InvalidArgumentError,
      );
      await assert.rejects(
        stream.subscribe("weather", {}),
        (error) => error instanceof InvalidArgumentError,
      );
      await assert.rejects(
        stream.subscribe("markets", {}, { id: "" }),
        (error) => error instanceof InvalidArgumentError,
      );
      await sleep(30);
      assert.deepEqual(stream.subscriptionIds, []);
      assert.equal(server.connections[0]?.received.length ?? 0, 0);
    });
  });

  test("delta frames get kind copied from data.meta.type", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        await stream.subscribe("markets", {}, { id: "m1" });
        const send = (kind, extra) =>
          server.connections[0].ws.send(
            JSON.stringify({
              type: "delta",
              id: "m1",
              sequence: 5,
              sub_sequence: extra,
              data: { meta: { type: kind }, data: { event_id: "e1" } },
            }),
          );
        send("market_price", 1);
        send("score", 2);
        const frames = (await take(stream, 3)).filter((f) => f.type === "delta");
        assert.deepEqual(
          frames.map((f) => f.kind),
          ["market_price", "score"],
        );
        assert.equal(frames[0].data.data.event_id, "e1");
      },
      { onConnection: autoSubscribe },
    );
  });

  test("snapshot frames keep their shape", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        await stream.subscribe("markets", {}, { id: "m1" });
        server.connections[0].ws.send(
          JSON.stringify({
            type: "snapshot",
            id: "m1",
            snapshot_type: "events",
            data: { events: [{ event_id: "e1" }] },
          }),
        );
        const frames = await take(stream, 2);
        assert.equal(frames[1].type, "snapshot");
        assert.equal(frames[1].snapshot_type, "events");
        assert.equal(frames[1].data.events[0].event_id, "e1");
      },
      { onConnection: autoSubscribe },
    );
  });

  test("hides heartbeats unless asked, and passes error frames through", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.multiplexed());
      await stream.opened();
      const ws = server.connections[0].ws;
      ws.send(frame("heartbeat", { now: "x" }));
      ws.send(JSON.stringify({ type: "error", code: "buffer_overflow", message: "slow down" }));
      const [message] = await take(stream, 1);
      assert.equal(message.type, "error");
      assert.equal(message.code, "buffer_overflow");
    });
  });

  test("onGap fires when sub_sequence skips", async () => {
    const gaps = [];
    await run(
      async (server, track) => {
        const stream = track(
          server.client().stream.multiplexed({ onGap: (gap) => gaps.push(gap) }),
        );
        await stream.subscribe("markets", {}, { id: "m1" });
        for (const sub of [1, 2, 4, 5]) {
          server.connections[0].ws.send(
            JSON.stringify({
              type: "delta",
              id: "m1",
              sub_sequence: sub,
              data: { meta: { type: "market_price" }, data: {} },
            }),
          );
        }
        await take(stream, 5);
        assert.deepEqual(gaps, [{ id: "m1", expected: 3, received: 4 }]);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("onGap does not fire for a continuous sequence, and a throwing callback is harmless", async () => {
    const gaps = [];
    await run(
      async (server, track) => {
        const stream = track(
          server.client().stream.multiplexed({
            onGap: (gap) => {
              gaps.push(gap);
              throw new Error("callback bug");
            },
          }),
        );
        await stream.subscribe("markets", {}, { id: "m1" });
        for (const sub of [1, 2, 3, 7, 8]) {
          server.connections[0].ws.send(
            JSON.stringify({
              type: "delta",
              id: "m1",
              sub_sequence: sub,
              data: { meta: { type: "market_price" }, data: {} },
            }),
          );
        }
        const frames = await take(stream, 6);
        assert.equal(frames.length, 6, "the stream kept delivering after the callback threw");
        assert.deepEqual(gaps, [{ id: "m1", expected: 4, received: 7 }]);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("lastDeltaId follows delta_last_id", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        assert.equal(stream.lastDeltaId, null);
        await stream.subscribe("markets", {}, { id: "m1" });
        const ws = server.connections[0].ws;
        const delta = (id) =>
          ws.send(
            JSON.stringify({
              type: "delta",
              id: "m1",
              delta_last_id: id,
              data: { meta: { type: "market_price" }, data: {} },
            }),
          );
        delta("100-0");
        await take(stream, 2);
        assert.equal(stream.lastDeltaId, "100-0");
        delta("101-5");
        await take(stream, 1);
        assert.equal(stream.lastDeltaId, "101-5");
        // An empty value does not erase it.
        delta("");
        await take(stream, 1);
        assert.equal(stream.lastDeltaId, "101-5");
      },
      { onConnection: autoSubscribe },
    );
  });

  test("unsubscribe sends the action and forgets the subscription", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        await stream.subscribe("markets", {}, { id: "m1" });
        stream.unsubscribe("m1");
        await waitFor(() => server.connections[0].received.length >= 2, 2000, "unsubscribe frame");
        assert.deepEqual(server.connections[0].received[1], { action: "unsubscribe", id: "m1" });
        assert.deepEqual(stream.subscriptionIds, []);
        // Unknown ids are ignored and send nothing.
        stream.unsubscribe("nope");
        await sleep(30);
        assert.equal(server.connections[0].received.length, 2);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("the Subscription handle unsubscribes, snapshots and resyncs", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        const subscription = await stream.subscribe("markets", {}, { id: "m1" });
        subscription.snapshot({ eventIds: ["e9"] });
        subscription.resync();
        subscription.unsubscribe();
        await waitFor(() => server.connections[0].received.length >= 4, 2000, "frames");
        assert.deepEqual(server.connections[0].received.slice(1), [
          { action: "snapshot", id: "m1", params: { event_ids: ["e9"] } },
          { action: "resync", id: "m1" },
          { action: "unsubscribe", id: "m1" },
        ]);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("snapshot(id, params), resync(id) and requestUsage() send the right actions", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        await stream.subscribe("markets", {}, { id: "m1" });
        stream.snapshot("m1", { eventIds: ["e2"] });
        stream.resync("m1");
        stream.resync("m1", { sportIds: [4], includeLive: false });
        stream.requestUsage();
        await waitFor(() => server.connections[0].received.length >= 5, 2000, "frames");
        assert.deepEqual(server.connections[0].received.slice(1), [
          { action: "snapshot", id: "m1", params: { event_ids: ["e2"] } },
          { action: "resync", id: "m1" },
          { action: "resync", id: "m1", params: { sport_ids: [4], include_live: false } },
          { action: "usage" },
        ]);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("snapshot and resync of an unknown id throw StreamActionError", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.multiplexed());
      await stream.opened();
      assert.throws(
        () => stream.snapshot("ghost"),
        (error) => error instanceof StreamActionError && error.code === "not_found",
      );
      assert.throws(() => stream.resync("ghost"), StreamActionError);
    });
  });

  test("requestUsage throws while the stream is not connected", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.multiplexed());
      assert.throws(() => stream.requestUsage(), StreamActionError);
    });
  });

  test("after a reconnect every subscription is sent again", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed({ reconnect: RECONNECT }));
        await stream.subscribe("markets", { eventIds: ["e1"], snapshot: true }, { id: "m1" });
        await stream.subscribe("scores", { sportIds: [4] }, { id: "s1" });
        server.connections[0].ws.close(1001, RETRY_CLOSE);
        await waitFor(() => server.connections[1]?.received.length >= 2, 3000, "resubscribe");
        assert.deepEqual(server.connections[1].received, [
          {
            action: "subscribe",
            id: "m1",
            channel: "markets",
            params: { event_ids: ["e1"], snapshot: true },
          },
          { action: "subscribe", id: "s1", channel: "scores", params: { sport_ids: [4] } },
        ]);
        assert.deepEqual(stream.subscriptionIds, ["m1", "s1"]);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("an unsubscribed subscription is not sent again after a reconnect", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed({ reconnect: RECONNECT }));
        await stream.subscribe("markets", {}, { id: "m1" });
        await stream.subscribe("scores", {}, { id: "s1" });
        stream.unsubscribe("m1");
        await waitFor(() => server.connections[0].received.length >= 3, 2000, "unsubscribe");
        server.connections[0].ws.close(1001, RETRY_CLOSE);
        await waitFor(() => server.connections[1]?.received.length >= 1, 3000, "resubscribe");
        await sleep(40);
        assert.deepEqual(
          server.connections[1].received.map((m) => m.id),
          ["s1"],
        );
      },
      { onConnection: autoSubscribe },
    );
  });

  test("a subscribe still pending when the connection drops is sent again", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed({ reconnect: RECONNECT }));
        const pending = stream.subscribe("markets", {}, { id: "m1" });
        const subscription = await pending;
        assert.equal(subscription.id, "m1");
        assert.equal(server.connections.length, 2);
      },
      {
        onConnection: (c, index) => {
          if (index === 0) {
            // Drop the first connection without answering the subscribe.
            c.ws.once("message", () => c.ws.close(1001, RETRY_CLOSE));
          } else {
            autoSubscribe(c);
          }
        },
      },
    );
  });

  test("a plays subscription resumes from the last sequence per event", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed({ reconnect: RECONNECT }));
        await stream.subscribe("plays", { eventIds: ["e1"], snapshot: true }, { id: "p1" });
        const ws = server.connections[0].ws;
        for (const [sub, sequence] of [
          [1, 5],
          [2, 7],
        ]) {
          ws.send(
            JSON.stringify({
              type: "delta",
              id: "p1",
              sub_sequence: sub,
              data: { meta: { type: "play" }, data: { event_id: "e1", sequence } },
            }),
          );
        }
        const frames = await take(stream, 3);
        assert.equal(frames[1].kind, "play");
        ws.close(1001, RETRY_CLOSE);
        await waitFor(() => server.connections[1]?.received.length >= 1, 3000, "resubscribe");
        const resent = server.connections[1].received[0];
        assert.equal(resent.action, "subscribe");
        assert.equal(resent.channel, "plays");
        assert.deepEqual(resent.params, { event_ids: ["e1"], resume: { plays: { e1: 7 } } });
        assert.equal("snapshot" in resent.params, false);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("a plays resume keeps the highest sequence even when frames arrive out of order", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed({ reconnect: RECONNECT }));
        await stream.subscribe("plays", { eventIds: ["e1", "e2"] }, { id: "p1" });
        const ws = server.connections[0].ws;
        const play = (event, sequence) =>
          ws.send(
            JSON.stringify({
              type: "delta",
              id: "p1",
              data: { meta: { type: "play" }, data: { event_id: event, sequence } },
            }),
          );
        play("e1", 9);
        play("e1", 4);
        play("e2", 2);
        await take(stream, 4);
        ws.close(1001, RETRY_CLOSE);
        await waitFor(() => server.connections[1]?.received.length >= 1, 3000, "resubscribe");
        assert.deepEqual(server.connections[1].received[0].params, {
          event_ids: ["e1", "e2"],
          resume: { plays: { e1: 9, e2: 2 } },
        });
      },
      { onConnection: autoSubscribe },
    );
  });

  test("a plays resume needs a position for every event, else the original params are sent", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed({ reconnect: RECONNECT }));
        await stream.subscribe("plays", { eventIds: ["e1", "e2"], snapshot: true }, { id: "p1" });
        const ws = server.connections[0].ws;
        ws.send(
          JSON.stringify({
            type: "delta",
            id: "p1",
            data: { meta: { type: "play" }, data: { event_id: "e1", sequence: 3 } },
          }),
        );
        await take(stream, 2);
        ws.close(1001, RETRY_CLOSE);
        await waitFor(() => server.connections[1]?.received.length >= 1, 3000, "resubscribe");
        assert.deepEqual(server.connections[1].received[0].params, {
          event_ids: ["e1", "e2"],
          snapshot: true,
        });
      },
      { onConnection: autoSubscribe },
    );
  });

  test("a plays subscription by sportIds resubscribes with its original params", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed({ reconnect: RECONNECT }));
        await stream.subscribe("plays", { sportIds: [4] }, { id: "p1" });
        server.connections[0].ws.send(
          JSON.stringify({
            type: "delta",
            id: "p1",
            data: { meta: { type: "play" }, data: { event_id: "e1", sequence: 3 } },
          }),
        );
        await take(stream, 2);
        server.connections[0].ws.close(1001, RETRY_CLOSE);
        await waitFor(() => server.connections[1]?.received.length >= 1, 3000, "resubscribe");
        assert.deepEqual(server.connections[1].received[0], {
          action: "subscribe",
          id: "p1",
          channel: "plays",
          params: { sport_ids: [4] },
        });
      },
      { onConnection: autoSubscribe },
    );
  });

  test("resume_complete cursors raise the stored positions", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed({ reconnect: RECONNECT }));
        await stream.subscribe("plays", { eventIds: ["e1"] }, { id: "p1" });
        server.connections[0].ws.send(
          JSON.stringify({ type: "resume_complete", id: "p1", cursors: { e1: 12 } }),
        );
        await take(stream, 2);
        server.connections[0].ws.close(1001, RETRY_CLOSE);
        await waitFor(() => server.connections[1]?.received.length >= 1, 3000, "resubscribe");
        assert.deepEqual(server.connections[1].received[0].params.resume, { plays: { e1: 12 } });
      },
      { onConnection: autoSubscribe },
    );
  });

  test("other channels do not get a resume on reconnect", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed({ reconnect: RECONNECT }));
        await stream.subscribe("live", { eventIds: ["e1"], snapshot: true }, { id: "l1" });
        server.connections[0].ws.send(
          JSON.stringify({
            type: "delta",
            id: "l1",
            data: { meta: { type: "play" }, data: { event_id: "e1", sequence: 3 } },
          }),
        );
        await take(stream, 2);
        server.connections[0].ws.close(1001, RETRY_CLOSE);
        await waitFor(() => server.connections[1]?.received.length >= 1, 3000, "resubscribe");
        assert.deepEqual(server.connections[1].received[0].params, {
          event_ids: ["e1"],
          snapshot: true,
        });
      },
      { onConnection: autoSubscribe },
    );
  });

  test("the server removing a subscription (unsubscribed frame) forgets it", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed());
        await stream.subscribe("markets", {}, { id: "m1" });
        server.connections[0].ws.send(JSON.stringify({ type: "unsubscribed", id: "m1" }));
        await take(stream, 2);
        assert.deepEqual(stream.subscriptionIds, []);
      },
      { onConnection: autoSubscribe },
    );
  });

  test("closing the stream rejects pending subscribes and subscribing afterwards rejects", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.multiplexed());
      const pending = stream.subscribe("markets", {}, { id: "m1" });
      await waitFor(() => server.connections[0]?.received.length >= 1, 2000, "subscribe sent");
      stream.close();
      await assert.rejects(pending, StreamActionError);
      await assert.rejects(stream.subscribe("markets", {}), StreamActionError);
    });
  });

  test("a subscribe the server never answers rejects after subscribeTimeoutMs and is taken back", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.multiplexed({ subscribeTimeoutMs: 60 }));
      await stream.opened();
      const started = Date.now();
      await assert.rejects(
        stream.subscribe("markets", { sportIds: [4] }, { id: "slow" }),
        (error) => {
          assert.ok(error instanceof StreamActionError);
          assert.equal(error.id, "slow");
          assert.equal(error.code, null);
          assert.match(error.message, /did not answer the subscribe within 60 ms/);
          return true;
        },
      );
      assert.ok(Date.now() - started >= 50, "waited for the timeout");
      assert.deepEqual(stream.subscriptionIds, []);
      await waitFor(() => server.connections[0].received.length >= 2, 2000, "unsubscribe sent");
      assert.deepEqual(server.connections[0].received[1], { action: "unsubscribe", id: "slow" });
      // The connection stays up and the id is free again.
      assert.equal(stream.state, "open");
      const again = stream.subscribe("markets", {}, { id: "slow" });
      await waitFor(() => server.connections[0].received.length >= 3, 2000, "second subscribe");
      server.connections[0].ws.send(JSON.stringify({ type: "subscribed", id: "slow" }));
      assert.equal((await again).id, "slow");
    });
  });

  test("an answered subscribe is left alone when its timeout passes", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.multiplexed({ subscribeTimeoutMs: 400 }));
        await stream.subscribe("markets", {}, { id: "ok" });
        await sleep(500);
        assert.deepEqual(stream.subscriptionIds, ["ok"]);
        assert.equal(server.connections[0].received.length, 1, "no unsubscribe was sent");
      },
      { onConnection: autoSubscribe },
    );
  });

  test("a subscribe that times out while the stream is reconnecting is not sent later", async () => {
    await run(
      async (server, track) => {
        const stream = track(
          server.client().stream.multiplexed({
            subscribeTimeoutMs: 500,
            reconnect: { initialDelayMs: 2500, maxDelayMs: 2500 },
          }),
        );
        await stream.subscribe("scores", {}, { id: "kept" });
        server.connections[0].ws.close(1012, RETRY_CLOSE);
        await waitFor(() => stream.state === "reconnecting", 2000, "reconnecting");
        await assert.rejects(stream.subscribe("markets", {}, { id: "late" }), StreamActionError);
        await waitFor(() => server.connections.length === 2, 6000, "second connection");
        await waitFor(() => server.connections[1].received.length >= 1, 2000, "resubscribe");
        await sleep(40);
        assert.deepEqual(
          server.connections[1].received.map((message) => [message.action, message.id]),
          [["subscribe", "kept"]],
        );
      },
      { onConnection: autoSubscribe },
    );
  });

  test("rejects a subscribeTimeoutMs that is not a positive number, before connecting", async () => {
    await run(async (server) => {
      for (const bad of [0, -1, Number.NaN, "30"]) {
        assert.throws(
          () => server.client().stream.multiplexed({ subscribeTimeoutMs: bad }),
          InvalidArgumentError,
        );
      }
      await sleep(40);
      assert.equal(server.connections.length, 0, "no connection was started");
    });
  });
});

// ---------------------------------------------------------------------------
// A WebSocket that hides the HTTP answer to a refused upgrade
// ---------------------------------------------------------------------------

/**
 * A stand-in for a standard WebSocket whose upgrade always fails: like the WebSocket built into
 * Node.js 22 and browsers, it reports an error and a 1006 close and nothing about the HTTP
 * status.
 */
function failingSocket() {
  const calls = [];
  class FailingSocket extends EventTarget {
    constructor(url, options) {
      super();
      calls.push({ url, options });
      setTimeout(() => {
        this.dispatchEvent(new Event("error"));
        const close = new Event("close");
        close.code = 1006;
        close.reason = "";
        this.dispatchEvent(close);
      }, 1);
    }
    send() {}
    close() {}
  }
  return { FailingSocket, calls };
}

/** A plain HTTP server standing in for the API's answer to a GET on a stream path. */
async function startHttp(handler) {
  const requests = [];
  const server = createServer((request, response) => {
    requests.push({ url: request.url, method: request.method, headers: request.headers });
    handler(request, response, requests.length);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  return {
    requests,
    client: (options = {}) =>
      new TheRundown({ apiKey: KEY, baseUrl: `http://127.0.0.1:${port}`, ...options }),
    close: () =>
      new Promise((resolve) => {
        server.closeAllConnections?.();
        server.close(resolve);
      }),
  };
}

const answer = (response, status, body, headers = {}) => {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  response.writeHead(status, {
    "Content-Type": typeof body === "string" ? "text/plain" : "application/json",
    ...headers,
  });
  response.end(text);
};

describe("a WebSocket that hides the upgrade answer", () => {
  test("a refused key becomes AuthenticationError after one attempt", async () => {
    const http = await startHttp((_request, response) =>
      answer(response, 401, { message: "unauthorized" }, { "X-Request-Id": "req-9" }),
    );
    const { FailingSocket, calls } = failingSocket();
    try {
      const stream = http
        .client()
        .stream.markets({ sportIds: [4] }, { WebSocket: FailingSocket, reconnect: RECONNECT });
      await assert.rejects(stream.next(), (error) => {
        assert.ok(error instanceof AuthenticationError, `got ${error?.constructor?.name}`);
        assert.equal(error.status, 401);
        assert.equal(error.message, "unauthorized");
        assert.equal(error.requestId, "req-9");
        return true;
      });
      assert.equal(calls.length, 1, "one connection attempt");
      assert.equal(http.requests.length, 1, "one question to the API");
      assert.equal(http.requests[0].method, "GET");
      assert.equal(http.requests[0].url, "/api/v2/ws/markets?sport_ids=4");
      assert.equal(http.requests[0].headers["x-therundown-key"], KEY);
      assert.equal(stream.state, "closed");
    } finally {
      await http.close();
    }
  });

  test("a plan without stream access becomes PermissionDeniedError", async () => {
    const http = await startHttp((_request, response) =>
      answer(response, 403, {
        error: "WebSocket access requires an Ultra plan",
        required_tier: "ultra",
        upgrade_url: "/pricing",
      }),
    );
    const { FailingSocket } = failingSocket();
    try {
      const stream = http.client().stream.multiplexed({ WebSocket: FailingSocket });
      const pending = stream.subscribe("markets", {});
      await assert.rejects(pending, PermissionDeniedError);
      await assert.rejects(stream.next(), (error) => {
        assert.ok(error instanceof PermissionDeniedError);
        assert.equal(error.requiredTier, "ultra");
        return true;
      });
    } finally {
      await http.close();
    }
  });

  test("a connection limit on the first connection becomes RateLimitError", async () => {
    const http = await startHttp((_request, response) =>
      answer(
        response,
        429,
        { error: "websocket_connection_limit", limit: 1, message: "connection cap reached" },
        { "Retry-After": "30" },
      ),
    );
    const { FailingSocket, calls } = failingSocket();
    try {
      const stream = http.client().stream.markets({}, { WebSocket: FailingSocket });
      await assert.rejects(stream.next(), (error) => {
        assert.ok(error instanceof RateLimitError);
        assert.equal(error.retryAfter, 30);
        return true;
      });
      assert.equal(calls.length, 1);
    } finally {
      await http.close();
    }
  });

  test("with the key in the URL the question carries it the same way and errors hide it", async () => {
    const http = await startHttp((request, response) =>
      answer(response, 401, { message: `no access for ${request.url}` }),
    );
    const { FailingSocket } = failingSocket();
    try {
      const stream = http
        .client({ auth: "query" })
        .stream.markets({}, { WebSocket: FailingSocket });
      await assert.rejects(stream.next(), (error) => {
        assert.ok(error instanceof AuthenticationError);
        assert.ok(!error.message.includes(KEY), error.message);
        assert.ok(!String(error.stack).includes(KEY));
        return true;
      });
      assert.equal(http.requests[0].url, `/api/v2/ws/markets?key=${KEY}`);
      assert.equal(http.requests[0].headers["x-therundown-key"], undefined);
    } finally {
      await http.close();
    }
  });

  test("when the API has no objection the stream retries and then reports a connection error", async () => {
    // The API answers a plain GET on a stream path with a handshake complaint when all is well.
    const http = await startHttp((_request, response) =>
      answer(response, 400, 'handshake error: bad "Upgrade" header'),
    );
    const { FailingSocket, calls } = failingSocket();
    try {
      const stream = http
        .client()
        .stream.markets(
          {},
          { WebSocket: FailingSocket, reconnect: { ...RECONNECT, maxAttempts: 2 } },
        );
      await assert.rejects(stream.next(), (error) => {
        assert.ok(error instanceof APIConnectionError, `got ${error?.constructor?.name}`);
        assert.match(error.message, /after 2 attempts/);
        return true;
      });
      assert.equal(calls.length, 2, "two attempts in all");
      assert.equal(http.requests.length, 2);
    } finally {
      await http.close();
    }
  });

  test("an API that cannot be reached counts as a plain connection failure", async () => {
    const { FailingSocket, calls } = failingSocket();
    const client = new TheRundown({ apiKey: KEY, baseUrl: "http://127.0.0.1:9" });
    const stream = client.stream.markets(
      {},
      { WebSocket: FailingSocket, reconnect: { ...RECONNECT, maxAttempts: 1 } },
    );
    await assert.rejects(stream.next(), (error) => {
      assert.ok(error instanceof APIConnectionError, `got ${error?.constructor?.name}`);
      assert.match(error.message, /after 1 attempt\b/);
      return true;
    });
    assert.equal(calls.length, 1);
  });

  test("a bad request answer ends the stream with BadRequestError", async () => {
    const http = await startHttp((_request, response) =>
      answer(response, 400, { error: "sport_ids must be numbers" }),
    );
    const { FailingSocket, calls } = failingSocket();
    try {
      const stream = http.client().stream.markets({}, { WebSocket: FailingSocket });
      await assert.rejects(stream.next(), (error) => {
        assert.equal(error.constructor.name, "BadRequestError");
        assert.equal(error.message, "sport_ids must be numbers");
        return true;
      });
      assert.equal(calls.length, 1);
    } finally {
      await http.close();
    }
  });

  test("closing the stream while the question is pending ends quietly", async () => {
    let release;
    const http = await startHttp((_request, response) => {
      release = () => answer(response, 401, { message: "unauthorized" });
    });
    const { FailingSocket } = failingSocket();
    try {
      const stream = http.client().stream.markets({}, { WebSocket: FailingSocket });
      await waitFor(() => http.requests.length === 1, 2000, "the question");
      stream.close();
      release();
      await sleep(30);
      assert.deepEqual(await stream.next(), { value: undefined, done: true });
    } finally {
      await http.close();
    }
  });
});

// ---------------------------------------------------------------------------
// The WebSocket built into Node.js 22 and later
// ---------------------------------------------------------------------------

describe("built-in WebSocket", { skip: typeof globalThis.WebSocket !== "function" }, () => {
  const BuiltIn = globalThis.WebSocket;

  test("sends the key header, delivers messages and closes with code 1000", async () => {
    await run(
      async (server, track) => {
        const stream = track(
          server.client().stream.markets({ sportIds: [4] }, { WebSocket: BuiltIn }),
        );
        const [first, second] = await take(stream, 2);
        assert.equal(first.type, "market_price");
        assert.equal(second.data.price, "2");
        assert.equal(server.connections[0].headers["x-therundown-key"], KEY);
        assert.match(server.connections[0].headers["user-agent"], /^therundown-typescript\//);
        assert.equal(urlOf(server.connections[0]).search, "?sport_ids=4");
        stream.close();
        await waitFor(() => server.connections[0].closed !== null, 2000, "server saw the close");
        assert.equal(server.connections[0].closed.code, 1000);
      },
      {
        onConnection: (c) => {
          c.ws.send(price(1));
          c.ws.send(price(2));
        },
      },
    );
  });

  test("reconnects and subscribes again after the server closes", async () => {
    await run(
      async (server, track) => {
        const stream = track(
          server.client().stream.multiplexed({ WebSocket: BuiltIn, reconnect: RECONNECT }),
        );
        await stream.subscribe("scores", { sportIds: [4] }, { id: "s" });
        server.connections[0].ws.close(1012, RETRY_CLOSE);
        await waitFor(() => server.connections.length === 2, 3000, "second connection");
        await waitFor(() => server.connections[1].received.length === 1, 2000, "resubscribe");
        assert.deepEqual(server.connections[1].received[0], {
          action: "subscribe",
          id: "s",
          channel: "scores",
          params: { sport_ids: [4] },
        });
      },
      { onConnection: autoSubscribe },
    );
  });

  test("a close with do_not_reconnect ends the stream with its code and reason", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.markets({}, { WebSocket: BuiltIn }));
        await assert.rejects(stream.next(), (error) => {
          assert.ok(error instanceof StreamClosedError);
          assert.equal(error.code, 4403);
          assert.equal(error.reason, "plan_changed:do_not_reconnect");
          return true;
        });
      },
      { onConnection: (c) => c.ws.close(4403, "plan_changed:do_not_reconnect") },
    );
  });

  test("a refused upgrade is explained by the API's answer", async () => {
    // One server plays both parts: it refuses the upgrade and answers the plain GET.
    const http = await startHttp((_request, response) =>
      answer(response, 401, { message: "unauthorized" }),
    );
    try {
      const stream = http.client().stream.markets({}, { WebSocket: BuiltIn });
      const started = Date.now();
      await assert.rejects(stream.next(), AuthenticationError);
      assert.ok(Date.now() - started < 5000, "the refusal is reported at once");
      // The upgrade attempt, then the plain GET that asked why it failed.
      assert.equal(http.requests[0].headers.upgrade, "websocket");
      assert.equal(http.requests.at(-1).headers.upgrade, undefined);
    } finally {
      await http.close();
    }
  });
});

// ---------------------------------------------------------------------------
// V1 stream
// ---------------------------------------------------------------------------

describe("v1 stream", () => {
  test("uses /api/v1/ws with sport_ids and v2_prices=0", async () => {
    await run(async (server, track) => {
      const stream = track(server.client().stream.v1({ sportIds: [4], v2Prices: false }));
      await stream.opened();
      const connection = server.connections[0];
      assert.equal(connection.url, "/api/v1/ws?sport_ids=4&v2_prices=0");
      assert.equal(connection.headers["x-therundown-key"], KEY);
    });
  });

  test("sends the other V1 filters and leaves v2_prices off the URL by default", async () => {
    await run(async (server, track) => {
      const stream = track(
        server.client().stream.v1({
          affiliateIds: [0, 19],
          eventIds: ["e1"],
          date: new Date("2026-12-06T12:00:00Z"),
          v2Prices: true,
        }),
      );
      await stream.opened();
      const url = urlOf(server.connections[0]);
      assert.equal(url.pathname, "/api/v1/ws");
      assert.equal(url.searchParams.get("affiliate_ids"), "0,19");
      assert.equal(url.searchParams.get("event_ids"), "e1");
      assert.equal(url.searchParams.get("date"), "2026-12-06");
      assert.equal(url.searchParams.has("v2_prices"), false);
    });
  });

  test("isV1LineMessage is true for a line message and false for a score message", async () => {
    await run(
      async (server, track) => {
        const stream = track(server.client().stream.v1({ sportIds: [4] }));
        const [line, score, priceMessage] = await take(stream, 3);
        assert.equal(line.type, "spread_live");
        assert.equal(isV1LineMessage(line), true);
        assert.equal(score.type, "score");
        assert.equal(isV1LineMessage(score), false);
        assert.equal(isV1LineMessage(priceMessage), false);
      },
      {
        onConnection: (c) => {
          c.ws.send(frame("spread_live", { event_id: "e1", spread: -3.5 }));
          c.ws.send(frame("score", { event_id: "e1", score_away: 10 }));
          c.ws.send(price(1));
        },
      },
    );
  });

  test("isV1LineMessage classifies plain objects by type", () => {
    assert.equal(
      isV1LineMessage({ type: "moneyline", meta: { type: "moneyline" }, data: {} }),
      true,
    );
    assert.equal(isV1LineMessage({ type: "total_first_half_live", meta: {}, data: {} }), true);
    for (const type of ["score", "market_price", "usage", "heartbeat", "error"]) {
      assert.equal(isV1LineMessage({ type, meta: { type }, data: {} }), false, type);
    }
  });
});
