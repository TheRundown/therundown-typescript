// What every stream does, tested on the markets stream.
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { TheRundown } from "../dist/esm/index.js";
import { KEY, failure, sleep } from "./helpers.mjs";
import {
  DONE,
  FAST,
  HEARTBEAT,
  Quiet,
  SOCKETS,
  price,
  read,
  serve,
  test,
} from "./stream-helpers.mjs";

const QUOTA = "quota_exceeded:do_not_reconnect_until_reset";
const CHECK = "Check the API key and that the plan includes WebSocket access.";

test("messages arrive until the stream is closed", async (t) => {
  const server = await serve(t);
  const stream = server.start("markets");
  assert.equal(stream.state, "connecting");
  await stream.opened();
  assert.equal(stream.state, "open");
  await stream.opened(); // Returns at once.
  const conn = await server.next();
  // Left out: a heartbeat, and what is not a JSON object.
  conn.send(HEARTBEAT, "not json", "[1]", '"text"', "null");
  await conn.deliver(price(1), Buffer.from(JSON.stringify(price(2))));
  assert.deepEqual(await read(stream, 2), [1, 2]);
  const waiting = stream.next();
  stream.close();
  assert.deepEqual(await waiting, DONE);
  assert.equal(await conn.closed, 1000);
  assert.equal(stream.state, "closed");
  stream.close();
  await assert.rejects(stream.opened(), /^StreamClosedError: The stream is closed$/);
});

test("leaving the loop closes the stream", async (t) => {
  const { stream, conn } = await (await serve(t)).open("markets");
  await conn.deliver(price(1), price(2));
  for await (const { data } of stream) {
    assert.equal(data.id, 1);
    break;
  }
  assert.equal(stream.state, "closed");
  conn.send(price(3));
  assert.equal(await conn.closed, 1000);
  // What was not read is dropped, and so is what still arrives.
  assert.deepEqual(await stream.next(), DONE);
});

test("a signal closes the stream, or keeps it from connecting", async (t) => {
  const server = await serve(t);
  const controller = new AbortController();
  const { signal } = controller;
  const { stream, conn } = await server.open("markets", { signal });
  controller.abort();
  const late = server.start("markets", { signal });
  assert.deepEqual([stream.state, late.state], ["closed", "closed"]);
  assert.equal(await conn.closed, 1000);
  assert.deepEqual(await late.next(), DONE);
  await sleep(20);
  assert.equal(server.requests.length, 1);
});

test("close before the stream has connected, or while it waits to connect again", async (t) => {
  const server = await serve(t);
  const closed = /^StreamClosedError: The stream was closed before it connected$/;
  const { stream, conn } = await server.open("markets", { reconnect: { initialDelayMs: 20 } });
  conn.ws.terminate();
  while (stream.state === "open") {
    await sleep(1);
  }
  assert.equal(stream.state, "reconnecting");
  for (const each of [stream, server.start("markets")]) {
    const opening = assert.rejects(each.opened(), closed);
    each.close();
    await opening;
  }
  // At once, and while the stream looks for a WebSocket.
  server.start("markets").close();
  const early = server.start("markets");
  queueMicrotask(() => early.close());
  await sleep(50);
  assert.equal(server.requests.length, 1);
});

// ---- connecting ----

