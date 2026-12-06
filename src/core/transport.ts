import {
  type APIError,
  APIConnectionError,
  APITimeoutError,
  InvalidArgumentError,
  MissingAPIKeyError,
  TheRundownError,
  UnexpectedResponseError,
  errorFromResponse,
  redact,
} from "./errors.js";
import { type QueryEntry, encodeQuery } from "./query.js";
import type { OperationSpec, Requester } from "./resource.js";
import { responseInfo } from "./response.js";
import { type RetryPolicy, retryDelayMs, retryPolicy, sleep } from "./retry.js";
import type { APIResult, ClientOptions, FetchLike, RequestOptions } from "./types.js";
import { VERSION } from "../version.js";

const DEFAULT_BASE_URL = "https://therundown.io";
const DEFAULT_TIMEOUT_MS = 30000;
const DEFAULT_MAX_RETRIES = 2;
const STREAM_REFUSAL_TIMEOUT_MS = 10000;
const MAX_RETRIES_LIMIT = 10;
const KEY_ENV_NAMES = ["THERUNDOWN_API_KEY", "RUNDOWN_KEY"] as const;
const USER_AGENT = `therundown-typescript/${VERSION}`;
const CLIENT_OPTION_NAMES: readonly string[] = [
  "apiKey",
  "auth",
  "baseUrl",
  "timeoutMs",
  "maxRetries",
  "retry",
  "fetch",
  "headers",
] satisfies readonly (keyof ClientOptions)[];
const REQUEST_OPTION_NAMES: readonly string[] = [
  "signal",
  "timeoutMs",
  "maxRetries",
  "headers",
] satisfies readonly (keyof RequestOptions)[];
// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTER = /[\u0000-\u001f\u007f]/;
/** A character above U+00FF, which cannot go in an HTTP header value. */
const NON_HEADER_CHARACTER = /[^\u0000-ÿ]/;

function environmentKey(): string | undefined {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
    ?.env;
  for (const name of KEY_ENV_NAMES) {
    const value = env?.[name];
    if (typeof value === "string" && value.trim() !== "") {
      return value;
    }
  }
  return undefined;
}

function checkApiKey(value: unknown, source: string): string {
  if (typeof value !== "string") {
    throw new InvalidArgumentError(`${source} must be a string`);
  }
  const key = value.trim();
  if (key === "") {
    throw new InvalidArgumentError(`${source} must not be empty or blank`);
  }
  if (CONTROL_CHARACTER.test(key)) {
    throw new InvalidArgumentError(`${source} must not contain control characters`);
  }
  if (NON_HEADER_CHARACTER.test(key)) {
    throw new InvalidArgumentError(
      `${source} contains characters that cannot be sent in an HTTP header`,
    );
  }
  return key;
}

function checkTimeout(value: unknown, name: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new InvalidArgumentError(`${name} must be a positive number of milliseconds`);
  }
  return value;
}

function checkMaxRetries(value: unknown, name: string): number {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 0 ||
    value > MAX_RETRIES_LIMIT
  ) {
    throw new InvalidArgumentError(`${name} must be an integer from 0 to ${MAX_RETRIES_LIMIT}`);
  }
  return value;
}

function checkHeaders(value: unknown, name: string): Record<string, string> {
  if (value === undefined) {
    return {};
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new InvalidArgumentError(`${name} must be an object of header names and values`);
  }
  const out: Record<string, string> = {};
  for (const [header, text] of Object.entries(value)) {
    if (typeof text !== "string") {
      throw new InvalidArgumentError(`${name}: the value of ${header} must be a string`);
    }
    out[header] = text;
  }
  return out;
}

function checkBaseUrl(value: unknown): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new InvalidArgumentError("baseUrl must be a URL string");
  }
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new InvalidArgumentError("baseUrl must be a valid URL");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new InvalidArgumentError("baseUrl must start with https:// or http://");
  }
  if (url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") {
    throw new InvalidArgumentError("baseUrl must not hold credentials, a query or a fragment");
  }
  return url.origin + url.pathname.replace(/\/+$/, "");
}

