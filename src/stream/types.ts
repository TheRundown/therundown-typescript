import type { EventsResponse, FuturesEventsResponse, PlaysResponse } from "../models.js";
import type { DateInput } from "../core/query.js";
import type {
  GameStatsUpdate,
  MarketPriceUpdate,
  PlayUpdate,
  ScoreUpdate,
  StreamHeartbeat,
  StreamUsage,
  V1LineUpdate,
} from "./payloads.js";

// ---------------------------------------------------------------------------
// Messages in the `{ meta, data }` envelope
// ---------------------------------------------------------------------------

/** The `meta` object of a stream message. */
export interface StreamMeta<Type extends string = string> {
  /** What the message carries. */
  type: Type;
  /** The API version of the payload, such as `v2`. Left out on heartbeat and usage messages. */
  version?: string;
  /** When the server produced the message, in Unix seconds. */
  timestamp?: number;
  /**
   * The same in Unix milliseconds. Compare it with your clock to see whether your program keeps
   * up. Left out on heartbeat and usage messages.
   */
  timestamp_ms?: number;
}

/**
 * A message in the API's `{ meta, data }` envelope. The SDK copies `meta.type` to `type` so that
 * a `switch (message.type)` narrows the type of `data`.
 */
export interface StreamMessage<Type extends string, Data> {
  /** A copy of `meta.type`, added by the SDK. */
  type: Type;
  meta: StreamMeta<Type>;
  data: Data;
}

/** One price change. */
export type MarketPriceMessage = StreamMessage<"market_price", MarketPriceUpdate>;
/** A score, clock or status change. */
export type ScoreMessage = StreamMessage<"score", ScoreUpdate>;
/** One play. */
export type PlayMessage = StreamMessage<"play", PlayUpdate>;
/** Box-score statistics that changed. */
export type GameStatsMessage = StreamMessage<"game_stats", GameStatsUpdate>;
/** The keep-alive the server sends every 15 seconds. Delivered when `includeHeartbeats` is set. */
export type HeartbeatMessage = StreamMessage<"heartbeat", StreamHeartbeat>;
/** Data point usage for the key. Never billed. */
export type UsageMessage = StreamMessage<"usage", StreamUsage>;
/**
 * The server may have missed some price updates. The connection stays open. Load the current
 * prices over REST. To get every change, read `markets.delta()` from your checkpoint; this stream
 * carries no cursor. Fields the server adds later are kept.
 */
export type ResyncHintMessage = StreamMessage<
  "resync_hint",
  {
    /** What happened, for example `history_tail_gap`. */
    code?: string;
    /** A short reason, for example `queue_overflow`. */
    reason?: string;
    message?: string;
  }
>;

/**
 * An error the server reports on a stream. On the multiplexed stream `id` names the subscription
 * the error is about; an error with no `id` concerns the whole connection.
 */
export interface StreamErrorFrame {
  type: "error";
  /** The subscription the error is about. Left out for connection-level errors. */
  id?: string;
  /** A machine-readable code such as `forbidden`, `duplicate_id` or `buffer_overflow`. */
  code?: string;
  message?: string;
  sequence?: number;
}

/** What the markets stream (`/api/v2/ws/markets`) delivers. */
export type MarketsStreamMessage =
  MarketPriceMessage | UsageMessage | HeartbeatMessage | ResyncHintMessage | StreamErrorFrame;

/**
 * A legacy V1 line change. `type` is the line family, such as `moneyline`, `spread_live` or
 * `total_first_half_live`, and is not one of the other message types.
 */
export interface V1LineMessage {
  /** The line family, copied from `meta.type`. */
  type: string;
  meta: StreamMeta;
  data: V1LineUpdate;
}

/**
 * What the V1 stream (`/api/v1/ws`) delivers. Narrow the known types first; whatever is left is
 * a {@link V1LineMessage}, which {@link isV1LineMessage} also tests for.
 */
