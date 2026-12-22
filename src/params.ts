// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { DateInput, DateTimeInput, IdList, StringList } from "./core/query.js";

/** Values the API accepts for this parameter: iso8601, epoch. */
export type DateFormat = "iso8601" | "epoch";

/** Values the API accepts for this parameter: american, decimal, fractional, probability. */
export type OddsFormat = "american" | "decimal" | "fractional" | "probability";

/** Values the API accepts for this parameter: TYPE_TEAM, TYPE_PLAYER, TYPE_RESULT. */
export type ParticipantType = "TYPE_TEAM" | "TYPE_PLAYER" | "TYPE_RESULT";

/** Values the API accepts for this parameter: all, main. */
export type LineScope = "all" | "main";

/** Values the API accepts for this parameter: teams, all_periods. */
export type EventInclude = "teams" | "all_periods";

/**
 * Values the API accepts for this parameter: period_full_game, period_first_half,
 * period_second_half, period_first_period, period_second_period, period_third_period,
 * period_fourth_period, period_live_full_game, period_live_first_half, period_live_second_half,
 * period_live_first_period, period_live_second_period, period_live_third_period,
 * period_live_fourth_period.
 */
export type Period =
  | "period_full_game"
  | "period_first_half"
  | "period_second_half"
  | "period_first_period"
  | "period_second_period"
  | "period_third_period"
  | "period_fourth_period"
  | "period_live_full_game"
  | "period_live_first_half"
  | "period_live_second_half"
  | "period_live_first_period"
  | "period_live_second_period"
  | "period_live_third_period"
  | "period_live_fourth_period";

/** Values the API accepts for this parameter: regions, sports. */
export type AffiliateInclude = "regions" | "sports";

/** Values the API accepts for this parameter: all_periods, teams, scores, score. */
export type V1EventInclude = "all_periods" | "teams" | "scores" | "score";

/** Values the API accepts for this parameter: all_periods. */
export type LineInclude = "all_periods";

/** Values the API accepts for this parameter: asc, desc. */
export type SortOrder = "asc" | "desc";

/** Values the API accepts for this parameter: teams. */
export type ScheduleInclude = "teams";

/** Values the API accepts for this parameter: all_periods, teams. */
export type V1EventsInclude = "all_periods" | "teams";

/** Values the API accepts for this parameter: over, under. */
export type TotalSide = "over" | "under";

/** Values the API accepts for this parameter: power, multiplicative, shin, curve. */
export type DevigMethod = "power" | "multiplicative" | "shin" | "curve";

/** Values the API accepts for this parameter: exchange, sportsbook, all. */
export type VenueType = "exchange" | "sportsbook" | "all";

/** Values the API accepts for this parameter: edge, ev, profit. */
export type DislocationSort = "edge" | "ev" | "profit";

/** Values the API accepts for this parameter: boost, sgp_boost, profit_boost. */
export type PromotionType = "boost" | "sgp_boost" | "profit_boost";

/** Values the API accepts for this parameter: active, suspended, expired, all. */
export type PromotionStatusFilter = "active" | "suspended" | "expired" | "all";

/** Query parameters for `client.sports.dates()`. */
export interface SportsDatesParams {
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Date format: `iso8601` returns date strings, `epoch` returns Unix timestamps. Default:
   * iso8601.
   */
  format?: DateFormat;
  /**
   * Set to `true` to leave out events whose status is `STATUS_CANCELED` or `STATUS_CANCELLED`, so
   * a day that holds only canceled events is not listed. Any other value is ignored. By default
   * canceled events count toward the listed dates.
   */
  excludeCanceled?: boolean;
}

/** Query parameters for `client.sports.datesForSports()`. */
export interface SportsDatesForSportsParams {
  /**
   * Sport IDs. Whitespace is trimmed, blank entries are ignored and duplicates are removed.
   * Omitting the parameter or leaving it empty returns HTTP 400.
   */
  sportIds: IdList;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Date format: `iso8601` returns date strings, `epoch` returns Unix timestamps. Default:
   * iso8601.
   */
  format?: DateFormat;
  /**
   * Set to `true` to leave out events whose status is `STATUS_CANCELED` or `STATUS_CANCELLED`, so
   * a day that holds only canceled events is not listed. Any other value is ignored. By default
   * canceled events count toward the listed dates.
   */
  excludeCanceled?: boolean;
}

/** Query parameters for `client.events.list()`. */
export interface EventsListParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Market IDs. Defaults to `1,2,3` (Moneyline, Spread, Total); for soccer leagues and NHL the
   * default is `1,2,3,563`. The soccer 3-way moneyline (home/draw/away) is served on market 1 as
   * three participants; market 563 carries the NHL 60-minute regulation-time line. Limit: 12
   * market IDs per request.
   */
  marketIds?: IdList;
  /**
   * Canonical participant IDs. An absent value leaves the participant filter unset; the listing
   * parses at most 99 IDs.
   */
  participantIds?: IdList;
  /**
   * Participant kind filter: TYPE_TEAM, TYPE_PLAYER or TYPE_RESULT. The short forms team, player
   * and result work too. Other values are treated as no type filter.
   */
  participantType?: ParticipantType;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Only return main lines (primary odds, not alternates). On opening and closing endpoints, this
   * selects main lines in the snapshot. Use history to follow which line was main at each
   * timestamp. A live moneyline with only one side on offer is not a main line. Default: false.
   */
  mainLine?: boolean;
  /**
   * Exclude currently closed lines when `true`. Omit or set `false` to retrieve completed
   * historical snapshots; an event can remain when no prices match. Default: false.
   */
  hideClosed?: boolean;
  /** Hide events with no market data. Default: false. */
  hideNoMarkets?: boolean;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Event status strings to exclude. */
  excludeStatus?: StringList;
  /**
   * all returns every line. main returns main lines, including closed main lines. main_line=true
   * takes precedence and returns only open main lines. Spreads and totals of games before
   * September 8, 2026, and moneylines of games before May 19, 2026, are not marked as main lines,
   * so main leaves them out. Default: all.
   */
  lineScope?: LineScope;
  /**
   * The API adds the in-play IDs of [some
   * markets](https://docs.therundown.io/reference/markets#which-in-play-ids-are-added-for-you) to
   * market_ids, for example 41,42,43 for 1,2,3. It does not add them for quarters and most player
   * props: request those yourself. Only the literal value false turns this off. In-play IDs that
   * you send are kept, and plan live-odds access still applies. Default: true.
   */
  includeLive?: boolean;
  /**
   * Accepted for compatibility, but has no effect here. V2 always returns the teams. For other
   * periods, send their market IDs in `market_ids`, for example `4,5,6` for the first half
   * (Starter and above).
   */
  include?: EventInclude | readonly EventInclude[];
}

/** Query parameters for `client.events.listByDate()`. */
export interface EventsListByDateParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Optional comma-separated positive 32-bit sport IDs. Omit or leave blank to request all game
   * sports for this date. Whitespace is trimmed and duplicates removed; malformed, zero, negative,
   * empty CSV entries or out-of-range IDs return HTTP 400. Competition/futures events remain
   * excluded; use the futures endpoints for those.
   */
  sportIds?: IdList;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Market IDs, at most 12. If omitted, use the union of the requested sports' full-game defaults:
   * 1,2,3, plus 563 when the selection includes soccer/NHL or sport_ids is omitted. Explicit
   * market filters remain restricted by plan entitlements. Auto-added live twins are controlled by
   * include_live. A market absent from a sport does not create synthetic prices.
   */
  marketIds?: IdList;
  /**
   * Canonical participant IDs. An absent value leaves the participant filter unset; the listing
   * parses at most 99 IDs.
   */
  participantIds?: IdList;
  /**
   * Participant kind filter: TYPE_TEAM, TYPE_PLAYER or TYPE_RESULT. The short forms team, player
   * and result work too. Other values are treated as no type filter.
   */
  participantType?: ParticipantType;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Only literal true enables main-line-only prices. Uses the same event snapshot logic as the
   * single-sport route; main_line=true takes precedence over line_scope and returns open main
   * lines. A live moneyline with only one side on offer is not a main line. Default: false.
   */
  mainLine?: boolean;
  /**
   * Exclude currently closed lines when `true`. Omit or set `false` to retrieve completed
   * historical snapshots; an event can remain when no prices match. Default: false.
   */
  hideClosed?: boolean;
  /**
   * Only literal true omits events with no matching returned markets after the requested filters.
   * Defaults false.
   */
  hideNoMarkets?: boolean;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Event status strings to exclude. */
  excludeStatus?: StringList;
  /**
   * all returns every line. main returns main lines, including closed main lines. main_line=true
   * takes precedence and returns only open main lines. Spreads and totals of games before
   * September 8, 2026, and moneylines of games before May 19, 2026, are not marked as main lines,
   * so main leaves them out. Default: all.
   */
  lineScope?: LineScope;
  /**
   * The API adds the in-play IDs of [some
   * markets](https://docs.therundown.io/reference/markets#which-in-play-ids-are-added-for-you) to
   * market_ids, for example 41,42,43 for 1,2,3. It does not add them for quarters and most player
   * props: request those yourself. Only the literal value false turns this off. In-play IDs that
   * you send are kept, and plan live-odds access still applies. Default: true.
   */
  includeLive?: boolean;
  /**
   * Accepted for compatibility, but has no effect here. V2 always returns the teams. For other
   * periods, send their market IDs in `market_ids`, for example `4,5,6` for the first half
   * (Starter and above).
   */
  include?: EventInclude | readonly EventInclude[];
}

