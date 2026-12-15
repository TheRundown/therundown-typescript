import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { inspect } from "node:util";
import {
  APIConnectionError,
  APIError,
  APITimeoutError,
  AuthenticationError,
  BadRequestError,
  NotFoundError,
  PermissionDeniedError,
  RateLimitError,
  ServerError,
  UnexpectedResponseError,
} from "../dist/esm/index.js";
import { clientWith, isolateKeyEnv, jsonResponse, textResponse } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

/** The error of a call that gets `response`, or what `response(call)` returns. No retries. */
async function failure(
  response,
  options = {},
  call = (client) => client.events.list(4, "2026-12-06"),
) {
  const { client, calls } = clientWith(response, { maxRetries: 0, ...options });
  try {
    await call(client);
  } catch (error) {
    return { error, calls };
  }
  assert.fail("expected the call to reject");
}

/** A fetch that never answers and rejects when the request is aborted. */
const hang = (call) =>
  new Promise((_resolve, reject) => {
    call.init.signal.addEventListener("abort", () => reject(new Error(`aborted ${call.url}`)));
  });

describe("API errors", () => {
  it("the status picks the class and the default message", async () => {
    for (const [status, cls, message] of [
      [400, BadRequestError, "Bad Request"],
      [401, AuthenticationError, "Unauthorized"],
      [403, PermissionDeniedError, "Forbidden"],
      [404, NotFoundError, "Not Found"],
      [405, APIError, "Method Not Allowed"],
      [409, APIError, "Conflict"],
      [413, APIError, "Content Too Large"],
      [422, APIError, "Unprocessable Content"],
      [429, RateLimitError, "Too Many Requests"],
      [499, APIError, "HTTP 499"],
      [500, ServerError, "Internal Server Error"],
      [501, ServerError, "Not Implemented"],
      [502, ServerError, "Bad Gateway"],
      [503, ServerError, "Service Unavailable"],
      [599, ServerError, "HTTP 599"],
    ]) {
      const { error } = await failure(jsonResponse({}, status));
      assert.equal(error.constructor, cls, `status ${status}`);
      assert.equal(error.name, cls.name);
      assert.equal(error.status, status);
      assert.equal(error.message, message);
    }
  });

  it("the body gives the message when it can, and is kept", async () => {
    for (const [body, message] of [
      [{ message: "from message", error: "from error", extra: { a: [1, 2] } }, "from message"],
      [{ error: "from error" }, "from error"],
      [{ message: "", error: 5 }, "Not Found"],
      ["<html>gone</html>", "Not Found"],
      [null, "Not Found"],
    ]) {
      const { error } = await failure(
        body === null || typeof body === "string"
          ? textResponse(body ?? "", 404)
          : jsonResponse(body, 404),
      );
      assert.equal(error.message, message);
      assert.deepEqual(error.body, body);
    }
  });

  it("names the request, without its query, and the answer", async () => {
    const full = await failure(
      jsonResponse({ message: "Not here", code: "bad_param" }, 404, {
        "X-Request-Id": "req-1",
        "CF-Ray": "ray-1",
        "X-Tier": "ultra",
      }),
      { auth: "query" },
      (client) => client.events.list(4, "2026-12-06", { oddsFormat: "decimal" }),
    );
    assert.equal(
      String(full.error),
      "NotFoundError: HTTP 404 from GET /api/v2/sports/4/events/2026-12-06: Not here (request id req-1)",
    );
    assert.equal(full.error.code, "bad_param");
    assert.equal(full.error.headers.get("X-Tier"), "ultra");
    assert.equal(full.error.response.tier, "ultra");

    const bare = await failure(jsonResponse({ message: "Boom" }, 500), {}, (client) =>
      client.odds.parlayBook({ legs: [{ event_id: "e", market_id: 1 }] }),
    );
    assert.equal(
      String(bare.error),
      "ServerError: HTTP 500 from POST /api/v2/odds/parlay-book: Boom",
    );
    assert.equal(bare.error.code, null);

    const ray = await failure(jsonResponse({}, 500, { "CF-Ray": "ray-2" }));
    assert.equal(ray.error.requestId, "ray-2");
  });

  it("a relative upgrade_url is on therundown.io, whatever the baseUrl", async () => {
    for (const [url, expected] of [
      ["/pricing", "https://therundown.io/pricing"],
      ["https://example.com/up", "https://example.com/up"],
      [undefined, null],
    ]) {
      const { error } = await failure(jsonResponse({ upgrade_url: url }, 403), {
        baseUrl: "http://127.0.0.1:1",
      });
      assert.equal(error.upgradeUrl, expected);
    }
  });

  it("PermissionDeniedError reads what the plan lacks", async () => {
    const { error } = await failure(
      jsonResponse(
        {
          feature: "history",
          required_tier: "pro",
          earliest_available_date: "2026-11-01",
          history_days_limit: 30,
        },
        403,
      ),
    );
    assert.equal(error.feature, "history");
    assert.equal(error.requiredTier, "pro");
    assert.equal(error.earliestAvailableDate, "2026-11-01");
    assert.equal(error.historyDaysLimit, 30);
    const other = await failure(jsonResponse({ history_days_limit: "30", feature: 3 }, 403));
    assert.equal(other.error.feature, null);
    assert.equal(other.error.requiredTier, null);
    assert.equal(other.error.historyDaysLimit, null);
  });

  it("RateLimitError says which limit was reached", async () => {
    for (const [body, retryAfter, limitType] of [
      [{ error: "Rate limit exceeded" }, 120, "rate"],
      [{ error: "Daily data point limit reached" }, 1, "daily"],
      [{ message: "Monthly data point limit reached" }, 1, "monthly"],
      [{ period: "daily" }, 1, "daily"],
      [{ period: "weekly" }, 1, "monthly"],
      [{}, 5, "rate"],
      [{}, 6, "unknown"],
      [{}, null, "unknown"],
    ]) {
      const headers = retryAfter === null ? {} : { "Retry-After": String(retryAfter) };
      const { error } = await failure(jsonResponse(body, 429, headers));
      assert.equal(error.limitType, limitType, inspect([body, retryAfter]));
      assert.equal(error.retryAfter, retryAfter);
      assert.equal(error.limit, null);
    }
    const { error } = await failure(jsonResponse({ limit: 1000, used: 1001 }, 429));
    assert.equal(error.limit, 1000);
    assert.equal(error.used, 1001);
  });

  it("a redirect is an APIError and is not followed", async () => {
    const { error, calls } = await failure(
      textResponse("", 302, { Location: "https://elsewhere.example/" }),
    );
    assert.equal(error.constructor, APIError);
    assert.equal(error.status, 302);
    assert.match(error.message, /redirect/);
    assert.equal(calls.length, 1);
  });
});

