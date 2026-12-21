// Subscriptions on the multiplexed stream.
import assert from "node:assert/strict";
import { failure, sleep } from "./helpers.mjs";
import { DONE, HEARTBEAT, SOCKETS, serve, test } from "./stream-helpers.mjs";

const CHANNELS = ["markets", "scores", "plays", "stats", "live", "futures"];
const QUOTA = "quota_exceeded:do_not_reconnect_until_reset";
const FAILED = "resume_failed:reconnect_and_retry";
const DAY = new Date("2026-12-06T10:00:00Z");

/** Subscribes and lets the server accept. Gives the subscription and what the client sent. */
async function subscribe(stream, conn, channel, params, options) {
  const subscribing = stream.subscribe(channel, params, options);
  const sent = await conn.next();
  // The reader gets the answer, and not the heartbeat.
  conn.send(HEARTBEAT, { type: "subscribed", id: sent.id });
  return [await subscribing, sent];
}

async function sentNothing(stream, conn) {
  stream.requestUsage();
  assert.deepEqual(await conn.next(), { action: "usage" });
}

const delta = (id, sub_sequence, type = "market_price", data = {}) => ({
  type: "delta",
  id,
  sub_sequence,
  data: { meta: { type }, data },
});

/** Everything an error tells the caller. */
const details = (error) => [String(error), error.code, error.id];

test("subscribe", async (t) => {
  const { stream, conn } = await (await serve(t)).open("multiplexed");
  const ids = CHANNELS.map((channel, index) => `${channel}-${index + 1}`);
  for (const [index, channel] of CHANNELS.entries()) {
    const id = ids[index];
    const [subscription, sent] = await subscribe(stream, conn, channel);
    assert.deepEqual(sent, { action: "subscribe", id, channel, params: {} });
    assert.deepEqual([subscription.id, subscription.channel], [id, channel]);
    assert.deepEqual((await stream.next()).value, { type: "subscribed", id });
  }
  // An id that is taken is not made up again.
  await subscribe(stream, conn, "scores", {}, { id: "scores-7" });
  await subscribe(stream, conn, "scores");
  ids.push("scores-7", "scores-8");
  assert.deepEqual(stream.subscriptionIds, ids);

  const invalid = (message) => [`InvalidArgumentError: ${message}`, undefined, undefined];
  for (const [channel, params, id, want] of [
    ["weather", {}, "w", invalid(`channel must be one of ${CHANNELS.join(", ")}`)],
    ["live", {}, "", invalid("id must be a non-empty string")],
    ["live", {}, 5, invalid("id must be a non-empty string")],
    ["live", { sportIDs: [4] }, "x", invalid('unknown subscription parameter "sportIDs"')],
    [
      "live",
      {},
      "live-5",
      [
        'StreamActionError: A subscription with id "live-5" already exists',
        "duplicate_id",
        "live-5",
      ],
    ],
  ]) {
    assert.deepEqual(details(await failure(stream.subscribe(channel, params, { id }))), want);
  }
  await sentNothing(stream, conn);
  assert.deepEqual(stream.subscriptionIds, ids);
});

test("parameters have the names that the API gives them", async (t) => {
  const { stream, conn } = await (await serve(t)).open("multiplexed");
  const params = {
    sportIds: [4],
    eventIds: ["e1"],
    marketIds: [1, 2],
    affiliateIds: [19],
    mainLine: true,
    includeLive: false,
    excludeLiquidityOnly: true,
    excludeAlternatesAffiliateIds: [3],
    snapshot: true,
    participantIds: [7],
    participantType: "TYPE_TEAM",
    hideNoMarkets: true,
    eventStatus: "STATUS_SCHEDULED",
    excludeStatus: "STATUS_FINAL",
    limit: 0,
    beforeSequence: 90,
    afterSequence: 10,
    resume: { plays: { e1: 3 } },
  };
  const snakeCase = (name) => name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  const want = Object.entries(params).map(([name, value]) => [snakeCase(name), value]);
  const [, sent] = await subscribe(stream, conn, "markets", { ...params, date: DAY, offset: 300 });
  assert.deepEqual(sent.params, {
    ...Object.fromEntries(want),
    date: "2026-12-06",
    offset: "300",
  });
  const [, without] = await subscribe(stream, conn, "markets", { date: null, limit: undefined });
  assert.deepEqual(without.params, {});
});

