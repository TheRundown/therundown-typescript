// Compile-time checks only. This file is type-checked by `npm run typecheck` and never run.
import {
  TheRundown,
  type APIResult,
  type ClientOptions,
  type EventsResponse,
  type MarketsStreamMessage,
  type MultiplexedStreamMessage,
  type OddsFormat,
  type ParlayBookRequest,
  type ParlayLegRequest,
  type Play,
  type PlayerGameStatResponse,
  type RequestOptions,
  type ResponseInfo,
  type ResumeFailure,
  type ResyncHintFrame,
  type ResyncHintMessage,
  type V1StreamMessage,
} from "../src/index.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;

const client = new TheRundown({ apiKey: "test-key-123" });

// ---------------------------------------------------------------------------
// Results
// ---------------------------------------------------------------------------

async function results(): Promise<void> {
  const events = client.events.list(4, "2026-12-06");
  type _EventsResult = Expect<Equal<typeof events, Promise<APIResult<EventsResponse>>>>;

  const { data, response } = await events;
  type _Data = Expect<Equal<typeof data, EventsResponse>>;
  type _Response = Expect<Equal<typeof response, ResponseInfo>>;

  // Reading nested optional fields needs optional chaining all the way down.
  const prices = data.events?.[0]?.markets?.[0]?.participants?.[0]?.lines?.[0]?.prices;
  type PriceRecord = NonNullable<typeof prices>;
  type PriceEntry = NonNullable<PriceRecord[string]>;
  type _Price = Expect<Equal<PriceEntry["price"], number | string | undefined>>;

  // @ts-expect-error events is optional, so it cannot be indexed without a check.
  data.events[0];

  // The response details are read-only and typed.
  const status: number = response.status;
  const remaining: number | null = response.datapointsRemaining;
  const requestId: string | null = response.requestId;
  // @ts-expect-error status is read-only.
  response.status = 500;
  // @ts-expect-error a usage field is a number or null, never a string.
  const wrong: string = response.datapoints;
  void [status, remaining, requestId, wrong];
}
void results;

// ---------------------------------------------------------------------------
// Arguments
// ---------------------------------------------------------------------------

function arguments_(): void {
  // Path arguments are typed.
  // @ts-expect-error the sport id is a number.
  client.events.list("4", "2026-12-06");
  // @ts-expect-error the date is required.
  client.events.list(4);
  client.events.list(4, new Date());
  // @ts-expect-error a number is not a date input.
  client.events.list(4, 20261206);

  // List parameters take a number, a string, or an array.
  client.events.list(4, "2026-12-06", { marketIds: 1 });
  client.events.list(4, "2026-12-06", { marketIds: "1,2,3" });
  client.events.list(4, "2026-12-06", { marketIds: [1, 2, 3] });
  client.events.list(4, "2026-12-06", { marketIds: ["1", 2] });
  // @ts-expect-error a boolean is not an id list.
  client.events.list(4, "2026-12-06", { marketIds: true });
  // @ts-expect-error mainLine is a boolean.
  client.events.list(4, "2026-12-06", { mainLine: "yes" });

  // Unknown parameter keys are rejected.
  // @ts-expect-error bogus is not a parameter of events.list.
  client.events.list(4, "2026-12-06", { bogus: 1 });
  // @ts-expect-error parameters are camelCase.
  client.events.list(4, "2026-12-06", { market_ids: [1] });

  // Per call options are typed.
  const options: RequestOptions = {
    signal: new AbortController().signal,
    timeoutMs: 1000,
    maxRetries: 1,
    headers: { "X-A": "b" },
  };
  client.sports.list(options);
  // @ts-expect-error timeout is not an option; the name is timeoutMs.
  client.sports.list({ timeout: 1000 });
  // @ts-expect-error timeoutMs is a number.
  client.sports.list({ timeoutMs: "1000" });

  // Client options are typed.
  const clientOptions: ClientOptions = { apiKey: "k", auth: "query", maxRetries: 0 };
  void clientOptions;
  // @ts-expect-error auth is "header" or "query".
  const badAuth: ClientOptions = { auth: "cookie" };
  // @ts-expect-error unknown client option.
  const badOption: ClientOptions = { apikey: "k" };
  void [badAuth, badOption];
}
void arguments_;