function connectionMessage(cause: unknown): string {
  const parts: string[] = [];
  let current: unknown = cause;
  for (let depth = 0; depth < 3 && current instanceof Error; depth += 1) {
    const code = (current as { code?: unknown }).code;
    parts.push(typeof code === "string" ? `${current.message} (${code})` : current.message);
    current = (current as { cause?: unknown }).cause;
  }
  const detail = parts.filter((part) => part !== "").join(": ");
  return detail === "" ? "Could not reach the API" : `Could not reach the API: ${detail}`;
}

/**
 * Sets a header. Header names ignore letter case, so an earlier entry spelled with other case
 * is replaced, never sent alongside.
 */
function setHeader(headers: Record<string, string>, name: string, value: string): void {
  const lower = name.toLowerCase();
  for (const existing of Object.keys(headers)) {
    if (existing.toLowerCase() === lower) {
      delete headers[existing];
    }
  }
  headers[name] = value;
}

function mergeHeaders(headers: Record<string, string>, extra: Record<string, string>): void {
  for (const [name, value] of Object.entries(extra)) {
    setHeader(headers, name, value);
  }
}

/** Sends operations: builds the URL and headers, applies the timeout, retries, parses the result. */
export class Transport implements Requester {
  /** The API origin in use. */
  readonly baseUrl: string;
  /** How the key is sent. */
  readonly auth: "header" | "query";
  /** Time allowed for each attempt, in milliseconds. */
  readonly timeoutMs: number;
  /** How many times a failed call is tried again. */
  readonly maxRetries: number;
  readonly #apiKey: string | null;
  readonly #fetch: FetchLike;
  readonly #headers: Record<string, string>;
  readonly #retry: RetryPolicy;

  constructor(options: ClientOptions = {}) {
    if (typeof options !== "object" || options === null) {
      throw new InvalidArgumentError("options must be an object");
    }
    for (const name of Object.keys(options)) {
      if (!CLIENT_OPTION_NAMES.includes(name)) {
        throw new InvalidArgumentError(
          `unknown option ${JSON.stringify(name)}; the options are ${CLIENT_OPTION_NAMES.join(", ")}`,
        );
      }
    }
    if (options.apiKey !== undefined) {
      this.#apiKey = checkApiKey(options.apiKey, "apiKey");
    } else {
      const fromEnvironment = environmentKey();
      this.#apiKey =
        fromEnvironment === undefined
          ? null
          : checkApiKey(fromEnvironment, "the THERUNDOWN_API_KEY environment variable");
    }
    if (options.auth !== undefined && options.auth !== "header" && options.auth !== "query") {
      throw new InvalidArgumentError('auth must be "header" or "query"');
    }
    this.auth = options.auth ?? "header";
    this.baseUrl = options.baseUrl === undefined ? DEFAULT_BASE_URL : checkBaseUrl(options.baseUrl);
    this.timeoutMs =
      options.timeoutMs === undefined
        ? DEFAULT_TIMEOUT_MS
        : checkTimeout(options.timeoutMs, "timeoutMs");
    this.maxRetries =
      options.maxRetries === undefined
        ? DEFAULT_MAX_RETRIES
        : checkMaxRetries(options.maxRetries, "maxRetries");
    this.#retry = retryPolicy(options.retry);
    this.#headers = checkHeaders(options.headers, "headers");
    if (options.fetch !== undefined) {
      if (typeof options.fetch !== "function") {
        throw new InvalidArgumentError("fetch must be a function");
      }
      this.#fetch = options.fetch;
    } else {
      const globalFetch = (globalThis as { fetch?: FetchLike }).fetch;
      if (typeof globalFetch !== "function") {
        throw new InvalidArgumentError(
          "this runtime has no global fetch; pass a fetch implementation in the options",
        );
      }
      this.#fetch = (input, init) => globalFetch(input, init);
    }
  }

  /** True when the client has an API key. The key itself is never exposed. */
  get hasApiKey(): boolean {
    return this.#apiKey !== null;
  }