// Every way a subscribe that waits for its answer can fail.
for (const [name, cause, want, takenBack] of [
  [
    "refused",
    ({ conn }) => conn.send({ type: "error", id: "a", code: "forbidden", message: "no plays" }),
    ["StreamActionError: no plays", "forbidden", "a"],
  ],
  [
    "refused without a reason",
    ({ conn }) => conn.send({ type: "error", id: "a" }),
    ["StreamActionError: The subscription was refused", null, "a"],
  ],
  [
    "removed by the server",
    ({ conn }) => conn.send({ type: "unsubscribed", id: "a" }),
    ["StreamActionError: The subscription was refused", null, "a"],
  ],
  [
    "not answered",
    undefined,
    ["StreamActionError: The server did not answer the subscribe within 50 ms", null, "a"],
    true,
  ],
  [
    "unsubscribed",
    ({ stream }) => stream.unsubscribe("a"),
    ["StreamActionError: The subscription was cancelled", null, "a"],
    true,
  ],
  [
    "closed",
    ({ stream }) => stream.close(),
    ["StreamActionError: The stream was closed", null, "a"],
  ],
  [
    "ended",
    ({ conn }) => conn.ws.close(1008, QUOTA),
    [
      `StreamClosedError: The stream closed with code 1008 (${QUOTA}) and will not reconnect`,
      1008,
      undefined,
    ],
  ],
]) {
  test(`a subscribe that is ${name}`, async (t) => {
    const options = cause ? {} : { subscribeTimeoutMs: 50 };
    const opened = await (await serve(t)).open("multiplexed", options);
    const { stream, conn } = opened;
    const failing = failure(stream.subscribe("plays", {}, { id: "a" }));
    await conn.next();
    cause?.(opened);
    assert.deepEqual(details(await failing), want);
    assert.deepEqual(stream.subscriptionIds, []);
    if (takenBack) {
      assert.deepEqual(await conn.next(), { action: "unsubscribe", id: "a" });
    }
    if (stream.state === "closed") {
      const after = await failure(stream.subscribe("plays", {}, { id: "b" }));
      assert.deepEqual(details(after), ["StreamActionError: The stream is closed", null, "b"]);
    } else {
      await subscribe(stream, conn, "plays", {}, { id: "a" });
    }
  });
}

test("frames about a subscription", async (t) => {
  const { stream, conn } = await (await serve(t)).open("multiplexed");
  await subscribe(stream, conn, "markets", {}, { id: "a" });
  await subscribe(stream, conn, "markets", {}, { id: "b" });
  // An error does not end a subscription that the server has accepted. An unsubscribed does.
  await conn.deliver({ type: "error", id: "a", code: "buffer_overflow" });
  assert.deepEqual(stream.subscriptionIds, ["a", "b"]);
  await conn.deliver({ type: "unsubscribed", id: "a" });
  assert.deepEqual(stream.subscriptionIds, ["b"]);
  // A late frame for a subscription that is gone is delivered and changes nothing.
  const late = [
    { type: "subscribed", id: "a" },
    { type: "resume_complete", id: "a", cursors: { e1: 1 } },
    { type: "error", id: "a" },
    { type: "unsubscribed", id: "a" },
    { ...delta("a", 9, "play", { event_id: "e1", sequence: 1 }), kind: "play" },
  ];
  await conn.deliver(...late);
  assert.deepEqual(stream.subscriptionIds, ["b"]);
  for (let n = 0; n < 4; n += 1) {
    await stream.next();
  }
  for (const frame of late) {
    assert.deepEqual((await stream.next()).value, frame);
  }
});