/** Query parameters for `client.events.get()`. */
export interface EventsGetParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Market IDs. Defaults to `1,2,3` (Moneyline, Spread, Total); for soccer leagues and NHL the
   * default is `1,2,3,563`. The soccer 3-way moneyline (home/draw/away) is served on market 1 as
   * three participants; market 563 carries the NHL 60-minute regulation-time line. Limit: 12
   * market IDs per request.
   */
  marketIds?: IdList;
  /**
   * Canonical participant IDs. An absent value leaves the participant filter unset; the listing
   * parses at most 99 IDs.
   */
  participantIds?: IdList;
  /**
   * Participant kind filter: TYPE_TEAM, TYPE_PLAYER or TYPE_RESULT. The short forms team, player
   * and result work too. Other values are treated as no type filter.
   */
  participantType?: ParticipantType;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Only return main lines (primary odds, not alternates). On opening and closing endpoints, this
   * selects main lines in the snapshot. Use history to follow which line was main at each
   * timestamp. A live moneyline with only one side on offer is not a main line. Default: false.
   */
  mainLine?: boolean;
  /**
   * Exclude currently closed lines when `true`. Omit or set `false` to retrieve completed
   * historical snapshots; an event can remain when no prices match. Default: false.
   */
  hideClosed?: boolean;
  /**
   * all returns every line. main returns main lines, including closed main lines. main_line=true
   * takes precedence and returns only open main lines. Spreads and totals of games before
   * September 8, 2026, and moneylines of games before May 19, 2026, are not marked as main lines,
   * so main leaves them out. Default: all.
   */
  lineScope?: LineScope;
  /**
   * The API adds the in-play IDs of [some
   * markets](https://docs.therundown.io/reference/markets#which-in-play-ids-are-added-for-you) to
   * market_ids, for example 41,42,43 for 1,2,3. It does not add them for quarters and most player
   * props: request those yourself. Only the literal value false turns this off. In-play IDs that
   * you send are kept, and plan live-odds access still applies. Default: true.
   */
  includeLive?: boolean;
}

/** Query parameters for `client.events.openers()`. */
export interface EventsOpenersParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Market IDs. Defaults to `1,2,3` (Moneyline, Spread, Total); for soccer leagues and NHL the
   * default is `1,2,3,563`. The soccer 3-way moneyline (home/draw/away) is served on market 1 as
   * three participants; market 563 carries the NHL 60-minute regulation-time line. Limit: 12
   * market IDs per request.
   */
  marketIds?: IdList;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Only return main lines (primary odds, not alternates). On opening and closing endpoints, this
   * selects main lines in the snapshot. Use history to follow which line was main at each
   * timestamp. Default: false.
   */
  mainLine?: boolean;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Event status strings to exclude. Applied after `event_status`. */
  excludeStatus?: StringList;
  /**
   * Exclude currently closed lines when `true`. Omit or set `false` to retrieve completed
   * historical snapshots; an event can remain when no prices match. Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.events.closing()`. */
export interface EventsClosingParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Market IDs. Defaults to `1,2,3` (Moneyline, Spread, Total); for soccer leagues and NHL the
   * default is `1,2,3,563`. The soccer 3-way moneyline (home/draw/away) is served on market 1 as
   * three participants; market 563 carries the NHL 60-minute regulation-time line. Limit: 12
   * market IDs per request.
   */
  marketIds?: IdList;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Only return main lines (primary odds, not alternates). On opening and closing endpoints, this
   * selects main lines in the snapshot. Use history to follow which line was main at each
   * timestamp. Default: false.
   */
  mainLine?: boolean;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Event status strings to exclude. Applied after `event_status`. */
  excludeStatus?: StringList;
  /**
   * Exclude currently closed lines when `true`. Omit or set `false` to retrieve completed
   * historical snapshots; an event can remain when no prices match. Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.events.openersForEvent()`. */
export interface EventsOpenersForEventParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Market IDs. Defaults to `1,2,3` (Moneyline, Spread, Total); for soccer leagues and NHL the
   * default is `1,2,3,563`. The soccer 3-way moneyline (home/draw/away) is served on market 1 as
   * three participants; market 563 carries the NHL 60-minute regulation-time line. Limit: 12
   * market IDs per request.
   */
  marketIds?: IdList;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Only return main lines (primary odds, not alternates). On opening and closing endpoints, this
   * selects main lines in the snapshot. Use history to follow which line was main at each
   * timestamp. Default: false.
   */
  mainLine?: boolean;
  /**
   * Exclude currently closed lines when `true`. Omit or set `false` to retrieve completed
   * historical snapshots; an event can remain when no prices match. Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.events.closingForEvent()`. */
export interface EventsClosingForEventParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Market IDs. Defaults to `1,2,3` (Moneyline, Spread, Total); for soccer leagues and NHL the
   * default is `1,2,3,563`. The soccer 3-way moneyline (home/draw/away) is served on market 1 as
   * three participants; market 563 carries the NHL 60-minute regulation-time line. Limit: 12
   * market IDs per request.
   */
  marketIds?: IdList;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Only return main lines (primary odds, not alternates). On opening and closing endpoints, this
   * selects main lines in the snapshot. Use history to follow which line was main at each
   * timestamp. Default: false.
   */
  mainLine?: boolean;
  /**
   * Exclude currently closed lines when `true`. Omit or set `false` to retrieve completed
   * historical snapshots; an event can remain when no prices match. Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.events.bestLine()`. */