describe("other failures", () => {
  it("a 200 that is not JSON is an UnexpectedResponseError and is not retried", async () => {
    for (const [body, message] of [
      ["<html>hi</html>", /not JSON/],
      ["  \n ", /empty body/],
    ]) {
      const { error, calls } = await failure(() => textResponse(body), { maxRetries: 3 });
      assert.equal(error.constructor, UnexpectedResponseError);
      assert.match(error.message, message);
      assert.equal(error.status, 200);
      assert.equal(error.body, body);
      assert.equal(error.response.status, 200);
      assert.equal(calls.length, 1);
    }
  });

  it("no answer within a per call timeoutMs is an APITimeoutError", async () => {
    const { error } = await failure(hang, { timeoutMs: 60000 }, (client) =>
      client.sports.list({ timeoutMs: 20 }),
    );
    assert.equal(String(error), "APITimeoutError: The request timed out after 20 ms");
    assert.ok(error instanceof APIConnectionError);
    assert.equal(error.timeoutMs, 20);
    assert.match(error.cause.message, /^aborted/);
  });

  it("a fetch that fails is an APIConnectionError with the whole cause", async () => {
    const boom = new TypeError("fetch failed");
    boom.cause = Object.assign(new Error("connect failed"), { code: "ECONNREFUSED" });
    const { error } = await failure(() => {
      throw boom;
    });
    assert.equal(error.constructor, APIConnectionError);
    assert.equal(error.cause, boom);
    assert.equal(
      error.message,
      "Could not reach the API: fetch failed: connect failed (ECONNREFUSED)",
    );
  });

  it("an aborted signal rejects with its own reason and stops the call", async () => {
    const reason = new Error("user cancelled");
    for (const [early, requests] of [
      [true, 0],
      [false, 1],
    ]) {
      const controller = new AbortController();
      if (early) {
        controller.abort(reason);
      } else {
        setTimeout(() => controller.abort(reason), 10);
      }
      const { error, calls } = await failure(hang, {}, (client) =>
        client.sports.list({ signal: controller.signal }),
      );
      assert.equal(error, reason);
      assert.equal(calls.length, requests);
    }
  });
});

describe("the key stays out of errors", () => {
  const secret = "very-secret-key-424242";
  const inUrl = { auth: "query", apiKey: secret };
  /** All that a logger could print: message, stack, cause, body, headers. */
  const printed = (error) =>
    [
      String(error),
      inspect(error, { depth: 6, showHidden: true }),
      inspect([...(error.headers ?? [])]),
    ].join("\n");

  for (const [name, response, cls, options] of [
    [
      "a connection error that quotes the URL",
      (call) => {
        throw new TypeError(`fetch failed for ${call.url}`, {
          cause: new Error(`no address for ${call.url}, credential ${secret}`),
        });
      },
      APIConnectionError,
    ],
    ["a timeout", hang, APITimeoutError, { timeoutMs: 20 }],
    [
      "an API error that echoes the URL",
      (call) =>
        jsonResponse({ message: `bad request for ${call.url}`, detail: `key ${secret}` }, 404, {
          Location: call.url,
        }),
      NotFoundError,
    ],
    [
      "a page that is not JSON",
      (call) => textResponse(`<html>proxy page for ${call.url}</html>`),
      UnexpectedResponseError,
    ],
  ]) {
    it(name, async () => {
      const { error, calls } = await failure(response, { ...inUrl, ...options });
      assert.equal(error.constructor, cls);
      assert.ok(calls[0].url.includes(secret), "the key was in the URL");
      assert.ok(!printed(error).includes(secret), printed(error));
      assert.ok(printed(error).includes("key=[redacted]"), printed(error));
    });
  }

  it("response headers are cleaned too, and otherwise left alone", async () => {
    const { client } = clientWith(
      () => jsonResponse({}, 200, { "X-Echo": `seen ${secret}`, "X-Other": "same" }),
      inUrl,
    );
    const { response } = await client.sports.list();
    assert.equal(response.headers.get("X-Echo"), "seen [redacted]");
    assert.equal(response.headers.get("X-Other"), "same");
  });

  it("with header auth the body is cleaned and the headers are passed through", async () => {
    const { error } = await failure(
      jsonResponse({ message: `key ${secret} is invalid` }, 401, { "X-Echo": "?key=abc" }),
      { apiKey: secret },
    );
    assert.equal(error.message, "key [redacted] is invalid");
    assert.equal(error.headers.get("X-Echo"), "?key=abc");
  });
});
