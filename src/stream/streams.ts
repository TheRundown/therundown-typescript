import { InvalidArgumentError } from "../core/errors.js";
import * as q from "../core/query.js";
import type { Transport } from "../core/transport.js";
import { StreamActionError } from "./errors.js";
import { positive, ReconnectingStream } from "./reconnecting.js";
import type {
  Channel,
  MarketsStreamMessage,
  MarketsStreamParams,
  MultiplexedStreamMessage,
  MultiplexedStreamOptions,
  StreamOptions,
  SubscribedFrame,
  SubscriptionParams,
  V1StreamMessage,
  V1StreamParams,
} from "./types.js";

function usageFrames(value: number | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new InvalidArgumentError("usageFrames must be a whole number of seconds, or 0 for off");
  }
  return String(value);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Gives a `{ meta, data }` message a top-level `type`. Returns null for a heartbeat that the
 * caller did not ask to see.
 */
function envelope(
  frame: Record<string, unknown>,
  includeHeartbeats: boolean,
): Record<string, unknown> | null {
  if (typeof frame["type"] !== "string" && isObject(frame["meta"])) {
    const type = frame["meta"]["type"];
    if (typeof type === "string") {
      frame["type"] = type;
    }
  }
  if (frame["type"] === "heartbeat" && !includeHeartbeats) {
    return null;
  }
  return frame;
}

/**
 * Live price changes from `/api/v2/ws/markets`, one message per changed price.
 *
 * ```ts
 * const stream = client.stream.markets({ sportIds: [4], marketIds: [1, 2, 3], mainLine: true });
 * for await (const message of stream) {
 *   if (message.type === "market_price") {
 *     console.log(message.data.event_id, message.data.line, message.data.price);
 *   }
 * }
 * ```
 */
export class MarketsStream extends ReconnectingStream<MarketsStreamMessage> {
  /** @internal */
  constructor(transport: Transport, params: MarketsStreamParams = {}, options: StreamOptions = {}) {
    super(
      transport,
      "/api/v2/ws/markets",
      [
        ["sport_ids", q.csv(params.sportIds)],
        ["event_ids", q.csv(params.eventIds)],
        ["market_ids", q.csv(params.marketIds)],
        ["affiliate_ids", q.csv(params.affiliateIds)],
        ["main_line", q.flagTrue(params.mainLine)],
        ["include_live", q.bool(params.includeLive)],
        ["exclude_liquidity_only", q.flagTrue(params.excludeLiquidityOnly)],
        ["exclude_alternates_affiliate_ids", q.csv(params.excludeAlternatesAffiliateIds)],
        ["usage_frames", usageFrames(options.usageFrames)],
      ],
      options,
    );
  }

  /** @internal */
  protected handleFrame(frame: Record<string, unknown>): MarketsStreamMessage | null {
    return envelope(frame, this.includeHeartbeats) as MarketsStreamMessage | null;
  }
}

/**
 * The legacy V1 stream from `/api/v1/ws`: V1 line and score changes, plus V2 price changes
 * unless `v2Prices` is false. New integrations should use the V2 streams.
 */
export class V1Stream extends ReconnectingStream<V1StreamMessage> {
  /** @internal */
  constructor(transport: Transport, params: V1StreamParams = {}, options: StreamOptions = {}) {
    super(
      transport,
      "/api/v1/ws",
      [
        ["affiliate_ids", q.csv(params.affiliateIds)],
        ["sport_ids", q.csv(params.sportIds)],
        ["event_ids", q.csv(params.eventIds)],
        ["date", q.date(params.date)],
        ["v2_prices", params.v2Prices === false ? "0" : undefined],
        ["usage_frames", usageFrames(options.usageFrames)],
      ],
      options,
    );
  }

  /** @internal */
  protected handleFrame(frame: Record<string, unknown>): V1StreamMessage | null {
    return envelope(frame, this.includeHeartbeats) as V1StreamMessage | null;
  }
}

/** A subscription on the multiplexed stream. */
export interface Subscription {
  /** The subscription's id. Every frame for it carries this id. */
  readonly id: string;
  readonly channel: Channel;
  /** Ends the subscription. */
  unsubscribe(): void;
  /** Asks for a fresh snapshot. It arrives as `snapshot` frames, then `snapshot_complete`. */
  snapshot(params?: SubscriptionParams): void;
  /** Asks for a fresh snapshot after a gap, while live updates continue. */
  resync(params?: SubscriptionParams): void;
}

interface Registered {
  readonly id: string;
  readonly channel: Channel;
  readonly params: SubscriptionParams;
  /** Set until the server answers the first subscribe. */
  pending: {
    resolve(subscription: Subscription): void;
    reject(error: unknown): void;
    timer: ReturnType<typeof setTimeout>;
  } | null;
  /** The last `sub_sequence` seen, for gap detection. */
  lastSubSequence: number;
  /** The last play sequence seen per event, for lossless replay after a reconnect. */
  playCursors: Map<string, number>;
}

