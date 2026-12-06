// Real frames, captured from the live API, read through the streams.
//
// test/stream-frames.json holds frames of every kind the WebSocket endpoints send. Each entry
// names its stream and the kind of message it must become. A local server replays them.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, describe, test } from "node:test";
import { WebSocketServer } from "ws";
import { TheRundown, isV1LineMessage } from "../dist/esm/index.js";
import { KEY, isolateKeyEnv } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const { frames } = JSON.parse(
  readFileSync(new URL("./stream-frames.json", import.meta.url), "utf8"),
);
const of = (stream) => frames.filter((entry) => entry.stream === stream);

/** Serves the given frames to every connection, then stays open. */
async function replay(entries) {
  const wss = new WebSocketServer({ host: "127.0.0.1", port: 0 });
  wss.on("connection", (ws) => {
    for (const entry of entries) {
      ws.send(JSON.stringify(entry.frame));
    }
  });
  await new Promise((resolve) => wss.on("listening", resolve));
  const client = new TheRundown({
    apiKey: KEY,
    baseUrl: `http://127.0.0.1:${wss.address().port}`,
  });
  return {
    client,
    close: () =>
      new Promise((resolve) => {
        for (const ws of wss.clients) {
          ws.terminate();
        }
        wss.close(resolve);
      }),
  };
}

async function read(stream, count) {
  const messages = [];
  for await (const message of stream) {
    messages.push(message);
    if (messages.length === count) {
      break;
    }
  }
  return messages;
}

/** A frame as the stream delivers it: the same object, plus the fields the SDK adds. */
function delivered(frame) {
  const expected = structuredClone(frame);
  if (typeof expected.type !== "string") {
    expected.type = expected.meta.type;
  }
  if (expected.type === "delta") {
    expected.kind = expected.data.meta.type;
  }
  return expected;
}

describe("captured frames", () => {
  test("the file covers every kind of frame", () => {
    const kinds = new Set(frames.map((entry) => `${entry.stream}:${entry.kind}`));
    for (const kind of [
      "multiplexed:subscribed",
      "multiplexed:unsubscribed",
      "multiplexed:snapshot.events",
      "multiplexed:snapshot.plays",
      "multiplexed:snapshot.futures",
      "multiplexed:snapshot_complete",
      "multiplexed:snapshot_error",
      "multiplexed:resync_ack",
      "multiplexed:resume_complete",
      "multiplexed:error",
      "multiplexed:delta.market_price",
      "multiplexed:delta.score",
      "multiplexed:delta.play",
      "multiplexed:delta.game_stats",
      "multiplexed:usage",
      "multiplexed:heartbeat",
      "markets:market_price",
      "markets:usage",
      "markets:heartbeat",
      "v1:v1_line",
      "v1:score",
      "v1:market_price",
      "v1:usage",
      "v1:heartbeat",
    ]) {
      assert.ok(kinds.has(kind), `no captured frame of kind ${kind}`);
    }
  });

  test("the markets stream delivers each frame with its type", async () => {
    const entries = of("markets");
    const server = await replay(entries);
    try {
      const stream = server.client.stream.markets({}, { includeHeartbeats: true });
      const messages = await read(stream, entries.length);
      assert.deepEqual(
        messages.map((message) => message.type),
        entries.map((entry) => entry.kind),
      );
      assert.deepEqual(
        messages,
        entries.map((entry) => delivered(entry.frame)),
      );
      const price = messages.find((message) => message.type === "market_price");
      assert.equal(typeof price.data.event_id, "string");
      assert.equal(typeof price.data.price, "string");
      const usage = messages.find((message) => message.type === "usage");
      assert.equal(usage.data.remaining, 987500);
    } finally {
      await server.close();
    }
  });

  test("heartbeats stay hidden unless asked for", async () => {
    const entries = of("markets");
    const visible = entries.filter((entry) => entry.kind !== "heartbeat");
    const server = await replay(entries);
    try {
      const messages = await read(server.client.stream.markets(), visible.length);
      assert.deepEqual(
        messages.map((message) => message.type),
        visible.map((entry) => entry.kind),
      );
    } finally {
      await server.close();
    }
  });

  test("the multiplexed stream delivers each frame with its type and kind", async () => {
    const entries = of("multiplexed");
    const server = await replay(entries);
    try {
      const stream = server.client.stream.multiplexed({ includeHeartbeats: true });
      const messages = await read(stream, entries.length);
      assert.deepEqual(
        messages,
        entries.map((entry) => delivered(entry.frame)),
      );
      for (const [index, entry] of entries.entries()) {
        const message = messages[index];
        const [type, detail] = entry.kind.split(".");
        assert.equal(message.type, type, entry.name);
        if (type === "delta") {
          assert.equal(message.kind, detail, entry.name);
          assert.equal(typeof message.sub_sequence, "number", entry.name);
          assert.equal(typeof message.data.data.event_id, "string", entry.name);
        } else if (type === "snapshot") {
          assert.equal(message.snapshot_type, detail, entry.name);
          assert.equal(typeof message.id, "string", entry.name);
        } else if (type === "error" || type === "snapshot_error") {
          assert.equal(typeof message.code, "string", entry.name);
          assert.equal(typeof message.message, "string", entry.name);
        }
      }
      const transition = messages.find(
        (message) => message.kind === "score" && message.data.data.transition !== undefined,
      );
      assert.equal(typeof transition.data.data.transition.type, "string");
      const football = messages.find(
        (message) => message.kind === "play" && message.data.data.football !== undefined,
      );
      assert.equal(typeof football.data.data.description, "string");
      // The newest cursor seen is kept for a later resume.
      const cursors = entries
        .map((entry) => entry.frame.delta_last_id)
        .filter((cursor) => typeof cursor === "string" && cursor !== "");
      assert.equal(stream.lastDeltaId, cursors.at(-1));
    } finally {
      await server.close();
    }
  });

  test("the V1 stream tells line changes from the other messages", async () => {
    const entries = of("v1");
    const server = await replay(entries);
    try {
      const stream = server.client.stream.v1({}, { includeHeartbeats: true });
      const messages = await read(stream, entries.length);
      assert.deepEqual(
        messages,
        entries.map((entry) => delivered(entry.frame)),
      );
      for (const [index, entry] of entries.entries()) {
        const message = messages[index];
        assert.equal(isV1LineMessage(message), entry.kind === "v1_line", entry.name);
        if (entry.kind === "v1_line") {
          assert.equal(message.type, entry.frame.meta.type, entry.name);
          assert.equal(typeof message.data.line_id, "number", entry.name);
        } else {
          assert.equal(message.type, entry.kind, entry.name);
        }
      }
    } finally {
      await server.close();
    }
  });
});