test("actions", async (t) => {
  const { stream, conn } = await (await serve(t)).open("multiplexed");
  const [subscription] = await subscribe(stream, conn, "markets", {}, { id: "a" });
  for (const [act, want] of [
    [() => stream.snapshot("a"), { action: "snapshot", id: "a" }],
    [
      () => stream.resync("a", { date: DAY }),
      { action: "resync", id: "a", params: { date: "2026-12-06" } },
    ],
    [
      () => subscription.snapshot({ limit: 3 }),
      { action: "snapshot", id: "a", params: { limit: 3 } },
    ],
    [() => subscription.resync(), { action: "resync", id: "a" }],
    [() => stream.requestUsage(), { action: "usage" }],
    [() => subscription.unsubscribe(), { action: "unsubscribe", id: "a" }],
  ]) {
    act();
    assert.deepEqual(await conn.next(), want);
  }
  assert.deepEqual(stream.subscriptionIds, []);
  const message = 'There is no subscription with id "a"';
  const gone = { name: "StreamActionError", message, code: "not_found", id: "a" };
  assert.throws(() => subscription.snapshot(), gone);
  subscription.unsubscribe();
  await sentNothing(stream, conn);
});

// ---- after a reconnect ----

for (const [name, Socket] of SOCKETS) {
  test(`${name}: a reconnect subscribes again`, async (t) => {
    const server = await serve(t);
    const options = { WebSocket: Socket, reconnect: { initialDelayMs: 100 } };
    const { stream, conn } = await server.open("multiplexed", options);
    const params = { sportIds: [4], snapshot: true };
    const [, first] = await subscribe(stream, conn, "markets", params, { id: "a" });
    const [gone] = await subscribe(stream, conn, "scores", {}, { id: "b" });
    const [, third] = await subscribe(stream, conn, "futures", {}, { id: "c" });
    conn.ws.terminate();
    while (stream.state === "open") {
      await sleep(1);
    }
    // Nothing can be sent now. What changes meanwhile counts for the next connection.
    const offline = { name: "StreamActionError", message: "The stream is not connected" };
    assert.throws(() => stream.snapshot("a"), { ...offline, code: null, id: "a" });
    assert.throws(() => stream.requestUsage(), { ...offline, code: null, id: null });
    gone.unsubscribe();
    const subscribing = stream.subscribe("live", {}, { id: "d" });

    const next = await server.next();
    const last = { action: "subscribe", id: "d", channel: "live", params: {} };
    assert.deepEqual(
      [await next.next(), await next.next(), await next.next()],
      [first, third, last],
    );
    // The answer for a subscription that had one before is nothing new.
    next.send({ type: "subscribed", id: "a" }, { type: "subscribed", id: "d" });
    assert.equal((await subscribing).id, "d");
    assert.deepEqual(stream.subscriptionIds, ["a", "c", "d"]);
    await sentNothing(stream, next);
  });
}

test("plays resume after a reconnect", async (t) => {
  const server = await serve(t);
  let { stream, conn } = await server.open("multiplexed");
  const params = { eventIds: ["e1", "e2"], limit: 50 };
  const page = { snapshot: true, beforeSequence: 90, afterSequence: 3 };
  const [, asBefore] = await subscribe(stream, conn, "plays", { ...params, ...page }, { id: "a" });
  const play = (event_id, sequence) => delta("a", 1, "play", { event_id, sequence });
  const resume = (plays) => ({
    ...asBefore,
    params: { event_ids: ["e1", "e2"], limit: 50, resume: { plays } },
  });
  for (const [frames, want] of [
    // A resume needs a position for every event.
    [[play("e1", 12)], asBefore],
    // A position only moves forward.
    [[play("e2", 1), play("e1", 15), play("e1", 13)], resume({ e1: 15, e2: 1 })],
    [[{ type: "resume_complete", id: "a", cursors: { e1: 30, e2: 0 } }], resume({ e1: 30, e2: 1 })],
  ]) {
    conn.send(...frames);
    conn.ws.close(1001);
    conn = await server.next();
    assert.deepEqual(await conn.next(), want);
  }
});

