import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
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
  TheRundownError,
  UnexpectedResponseError,
} from "../dist/esm/index.js";
import { KEY, clientWith, isolateKeyEnv, jsonResponse, textResponse } from "./helpers.mjs";

const restoreEnv = isolateKeyEnv();
after(restoreEnv);

// maxRetries 0 keeps these tests about the error itself.
const NO_RETRY = { maxRetries: 0 };

async function failure(
  response,
  options = {},
  call = (client) => client.events.list(4, "2026-12-06"),
) {
  const { client, calls } = clientWith(typeof response === "function" ? response : () => response, {
    ...NO_RETRY,
    ...options,
  });
  try {
    await call(client);
  } catch (error) {
    return { error, calls };
  }
  assert.fail("expected the call to reject");
}

describe("status to class mapping", () => {
  const cases = [
    [400, BadRequestError],
    [401, AuthenticationError],
    [403, PermissionDeniedError],
    [404, NotFoundError],
    [429, RateLimitError],
    [500, ServerError],
    [502, ServerError],
    [503, ServerError],
    [504, ServerError],
    [599, ServerError],
  ];
  for (const [status, cls] of cases) {
    it(`${status} is ${cls.name}`, async () => {
      const { error } = await failure(jsonResponse({ error: "x" }, status));
      assert.ok(error instanceof cls, `got ${error?.constructor?.name}`);
      assert.ok(error instanceof APIError);
      assert.ok(error instanceof TheRundownError);
      assert.ok(error instanceof Error);
      assert.equal(error.status, status);
      assert.equal(error.name, cls.name);
    });
  }

  for (const status of [402, 405, 409, 410, 413, 418, 422]) {
    it(`${status} is a plain APIError`, async () => {
      const { error } = await failure(jsonResponse({ error: "x" }, status));
      assert.equal(error.constructor, APIError);
      assert.equal(error.name, "APIError");
      assert.equal(error.status, status);
    });
  }

  it("the specific classes are distinct from each other", async () => {
    const { error } = await failure(jsonResponse({}, 404));
    assert.ok(!(error instanceof BadRequestError));
    assert.ok(!(error instanceof ServerError));
  });

  it("APITimeoutError is an APIConnectionError, not an APIError", () => {
    const error = new APITimeoutError(5);
    assert.ok(error instanceof APIConnectionError);
    assert.ok(error instanceof TheRundownError);
    assert.ok(!(error instanceof APIError));
    assert.equal(error.timeoutMs, 5);
  });
});

