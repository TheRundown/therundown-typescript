import type { JsonValue, ResponseInfo } from "./types.js";

const SITE = "https://therundown.io";

/** The base class of every error this package throws. */
export class TheRundownError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = new.target.name;
  }
}

/** An argument failed validation. Thrown before any request is sent. */
export class InvalidArgumentError extends TheRundownError {}

/** A call that needs an API key was made on a client that has none. Nothing was sent. */
export class MissingAPIKeyError extends TheRundownError {
  constructor() {
    super(
      "This call needs an API key. Pass apiKey to new TheRundown() or set THERUNDOWN_API_KEY. See https://docs.therundown.io/authentication",
    );
  }
}

/** No response arrived: DNS, TLS, a refused or dropped connection. `cause` holds the original error. */
export class APIConnectionError extends TheRundownError {}

/** The attempt did not finish within the timeout. */
export class APITimeoutError extends APIConnectionError {
  /** The timeout that applied, in milliseconds. */
  readonly timeoutMs: number;

  constructor(timeoutMs: number, options?: { cause?: unknown }) {
    super(`The request timed out after ${timeoutMs} ms`, options);
    this.timeoutMs = timeoutMs;
  }
}

/** A 2xx response whose body is not the JSON the call expects. */
export class UnexpectedResponseError extends TheRundownError {
  readonly status: number;
  /** The response body as text. */
  readonly body: string;
  readonly response: ResponseInfo;

  constructor(message: string, body: string, response: ResponseInfo) {
    super(message);
    this.status = response.status;
    this.body = body;
    this.response = response;
  }
}

/** What an {@link APIError} is built from. */
export interface APIErrorInit {
  readonly message: string;
  readonly body: JsonValue;
  readonly response: ResponseInfo;
  readonly method: string;
  readonly path: string;
}

/**
 * The API answered with an error status. Catch a subclass for one status, or this class for
 * any of them.
 */
export class APIError extends TheRundownError {
  /** The HTTP status code. */
  readonly status: number;
  /** The API's machine-readable error code, when the body has one. */
  readonly code: string | null;
  /** An id for the failed request, from `X-Request-Id` or else `CF-Ray`. Quote it to support. */
  readonly requestId: string | null;
  /** The response body: parsed JSON when it parses, else the text, else null. */
  readonly body: JsonValue;
  /** Every response header. */
  readonly headers: Headers;
  /** Status, headers and the usage figures of the error response. */
  readonly response: ResponseInfo;
  /** The request method. */
  readonly method: string;
  /** The request path, without host or query string, so it never holds a key. */
  readonly path: string;
  /** Where to upgrade the plan, when the API suggests it. */
  readonly upgradeUrl: string | null;

  constructor(init: APIErrorInit) {
    super(init.message);
    this.status = init.response.status;
    this.body = init.body;
    this.headers = init.response.headers;
    this.response = init.response;
    this.requestId = init.response.requestId;
    this.method = init.method;
    this.path = init.path;
    this.code = stringField(init.body, "code");
    const upgrade = stringField(init.body, "upgrade_url");
    this.upgradeUrl = upgrade === null ? null : upgrade.startsWith("/") ? SITE + upgrade : upgrade;
  }

  /** `HTTP 403 from GET /api/v2/...: message (request id ...)`. */
  override toString(): string {
    const id = this.requestId === null ? "" : ` (request id ${this.requestId})`;
    return `${this.name}: HTTP ${this.status} from ${this.method} ${this.path}: ${this.message}${id}`;
  }
}

/** HTTP 400: a parameter is invalid, or a V2 event id matches no event. */
export class BadRequestError extends APIError {}

/** HTTP 401: the API key is missing or not valid. */
export class AuthenticationError extends APIError {}

/**
 * HTTP 403: the key is valid but the plan, the history window or an account limit does not
 * cover the request.
 */
export class PermissionDeniedError extends APIError {
  /** The capability the key lacks, when the API names it. */
  readonly feature: string | null;
  /** The lowest plan that includes the request, when the API names it. */
  readonly requiredTier: string | null;
  /** The earliest date the plan can read, for a history-window error. */
  readonly earliestAvailableDate: string | null;
  /** The plan's history window in days, for a history-window error. */
  readonly historyDaysLimit: number | null;

  constructor(init: APIErrorInit) {
    super(init);
    this.feature = stringField(init.body, "feature");
    this.requiredTier = stringField(init.body, "required_tier");
    this.earliestAvailableDate = stringField(init.body, "earliest_available_date");
    this.historyDaysLimit = numberField(init.body, "history_days_limit");
  }
}

