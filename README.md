# TheRundown TypeScript SDK

[![CI](https://github.com/TheRundown/therundown-typescript/actions/workflows/ci.yml/badge.svg)](https://github.com/TheRundown/therundown-typescript/actions/workflows/ci.yml)
[![Node.js 18+](https://img.shields.io/badge/node-18%2B-brightgreen.svg)](https://nodejs.org)
[![Types included](https://img.shields.io/badge/types-included-blue.svg)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

The official TypeScript and JavaScript SDK for [TheRundown](https://therundown.io) sports data API: real-time odds from 30+ books, scores, schedules, player props, futures and live WebSocket streams.

- Every REST endpoint of the API, V2 and legacy V1, with typed parameters and typed responses
- Live WebSocket streams with typed messages, automatic reconnect and resubscribe
- Retries with exponential backoff and jitter, timeouts, and typed errors
- Usage and rate-limit headers on every response
- ESM and CommonJS builds, no runtime dependencies, Node.js 18 and later

Full API documentation: [docs.therundown.io](https://docs.therundown.io)

## Install

Install version 2.0.0 from GitHub:

```sh
npm install github:TheRundown/therundown-typescript#v2.0.0
```

npm builds the package during this install, which takes about half a minute. The release on the npm registry is not out yet. This page will show the registry command when it is.

For WebSocket streams on Node.js, also install the `ws` package. The SDK then uses it by itself:

```sh
npm install ws
```

Without it, streams need Node.js 22 or later, and they can [fall behind on a large stream](#keep-up-with-a-large-stream).

## Quickstart

1. Get an API key at [therundown.io/api](https://therundown.io/api).
2. Put it in the `THERUNDOWN_API_KEY` environment variable.
3. Make your first call:

```ts
import { TheRundown } from "therundown";

const client = new TheRundown(); // reads THERUNDOWN_API_KEY

const OFFSET = 300; // minutes behind UTC: US Eastern standard time
const today = new Date(Date.now() - OFFSET * 60_000);

// Today's NBA games with moneyline, spread and total main lines from two sportsbooks.
const { data, response } = await client.events.list(4, today, {
  offset: OFFSET,
  marketIds: [1, 2, 3],
  affiliateIds: [19, 23],
  mainLine: true,
});

for (const event of data.events ?? []) {
  const away = event.teams?.find((team) => team.is_away)?.name;
  const home = event.teams?.find((team) => team.is_home)?.name;
  console.log(`${away} at ${home}, ${event.event_date}`);

  for (const market of event.markets ?? []) {
    for (const participant of market.participants ?? []) {
      for (const line of participant.lines ?? []) {
        const selection = [participant.name, line.value].filter(Boolean).join(" ");
        for (const [affiliateId, price] of Object.entries(line.prices ?? {})) {
          console.log(`  ${market.name} | ${selection} | book ${affiliateId}: ${price.price}`);
        }
      }
    }
  }
}

console.log(`Data points used by this call: ${response.datapoints}`);
```

`offset` is in minutes behind UTC. With 300 the day starts at 05:00 UTC, which is midnight Eastern standard time. Without it the day starts at midnight UTC, and an evening game in the United States is usually on the next date. Take the date with the same minutes subtracted, as above.

Sport IDs, sportsbook (affiliate) IDs and market IDs are listed in the [reference tables](https://docs.therundown.io/reference/sports), and the SDK can fetch them too: `client.sports.list()`, `client.reference.affiliates()` and `client.markets.list()`.

The SDK works the same from CommonJS:

```js
const { TheRundown } = require("therundown");
```

## Authentication

The client reads the key from the `apiKey` option or, when that is left out, from the `THERUNDOWN_API_KEY` environment variable.

```ts
import { TheRundown } from "therundown";

const client = new TheRundown({ apiKey: process.env.MY_RUNDOWN_KEY });
console.log(client.hasApiKey); // true or false; the key itself is never exposed
```

By default the key travels in the `X-TheRundown-Key` request header. The API also accepts it as a `key` query parameter, which you can select with `auth: "query"`:

```ts
import { TheRundown } from "therundown";

const client = new TheRundown({ auth: "query" });
const { data } = await client.sports.list();
console.log(data.sports?.length, "sports");
```

Keep the key on your server. Do not ship it in browser or mobile code, and do not commit it. The SDK never logs the key and removes it from error messages and URLs. A few endpoints, such as `client.sports.list()` and the `client.public` resource, need no key at all.

## Responses

Every call resolves to `{ data, response }`. `data` is the typed response body. `response` describes the HTTP response, including the usage figures the API sends in headers:

```ts
import { TheRundown } from "therundown";

const client = new TheRundown();

const OFFSET = 300; // minutes behind UTC: US Eastern standard time
const today = new Date(Date.now() - OFFSET * 60_000);

const { data, response } = await client.events.list(4, today, {
  offset: OFFSET,
  marketIds: [1],
  mainLine: true,
});

console.log(data.events?.length ?? 0, "events");
console.log(response.status); // 200
console.log(response.requestId); // an id to quote to support
console.log(response.tier); // your plan
console.log(response.datapoints); // data points this call used
const { datapointsRemaining, datapointsLimit, datapointsPeriod } = response;
console.log(`${datapointsRemaining} of ${datapointsLimit} left this ${datapointsPeriod}`);
console.log(response.rateLimit); // requests per second for your key
console.log(response.headers.get("content-type")); // every header is available
```

Response fields are optional in the types because the API leaves out fields that have no value. Prices are `number | string`: the `oddsFormat` parameter decides which.

## +EV (positive expected value)

Compare a prematch price with fair odds estimated from independent sportsbooks. These calls require an Ultra plan or higher.

- Use `client.odds.dislocations` for an event ID in the query.
- Use `client.odds.dislocationsForEvent` for an event ID in the path.
- Use `client.odds.dislocationsByDate` to scan a sport on one date.

The API returns the estimated percentage return in `ev_pct` and the difference between fair and implied probability in `dislocation_bps` (basis points). The method names and the `dislocations` response field stay the same.

## Pagination

Endpoints that page have an `...All` method that returns an async iterator and fetches pages as you go:

```ts
import { TheRundown } from "therundown";

const client = new TheRundown();

// Every NFL futures competition, fetched 25 at a time.
for await (const competition of client.futures.listAll(2, { limit: 25 })) {
  console.log(
    competition.event_id,
    competition.event_date,
    competition.markets?.length ?? 0,
    "markets",
  );
}
```

Price history (`client.markets.historyAll`), promotions and the V1 schedule work the same way. The plain method (`client.futures.list`) returns one page and its cursor if you would sooner page by hand.

## Polling for changes

Load prices once, then ask only for what changed since. The first call hands you a cursor and each later call hands you the next one:

```ts
import { TheRundown } from "therundown";

const client = new TheRundown();

const OFFSET = 300; // minutes behind UTC: US Eastern standard time
const today = new Date(Date.now() - OFFSET * 60_000);

// Load today's NBA moneylines, spreads and totals once, and keep the cursor that comes with them.
const snapshot = await client.events.list(4, today, { offset: OFFSET, marketIds: [1, 2, 3] });
const meta = snapshot.data.meta;
if (meta?.delta_last_id === undefined) {
  throw new Error("this response has no cursor");
}

// Later: what changed since the snapshot. This call takes market IDs as written, so 41, 42 and
// 43 add the live versions of the three markets.
const changes = await client.markets.delta({
  lastId: meta.delta_last_id,
  sportId: 4,
  marketIds: [1, 2, 3, 41, 42, 43],
  affiliateVisibilityToken: meta.affiliate_visibility_token,
});
for (const change of (changes.data.deltas ?? []).slice(0, 10)) {
  const price = change.closed_at ? "closed" : change.price; // a closed line keeps its last price
  console.log(change.participant_name, change.line, change.previous_price, "->", price);
}

console.log("more waiting:", changes.data.meta?.has_more);
```

A row with `closed_at` reports a line that closed. It still carries the last price.

For the next call pass the `delta_last_id` and the `affiliate_visibility_token` from `changes.data.meta`. While `has_more` is true, more rows are waiting. If `reset_required` is true, load a fresh snapshot and start from its cursor. Start polling from a snapshot only when `snapshot.response.dataDelaySeconds` is 0. To have changes pushed to you instead, use the [WebSocket streams](#websocket-streams).

## Errors

Every error the SDK throws extends `TheRundownError`. An error status from the API throws an `APIError` subclass that carries the status, the API's message and code, the response headers and a request id:

| Class                   | When                                              |
| ----------------------- | ------------------------------------------------- |
| `BadRequestError`       | 400: a parameter is invalid                       |
| `AuthenticationError`   | 401: the key is missing or not valid              |
| `PermissionDeniedError` | 403: the plan does not include the request        |
| `NotFoundError`         | 404: no such resource                             |
| `RateLimitError`        | 429: a rate limit or data point limit was reached |
| `ServerError`           | 500 and above                                     |
| `APIConnectionError`    | no response arrived (network, DNS, TLS)           |
| `APITimeoutError`       | the request timed out                             |
| `MissingAPIKeyError`    | the call needs a key and the client has none      |
| `InvalidArgumentError`  | an argument failed validation before any request  |

```ts
import { TheRundown, APIError, AuthenticationError, RateLimitError } from "therundown";

const client = new TheRundown();

try {
  await client.events.get("not-a-real-event-id");
} catch (error) {
  if (error instanceof AuthenticationError) {
    console.log("Check the API key");
  } else if (error instanceof RateLimitError) {
    console.log(`Limit reached (${error.limitType}); retry after ${error.retryAfter} s`);
  } else if (error instanceof APIError) {
    // An unknown event id answers 400 with a message that says so.
    console.log(error.status, error.message, error.requestId);
  } else {
    throw error;
  }
}
```

`PermissionDeniedError` also tells you what would unlock the request: `feature`, `requiredTier` and `upgradeUrl`.

## Retries and timeouts

The client retries a failed call up to 2 times, with exponential backoff and jitter. It retries connection errors, timeouts, 408, 500, 502, 503, 504 and rate-limit 429 responses, and it honors `Retry-After`. It does not retry other 4xx responses or a 429 that reports a daily or monthly data point limit.

Each attempt times out after 30 seconds. Both settings can be changed for the client or for one call, and any call can be cancelled with an `AbortSignal`:

```ts
import { TheRundown } from "therundown";

const client = new TheRundown({
  maxRetries: 4,
  timeoutMs: 10_000,
  retry: { initialDelayMs: 250, maxDelayMs: 4_000 },
});

// For one call. Options go last, after the parameters when a method has any:
const { response } = await client.sports.dates(
  4,
  { format: "epoch" },
  { maxRetries: 0, timeoutMs: 5_000 },
);
console.log(response.retries); // how many retries this response took

// Cancel with a signal:
const controller = new AbortController();
const pending = client.sports.list({ signal: controller.signal });
controller.abort();
await pending.catch((error) => console.log("cancelled:", error.name));
```

## WebSocket streams

Streams deliver price changes in real time, with sub-second odds updates. WebSocket access needs an Ultra plan or higher; see [plans](https://therundown.io/pricing/api).

Read a stream with `for await`. The SDK keeps it connected: it answers heartbeats, reconnects with backoff after a dropped connection and subscribes again. Leaving the loop, or calling `stream.close()`, closes the connection.

### Markets stream

One message per price change, filtered by sport, event, market and sportsbook:

```ts
import { TheRundown } from "therundown";

const client = new TheRundown();
const stream = client.stream.markets({ sportIds: [2, 4], marketIds: [1, 2, 3], mainLine: true });

let count = 0;
for await (const message of stream) {
  if (message.type === "market_price") {
    const update = message.data;
    const price = update.closed_at ? "closed" : update.price; // a closed line keeps its last price
    console.log(update.event_id, update.market_id, update.affiliate_id, update.line, price);
    if (++count === 10) break; // leaving the loop closes the stream
  }
}
```

A closed line keeps its last price, so check `closed_at` first.

When the server may have missed some price updates, this stream delivers a `resync_hint` message (`ResyncHintMessage`) and stays open. Load the current prices over REST. To get every change you missed, read `client.markets.delta()` from your checkpoint (see [Catch up on every change](#catch-up-on-every-change)). This stream carries no cursor, so start your checkpoint from a REST events snapshot.

### Multiplexed stream

One connection that carries several subscriptions: `markets`, `scores`, `plays`, `stats`, `live` and `futures`. Ask for a snapshot to receive the current state first, then live updates:

```ts
import { TheRundown } from "therundown";

const client = new TheRundown();
const stream = client.stream.multiplexed({
  onClose: (info) =>
    console.log("connection closed:", info.code, info.reason, "reconnecting:", info.willReconnect),
});

const OFFSET = 300; // minutes behind UTC: US Eastern standard time
const today = new Date(Date.now() - OFFSET * 60_000);

await stream.subscribe("scores", {
  sportIds: [4],
  date: today,
  offset: OFFSET,
  snapshot: true,
});
await stream.subscribe("markets", { sportIds: [4], marketIds: [1, 2, 3], mainLine: true });

let updates = 0;
for await (const frame of stream) {
  if (frame.type === "snapshot" && frame.snapshot_type === "events") {
    console.log("snapshot:", frame.data.events?.length ?? 0, "events");
  } else if (frame.type === "delta" && frame.kind === "score") {
    const score = frame.data.data;
    console.log("score:", score.event_id, score.score_away, score.score_home, score.display_clock);
  } else if (frame.type === "delta" && frame.kind === "market_price") {
    const update = frame.data.data;
    const price = update.closed_at ? "closed" : update.price; // a closed line keeps its last price
    console.log(
      "price:",
      update.event_id,
      update.market_id,
      update.affiliate_id,
      update.line,
      price,
    );
    if (++updates === 10) break;
  }
}
```

`subscribe()` resolves when the server accepts the subscription and rejects with a `StreamActionError` when it refuses, for example because the plan allows no more subscriptions. The returned handle can `unsubscribe()`, ask for a fresh `snapshot()` or `resync()` after a gap.

Good to know:

- **Reconnects.** After a reconnect the stream sends every subscription again. A `plays` subscription resumes from the last play it delivered for each of its events (`eventIds`, or the events of the `resume` you passed). The server sends the plays above that position in their current form; corrections made while you were away are not sent. When the server cannot replay them, it closes the stream with `resume_failed:reconnect_and_retry`, but that reason does not always reach the client. So when two connections in a row end before the subscription's `resume_complete` with no replayed play, except closes the server plans (`server_draining`, `server_shutdown`, `…:reconnect_normally`), the stream subscribes it again without `resume`, with its events in `eventIds`. Once that subscription's `subscribed` arrives, it calls `onResumeFailed` with its `id` and `cursors`: read the plays you missed then, as [When a plays resume fails](https://docs.therundown.io/api-reference/v2/websocket#when-a-plays-resume-fails) describes. A resume needs a position for each event of the subscription, 256 events at most: the later of the one you passed in `resume` and the last play delivered. Until the stream has one for each (before every event has had a play, after a give-up until each event has a new play, and always for a subscription by `sportIds` only), a reconnect subscribes without `resume`. The plays missed during that disconnect are then not sent, and nothing reports it: read them from REST after such a reconnect. For prices, read `client.markets.delta()` from your checkpoint (see [Catch up on every change](#catch-up-on-every-change)).
- **Missed updates.** When the server may have missed some price updates, a `markets` or `futures` subscription gets a `resync_hint` frame (`ResyncHintFrame`) with its `id`, and the connection stays open. Call `stream.resync(id)` for its current prices; if the server refuses with `resync_cooldown`, load them over REST. Either way you get the current prices, not the changes in between. To get those, read `client.markets.delta()` from your checkpoint. `onGap` reports a skipped `sub_sequence`, which is a different signal.
- **When a stream ends.** The loop throws when the stream cannot go on: `AuthenticationError` or `PermissionDeniedError` for a refused key or plan, `RateLimitError` when the plan's connection limit is reached, and `StreamClosedError` when the server says not to reconnect.
- **Slow consumers.** Messages wait in a buffer while your loop is busy. If more than `maxBufferedMessages` (65,536 by default) pile up, the loop throws a `StreamBufferOverflowError`.
- **Usage.** Pass `usageFrames: 60` to receive a `usage` message with your data point totals every 60 seconds.
- **Legacy V1.** `client.stream.v1()` opens the V1 stream for existing integrations.

The [WebSocket guide](https://docs.therundown.io/guides/websocket-streaming) and the [WebSocket reference](https://docs.therundown.io/api-reference/v2/websocket) describe the protocol, channels and per-plan limits.

#### Catch up on every change

A `resync_hint` carries no cursor. The `delta_last_id` on deltas, `resume_complete` and `server_draining` messages, and so `stream.lastDeltaId`, is only a recent position in the feed, and it can be past changes you never received. So keep your own checkpoint, a cursor up to which you have applied every change:

- **To start:** the `meta.delta_last_id` of an events snapshot that reports `X-Data-Delay-Seconds: 0`, or on the multiplexed stream the `delta_last_id` of a `snapshot_complete` once you have applied the whole snapshot.
- **After that:** the `meta.delta_last_id` of the last `client.markets.delta()` page you have fully applied. Read on while `meta.has_more` is true, and save each page's changes and its cursor together (see [Polling for changes](#polling-for-changes)).

After a reconnect or a `resync_hint`, read `client.markets.delta()` from your checkpoint. Send the [visibility token](https://docs.therundown.io/guides/efficient-polling#send-the-visibility-token) (`affiliateVisibilityToken`) of the snapshot you started from: on the multiplexed stream it is the `affiliate_visibility_token` in the snapshot's `data.meta`. The streams add in-play IDs to the market IDs you subscribe with (for example `41,42,43` to `1,2,3`) unless `includeLive` is `false`, but `client.markets.delta()` filters `marketIds` literally. So list the [in-play IDs](https://docs.therundown.io/reference/markets) too, or the read leaves out in-play changes. It also takes at most one sport ID (`sportId`) and one event ID (`eventId`). A page's cursor moves past rows that its filters leave out, so keep one checkpoint for each set of filters. Market-delta reads need a plan with zero data delay.

Live updates never move your checkpoint: only a delta page or a whole snapshot that you have applied does. Move it forward with regular delta reads, or the next catch-up has to read through every change since. Not every missed update gets its own hint, so if you need every change, also read from your checkpoint at a steady interval that fits your rate limit, not only when a hint arrives.

If a `resync_hint` arrives while you are already reading from your checkpoint, do not drop it: read on until `meta.has_more` is `false`, then read once more from the cursor of the last page you applied. Do this even if your prices already match, because matching prices do not show that you have every change. If a read fails, the catch-up is still due, so try again later from the same checkpoint.

If you need only the current prices, a fresh snapshot is enough: `resync()` or `snapshot()` on the multiplexed stream, or a REST snapshot. It does not include the changes in between. See [Catch up on every change](https://docs.therundown.io/api-reference/v2/websocket#catch-up-on-every-change) in the API docs.

### Keep up with a large stream

A program that reads too slowly gets its updates late, without an error. To check, compare `message.meta.timestamp_ms`, the time the server published an update, with `Date.now()`. On the multiplexed stream, the field is `frame.data.meta.timestamp_ms`. If the delay keeps growing, filter more tightly, and look at the compression: Node.js unpacks compressed messages slowly, and a large stream can send them faster.

- **With the `ws` package**, version 2.0.0 and later turn compression off. The network then carries about eight times as many bytes. To keep compression, pass the class of the package yourself: `client.stream.markets(filters, { WebSocket })`.
- **Without it**, the SDK uses the WebSocket built into Node.js, which always asks for compression. Install `ws` for a large stream.

[Check That You Keep Up](https://docs.therundown.io/guides/websocket-streaming#check-that-you-keep-up) has measurements, and a class that turns compression off in version 1.0.0.

## More examples

Best available moneyline price on the home team of an upcoming game, across sportsbooks:

```ts
import { TheRundown } from "therundown";

const client = new TheRundown();

const OFFSET = 300; // minutes behind UTC: US Eastern standard time
const today = new Date(Date.now() - OFFSET * 60_000);

const { data: schedule } = await client.events.list(4, today, {
  offset: OFFSET,
  marketIds: [1],
  mainLine: true,
  eventStatus: "STATUS_SCHEDULED",
});
const event = schedule.events?.[0];
const home = event?.teams?.find((team) => team.is_home);
if (event?.event_id && home?.team_id) {
  // Without participantId both teams are ranked together.
  const { data } = await client.odds.bestLineForEvent(event.event_id, {
    marketId: 1,
    participantId: home.team_id,
  });
  console.log("best on", home.name, data.best?.price, "at", data.best?.affiliate_name);
  for (const price of data.all ?? []) {
    console.log(price.affiliate_name, price.price, price.updated_at);
  }
}
```

Price history for an event:

```ts
import { TheRundown } from "therundown";

const client = new TheRundown();

const OFFSET = 300; // minutes behind UTC: US Eastern standard time
const today = new Date(Date.now() - OFFSET * 60_000);

const { data: schedule } = await client.events.list(4, today, {
  offset: OFFSET,
  marketIds: [1],
  mainLine: true,
});
const event = schedule.events?.[0];
if (event?.event_id) {
  const { data } = await client.markets.history(event.event_id, {
    marketIds: [1],
    affiliateIds: [19],
    limit: 20,
  });
  for (const change of data.history ?? []) {
    console.log(change.updated_at, change.line, change.price);
  }
}
```

Anything the SDK has no method for yet can go through `client.request()`, which applies the same auth, retries and errors:

```ts
import { TheRundown } from "therundown";

const client = new TheRundown();
const { data } = await client.request<{ sports?: unknown[] }>({
  method: "GET",
  path: "/api/v2/sports",
  keyless: true,
});
console.log(data.sports?.length, "sports");
```

## Requirements

- Node.js 18 or later. The SDK is tested on Node.js 18, 20, 22 and 24.
- TypeScript 5.0 or later if you use the types. No TypeScript is needed to use the SDK from JavaScript.

## Links

- [API documentation](https://docs.therundown.io)
- [Quickstart](https://docs.therundown.io/quickstart)
- [API reference](https://docs.therundown.io/api-reference)
- [Plans and pricing](https://therundown.io/pricing/api)
- [API status](https://therundown.instatus.com)
- [Changelog](CHANGELOG.md) and [contributing guide](CONTRIBUTING.md)

Questions about the API or your account: support@therundown.io. Bugs in this SDK: [open an issue](https://github.com/TheRundown/therundown-typescript/issues).

## License

[MIT](LICENSE)