describe("error fields", () => {
  it("takes the message from body.message first", async () => {
    const { error } = await failure(
      jsonResponse({ message: "from message", error: "from error" }, 400),
    );
    assert.equal(error.message, "from message");
  });

  it("falls back to body.error", async () => {
    const { error } = await failure(jsonResponse({ error: "from error" }, 400));
    assert.equal(error.message, "from error");
  });

  it("falls back to the reason phrase", async () => {
    const reasons = {
      400: "Bad Request",
      401: "Unauthorized",
      403: "Forbidden",
      404: "Not Found",
      405: "Method Not Allowed",
      409: "Conflict",
      413: "Content Too Large",
      422: "Unprocessable Content",
      429: "Too Many Requests",
      500: "Internal Server Error",
      501: "Not Implemented",
      502: "Bad Gateway",
      503: "Service Unavailable",
    };
    for (const [status, phrase] of Object.entries(reasons)) {
      const { error } = await failure(jsonResponse({}, Number(status)));
      assert.equal(error.message, phrase, `status ${status}`);
    }
  });

  it("uses a generic message for a status with no known reason phrase", async () => {
    const { error } = await failure(jsonResponse({}, 418));
    assert.equal(error.message, "HTTP 418");
  });

  it("ignores empty or non-string message fields", async () => {
    const { error } = await failure(jsonResponse({ message: "", error: 5 }, 404));
    assert.equal(error.message, "Not Found");
  });

  it("reads code from the body", async () => {
    const { error } = await failure(jsonResponse({ message: "m", code: "bad_param" }, 400));
    assert.equal(error.code, "bad_param");
    const none = await failure(jsonResponse({ message: "m" }, 400));
    assert.equal(none.error.code, null);
  });

  it("reads requestId from X-Request-Id, else CF-Ray, else null", async () => {
    const both = await failure(
      jsonResponse({}, 500, { "X-Request-Id": "req-1", "CF-Ray": "ray-1" }),
    );
    assert.equal(both.error.requestId, "req-1");
    const ray = await failure(jsonResponse({}, 500, { "CF-Ray": "ray-2" }));
    assert.equal(ray.error.requestId, "ray-2");
    const none = await failure(jsonResponse({}, 500));
    assert.equal(none.error.requestId, null);
  });

  it("keeps a parsed JSON body", async () => {
    const body = { message: "m", extra: { a: [1, 2] } };
    const { error } = await failure(jsonResponse(body, 400));
    assert.deepEqual(error.body, body);
  });

  it("keeps the text of a non-JSON body", async () => {
    const { error } = await failure(textResponse("<html>Bad gateway</html>", 502));
    assert.equal(error.body, "<html>Bad gateway</html>");
    assert.equal(error.message, "Bad Gateway");
  });

  it("body is null when the body is empty", async () => {
    const { error } = await failure(textResponse("", 404));
    assert.equal(error.body, null);
    assert.equal(error.message, "Not Found");
  });

  it("exposes headers, method, path and the response info", async () => {
    const { error } = await failure(
      jsonResponse({}, 404, { "X-Custom": "yes", "X-Tier": "ultra" }),
    );
    assert.equal(error.headers.get("X-Custom"), "yes");
    assert.equal(error.method, "GET");
    assert.equal(error.response.status, 404);
    assert.equal(error.response.tier, "ultra");
  });

  it("path has no query string and no key, even with auth query", async () => {
    const { error, calls } = await failure(
      jsonResponse({ message: "nope" }, 404),
      { auth: "query" },
      (client) => client.events.list(4, "2026-12-06", { oddsFormat: "decimal" }),
    );
    assert.equal(error.path, "/api/v2/sports/4/events/2026-12-06");
    assert.ok(!error.path.includes("?"));
    assert.ok(!error.path.includes(KEY));
    assert.ok(calls[0].url.includes(KEY), "sanity: the key was in the URL");
    assert.ok(!error.toString().includes(KEY));
  });

  it("method is POST for a POST", async () => {
    const { error } = await failure(jsonResponse({}, 400), {}, (client) =>
      client.odds.parlayBook({ legs: [{ event_id: "e", market_id: 1 }] }),
    );
    assert.equal(error.method, "POST");
    assert.equal(error.path, "/api/v2/odds/parlay-book");
  });

  it("makes a relative upgrade_url absolute", async () => {
    const { error } = await failure(jsonResponse({ upgrade_url: "/pricing" }, 403));
    assert.equal(error.upgradeUrl, "https://therundown.io/pricing");
  });

  it("keeps an absolute upgrade_url and defaults to null", async () => {
    const abs = await failure(jsonResponse({ upgrade_url: "https://example.com/up" }, 403));
    assert.equal(abs.error.upgradeUrl, "https://example.com/up");
    const none = await failure(jsonResponse({}, 403));
    assert.equal(none.error.upgradeUrl, null);
  });

  it("an absolute upgrade url stays on therundown.io even with a custom baseUrl", async () => {
    const { error } = await failure(jsonResponse({ upgrade_url: "/pricing" }, 403), {
      baseUrl: "http://127.0.0.1:1",
    });
    assert.equal(error.upgradeUrl, "https://therundown.io/pricing");
  });
});

describe("PermissionDeniedError", () => {
  it("reads feature, required tier and history fields", async () => {
    const { error } = await failure(
      jsonResponse(
        {
          message: "History window exceeded",
          feature: "history",
          required_tier: "pro",
          earliest_available_date: "2026-11-01",
          history_days_limit: 30,
        },
        403,
      ),
    );
    assert.ok(error instanceof PermissionDeniedError);
    assert.equal(error.feature, "history");
    assert.equal(error.requiredTier, "pro");
    assert.equal(error.earliestAvailableDate, "2026-11-01");
    assert.equal(error.historyDaysLimit, 30);
  });

  it("fields are null when absent or mistyped", async () => {
    const { error } = await failure(jsonResponse({ history_days_limit: "30", feature: 3 }, 403));
    assert.equal(error.feature, null);
    assert.equal(error.requiredTier, null);
    assert.equal(error.earliestAvailableDate, null);
    assert.equal(error.historyDaysLimit, null);
  });

  it("fields are null for a non-JSON body", async () => {
    const { error } = await failure(textResponse("forbidden", 403));
    assert.equal(error.feature, null);
    assert.equal(error.historyDaysLimit, null);
  });
});