export interface EventsBestLineParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Period name to compare. Unknown names fall back to period_full_game. Default:
   * period_full_game.
   */
  period?: Period;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.events.plays()`. */
export interface EventsPlaysParams {
  /**
   * Number of plays to return. The most recent plays are selected (with `after_sequence`, the
   * oldest plays after the cursor), then returned in ascending `sequence` order. Values above 500
   * are capped. Default: 50.
   */
  limit?: number;
  /**
   * Pagination cursor: returns plays with `sequence` lower than this value. Use the lowest
   * `sequence` from the previous page to walk backwards through long games. Cannot be combined
   * with `after_sequence`.
   */
  beforeSequence?: number;
  /**
   * Catch-up cursor: returns plays with `sequence` higher than this value, oldest first, up to
   * `limit`. Pass the highest `sequence` you already have to fetch newer plays; if a page returns
   * `limit` plays, repeat with the new highest `sequence`. Cannot be combined with
   * `before_sequence` (HTTP 400). `0` or a non-numeric value is ignored, and you get the newest
   * plays. It does not return corrections to plays you already have.
   */
  afterSequence?: number;
}

/** Query parameters for `client.events.delta()`. */
export interface EventsDeltaParams {
  /**
   * Delta cursor (36-character UUID). Use `00000000-0000-0000-0000-000000000000` for initial
   * fetch, then pass the `delta_last_id` from the previous response.
   */
  lastId: string;
  /** Filter by sport ID. */
  sportId?: number;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * The `meta.affiliate_visibility_token` from the response that gave you your starting cursor.
   * Send it on every poll. It identifies the set of sportsbooks that were available at that time.
   * Without it, the request still returns changes, but every response sets `meta.reset_required`
   * to `true`. If the set has changed since, the API returns HTTP 409 with no changes.
   */
  affiliateVisibilityToken?: string;
}

/** Query parameters for `client.markets.list()`. */
export interface MarketsListParams {
  /**
   * Optional comma-separated class filter. Accepted tokens: core, prop, future, special. Tokens
   * are trimmed, case-sensitive and deduplicated; blank tokens are ignored. An empty or
   * whitespace-only value is absent. Values within this filter combine with OR; different filters
   * combine with AND. An unknown token returns 400.
   */
  class?: StringList;
  /**
   * Optional comma-separated family filter. Accepted tokens: moneyline, spread, total, team_total,
   * player_ou, winning_margin, outright_winner, top_scorer, win_total, top_n_finish, make_cut,
   * exact_result, other. Tokens are trimmed, case-sensitive and deduplicated; blank tokens are
   * ignored. An empty or whitespace-only value is absent. Values combine with OR, and filters
   * combine with AND. An unknown token returns 400.
   */
  family?: StringList;
  /**
   * Optional comma-separated scope filter. Accepted tokens: game, team, player, competition.
   * Tokens are trimmed, case-sensitive and deduplicated; blank tokens are ignored. An empty or
   * whitespace-only value is absent. Values combine with OR, and filters combine with AND. An
   * unknown token returns 400. Definitions without a recorded scope are excluded when this filter
   * is active.
   */
  scope?: StringList;
  /**
   * Optional comma-separated settlement filter. Accepted tokens: event, tournament, season. Tokens
   * are trimmed, case-sensitive and deduplicated; blank tokens are ignored. An empty or
   * whitespace-only value is absent. Values combine with OR, and filters combine with AND. An
   * unknown token returns 400.
   */
  settlement?: StringList;
  /**
   * One positive sport ID between 1 and 4294967295. Unknown valid IDs return an empty list;
   * invalid IDs return 400.
   */
  sportId?: number;
}

/** Query parameters for `client.markets.available()`. */
export interface MarketsAvailableParams {
  /**
   * Market IDs to filter. Omit or leave blank to return all otherwise available market
   * definitions. Limit 12 nonblank, trimmed entries per request; duplicates count toward this
   * limit. More than 12 returns HTTP 400.
   */
  marketIds?: IdList;
  /** Sportsbook/affiliate IDs to filter. */
  affiliateIds?: IdList;
  /**
   * Canonical participant IDs. An absent value leaves the participant filter unset; the listing
   * parses at most 99 IDs.
   */
  participantIds?: IdList;
  /**
   * Participant kind filter: TYPE_TEAM, TYPE_PLAYER or TYPE_RESULT. The short forms team, player
   * and result work too. Other values are treated as no type filter.
   */
  participantType?: ParticipantType;
  /**
   * Set to 1 or true to omit definitions without matching open prices; omitted or other values
   * include closed-market definitions.
   */
  hideClosedMarkets?: boolean;
  /**
   * Set to 1 to add event_count, open_event_count and book_count to each market definition.
   * Omitted and all other values keep the legacy response shape.
   */
  includeCounts?: boolean;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
}

/** Query parameters for `client.markets.availableByDate()`. */
export interface MarketsAvailableByDateParams {
  /**
   * Market IDs to filter. Omit or leave blank to return all otherwise available market
   * definitions. Limit 12 nonblank, trimmed entries per request; duplicates count toward this
   * limit. More than 12 returns HTTP 400.
   */
  marketIds?: IdList;
  /** Sportsbook/affiliate IDs to filter. */
  affiliateIds?: IdList;
  /**
   * Canonical participant IDs. An absent value leaves the participant filter unset; the listing
   * parses at most 99 IDs.
   */
  participantIds?: IdList;
  /**
   * Participant kind filter: TYPE_TEAM, TYPE_PLAYER or TYPE_RESULT. The short forms team, player
   * and result work too. Other values are treated as no type filter.
   */
  participantType?: ParticipantType;
  /**
   * Set to 1 or true to omit definitions without matching open prices; omitted or other values
   * include closed-market definitions.
   */
  hideClosedMarkets?: boolean;
  /**
   * Set to 1 to add event_count, open_event_count and book_count to each market definition.
   * Omitted and all other values keep the legacy response shape.
   */
  includeCounts?: boolean;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
}

/** Query parameters for `client.markets.forEvent()`. */
export interface MarketsForEventParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Optional comma-separated market IDs, trimmed with blank tokens ignored. Omit or leave blank to
   * return all market definitions available for this event; this endpoint does not use the
   * event-price endpoint's default market IDs 1,2,3. At most 12 IDs are accepted; more returns
   * HTTP 400.
   */
  marketIds?: IdList;
  /**
   * Canonical participant IDs. An absent value leaves the participant filter unset; the listing
   * parses at most 99 IDs.
   */
  participantIds?: IdList;
  /**
   * Participant kind filter: TYPE_TEAM, TYPE_PLAYER or TYPE_RESULT. The short forms team, player
   * and result work too. Other values are treated as no type filter.
   */
  participantType?: ParticipantType;
  /**
   * Optional comma-separated affiliate IDs used to filter the price rows that determine which
   * market definitions are returned. On this endpoint, 0 is an ordinary filter value, not the
   * scores-only sentinel used by selected event-odds endpoints.
   */
  affiliateIds?: IdList;
  /**
   * Omitted, blank, or the case-insensitive exact value false includes definitions with matching
   * closed-price rows. Any other nonempty value filters to currently open price rows. The value is
   * not whitespace-trimmed. This event endpoint uses hide_closed, not hide_closed_markets.
   */
  hideClosed?: boolean;
  /**
   * Optional comma-separated catalog class filter: core, prop, future, special. Values are
   * case-sensitive, trimmed, and blank tokens are ignored. Valid values are OR-combined; class and
   * family filters combine with AND. Unknown tokens are ignored, and an all-unknown or blank
   * filter is absent. Uncatalogued markets use class=special for this filter.
   */
  class?: StringList;
  /**
   * Optional comma-separated catalog family filter: moneyline, spread, total, team_total,
   * player_ou, winning_margin, outright_winner, top_scorer, win_total, top_n_finish, make_cut,
   * exact_result, other. Values are case-sensitive, trimmed, and blank tokens are ignored. Valid
   * values are OR-combined; class and family filters combine with AND. Unknown tokens are ignored,
   * and an all-unknown or blank filter is absent.
   */
  family?: StringList;
  /**
   * Set to 1 to add distinct matching enabled sportsbook coverage in book_count. Omitted or other
   * values keep the legacy definition response.
   */
  includeCounts?: boolean;
}

/** Query parameters for `client.markets.history()`. */
export interface MarketsHistoryParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Market IDs to filter. Defaults to `1,2,3`; maximum 12. Filtered literally, so live IDs are not
   * added automatically; pass `41,42,43,96` for in-play history (for example `1,2,3,41,42,43,96`).
   */
  marketIds?: IdList;
  /**
   * Optional comma-separated sportsbook ids, any number. Omitted means every sportsbook your plan
   * includes; ids your plan does not include are left out. Repeated ids count once. Required with
   * `main_line=true`, where it takes 1 to 3 ids, for example `19` (DraftKings), `19,23`
   * (DraftKings and FanDuel), or `19,23,22` (DraftKings, FanDuel, and BetMGM).
   */
  affiliateIds?: IdList;
  /**
   * Inclusive lower timestamp bound in RFC3339. Invalid timestamps are ignored by the current
   * handler; plan history/data-delay limits still apply.
   */
  from?: DateTimeInput;
  /**
   * Inclusive upper timestamp bound in RFC3339. Invalid timestamps are ignored by the current
   * handler; plan history/data-delay limits still apply.
   */
  to?: DateTimeInput;
  /**
   * Maximum rows on each page, default 1000. A value above 5000 returns up to 5000 rows; zero, a
   * negative number, or a non-numeric value uses 1000. Without `main_line`, the limit applies to
   * each requested market, and one response carries at most 15,000 rows. With `main_line=true`, it
   * applies to the whole response.
   */
  limit?: number;
  /**
   * Page token. Leave it out for the first page. While `meta.has_more` is `true`, send the same
   * request again with `cursor` set to `meta.next_cursor` to read older rows. The token is opaque,
   * so pass it back unchanged. An invalid token, or one used with a different `main_line` setting,
   * returns HTTP 400.
   */
  cursor?: string;
  /**
   * When `true`, return only history rows (or chart points) that were the sportsbook's main line
   * when written: `is_main_line` = true on history rows, `m` = true on chart points. Sorted by
   * time, each change of the line value for a participant is a main-line move at that timestamp.
   * Default: false.
   */
  mainLine?: boolean;
}

/** Query parameters for `client.markets.opening()`. */
export interface MarketsOpeningParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Market IDs, up to 12. Omit or leave blank for the default `1,2,3`; this endpoint does not use
   * the sport-aware `1,2,3,563` default of the event price endpoints. More than 12 returns HTTP
   * 400.
   */
  marketIds?: IdList;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.markets.lineHistory()`. */
export interface MarketsLineHistoryParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Filter by the public canonical `participant_id` returned by `GET /api/v2/markets/participants`
   * for this event and market. For totals (market `3`), use the discovered `TYPE_RESULT` Over or
   * Under participant ID; do not substitute the participant record `id`.
   */
  participantId?: number;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Exact line to match. Positive spreads need their plus sign, such as `+3.5`. If you write the
   * URL yourself, send that as `%2B3.5`.
   */
  line?: number | string;
  /**
   * Inclusive lower timestamp bound in RFC3339. Invalid timestamps are ignored by the current
   * handler; plan history/data-delay limits still apply.
   */
  from?: DateTimeInput;
  /**
   * Inclusive upper timestamp bound in RFC3339. Invalid timestamps are ignored by the current
   * handler; plan history/data-delay limits still apply.
   */
  to?: DateTimeInput;
  /**
   * Maximum points across all returned sportsbooks, default 1000. A value above 5000 returns up to
   * 5000 points; zero, a negative number, or a non-numeric value uses 1000.
   */
  limit?: number;
  /**
   * When `true`, return only history rows (or chart points) that were the sportsbook's main line
   * when written: `is_main_line` = true on history rows, `m` = true on chart points. Sorted by
   * time, each change of the line value for a participant is a main-line move at that timestamp.
   * Default: false.
   */
  mainLine?: boolean;
}

/** Query parameters for `client.markets.priceHistory()`. */
export interface MarketsPriceHistoryParams {
  /**
   * Market line price IDs (max 50). A missing list, more than 50 entries, or any non-numeric or
   * empty entry returns HTTP 400.
   */
  marketLinePriceIds: IdList;
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Inclusive lower timestamp bound in RFC3339. Invalid timestamps are ignored by the current
   * handler; plan history/data-delay limits still apply.
   */
  from?: DateTimeInput;
  /**
   * Inclusive upper timestamp bound in RFC3339. Invalid timestamps are ignored by the current
   * handler; plan history/data-delay limits still apply.
   */
  to?: DateTimeInput;
  /**
   * Maximum rows across all requested IDs, newest first, default 1000. A value above 5000 returns
   * up to 5000 rows; zero, a negative number, or a non-numeric value uses 1000. This route has no
   * paging and its `meta.has_more` is always `false`: when `meta.count` equals your limit, use
   * `from` and `to` to read the older rows.
   */
  limit?: number;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * When `true`, return only history rows (or chart points) that were the sportsbook's main line
   * when written: `is_main_line` = true on history rows, `m` = true on chart points. Sorted by
   * time, each change of the line value for a participant is a main-line move at that timestamp.
   * Default: false.
   */
  mainLine?: boolean;
}

/** Query parameters for `client.markets.participants()`. */
export interface MarketsParticipantsParams {
  /** Canonical V2 event ID that scopes participant discovery. */
  eventId: string;
  /** Market IDs. Defaults to `1,2,3` when omitted. */
  marketIds?: IdList;
  /**
   * Canonical participant IDs. An absent value leaves the participant filter unset; the listing
   * parses at most 99 IDs.
   */
  participantIds?: IdList;
  /**
   * Participant kind filter: TYPE_TEAM, TYPE_PLAYER or TYPE_RESULT. The short forms team, player
   * and result work too. Other values are treated as no type filter.
   */
  participantType?: ParticipantType;
}

