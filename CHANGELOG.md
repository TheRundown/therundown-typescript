# Changelog

All notable changes to this package are recorded in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the package follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 2.0.0 - 2026-12-24

The number is 2 because some types changed. Methods and parameters of 1.0.0 work as before. If you use a `plays` subscription on the multiplexed stream, please upgrade: 1.0.0 can ask for a failed replay again and again, without end (see Fixed).

### Upgrade from 1.0.0

These changes are in the types only. TypeScript reports the places in your code:

- Public odds, schedule and tournament events use the shared types. Every field is still there under the same name, but `ranking`, `conference_competition` and `league_name` can be `null`.

  | 1.0.0 | 2.0.0 |
  |---|---|
  | `PublicOddsScore`, `PublicTournamentScore`, `PublicScheduleEventScore`, `PublicScheduleFinalEventScore`, `PublicScheduleUpcomingEventScore` | `Score` |
  | `PublicOddsSchedule`, `PublicTournamentSchedule`, `PublicScheduleEventSchedule`, `PublicScheduleFinalEventSchedule`, `PublicScheduleUpcomingEventSchedule` | `Schedule` |
  | `PublicOddsTeam`, `PublicOddsNormalizedTeam`, `PublicTournamentTeam`, `PublicTournamentNormalizedTeam`, `PublicScheduleNormalizedTeam`, `PublicScheduleEventNormalizedTeam` | `TeamNormalized` |
  | `PublicOddsConference`, `PublicScheduleConference`, `PublicScheduleEventConference` | `Conference` |
  | `PublicOddsDivision`, `PublicScheduleDivision`, `PublicScheduleEventDivision` | `Division` |

- `moneyline` and `spread` of `V1Line` can be `null`. The API sends `null` when it can't confirm which team a price belongs to, which can happen in college basketball games at a neutral site.
- `consensus` of `BulkConsensusResponse` can be `null`, when no market matches.
- `previous_price` on price history and market delta rows is `string`, no longer `string | null`. The API leaves it out on `open` rows and does not send null.
- `meta` of `client.markets.history` has no `market_id`. The API never sent it.
- `OperationSpec`, the argument of `client.request`, has no `operationId`. Nothing read it.
- The message types of both streams have a new member, `resync_hint`. A `switch` that must handle every type needs a case for it.

### Added

- `onResumeFailed` on the multiplexed stream, with `ResumeFailure`: it tells you when the stream gave up on replaying the plays a `plays` subscription missed, with the subscription's id and the positions the replay started from. It is called once the subscription is live again, so a catch-up from REST can start then.
- `resync_hint` is now typed: `ResyncHintFrame` on the multiplexed stream and `ResyncHintMessage` on the markets stream. Before, it arrived untyped.
- `client.markets.historyAll` reads an event's whole price history page by page, and `client.markets.history` takes a `cursor`.
- `client.odds.dislocations`, `client.odds.dislocationsForEvent` and `client.odds.dislocationsByDate` for price differences between sportsbooks and exchanges, and `client.odds.sample` for the free sample.
- `client.v1.lines.moneyline`, `spread` and `total` read a line's history page by page: they take `limit` and `cursor`, and the responses have `meta`. While `meta.has_more` is true, call again with `cursor` set to `meta.next_cursor`.
- `meta` of a stream message has `timestamp_ms`: when the server published it, in Unix milliseconds. Compare it with your clock to see whether your program keeps up.
- `AvailableMarket` has `book_count`: with `includeCounts`, the number of sportsbooks that price the market, from `client.markets.available` and `availableByDate`.
- `DeltaMeta` has `has_more`: while it is true on `client.events.delta`, `client.v1.events.delta` or `client.v1.events.deltaV2`, more changes are waiting. Send the next request right away.

### Changed