describe("RateLimitError", () => {
  const cases = [
    [{ error: "Rate limit exceeded" }, "rate"],
    [{ error: "Daily data point limit reached" }, "daily"],
    [{ error: "Monthly data point limit reached" }, "monthly"],
  ];
  for (const [body, type] of cases) {
    it(`${JSON.stringify(body)} is ${type}`, async () => {
      const { error } = await failure(jsonResponse(body, 429, { "Retry-After": "120" }));
      assert.ok(error instanceof RateLimitError);
      assert.equal(error.limitType, type);
    });
  }

  it("classifies by period when the message is silent", async () => {
    const daily = await failure(jsonResponse({ period: "daily" }, 429));
    assert.equal(daily.error.limitType, "daily");
    const weekly = await failure(jsonResponse({ period: "weekly" }, 429));
    assert.equal(weekly.error.limitType, "monthly");
  });

  it("is unknown with no hints and a long or missing Retry-After", async () => {
    const none = await failure(jsonResponse({}, 429));
    assert.equal(none.error.limitType, "unknown");
    const long = await failure(jsonResponse({}, 429, { "Retry-After": "3600" }));
    assert.equal(long.error.limitType, "unknown");
  });

  it("is rate with no hints and a short Retry-After", async () => {
    const { error } = await failure(jsonResponse({}, 429, { "Retry-After": "1" }));
    assert.equal(error.limitType, "rate");
  });

  it("reads retryAfter, limit and used", async () => {
    const { error } = await failure(
      jsonResponse({ error: "Daily data point limit reached", limit: 1000, used: 1000 }, 429, {
        "Retry-After": "3600",
      }),
    );
    assert.equal(error.retryAfter, 3600);
    assert.equal(error.limit, 1000);
    assert.equal(error.used, 1000);
  });

  it("limit, used and retryAfter are null when missing", async () => {
    const { error } = await failure(jsonResponse({ error: "Rate limit exceeded" }, 429));
    assert.equal(error.retryAfter, null);
    assert.equal(error.limit, null);
    assert.equal(error.used, null);
  });
});

describe("UnexpectedResponseError", () => {
  it("is thrown for a 200 with a non-JSON body", async () => {
    const { error } = await failure(textResponse("<html>hi</html>", 200));
    assert.ok(error instanceof UnexpectedResponseError);
    assert.ok(error instanceof TheRundownError);
    assert.ok(!(error instanceof APIError));
    assert.equal(error.status, 200);
    assert.equal(error.body, "<html>hi</html>");
    assert.equal(error.response.status, 200);
  });

  it("is thrown for a 200 with an empty body", async () => {
    const { error } = await failure(textResponse("", 200));
    assert.ok(error instanceof UnexpectedResponseError);
    assert.equal(error.body, "");
  });

  it("is thrown for a 200 with a whitespace-only body", async () => {
    const { error } = await failure(textResponse("  \n ", 200));
    assert.ok(error instanceof UnexpectedResponseError);
  });

  it("is not retried", async () => {
    const { calls } = await failure(textResponse("nope", 200), { maxRetries: 3 });
    assert.equal(calls.length, 1);
  });

  it("a redirect status becomes an APIError, not followed", async () => {
    const { error, calls } = await failure(
      textResponse("", 302, { Location: "https://elsewhere.example/" }),
    );
    assert.ok(error instanceof APIError);
    assert.equal(error.status, 302);
    assert.match(error.message, /redirect/);
    assert.equal(calls.length, 1);
  });
});