// ---------------------------------------------------------------------------
// Required query parameters
// ---------------------------------------------------------------------------

function requiredParams(): void {
  // outliersByDate has a required affiliateId, so the params object is required too.
  // @ts-expect-error the params argument is required.
  client.odds.outliersByDate(4, "2026-12-06");
  // @ts-expect-error affiliateId is missing.
  client.odds.outliersByDate(4, "2026-12-06", {});
  // @ts-expect-error affiliateId is missing, even with other keys.
  client.odds.outliersByDate(4, "2026-12-06", { minPeers: 3 });
  client.odds.outliersByDate(4, "2026-12-06", { affiliateId: 19 });
  client.odds.outliersByDate(4, "2026-12-06", {
    affiliateId: 19,
    minPeers: 3,
    oddsFormat: "decimal",
  });
  // @ts-expect-error unknown keys are rejected next to required ones.
  client.odds.outliersByDate(4, "2026-12-06", { affiliateId: 19, bogus: true });
  // @ts-expect-error affiliateId is a number.
  client.odds.outliersByDate(4, "2026-12-06", { affiliateId: "19" });

  // The options argument still comes after the params.
  client.odds.outliersByDate(4, "2026-12-06", { affiliateId: 19 }, { timeoutMs: 5 });
}
void requiredParams;

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

type _OddsFormats = Expect<
  Equal<OddsFormat, "american" | "decimal" | "fractional" | "probability">
>;

function enums(): void {
  const good: OddsFormat = "decimal";
  // @ts-expect-error "nope" is not an odds format.
  const bad: OddsFormat = "nope";
  void [good, bad];

  client.events.list(4, "2026-12-06", { oddsFormat: "decimal" });
  // @ts-expect-error "nope" is not an odds format.
  client.events.list(4, "2026-12-06", { oddsFormat: "nope" });
}
void enums;

// ---------------------------------------------------------------------------
// Request bodies
// ---------------------------------------------------------------------------

function bodies(): void {
  const leg: ParlayLegRequest = { event_id: "e1", market_id: 1 };
  const legWithPeriod: ParlayLegRequest = { event_id: "e1", market_id: 1, period_id: 0 };
  const request: ParlayBookRequest = { legs: [leg, legWithPeriod] };
  void request;

  // @ts-expect-error legs is required.
  const noLegs: ParlayBookRequest = {};
  // @ts-expect-error event_id is required on a leg.
  const noEvent: ParlayBookRequest = { legs: [{ market_id: 1 }] };
  // @ts-expect-error market_id is required on a leg.
  const noMarket: ParlayBookRequest = { legs: [{ event_id: "e1" }] };
  // @ts-expect-error unknown keys are rejected.
  const extra: ParlayBookRequest = { legs: [leg], bogus: 1 };
  void [noLegs, noEvent, noMarket, extra];

  type _PeriodOptional = Expect<Equal<ParlayLegRequest["period_id"], number | undefined>>;

  client.odds.parlayBook({ legs: [leg, leg] });
  // @ts-expect-error the body is required.
  client.odds.parlayBook();
  // @ts-expect-error the body must have legs.
  client.odds.parlayBook({});
}
void bodies;

// ---------------------------------------------------------------------------
// Stream messages
// ---------------------------------------------------------------------------

function marketsMessages(message: MarketsStreamMessage): void {
  if (message.type === "market_price") {
    type _Price = Expect<Equal<typeof message.data.price, string | undefined>>;
    type _Event = Expect<Equal<typeof message.data.event_id, string | undefined>>;
    type _Published = Expect<Equal<typeof message.meta.timestamp_ms, number | undefined>>;
    // @ts-expect-error the price is text such as "-110", not a number.
    const asNumber: number = message.data.price;
    void asNumber;
  } else if (message.type === "resync_hint") {
    type _Hint = Expect<Equal<typeof message, ResyncHintMessage>>;
    type _Reason = Expect<Equal<typeof message.data.reason, string | undefined>>;
  } else if (message.type === "error") {
    // @ts-expect-error an error frame has no data.
    message.data;
    const code: string | undefined = message.code;
    void code;
  }
}
void marketsMessages;