/** Query parameters for `client.markets.delta()`. */
export interface MarketsDeltaParams {
  /**
   * Return changes with ID greater than this value. On known zero-delay access, obtain a positive
   * whole-integer initial cursor from `meta.delta_last_id` in a scoped v2 events snapshot that
   * explicitly reports `X-Data-Delay-Seconds: 0`. Older cursors are not rejected for age; keep
   * polling while `meta.has_more` is `true`. Do not use `0` as a fallback.
   */
  lastId: number | string;
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Filter by sport ID. A non-integer value returns HTTP 400. With `market_ids` omitted, the sport
   * also selects the default market set.
   */
  sportId?: number;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Literal comma-separated market-ID filter, up to 12 IDs; more returns HTTP 400. Omit it for the
   * default `1,2,3`, or `1,2,3,563` for soccer leagues and NHL when `sport_id` is set; the default
   * does not add in-play IDs. To poll full-game core updates before and during play, include
   * `1,2,3,41,42,43`; event snapshots expand `1,2,3` to include the in-play IDs.
   */
  marketIds?: IdList;
  /** Filter by event ID. */
  eventId?: string;
  /**
   * Maximum returned delta rows. Default 1000; invalid or nonpositive values use 1000 and values
   * above 5000 are capped.
   */
  limit?: number;
  /**
   * The `meta.affiliate_visibility_token` from the response that gave you your starting cursor.
   * Send it on every poll. It identifies the set of sportsbooks that were available at that time.
   * Without it, the request still returns changes, but every response sets `meta.reset_required`
   * to `true`. If the set has changed since, the API returns HTTP 409 with no changes.
   */
  affiliateVisibilityToken?: string;
}

/** Query parameters for `client.odds.bestLine()`. */
export interface OddsBestLineParams {
  /** The unique event ID. */
  eventId: string;
  /** Market ID to price. */
  marketId: number;
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Initial/exact period ID, default 0 (full game). Presence is authoritative: supplying
   * period_id=0, an empty value, or an invalid value prevents live-twin fallback; empty/invalid
   * input retains the existing parser default 0. Only when this parameter is omitted, include_live
   * is not literal false, and the fully filtered original result is empty may the handler retry a
   * declared live-market twin.
   */
  periodId?: number;
  /**
   * Participant to price. Without it, all participants are ranked together, and `best` can be
   * either side. On a moneyline that is usually the underdog.
   */
  participantId?: number;
  /**
   * Numeric participant type: `1` team, `2` player, `3` result. `0` or omission does not restrict
   * the type.
   */
  participantType?: number;
  /** Exact market participant row to price. */
  marketParticipantId?: number;
  /** Use over or under to rank total-style markets by bettor-favorable line before price. */
  side?: TotalSide;
  /**
   * Exact line to match. Positive spreads need their plus sign, such as `+3.5`. If you write the
   * URL yourself, send that as `%2B3.5`. Omit to allow main-line ranking.
   */
  line?: number | string;
  /** Include alternate and extended lines. Default: false. */
  includeAlternates?: boolean;
  /** Sportsbook affiliate IDs to include. */
  affiliateIds?: IdList;
  /**
   * Maximum ranked prices to return. Every side of the market counts, so the default of 25 can
   * leave out sportsbooks. To rank one side, add `participant_id`. To get more rows, raise
   * `limit`.
   */
  limit?: number;
  /**
   * After the requested market/period yields no eligible prices, allow an automatic retry against
   * its catalog-declared live market twin only when period_id is entirely absent. Only literal
   * false disables this retry. Does not combine base and live prices, replace a nonempty base
   * result, or bypass sportsbook, participant, alternate-line, delay, prop or live-odds
   * entitlements. Default: true.
   */
  includeLive?: boolean;
}

/** Query parameters for `client.odds.bestLineForEvent()`. */
export interface OddsBestLineForEventParams {
  /** Market ID to price. */
  marketId: number;
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Initial/exact period ID, default 0 (full game). Presence is authoritative: supplying
   * period_id=0, an empty value, or an invalid value prevents live-twin fallback; empty/invalid
   * input retains the existing parser default 0. Only when this parameter is omitted, include_live
   * is not literal false, and the fully filtered original result is empty may the handler retry a
   * declared live-market twin.
   */
  periodId?: number;
  /**
   * Participant to price. Without it, all participants are ranked together, and `best` can be
   * either side. On a moneyline that is usually the underdog.
   */
  participantId?: number;
  /**
   * Numeric participant type: `1` team, `2` player, `3` result. `0` or omission does not restrict
   * the type.
   */
  participantType?: number;
  /** Exact market participant row to price. */
  marketParticipantId?: number;
  /** Use over or under to rank total-style markets by bettor-favorable line before price. */
  side?: TotalSide;
  /**
   * Exact line to match. Positive spreads need their plus sign, such as `+3.5`. If you write the
   * URL yourself, send that as `%2B3.5`. Omit to allow main-line ranking.
   */
  line?: number | string;
  /** Include alternate and extended lines. Default: false. */
  includeAlternates?: boolean;
  /** Sportsbook affiliate IDs to include. */
  affiliateIds?: IdList;
  /**
   * Maximum ranked prices to return. Every side of the market counts, so the default of 25 can
   * leave out sportsbooks. To rank one side, add `participant_id`. To get more rows, raise
   * `limit`.
   */
  limit?: number;
  /**
   * After the requested market/period yields no eligible prices, allow an automatic retry against
   * its catalog-declared live market twin only when period_id is entirely absent. Only literal
   * false disables this retry. Does not combine base and live prices, replace a nonempty base
   * result, or bypass sportsbook, participant, alternate-line, delay, prop or live-odds
   * entitlements. Default: true.
   */
  includeLive?: boolean;
}

/** Query parameters for `client.odds.bestLines()`. */
export interface OddsBestLinesParams {
  /** Market ID to price. */
  marketId: number;
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
  /** Market period. Defaults to the full-game period. */
  periodId?: number;
  /** Optional participant to price across all events on the date. */
  participantId?: number;
  /**
   * Numeric participant type: `1` team, `2` player, `3` result. `0` or omission does not restrict
   * the type.
   */
  participantType?: number;
  /** Exact market participant row to price. */
  marketParticipantId?: number;
  /** Use over or under to rank total-style markets by bettor-favorable line before price. */
  side?: TotalSide;
  /**
   * Exact line to match. Positive spreads need their plus sign, such as `+3.5`. If you write the
   * URL yourself, send that as `%2B3.5`. Omit to rank main lines by bettor-favorable line, then
   * price.
   */
  line?: number | string;
  /** Include alternate and extended lines in the ranking pool. Default: false. */
  includeAlternates?: boolean;
  /** Sportsbook affiliate IDs to include. */
  affiliateIds?: IdList;
  /** Include ranked matching prices under each best-line row. Default: false. */
  includeAll?: boolean;
  /** Maximum ranked prices per best-line row when include_all=true. Default: 5. */
  allLimit?: number;
  /** Maximum raw price rows to inspect before grouping. Default: 10000. */
  sampleLimit?: number;
  /** Maximum best-line rows to return. Default: 250. */
  limit?: number;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
}

/** Query parameters for `client.odds.consensus()`. */
export interface OddsConsensusParams {
  /** Required event identifier. */
  eventId: string;
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
  /** Prematch two-way market ID. Defaults to 1 (moneyline); a live market is rejected. */
  marketId?: number;
  /** Period ID; omitted or malformed uses 0 (full game). Default: 0. */
  periodId?: number;
  /**
   * Exact line to match. Positive spreads need their plus sign, such as `+3.5`. If you write the
   * URL yourself, send that as `%2B3.5`.
   */
  line?: number | string;
  /**
   * Consider alternate/extended lines when no exact line is specified; malformed values use false.
   * Default: false.
   */
  includeAlternates?: boolean;
  /**
   * Positive affiliate IDs, intersected with the caller's allowed books. Invalid or blank list
   * entries are ignored.
   */
  affiliateIds?: IdList;
  /** Method to remove sportsbook margin. Unsupported values return 400. Default: power. */
  devig?: DevigMethod;
  /**
   * Minimum independent books. Missing/invalid/below 3 uses 3; values above 20 are capped at 20.
   * Default: 3.
   */
  minBooks?: number;
  /** Include accepted book contributions and excluded-book reasons. Default: true. */
  includeBooks?: boolean;
  /**
   * Include exchange-price dislocation cross-checks; exchanges do not vote in the sportsbook core.
   * Default: true.
   */
  includeExchanges?: boolean;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  participantId?: number;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  participantType?: number;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  marketParticipantId?: number;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  side?: TotalSide;
}

/** Query parameters for `client.odds.consensusForEvent()`. */
export interface OddsConsensusForEventParams {
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
  /** Prematch two-way market ID. Defaults to 1 (moneyline); a live market is rejected. */
  marketId?: number;
  /** Period ID; omitted or malformed uses 0 (full game). Default: 0. */
  periodId?: number;
  /**
   * Exact line to match. Positive spreads need their plus sign, such as `+3.5`. If you write the
   * URL yourself, send that as `%2B3.5`.
   */
  line?: number | string;
  /**
   * Consider alternate/extended lines when no exact line is specified; malformed values use false.
   * Default: false.
   */
  includeAlternates?: boolean;
  /**
   * Positive affiliate IDs, intersected with the caller's allowed books. Invalid or blank list
   * entries are ignored.
   */
  affiliateIds?: IdList;
  /** Method to remove sportsbook margin. Unsupported values return 400. Default: power. */
  devig?: DevigMethod;
  /**
   * Minimum independent books. Missing/invalid/below 3 uses 3; values above 20 are capped at 20.
   * Default: 3.
   */
  minBooks?: number;
  /** Include accepted book contributions and excluded-book reasons. Default: true. */
  includeBooks?: boolean;
  /**
   * Include exchange-price dislocation cross-checks; exchanges do not vote in the sportsbook core.
   * Default: true.
   */
  includeExchanges?: boolean;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  participantId?: number;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  participantType?: number;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  marketParticipantId?: number;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  side?: TotalSide;
}