test("positions that make no sense are ignored", async (t) => {
  const server = await serve(t);
  const { stream, conn } = await server.open("multiplexed");
  const [, sent] = await subscribe(stream, conn, "plays", { eventIds: ["e1"] }, { id: "a" });
  const play = (sequence, event_id = "e1") => delta("a", 1, "play", { event_id, sequence });
  const resumed = (cursors) => ({ type: "resume_complete", id: "a", cursors });
  conn.send(
    ...[null, "5", true, 0, -1].map((sequence) => play(sequence)),
    ...[play(3, ["e1"]), play(3, null)],
    ...[null, "5", ["e1"], { e1: "5" }, { e1: 0 }].map(resumed),
    ...[null, "x", { meta: null }, { meta: { type: "play" }, data: null }].map((data) => ({
      ...delta("a", 1),
      data,
    })),
    { type: "subscribed", id: ["a"] },
  );
  conn.ws.close(1001);
  assert.deepEqual(await (await server.next()).next(), sent);
});

test("which subscriptions resume", async (t) => {
  const server = await serve(t);
  const { stream, conn } = await server.open("multiplexed");
  const events = Array.from({ length: 257 }, (_, n) => `e${n}`);
  const all = (count) => Object.fromEntries(events.slice(0, count).map((event) => [event, 7]));
  const cases = [
    ["plays", { eventIds: ["e0"] }, all(1)],
    ["plays", { eventIds: ["e0"], resume: { plays: { e0: 3 } } }, all(1)],
    // Without eventIds, the events of the resume are the subscription's.
    ["plays", { resume: { plays: { e0: 3 } } }, all(1)],
    // The most events a resume can have, and one more.
    ["plays", { eventIds: events.slice(0, 256) }, all(256)],
    ["plays", { eventIds: events }],
    ["plays", { sportIds: [4] }],
    ["live", { eventIds: ["e0"] }],
  ];
  const before = [];
  for (const [channel, params] of cases) {
    const [{ id }, sent] = await subscribe(stream, conn, channel, params);
    before.push(sent.params);
    conn.send({ type: "resume_complete", id, cursors: all(257) });
  }
  conn.ws.close(1001);
  const next = await server.next();
  for (const [index, [, , plays]] of cases.entries()) {
    const want = plays ? { ...before[index], resume: { plays } } : before[index];
    assert.deepEqual((await next.next()).params, want);
  }
});

test("a replay that the server cannot send is given up after two tries", async (t) => {
  const server = await serve(t);
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  const failures = [];
  const onResumeFailed = (failure) => failures.push(failure);
  let { stream, conn } = await server.open("multiplexed", { onResumeFailed });
  const [, markets] = await subscribe(stream, conn, "markets", { snapshot: true }, { id: "m" });
  const params = { eventIds: ["e1"], snapshot: true };
  const [, plays] = await subscribe(stream, conn, "plays", params, { id: "p" });
  await conn.deliver(delta("p", 1, "play", { event_id: "e1", sequence: 12 }));
  conn.ws.close(1001);
  const resumed = { ...plays, params: { event_ids: ["e1"], resume: { plays: { e1: 12 } } } };
  for (let failed = 0; failed < 2; failed++) {
    conn = await server.next();
    // The other subscriptions come back each time.
    assert.deepEqual([await conn.next(), await conn.next()], [markets, resumed]);
    // Long enough for the connection to count as healthy, and still each failure counts.
    now += 6000;
    conn.ws.close(1000, FAILED);
  }
  // It subscribes as at first, and reports the failure once that subscription is live.
  conn = await server.next();
  assert.deepEqual([await conn.next(), await conn.next()], [markets, plays]);
  assert.deepEqual(failures, []);
  await conn.deliver({ type: "subscribed", id: "p" });
  assert.deepEqual(failures, [{ id: "p", cursors: { e1: 12 } }]);
  // A later reconnect asks for no replay and reports nothing more.
  conn.ws.close(1001);
  conn = await server.next();
  assert.deepEqual([await conn.next(), await conn.next()], [markets, plays]);
  await conn.deliver({ type: "subscribed", id: "p" });
  assert.equal(failures.length, 1);
});

