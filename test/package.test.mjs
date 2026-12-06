import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { after, describe, it } from "node:test";
import * as esm from "../dist/esm/index.js";
import DefaultExport, { TheRundown, VERSION } from "../dist/esm/index.js";
import { KEY, isolateKeyEnv, jsonResponse } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

const cjs = require("../dist/cjs/index.js");

const ERROR_CLASSES = [
  "TheRundownError",
  "InvalidArgumentError",
  "MissingAPIKeyError",
  "APIConnectionError",
  "APITimeoutError",
  "UnexpectedResponseError",
  "APIError",
  "BadRequestError",
  "AuthenticationError",
  "PermissionDeniedError",
  "NotFoundError",
  "RateLimitError",
  "ServerError",
  "StreamClosedError",
  "StreamBufferOverflowError",
  "StreamActionError",
];

describe("package metadata", () => {
  it("VERSION equals the version in package.json", () => {
    assert.equal(typeof VERSION, "string");
    assert.equal(VERSION, pkg.version);
    assert.match(VERSION, /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/);
  });

  it("the User-Agent carries the version", async () => {
    let agent;
    const client = new TheRundown({
      apiKey: KEY,
      fetch: async (_url, init) => {
        agent = new Headers(init.headers).get("User-Agent");
        return jsonResponse({});
      },
    });
    await client.sports.list();
    assert.equal(agent, `therundown-typescript/${pkg.version}`);
  });

  it("package.json points at both builds", () => {
    assert.equal(pkg.main, "./dist/cjs/index.js");
    assert.equal(pkg.module, "./dist/esm/index.js");
    assert.equal(pkg.exports["."].import.default, "./dist/esm/index.js");
    assert.equal(pkg.exports["."].require.default, "./dist/cjs/index.js");
  });
});

describe("ESM build", () => {
  it("the default export is the TheRundown class", () => {
    assert.equal(DefaultExport, TheRundown);
    assert.equal(esm.default, esm.TheRundown);
    assert.equal(typeof TheRundown, "function");
  });

  it("exports every error class, all deriving from TheRundownError", () => {
    for (const name of ERROR_CLASSES) {
      assert.equal(typeof esm[name], "function", name);
      assert.ok(esm[name].prototype instanceof Error || esm[name] === Error, name);
      assert.ok(
        esm[name] === esm.TheRundownError || esm[name].prototype instanceof esm.TheRundownError,
        `${name} derives from TheRundownError`,
      );
    }
  });

  it("API error classes derive from APIError", () => {
    for (const name of [
      "BadRequestError",
      "AuthenticationError",
      "PermissionDeniedError",
      "NotFoundError",
      "RateLimitError",
      "ServerError",
    ]) {
      assert.ok(esm[name].prototype instanceof esm.APIError, name);
    }
    assert.ok(esm.APITimeoutError.prototype instanceof esm.APIConnectionError);
  });

  it("exports the stream helpers and resource classes", () => {
    for (const name of [
      "Streams",
      "MarketsStream",
      "MultiplexedStream",
      "V1Stream",
      "ReconnectingStream",
      "isV1LineMessage",
      "Events",
      "Futures",
      "Markets",
      "Odds",
      "Players",
      "Promotions",
      "Public",
      "Reference",
      "Sports",
      "Stats",
      "Teams",
      "V1",
      "V1Events",
      "V1Lines",
      "V1Reference",
      "V1Sports",
    ]) {
      assert.equal(typeof esm[name], "function", name);
    }
  });

  it("a client exposes the resources and the stream namespace", () => {
    const client = new TheRundown({ apiKey: KEY });
    assert.ok(client instanceof esm.Resources);
    assert.ok(client.stream instanceof esm.Streams);
    assert.ok(client.events instanceof esm.Events);
    assert.ok(client.futures instanceof esm.Futures);
    assert.ok(client.v1.sports instanceof esm.V1Sports);
  });

  it("only exports values that are defined", () => {
    for (const [name, value] of Object.entries(esm)) {
      assert.notEqual(value, undefined, name);
    }
  });

  it("resolves by package name through the exports map", async () => {
    const byName = await import("therundown");
    assert.equal(byName.VERSION, VERSION);
    assert.equal(byName.TheRundown, TheRundown);
    assert.deepEqual(Object.keys(byName).sort(), Object.keys(esm).sort());
  });
});

describe("CommonJS build", () => {
  it("loads with require()", () => {
    assert.equal(typeof cjs.TheRundown, "function");
  });

  it("exports the same names as the ESM build", () => {
    assert.deepEqual(Object.keys(cjs).sort(), Object.keys(esm).sort());
  });

  it("exports the same VERSION", () => {
    assert.equal(cjs.VERSION, VERSION);
  });

  it("require by package name resolves to the CommonJS build", () => {
    const byName = require("therundown");
    assert.equal(byName.VERSION, VERSION);
    assert.equal(typeof byName.TheRundown, "function");
    assert.ok(byName.TheRundown !== TheRundown, "a separate module instance");
  });

  it("makes a working call through a fake fetch", async () => {
    const client = new cjs.TheRundown({
      apiKey: KEY,
      fetch: async () => jsonResponse({ sports: [] }),
    });
    const result = await client.sports.list();
    assert.deepEqual(result.data, { sports: [] });
  });
});

describe("package files", () => {
  it("each build directory is marked with its module type", () => {
    const type = (dir) =>
      JSON.parse(readFileSync(new URL(`../dist/${dir}/package.json`, import.meta.url), "utf8"))
        .type;
    assert.equal(type("esm"), "module");
    assert.equal(type("cjs"), "commonjs");
  });

  it("the package.json export is available", () => {
    assert.equal(require("therundown/package.json").version, pkg.version);
  });
});