/** HTTP 404: no such resource, or a misspelled path. */
export class NotFoundError extends APIError {}

/** Which limit a 429 reports. */
export type RateLimitType = "rate" | "daily" | "monthly" | "unknown";

/**
 * HTTP 429. `limitType` says which limit was reached: `"rate"` is the per-second limit and
 * clears in about a second; `"daily"` and `"monthly"` are data point limits and clear when the
 * window resets.
 */
export class RateLimitError extends APIError {
  readonly limitType: RateLimitType;
  /** Seconds to wait, from the `Retry-After` header. */
  readonly retryAfter: number | null;
  /** The limit that was reached, when the body reports it. */
  readonly limit: number | null;
  /** The amount used, when the body reports it. */
  readonly used: number | null;

  constructor(init: APIErrorInit) {
    super(init);
    this.retryAfter = init.response.retryAfter;
    this.limit = numberField(init.body, "limit");
    this.used = numberField(init.body, "used");
    this.limitType = classifyRateLimit(init.body, this.retryAfter);
  }
}

/** True for a limit that lasts until the data point window resets. */
export function isUsedUp(error: RateLimitError): boolean {
  return error.limitType === "daily" || error.limitType === "monthly";
}

/** HTTP 500 to 599. */
export class ServerError extends APIError {}

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A field that holds text. An empty text counts as none. */
export function stringField(body: unknown, name: string): string | null {
  const value = isObject(body) ? body[name] : undefined;
  return typeof value === "string" && value !== "" ? value : null;
}

function numberField(body: unknown, name: string): number | null {
  const value = isObject(body) ? body[name] : undefined;
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function classifyRateLimit(body: unknown, retryAfter: number | null): RateLimitType {
  const text = (stringField(body, "error") ?? stringField(body, "message") ?? "").toLowerCase();
  const period = (stringField(body, "period") ?? "").toLowerCase();
  if (text.includes("daily") || period === "daily") {
    return "daily";
  }
  if (
    text.includes("monthly") ||
    text.includes("weekly") ||
    period === "monthly" ||
    period === "weekly"
  ) {
    return "monthly";
  }
  if (text.includes("rate limit")) {
    return "rate";
  }
  return retryAfter !== null && retryAfter <= 5 ? "rate" : "unknown";
}

const REASONS: Readonly<Record<number, string>> = {
  400: "Bad Request",
  401: "Unauthorized",
  402: "Payment Required",
  403: "Forbidden",
  404: "Not Found",
  405: "Method Not Allowed",
  406: "Not Acceptable",
  408: "Request Timeout",
  409: "Conflict",
  410: "Gone",
  413: "Content Too Large",
  414: "URI Too Long",
  415: "Unsupported Media Type",
  422: "Unprocessable Content",
  425: "Too Early",
  426: "Upgrade Required",
  429: "Too Many Requests",
  431: "Request Header Fields Too Large",
  500: "Internal Server Error",
  501: "Not Implemented",
  502: "Bad Gateway",
  503: "Service Unavailable",
  504: "Gateway Timeout",
};

const ERROR_CLASSES: Readonly<Record<number, new (init: APIErrorInit) => APIError>> = {
  400: BadRequestError,
  401: AuthenticationError,
  403: PermissionDeniedError,
  404: NotFoundError,
  429: RateLimitError,
};

/** Builds the right error class for an error response. */
export function errorFromResponse(
  bodyText: string,
  response: ResponseInfo,
  method: string,
  path: string,
): APIError {
  let body: JsonValue = bodyText === "" ? null : bodyText;
  try {
    if (bodyText !== "") {
      body = JSON.parse(bodyText) as JsonValue;
    }
  } catch {
    // Not JSON: an HTML or text page from a proxy. Keep the text.
  }
  const status = response.status;
  let message = stringField(body, "message") ?? stringField(body, "error");
  if (message === null) {
    message =
      status >= 300 && status < 400
        ? "The API answered with a redirect, which the client does not follow"
        : (REASONS[status] ?? `HTTP ${status}`);
  }
  const ErrorClass = ERROR_CLASSES[status] ?? (status >= 500 ? ServerError : APIError);
  return new ErrorClass({ message, body, response, method, path });
}

/** Removes an API key from text, wherever it appears, including `key=` in a URL. */
export function redact(text: string, apiKey: string | null): string {
  let out = text.replace(/([?&]key=)[^&\s"'<>]+/gi, "$1[redacted]");
  if (apiKey !== null && apiKey !== "") {
    out = out.split(apiKey).join("[redacted]");
  }
  return out;
}
