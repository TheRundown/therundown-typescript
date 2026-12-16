// What each failure throws, what it says, and that it never shows the key.
import assert from "node:assert/strict";
import { test } from "node:test";
import { inspect } from "node:util";
import * as sdk from "../dist/esm/index.js";
import { KEY, api, failure } from "./helpers.mjs";

const REDIRECT = "The API answered with a redirect, which the client does not follow";
const PLAN = {
  feature: "futures",
  required_tier: "ultra",
  earliest_available_date: "2026-01-02",
  history_days_limit: 30,
  upgrade_url: "/pricing",
};
const PRICING = "https://therundown.io/pricing";
const NO_PLAN = {
  feature: null,
  requiredTier: null,
  earliestAvailableDate: null,
  historyDaysLimit: null,
};

test("what an API error says", async () => {
  for (const [status, body, kind, says] of [
    [
      400,
      { message: "one", error: "two", code: "three" },
      "BadRequestError",
      { message: "one", code: "three" },
    ],
    [401, { message: "", error: "two", code: 3 }, "AuthenticationError", { message: "two" }],
    // Without either, and in a body that is no object, the status speaks.
    [404, { message: 42 }, "NotFoundError", { message: "Not Found" }],
    [404, ["x"], "NotFoundError", { message: "Not Found" }],
    [400, "", "BadRequestError", { message: "Bad Request" }],
    [401, "", "AuthenticationError", { message: "Unauthorized" }],
    [403, "", "PermissionDeniedError", { ...NO_PLAN, message: "Forbidden" }],
    [405, "", "APIError", { message: "Method Not Allowed" }],
    [409, "", "APIError", { message: "Conflict" }],
    [413, "", "APIError", { message: "Content Too Large" }],
    [422, "", "APIError", { message: "Unprocessable Content" }],
    [499, "", "APIError", { message: "HTTP 499" }],
    [500, "<html>down</html>", "ServerError", { message: "Internal Server Error" }],
    [501, "", "ServerError", { message: "Not Implemented" }],
    [502, "", "ServerError", { message: "Bad Gateway" }],
    [503, "", "ServerError", { message: "Service Unavailable" }],
    [599, "", "ServerError", { message: "HTTP 599" }],
    [302, "", "APIError", { message: REDIRECT }],
    [399, "", "APIError", { message: REDIRECT }],
    // Some fields belong to one status.
    [
      403,
      PLAN,
      "PermissionDeniedError",
      {
        message: "Forbidden",
        feature: "futures",
        requiredTier: "ultra",
        earliestAvailableDate: "2026-01-02",
        historyDaysLimit: 30,
        upgradeUrl: PRICING,
      },
    ],
    [402, PLAN, "APIError", { message: "Payment Required", upgradeUrl: PRICING }],
    [
      429,
      "",
      "RateLimitError",
      {
        message: "Too Many Requests",
        limitType: "unknown",
        limit: null,
        used: null,
        retryAfter: 90,
      },
    ],
    [
      403,
      { feature: 5, history_days_limit: "30", upgrade_url: "https://a.io/plans" },
      "PermissionDeniedError",
      { ...NO_PLAN, message: "Forbidden", upgradeUrl: "https://a.io/plans" },
    ],
    [
      429,
      { error: "Daily limit reached", limit: 1000, used: 1001.5 },
      "RateLimitError",
      {
        message: "Daily limit reached",
        limitType: "daily",
        limit: 1000,
        used: 1001.5,
        retryAfter: 90,
      },
    ],
  ]) {
    // No client waits this long, so every error arrives after one request.
    const headers = { "X-Request-Id": "req-9", "Retry-After": "90", Location: "https://a.io/x" };
    const { client, calls } = api([[status, body, headers]], { baseUrl: "http://127.0.0.1:1" });
    const error = await failure(client.events.get("a/b", { oddsFormat: "decimal" }));
    assert.equal(error.constructor, sdk[kind]);
    assert.equal(calls.length, 1);
    const { response, headers: sent, body: kept, ...said } = { ...error, message: error.message };
    const path = "/api/v2/events/a%2Fb";
    const common = { name: kind, status, method: "GET", path, requestId: "req-9" };
    assert.deepEqual(said, { ...common, code: null, upgradeUrl: null, ...says });
    assert.deepEqual(kept, body === "" ? null : body);
    assert.deepEqual([response.status, sent], [status, response.headers]);
    assert.equal(sent.get("Location"), "https://a.io/x");
    const text = `${kind}: HTTP ${status} from GET ${path}: ${says.message} (request id req-9)`;
    assert.equal(String(error), text);
  }
  const error = await failure(api([[404, { message: "no such sport" }]]).client.sports.list());
  assert.equal(
    String(error),
    "NotFoundError: HTTP 404 from GET /api/v2/sports: no such sport",
    "without a request id",
  );
});