const WIRE_NAMES: Readonly<Record<keyof SubscriptionParams, string>> = {
  sportIds: "sport_ids",
  eventIds: "event_ids",
  marketIds: "market_ids",
  affiliateIds: "affiliate_ids",
  mainLine: "main_line",
  includeLive: "include_live",
  excludeLiquidityOnly: "exclude_liquidity_only",
  excludeAlternatesAffiliateIds: "exclude_alternates_affiliate_ids",
  snapshot: "snapshot",
  date: "date",
  offset: "offset",
  participantIds: "participant_ids",
  participantType: "participant_type",
  hideNoMarkets: "hide_no_markets",
  eventStatus: "event_status",
  excludeStatus: "exclude_status",
  limit: "limit",
  beforeSequence: "before_sequence",
  afterSequence: "after_sequence",
  resume: "resume",
};

const CHANNELS: readonly string[] = ["markets", "scores", "plays", "stats", "live", "futures"];
const MAX_RESUME_EVENTS = 256;
const DEFAULT_SUBSCRIBE_TIMEOUT_MS = 30_000;

/** Takes the callbacks of a subscribe that is still waiting for its answer, if there is one. */
function takePending(registered: Registered): Registered["pending"] {
  const pending = registered.pending;
  if (pending !== null) {
    clearTimeout(pending.timer);
    registered.pending = null;
  }
  return pending;
}

function wireParams(params: SubscriptionParams): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(params)) {
    if (value === undefined || value === null) {
      continue;
    }
    const wire = WIRE_NAMES[name as keyof SubscriptionParams];
    if (wire === undefined) {
      throw new InvalidArgumentError(`unknown subscription parameter ${JSON.stringify(name)}`);
    }
    if (name === "date") {
      out[wire] = q.date(value as SubscriptionParams["date"]);
    } else if (name === "offset") {
      out[wire] = String(value);
    } else {
      out[wire] = value;
    }
  }
  return out;
}

/**
 * The multiplexed stream from `/api/v2/ws`: several subscriptions over one connection.
 *
 * ```ts
 * const stream = client.stream.multiplexed();
 * await stream.subscribe("markets", { sportIds: [4], date: "2026-12-06", snapshot: true });
 * for await (const frame of stream) {
 *   if (frame.type === "snapshot" && frame.snapshot_type === "events") {
 *     console.log(frame.data.events?.length, "events");
 *   } else if (frame.type === "delta" && frame.kind === "market_price") {
 *     console.log(frame.data.data.line, frame.data.data.price);
 *   }
 * }
 * ```
 *
 * After a reconnect the stream subscribes again by itself. A `plays` subscription with
 * `eventIds` resumes from the last play it delivered, so no play is lost.
 */
export class MultiplexedStream extends ReconnectingStream<MultiplexedStreamMessage> {
  readonly #subscriptions = new Map<string, Registered>();
  readonly #onGap: MultiplexedStreamOptions["onGap"];
  readonly #subscribeTimeoutMs: number;
  #nextId = 1;
  #lastDeltaId: string | null = null;

  /** @internal */
  constructor(transport: Transport, options: MultiplexedStreamOptions = {}) {
    // Checked before the base class starts connecting.
    const subscribeTimeoutMs = positive(
      (options as MultiplexedStreamOptions | null)?.subscribeTimeoutMs,
      "subscribeTimeoutMs",
      DEFAULT_SUBSCRIBE_TIMEOUT_MS,
    );
    super(transport, "/api/v2/ws", [["usage_frames", usageFrames(options?.usageFrames)]], options);
    this.#onGap = options.onGap;
    this.#subscribeTimeoutMs = subscribeTimeoutMs;
  }

  /**
   * The newest position in the market delta feed that the stream has seen. After a reconnect,
   * pass it to `client.markets.delta({ lastId })` to fetch the price changes you missed.
   */
  get lastDeltaId(): string | null {
    return this.#lastDeltaId;
  }