test("what each stream sends to connect", async (t) => {
  const server = await serve(t);
  const filters = {
    sportIds: [4, 6],
    eventIds: ["e1", "e2"],
    marketIds: "1,2,3",
    affiliateIds: 19,
    mainLine: true,
    includeLive: false,
    excludeLiquidityOnly: true,
    excludeAlternatesAffiliateIds: [3, 22],
  };
  const date = new Date("2026-12-06T12:00:00Z");
  const v1 = { sportIds: 4, eventIds: "e1", affiliateIds: [0, 19], date, v2Prices: false };
  for (const [name, params, usageFrames, url] of [
    [
      "markets",
      filters,
      30,
      "/api/v2/ws/markets?sport_ids=4%2C6&event_ids=e1%2Ce2&market_ids=1%2C2%2C3&affiliate_ids=19&main_line=true&include_live=false&exclude_liquidity_only=true&exclude_alternates_affiliate_ids=3%2C22&usage_frames=30",
    ],
    [
      "v1",
      v1,
      60,
      "/api/v1/ws?affiliate_ids=0%2C19&sport_ids=4&event_ids=e1&date=2026-12-06&v2_prices=0&usage_frames=60",
    ],
    ["multiplexed", undefined, 0, "/api/v2/ws?usage_frames=0"],
    // Nothing is sent for what is left out or set to its default.
    ["markets", { mainLine: false, excludeLiquidityOnly: false }, undefined, "/api/v2/ws/markets"],
    ["v1", { v2Prices: true }, undefined, "/api/v1/ws"],
    ["multiplexed", undefined, undefined, "/api/v2/ws"],
  ]) {
    await server.start(name, { usageFrames }, params).opened();
    const request = server.requests.at(-1);
    assert.equal(request.url, url);
    assert.equal(request.headers["x-therundown-key"], KEY);
    assert.match(request.headers["user-agent"], /^therundown-typescript\//);
  }
});

test("the key, the headers and the compression of a connection", async (t) => {
  const server = await serve(t);
  const headers = { "user-agent": "my-app/2", "X-Team": "red", "x-therundown-key": "other" };
  await server.start("markets", {}, {}, { headers }).opened();
  await server.start("markets", {}, {}, { auth: "query" }).opened();
  await server.start("markets", { WebSocket: Quiet }).opened();
  const [inHeader, inUrl, ownClass] = server.requests;
  assert.equal(inHeader.headers["x-therundown-key"], KEY);
  assert.equal(inHeader.headers["user-agent"], "my-app/2");
  assert.equal(inHeader.headers["x-team"], "red");
  assert.equal(inUrl.url, `/api/v2/ws/markets?key=${KEY}`);
  assert.equal(inUrl.headers["x-therundown-key"], undefined);
  // Only a class passed in the options may ask for compressed messages.
  const compression = "sec-websocket-extensions";
  assert.equal(inHeader.headers[compression], undefined);
  assert.equal(inUrl.headers[compression], undefined);
  assert.match(ownClass.headers[compression], /^permessage-deflate/);
});

test("options that are refused", () => {
  const refuse = (options, message) => {
    const open = () => new TheRundown({ apiKey: KEY }).stream.multiplexed(options);
    assert.throws(open, { name: "InvalidArgumentError", message }, inspect(options));
  };
  for (const value of [0, -1, NaN, Infinity, "5", null]) {
    for (const name of ["connectTimeoutMs", "maxBufferedMessages", "subscribeTimeoutMs"]) {
      refuse({ [name]: value }, `${name} must be a positive number`);
    }
    for (const name of ["initialDelayMs", "maxDelayMs", "maxAttempts"]) {
      refuse({ reconnect: { [name]: value } }, `reconnect.${name} must be a positive number`);
    }
    if (value !== 0) {
      refuse({ heartbeatTimeoutMs: value }, "heartbeatTimeoutMs must be a non-negative number");
    }
  }
  for (const usageFrames of [-1, 1.5, "30", null]) {
    refuse({ usageFrames }, "usageFrames must be a whole number of seconds, or 0 for off");
  }
  const { stream } = new TheRundown({ apiKey: KEY });
  for (const open of [
    () => stream.markets({}, null),
    () => stream.v1({}, null),
    () => stream.multiplexed(null),
  ]) {
    assert.throws(open, { name: "InvalidArgumentError", message: "options must be an object" });
  }
  for (const name of ["markets", "v1", "multiplexed"]) {
    assert.throws(() => new TheRundown().stream[name](), { name: "MissingAPIKeyError" });
  }
});

for (const [name, Socket] of SOCKETS) {
  test(`${name}: a stream refused by the API`, async (t) => {
    const server = await serve(t);
    const url = `/api/v2/ws/markets?sport_ids=4&key=${KEY}`;
    const body = { message: `upgrade for ${url}`, required_tier: "ultra" };
    const headers = { "X-Request-Id": "req-9", "X-Echo": url, "Retry-After": "0" };
    server.refusals = [[403, body, headers]];
    const options = { WebSocket: Socket, reconnect: FAST };
    const stream = server.start("markets", options, { sportIds: [4] }, { auth: "query" });
    const error = await failure(stream.next());
    // The answer repeats the URL, which holds the key.
    const shown = "/api/v2/ws/markets?sport_ids=4&key=[redacted]";
    assert.equal(
      String(error),
      `PermissionDeniedError: HTTP 403 from GET /api/v2/ws/markets: upgrade for ${shown} (request id req-9)`,
    );
    assert.deepEqual([error.requiredTier, error.headers.get("X-Echo")], ["ultra", shown]);
    assert.ok(!inspect(error, { depth: 6, showHidden: true }).includes(KEY));
    assert.equal(stream.state, "closed");
    // Only ws tells what the API answered. The others make the stream ask again without a WebSocket.
    const asked = server.requests.map((request) => [request.url, request.headers.upgrade]);
    const handshake = [url, "websocket"];
    assert.deepEqual(asked, name === "ws" ? [handshake] : [handshake, [url, undefined]]);
  });

  test(`${name}: a stream reconnects, whatever its callbacks throw`, async (t) => {
    t.mock.method(Math, "random", () => 0.5);
    const server = await serve(t);
    const calls = [];
    const callback = (info) => {
      calls.push(info);
      throw new Error("the callback's own problem");
    };
    const options = { WebSocket: Socket, onOpen: callback, onClose: callback };
    const { stream, conn } = await server.open("markets", options);
    conn.send(price(1));
    conn.ws.close(1001, "restart:retry_with_backoff");
    const next = await server.next();
    next.send(price(2));
    assert.deepEqual(await read(stream, 2), [1, 2]);
    assert.equal(stream.state, "open");
    assert.deepEqual(calls, [
      { reconnected: false },
      { code: 1001, reason: "restart:retry_with_backoff", willReconnect: true, retryInMs: 5 },
      { reconnected: true },
    ]);
    assert.ok(server.requests.every(({ headers }) => headers["x-therundown-key"] === KEY));
    stream.close();
    assert.equal(await next.closed, 1000);
  });

  test(`${name}: a stream that ends`, async (t) => {
    const { stream, conn, closes } = await (await serve(t)).open("markets", { WebSocket: Socket });
    conn.send(price(1));
    conn.ws.close(4001, QUOTA);
    while (stream.state !== "closed") {
      await sleep(1);
    }
    // What arrived before comes first, and then the error, once.
    assert.deepEqual(await read(stream, 1), [1]);
    const error = await failure(stream.next());
    assert.deepEqual([error.name, error.code, error.reason], ["StreamClosedError", 4001, QUOTA]);
    assert.deepEqual(await stream.next(), DONE);
    assert.equal(await failure(stream.opened()), error);
    assert.deepEqual(closes, [
      { code: 4001, reason: QUOTA, willReconnect: false, retryInMs: null },
    ]);
  });
}

test("a refusal that arrives in pieces, or breaks off", async (t) => {
  const server = await serve(t);
  const body = Buffer.from(JSON.stringify({ message: "café" }));
  const pieces = async (socket, length) => {
    socket.write(`HTTP/1.1 403 Forbidden\r\nContent-Length: ${length}\r\n\r\n`);
    // The first piece ends inside the é.
    for (const piece of [body.subarray(0, -3), body.subarray(-3)]) {
      await sleep(10);
      socket.write(piece);
    }
    socket.destroySoon();
  };
  server.refusals = [(socket) => pieces(socket, body.length), (socket) => pieces(socket, 99)];
  for (const message of ["café", "café"]) {
    const error = await failure(server.start("markets").next());
    assert.deepEqual([error.name, error.message], ["PermissionDeniedError", message]);
  }
});

test("a quiet WebSocket that fails, and whether the API objects", async (t) => {
  const server = await serve(t);
  const reconnect = { ...FAST, maxAttempts: 2 };
  for (const answer of [
    [400, 'handshake error: bad "Upgrade" header'],
    [426, "Upgrade Required"],
    [200, {}],
  ]) {
    server.refusals = ["drop", "drop"];
    server.answer = answer;
    const error = await failure(server.start("markets", { WebSocket: Quiet, reconnect }).next());
    const message = `Could not open the stream after 2 attempts: socket hang up. ${CHECK}`;
    assert.equal(String(error), `APIConnectionError: ${message}`);
  }
  assert.equal(server.requests.length, 12, "two attempts for each, and a question after each");
  // Any other 400 is an objection.
  server.refusals = ["drop"];
  server.answer = [400, { message: "unknown sport" }];
  const refused = await failure(server.start("markets", { WebSocket: Quiet, reconnect }).next());
  assert.deepEqual([refused.name, refused.message], ["BadRequestError", "unknown sport"]);
  // The API is out of reach.
  const away = { baseUrl: "http://127.0.0.1:9" };
  const options = { WebSocket: Quiet, reconnect: false };
  const error = await failure(server.start("markets", options, {}, away).next());
  assert.equal(error.message.split(": ")[0], "Could not open the stream");
});

test("close while the API is asked for its reason", async (t) => {
  const server = await serve(t);
  let answer;
  server.answer = new Promise((resolve) => (answer = resolve));
  server.refusals = ["drop"];
  const stream = server.start("markets", { WebSocket: Quiet });
  while (server.requests.length < 2) {
    await sleep(1);
  }
  stream.close();
  answer([401, {}]);
  await sleep(20);
  assert.deepEqual(await stream.next(), DONE);
});

// ---- what follows the end of a connection ----

const LOST = ({ ws }) => ws.terminate();
// The same, for a connection that was open for five seconds.
const LASTED = ({ ws }, clock) => {
  clock.ahead += 5000;
  ws.terminate();
};
const close =
  (reason) =>
  ({ ws }) =>
    ws.close(1001, reason);
const refuse = (status, error, retryAfter = "") => [
  status,
  { error },
  { "Retry-After": retryAfter },
];
const http = (name, status, message) =>
  `${name}: HTTP ${status} from GET /api/v2/ws/markets: ${message}`;

// What the server does with each connection, or with an attempt at one; the waits before the next
// ones; and the error, if that ends the stream.
for (const [name, reconnect, events, waits, ending] of [
  [
    "the wait doubles up to the longest",
    undefined,
    [LOST, LOST, LOST, LOST, LOST, LOST, LOST, LOST],
    [500, 1000, 2000, 4000, 8000, 16000, 30000, 30000],
  ],
  [
    "the waits can be set",
    { initialDelayMs: 10, maxDelayMs: 30 },
    [LOST, LOST, LOST],
    [10, 20, 30],
  ],
  [
    "a connection that lasted starts the count again",
    { maxAttempts: 3 },
    [LOST, LOST, LASTED, LOST, LOST],
    [500, 1000, 500, 1000, 2000],
  ],
  [
    "the server asks to come back",
    undefined,
    [close("max_lifetime:reconnect_normally"), close("server_draining:deploy"), LOST],
    [125, 125, 2000],
  ],
  [
    "the server says not to come back",
    undefined,
    [close(QUOTA)],
    [],
    `StreamClosedError: The stream closed with code 1001 (${QUOTA}) and will not reconnect`,
  ],
  [
    "no reconnect",
    false,
    [LOST],
    [],
    "StreamClosedError: The stream closed with code 1006 and will not reconnect",
  ],
  [
    "one attempt, which did not last",
    { maxAttempts: 1 },
    [close("idle")],
    [],
    "StreamClosedError: The stream closed with code 1001 (idle) and could not be restored in 1 attempt",
  ],
  [
    "two attempts, of which one connected",
    { maxAttempts: 2 },
    [LOST, "drop"],
    [500],
    "StreamClosedError: The stream closed with code 1006 and could not be restored in 2 attempts: socket hang up",
  ],
  [
    "no reconnect, and never open",
    false,
    ["drop"],
    [],
    `APIConnectionError: Could not open the stream: socket hang up. ${CHECK}`,
  ],
  [
    "never open",
    undefined,
    ["drop", "drop", "drop", "drop", "drop"],
    [500, 1000, 2000, 4000],
    `APIConnectionError: Could not open the stream after 5 attempts: socket hang up. ${CHECK}`,
  ],
  [
    "a refusal that may pass",
    undefined,
    [LOST, refuse(429, "Rate limit exceeded"), refuse(408), refuse(500)],
    [500, 1000, 2000, 4000],
  ],
  [
    "a refusal that names a wait",
    undefined,
    [LOST, refuse(503, "", "0"), refuse(503, "", "120")],
    [500, 125, 120125],
  ],
  [
    "a refusal that names a long wait",
    undefined,
    [LOST, refuse(503, "down", "121")],
    [500],
    http("ServerError", 503, "down"),
  ],
  [
    "too many refusals",
    { maxAttempts: 2 },
    [refuse(503, "one"), refuse(503, "two")],
    [500],
    http("ServerError", 503, "two"),
  ],
  ["no reconnect, and refused", false, [refuse(503, "x")], [], http("ServerError", 503, "x")],
  [
    "too many connections, and never open",
    undefined,
    [refuse(429, "Rate limit exceeded")],
    [],
    http("RateLimitError", 429, "Rate limit exceeded"),
  ],
  ...["Daily", "Monthly"].map((period) => [
    `the ${period} limit`,
    undefined,
    [LOST, refuse(429, `${period} limit`, "0")],
    [500],
    http("RateLimitError", 429, `${period} limit`),
  ]),
  ...[
    [400, "BadRequestError"],
    [499, "APIError"],
  ].map(([status, kind]) => [
    `a refusal with ${status}`,
    undefined,
    [LOST, refuse(status, "no")],
    [500],
    http(kind, status, "no"),
  ]),
]) {
  test(`after a close: ${name}`, async (t) => {
    const server = await serve(t);
    const clock = { ahead: 0 };
    const { now } = Date;
    const { setTimeout } = globalThis;
    t.mock.method(Date, "now", () => now() + clock.ahead);
    t.mock.method(Math, "random", () => 0.5);
    const waited = [];
    const announced = [];
    const skip = (done, ms) => {
      waited.push(ms);
      return setTimeout(done, 0);
    };
    const onClose = ({ willReconnect, retryInMs }) => {
      announced.push(retryInMs);
      if (willReconnect) {
        // The next timer is the wait for the next attempt.
        t.mock.method(globalThis, "setTimeout", skip, { times: 1 });
      }
    };
    server.refusals = events.map((event) => (typeof event === "function" ? undefined : event));
    const stream = server.start("markets", { reconnect, onClose });
    for (const event of events) {
      if (typeof event === "function") {
        const conn = await server.next();
        await stream.opened();
        event(conn, clock);
      }
    }
    if (ending === undefined) {
      await server.next();
    } else {
      assert.equal(String(await failure(stream.next())), ending);
      assert.deepEqual(await stream.next(), DONE);
    }
    assert.deepEqual(waited, waits);
    assert.deepEqual(announced, ending === undefined ? waits : [...waits, null]);
  });
}

// ---- limits ----

test("a silent connection is replaced", async (t) => {
  const server = await serve(t);
  const options = { heartbeatTimeoutMs: 500, includeHeartbeats: true };
  const { stream, conn, closes } = await server.open("markets", options);
  // Heartbeats keep the connection for longer than the limit.
  for (let n = 0; n < 7; n += 1) {
    await sleep(100);
    conn.send(HEARTBEAT);
    assert.equal((await stream.next()).value.type, "heartbeat");
  }
  assert.deepEqual(closes, []);
  // The next connection never says anything.
  await server.next();
  (await server.next()).send(price(1));
  assert.deepEqual(await read(stream, 1), [1]);
  const dropped = [1006, "heartbeat_timeout", true];
  assert.deepEqual(
    closes.map(({ code, reason, willReconnect }) => [code, reason, willReconnect]),
    [dropped, dropped],
  );

  const once = { heartbeatTimeoutMs: 50, reconnect: { maxAttempts: 1 } };
  const error = await failure((await server.open("markets", once)).stream.next());
  assert.equal(
    error.message,
    "The stream closed with code 1006 (heartbeat_timeout) and could not be restored in 1 attempt: No message arrived for 50 ms, so the connection was dropped",
  );

  // 0 turns the check off.
  const unchecked = await server.open("markets", { heartbeatTimeoutMs: 0 });
  await sleep(50);
  unchecked.conn.send(price(1));
  assert.deepEqual(await read(unchecked.stream, 1), [1]);
  assert.deepEqual(unchecked.closes, []);
});

test("each limit counts only while it applies", async (t) => {
  t.mock.method(Math, "random", () => 0.5);
  const server = await serve(t);
  const { setTimeout, clearTimeout } = globalThis;
  const running = new Map();
  t.mock.method(globalThis, "setTimeout", (run, ms) => {
    const timer = setTimeout(() => running.delete(timer) && run(), ms);
    running.set(timer, ms);
    return timer;
  });
  t.mock.method(globalThis, "clearTimeout", (timer) => {
    running.delete(timer);
    clearTimeout(timer);
  });
  const LIMITS = [61000, 62000, 63000, 10000];
  const [CONNECT, HEARTBEATS, WAIT, ANSWER] = LIMITS;
  const limits = {
    connectTimeoutMs: CONNECT,
    heartbeatTimeoutMs: HEARTBEATS,
    reconnect: { initialDelayMs: WAIT, maxDelayMs: WAIT },
  };
  /** Waits for a state, or a number of requests, and checks which limits are running. */
  const counts = async (reached, ...want) => {
    while (!reached()) {
      await new Promise(setImmediate);
    }
    const ours = [...running.values()].filter((ms) => LIMITS.includes(ms));
    assert.deepEqual(ours, want);
  };
  const is = (stream, state) => () => stream.state === state;

  server.refusals = ["silence"];
  const silent = server.start("markets", limits);
  await counts(() => server.requests.length === 1, CONNECT);
  silent.close();
  await counts(is(silent, "closed"));

  const { stream, conn } = await server.open("markets", limits);
  await conn.deliver(price(1), price(2));
  await counts(is(stream, "open"), HEARTBEATS);
  conn.ws.terminate();
  await counts(is(stream, "reconnecting"), WAIT);
  stream.close();
  await counts(is(stream, "closed"));
  // The callback of the close ends the stream, so there is nothing to wait for.
  const ended = await server.open("markets", { ...limits, onClose: () => ended.stream.close() });
  ended.conn.ws.terminate();
  await counts(is(ended.stream, "closed"));

  server.refusals = [[503, {}]];
  const refused = server.start("markets", limits);
  await counts(is(refused, "reconnecting"), WAIT);
  refused.close();

  // While the API is asked for its reason, only that question has a limit.
  let answer;
  server.answer = new Promise((resolve) => (answer = resolve));
  server.refusals = ["drop"];
  const asking = server.start("markets", { ...limits, WebSocket: Quiet });
  const asked = server.requests.length + 2;
  await counts(() => server.requests.length === asked, ANSWER);
  answer([503, {}]);
  await counts(is(asking, "reconnecting"), WAIT);
  asking.close();
  await counts(is(asking, "closed"));
});

test("a WebSocket that cannot be made", async (t) => {
  const server = await serve(t);
  class Broken {
    constructor() {
      throw new Error("no sockets here");
    }
  }
  const stream = server.start("markets", { WebSocket: Broken });
  await assert.rejects(stream.next(), /^Error: no sockets here$/);
  assert.equal(stream.state, "closed");
});

test("close inside a callback", async (t) => {
  const server = await serve(t);
  for (const [name, end] of [
    ["onOpen", () => {}],
    ["onClose", ({ ws }) => ws.terminate()],
    ["onClose", ({ ws }) => ws.close(4001, QUOTA)],
  ]) {
    const stream = server.start("markets", {
      [name]: () => stream.close(),
    });
    end(await server.next());
    assert.deepEqual(await stream.next(), DONE);
    assert.equal(stream.state, "closed");
  }
  await sleep(20);
  assert.equal(server.requests.length, 3);
});

test("a server that never answers", async (t) => {
  const server = await serve(t);
  server.refusals = ["silence"];
  const stream = server.start("markets", { reconnect: false, connectTimeoutMs: 50 });
  await assert.rejects(stream.opened(), {
    name: "APIConnectionError",
    message: `Could not open the stream: The stream did not connect within 50 ms. ${CHECK}`,
  });
});

test("too many unread messages end the stream", async (t) => {
  const { stream, conn } = await (await serve(t)).open("markets", { maxBufferedMessages: 2 });
  conn.send(price(1), price(2), price(3));
  assert.equal(await conn.closed, 1000);
  assert.deepEqual(await read(stream, 2), [1, 2]);
  await assert.rejects(stream.next(), {
    name: "StreamBufferOverflowError",
    limit: 2,
    message: /^More than 2 stream messages were waiting to be read\. Read faster, /,
  });
  assert.deepEqual(await stream.next(), DONE);
});

const RESYNC_HINT = {
  meta: {
    type: "resync_hint",
    version: "v2",
    timestamp: 1797440000,
    timestamp_ms: 1797440000123,
  },
  data: {
    code: "history_tail_gap",
    reason: "queue_overflow",
    message: "history tail dropped rows; fetch REST snapshot/delta to catch up",
  },
};

test("a resync hint is delivered with its type, also with a field that nobody knows yet", async (t) => {
  const { stream, conn } = await (await serve(t)).open("markets");
  const extra = { ...RESYNC_HINT, data: { ...RESYNC_HINT.data, cursor: "8568710041" } };
  conn.send(RESYNC_HINT, extra);
  const first = (await stream.next()).value;
  assert.equal(first.type, "resync_hint");
  assert.equal(first.data.reason, "queue_overflow");
  assert.deepEqual(first, { type: "resync_hint", ...RESYNC_HINT });
  const second = (await stream.next()).value;
  assert.equal(second.type, "resync_hint");
  assert.equal(second.data.cursor, "8568710041");
});