test("a resume you passed is given up the same way, and its events stay the filter", async (t) => {
  const server = await serve(t);
  const failures = [];
  const onResumeFailed = (failure) => failures.push(failure);
  let { stream, conn } = await server.open("multiplexed", { onResumeFailed });
  const params = { limit: 50, resume: { plays: { e1: 5, e2: 9 } } };
  const [, sent] = await subscribe(stream, conn, "plays", params, { id: "p" });
  conn.ws.close(1000, FAILED);
  conn = await server.next();
  assert.deepEqual(await conn.next(), sent);
  conn.ws.close(1000, FAILED);
  conn = await server.next();
  assert.deepEqual(await conn.next(), { ...sent, params: { limit: 50, event_ids: ["e1", "e2"] } });
  assert.deepEqual(failures, []);
  await conn.deliver({ type: "subscribed", id: "p" });
  assert.deepEqual(failures, [{ id: "p", cursors: { e1: 5, e2: 9 } }]);
});

test("only replays under way count, and a completed one starts the count again", async (t) => {
  const server = await serve(t);
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  const failures = [];
  const onResumeFailed = (failure) => failures.push(failure);
  let { stream, conn } = await server.open("multiplexed", { onResumeFailed });
  const [, a] = await subscribe(stream, conn, "plays", { eventIds: ["e1"] }, { id: "a" });
  const [, b] = await subscribe(stream, conn, "plays", { eventIds: ["e2"] }, { id: "b" });
  const play = (id, event_id, sequence) => delta(id, 1, "play", { event_id, sequence });
  await conn.deliver(play("a", "e1", 3), play("b", "e2", 4));
  conn.ws.close(1001);
  const resume = (sent, plays) => ({ ...sent, params: { ...sent.params, resume: { plays } } });
  const [aResumes, bResumes] = [resume(a, { e1: 3 }), resume(b, { e2: 4 })];
  const accepted = [
    { type: "subscribed", id: "a" },
    { type: "subscribed", id: "b" },
  ];
  // What the stream sends on each connection, and whose replay completes before the failure.
  for (const [want, completed] of [
    [[aResumes, bResumes], []],
    [[aResumes, bResumes], ["a"]],
    // b failed twice in a row and is given up; a failed once since its replay completed.
    [[aResumes, b], []],
    [[aResumes, b], []],
  ]) {
    conn = await server.next();
    assert.deepEqual([await conn.next(), await conn.next()], want);
    const replayed = completed.map((id) => ({ type: "resume_complete", id, cursors: {} }));
    await conn.deliver(...accepted, ...replayed);
    // Each connection counts as healthy, as one open for more than five seconds does.
    now += 6000;
    conn.ws.close(1000, FAILED);
  }
  // a has now failed twice in a row too.
  conn = await server.next();
  assert.deepEqual([await conn.next(), await conn.next()], [a, b]);
  await conn.deliver(...accepted);
  assert.deepEqual(failures, [
    { id: "b", cursors: { e2: 4 } },
    { id: "a", cursors: { e1: 3 } },
  ]);
});