  /** The ids of the current subscriptions. */
  get subscriptionIds(): string[] {
    return [...this.#subscriptions.keys()];
  }

  /**
   * Subscribes to a channel. Resolves when the server accepts, and rejects with a
   * `StreamActionError` when it refuses, for example because the plan lacks the channel, or
   * when no answer arrives within `subscribeTimeoutMs`.
   *
   * @param channel - `markets`, `scores`, `plays`, `stats`, `live` or `futures`.
   * @param params - Filters, and `snapshot: true` to receive the current state first.
   * @param options - `id` names the subscription; one is made up when you leave it out.
   */
  subscribe(
    channel: Channel,
    params: SubscriptionParams = {},
    options: { id?: string } = {},
  ): Promise<Subscription> {
    if (!CHANNELS.includes(channel)) {
      return Promise.reject(
        new InvalidArgumentError(`channel must be one of ${CHANNELS.join(", ")}`),
      );
    }
    if (this.state === "closed") {
      return Promise.reject(
        new StreamActionError("The stream is closed", null, options.id ?? null),
      );
    }
    let id = options.id;
    if (id === undefined) {
      do {
        id = `${channel}-${this.#nextId++}`;
      } while (this.#subscriptions.has(id));
    } else if (typeof id !== "string" || id === "") {
      return Promise.reject(new InvalidArgumentError("id must be a non-empty string"));
    } else if (this.#subscriptions.has(id)) {
      return Promise.reject(
        new StreamActionError(
          `A subscription with id ${JSON.stringify(id)} already exists`,
          "duplicate_id",
          id,
        ),
      );
    }
    try {
      wireParams(params);
    } catch (error) {
      return Promise.reject(error);
    }
    const registered: Registered = {
      id,
      channel,
      params: { ...params },
      pending: null,
      lastSubSequence: 0,
      playCursors: new Map(),
    };
    this.#subscriptions.set(id, registered);
    const promise = new Promise<Subscription>((resolve, reject) => {
      const timer = setTimeout(() => this.#subscribeTimedOut(registered), this.#subscribeTimeoutMs);
      registered.pending = { resolve, reject, timer };
    });
    this.#sendSubscribe(registered, false);
    return promise;
  }

  #subscribeTimedOut(registered: Registered): void {
    const pending = takePending(registered);
    if (pending === null) {
      return;
    }
    if (this.#subscriptions.get(registered.id) === registered) {
      this.#subscriptions.delete(registered.id);
      // The server may have taken the subscribe without answering, so take it back.
      this.sendJson({ action: "unsubscribe", id: registered.id });
    }
    pending.reject(
      new StreamActionError(
        `The server did not answer the subscribe within ${this.#subscribeTimeoutMs} ms`,
        null,
        registered.id,
      ),
    );
  }

  /** Ends a subscription. Does nothing when the id is not subscribed. */
  unsubscribe(id: string): void {
    const registered = this.#subscriptions.get(id);
    if (registered === undefined) {
      return;
    }
    this.#subscriptions.delete(id);
    takePending(registered)?.reject(
      new StreamActionError("The subscription was cancelled", null, id),
    );
    this.sendJson({ action: "unsubscribe", id });
  }

  /**
   * Asks for a fresh snapshot of a subscription. The answer arrives in the stream as `snapshot`
   * frames followed by `snapshot_complete`, or as a `snapshot_error`.
   *
   * @param params - Overrides for this snapshot alone. The live filters stay as subscribed.
   */
  snapshot(id: string, params?: SubscriptionParams): void {
    this.#action("snapshot", id, params);
  }

  /**
   * Asks for a fresh snapshot after a suspected gap, while live updates continue. The answer
   * ends with a `resync_ack` frame. Plans limit how often this may be called.
   */
  resync(id: string, params?: SubscriptionParams): void {
    this.#action("resync", id, params);
  }

  /** Asks for a usage message now. The server allows one request every 5 seconds. */
  requestUsage(): void {
    if (!this.sendJson({ action: "usage" })) {
      throw new StreamActionError("The stream is not connected", null, null);
    }
  }

  #action(action: "snapshot" | "resync", id: string, params: SubscriptionParams | undefined): void {
    if (!this.#subscriptions.has(id)) {
      throw new StreamActionError(
        `There is no subscription with id ${JSON.stringify(id)}`,
        "not_found",
        id,
      );
    }
    const message: Record<string, unknown> = { action, id };
    if (params !== undefined) {
      message["params"] = wireParams(params);
    }
    if (!this.sendJson(message)) {
      throw new StreamActionError("The stream is not connected", null, id);
    }
  }

  #sendSubscribe(registered: Registered, afterReconnect: boolean): void {
    let params = registered.params;
    if (afterReconnect && registered.channel === "plays") {
      // Lossless replay needs a position for every subscribed event.
      const events = params.eventIds ?? [];
      const complete =
        events.length > 0 &&
        events.length <= MAX_RESUME_EVENTS &&
        events.every((event) => registered.playCursors.has(event));
      if (complete) {
        const plays: Record<string, number> = {};
        for (const event of events) {
          plays[event] = registered.playCursors.get(event) as number;
        }
        const { snapshot: _s, beforeSequence: _b, afterSequence: _a, resume: _r, ...rest } = params;
        params = { ...rest, resume: { plays } };
      }
    }
    registered.lastSubSequence = 0;
    this.sendJson({
      action: "subscribe",
      id: registered.id,
      channel: registered.channel,
      params: wireParams(params),
    });
  }