/** Query parameters for `client.odds.consensusByDate()`. */
export interface OddsConsensusByDateParams {
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /** Prematch two-way market ID. Defaults to 1 (moneyline); a live market is rejected. */
  marketId?: number;
  /** Period ID; omitted or malformed uses 0 (full game). Default: 0. */
  periodId?: number;
  /**
   * Exact line to match. Positive spreads need their plus sign, such as `+3.5`. If you write the
   * URL yourself, send that as `%2B3.5`.
   */
  line?: number | string;
  /**
   * Consider alternate/extended lines when no exact line is specified; malformed values use false.
   * Default: false.
   */
  includeAlternates?: boolean;
  /**
   * Positive affiliate IDs, intersected with the caller's allowed books. Invalid or blank list
   * entries are ignored.
   */
  affiliateIds?: IdList;
  /** Method to remove sportsbook margin. Unsupported values return 400. Default: power. */
  devig?: DevigMethod;
  /**
   * Minimum independent books. Missing/invalid/below 3 uses 3; values above 20 are capped at 20.
   * Default: 3.
   */
  minBooks?: number;
  /** Include accepted book contributions and excluded-book reasons. Default: false. */
  includeBooks?: boolean;
  /**
   * Include exchange-price dislocation cross-checks; exchanges do not vote in the sportsbook core.
   * Default: true.
   */
  includeExchanges?: boolean;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  participantId?: number;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  participantType?: number;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  marketParticipantId?: number;
  /**
   * Parsed by the shared query helper but ignored for consensus; both opposing sides must be
   * retained. Do not use this as a consensus selector.
   */
  side?: TotalSide;
  /**
   * Raw candidate read cap. Missing/invalid/below 1 uses 10000; capped at 20000. Default: 10000.
   */
  sampleLimit?: number;
  /** Maximum consensus rows. Missing/invalid/below 1 uses 250; capped at 1000. Default: 250. */
  limit?: number;
}

/** Query parameters for `client.odds.dislocations()`. */
export interface OddsDislocationsParams {
  /** Required event identifier. */
  eventId: string;
  /**
   * Odds representation for REST prices (american, decimal, fractional, probability). Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Optional prematch market ID. Omit to scan all prematch markets (moneyline, spread, total,
   * halves/quarters, team totals, player props, and 3-way); live markets are rejected with 400.
   */
  marketId?: number;
  /**
   * Optional non-live period ID (0 is full game). Omit to scan all non-live periods; live periods
   * are rejected with 400.
   */
  periodId?: number;
  /**
   * Exact line to match. Keeps only the rows at this line; both sides are still priced, also when
   * the other side has another line. Positive spreads need their plus sign, such as `+3.5`. If you
   * write the URL yourself, send that as `%2B3.5`.
   */
  line?: number | string;
  /** Consider alternate/extended lines when no exact line is specified. Default: false. */
  includeAlternates?: boolean;
  /**
   * Positive affiliate IDs. Keeps only the rows of these venues. Fair value is still priced from
   * every eligible sportsbook, so one exchange alone returns its rows.
   */
  affiliateIds?: IdList;
  /** Target venue class to score against sportsbook fair consensus. Defaults to exchange. */
  venueType?: VenueType;
  /**
   * Minimum positive probability dislocation in basis points (non-negative integer). Defaults to
   * 50.
   */
  minEdgeBps?: number;
  /**
   * Minimum `liquidity_usd` for exchange rows. With a value above `0`, exchange rows below it or
   * without a size are left out. Matchbook (`16`) and Onyx Odds (`38`) send no size, so set `0` to
   * get their rows. Sportsbook rows are not filtered. Defaults to 100.
   */
  minLiquidityUsd?: number;
  /** Ranking order for returned dislocations. Defaults to edge (dislocation_bps descending). */
  sort?: DislocationSort;
  /** Method to remove sportsbook margin. Unsupported values return 400. Default: power. */
  devig?: DevigMethod;
  /**
   * Minimum independent books required for consensus. Missing/invalid/below 3 uses 3; values above
   * 20 are capped at 20. Default: 3.
   */
  minBooks?: number;
  /**
   * Maximum dislocation rows to return. Missing/invalid/below 1 uses 250; capped at 1000.
   * `meta.as_of` is the newest of all matching rows, also the ones past the limit. Default: 250.
   */
  limit?: number;
}

/** Query parameters for `client.odds.dislocationsForEvent()`. */
export interface OddsDislocationsForEventParams {
  /**
   * Odds representation for REST prices (american, decimal, fractional, probability). Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Optional prematch market ID. Omit to scan all prematch markets (moneyline, spread, total,
   * halves/quarters, team totals, player props, and 3-way); live markets return 400.
   */
  marketId?: number;
  /**
   * Optional non-live period ID (0 is full game). Omit to scan all non-live periods; live periods
   * return 400.
   */
  periodId?: number;
  /**
   * Exact line to match. Keeps only the rows at this line; both sides are still priced, also when
   * the other side has another line. Positive spreads need their plus sign, such as `+3.5`. If you
   * write the URL yourself, send that as `%2B3.5`.
   */
  line?: number | string;
  /** Consider alternate/extended lines when no exact line is specified. Default: false. */
  includeAlternates?: boolean;
  /**
   * Positive affiliate IDs. Keeps only the rows of these venues. Fair value is still priced from
   * every eligible sportsbook, so one exchange alone returns its rows.
   */
  affiliateIds?: IdList;
  /** Target venue class to score against sportsbook fair consensus. Defaults to exchange. */
  venueType?: VenueType;
  /** Minimum positive probability dislocation in basis points. Defaults to 50. */
  minEdgeBps?: number;
  /**
   * Minimum `liquidity_usd` for exchange rows. With a value above `0`, exchange rows below it or
   * without a size are left out. Matchbook (`16`) and Onyx Odds (`38`) send no size, so set `0` to
   * get their rows. Sportsbook rows are not filtered. Defaults to 100.
   */
  minLiquidityUsd?: number;
  /** Ranking order for returned dislocations (edge, ev, profit). Defaults to edge. */
  sort?: DislocationSort;
  /** Method to remove sportsbook margin. Default: power. */
  devig?: DevigMethod;
  /** Minimum independent books required for consensus (3..20). Defaults to 3. */
  minBooks?: number;
  /**
   * Maximum dislocation rows to return (1..1000). Defaults to 250. `meta.as_of` is the newest of
   * all matching rows, also the ones past the limit.
   */
  limit?: number;
}

/** Query parameters for `client.odds.dislocationsByDate()`. */
export interface OddsDislocationsByDateParams {
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Odds representation for REST prices (american, decimal, fractional, probability). Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Optional prematch market ID. Omit to scan all prematch markets (moneyline, spread, total,
   * halves/quarters, team totals, player props, and 3-way); live markets return 400.
   */
  marketId?: number;
  /**
   * Optional non-live period ID (0 is full game). Omit to scan all non-live periods; live periods
   * return 400.
   */
  periodId?: number;
  /**
   * Exact line to match. Keeps only the rows at this line; both sides are still priced, also when
   * the other side has another line. Positive spreads need their plus sign, such as `+3.5`. If you
   * write the URL yourself, send that as `%2B3.5`.
   */
  line?: number | string;
  /** Consider alternate/extended lines when no exact line is specified. Default: false. */
  includeAlternates?: boolean;
  /**
   * Positive affiliate IDs. Keeps only the rows of these venues. Fair value is still priced from
   * every eligible sportsbook, so one exchange alone returns its rows.
   */
  affiliateIds?: IdList;
  /** Target venue class to score against sportsbook fair consensus. Defaults to exchange. */
  venueType?: VenueType;
  /** Minimum positive probability dislocation in basis points. Defaults to 50. */
  minEdgeBps?: number;
  /**
   * Minimum `liquidity_usd` for exchange rows. With a value above `0`, exchange rows below it or
   * without a size are left out. Matchbook (`16`) and Onyx Odds (`38`) send no size, so set `0` to
   * get their rows. Sportsbook rows are not filtered. Defaults to 100.
   */
  minLiquidityUsd?: number;
  /** Ranking order for returned dislocations (edge, ev, profit). Defaults to edge. */
  sort?: DislocationSort;
  /** Method to remove sportsbook margin. Default: power. */
  devig?: DevigMethod;
  /** Minimum independent books required for consensus (3..20). Defaults to 3. */
  minBooks?: number;
  /** Has no effect on this route. Use `limit` to cap the number of rows. */
  sampleLimit?: number;
  /**
   * Maximum dislocation rows to return (1..1000). Defaults to 250. `meta.as_of` is the newest of
   * all matching rows, also the ones past the limit.
   */
  limit?: number;
}

/** Query parameters for `client.odds.steamers()`. */
export interface OddsSteamersParams {
  /** Required positive sport or league ID. */
  sportId: number;
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Event date as YYYY-MM-DD or Unix epoch timestamp. Omit for today, interpreted with offset.
   */
  date?: string;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Lookback in minutes. Omitted, malformed or below 1 uses 5; values above 120 are capped at 120.
   * A busy sport reaches the limit of 5,000 prices sooner. Default: 5.
   */
  windowMinutes?: number;
  /**
   * Positive affiliate IDs, intersected with the caller's allowed books. Invalid or blank list
   * entries are ignored.
   */
  affiliateIds?: IdList;
  /**
   * Maximum returned rows. Omitted, malformed or below 1 uses 25; values above 100 are capped at
   * 100. Default: 25.
   */
  limit?: number;
}

/** Query parameters for `client.odds.steamersByDate()`. */
export interface OddsSteamersByDateParams {
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Lookback in minutes. Omitted, malformed or below 1 uses 5; values above 120 are capped at 120.
   * A busy sport reaches the limit of 5,000 prices sooner. Default: 5.
   */
  windowMinutes?: number;
  /**
   * Positive affiliate IDs, intersected with the caller's allowed books. Invalid or blank list
   * entries are ignored.
   */
  affiliateIds?: IdList;
  /**
   * Maximum returned rows. Omitted, malformed or below 1 uses 25; values above 100 are capped at
   * 100. Default: 25.
   */
  limit?: number;
}

