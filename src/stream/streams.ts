import { InvalidArgumentError, isObject, stringField } from "../core/errors.js";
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
  ResumeFailure,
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

/**
 * Live price changes from `/api/v2/ws/markets`, one message per changed price.
 *
 * ```ts
 * const stream = client.stream.markets({ sportIds: [4], marketIds: [1, 2, 3], mainLine: true });
 * for await (const message of stream) {
 *   if (message.type === "market_price") {
 *     const price = message.data.closed_at ? "closed" : message.data.price;
 *     console.log(message.data.event_id, message.data.line, price);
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
        ["usage_frames", usageFrames(options?.usageFrames)],
      ],
      options,
    );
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
        ["usage_frames", usageFrames(options?.usageFrames)],
      ],
      options,
    );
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
  /** The parameters as given, less a `resume` that the stream gave up on. */
  params: SubscriptionParams;
  /** Set until the server answers the first subscribe. */
  pending: {
    resolve(subscription: Subscription): void;
    reject(error: unknown): void;
    timer: ReturnType<typeof setTimeout>;
  } | null;
  /** The last `sub_sequence` seen, for gap detection. */
  lastSubSequence: number;
  /** The last play sequence seen per event, for a replay after a reconnect. */
  playCursors: Map<string, number>;
  /** The positions of the replay asked for on this connection, until it completes or ends. */
  resuming: Record<string, number> | null;
  /** Replays of this subscription in a row that ended without completing or progressing. */
  resumeFailures: number;
  /** A replay given up on, reported when the subscription is live again. */
  failure: ResumeFailure | null;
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
/** A replay that does not complete this many times in a row is given up. */
const MAX_RESUME_FAILURES = 2;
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

/** Moves the play cursor of an event forward, never back. */
function advance(registered: Registered, event: unknown, sequence: unknown): void {
  if (
    typeof event === "string" &&
    typeof sequence === "number" &&
    sequence > (registered.playCursors.get(event) ?? 0)
  ) {
    registered.playCursors.set(event, sequence);
  }
}

/**
 * Stops asking for a replay. A `resume` from the caller goes, and its events stay the filter. The
 * positions go too, so that a later reconnect does not ask for the same replay again.
 */