describe("timeouts and connection errors", () => {
  it("a fetch that never resolves until aborted gives APITimeoutError", async () => {
    const hang = (call) =>
      new Promise((_resolve, reject) => {
        call.init.signal.addEventListener("abort", () => {
          const error = new Error("This operation was aborted");
          error.name = "AbortError";
          reject(error);
        });
      });
    const { error, calls } = await failure(hang, { timeoutMs: 30, maxRetries: 0 });
    assert.ok(error instanceof APITimeoutError);
    assert.ok(error instanceof APIConnectionError);
    assert.equal(error.timeoutMs, 30);
    assert.match(error.message, /30 ms/);
    assert.equal(error.cause?.name, "AbortError");
    assert.equal(calls.length, 1);
  });

  it("a per call timeoutMs overrides the client's", async () => {
    const hang = (call) =>
      new Promise((_resolve, reject) => {
        call.init.signal.addEventListener("abort", () => reject(new Error("aborted")));
      });
    const { error } = await failure(hang, { timeoutMs: 60000 }, (client) =>
      client.sports.list({ timeoutMs: 20 }),
    );
    assert.ok(error instanceof APITimeoutError);
    assert.equal(error.timeoutMs, 20);
  });

  it("a fetch that throws gives APIConnectionError with cause", async () => {
    const boom = new TypeError("fetch failed");
    boom.cause = Object.assign(new Error("connect ECONNREFUSED 127.0.0.1:1"), {
      code: "ECONNREFUSED",
    });
    const { error } = await failure(() => {
      throw boom;
    });
    assert.ok(error instanceof APIConnectionError);
    assert.ok(!(error instanceof APITimeoutError));
    assert.equal(error.cause, boom);
    assert.match(error.message, /Could not reach the API/);
    assert.match(error.message, /fetch failed/);
    assert.match(error.message, /ECONNREFUSED/);
  });

  it("a rejected fetch promise is also an APIConnectionError", async () => {
    const { error } = await failure(async () => {
      throw new Error("socket hang up");
    });
    assert.ok(error instanceof APIConnectionError);
    assert.match(error.message, /socket hang up/);
  });

  it("an aborted signal rejects with the signal's reason and is not retried", async () => {
    const controller = new AbortController();
    const reason = new Error("user cancelled");
    let attempts = 0;
    const { client } = clientWith(
      (call) =>
        new Promise((_resolve, reject) => {
          attempts += 1;
          call.init.signal.addEventListener("abort", () => reject(call.init.signal.reason));
        }),
      { maxRetries: 3, retry: { initialDelayMs: 1, maxDelayMs: 5 } },
    );
    const pending = client.sports.list({ signal: controller.signal });
    setTimeout(() => controller.abort(reason), 10);
    await assert.rejects(pending, (error) => error === reason);
    assert.equal(attempts, 1);
  });

  it("an already aborted signal rejects with its reason before fetch is called", async () => {
    const controller = new AbortController();
    const reason = new Error("early");
    controller.abort(reason);
    const { client, calls } = clientWith(() => jsonResponse({}));
    await assert.rejects(
      client.sports.list({ signal: controller.signal }),
      (error) => error === reason,
    );
    assert.equal(calls.length, 0);
  });

  it("an abort with no explicit reason rejects with an AbortError", async () => {
    const controller = new AbortController();
    controller.abort();
    const { client } = clientWith(() => jsonResponse({}));
    await assert.rejects(
      client.sports.list({ signal: controller.signal }),
      (error) => error.name === "AbortError",
    );
  });
});

