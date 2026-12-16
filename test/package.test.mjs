// What the package contains, from both builds.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import * as esm from "../dist/esm/index.js";
import { api } from "./helpers.mjs";

const require = createRequire(import.meta.url);
const cjs = require("therundown");

const API_ERRORS =
  "AuthenticationError BadRequestError NotFoundError PermissionDeniedError RateLimitError ServerError";
const ERRORS =
  "APIConnectionError APIError APITimeoutError InvalidArgumentError MissingAPIKeyError StreamActionError StreamBufferOverflowError StreamClosedError UnexpectedResponseError";
const RESOURCES =
  "Events Futures Markets Odds Players Promotions Public Reference Resources Sports Stats Teams V1 V1Events V1Lines V1Reference V1Sports";
const OTHERS =
  "MarketsStream MultiplexedStream ReconnectingStream Streams TheRundown TheRundownError V1Stream VERSION default isV1LineMessage";

test("it exports these names and no others", () => {
  const names = `${API_ERRORS} ${ERRORS} ${RESOURCES} ${OTHERS}`.split(" ").sort();
  assert.deepEqual(Object.keys(esm).sort(), names);
  assert.deepEqual(Object.keys(cjs).sort(), names);
});

test("its name resolves to the build that fits", async () => {
  assert.equal((await import("therundown")).default, esm.TheRundown);
  assert.equal(cjs, require("../dist/cjs/index.js"));
  assert.equal(cjs.default, cjs.TheRundown);
  const { version } = require("therundown/package.json");
  assert.deepEqual([esm.VERSION, cjs.VERSION], [version, version]);
  const { client } = api([[401, {}]]);
  await assert.rejects(client.sports.list(), esm.AuthenticationError);
  const fetch = async () => new Response("{}", { status: 401 });
  await assert.rejects(new cjs.TheRundown({ fetch }).sports.list(), cjs.AuthenticationError);
});

test("every error can be caught by its base class", () => {
  for (const name of API_ERRORS.split(" ")) {
    assert.ok(esm[name].prototype instanceof esm.APIError, name);
  }
  for (const name of ERRORS.split(" ")) {
    assert.ok(esm[name].prototype instanceof esm.TheRundownError, name);
  }
});