export type V1StreamMessage =
  | ScoreMessage
  | MarketPriceMessage
  | UsageMessage
  | HeartbeatMessage
  | StreamErrorFrame
  | V1LineMessage;

const NOT_A_V1_LINE = new Set(["score", "market_price", "usage", "heartbeat", "error"]);

/** True when a V1 stream message is a line change (moneyline, spread, total and their variants). */
export function isV1LineMessage(message: V1StreamMessage): message is V1LineMessage {
  return !NOT_A_V1_LINE.has(message.type);
}

// ---------------------------------------------------------------------------
// The multiplexed stream
// ---------------------------------------------------------------------------

/** A channel of the multiplexed stream. `live` carries scores with game state, plays and stats. */
export type Channel = "markets" | "scores" | "plays" | "stats" | "live" | "futures";

/**
 * Filters and options for a subscription. Each field notes the channels that read it; a channel
 * ignores the rest. Names are camelCase here and sent in the API's snake_case.
 */
export interface SubscriptionParams {
  /** Sport IDs. All channels. */
  sportIds?: readonly number[];
  /** Event IDs. All channels. Required for a `plays` snapshot. */
  eventIds?: readonly string[];
  /**
   * Market IDs. `markets` and `futures`. On `markets`, a pre-game ID also matches its in-play
   * twin (1, 2, 3 also match 41, 42, 43) unless `includeLive` is false.
   */
  marketIds?: readonly number[];
  /** Sportsbook IDs. `markets` and `futures`. */
  affiliateIds?: readonly number[];
  /** Deliver main lines only. `markets` and `futures`. */
  mainLine?: boolean;
  /** Set false to stop pre-game market IDs from also matching their in-play twins. `markets`. */
  includeLive?: boolean;
  /** Skip updates where the size changed and the price did not. `markets` and `futures`. */
  excludeLiquidityOnly?: boolean;
  /**
   * Sportsbook IDs whose alternate-line updates are skipped while that book has an open main
   * line for the same market. `markets`.
   */
  excludeAlternatesAffiliateIds?: readonly number[];
  /**
   * Ask for the current state before live updates start. All channels except `stats`, which has
   * no snapshot. Needs a bounded scope: `eventIds`, or `sportIds` with `date`.
   */
  snapshot?: boolean;
  /** The day a snapshot covers when `eventIds` is not given. `markets`, `scores` and `live`. */
  date?: DateInput;
  /**
   * Minutes behind UTC for `date`, such as 300 for US Eastern standard time. `markets`, `scores`
   * and `live`.
   */
  offset?: number | string;
  /** Participant IDs to keep in a snapshot. `markets`. */
  participantIds?: readonly number[];
  /** Participant type to keep in a snapshot: `TYPE_TEAM`, `TYPE_PLAYER` or `TYPE_RESULT`. */
  participantType?: string;
  /** Leave events with no matching markets out of a snapshot. `markets`. */
  hideNoMarkets?: boolean;
  /** Event statuses to keep in a snapshot. `markets`, `scores` and `live`. */
  eventStatus?: string;
  /** Event statuses to leave out of a snapshot. `markets`, `scores` and `live`. */
  excludeStatus?: string;
  /** The most plays per event in a play snapshot, up to 500. `plays` and `live`. */
  limit?: number;
  /** Return plays before this sequence in a play snapshot. `plays` and `live`. */
  beforeSequence?: number;
  /** Return plays after this sequence in a play snapshot. `plays` and `live`. */
  afterSequence?: number;
  /**
   * Replay plays missed since a known position: a map of event ID to the last play `sequence`
   * you processed. `plays`. Cannot be combined with `snapshot`, `beforeSequence` or
   * `afterSequence`. Without `eventIds`, these events are the subscription's events. After a
   * reconnect the SDK fills this in for you, and it gives up on a replay that the server cannot
   * send: see `onResumeFailed`.
   */
  resume?: { plays: Readonly<Record<string, number>> };
}