async function marketsLoop(): Promise<void> {
  const stream = client.stream.markets({ sportIds: [4, 6], mainLine: true }, { usageFrames: 30 });
  for await (const message of stream) {
    type _Message = Expect<Equal<typeof message, MarketsStreamMessage>>;
  }
  // @ts-expect-error unknown filter.
  client.stream.markets({ bogus: true });
  // @ts-expect-error unknown stream option.
  client.stream.markets({}, { bogus: true });
  // @ts-expect-error sportIds are numbers.
  client.stream.markets({ sportIds: ["4"] });
  const state: "connecting" | "open" | "reconnecting" | "closed" = stream.state;
  void state;
}
void marketsLoop;

function multiplexedFrames(frame: MultiplexedStreamMessage): void {
  if (frame.type === "delta" && frame.kind === "play") {
    type _Sequence = Expect<Equal<typeof frame.data.data.sequence, number | undefined>>;
    type _Event = Expect<Equal<typeof frame.data.data.event_id, string | undefined>>;
  }
  if (frame.type === "delta" && frame.kind === "market_price") {
    type _Price = Expect<Equal<typeof frame.data.data.price, string | undefined>>;
  }
  if (frame.type === "snapshot" && frame.snapshot_type === "plays") {
    type _Plays = Expect<Equal<typeof frame.data.plays, Play[] | undefined>>;
    // @ts-expect-error a plays snapshot has no events field.
    frame.data.events;
  }
  if (frame.type === "snapshot" && frame.snapshot_type === "events") {
    type _Events = Expect<Equal<typeof frame.data, EventsResponse>>;
  }
  if (frame.type === "subscribed") {
    type _Id = Expect<Equal<typeof frame.id, string>>;
  }
  if (frame.type === "resync_hint") {
    type _Hint = Expect<Equal<typeof frame, ResyncHintFrame>>;
    type _Id = Expect<Equal<typeof frame.id, string>>;
    type _Code = Expect<Equal<typeof frame.code, string | undefined>>;
    // @ts-expect-error the multiplexed hint has no reason.
    frame.reason;
  }
}
void multiplexedFrames;

async function multiplexedStream(): Promise<void> {
  const stream = client.stream.multiplexed({
    onGap: (gap) => {
      type _Gap = Expect<Equal<typeof gap, { id: string; expected: number; received: number }>>;
    },
    onResumeFailed: (failure) => {
      type _Failure = Expect<Equal<typeof failure, ResumeFailure>>;
      type _Cursors = Expect<Equal<typeof failure.cursors, Readonly<Record<string, number>>>>;
    },
  });
  const subscription = await stream.subscribe(
    "markets",
    { eventIds: ["e1"], marketIds: [1, 2], mainLine: true, snapshot: true },
    { id: "m1" },
  );
  subscription.resync();
  // @ts-expect-error "weather" is not a channel.
  await stream.subscribe("weather");
  // @ts-expect-error unknown subscription parameter.
  await stream.subscribe("markets", { bogus: true });
  // @ts-expect-error eventIds are strings.
  await stream.subscribe("plays", { eventIds: [1] });
  const last: string | null = stream.lastDeltaId;
  void last;
}
void multiplexedStream;

function v1Messages(message: V1StreamMessage): void {
  if (message.type === "score") {
    type _Score = Expect<Equal<typeof message.data.event_id, string | undefined>>;
  }
}
void v1Messages;

function playerGameStats(row: PlayerGameStatResponse): void {
  type _DidNotPlay = Expect<Equal<typeof row.did_not_play, boolean | undefined>>;
  type _DnpReason = Expect<Equal<typeof row.dnp_reason, string | undefined>>;
  void [row.did_not_play, row.dnp_reason];
}
void playerGameStats;