test("a replay counts as failed however the connection ends, except a planned close", async (t) => {
  const server = await serve(t);
  const failures = [];
  const onResumeFailed = (failure) => failures.push(failure);
  let { stream, conn } = await server.open("multiplexed", { onResumeFailed });
  const params = { resume: { plays: { e1: 5 } } };
  const [, sent] = await subscribe(stream, conn, "plays", params, { id: "p" });
  const resumed = (e1) => ({ ...sent, params: { resume: { plays: { e1 } } } });
  // Each step ends the connection, then checks what the next one sends.
  for (const [end, want] of [
    // Closes the server plans do not count.
    [() => conn.ws.close(1000, "max_lifetime:reconnect_normally"), sent],
    [() => conn.ws.close(1001, "server_draining"), sent],
    [() => conn.ws.close(1001, "server_shutdown:retry_with_backoff"), sent],
    // A connection that ends with no reason counts, because the reason can be lost. The attempt
    // after it is refused, and that does not count a second time.
    [() => (server.refusals.push("drop"), conn.ws.terminate()), sent],
    // A replayed play is progress, so the count starts again from the new position.
    [
      async () => {
        await conn.deliver(delta("p", 1, "play", { event_id: "e1", sequence: 7 }));
        conn.ws.terminate();
      },
      resumed(7),
    ],
    [() => conn.ws.terminate(), resumed(7)],
  ]) {
    await end();
    conn = await server.next();
    assert.deepEqual(await conn.next(), want);
  }
  assert.deepEqual(failures, []);
  // A second end in a row with no progress gives the replay up.
  conn.ws.terminate();
  conn = await server.next();
  assert.deepEqual(await conn.next(), { ...sent, params: { event_ids: ["e1"] } });
  await conn.deliver({ type: "subscribed", id: "p" });
  assert.deepEqual(failures, [{ id: "p", cursors: { e1: 7 } }]);
  // Eight connections and the refused attempt.
  assert.equal(server.requests.length, 9);
});

test("a replay cut short resumes from the newer position of each event", async (t) => {
  const server = await serve(t);
  const failures = [];
  const onResumeFailed = (failure) => failures.push(failure);
  let { stream, conn } = await server.open("multiplexed", { onResumeFailed });
  const params = { resume: { plays: { a: 7, b: 11 } } };
  const [, sent] = await subscribe(stream, conn, "plays", params, { id: "p" });
  // The replay delivers a play of a, then the connection ends before b and resume_complete.
  await conn.deliver(delta("p", 1, "play", { event_id: "a", sequence: 8 }));
  conn.ws.terminate();
  // That was progress. Then two ends in a row without a new play give the replay up.
  const resumed = { ...sent, params: { resume: { plays: { a: 8, b: 11 } } } };
  for (let end = 0; end < 2; end++) {
    conn = await server.next();
    assert.deepEqual(await conn.next(), resumed);
    conn.ws.terminate();
  }
  conn = await server.next();
  assert.deepEqual(await conn.next(), { ...sent, params: { event_ids: ["a", "b"] } });
  await conn.deliver({ type: "subscribed", id: "p" });
  assert.deepEqual(failures, [{ id: "p", cursors: { a: 8, b: 11 } }]);
});

test("close() in onResumeFailed ends the stream at once", async (t) => {
  const server = await serve(t);
  let stream;
  const opened = await server.open("multiplexed", { onResumeFailed: () => stream.close() });
  stream = opened.stream;
  let conn = opened.conn;
  await subscribe(stream, conn, "plays", { resume: { plays: { e1: 5 } } }, { id: "p" });
  assert.equal((await stream.next()).value.type, "subscribed");
  for (let failed = 0; failed < 2; failed++) {
    conn.ws.close(1000, FAILED);
    conn = await server.next();
    await conn.next();
  }
  // Neither the frame that runs the callback nor the play after it reaches the reader.
  conn.send(
    { type: "subscribed", id: "p" },
    delta("p", 1, "play", { event_id: "e1", sequence: 6 }),
  );
  assert.deepEqual(await stream.next(), DONE);
  await sleep(50);
  assert.equal(stream.state, "closed");
  assert.equal(server.requests.length, 3);
});