/** The server accepted a subscription. */
export interface SubscribedFrame {
  type: "subscribed";
  id: string;
  message?: string;
  sequence?: number;
  /** The sportsbook IDs applied for `excludeAlternatesAffiliateIds`, when it was requested. */
  exclude_alternates_affiliate_ids?: number[];
}

/** The server removed a subscription, after `unsubscribe()` or a failed first snapshot. */
export interface UnsubscribedFrame {
  type: "unsubscribed";
  id: string;
  message?: string;
}

interface SnapshotBase {
  type: "snapshot";
  id: string;
  sequence?: number;
  channel?: Channel | (string & {});
  /**
   * A position in the market delta feed taken before the snapshot was read, the lowest of the
   * parts sent so far. A later part can lower it, so take your checkpoint from `snapshot_complete`.
   */
  delta_last_id?: string;
  /** The filters the server applied. */
  scope?: Record<string, unknown>;
}

/** A snapshot of events with their scores and, on `markets`, their prices. */
export interface EventsSnapshotFrame extends SnapshotBase {
  snapshot_type: "events";
  data: EventsResponse;
}

/** A snapshot of the plays of one event. */
export interface PlaysSnapshotFrame extends SnapshotBase {
  snapshot_type: "plays";
  /** How many plays the snapshot holds and the range of their sequences. */
  cursor?: { count?: number; oldest_sequence?: number; newest_sequence?: number };
  data: PlaysResponse;
}

/** A snapshot of futures competitions. */
export interface FuturesSnapshotFrame extends SnapshotBase {
  snapshot_type: "futures";
  data: FuturesEventsResponse;
}

/** The current state for a subscription. `snapshot_type` tells which shape `data` has. */
export type SnapshotFrame = EventsSnapshotFrame | PlaysSnapshotFrame | FuturesSnapshotFrame;

/** Every snapshot frame for a request has been sent. Live updates follow. */
export interface SnapshotCompleteFrame {
  type: "snapshot_complete";
  id: string;
  sequence?: number;
  channel?: Channel | (string & {});
  /**
   * The lowest position in the market delta feed taken before the snapshot was read. Once you
   * have applied the whole snapshot, it is a checkpoint for `markets.delta()`.
   */
  delta_last_id?: string;
  message?: string;
}

/**
 * A snapshot could not be produced. `code` says why, for example `missing_snapshot_params`,
 * `snapshot_rate_limited` or `resync_cooldown`.
 */
export interface SnapshotErrorFrame {
  type: "snapshot_error";
  id: string;
  code?: string;
  message?: string;
  sequence?: number;
}

/** A `resync()` snapshot has been delivered. The live updates continue. */
export interface ResyncAckFrame {
  type: "resync_ack";
  id: string;
  message?: string;
  sequence?: number;
}

/**
 * The server may have missed some price updates on a `markets` or `futures` subscription. The
 * connection stays open. Call `resync(id)` for its current prices, or load them over REST if the
 * server refuses with `resync_cooldown`. To get every change, read `markets.delta()` from your
 * checkpoint. This is not a skipped `sub_sequence`, which `onGap` reports. Fields the server adds
 * later are kept.
 */
export interface ResyncHintFrame {
  type: "resync_hint";
  /** The subscription the hint is about. */
  id: string;
  /** What happened, for example `history_tail_gap`. */
  code?: string;
  message?: string;
  sequence?: number;
}

/** A play replay requested with `resume` has caught up. Live plays follow. */
export interface ResumeCompleteFrame {
  type: "resume_complete";
  id: string;
  sequence?: number;
  /** For each event, the highest play sequence that was replayed. */
  cursors?: Record<string, number>;
}