describe("redaction with auth query", () => {
  const secret = "very-secret-key-424242";

  function leakyFetch(call) {
    const error = new TypeError(`fetch failed for ${call.url}`);
    error.cause = new Error(`getaddrinfo ENOTFOUND while requesting ${call.url}`);
    throw error;
  }

  it("removes the key from error.message and error.cause.message", async () => {
    const { error } = await failure(leakyFetch, { auth: "query", apiKey: secret });
    assert.ok(error instanceof APIConnectionError);
    assert.ok(!error.message.includes(secret), error.message);
    assert.ok(error.message.includes("key=[redacted]") || error.message.includes("[redacted]"));
    assert.ok(error.cause, "cause is kept");
    assert.ok(!error.cause.message.includes(secret), error.cause.message);
    assert.ok(!String(error.stack).includes(secret));
    assert.ok(!error.toString().includes(secret));
  });

  it("removes a bare key that is not in key= form", async () => {
    const { error } = await failure(
      () => {
        throw new Error(`proxy rejected credential ${secret}`);
      },
      { auth: "query", apiKey: secret },
    );
    assert.ok(!error.message.includes(secret));
    assert.ok(!error.cause.message.includes(secret));
  });

  it("removes the key from a timeout's cause", async () => {
    const hang = (call) =>
      new Promise((_resolve, reject) => {
        call.init.signal.addEventListener("abort", () => reject(new Error(`aborted ${call.url}`)));
      });
    const { error } = await failure(hang, { auth: "query", apiKey: secret, timeoutMs: 20 });
    assert.ok(error instanceof APITimeoutError);
    assert.ok(!error.cause.message.includes(secret));
  });

  it("removes the key from an API error message that echoes the URL", async () => {
    const { error } = await failure(
      (call) => jsonResponse({ message: `bad request for ${call.url}` }, 400),
      { auth: "query", apiKey: secret },
    );
    assert.ok(error instanceof BadRequestError);
    assert.ok(!error.message.includes(secret));
    assert.ok(!error.toString().includes(secret));
  });

  it("removes the key from error.body and from response headers that echo it", async () => {
    const { error } = await failure(
      (call) =>
        jsonResponse({ message: "nope", url: call.url, detail: `key ${secret}` }, 404, {
          Location: call.url,
          "X-Echo": `seen ${secret}`,
          "X-Other": "unchanged",
        }),
      { auth: "query", apiKey: secret },
    );
    assert.ok(error instanceof NotFoundError);
    assert.equal(error.message, "nope");
    const body = JSON.stringify(error.body);
    assert.ok(!body.includes(secret), body);
    assert.ok(body.includes("[redacted]"));
    assert.ok(!error.headers.get("location").includes(secret));
    assert.ok(error.headers.get("location").includes("key=[redacted]"));
    assert.equal(error.headers.get("x-echo"), "seen [redacted]");
    assert.equal(error.headers.get("x-other"), "unchanged");
    assert.ok(!JSON.stringify([...error.response.headers]).includes(secret));
  });

  it("removes the key from response headers of a successful call", async () => {
    const { client } = clientWith(
      (call) => jsonResponse({ sports: [] }, 200, { "X-Echo": call.url, "X-Tier": "ultra" }),
      { ...NO_RETRY, auth: "query", apiKey: secret },
    );
    const { response } = await client.sports.dates(4);
    assert.ok(!response.headers.get("x-echo").includes(secret));
    assert.equal(response.tier, "ultra");
  });

  it("removes the key from the body of a response that is not JSON", async () => {
    const { error } = await failure(
      (call) => textResponse(`<html>proxy page for ${call.url}</html>`, 200),
      { auth: "query", apiKey: secret },
    );
    assert.ok(error instanceof UnexpectedResponseError);
    assert.ok(!error.body.includes(secret), error.body);
    assert.ok(error.body.includes("key=[redacted]"));
    assert.ok(!error.message.includes(secret));
  });

  it("removes the key from a text error body", async () => {
    const { error } = await failure(
      (call) => textResponse(`Bad gateway while fetching ${call.url}`, 502),
      { auth: "query", apiKey: secret },
    );
    assert.ok(error instanceof ServerError);
    assert.ok(!String(error.body).includes(secret));
    assert.ok(!error.message.includes(secret));
    assert.ok(!error.toString().includes(secret));
  });

  it("with header auth the response headers are passed through as they are", async () => {
    const { error } = await failure(
      jsonResponse({ message: "nope" }, 404, { "X-Echo": "key=abc", "X-Request-Id": "r-1" }),
      { apiKey: secret },
    );
    assert.equal(error.headers.get("x-echo"), "key=abc");
    assert.equal(error.requestId, "r-1");
  });

  it("removes the key from an API error message with header auth too", async () => {
    const { error } = await failure(jsonResponse({ message: `key ${secret} is invalid` }, 401), {
      apiKey: secret,
    });
    assert.ok(error instanceof AuthenticationError);
    assert.ok(!error.message.includes(secret));
  });
});

describe("toString", () => {
  it("formats as Name: HTTP status from METHOD path: message (request id id)", async () => {
    const { error } = await failure(
      jsonResponse({ message: "Not here" }, 404, { "X-Request-Id": "abc-123" }),
    );
    assert.equal(
      error.toString(),
      "NotFoundError: HTTP 404 from GET /api/v2/sports/4/events/2026-12-06: Not here (request id abc-123)",
    );
  });

  it("omits the request id when there is none", async () => {
    const { error } = await failure(jsonResponse({ message: "Boom" }, 500));
    assert.equal(
      error.toString(),
      "ServerError: HTTP 500 from GET /api/v2/sports/4/events/2026-12-06: Boom",
    );
  });

  it("is the plain Name: message form for non-API errors", () => {
    assert.equal(
      new APITimeoutError(5).toString(),
      "APITimeoutError: The request timed out after 5 ms",
    );
  });
});
