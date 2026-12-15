import {
  APIConnectionError,
  type APIError,
  InvalidArgumentError,
  RateLimitError,
  TheRundownError,
  isObject,
} from "../core/errors.js";
import type { QueryEntry } from "../core/query.js";
import { type RetryPolicy, backoff } from "../core/retry.js";
import type { Transport } from "../core/transport.js";
import { StreamBufferOverflowError, StreamClosedError } from "./errors.js";
import { type SocketHandle, inBrowser, openSocket, resolveWebSocket } from "./socket.js";
import type { StreamCloseInfo, StreamOptions } from "./types.js";

/** Where a stream is in its life. */
export type StreamState = "connecting" | "open" | "reconnecting" | "closed";

const DEFAULT_HEARTBEAT_TIMEOUT_MS = 45000;
const DEFAULT_CONNECT_TIMEOUT_MS = 15000;
const DEFAULT_MAX_BUFFERED = 65536;
const DEFAULT_INITIAL_DELAY_MS = 500;
const DEFAULT_MAX_DELAY_MS = 30000;
const FIRST_CONNECTION_ATTEMPTS = 5;
/** A connection that lasted this long counts as healthy, so the next wait starts small again. */
const STABLE_AFTER_MS = 5000;
const MAX_UPGRADE_RETRY_AFTER_MS = 120000;

interface Waiter<Message> {
  resolve(result: IteratorResult<Message, undefined>): void;
  reject(error: unknown): void;
}

/** @internal */
export function positive(
  value: unknown,
  name: string,
  fallback: number,
  allowZero = false,
): number {
  if (value === undefined) {
    return fallback;
  }
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0 ||
    (value === 0 && !allowZero)
  ) {
    throw new InvalidArgumentError(
      `${name} must be a ${allowZero ? "non-negative" : "positive"} number`,
    );
  }
  return value;
}

/**
 * A WebSocket stream that reconnects. Read it with `for await`; leaving the loop closes it.
 *
 * ```ts
 * for await (const message of stream) {
 *   // ...
 * }
 * ```
 *
 * The loop ends quietly after `close()`. It throws when the stream cannot go on: the key or
 * plan is refused, the server says not to reconnect, or too many attempts in a row failed.
 */
export abstract class ReconnectingStream<Message> implements AsyncIterableIterator<Message> {
  readonly #transport: Transport;
  readonly #path: string;
  readonly #query: readonly QueryEntry[];
  readonly #options: StreamOptions;
  readonly #reconnect: boolean;
  readonly #delays: Pick<RetryPolicy, "initialDelayMs" | "maxDelayMs">;
  readonly #maxAttempts: number | undefined;
  readonly #heartbeatTimeoutMs: number;
  readonly #connectTimeoutMs: number;
  readonly #maxBuffered: number;

  readonly #queue: Message[] = [];
  readonly #waiters: Waiter<Message>[] = [];
  #state: StreamState = "connecting";
  #socket: SocketHandle | null = null;
  /** Goes up with every connection attempt, so events from an older socket are ignored. */
  #generation = 0;
  /** Connection attempts in a row that did not give a healthy connection. */
  #failedAttempts = 0;
  /** Closes in a row since the last healthy connection; sets the backoff. */
  #closes = 0;
  #everOpened = false;
  #openedAt = 0;
  #lastError: unknown;
  #terminalError: unknown;
  #terminalErrorThrown = false;
  #heartbeatTimer: ReturnType<typeof setTimeout> | undefined;
  #connectTimer: ReturnType<typeof setTimeout> | undefined;
  #reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  #openWaiters: { resolve(): void; reject(error: unknown): void }[] = [];
  readonly #onAbort = (): void => this.close();