interface DeltaOf<Kind extends string, Data> {
  type: "delta";
  /**
   * What the update carries. A copy of `data.meta.type`, added by the SDK so that a
   * `switch (frame.kind)` narrows the type of `data.data`.
   */
  kind: Kind;
  /** The subscription this update belongs to. */
  id: string;
  /** A counter across the whole connection. Use `sub_sequence`, not this, to detect gaps. */
  sequence?: number;
  /** A counter for this subscription that goes up by one per update, starting at 1. */
  sub_sequence?: number;
  /**
   * A recent position in the market delta feed when this update was sent. It is not this
   * update's own position and can be past changes you have not received, so do not resume
   * `markets.delta()` from it: keep a checkpoint instead. On `score`, `play` and `game_stats`
   * deltas it is still a markets delta position, not a play or stat cursor.
   */
  delta_last_id?: string;
  /** The update, in the API's `{ meta, data }` envelope. */
  data: { meta: StreamMeta<Kind>; data: Data };
}

/** A live update on a subscription. `kind` tells which shape `data.data` has. */
export type DeltaFrame =
  | DeltaOf<"market_price", MarketPriceUpdate>
  | DeltaOf<"score", ScoreUpdate>
  | DeltaOf<"play", PlayUpdate>
  | DeltaOf<"game_stats", GameStatsUpdate>;

/** What the multiplexed stream (`/api/v2/ws`) delivers. */
export type MultiplexedStreamMessage =
  | SubscribedFrame
  | UnsubscribedFrame
  | SnapshotFrame
  | SnapshotCompleteFrame
  | SnapshotErrorFrame
  | ResyncAckFrame
  | ResyncHintFrame
  | ResumeCompleteFrame
  | DeltaFrame
  | StreamErrorFrame
  | UsageMessage
  | HeartbeatMessage;

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------

/** The parts of a WebSocket the SDK uses. The `ws` package and the standard WebSocket both fit. */
export interface WebSocketLike {
  readonly readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  addEventListener(type: string, listener: (event: any) => void): void;
}

/**
 * A WebSocket constructor. Its second argument must accept `{ headers }`, as the `ws` package
 * and the WebSocket built into Node.js 22 and later do.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WebSocketConstructor = new (url: string, options?: any) => WebSocketLike;

/** How a stream reconnects after an unexpected close. */
export interface ReconnectOptions {
  /** The first wait, in milliseconds. Each later wait doubles. Defaults to 500. */
  initialDelayMs?: number;
  /** The longest wait, in milliseconds. Defaults to 30000. */
  maxDelayMs?: number;
  /**
   * How many connection attempts in a row may fail before the stream gives up and throws.
   * Defaults to 5 while the stream has never been open, and to no limit once it has been.
   */
  maxAttempts?: number;
}

/** Why a connection ended and what the stream does next. */
export interface StreamCloseInfo {
  /** The WebSocket close code, or 1006 when the connection dropped without one. */
  code: number;
  /** The close reason, such as `max_lifetime:reconnect_normally`. Empty when there is none. */
  reason: string;
  /** True when the stream is going to reconnect. */
  willReconnect: boolean;
  /** The wait before the next attempt, in milliseconds. */
  retryInMs: number | null;
}