- Streams on the `ws` package no longer ask for compressed messages. Node.js unpacks them slowly, so on a large stream the updates could come later and later, without an error. The network now carries about eight times as many bytes. To keep compression, pass the `WebSocket` class of the `ws` package in the stream options. The WebSocket built into Node.js always asks for compression, so install `ws` on Node.js 22 and later too. See [Check That You Keep Up](https://docs.therundown.io/guides/websocket-streaming#check-that-you-keep-up).
- The docs of `lastDeltaId` and of `delta_last_id` on deltas and snapshots no longer suggest resuming `markets.delta()` from a socket cursor. Keep your own checkpoint, as in [Catch up on every change](https://docs.therundown.io/api-reference/v2/websocket#catch-up-on-every-change).
- The descriptions of `offset` say which way it counts: minutes behind UTC, so 300 for US Eastern standard time.
- About 450 descriptions of fields and parameters changed. They are the published ones at docs `b64f1aa`. Among them: `line_scope=main` has spreads and totals only for games from September 8, 2026 on, responses that use no data points have no `X-Datapoints` header, and a V1 line history page can hold fewer rows than the limit and still have more. The texts of `side_a_dislocation_bps` and `side_b_dislocation_bps` on a consensus exchange were the wrong way round: the fields are the fair probability minus the probability of the exchange's price, so above zero the exchange pays more than the fair price. The text of `client.markets.delta` now says to read on while `meta.has_more` is true, even after an empty answer.

### Fixed

- When the server cannot replay the plays a `plays` subscription missed, it closes the stream with `resume_failed:reconnect_and_retry`. The stream asked for the same replay on every reconnect, without end, and each time it sent the other subscriptions again, whose snapshots cost their data points again. It now gives up when two connections in a row end before the subscription's `resume_complete` with no replayed play, whatever the close reason, because that reason does not always arrive; closes the server plans do not count. It then subscribes again without `resume`, with the events in `eventIds`, and calls `onResumeFailed`.
- A `plays` subscription made with `resume` asked again for the positions you passed after a reconnect until it had a play of every event, so plays came again, and a replay cut short after some of its plays could repeat without end. It now resumes from the later of your position and the last play delivered, event by event.
- With `auth: "query"`, the error for a refused stream no longer carries the API key in `body` or `headers` when the server's answer repeats the request URL. It was already removed from `message`.
- `close()` inside `onClose` ends the stream at once. Before, the timer of the next attempt kept a Node.js process running until it fired.
- `close()` inside `onGap` ends the stream at once. Before, the message after the gap was still delivered.
- A subscribe that the server answers with `unsubscribed` fails at once. Before, it failed after `subscribeTimeoutMs`.
- The error for a key from the `RUNDOWN_KEY` environment variable that cannot be used names that variable. Before, it named `THERUNDOWN_API_KEY`.
- `client.stream.markets` and `client.stream.v1` refuse options that are `null` with an `InvalidArgumentError`. Before, this was a `TypeError`.
- The stream samples and the polling sample in the README and in the JSDoc comments print `closed` for a line with `closed_at`. A closed line keeps its last price, and the samples printed it as if the line were open. If you copied one, check `closed_at` before you use the price.
- `client.markets.historyAll`, `client.futures.listAll` and `client.promotions.listAll` read on after an empty page that gives a next cursor. The API can leave a page of an event's price history empty while older rows follow, when your key may see none of that page's rows. The loop ended there and left the older rows out, without an error. It now ends when a page gives no next cursor, or a cursor it already used. The cursor you start from counts as used: before, a page that gave it back was read a second time.

## 1.0.0 - 2026-12-06

First public release.

### Added

- `TheRundown` client with a typed method for every REST endpoint of the API: V2 (`sports`, `events`, `markets`, `odds`, `futures`, `teams`, `players`, `stats`, `promotions`, `reference`, `public`) and legacy V1 (`client.v1`).
- Typed parameters and typed responses for every endpoint, generated from the API's OpenAPI description and checked against live responses.
- `...All` methods that page through cursor endpoints as async iterators.
- API key from the `apiKey` option or the `THERUNDOWN_API_KEY` environment variable, sent in the `X-TheRundown-Key` header or, with `auth: "query"`, as the `key` query parameter. The key is removed from error messages and URLs.
- Retries with exponential backoff and jitter for connection errors, timeouts, 408, 429 and 5xx responses, honoring `Retry-After`. Configurable for the client and for one call.
- Timeouts for the client and for one call, and cancellation with an `AbortSignal`.
- Typed errors: `APIError` with `status`, `code`, `message`, `requestId`, `headers` and `body`, and the subclasses `BadRequestError`, `AuthenticationError`, `PermissionDeniedError`, `NotFoundError`, `RateLimitError` and `ServerError`; plus `APIConnectionError`, `APITimeoutError`, `MissingAPIKeyError` and `InvalidArgumentError`.
- Usage and rate-limit headers on every response (`response.datapoints`, `response.datapointsRemaining`, `response.rateLimit`, `response.tier` and more).
- WebSocket streams: `client.stream.markets()`, `client.stream.multiplexed()` and `client.stream.v1()`, with typed messages, heartbeat monitoring, automatic reconnect with backoff, resubscribe after reconnect, play-by-play resume, gap detection and a clean close.
- ESM and CommonJS builds with type declarations. No runtime dependencies. Node.js 18 and later.