/** Query parameters for `client.odds.outliers()`. */
export interface OddsOutliersParams {
  /** Required positive sport or league ID. */
  sportId: number;
  /** Required positive affiliate ID of the target book to compare with its peers. */
  affiliateId: number;
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Event date as YYYY-MM-DD or Unix epoch timestamp. Omit for today, interpreted with offset.
   */
  date?: string;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Optional positive market ID. When supplied, period/participant/line/side/include_alternates
   * filters below apply.
   */
  marketId?: number;
  /**
   * Period ID; omitted or malformed uses 0 (full game). Applied only when market_id is supplied.
   * Default: 0.
   */
  periodId?: number;
  /**
   * Optional exact participant ID. 0 or omission does not restrict participant. Applied only when
   * market_id is supplied.
   */
  participantId?: number;
  /**
   * Numeric participant type: `1` team, `2` player, `3` result. `0` or omission does not restrict
   * the type. Applied only when market_id is supplied.
   */
  participantType?: number;
  /** Optional exact market participant ID. Applied only when market_id is supplied. */
  marketParticipantId?: number;
  /**
   * Use over or under to rank total lines from the bettor's perspective; omit for price-only
   * selection. Applied only when market_id is supplied.
   */
  side?: TotalSide;
  /**
   * Exact line to match. Positive spreads need their plus sign, such as `+3.5`. If you write the
   * URL yourself, send that as `%2B3.5`. Applied only when market_id is supplied.
   */
  line?: number | string;
  /**
   * Consider alternate/extended lines when no exact line is specified; malformed values use false.
   * Applied only when market_id is supplied. Default: false.
   */
  includeAlternates?: boolean;
  /**
   * Positive affiliate IDs, intersected with the caller's allowed books. Invalid or blank list
   * entries are ignored.
   */
  affiliateIds?: IdList;
  /** Minimum eligible peer prices. Omitted, malformed or below 1 uses 2. Default: 2. */
  minPeers?: number;
  /**
   * Maximum target-book candidates read before ranking. Omitted, malformed or below 1 uses 1000;
   * capped at 5000. Default: 1000.
   */
  sampleLimit?: number;
  /**
   * Maximum returned rows. Omitted, malformed or below 1 uses 25; values above 100 are capped at
   * 100. Default: 25.
   */
  limit?: number;
}

/** Query parameters for `client.odds.outliersByDate()`. */
export interface OddsOutliersByDateParams {
  /** Required positive affiliate ID of the target book to compare with its peers. */
  affiliateId: number;
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Optional positive market ID. When supplied, period/participant/line/side/include_alternates
   * filters below apply.
   */
  marketId?: number;
  /**
   * Period ID; omitted or malformed uses 0 (full game). Applied only when market_id is supplied.
   * Default: 0.
   */
  periodId?: number;
  /**
   * Optional exact participant ID. 0 or omission does not restrict participant. Applied only when
   * market_id is supplied.
   */
  participantId?: number;
  /**
   * Numeric participant type: `1` team, `2` player, `3` result. `0` or omission does not restrict
   * the type. Applied only when market_id is supplied.
   */
  participantType?: number;
  /** Optional exact market participant ID. Applied only when market_id is supplied. */
  marketParticipantId?: number;
  /**
   * Use over or under to rank total lines from the bettor's perspective; omit for price-only
   * selection. Applied only when market_id is supplied.
   */
  side?: TotalSide;
  /**
   * Exact line to match. Positive spreads need their plus sign, such as `+3.5`. If you write the
   * URL yourself, send that as `%2B3.5`. Applied only when market_id is supplied.
   */
  line?: number | string;
  /**
   * Consider alternate/extended lines when no exact line is specified; malformed values use false.
   * Applied only when market_id is supplied. Default: false.
   */
  includeAlternates?: boolean;
  /**
   * Positive affiliate IDs, intersected with the caller's allowed books. Invalid or blank list
   * entries are ignored.
   */
  affiliateIds?: IdList;
  /** Minimum eligible peer prices. Omitted, malformed or below 1 uses 2. Default: 2. */
  minPeers?: number;
  /**
   * Maximum target-book candidates read before ranking. Omitted, malformed or below 1 uses 1000;
   * capped at 5000. Default: 1000.
   */
  sampleLimit?: number;
  /**
   * Maximum returned rows. Omitted, malformed or below 1 uses 25; values above 100 are capped at
   * 100. Default: 25.
   */
  limit?: number;
}