test("which limit a 429 reports", async () => {
  for (const [body, retryAfter, limitType] of [
    [{ error: "DAILY rate limit" }, "1", "daily"],
    [{ message: "daily limit" }, "", "daily"],
    [{ error: "x", period: "Daily" }, "", "daily"],
    [{ error: "Monthly rate limit" }, "1", "monthly"],
    [{ error: "weekly limit" }, "", "monthly"],
    [{ period: "monthly" }, "", "monthly"],
    [{ period: "weekly" }, "", "monthly"],
    [{ error: "Rate limit exceeded" }, "", "rate"],
    [{}, "5", "rate"],
    [{}, "6", "unknown"],
    [{ error: "slow down" }, "", "unknown"],
  ]) {
    const { client } = api([[429, body, { "Retry-After": retryAfter }]], { maxRetries: 0 });
    const error = await failure(client.sports.list());
    assert.equal(error.limitType, limitType, inspect([body, retryAfter]));
  }
});

test("an answer that cannot be read", async () => {
  for (const [body, message] of [
    ["<html>maintenance</html>", "The API answered with a body that is not JSON"],
    ['{"sports":', "The API answered with a body that is not JSON"],
    [" \n", "The API answered with an empty body"],
  ]) {
    const { client, calls } = api([[200, body, { "X-Tier": "pro" }]]);
    const error = await failure(client.sports.list());
    assert.equal(String(error), `UnexpectedResponseError: ${message}`);
    assert.deepEqual([error.status, error.body, error.response.tier], [200, body, "pro"]);
    assert.equal(calls.length, 1);
  }
  // A browser hides where a redirect leads, and its status.
  const hidden = () => ({ type: "opaqueredirect", status: 0, headers: new Headers() });
  const fetch = async () => Object.assign(hidden(), { text: async () => "" });
  await assert.rejects(new sdk.TheRundown({ fetch }).sports.list(), {
    name: "UnexpectedResponseError",
    message: REDIRECT,
  });
});

/** An answer that never comes. Like a real `fetch`, it fails when the request is aborted. */
const never = ({ url, init }) =>
  new Promise((resolve) => {
    init.signal.addEventListener("abort", () => resolve(new Error(`aborted ${url}`)));
  });

test("no answer", async () => {
  const refused = Object.assign(new Error("connect failed"), { code: "ECONNREFUSED" });
  for (const [answer, message] of [
    [never, "APITimeoutError: The request timed out after 1 ms"],
    [
      new TypeError("fetch failed", { cause: refused }),
      "APIConnectionError: Could not reach the API: fetch failed: connect failed (ECONNREFUSED)",
    ],
    [new Error(""), "APIConnectionError: Could not reach the API"],
  ]) {
    const { client } = api([answer], { maxRetries: 0 });
    const error = await failure(client.sports.list({ timeoutMs: 1 }));
    assert.equal(String(error), message);
    assert.equal(error.timeoutMs, answer === never ? 1 : undefined);
    if (answer === never) {
      assert.equal(error.cause.message, "aborted https://therundown.io/api/v2/sports");
    } else {
      assert.equal(error.cause, answer);
    }
  }
});

test("a call that is aborted rejects with the reason of the signal", async () => {
  const reason = new Error("stop");
  const ms = 60000;
  for (const [name, answer, options, requests] of [
    ["before it starts", [200, {}], {}, 0],
    ["while it waits for the answer", never, { maxRetries: 0, timeoutMs: 2000 }, 1],
    ["between two attempts", [500, {}], { retry: { initialDelayMs: ms, maxDelayMs: ms } }, 1],
  ]) {
    const { client, calls } = api([answer], options);
    const controller = new AbortController();
    const { signal } = controller;
    if (requests === 0) {
      controller.abort(reason);
    } else {
      setTimeout(() => controller.abort(reason), 20);
    }
    assert.equal(await failure(client.sports.list({ signal })), reason, name);
    assert.equal(calls.length, requests);
  }
});

test("a key in the URL is never shown", async () => {
  const quoted = ({ url }) =>
    new TypeError(`no answer from ${url} today`, { cause: new Error(`no address for ${KEY}`) });
  const shown = "https://therundown.io/api/v2/sports?key=[redacted]";
  for (const [answer, message] of [
    [quoted, `Could not reach the API: no answer from ${shown} today: no address for [redacted]`],
    [never, "The request timed out after 20 ms"],
    [({ url }) => [500, { message: `no ${url}`, echo: KEY }, { Location: url }], `no ${shown}`],
    [({ url }) => [502, `<html>${url} failed</html>`], "Bad Gateway"],
    [({ url }) => [200, `<html>${url}</html>`], "The API answered with a body that is not JSON"],
  ]) {
    const { client, calls } = api([answer], { auth: "query", maxRetries: 0, timeoutMs: 20 });
    const error = await failure(client.sports.list());
    assert.ok(calls[0].url.includes(KEY));
    assert.equal(error.message, message);
    const all = [error, String(error), ...(error.headers ?? [])];
    const everything = inspect(all, { depth: 8, showHidden: true });
    assert.ok(!everything.includes(KEY), everything);
    assert.ok(everything.includes(shown), everything);
  }
  // The headers of a good answer are cleaned too. A key in a header cannot come back in a URL.
  const echo = [200, {}, { "X-Echo": `?key=${KEY}`, "X-Other": "?key=abc" }];
  for (const [auth, headers] of [
    ["query", ["?key=[redacted]", "?key=[redacted]"]],
    ["header", [`?key=${KEY}`, "?key=abc"]],
  ]) {
    const { response } = await api([echo], { auth }).client.sports.list();
    assert.deepEqual([response.headers.get("X-Echo"), response.headers.get("X-Other")], headers);
  }
});