  #handle(registered: Registered): Subscription {
    const id = registered.id;
    return {
      id,
      channel: registered.channel,
      unsubscribe: () => this.unsubscribe(id),
      snapshot: (params) => this.snapshot(id, params),
      resync: (params) => this.resync(id, params),
    };
  }

  /** @internal */
  protected override onConnected(reconnected: boolean): void {
    for (const registered of this.#subscriptions.values()) {
      this.#sendSubscribe(registered, reconnected);
    }
  }

  /** @internal */
  protected override onEnded(error: unknown): void {
    for (const registered of this.#subscriptions.values()) {
      takePending(registered)?.reject(
        error ?? new StreamActionError("The stream was closed", null, registered.id),
      );
    }
    this.#subscriptions.clear();
  }

  /** @internal */
  protected handleFrame(frame: Record<string, unknown>): MultiplexedStreamMessage | null {
    const message = envelope(frame, this.includeHeartbeats);
    if (message === null) {
      return null;
    }
    const type = message["type"];
    const id = typeof message["id"] === "string" ? message["id"] : null;
    const registered = id === null ? undefined : this.#subscriptions.get(id);
    if (typeof message["delta_last_id"] === "string" && message["delta_last_id"] !== "") {
      this.#lastDeltaId = message["delta_last_id"];
    }
    if (type === "delta") {
      const inner = isObject(message["data"]) ? message["data"] : undefined;
      const meta = inner !== undefined && isObject(inner["meta"]) ? inner["meta"] : undefined;
      if (typeof meta?.["type"] === "string") {
        message["kind"] = meta["type"];
      }
      if (registered !== undefined) {
        const subSequence = message["sub_sequence"];
        if (typeof subSequence === "number") {
          const expected = registered.lastSubSequence + 1;
          if (
            registered.lastSubSequence > 0 &&
            subSequence !== expected &&
            this.#onGap !== undefined
          ) {
            try {
              this.#onGap({ id: registered.id, expected, received: subSequence });
            } catch {
              // The callback's own problem.
            }
          }
          registered.lastSubSequence = subSequence;
        }
        if (message["kind"] === "play" && inner !== undefined && isObject(inner["data"])) {
          const event = inner["data"]["event_id"];
          const sequence = inner["data"]["sequence"];
          if (typeof event === "string" && typeof sequence === "number" && sequence > 0) {
            const known = registered.playCursors.get(event) ?? 0;
            if (sequence > known) {
              registered.playCursors.set(event, sequence);
            }
          }
        }
      }
    } else if (type === "subscribed" && registered !== undefined) {
      registered.lastSubSequence = 0;
      takePending(registered)?.resolve(this.#handle(registered));
    } else if (type === "error" && registered?.pending) {
      // The server refused the subscription.
      this.#subscriptions.delete(registered.id);
      takePending(registered)?.reject(
        new StreamActionError(
          typeof message["message"] === "string"
            ? message["message"]
            : "The subscription was refused",
          typeof message["code"] === "string" ? message["code"] : null,
          registered.id,
        ),
      );
    } else if (type === "unsubscribed" && registered !== undefined) {
      // The server removed it, for example after a failed first snapshot.
      this.#subscriptions.delete(registered.id);
    } else if (
      type === "resume_complete" &&
      registered !== undefined &&
      isObject(message["cursors"])
    ) {
      for (const [event, sequence] of Object.entries(message["cursors"])) {
        if (typeof sequence === "number" && sequence > (registered.playCursors.get(event) ?? 0)) {
          registered.playCursors.set(event, sequence);
        }
      }
    }
    return message as unknown as MultiplexedStreamMessage;
  }
}

/** The WebSocket streams. Reach it as `client.stream`. */
export class Streams {
  readonly #transport: Transport;

  /** @internal */
  constructor(transport: Transport) {
    this.#transport = transport;
  }

  /**
   * Opens the markets stream: one message per price change, filtered by the parameters.
   * WebSocket access needs an Ultra plan or higher.
   */
  markets(params?: MarketsStreamParams, options?: StreamOptions): MarketsStream {
    return new MarketsStream(this.#transport, params, options);
  }

  /**
   * Opens the multiplexed stream, which carries `markets`, `scores`, `plays`, `stats`, `live`
   * and `futures` subscriptions over one connection, with snapshots.
   */
  multiplexed(options?: MultiplexedStreamOptions): MultiplexedStream {
    return new MultiplexedStream(this.#transport, options);
  }

  /** Opens the legacy V1 stream. New integrations should use `markets()` or `multiplexed()`. */
  v1(params?: V1StreamParams, options?: StreamOptions): V1Stream {
    return new V1Stream(this.#transport, params, options);
  }
}
