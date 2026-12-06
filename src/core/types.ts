/** A `fetch` implementation. Pass your own to add logging, a proxy agent or a test double. */
export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

/** Options for `new TheRundown(options)`. */
export interface ClientOptions {
  /**
   * Your API key. Defaults to the `THERUNDOWN_API_KEY` environment variable. Calls that need
   * no key work without one.
   */
  apiKey?: string;
  /**
   * How the key is sent. `"header"` (the default) uses the `X-TheRundown-Key` request header.
   * `"query"` sends it as the `key` query parameter.
   */
  auth?: "header" | "query";
  /** The API origin. Defaults to `https://therundown.io`. */
  baseUrl?: string;
  /** Time allowed for each attempt, in milliseconds. Defaults to 30000. */
  timeoutMs?: number;
  /**
   * How many times a failed call is tried again. Defaults to 2. Rate limits (429 with a short
   * `Retry-After`), server errors (500, 502, 503, 504), timeouts and connection errors are
   * retried. Set 0 to turn retries off.
   */
  maxRetries?: number;
  /** Tuning for the wait between retries. */
  retry?: RetryOptions;
  /** A `fetch` implementation to use instead of the global one. */
  fetch?: FetchLike;
  /** Extra headers sent with every request. */
  headers?: Record<string, string>;
}

/** How long the client waits between retries. */
export interface RetryOptions {
  /** The first wait, in milliseconds. Each later wait doubles. Defaults to 500. */
  initialDelayMs?: number;
  /** The longest computed wait, in milliseconds. Defaults to 8000. */
  maxDelayMs?: number;
  /**
   * The longest `Retry-After` the client will wait for, in milliseconds. Defaults to 60000. A
   * longer one, such as a daily data point limit, is thrown at once instead of waited out.
   */
  maxRetryAfterMs?: number;
}

/** Options for one call. */
export interface RequestOptions {
  /** Cancels the call, including any wait between retries. */
  signal?: AbortSignal;
  /** Overrides the client's `timeoutMs` for this call. */
  timeoutMs?: number;
  /** Overrides the client's `maxRetries` for this call. */
  maxRetries?: number;
  /** Extra headers for this call. */
  headers?: Record<string, string>;
}

/** What every call resolves to: the parsed body and the details of the HTTP response. */
export interface APIResult<T> {
  /** The response body, parsed from JSON and otherwise unchanged. */
  data: T;
  /** Status, headers, request id and the usage figures the API reports in headers. */
  response: ResponseInfo;
}

/**
 * Details of one HTTP response. The usage fields come from the `X-Datapoints-*` and related
 * headers and are `null` when the API did not send that header.
 */
export interface ResponseInfo {
  /** The HTTP status code. */
  readonly status: number;
  /** Every response header. */
  readonly headers: Headers;
  /** An id for this request, from `X-Request-Id` or else `CF-Ray`. Quote it to support. */
  readonly requestId: string | null;
  /** How many times the call was retried before this response arrived. */
  readonly retries: number;
  /** Data points this response used (`X-Datapoints`). */
  readonly datapoints: number | null;
  /** Data points used in the current window (`X-Datapoints-Used`). */
  readonly datapointsUsed: number | null;
  /** Data points left in the current window (`X-Datapoints-Remaining`). */
  readonly datapointsRemaining: number | null;
  /** Data points included in the current window (`X-Datapoints-Limit`). */
  readonly datapointsLimit: number | null;
  /** The window: `daily`, `weekly` or `monthly` (`X-Datapoints-Period`). */
  readonly datapointsPeriod: string | null;
  /** When the current window resets, as the API sends it (`X-Datapoints-Reset`). */
  readonly datapointsReset: string | null;
  /** The key's plan (`X-Tier`). */
  readonly tier: string | null;
  /** Requests per second allowed for the key (`X-Rate-Limit`). */
  readonly rateLimit: number | null;
  /** Delay applied to the data for this key, in seconds (`X-Data-Delay-Seconds`). */
  readonly dataDelaySeconds: number | null;
  /** Seconds to wait before trying again (`Retry-After`). */
  readonly retryAfter: number | null;
}

/** Any JSON value. */
export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