test("gaps are reported, also when the callback throws", async (t) => {
  const server = await serve(t);
  const gaps = [];
  const onGap = (gap) => {
    gaps.push(gap);
    throw new Error("the callback's own problem");
  };
  const { stream, conn } = await server.open("multiplexed", { onGap });
  await subscribe(stream, conn, "scores", {}, { id: "a" });
  await subscribe(stream, conn, "scores", {}, { id: "b" });
  // The count may start anywhere, and each subscription has its own.
  const sent = [delta("a", 7), delta("a", 8), delta("b", 1), delta("a", 10), delta("a", 11)];
  conn.send(...sent, delta("b", 3), delta("b", 4));
  // A new connection counts from 1 again, which is not a gap.
  conn.ws.close(1001);
  await (await server.next()).deliver(delta("a", 1), delta("a", 3));
  assert.deepEqual(gaps, [
    { id: "a", expected: 9, received: 10 },
    { id: "b", expected: 2, received: 3 },
    { id: "a", expected: 2, received: 3 },
  ]);
});

test("nothing arrives after a close in onGap", async (t) => {
  const onGap = () => stream.close();
  const { stream, conn } = await (await serve(t)).open("multiplexed", { onGap });
  await subscribe(stream, conn, "scores", {}, { id: "a" });
  conn.send(delta("a", 1), delta("a", 3));
  const kinds = [await stream.next(), await stream.next()].map(({ value }) => value.type);
  assert.deepEqual(kinds, ["subscribed", "delta"]);
  assert.deepEqual([await stream.next(), await stream.next()], [DONE, DONE]);
});

test("the last delta id", async (t) => {
  const { stream, conn } = await (await serve(t)).open("multiplexed");
  assert.equal(stream.lastDeltaId, null);
  for (const [position, want] of [
    ["100-0", "100-0"],
    ["", "100-0"],
    [null, "100-0"],
    ["101-5", "101-5"],
  ]) {
    await conn.deliver({ type: "snapshot_complete", delta_last_id: position });
    assert.equal(stream.lastDeltaId, want);
  }
});

const HINT = {
  type: "resync_hint",
  id: "nba-markets",
  code: "history_tail_gap",
  message:
    "history tail dropped rows (queue_overflow); send resync or fetch REST snapshot/delta to catch up",
  sequence: 812,
};

test("a resync hint is delivered, and is not a gap", async (t) => {
  const gaps = [];
  const { stream, conn } = await (
    await serve(t)
  ).open("multiplexed", { onGap: (gap) => gaps.push(gap) });
  await subscribe(stream, conn, "markets", {}, { id: "nba-markets" });
  assert.deepEqual((await stream.next()).value, { type: "subscribed", id: "nba-markets" });
  conn.send(delta("nba-markets", 1), delta("nba-markets", 2), HINT, delta("nba-markets", 3));
  assert.equal((await stream.next()).value.sub_sequence, 1);
  assert.equal((await stream.next()).value.sub_sequence, 2);
  const { value } = await stream.next();
  assert.equal(value.type, "resync_hint");
  assert.deepEqual(value, HINT);
  assert.equal((await stream.next()).value.sub_sequence, 3);
  assert.deepEqual(gaps, []);
});

test("a resync hint with a field that nobody knows yet is delivered", async (t) => {
  const { stream, conn } = await (await serve(t)).open("multiplexed");
  await subscribe(stream, conn, "markets", {}, { id: "nba-markets" });
  assert.deepEqual((await stream.next()).value, { type: "subscribed", id: "nba-markets" });
  const frame = { ...HINT, cursor: "8568710041" };
  conn.send(frame);
  assert.deepEqual((await stream.next()).value, frame);
});
