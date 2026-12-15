import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { after, describe, it } from "node:test";
import * as esm from "../dist/esm/index.js";
import { KEY, isolateKeyEnv, jsonResponse, recorder } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const require = createRequire(import.meta.url);
const cjs = require("therundown");

const API_ERRORS = [
  "AuthenticationError",
  "BadRequestError",
  "NotFoundError",
  "PermissionDeniedError",
  "RateLimitError",
  "ServerError",
];
const OTHER_ERRORS = [
  "APIConnectionError",
  "APIError",
  "APITimeoutError",
  "InvalidArgumentError",
  "MissingAPIKeyError",
  "StreamActionError",
  "StreamBufferOverflowError",
  "StreamClosedError",
  "UnexpectedResponseError",
];
const RESOURCES = [
  "Events",
  "Futures",
  "Markets",
  "Odds",
  "Players",
  "Promotions",
  "Public",
  "Reference",
  "Resources",
  "Sports",
  "Stats",
  "Teams",
  "V1",
  "V1Events",
  "V1Lines",
  "V1Reference",
  "V1Sports",
];
const STREAMS = [
  "MarketsStream",
  "MultiplexedStream",
  "ReconnectingStream",
  "Streams",
  "V1Stream",
  "isV1LineMessage",
];

describe("the package", () => {
  it("exports these names and no others, from both builds", () => {
    const names = [
      ...["TheRundown", "TheRundownError", "VERSION", "default"],
      ...API_ERRORS,
      ...OTHER_ERRORS,
      ...RESOURCES,
      ...STREAMS,
    ].sort();
    assert.deepEqual(Object.keys(esm).sort(), names);
    assert.deepEqual(Object.keys(cjs).sort(), names);
  });

  it("resolves by name to the build that fits", async () => {
    assert.equal((await import("therundown")).default, esm.TheRundown);
    assert.equal(cjs, require("../dist/cjs/index.js"));
    assert.equal(cjs.default, cjs.TheRundown);
    const { version } = require("therundown/package.json");
    assert.equal(esm.VERSION, version);
    assert.equal(cjs.VERSION, version);
  });

  it("every error can be caught by its base class", () => {
    for (const name of API_ERRORS) {
      assert.ok(esm[name].prototype instanceof esm.APIError, name);
    }
    for (const name of OTHER_ERRORS) {
      assert.ok(esm[name].prototype instanceof esm.TheRundownError, name);
    }
  });

  it("works from CommonJS", async () => {
    const { fetch, calls } = recorder((_call, index) =>
      index === 0 ? jsonResponse({ sports: [] }) : jsonResponse({ message: "bad key" }, 401),
    );
    const client = new cjs.TheRundown({ apiKey: KEY, fetch });
    assert.deepEqual((await client.sports.list()).data, { sports: [] });
    assert.equal(calls[0].parsed.pathname, "/api/v2/sports");
    assert.equal(calls[0].headers.get("X-TheRundown-Key"), KEY);
    await assert.rejects(client.sports.list(), cjs.AuthenticationError);
  });
});
