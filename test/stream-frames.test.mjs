// What the streams make of a frame. stream-frames.json holds frames of every kind, captured from
// the live API.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { V1Stream, isV1LineMessage } from "../dist/esm/index.js";
import { serve, test } from "./stream-helpers.mjs";

const { frames } = JSON.parse(
  readFileSync(new URL("./stream-frames.json", import.meta.url), "utf8"),
);
const KINDS =
  "delta.game_stats delta.market_price delta.play delta.score error heartbeat market_price resume_complete resync_ack score snapshot.events snapshot.futures snapshot.plays snapshot_complete snapshot_error subscribed unsubscribed usage v1_line";

test("every kind of frame was captured", () => {
  assert.equal([...new Set(frames.map(({ kind }) => kind))].sort().join(" "), KINDS);
});

for (const name of ["markets", "multiplexed", "v1"]) {
  test(`${name}: each frame is delivered as it is, with its type`, async (t) => {
    const { stream, conn } = await (await serve(t)).open(name, { includeHeartbeats: true });
    const captured = frames.filter((entry) => entry.stream === name);
    // Frames that nobody knows yet.
    const unknown = [
      { type: "brand_new", meta: { type: "other" } },
      { meta: { type: "other" }, data: {} },
      { type: "delta", id: "a", data: "oops" },
      { type: "delta", data: { meta: "oops" } },
    ].map((frame) => ({ name: JSON.stringify(frame), frame }));
    const entries = [...captured, ...unknown];
    conn.send(...entries.map(({ frame }) => frame));
    for (const { name, kind, frame } of entries) {
      const { value } = await stream.next();
      // The SDK adds the type where the frame has it in `meta`, and the kind of a delta.
      const want = { type: frame.type ?? frame.meta.type, ...frame };
      if (kind?.startsWith("delta.")) {
        want.kind = frame.data.meta.type;
      }
      assert.deepEqual(value, want, name);
      if (stream instanceof V1Stream) {
        // On this stream, a type that nobody knows is a line change.
        assert.equal(isV1LineMessage(value), kind === "v1_line" || kind === undefined, name);
      }
    }
  });
}