  /**
   * The WebSocket URL and handshake headers for a stream, with the key applied the way the
   * client is configured. Throws when the client has no key.
   * @internal
   */
  streamTarget(
    path: string,
    query: readonly QueryEntry[],
  ): { url: string; headers: Record<string, string> } {
    if (this.#apiKey === null) {
      throw new MissingAPIKeyError();
    }
    let url = this.baseUrl.replace(/^http/, "ws") + path;
    const search = encodeQuery(query);
    if (search !== "") {
      url += `?${search}`;
    }
    const headers: Record<string, string> = {};
    if ((globalThis as { document?: unknown }).document === undefined) {
      headers["User-Agent"] = USER_AGENT;
      mergeHeaders(headers, this.#headers);
    }
    if (this.auth === "query") {
      url += `${search === "" ? "?" : "&"}key=${encodeURIComponent(this.#apiKey)}`;
    } else {
      setHeader(headers, "X-TheRundown-Key", this.#apiKey);
    }
    return { url, headers };
  }

  /**
   * Asks the API why it refuses a stream. A standard `WebSocket` hides the HTTP answer to a
   * refused upgrade, so the same request is sent as a plain GET, which the API answers with the
   * same error (401, 403, 429 and so on). Resolves to null when the API has no objection or
   * cannot be reached.
   * @internal
   */
  async streamRefusal(path: string, query: readonly QueryEntry[]): Promise<APIError | null> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), STREAM_REFUSAL_TIMEOUT_MS);
    try {
      const target = this.streamTarget(path, query);
      const response = await this.#fetch(target.url.replace(/^ws/, "http"), {
        method: "GET",
        headers: { Accept: "application/json", ...target.headers },
        redirect: "manual",
        signal: controller.signal,
      });
      const text = await response.text();
      const status = response.status;
      // 426, or 400 with a handshake complaint, is the answer to a request that is not an
      // upgrade: the API accepted the key, the plan and the parameters.
      if (status < 400 || status === 426 || (status === 400 && /handshake|upgrade/i.test(text))) {
        return null;
      }
      const info = responseInfo(status, this.#safeHeaders(response.headers), 0);
      const error = errorFromResponse(this.redact(text), info, "GET", path);
      error.message = this.redact(error.message);
      return error;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  /** Removes this client's key from text. */
  redact(text: string): string {
    return redact(text, this.#apiKey);
  }

  async request<T>(spec: OperationSpec, options?: RequestOptions): Promise<APIResult<T>> {
    const opts = this.#checkRequestOptions(options);
    if (spec.keyless !== true && this.#apiKey === null) {
      throw new MissingAPIKeyError();
    }
    let url = this.baseUrl + spec.path;
    const query = encodeQuery(spec.query ?? []);
    if (query !== "") {
      url += `?${query}`;
    }
    const headers: Record<string, string> = { Accept: "application/json" };
    if ((globalThis as { document?: unknown }).document === undefined) {
      // Browsers set their own User-Agent, and a custom one would force a CORS preflight.
      headers["User-Agent"] = USER_AGENT;
    }
    mergeHeaders(headers, this.#headers);
    mergeHeaders(headers, opts.headers);
    if (this.#apiKey !== null) {
      if (this.auth === "query") {
        url += `${query === "" ? "?" : "&"}key=${encodeURIComponent(this.#apiKey)}`;
      } else {
        setHeader(headers, "X-TheRundown-Key", this.#apiKey);
      }
    }
    let body: string | undefined;
    if (spec.body !== undefined) {
      body = JSON.stringify(spec.body);
      setHeader(headers, "Content-Type", "application/json");
    }
    if (opts.signal?.aborted) {
      throw opts.signal.reason;
    }
    for (let attempt = 1; ; attempt += 1) {
      try {
        return await this.#attempt<T>(spec, url, headers, body, opts, attempt - 1);
      } catch (error) {
        if (attempt > opts.maxRetries) {
          throw error;
        }
        const delay = retryDelayMs(error, attempt, this.#retry);
        if (delay === null) {
          throw error;
        }
        await sleep(delay, opts.signal);
      }
    }
  }

  #checkRequestOptions(options: RequestOptions | undefined): {
    signal: AbortSignal | undefined;
    timeoutMs: number;
    maxRetries: number;
    headers: Record<string, string>;
  } {
    if (options !== undefined && (typeof options !== "object" || options === null)) {
      throw new InvalidArgumentError("options must be an object");
    }
    for (const name of Object.keys(options ?? {})) {
      if (!REQUEST_OPTION_NAMES.includes(name)) {
        throw new InvalidArgumentError(
          `unknown option ${JSON.stringify(name)}; the options are ${REQUEST_OPTION_NAMES.join(", ")}`,
        );
      }
    }
    return {
      signal: options?.signal,
      timeoutMs:
        options?.timeoutMs === undefined
          ? this.timeoutMs
          : checkTimeout(options.timeoutMs, "timeoutMs"),
      maxRetries:
        options?.maxRetries === undefined
          ? this.maxRetries
          : checkMaxRetries(options.maxRetries, "maxRetries"),
      headers: checkHeaders(options?.headers, "headers"),
    };
  }

  async #attempt<T>(
    spec: OperationSpec,
    url: string,
    headers: Record<string, string>,
    body: string | undefined,
    opts: { signal: AbortSignal | undefined; timeoutMs: number },
    retries: number,
  ): Promise<APIResult<T>> {
    const { signal, timeoutMs } = opts;
    if (signal?.aborted) {
      throw signal.reason;
    }
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    const forwardAbort = (): void => controller.abort(signal?.reason);
    signal?.addEventListener("abort", forwardAbort, { once: true });
    try {
      let response: Response;
      let text: string;
      try {
        response = await this.#fetch(url, {
          method: spec.method,
          headers,
          body,
          redirect: "manual",
          signal: controller.signal,
        });
        text = await response.text();
      } catch (cause) {
        if (timedOut) {
          throw new APITimeoutError(timeoutMs, { cause: this.#safeCause(cause) });
        }
        if (signal?.aborted) {
          throw signal.reason;
        }
        throw new APIConnectionError(this.redact(connectionMessage(cause)), {
          cause: this.#safeCause(cause),
        });
      }
      const info = responseInfo(response.status, this.#safeHeaders(response.headers), retries);
      if (response.type === "opaqueredirect" || response.status === 0) {
        throw new UnexpectedResponseError(
          "The API answered with a redirect, which the client does not follow",
          "",
          info,
        );
      }
      if (response.status < 200 || response.status >= 300) {
        // An error page from a proxy can echo the request URL, so the key is removed first.
        const error = errorFromResponse(this.redact(text), info, spec.method, spec.path);
        error.message = this.redact(error.message);
        throw error;
      }
      if (text.trim() === "") {
        throw new UnexpectedResponseError("The API answered with an empty body", text, info);
      }
      let data: T;
      try {
        data = JSON.parse(text) as T;
      } catch {
        throw new UnexpectedResponseError(
          "The API answered with a body that is not JSON",
          this.redact(text),
          info,
        );
      }
      return { data, response: info };
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", forwardAbort);
    }
  }

  /**
   * With the key in the URL, a response header such as `Location` could repeat it. Such a value
   * is replaced in a copy of the headers, so an error that is logged never shows the key.
   */
  #safeHeaders(headers: Headers): Headers {
    if (this.auth !== "query" || this.#apiKey === null) {
      return headers;
    }
    let copy: Headers | undefined;
    headers.forEach((value, name) => {
      const safe = this.redact(value);
      if (safe !== value) {
        copy ??= new Headers(headers);
        copy.set(name, safe);
      }
    });
    return copy ?? headers;
  }

  /**
   * With the key in the URL, an error from the runtime could carry that URL. Such a cause is
   * replaced by a copy whose message has the key removed.
   */
  #safeCause(cause: unknown): unknown {
    if (this.auth !== "query" || this.#apiKey === null) {
      return cause;
    }
    const message = cause instanceof Error ? cause.message : String(cause);
    const copy = new TheRundownError(this.redact(message));
    if (cause instanceof Error) {
      copy.name = cause.name;
    }
    return copy;
  }
}