/** Query parameters for `client.odds.parlayBook()`. */
export interface OddsParlayBookParams {
  /**
   * Additional comma-separated affiliate filter read by the shared access filter. Intersects body
   * affiliate_ids and plan-allowed books; omit to use only body/plan filters.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.odds.bestParlayBook()`. */
export interface OddsBestParlayBookParams {
  /**
   * Additional comma-separated affiliate filter read by the shared access filter. Intersects body
   * affiliate_ids and plan-allowed books; omit to use only body/plan filters.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.futures.list()`. */
export interface FuturesListParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Start of the window. A competition is returned when its `settle_by` is at or after this, i.e.
   * it has not finished yet. RFC3339 timestamp or `YYYY-MM-DD`; date-only values use the `offset`
   * timezone.
   */
  from?: string;
  /**
   * End of the window. A competition is returned when its `event_date` (start) is at or before
   * this. RFC3339 timestamp or `YYYY-MM-DD`, inclusive; date-only values use the `offset`
   * timezone. Unbounded when omitted.
   */
  to?: string;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /** Maximum events returned per page (values above 200 are clamped to 200). Default: 50. */
  limit?: number;
  /**
   * Opaque keyset page token. Pass `meta.next_cursor` from the previous response verbatim; omit
   * for the first page. Do not parse or construct the token.
   */
  cursor?: string;
  /**
   * Set to `true` to include settled markets (with their graded `settlement` entries) and terminal
   * (finished/canceled) competition events. Also lifts the default `from=now`, so settled history
   * is reachable: add explicit `from`/`to` bounds to scope it.
   */
  includeSettled?: boolean;
  /**
   * Market IDs, intersected with the future-class market set (1141 = Tournament Winner on every
   * futures sport). `GET /api/v2/markets?class=future` lists the whole set. When omitted, all
   * future-class markets are returned. Game-market IDs match no markets here (events still return,
   * with empty markets arrays).
   */
  marketIds?: IdList;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * all returns all matching lines. main filters to main lines, including closed main lines; the
   * futures shared price loader applies this filter. Default: all.
   */
  lineScope?: LineScope;
  /**
   * Only literal false disables automatic live-market twin expansion in the shared price loader.
   * Futures definitions ordinarily have no such twin; explicit requested IDs and plan filters
   * still apply. Default: true.
   */
  includeLive?: boolean;
  /**
   * Set true to omit currently closed price cells from the returned futures market tree;
   * settlement/event visibility is separately controlled by include_settled on the listing.
   * Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.futures.get()`. */
export interface FuturesGetParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Market IDs, intersected with the future-class market set. When omitted, all future-class
   * markets are returned.
   */
  marketIds?: IdList;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * all returns all matching lines. main filters to main lines, including closed main lines; the
   * futures shared price loader applies this filter. Default: all.
   */
  lineScope?: LineScope;
  /**
   * Only literal false disables automatic live-market twin expansion in the shared price loader.
   * Futures definitions ordinarily have no such twin; explicit requested IDs and plan filters
   * still apply. Default: true.
   */
  includeLive?: boolean;
  /**
   * Set true to omit currently closed price cells from the returned futures market tree;
   * settlement/event visibility is separately controlled by include_settled on the listing.
   * Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.promotions.list()`. */
export interface PromotionsListParams {
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
  /** Positive affiliate IDs, at most 100 entries. Duplicate IDs are deduplicated. */
  affiliateIds?: IdList;
  /** Positive sport ID. */
  sportId?: number;
  /** Exact event identifier; surrounding whitespace is trimmed. */
  eventId?: string;
  /** Promotion category. Omit to include every supported type. */
  type?: PromotionType;
  /** all includes active, suspended, and expired promotions. Default: active. */
  status?: PromotionStatusFilter;
  /**
   * UTC YYYY-MM-DD matching starts_at from midnight inclusive to the next midnight exclusive.
   * Excludes records with null starts_at.
   */
  date?: DateInput;
  /** Page size; 1 to 500, default 100. Values outside the range return 400. */
  limit?: number;
  /** Opaque next_cursor from the previous page. */
  cursor?: string;
}

/** Query parameters for `client.teams.stats()`. */
export interface TeamsStatsParams {
  /**
   * Statistic definition IDs, in requested order; only the first 12 nonempty IDs are used. Takes
   * precedence over the legacy stat_ids alias.
   */
  statsIds?: IdList;
  /**
   * Season year, such as `2027` for the 2026-27 NBA season. Send it with every request. Without
   * it, accounts created before September 7, 2026 get the current calendar year, and newer
   * accounts get the current season of the sport. Invalid integers return 400 text/plain: Invalid
   * year parameter.
   */
  year?: number;
  /**
   * Season type ID. Default `2`, the regular season in most sports; `3` is the postseason. Send
   * `1` for the career record of a UFC fighter.
   */
  seasonType?: number | string;
  /** Legacy alias of stats_ids. Used only when stats_ids is absent; at most 12 nonempty IDs. */
  statIds?: IdList;
}

/** Query parameters for `client.teams.playerStats()`. */
export interface TeamsPlayerStatsParams {
  /**
   * Statistic definition IDs, in requested order; only the first 12 nonempty IDs are used. Takes
   * precedence over the legacy stat_ids alias.
   */
  statsIds?: IdList;
  /**
   * Player IDs. Only the first six nonempty IDs are used; omit to include all matching players.
   */
  playerIds?: IdList;
  /**
   * Season year, such as `2027` for the 2026-27 NBA season. Send it with every request. Without
   * it, accounts created before September 7, 2026 get the current calendar year, and newer
   * accounts get the current season of the sport. Invalid integers return 400 text/plain: Invalid
   * year parameter.
   */
  year?: number;
  /**
   * Season type ID. Default `2`, the regular season in most sports and the season so far in
   * soccer; `3` is the postseason. For one stage of a soccer competition, send its ID from `GET
   * /api/v2/season_types`.
   */
  seasonType?: number | string;
  /** Legacy alias of stats_ids. Used only when stats_ids is absent; at most 12 nonempty IDs. */
  statIds?: IdList;
}

/** Query parameters for `client.stats.list()`. */
export interface StatsListParams {
  /** Filter by stat ID. */
  id?: number;
  /** Filter by sport ID. */
  sportId?: number;
}

/** Query parameters for `client.stats.forEvent()`. */
export interface StatsForEventParams {
  /**
   * Statistic definition IDs, in requested order; only the first 12 nonempty IDs are used. Takes
   * precedence over the legacy stat_ids alias.
   */
  statsIds?: IdList;
  /** Filter by team ID. */
  teamId?: number;
  /** Legacy alias of stats_ids. Used only when stats_ids is absent; at most 12 nonempty IDs. */
  statIds?: IdList;
}

/** Query parameters for `client.stats.playersForEvent()`. */
export interface StatsPlayersForEventParams {
  /**
   * Statistic definition IDs, in requested order; only the first 12 nonempty IDs are used. Takes
   * precedence over the legacy stat_ids alias.
   */
  statsIds?: IdList;
  /**
   * Player IDs. Only the first six nonempty IDs are used; omit to include all matching players.
   */
  playerIds?: IdList;
  /** Legacy alias of stats_ids. Used only when stats_ids is absent; at most 12 nonempty IDs. */
  statIds?: IdList;
}

/** Query parameters for `client.reference.affiliates()`. */
export interface ReferenceAffiliatesParams {
  /**
   * Optional affiliate expansions: regions and/or sports. Comma-separated values or repeated
   * include parameters are accepted.
   */
  include?: AffiliateInclude | readonly AffiliateInclude[];
  /**
   * One positive sport ID. Scopes each affiliate status to that sport and adds status_scope=sport.
   * When a successful lookup has no stored row for the requested sport, its scoped status defaults
   * to healthy, including for an unknown positive sport ID. This fallback does not prove sport
   * coverage. No sport row is synthesized.
   */
  sportId?: number;
}

/** Query parameters for `client.reference.sportsbooks()`. */
export interface ReferenceSportsbooksParams {
  /**
   * Optional affiliate expansions: regions and/or sports. Comma-separated values or repeated
   * include parameters are accepted.
   */
  include?: AffiliateInclude | readonly AffiliateInclude[];
  /**
   * One positive sport ID. Scopes each affiliate status to that sport and adds status_scope=sport.
   * When a successful lookup has no stored row for the requested sport, its scoped status defaults
   * to healthy, including for an unknown positive sport ID. This fallback does not prove sport
   * coverage. No sport row is synthesized.
   */
  sportId?: number;
}

/** Query parameters for `client.public.odds()`. */
export interface PublicOddsParams {
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
}

/** Query parameters for `client.public.schedule()`. */
export interface PublicScheduleParams {
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
}

/** Query parameters for `client.public.scheduleEvent()`. */
export interface PublicScheduleEventParams {
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
}

/** Query parameters for `client.public.tournament()`. */
export interface PublicTournamentParams {
  /**
   * Odds representation for REST prices. Absent or american preserves the existing response.
   * Fractional odds are reduced ratio strings; decimal and probability retain each source field's
   * number/string type. Probability is a 0..1 fraction. Off-board placeholders (including 0 and
   * 0.0001), nulls and nonnumeric sentinel strings stay unchanged. Numeric values with absolute
   * value below 100 are not converted. Default: american.
   */
  oddsFormat?: OddsFormat;
}

/** Query parameters for `client.v1.sports.dates()`. */
export interface V1SportsDatesParams {
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Date format: `iso8601` returns date strings, `epoch` returns Unix timestamps. Default:
   * iso8601.
   */
  format?: DateFormat;
  /**
   * Set to `true` to leave out events whose status is `STATUS_CANCELED` or `STATUS_CANCELLED`, so
   * a day that holds only canceled events is not listed. Any other value is ignored. By default
   * canceled events count toward the listed dates.
   */
  excludeCanceled?: boolean;
}

/** Query parameters for `client.v1.sports.schedule()`. */
export interface V1SportsScheduleParams {
  /**
   * Maximum schedule entries per page; defaults to 50. Values above 500 are clamped to 500;
   * non-numeric or less-than-one values fall back to 50.
   */
  limit?: number;
  /**
   * Optional season year stored on the event (which can differ from calendar year). Omit for all
   * season years.
   */
  seasonYear?: number;
  /** Optional season type ID from /api/v1/season_types. Omit for all season types. */
  seasonTypeId?: number;
  /**
   * Inclusive event-start bound in YYYY-MM-DD form when no cursor is supplied; defaults to current
   * time. An invalid value falls back to current time. Ignored when last_event_uuid is supplied.
   */
  from?: DateInput;
  /** Optional normalized team ID; keeps events where this is either the away or home team. */
  teamId?: number;
  /**
   * Exclusive UUID cursor from the last schedule row of the previous page. Use the same sort and
   * filters on subsequent pages.
   */
  lastEventUuid?: string;
  /**
   * Schedule order in event-UUID order. Use asc for later events or desc for earlier events.
   * Omitted defaults to asc; only desc selects descending order.
   */
  sort?: SortOrder;
  /**
   * Filter events where either normalized team belongs to this conference ID. Omit for all
   * conferences.
   */
  conferenceId?: number;
  /**
   * Filter events where either normalized team belongs to this division ID. Omit for all
   * divisions.
   */
  divisionId?: number;
  /**
   * Optional expansions. Repeat `include` for combinations (for example
   * `include=teams&include=all_periods`); comma-separated combinations are not parsed by this
   * legacy handler. Adds away_team_detail and home_team_detail for normalized teams.
   */
  include?: ScheduleInclude | readonly ScheduleInclude[];
}

/** Query parameters for `client.v1.events.list()`. */
export interface V1EventsListParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Filter events where either normalized team belongs to this conference ID. Omit for all
   * conferences.
   */
  conferenceId?: number;
  /**
   * Filter events where either normalized team belongs to this division ID. Omit for all
   * divisions.
   */
  divisionId?: number;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Event status values to exclude after the inclusion filter. Omit to exclude no statuses. */
  excludeStatus?: StringList;
  /**
   * Optional expansions. Repeat `include` for combinations (for example
   * `include=teams&include=all_periods`); comma-separated combinations are not parsed by this
   * legacy handler. Scores are always attached here. `teams` expands team metadata; `all_periods`
   * requires live-odds access on this V1 event view.
   */
  include?: V1EventsInclude | readonly V1EventsInclude[];
  /**
   * Optional comma-separated market IDs used by subscription filtering to scope V1 periods and
   * live lines. Core IDs 1,2,3,563 select full-game lines. This is a period/live-access scope, not
   * a V2 market projection: V1 still returns its composite moneyline/spread/total line objects.
   * Unavailable market classes are removed according to the plan.
   */
  marketIds?: IdList;
}

/** Query parameters for `client.v1.events.get()`. */
export interface V1EventsGetParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /** Affiliate IDs. */
  affiliateIds?: IdList;
  /**
   * Optional expansions. Repeat `include` for combinations (for example
   * `include=teams&include=all_periods`); comma-separated combinations are not parsed by this
   * legacy handler. `all_periods` is honored only with live-odds access on event snapshots;
   * `teams` expands team metadata; `scores`/`score` requests score details.
   */
  include?: V1EventInclude | readonly V1EventInclude[];
  /**
   * Optional comma-separated market IDs used by subscription filtering to scope V1 periods and
   * live lines. Core IDs 1,2,3,563 select full-game lines. This is a period/live-access scope, not
   * a V2 market projection: V1 still returns its composite moneyline/spread/total line objects.
   * Unavailable market classes are removed according to the plan.
   */
  marketIds?: IdList;
}

/** Query parameters for `client.v1.events.getByLine()`. */
export interface V1EventsGetByLineParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Optional expansions. Repeat `include` for combinations (for example
   * `include=teams&include=all_periods`); comma-separated combinations are not parsed by this
   * legacy handler. `all_periods` is honored only with live-odds access; `teams` requests team
   * metadata in the underlying line read; `scores`/`score` requests score details.
   */
  include?: V1EventInclude | readonly V1EventInclude[];
  /**
   * Optional comma-separated market IDs used by subscription filtering to scope V1 periods and
   * live lines. Core IDs 1,2,3,563 select full-game lines. This is a period/live-access scope, not
   * a V2 market projection: V1 still returns its composite moneyline/spread/total line objects.
   * Unavailable market classes are removed according to the plan.
   */
  marketIds?: IdList;
}

/** Query parameters for `client.v1.events.openers()`. */
export interface V1EventsOpenersParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Filter events where either normalized team belongs to this conference ID. Omit for all
   * conferences.
   */
  conferenceId?: number;
  /**
   * Filter events where either normalized team belongs to this division ID. Omit for all
   * divisions.
   */
  divisionId?: number;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Event status values to exclude after the inclusion filter. Omit to exclude no statuses. */
  excludeStatus?: StringList;
  /**
   * Optional expansions. Repeat `include` for combinations (for example
   * `include=teams&include=all_periods`); comma-separated combinations are not parsed by this
   * legacy handler. Scores are always attached here. `teams` expands team metadata; `all_periods`
   * requires live-odds access on this V1 event view.
   */
  include?: V1EventsInclude | readonly V1EventsInclude[];
  /**
   * Optional comma-separated market IDs used by subscription filtering to scope V1 periods and
   * live lines. Core IDs 1,2,3,563 select full-game lines. This is a period/live-access scope, not
   * a V2 market projection: V1 still returns its composite moneyline/spread/total line objects.
   * Unavailable market classes are removed according to the plan.
   */
  marketIds?: IdList;
}