  /** @internal */
  constructor(
    transport: Transport,
    path: string,
    query: readonly QueryEntry[],
    options: StreamOptions = {},
  ) {
    if (typeof options !== "object" || options === null) {
      throw new InvalidArgumentError("options must be an object");
    }
    this.#transport = transport;
    this.#path = path;
    this.#query = query;
    this.#options = options;
    const reconnect = options.reconnect ?? true;
    this.#reconnect = reconnect !== false;
    const tuning = typeof reconnect === "object" && reconnect !== null ? reconnect : {};
    this.#delays = {
      initialDelayMs: positive(
        tuning.initialDelayMs,
        "reconnect.initialDelayMs",
        DEFAULT_INITIAL_DELAY_MS,
      ),
      maxDelayMs: positive(tuning.maxDelayMs, "reconnect.maxDelayMs", DEFAULT_MAX_DELAY_MS),
    };
    this.#maxAttempts =
      tuning.maxAttempts === undefined
        ? undefined
        : positive(tuning.maxAttempts, "reconnect.maxAttempts", FIRST_CONNECTION_ATTEMPTS);
    this.#heartbeatTimeoutMs = positive(
      options.heartbeatTimeoutMs,
      "heartbeatTimeoutMs",
      DEFAULT_HEARTBEAT_TIMEOUT_MS,
      true,
    );
    this.#connectTimeoutMs = positive(
      options.connectTimeoutMs,
      "connectTimeoutMs",
      DEFAULT_CONNECT_TIMEOUT_MS,
    );
    this.#maxBuffered = positive(
      options.maxBufferedMessages,
      "maxBufferedMessages",
      DEFAULT_MAX_BUFFERED,
    );
    // Fails here, before any connection, when the client has no key.
    transport.streamTarget(path, query);
    if (options.signal?.aborted) {
      this.#state = "closed";
      return;
    }
    options.signal?.addEventListener("abort", this.#onAbort, { once: true });
    // Connect on the next tick, so a subclass constructor finishes first.
    queueMicrotask(() => void this.#connect());
  }

  /** `connecting`, `open`, `reconnecting` or `closed`. */
  get state(): StreamState {
    return this.#state;
  }

  /**
   * Resolves once the stream is connected. Rejects if the stream closes or fails first. Waiting
   * for it is optional: reading the stream connects it just the same.
   */
  opened(): Promise<void> {
    if (this.#state === "open") {
      return Promise.resolve();
    }
    if (this.#state === "closed") {
      return Promise.reject(
        this.#terminalError ?? new StreamClosedError(1000, "", "The stream is closed"),
      );
    }
    return new Promise((resolve, reject) => {
      this.#openWaiters.push({ resolve, reject });
    });
  }

  /**
   * Closes the stream for good. The connection ends with code 1000, a running `for await` loop
   * finishes, and messages not yet read are dropped. Safe to call more than once.
   */
  close(): void {
    if (this.#state === "closed") {
      return;
    }
    this.#shutdown();
    for (const waiter of this.#waiters.splice(0)) {
      waiter.resolve({ value: undefined, done: true });
    }
    this.#queue.length = 0;
  }

  [Symbol.asyncIterator](): this {
    return this;
  }

  next(): Promise<IteratorResult<Message, undefined>> {
    const message = this.#queue.shift();
    if (message !== undefined) {
      return Promise.resolve({ value: message, done: false });
    }
    if (this.#state === "closed") {
      if (this.#terminalError !== undefined && !this.#terminalErrorThrown) {
        this.#terminalErrorThrown = true;
        return Promise.reject(this.#terminalError);
      }
      return Promise.resolve({ value: undefined, done: true });
    }
    return new Promise((resolve, reject) => {
      this.#waiters.push({ resolve, reject });
    });
  }

  /** Called when a `for await` loop is left early. Closes the stream. */
  return(): Promise<IteratorResult<Message, undefined>> {
    this.close();
    return Promise.resolve({ value: undefined, done: true });
  }

  // ---- for subclasses -------------------------------------------------------

  /**
   * Turns a parsed frame into the message to deliver, or null to deliver nothing. It gives a
   * `{ meta, data }` message a top-level `type`, and drops a heartbeat nobody asked to see.
   * @internal
   */
  protected handleFrame(frame: Record<string, unknown>): Message | null {
    if (typeof frame["type"] !== "string" && isObject(frame["meta"])) {
      const type = frame["meta"]["type"];
      if (typeof type === "string") {
        frame["type"] = type;
      }
    }
    if (frame["type"] === "heartbeat" && this.#options.includeHeartbeats !== true) {
      return null;
    }
    return frame as Message;
  }

  /**
   * Runs each time a connection opens, before any message is delivered.
   * @internal
   */
  protected onConnected(_reconnected: boolean): void {}

  /**
   * Runs when the stream ends for good, with the error that ended it, if any.
   * @internal
   */
  protected onEnded(_error: unknown): void {}

  /**
   * Sends a JSON action. Returns false when the stream is not connected right now.
   * @internal
   */
  protected sendJson(action: Record<string, unknown>): boolean {
    if (this.#state !== "open" || this.#socket === null) {
      return false;
    }
    try {
      this.#socket.send(JSON.stringify(action));
      return true;
    } catch {
      return false;
    }
  }

  // ---- connection -----------------------------------------------------------

  /** The state can change while an await is pending, which the type checker cannot see. */
  #isClosed(): boolean {
    return this.#state === "closed";
  }

  async #connect(): Promise<void> {
    if (this.#state === "closed") {
      return;
    }
    const generation = ++this.#generation;
    try {
      const implementation = await resolveWebSocket(this.#options.WebSocket);
      if (this.#isClosed() || generation !== this.#generation) {
        return;
      }
      const target = this.#transport.streamTarget(this.#path, this.#query);
      if (
        implementation.kind === "standard" &&
        inBrowser() &&
        target.headers["X-TheRundown-Key"] !== undefined
      ) {
        throw new TheRundownError(
          "A browser cannot send the API key header on a WebSocket. Relay the stream through your own server so the key stays out of browser code.",
        );
      }
      const current = (): boolean => generation === this.#generation && this.#state !== "closed";
      this.#connectTimer = setTimeout(() => {
        if (current()) {
          this.#lastError = new APIConnectionError(
            `The stream did not connect within ${this.#connectTimeoutMs} ms`,
          );
          this.#drop(1006, "connect_timeout");
        }
      }, this.#connectTimeoutMs);
      // Set when this attempt ended before the socket opened, so its later events are ignored.
      let ended = false;
      const endBeforeOpen = (code: number, reason: string): void => {
        if (ended) {
          return;
        }
        ended = true;
        if (implementation.kind !== "ws" && !inBrowser()) {
          // This WebSocket does not say why the upgrade failed, so ask the API.
          void this.#explainRefusal(generation, code, reason);
        } else {
          this.#onSocketClosed(code, reason);
        }
      };
      this.#socket = openSocket(implementation, target.url, target.headers, {
        onOpen: () => {
          if (current()) {
            this.#onOpen();
          }
        },
        onMessage: (text) => {
          if (current()) {
            this.#onMessage(text);
          }
        },
        onError: (error) => {
          if (!current()) {
            return;
          }
          this.#lastError = error;
          // A standard WebSocket can report a failed upgrade with an error and no close event
          // (Node.js 22 does), so the error ends the attempt. The ws package always closes.
          if (this.#state !== "open" && implementation.kind !== "ws") {
            endBeforeOpen(1006, "");
          }
        },
        onClose: (code, reason) => {
          if (!current() || ended) {
            return;
          }
          if (this.#state !== "open") {
            endBeforeOpen(code, reason);
          } else {
            this.#onSocketClosed(code, reason);
          }
        },
        onUpgradeRejected: (status, headers, body) => {
          if (current()) {
            const error = this.#transport.refusal(status, headers, body, "GET", this.#path);
            this.#onSocketClosed(1006, "", error);
          }
        },
      });
    } catch (error) {
      if (generation === this.#generation && !this.#isClosed()) {
        this.#fail(error);
      }
    }
  }

  /**
   * Finishes a failed connection attempt on a WebSocket that hides the HTTP answer: when the
   * API refuses the stream, the close is handled with the API's own error.
   */
  async #explainRefusal(generation: number, code: number, reason: string): Promise<void> {
    clearTimeout(this.#connectTimer);
    // A socket that failed without a close event is still held by the runtime: let it go.
    this.#socket?.terminate();
    const refusal = await this.#transport.streamRefusal(this.#path, this.#query);
    if (generation === this.#generation && !this.#isClosed()) {
      this.#onSocketClosed(code, reason, refusal ?? undefined);
    }
  }

  #onOpen(): void {
    clearTimeout(this.#connectTimer);
    const reconnected = this.#everOpened;
    this.#everOpened = true;
    this.#openedAt = Date.now();
    this.#state = "open";
    this.#lastError = undefined;
    this.#armHeartbeat();
    this.onConnected(reconnected);
    for (const waiter of this.#openWaiters.splice(0)) {
      waiter.resolve();
    }
    this.callback(() => this.#options.onOpen?.({ reconnected }));
  }

  #onMessage(text: string): void {
    this.#armHeartbeat();
    let frame: unknown;
    try {
      frame = JSON.parse(text);
    } catch {
      return;
    }
    if (!isObject(frame)) {
      return;
    }
    const message = this.handleFrame(frame);
    if (message === null) {
      return;
    }
    const waiter = this.#waiters.shift();
    if (waiter !== undefined) {
      waiter.resolve({ value: message, done: false });
      return;
    }
    if (this.#queue.length >= this.#maxBuffered) {
      this.#fail(new StreamBufferOverflowError(this.#maxBuffered));
      return;
    }
    this.#queue.push(message);
  }

  #armHeartbeat(): void {
    clearTimeout(this.#heartbeatTimer);
    if (this.#heartbeatTimeoutMs === 0) {
      return;
    }
    const generation = this.#generation;
    this.#heartbeatTimer = setTimeout(() => {
      if (generation === this.#generation && this.#state === "open") {
        this.#lastError = new APIConnectionError(
          `No message arrived for ${this.#heartbeatTimeoutMs} ms, so the connection was dropped`,
        );
        this.#drop(1006, "heartbeat_timeout");
      }
    }, this.#heartbeatTimeoutMs);
  }

  /** Abandons the current socket and treats it as closed. */
  #drop(code: number, reason: string): void {
    const socket = this.#socket;
    // Events from the abandoned socket no longer count.
    this.#generation += 1;
    socket?.terminate();
    this.#onSocketClosed(code, reason);
  }

  #onSocketClosed(code: number, reason: string, upgradeError?: APIError): void {
    clearTimeout(this.#connectTimer);
    clearTimeout(this.#heartbeatTimer);
    const socket = this.#socket;
    this.#socket = null;
    if (upgradeError !== undefined) {
      // The refused upgrade leaves a half-open request behind: end it and ignore its events.
      this.#generation += 1;
      socket?.terminate();
    }
    if (this.#state === "closed") {
      return;
    }
    const wasOpen = this.#state === "open";
    // A connection that stayed open was healthy: its loss starts a new count.
    const healthy = wasOpen && Date.now() - this.#openedAt >= STABLE_AFTER_MS;
    if (healthy) {
      this.#closes = 0;
      this.#failedAttempts = 0;
    }

    let delay: number | null = null;
    let ending: unknown;
    if (upgradeError !== undefined) {
      const status = upgradeError.status;
      const limitReached =
        upgradeError instanceof RateLimitError &&
        (upgradeError.limitType === "daily" || upgradeError.limitType === "monthly");
      if ((status >= 400 && status < 500 && status !== 408 && status !== 429) || limitReached) {
        ending = upgradeError;
      } else if (status === 429 && !this.#everOpened) {
        // A first connection over the plan's connection cap will not fix itself.
        ending = upgradeError;
      } else if (upgradeError.response.retryAfter !== null) {
        const wait = upgradeError.response.retryAfter * 1000;
        if (wait > MAX_UPGRADE_RETRY_AFTER_MS) {
          ending = upgradeError;
        } else {
          delay = wait + Math.random() * 250;
        }
      }
      this.#lastError = upgradeError;
    } else if (reason.includes("do_not_reconnect")) {
      ending = new StreamClosedError(code, reason);
    }
    if (ending === undefined && !this.#reconnect) {
      ending = upgradeError ?? this.#closedError(code, reason);
    }
    if (ending === undefined) {
      this.#closes += 1;
      if (!healthy) {
        this.#failedAttempts += 1;
      }
      const limit =
        this.#maxAttempts ??
        (this.#everOpened ? Number.POSITIVE_INFINITY : FIRST_CONNECTION_ATTEMPTS);
      if (this.#failedAttempts >= limit) {
        ending = upgradeError ?? this.#closedError(code, reason, this.#failedAttempts);
      }
    }
    if (ending !== undefined) {
      this.callback(() =>
        this.#options.onClose?.({ code, reason, willReconnect: false, retryInMs: null }),
      );
      this.#fail(ending);
      return;
    }

    if (delay === null) {
      const immediate =
        reason.endsWith(":reconnect_normally") || reason.startsWith("server_draining");
      delay =
        immediate && wasOpen
          ? Math.random() * 250
          : backoff(this.#closes, this.#delays, Math.random());
    }
    this.#state = "reconnecting";
    const info: StreamCloseInfo = {
      code,
      reason,
      willReconnect: true,
      retryInMs: Math.round(delay),
    };
    this.callback(() => this.#options.onClose?.(info));
    this.#reconnectTimer = setTimeout(() => void this.#connect(), delay);
  }

  #closedError(code: number, reason: string, attempts?: number): TheRundownError {
    const cause = this.#lastError;
    const detail =
      cause instanceof Error && cause.message !== ""
        ? `: ${this.#transport.redact(cause.message)}`
        : "";
    const counted = attempts === 1 ? "1 attempt" : `${attempts} attempts`;
    if (!this.#everOpened) {
      const tried = attempts === undefined ? "" : ` after ${counted}`;
      return new APIConnectionError(
        `Could not open the stream${tried}${detail}. Check the API key and that the plan includes WebSocket access.`,
      );
    }
    return new StreamClosedError(
      code,
      reason,
      attempts === undefined
        ? undefined
        : `The stream closed with code ${code}${reason === "" ? "" : ` (${reason})`} and could not be restored in ${counted}${detail}`,
    );
  }

  /** Ends the stream with an error. Messages already received can still be read first. */
  #fail(error: unknown): void {
    if (this.#state === "closed") {
      return;
    }
    this.#terminalError = error;
    this.#shutdown(error);
    if (this.#waiters.length > 0) {
      this.#terminalErrorThrown = true;
      for (const waiter of this.#waiters.splice(0)) {
        waiter.reject(error);
      }
    }
  }

  #shutdown(error?: unknown): void {
    this.#state = "closed";
    this.#generation += 1;
    clearTimeout(this.#connectTimer);
    clearTimeout(this.#heartbeatTimer);
    clearTimeout(this.#reconnectTimer);
    this.#options.signal?.removeEventListener("abort", this.#onAbort);
    const socket = this.#socket;
    this.#socket = null;
    socket?.close(1000);
    const closed =
      error ?? new StreamClosedError(1000, "", "The stream was closed before it connected");
    for (const waiter of this.#openWaiters.splice(0)) {
      waiter.reject(closed);
    }
    this.onEnded(error);
  }

  /**
   * Runs a user callback. An error it throws must not break the stream.
   * @internal
   */
  protected callback(run: () => void): void {
    try {
      run();
    } catch {
      // The callback's own problem.
    }
  }
}