function giveUpResume(registered: Registered): void {
  const { resume, ...rest } = registered.params;
  registered.params =
    resume !== undefined && rest.eventIds === undefined
      ? { ...rest, eventIds: Object.keys(resume.plays) }
      : rest;
  registered.playCursors.clear();
  registered.resuming = null;
  registered.resumeFailures = 0;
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
 *     const update = frame.data.data;
 *     console.log(update.line, update.closed_at ? "closed" : update.price);
 *   }
 * }
 * ```
 *
 * After a reconnect the stream subscribes again by itself. A `plays` subscription resumes from
 * the last play it delivered for each of its events. When the server cannot replay the plays it
 * missed, the stream gives up on that replay and calls `onResumeFailed` once the subscription is
 * live again.
 */
export class MultiplexedStream extends ReconnectingStream<MultiplexedStreamMessage> {
  readonly #subscriptions = new Map<string, Registered>();
  readonly #onGap: MultiplexedStreamOptions["onGap"];
  readonly #onResumeFailed: MultiplexedStreamOptions["onResumeFailed"];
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
    this.#onResumeFailed = options.onResumeFailed;
    this.#subscribeTimeoutMs = subscribeTimeoutMs;
  }

  /**
   * The newest market delta position the stream has seen on any message, such as a delta,
   * `snapshot_complete` or `resume_complete`. It is only a recent position in the feed and can be
   * past changes you have not received, so do not resume `client.markets.delta()` from it. Keep
   * your own checkpoint: https://docs.therundown.io/api-reference/v2/websocket#catch-up-on-every-change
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
  async subscribe(
    channel: Channel,
    params: SubscriptionParams = {},
    options: { id?: string } = {},
  ): Promise<Subscription> {
    if (!CHANNELS.includes(channel)) {
      throw new InvalidArgumentError(`channel must be one of ${CHANNELS.join(", ")}`);
    }
    if (this.state === "closed") {
      throw new StreamActionError("The stream is closed", null, options.id ?? null);
    }
    let id = options.id;
    if (id === undefined) {
      do {
        id = `${channel}-${this.#nextId++}`;
      } while (this.#subscriptions.has(id));
    } else if (typeof id !== "string" || id === "") {
      throw new InvalidArgumentError("id must be a non-empty string");
    } else if (this.#subscriptions.has(id)) {
      throw new StreamActionError(
        `A subscription with id ${JSON.stringify(id)} already exists`,
        "duplicate_id",
        id,
      );
    }
    wireParams(params);
    const registered: Registered = {
      id,
      channel,
      params: { ...params },
      pending: null,
      lastSubSequence: 0,
      playCursors: new Map(),
      resuming: null,
      resumeFailures: 0,
      failure: null,
    };
    this.#subscriptions.set(id, registered);
    const answer = new Promise<Subscription>((resolve, reject) => {
      const timer = setTimeout(() => {
        // The server may have taken the subscribe without answering, so take it back.
        this.#cancel(
          registered,
          `The server did not answer the subscribe within ${this.#subscribeTimeoutMs} ms`,
        );
      }, this.#subscribeTimeoutMs);
      registered.pending = { resolve, reject, timer };
    });
    this.#sendSubscribe(registered);
    return answer;
  }

  /** Forgets a subscription. A subscribe that waits for its answer gets the error. */
  #remove(registered: Registered, problem: string, code: string | null = null): void {
    this.#subscriptions.delete(registered.id);
    takePending(registered)?.reject(new StreamActionError(problem, code, registered.id));
  }

  #cancel(registered: Registered, problem: string): void {
    this.#remove(registered, problem);
    this.sendJson({ action: "unsubscribe", id: registered.id });
  }

  /** Ends a subscription. Does nothing when the id is not subscribed. */
  unsubscribe(id: string): void {
    const registered = this.#subscriptions.get(id);
    if (registered !== undefined) {
      this.#cancel(registered, "The subscription was cancelled");
    }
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

  #sendSubscribe(registered: Registered): void {
    let params = registered.params;
    if (registered.channel === "plays" && registered.playCursors.size > 0) {
      // A replay needs a position for every subscribed event: for each, the later of the one the
      // caller passed and the last play delivered, so that a replay cut short resumes from where
      // it got to. Before any play, the caller's own parameters go as they are.
      const given = params.resume?.plays ?? {};
      const events = params.eventIds ?? Object.keys(given);
      const plays: Record<string, number> = {};
      for (const event of events) {
        plays[event] = Math.max(registered.playCursors.get(event) ?? 0, given[event] ?? 0);
      }
      const complete =
        events.length > 0 &&
        events.length <= MAX_RESUME_EVENTS &&
        events.every((event) => (plays[event] as number) > 0);
      if (complete) {
        const { snapshot: _s, beforeSequence: _b, afterSequence: _a, resume: _r, ...rest } = params;
        params = { ...rest, resume: { plays } };
      }
    }
    registered.resuming =
      registered.channel === "plays" && params.resume !== undefined
        ? { ...params.resume.plays }
        : null;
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
  protected override onConnected(): void {
    for (const registered of this.#subscriptions.values()) {
      this.#sendSubscribe(registered);
    }
  }

  /** @internal */
  protected override onDisconnected(reason: string): void {
    // A close the server plans says nothing about a replay. Any other end counts against every
    // replay still under way: the close names no subscription, and its reason
    // (`resume_failed:reconnect_and_retry`) does not always reach the client.
    const planned =
      reason.endsWith(":reconnect_normally") ||
      reason.startsWith("server_draining") ||
      reason.startsWith("server_shutdown");
    for (const registered of this.#subscriptions.values()) {
      const cursors = registered.resuming;
      if (cursors === null) {
        continue;
      }
      // The replay ended with the connection, so an attempt that does not connect cannot count.
      registered.resuming = null;
      if (planned) {
        continue;
      }
      // A replay that delivered plays made progress, and the next one starts from there.
      const progressed = Object.entries(cursors).some(
        ([event, sequence]) => (registered.playCursors.get(event) ?? 0) > sequence,
      );
      registered.resumeFailures = progressed ? 0 : registered.resumeFailures + 1;
      if (registered.resumeFailures >= MAX_RESUME_FAILURES) {
        giveUpResume(registered);
        // Reported once the subscription is live again, so that a catch-up from REST misses
        // nothing that the new subscription does not deliver.
        registered.failure = { id: registered.id, cursors };
      }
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
  protected override handleFrame(
    message: Record<string, unknown>,
  ): MultiplexedStreamMessage | null {
    const delivered = super.handleFrame(message);
    if (delivered === null) {
      return null;
    }
    this.#lastDeltaId = stringField(message, "delta_last_id") ?? this.#lastDeltaId;
    const { type, data } = message;
    if (type === "delta" && isObject(data)) {
      const kind = stringField(data["meta"], "type");
      if (kind !== null) {
        message["kind"] = kind;
      }
    }
    const registered = this.#subscriptions.get(message["id"] as string);
    if (registered === undefined) {
      return delivered;
    }
    if (type === "delta") {
      this.#checkSequence(registered, message["sub_sequence"]);
      const play = isObject(data) && message["kind"] === "play" ? data["data"] : undefined;
      if (isObject(play)) {
        advance(registered, play["event_id"], play["sequence"]);
      }
    } else if (type === "subscribed") {
      takePending(registered)?.resolve(this.#handle(registered));
      const failure = registered.failure;
      if (failure !== null) {
        registered.failure = null;
        this.callback(() => this.#onResumeFailed?.(failure));
      }
    } else if (type === "unsubscribed" || (type === "error" && registered.pending !== null)) {
      // The server ended it, for example after a failed first snapshot, or refused it.
      const problem = stringField(message, "message") ?? "The subscription was refused";
      this.#remove(registered, problem, stringField(message, "code"));
    } else if (type === "resume_complete") {
      registered.resuming = null;
      registered.resumeFailures = 0;
      if (isObject(message["cursors"])) {
        for (const [event, sequence] of Object.entries(message["cursors"])) {
          advance(registered, event, sequence);
        }
      }
    }
    return delivered;
  }

  /** Reports a gap in the numbers that the server gives the updates of a subscription. */
  #checkSequence(registered: Registered, received: unknown): void {
    if (typeof received !== "number") {
      return;
    }
    const expected = registered.lastSubSequence + 1;
    if (expected > 1 && received !== expected) {
      this.callback(() => this.#onGap?.({ id: registered.id, expected, received }));
    }
    registered.lastSubSequence = received;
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