/** Query parameters for `client.v1.events.closing()`. */
export interface V1EventsClosingParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Minutes behind UTC for the date boundary. Positive in the United States, negative for time
   * zones ahead of UTC. US zone values change with daylight saving time (daylight / standard), so
   * use the value in effect on the date you request. Eastern `240` / `300`, Central `300` / `360`,
   * Mountain `360` / `420`, Pacific `420` / `480`. Without this, the API day boundary is midnight
   * UTC. Default: 0.
   */
  offset?: number;
  /**
   * Filter events where either normalized team belongs to this conference ID. Omit for all
   * conferences.
   */
  conferenceId?: number;
  /**
   * Filter events where either normalized team belongs to this division ID. Omit for all
   * divisions.
   */
  divisionId?: number;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Event status values to exclude after the inclusion filter. Omit to exclude no statuses. */
  excludeStatus?: StringList;
  /**
   * Optional expansions. Repeat `include` for combinations (for example
   * `include=teams&include=all_periods`); comma-separated combinations are not parsed by this
   * legacy handler. Scores are always attached here. `teams` expands team metadata; `all_periods`
   * requires live-odds access on this V1 event view.
   */
  include?: V1EventsInclude | readonly V1EventsInclude[];
  /**
   * Optional comma-separated market IDs used by subscription filtering to scope V1 periods and
   * live lines. Core IDs 1,2,3,563 select full-game lines. This is a period/live-access scope, not
   * a V2 market projection: V1 still returns its composite moneyline/spread/total line objects.
   * Unavailable market classes are removed according to the plan.
   */
  marketIds?: IdList;
}

/** Query parameters for `client.v1.events.delta()`. */
export interface V1EventsDeltaParams {
  /**
   * Event-delta cursor (36 characters). This route rejects the all-zero bootstrap cursor with HTTP
   * 400. Start from the `meta.delta_last_id` of a V1 events response, or from the cursor that
   * `/api/v1/deltaV2` returns for `last_id=00000000-0000-0000-0000-000000000000`, then pass the
   * `meta.delta_last_id` from each response.
   */
  lastId: string;
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /** Optional exact sport ID. Omit to receive changes for all eligible sports. */
  sportId?: number;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * Optional expansions. Repeat `include` for combinations (for example
   * `include=teams&include=all_periods`); comma-separated combinations are not parsed by this
   * legacy handler. `all_periods` is honored only with live-odds access on event snapshots;
   * `teams` expands team metadata; `scores`/`score` requests score details.
   */
  include?: V1EventInclude | readonly V1EventInclude[];
  /**
   * The `meta.affiliate_visibility_token` from the response that gave you your starting cursor.
   * Send it on every poll. It identifies the set of sportsbooks that were available at that time.
   * Without it, the request still returns changes, but every response sets `meta.reset_required`
   * to `true`. If the set has changed since, the API returns HTTP 409 with no changes.
   */
  affiliateVisibilityToken?: string;
}

/** Query parameters for `client.v1.events.deltaV2()`. */
export interface V1EventsDeltaV2Params {
  /**
   * Event-delta cursor (36 characters). Use `00000000-0000-0000-0000-000000000000` to get the
   * current cursor with no deltas, then pass the `meta.delta_last_id` from each response.
   */
  lastId: string;
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /** Optional exact sport ID. Omit to receive changes for all eligible sports. */
  sportId?: number;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
  /**
   * The `meta.affiliate_visibility_token` from the response that gave you your starting cursor.
   * Send it on every poll. It identifies the set of sportsbooks that were available at that time.
   * Without it, the request still returns changes, but every response sets `meta.reset_required`
   * to `true`. If the set has changed since, the API returns HTTP 409 with no changes.
   */
  affiliateVisibilityToken?: string;
}

/** Query parameters for `client.v1.lines.best()`. */
export interface V1LinesBestParams {
  /**
   * Required comma-separated event IDs. At most 50 entries per request; omission or an empty value
   * returns 400.
   */
  eventIds: StringList;
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * V1 period to compare. Unknown values fall back to period_full_game. Default: period_full_game.
   */
  period?: Period;
  /**
   * Sportsbook/affiliate IDs to filter. Common values include DraftKings (19), FanDuel (23),
   * BetMGM (22), BookMaker (7), BetCRIS (9), Pinnacle (3), Polymarket US (31), Circa Sports (32),
   * Bet105 (33), and Heritage Sports (34). Availability varies by sport and market.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.v1.lines.moneyline()`. */
export interface V1LinesMoneylineParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Without `include`, only the pregame full-game price history is returned. With
   * `include=all_periods`, rows are grouped by period (`period_full_game`, halves,
   * quarters/periods) and in-play rows are returned under `period_live_full_game` (live full game,
   * halves, and quarters/periods together; tell them apart by `period_id` and
   * `period_description`). Live rows require a subscription with live odds access.
   */
  include?: LineInclude;
  /**
   * Rows per period on one page, newest first. A value above 5000 returns up to 5000 rows; zero, a
   * negative number, or a non-numeric value uses 1000. Default: 1000.
   */
  limit?: number;
  /**
   * Page token. Leave it out for the first page. While `meta.has_more` is `true`, send the same
   * request again with `cursor` set to `meta.next_cursor`. A token works only on the same endpoint
   * and with the same `include` setting; any other token returns HTTP 400.
   */
  cursor?: string;
  /**
   * Optional comma-separated sportsbook IDs, intersected with the plan's allowed books. Since a
   * line belongs to one sportsbook, excluding that book yields no eligible prices. Omit for the
   * plan's eligible sportsbooks.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.v1.lines.spread()`. */
export interface V1LinesSpreadParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Without `include`, only the pregame full-game price history is returned. With
   * `include=all_periods`, rows are grouped by period (`period_full_game`, halves,
   * quarters/periods) and in-play rows are returned under `period_live_full_game` (live full game,
   * halves, and quarters/periods together; tell them apart by `period_id` and
   * `period_description`). Live rows require a subscription with live odds access.
   */
  include?: LineInclude;
  /**
   * Rows per period on one page, newest first. A value above 5000 returns up to 5000 rows; zero, a
   * negative number, or a non-numeric value uses 1000. Default: 1000.
   */
  limit?: number;
  /**
   * Page token. Leave it out for the first page. While `meta.has_more` is `true`, send the same
   * request again with `cursor` set to `meta.next_cursor`. A token works only on the same endpoint
   * and with the same `include` setting; any other token returns HTTP 400.
   */
  cursor?: string;
  /**
   * Optional comma-separated sportsbook IDs, intersected with the plan's allowed books. Since a
   * line belongs to one sportsbook, excluding that book yields no eligible prices. Omit for the
   * plan's eligible sportsbooks.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.v1.lines.total()`. */
export interface V1LinesTotalParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Without `include`, only the pregame full-game price history is returned. With
   * `include=all_periods`, rows are grouped by period (`period_full_game`, halves,
   * quarters/periods) and in-play rows are returned under `period_live_full_game` (live full game,
   * halves, and quarters/periods together; tell them apart by `period_id` and
   * `period_description`). Live rows require a subscription with live odds access.
   */
  include?: LineInclude;
  /**
   * Rows per period on one page, newest first. A value above 5000 returns up to 5000 rows; zero, a
   * negative number, or a non-numeric value uses 1000. Default: 1000.
   */
  limit?: number;
  /**
   * Page token. Leave it out for the first page. While `meta.has_more` is `true`, send the same
   * request again with `cursor` set to `meta.next_cursor`. A token works only on the same endpoint
   * and with the same `include` setting; any other token returns HTTP 400.
   */
  cursor?: string;
  /**
   * Optional comma-separated sportsbook IDs, intersected with the plan's allowed books. Since a
   * line belongs to one sportsbook, excluding that book yields no eligible prices. Omit for the
   * plan's eligible sportsbooks.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.v1.lines.teamTotal()`. */
export interface V1LinesTeamTotalParams {
  /**
   * Odds representation for supported REST prices. Omit the parameter or use `american` to
   * preserve the existing American format. Supported values are `american`, `decimal`,
   * `fractional`, and `probability` (a 0..1 fraction). Fractional odds are reduced ratio strings.
   * Decimal and probability values preserve the source number or numeric-string type. Default:
   * american.
   */
  oddsFormat?: OddsFormat;
  /**
   * Set to `all_periods` to include period team totals and, with live odds access, in-play team
   * totals (returned under `period_live_full_game`). For full in-play team-total history use `GET
   * /api/v2/events/{eventID}/markets/history?market_ids=96`.
   */
  include?: LineInclude;
  /**
   * Optional comma-separated sportsbook IDs, intersected with the plan's allowed books. Since a
   * line belongs to one sportsbook, excluding that book yields no eligible prices. Omit for the
   * plan's eligible sportsbooks.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.v1.reference.affiliates()`. */
export interface V1ReferenceAffiliatesParams {
  /**
   * Optional regions and/or sports; combine as include=regions,sports or repeat the parameter.
   */
  include?: AffiliateInclude | readonly AffiliateInclude[];
  /** Optional exact sport ID. Omit to receive changes for all eligible sports. */
  sportId?: number;
}

/** Query parameters for `client.v1.reference.sportsbooks()`. */
export interface V1ReferenceSportsbooksParams {
  /**
   * Optional regions and/or sports; combine as include=regions,sports or repeat the parameter.
   */
  include?: AffiliateInclude | readonly AffiliateInclude[];
  /** Optional exact sport ID. Omit to receive changes for all eligible sports. */
  sportId?: number;
}