/** Options shared by every stream. */
export interface StreamOptions {
  /**
   * Reconnect after an unexpected close. Defaults to true. Pass `false` to end the stream on
   * the first close, or an object to tune the waits.
   */
  reconnect?: boolean | ReconnectOptions;
  /**
   * End the connection and reconnect when no message, not even a heartbeat, arrives for this
   * long. Defaults to 45000. Set 0 to turn the check off.
   */
  heartbeatTimeoutMs?: number;
  /** Time allowed for a connection attempt, in milliseconds. Defaults to 15000. */
  connectTimeoutMs?: number;
  /**
   * How many messages may wait for your loop before the stream stops with a
   * `StreamBufferOverflowError`. Defaults to 65536.
   */
  maxBufferedMessages?: number;
  /** Deliver heartbeat messages too. They are hidden by default. */
  includeHeartbeats?: boolean;
  /**
   * Seconds between usage messages, from 15 to 3600, or 0 to turn them off. The multiplexed
   * stream sends them every 60 seconds unless told otherwise; the other streams send none.
   */
  usageFrames?: number;
  /** Closes the stream when aborted. */
  signal?: AbortSignal;
  /**
   * A WebSocket constructor to use instead of the one the SDK finds. It keeps its own defaults, so
   * the class of the `ws` package asks for compressed messages. The SDK turns that off when it
   * finds `ws` itself.
   */
  WebSocket?: WebSocketConstructor;
  /** Called each time a connection opens. `reconnected` is false for the first one. */
  onOpen?: (info: { reconnected: boolean }) => void;
  /** Called each time a connection ends, whether or not the stream reconnects. */
  onClose?: (info: StreamCloseInfo) => void;
}

/** Filters for the markets stream. Leave them all out to receive every game market update. */
export interface MarketsStreamParams {
  sportIds?: readonly number[];
  eventIds?: readonly string[];
  /**
   * Market IDs. A pre-game ID also matches its in-play twin (1, 2, 3 also match 41, 42, 43)
   * unless `includeLive` is false.
   */
  marketIds?: readonly number[];
  /** Sportsbook IDs. */
  affiliateIds?: readonly number[];
  /** Deliver main lines only. */
  mainLine?: boolean;
  /** Set false to stop pre-game market IDs from also matching their in-play twins. */
  includeLive?: boolean;
  /** Skip updates where the size changed and the price did not. */
  excludeLiquidityOnly?: boolean;
  /**
   * Sportsbook IDs whose alternate-line updates are skipped while that book has an open main
   * line for the same market.
   */
  excludeAlternatesAffiliateIds?: readonly number[];
}

/** Filters for the legacy V1 stream. */
export interface V1StreamParams {
  /** Sportsbook IDs. Include 0 to keep score messages when filtering by sportsbook. */
  affiliateIds?: readonly number[];
  /** Sport IDs. Applies to V1 messages. */
  sportIds?: readonly number[];
  eventIds?: readonly string[];
  /** Keep V1 line messages whose event date matches this day. */
  date?: DateInput;
  /** Set false to leave out the V2 `market_price` messages this stream also carries. */
  v2Prices?: boolean;
}

/** Options for the multiplexed stream. */
export interface MultiplexedStreamOptions extends StreamOptions {
  /**
   * Called when a subscription's `sub_sequence` skips, which means updates were missed. Call
   * `resync(id)` to get a fresh snapshot.
   */
  onGap?: (gap: { id: string; expected: number; received: number }) => void;
  /**
   * Called when the plays a `plays` subscription missed could not be replayed: twice in a row the
   * connection ended before the subscription's `resume_complete`, with no replayed play. The
   * server closes such a connection with `resume_failed:reconnect_and_retry`, but that reason
   * does not always arrive, so any end counts except the closes the server plans
   * (`server_draining`, `server_shutdown`, `…:reconnect_normally`). The stream then subscribes
   * it again without `resume`, with its events in `eventIds`, and calls this once that
   * subscribe's `subscribed` arrives. Plays after `cursors` may be missing: read them now, as
   * https://docs.therundown.io/api-reference/v2/websocket#when-a-plays-resume-fails describes.
   */
  onResumeFailed?: (failure: ResumeFailure) => void;
  /**
   * How long `subscribe()` waits for the server's answer, in milliseconds. When the time runs
   * out the subscription is dropped and `subscribe()` rejects. Defaults to 30000.
   */
  subscribeTimeoutMs?: number;
}

/** A `plays` subscription whose missed plays the server could not replay. */
export interface ResumeFailure {
  /** The subscription's id. */
  id: string;
  /** The last play `sequence` per event that the replay started from. */
  cursors: Readonly<Record<string, number>>;
}
