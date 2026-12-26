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
  /** Sport IDs. Required: without it, the answer is `400`. */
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
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
  /** Comma-separated `participant_id` values, for example of players. Only the first 99 count. */
  participantIds?: IdList;
  /**
   * Only teams, players, or results: `TYPE_TEAM`, `TYPE_PLAYER`, or `TYPE_RESULT`. The short forms
   * `team`, `player`, and `result` work too. Other values are ignored.
   */
  participantType?: ParticipantType;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Only return open main lines (primary odds, not alternates). Use the price history to see which
   * line was the main line at an earlier time. A live moneyline with only one side on offer is not
   * a main line. Default: false.
   */
  mainLine?: boolean;
  /**
   * `true` leaves closed prices out. `false` or no value keeps them. Every other value, such as
   * `0` or `no`, leaves them out too. A game stays in the answer even when none of its prices is
   * left, for example after it has finished. Default: false.
   */
  hideClosed?: boolean;
  /**
   * Set to `true`, in lower case, to leave out games for which the answer has no market. Other
   * values are ignored. Default: false.
   */
  hideNoMarkets?: boolean;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Statuses to leave out, for example `STATUS_CANCELED`. Applied after `event_status`. */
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
   * `market_ids`, for example `41,42,43` for `1,2,3`. It does not add them for quarters and most
   * player props: request those yourself. Send `false`, in lower case, to turn this off. In-play
   * IDs that you send yourself are kept. In-play prices need a plan with live odds. Default: true.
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
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Sport IDs. Without it, you get every sport. `0`, a negative number, text, or an empty entry
   * returns `400`. Futures are not in this list. For them, use the futures routes.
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
   * Market IDs, at most 12. Without it, you get `1,2,3`, and also `563` if the request includes a
   * soccer league or the NHL. Markets outside your plan are left out. `include_live` decides
   * whether in-play IDs are added.
   */
  marketIds?: IdList;
  /** Comma-separated `participant_id` values, for example of players. Only the first 99 count. */
  participantIds?: IdList;
  /**
   * Only teams, players, or results: `TYPE_TEAM`, `TYPE_PLAYER`, or `TYPE_RESULT`. The short forms
   * `team`, `player`, and `result` work too. Other values are ignored.
   */
  participantType?: ParticipantType;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Set to `true`, in lower case, to get only open main lines (primary odds, not alternates).
   * `line_scope` then has no effect. Use the price history to see which line was the main line at
   * an earlier time. A live moneyline with only one side on offer is not a main line. Default:
   * false.
   */
  mainLine?: boolean;
  /**
   * `true` leaves closed prices out. `false` or no value keeps them. Every other value, such as
   * `0` or `no`, leaves them out too. A game stays in the answer even when none of its prices is
   * left, for example after it has finished. Default: false.
   */
  hideClosed?: boolean;
  /**
   * Set to `true`, in lower case, to leave out games for which the answer has no market. Other
   * values are ignored. Default: false.
   */
  hideNoMarkets?: boolean;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Statuses to leave out, for example `STATUS_CANCELED`. Applied after `event_status`. */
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
   * `market_ids`, for example `41,42,43` for `1,2,3`. It does not add them for quarters and most
   * player props: request those yourself. Send `false`, in lower case, to turn this off. In-play
   * IDs that you send yourself are kept. In-play prices need a plan with live odds. Default: true.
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
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Market IDs. Defaults to `1,2,3` (Moneyline, Spread, Total); for soccer leagues and NHL the
   * default is `1,2,3,563`. The soccer 3-way moneyline (home/draw/away) is served on market 1 as
   * three participants; market 563 carries the NHL 60-minute regulation-time line. Limit: 12
   * market IDs per request.
   */
  marketIds?: IdList;
  /** Comma-separated `participant_id` values, for example of players. Only the first 99 count. */
  participantIds?: IdList;
  /**
   * Only teams, players, or results: `TYPE_TEAM`, `TYPE_PLAYER`, or `TYPE_RESULT`. The short forms
   * `team`, `player`, and `result` work too. Other values are ignored.
   */
  participantType?: ParticipantType;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Only return open main lines (primary odds, not alternates). Use the price history to see which
   * line was the main line at an earlier time. A live moneyline with only one side on offer is not
   * a main line. Default: false.
   */
  mainLine?: boolean;
  /**
   * `true` leaves closed prices out. `false` or no value keeps them. Every other value, such as
   * `0` or `no`, leaves them out too. A game stays in the answer even when none of its prices is
   * left, for example after it has finished. Default: false.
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
   * `market_ids`, for example `41,42,43` for `1,2,3`. It does not add them for quarters and most
   * player props: request those yourself. Send `false`, in lower case, to turn this off. In-play
   * IDs that you send yourself are kept. In-play prices need a plan with live odds. Default: true.
   */
  includeLive?: boolean;
}

/** Query parameters for `client.events.openers()`. */
export interface EventsOpenersParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Select main lines (primary odds, not alternates). On this route, they are the lines that are
   * main lines now or were last, not the ones that a sportsbook opened with. If a spread opened at
   * `-3.5` and moved to `-1.5`, you get the first price recorded for `-1.5`. For the opening
   * spread and total, see [the
   * guide](https://docs.therundown.io/guides/historical-odds#the-opening-and-closing-spread-and-total).
   * Default: false.
   */
  mainLine?: boolean;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Statuses to leave out, for example `STATUS_CANCELED`. Applied after `event_status`. */
  excludeStatus?: StringList;
  /**
   * `true` leaves closed prices out. `false` or no value keeps them. Every other value, such as
   * `0` or `no`, leaves them out too. A game stays in the answer even when none of its prices is
   * left, for example after it has finished. Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.events.closing()`. */
export interface EventsClosingParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Select main lines (primary odds, not alternates). On this route, they are the last main lines
   * before the sportsbook closed the market, with their prices at the scheduled start. Spreads,
   * totals and team totals of games before September 8, 2026 have no saved main line. Default:
   * false.
   */
  mainLine?: boolean;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Statuses to leave out, for example `STATUS_CANCELED`. Applied after `event_status`. */
  excludeStatus?: StringList;
  /**
   * `true` leaves closed prices out. `false` or no value keeps them. Every other value, such as
   * `0` or `no`, leaves them out too. A game stays in the answer even when none of its prices is
   * left, for example after it has finished. Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.events.openersForEvent()`. */
export interface EventsOpenersForEventParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Select main lines (primary odds, not alternates). On this route, they are the lines that are
   * main lines now or were last, not the ones that a sportsbook opened with. If a spread opened at
   * `-3.5` and moved to `-1.5`, you get the first price recorded for `-1.5`. For the opening
   * spread and total, see [the
   * guide](https://docs.therundown.io/guides/historical-odds#the-opening-and-closing-spread-and-total).
   * Default: false.
   */
  mainLine?: boolean;
  /**
   * `true` leaves closed prices out. `false` or no value keeps them. Every other value, such as
   * `0` or `no`, leaves them out too. A game stays in the answer even when none of its prices is
   * left, for example after it has finished. Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.events.closingForEvent()`. */
export interface EventsClosingForEventParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Select main lines (primary odds, not alternates). On this route, they are the last main lines
   * before the sportsbook closed the market, with their prices at the scheduled start. Spreads,
   * totals and team totals of games before September 8, 2026 have no saved main line. Default:
   * false.
   */
  mainLine?: boolean;
  /**
   * `true` leaves closed prices out. `false` or no value keeps them. Every other value, such as
   * `0` or `no`, leaves them out too. A game stays in the answer even when none of its prices is
   * left, for example after it has finished. Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.events.bestLine()`. */
export interface EventsBestLineParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * The period to compare, for example `period_first_half`. An unknown name counts as
   * `period_full_game`. For a game in progress, send a live period such as
   * `period_live_full_game`. Don't send one for a game that has ended. Default: period_full_game.
   */
  period?: Period;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.events.plays()`. */
export interface EventsPlaysParams {
  /**
   * How many plays to return, 50 by default. You get the newest plays, or with `after_sequence`
   * the first ones after that play, always in ascending order of `sequence`. A value above 500
   * counts as 500.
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
   * Your cursor, 36 characters long. With `00000000-0000-0000-0000-000000000000`, you get the
   * current cursor and no changes. After that, always send the `meta.delta_last_id` of the last
   * response.
   */
  lastId: string;
  /** Filter by sport ID. */
  sportId?: number;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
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
   * Values, in lower case: `core`, `prop`, `future`, `special`. With several, a market needs one
   * of them. With a second filter, it has to match both. An unknown value returns `400`.
   */
  class?: StringList;
  /**
   * Values, in lower case: `moneyline`, `spread`, `total`, `team_total`, `player_ou`,
   * `winning_margin`, `outright_winner`, `top_scorer`, `win_total`, `top_n_finish`, `make_cut`,
   * `exact_result`, `other`. With several, a market needs one of them. With a second filter, it
   * has to match both. An unknown value returns `400`.
   */
  family?: StringList;
  /**
   * Values, in lower case: `game`, `team`, `player`, `competition`. With several, a market needs
   * one of them. With a second filter, it has to match both. An unknown value returns `400`.
   * Markets without a scope are left out.
   */
  scope?: StringList;
  /**
   * Values, in lower case: `event`, `tournament`, `season`. With several, a market needs one of
   * them. With a second filter, it has to match both. An unknown value returns `400`.
   */
  settlement?: StringList;
  /**
   * One sport ID. A sport that doesn't exist returns an empty list. `0`, a negative number, or
   * text returns `400`.
   */
  sportId?: number;
}

/** Query parameters for `client.markets.available()`. */
export interface MarketsAvailableParams {
  /**
   * Market IDs, at most 12, and a repeated ID counts each time. More than 12 return `400`. Without
   * it, you get all markets.
   */
  marketIds?: IdList;
  /** Sportsbook IDs. Lists only markets that one of them has. */
  affiliateIds?: IdList;
  /** Comma-separated `participant_id` values, for example of players. Only the first 99 count. */
  participantIds?: IdList;
  /**
   * Only teams, players, or results: `TYPE_TEAM`, `TYPE_PLAYER`, or `TYPE_RESULT`. The short forms
   * `team`, `player`, and `result` work too. Other values are ignored.
   */
  participantType?: ParticipantType;
  /**
   * Set to `true` or `1` to list only markets that have an open price. Other values are ignored.
   */
  hideClosedMarkets?: boolean;
  /**
   * Set to `1` to add `event_count`, `open_event_count`, and `book_count` to each market. Other
   * values are ignored, `true` too.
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
   * Market IDs, at most 12, and a repeated ID counts each time. More than 12 return `400`. Without
   * it, you get all markets.
   */
  marketIds?: IdList;
  /** Sportsbook IDs. Lists only markets that one of them has. */
  affiliateIds?: IdList;
  /** Comma-separated `participant_id` values, for example of players. Only the first 99 count. */
  participantIds?: IdList;
  /**
   * Only teams, players, or results: `TYPE_TEAM`, `TYPE_PLAYER`, or `TYPE_RESULT`. The short forms
   * `team`, `player`, and `result` work too. Other values are ignored.
   */
  participantType?: ParticipantType;
  /**
   * Set to `true` or `1` to list only markets that have an open price. Other values are ignored.
   */
  hideClosedMarkets?: boolean;
  /**
   * Set to `1` to add `event_count`, `open_event_count`, and `book_count` to each market. Other
   * values are ignored, `true` too.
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
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Market IDs, at most 12. More than 12 return `400`. Without it, you get all markets of the
   * game, not only `1,2,3`.
   */
  marketIds?: IdList;
  /** Comma-separated `participant_id` values, for example of players. Only the first 99 count. */
  participantIds?: IdList;
  /**
   * Only teams, players, or results: `TYPE_TEAM`, `TYPE_PLAYER`, or `TYPE_RESULT`. The short forms
   * `team`, `player`, and `result` work too. Other values are ignored.
   */
  participantType?: ParticipantType;
  /** Sportsbook IDs. Lists only markets that one of them has. `0` matches no sportsbook here. */
  affiliateIds?: IdList;
  /**
   * `true` lists only markets with an open price. `false` or no value also lists markets whose
   * prices are closed. Every other value, such as `0` or `no`, works like `true`. On this route,
   * the name is `hide_closed`, not `hide_closed_markets`.
   */
  hideClosed?: boolean;
  /**
   * Values, in lower case: `core`, `prop`, `future`, `special`. With several, a market needs one
   * of them. With a second filter, it has to match both. Unknown values are ignored, and if none
   * is left, the filter has no effect. Markets that aren't classified count as `special`.
   */
  class?: StringList;
  /**
   * Values, in lower case: `moneyline`, `spread`, `total`, `team_total`, `player_ou`,
   * `winning_margin`, `outright_winner`, `top_scorer`, `win_total`, `top_n_finish`, `make_cut`,
   * `exact_result`, `other`. With several, a market needs one of them. With a second filter, it
   * has to match both. Unknown values are ignored, and if none is left, the filter has no effect.
   */
  family?: StringList;
  /**
   * Set to `1` to add `book_count` to each market: how many sportsbooks have it. Other values are
   * ignored, `true` too.
   */
  includeCounts?: boolean;
}

/** Query parameters for `client.markets.history()`. */
export interface MarketsHistoryParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Market IDs, at most 12. The default is `1,2,3`. In-play IDs are not added: for prices from
   * during the game, send them too, for example `1,2,3,41,42,43,96`.
   */
  marketIds?: IdList;
  /**
   * Sportsbook IDs, any number of them. Without it, you get every sportsbook in your plan. IDs
   * outside your plan are left out, and a repeated ID counts once. With `main_line=true`, it is
   * required and takes one to three IDs, for example `19,23`. If it is then missing, empty, `0`,
   * or not a number, the answer is `400` with `affiliate_ids is required with main_line=true; pass
   * 1 to 3 sportsbook ids`.
   */
  affiliateIds?: IdList;
  /**
   * Only rows from this time on, for example `2026-12-20T18:00:00Z`. A value in another form, a
   * plain date too, is ignored. The history window and the delay of your plan still apply.
   */
  from?: DateTimeInput;
  /**
   * Only rows up to this time, for example `2026-12-20T23:00:00Z`. A value in another form, a
   * plain date too, is ignored. The history window and the delay of your plan still apply.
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
   * request again with `cursor` set to `meta.next_cursor` to read older rows. Send the token back
   * unchanged. A wrong token, or one from a request with another `main_line` setting, returns
   * `400`.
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
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Market IDs, at most 12. More than 12 return `400`. The default is `1,2,3`, also for soccer and
   * the NHL.
   */
  marketIds?: IdList;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.markets.lineHistory()`. */
export interface MarketsLineHistoryParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Only this participant, by its `participant_id` from `GET /api/v2/markets/participants`, not by
   * the `id` there. For a total (market `3`), it is the ID of Over or of Under. On a player prop
   * or a team total, one ID has both sides: pick one with `line`, or split the points by the first
   * word of `l`.
   */
  participantId?: number;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Exact line to match. On a player prop or a team total, the line names the side too: `Over
   * 25.5`, `Under 25.5`, `Yes`, or `No`. The number alone finds nothing there. Positive spreads
   * need their plus sign, such as `+3.5`, and a pick'em is `+0`. If you write the URL yourself,
   * send `Over%2025.5`, `%2B3.5`, or `%2B0`.
   */
  line?: number | string;
  /**
   * Only rows from this time on, for example `2026-12-20T18:00:00Z`. A value in another form, a
   * plain date too, is ignored. The history window and the delay of your plan still apply.
   */
  from?: DateTimeInput;
  /**
   * Only rows up to this time, for example `2026-12-20T23:00:00Z`. A value in another form, a
   * plain date too, is ignored. The history window and the delay of your plan still apply.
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
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Only rows from this time on, for example `2026-12-20T18:00:00Z`. A value in another form, a
   * plain date too, is ignored. The history window and the delay of your plan still apply.
   */
  from?: DateTimeInput;
  /**
   * Only rows up to this time, for example `2026-12-20T23:00:00Z`. A value in another form, a
   * plain date too, is ignored. The history window and the delay of your plan still apply.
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
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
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
  /** The `event_id` of the game, from any list of events. Required. */
  eventId: string;
  /** Market IDs. Defaults to `1,2,3` when omitted. */
  marketIds?: IdList;
  /** Comma-separated `participant_id` values, for example of players. Only the first 99 count. */
  participantIds?: IdList;
  /**
   * Only teams, players, or results: `TYPE_TEAM`, `TYPE_PLAYER`, or `TYPE_RESULT`. The short forms
   * `team`, `player`, and `result` work too. Other values are ignored.
   */
  participantType?: ParticipantType;
}

/** Query parameters for `client.markets.delta()`. */
export interface MarketsDeltaParams {
  /**
   * Required. You get the changes after this ID. To begin, take `meta.delta_last_id` from a V2
   * list of events whose response has the header `X-Data-Delay-Seconds: 0`. After that, always
   * send the one from the last answer. While `meta.has_more` is `true`, there is more to read,
   * even after an empty answer. An ID never gets too old. Do not begin with `0`.
   */
  lastId: number | string;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * One sport ID. Without it, you get the changes of all sports. Text, or a list such as `2,4`,
   * returns `400`, and `sport_ids` has no effect here. Without `market_ids`, the sport also
   * decides which markets you get.
   */
  sportId?: number;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Market IDs, at most 12. More than 12 return `400`. The default is `1,2,3`, and with the
   * `sport_id` of a soccer league or the NHL `1,2,3,563`. Unlike lists of events, this route adds
   * no in-play IDs. For the full game before and during play, send `1,2,3,41,42,43`.
   */
  marketIds?: IdList;
  /** Only changes of this game, by its `event_id`. */
  eventId?: string;
  /**
   * How many changes to return, 1000 by default. A value above 5000 counts as 5000. A value below
   * 1, or one that isn't a whole number, counts as 1000.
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
  /** The `event_id` of the game, from any list of events. Required. */
  eventId: string;
  /** The market to compare, by its ID. Required. */
  marketId: number;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Period of the market. Without it, the route looks at the full game (`0`). A market on a part
   * of the game needs its own period: for the first-half moneyline (`market_id=4`), send `1`. For
   * a game in progress, leave `period_id` out: when the route finds no open price, it answers from
   * the in-play version of the market. With `period_id`, even `0` or an empty value, it looks only
   * at that period.
   */
  periodId?: number;
  /**
   * Only this team, player, or result. Without it, all are ranked together, and `best` can be
   * either side. On a moneyline that is usually the underdog. On a player prop or a team total,
   * one ID has both the over and the under: pick one with `line`.
   */
  participantId?: number;
  /** Only teams (`1`), players (`2`), or results (`3`). `0` or no value means all. */
  participantType?: number;
  /**
   * Only the prices with this `market_participant_id`. Every sportsbook has its own numbers, so
   * you get only one sportsbook. To compare sportsbooks, use `participant_id`.
   */
  marketParticipantId?: number;
  /**
   * Which number comes first on a total. Without it, or with `under`, the highest does. With
   * `over`, the lowest does, so send it when you look for an Over. Between equal numbers, the
   * better price comes first. It does not filter: prices for both sides come back. On a player
   * prop or a team total, `best` can still be the other side, so pick the side with `line`
   * instead.
   */
  side?: TotalSide;
  /**
   * Exact line to match. On a player prop or a team total, the line names the side too: `Over
   * 25.5`, `Under 25.5`, `Yes`, or `No`. The number alone finds nothing there. Positive spreads
   * need their plus sign, such as `+3.5`, and a pick'em is `+0`. If you write the URL yourself,
   * send `Over%2025.5`, `%2B3.5`, or `%2B0`. Without it, the main lines are ranked.
   */
  line?: number | string;
  /** Set to `true` to compare alternate lines too. Default: false. */
  includeAlternates?: boolean;
  /** IDs of the sportsbooks to compare. Without it, you get every sportsbook in your plan. */
  affiliateIds?: IdList;
  /**
   * How many ranked prices to return, 25 by default. Every side of the market counts, so 25 can
   * leave out sportsbooks. To rank one side, add `participant_id`, and on a player prop or a team
   * total `line` too. A value above 100 counts as 100. A value below 1, or one that isn't a whole
   * number, counts as 25.
   */
  limit?: number;
  /**
   * Set it to `false` to leave out in-play prices. By default, when the route finds no open price
   * and the request has no `period_id`, it answers from the in-play version of the market. An
   * answer never mixes the two. Each price names its own `market_id` and `period_id`, and
   * `meta.warnings` says when the in-play version was used. The limits of your plan and all other
   * filters still apply.
   */
  includeLive?: boolean;
}

/** Query parameters for `client.odds.bestLineForEvent()`. */
export interface OddsBestLineForEventParams {
  /** The market to compare, by its ID. Required. */
  marketId: number;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Period of the market. Without it, the route looks at the full game (`0`). A market on a part
   * of the game needs its own period: for the first-half moneyline (`market_id=4`), send `1`. For
   * a game in progress, leave `period_id` out: when the route finds no open price, it answers from
   * the in-play version of the market. With `period_id`, even `0` or an empty value, it looks only
   * at that period.
   */
  periodId?: number;
  /**
   * Only this team, player, or result. Without it, all are ranked together, and `best` can be
   * either side. On a moneyline that is usually the underdog. On a player prop or a team total,
   * one ID has both the over and the under: pick one with `line`.
   */
  participantId?: number;
  /** Only teams (`1`), players (`2`), or results (`3`). `0` or no value means all. */
  participantType?: number;
  /**
   * Only the prices with this `market_participant_id`. Every sportsbook has its own numbers, so
   * you get only one sportsbook. To compare sportsbooks, use `participant_id`.
   */
  marketParticipantId?: number;
  /**
   * Which number comes first on a total. Without it, or with `under`, the highest does. With
   * `over`, the lowest does, so send it when you look for an Over. Between equal numbers, the
   * better price comes first. It does not filter: prices for both sides come back. On a player
   * prop or a team total, `best` can still be the other side, so pick the side with `line`
   * instead.
   */
  side?: TotalSide;
  /**
   * Exact line to match. On a player prop or a team total, the line names the side too: `Over
   * 25.5`, `Under 25.5`, `Yes`, or `No`. The number alone finds nothing there. Positive spreads
   * need their plus sign, such as `+3.5`, and a pick'em is `+0`. If you write the URL yourself,
   * send `Over%2025.5`, `%2B3.5`, or `%2B0`. Without it, the main lines are ranked.
   */
  line?: number | string;
  /** Set to `true` to compare alternate lines too. Default: false. */
  includeAlternates?: boolean;
  /** IDs of the sportsbooks to compare. Without it, you get every sportsbook in your plan. */
  affiliateIds?: IdList;
  /**
   * How many ranked prices to return, 25 by default. Every side of the market counts, so 25 can
   * leave out sportsbooks. To rank one side, add `participant_id`, and on a player prop or a team
   * total `line` too. A value above 100 counts as 100. A value below 1, or one that isn't a whole
   * number, counts as 25.
   */
  limit?: number;
  /**
   * Set it to `false` to leave out in-play prices. By default, when the route finds no open price
   * and the request has no `period_id`, it answers from the in-play version of the market. An
   * answer never mixes the two. Each price names its own `market_id` and `period_id`, and
   * `meta.warnings` says when the in-play version was used. The limits of your plan and all other
   * filters still apply.
   */
  includeLive?: boolean;
}

/** Query parameters for `client.odds.bestLines()`. */
export interface OddsBestLinesParams {
  /** The market to compare, by its ID. Required. */
  marketId: number;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Period of the market. The default, `0`, is the full game. A market on a part of the game needs
   * its own period: for the first-half moneyline (`market_id=4`), send `1`. For games in progress,
   * ask for the in-play market with its period, for example `market_id=41` and `period_id=7`.
   */
  periodId?: number;
  /**
   * Only this team, player, or result, in every game of the day. On a player prop or a team total,
   * one ID has both the over and the under: pick one with `line`.
   */
  participantId?: number;
  /** Only teams (`1`), players (`2`), or results (`3`). `0` or no value means all. */
  participantType?: number;
  /**
   * Only the prices with this `market_participant_id`. Every sportsbook has its own numbers, so
   * you get only one sportsbook. To compare sportsbooks, use `participant_id`.
   */
  marketParticipantId?: number;
  /**
   * Which number comes first on a total. Without it, or with `under`, the highest does. With
   * `over`, the lowest does, so send it when you look for an Over. Between equal numbers, the
   * better price comes first. It does not filter: prices for both sides come back. On a player
   * prop or a team total, the over and the under share one row, and `best` can be either, so pick
   * the side with `line` instead.
   */
  side?: TotalSide;
  /**
   * Exact line to match. On a player prop or a team total, the line names the side too: `Over
   * 25.5`, `Under 25.5`, `Yes`, or `No`. The number alone finds nothing there. Positive spreads
   * need their plus sign, such as `+3.5`, and a pick'em is `+0`. If you write the URL yourself,
   * send `Over%2025.5`, `%2B3.5`, or `%2B0`. Without it, the main lines are ranked, by the better
   * number first, then by price.
   */
  line?: number | string;
  /** Set to `true` to compare alternate lines too. Default: false. */
  includeAlternates?: boolean;
  /** IDs of the sportsbooks to compare. Without it, you get every sportsbook in your plan. */
  affiliateIds?: IdList;
  /**
   * Set to `true` to list the next best prices under each row too. `all_limit` sets how many.
   * Default: false.
   */
  includeAll?: boolean;
  /**
   * How many ranked prices each row lists with `include_all=true`, 5 by default. A value above 25
   * counts as 25. A value below 1, or one that isn't a whole number, counts as 5.
   */
  allLimit?: number;
  /**
   * How many prices the route reads before it looks for the best ones, 10000 by default. It starts
   * with the earliest games. If the number is too small, the latest games are missing, without a
   * warning, and the last game can have a wrong best price. So send 20000 with
   * `include_alternates=true`. A value above 20000 counts as 20000. A value below 1, or one that
   * isn't a whole number, counts as 10000.
   */
  sampleLimit?: number;
  /**
   * How many rows to return, 250 by default. A value above 1000 counts as 1000. A value below 1,
   * or one that isn't a whole number, counts as 250.
   */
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
  /** The `event_id` of the game, from any list of events. Required. */
  eventId: string;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * A pre-match market with two sides. The default is `1`, the moneyline. An in-play market
   * returns `400`.
   */
  marketId?: number;
  /**
   * Period of the market. Without it, or with an invalid value, the route uses the full game
   * (`0`). A market on a part of the game needs its own period: for the first-half moneyline
   * (`market_id=4`), send `1`. Default: 0.
   */
  periodId?: number;
  /**
   * Exact line to match, such as `214.5` for a total. Leave it out on a spread: the two teams have
   * different lines, such as `+4.5` and `-4.5`, so one of them is missing and there is no fair
   * value. To get every number of a spread, send `include_alternates=true`.
   */
  line?: number | string;
  /**
   * Set to `true` to look at alternate lines too. Has no effect when you send `line`. Default:
   * false.
   */
  includeAlternates?: boolean;
  /**
   * IDs of the sportsbooks to use. Without it, you get every sportsbook in your plan. Entries that
   * are empty or not a number are ignored.
   */
  affiliateIds?: IdList;
  /**
   * How to take the sportsbook's margin out of its prices. An unknown value returns `400`.
   * Default: power.
   */
  devig?: DevigMethod;
  /**
   * How many independent sportsbooks a consensus needs, 3 by default. A value above 20 counts as
   * 20. A value below 3, or one that isn't a whole number, counts as 3.
   */
  minBooks?: number;
  /**
   * Whether to list the sportsbooks that the fair value uses, and why others were left out.
   * Default: true.
   */
  includeBooks?: boolean;
  /**
   * Whether to compare the prices of exchanges with the fair value too. The fair value itself
   * never uses exchange prices. Default: true.
   */
  includeExchanges?: boolean;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  participantId?: number;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  participantType?: number;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  marketParticipantId?: number;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  side?: TotalSide;
}

/** Query parameters for `client.odds.consensusForEvent()`. */
export interface OddsConsensusForEventParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * A pre-match market with two sides. The default is `1`, the moneyline. An in-play market
   * returns `400`.
   */
  marketId?: number;
  /**
   * Period of the market. Without it, or with an invalid value, the route uses the full game
   * (`0`). A market on a part of the game needs its own period: for the first-half moneyline
   * (`market_id=4`), send `1`. Default: 0.
   */
  periodId?: number;
  /**
   * Exact line to match, such as `214.5` for a total. Leave it out on a spread: the two teams have
   * different lines, such as `+4.5` and `-4.5`, so one of them is missing and there is no fair
   * value. To get every number of a spread, send `include_alternates=true`.
   */
  line?: number | string;
  /**
   * Set to `true` to look at alternate lines too. Has no effect when you send `line`. Default:
   * false.
   */
  includeAlternates?: boolean;
  /**
   * IDs of the sportsbooks to use. Without it, you get every sportsbook in your plan. Entries that
   * are empty or not a number are ignored.
   */
  affiliateIds?: IdList;
  /**
   * How to take the sportsbook's margin out of its prices. An unknown value returns `400`.
   * Default: power.
   */
  devig?: DevigMethod;
  /**
   * How many independent sportsbooks a consensus needs, 3 by default. A value above 20 counts as
   * 20. A value below 3, or one that isn't a whole number, counts as 3.
   */
  minBooks?: number;
  /**
   * Whether to list the sportsbooks that the fair value uses, and why others were left out.
   * Default: true.
   */
  includeBooks?: boolean;
  /**
   * Whether to compare the prices of exchanges with the fair value too. The fair value itself
   * never uses exchange prices. Default: true.
   */
  includeExchanges?: boolean;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  participantId?: number;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  participantType?: number;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  marketParticipantId?: number;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  side?: TotalSide;
}

/** Query parameters for `client.odds.consensusByDate()`. */
export interface OddsConsensusByDateParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
   * A pre-match market with two sides. The default is `1`, the moneyline. An in-play market
   * returns `400`.
   */
  marketId?: number;
  /**
   * Period of the market. Without it, or with an invalid value, the route uses the full game
   * (`0`). A market on a part of the game needs its own period: for the first-half moneyline
   * (`market_id=4`), send `1`. Default: 0.
   */
  periodId?: number;
  /**
   * Exact line to match, such as `214.5` for a total. Leave it out on a spread: the two teams have
   * different lines, such as `+4.5` and `-4.5`, so one of them is missing and there is no fair
   * value. To get every number of a spread, send `include_alternates=true`.
   */
  line?: number | string;
  /**
   * Set to `true` to look at alternate lines too. Has no effect when you send `line`. Default:
   * false.
   */
  includeAlternates?: boolean;
  /**
   * IDs of the sportsbooks to use. Without it, you get every sportsbook in your plan. Entries that
   * are empty or not a number are ignored.
   */
  affiliateIds?: IdList;
  /**
   * How to take the sportsbook's margin out of its prices. An unknown value returns `400`.
   * Default: power.
   */
  devig?: DevigMethod;
  /**
   * How many independent sportsbooks a consensus needs, 3 by default. A value above 20 counts as
   * 20. A value below 3, or one that isn't a whole number, counts as 3.
   */
  minBooks?: number;
  /**
   * Whether to list the sportsbooks that the fair value uses, and why others were left out.
   * Default: false.
   */
  includeBooks?: boolean;
  /**
   * Whether to compare the prices of exchanges with the fair value too. The fair value itself
   * never uses exchange prices. Default: true.
   */
  includeExchanges?: boolean;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  participantId?: number;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  participantType?: number;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  marketParticipantId?: number;
  /** Has no effect on this route. A consensus always compares all sides of the market. */
  side?: TotalSide;
  /**
   * How many prices the route reads, 10000 by default. It starts with the earliest games. If the
   * number is too small, the latest games are missing, without a warning. So send 20000 with
   * `include_alternates=true`. A value above 20000 counts as 20000. A value below 1, or one that
   * isn't a whole number, counts as 10000.
   */
  sampleLimit?: number;
  /**
   * How many rows to return, 250 by default. A value above 1000 counts as 1000. A value below 1,
   * or one that isn't a whole number, counts as 250.
   */
  limit?: number;
}

/** Query parameters for `client.odds.dislocations()`. */
export interface OddsDislocationsParams {
  /** The `event_id` of the game, from any list of events. Required. */
  eventId: string;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes). `posted_price`
   * always stays American. `posted_decimal` and `posted_implied_probability` give the same price
   * in the other two forms.
   */
  oddsFormat?: OddsFormat;
  /**
   * A pre-match market. Without it, the route looks at all of them: moneyline, spread, total,
   * halves, quarters, team totals, player props, and three-way. An in-play market returns `400`.
   */
  marketId?: number;
  /**
   * The period of the market. `0` is the full game. Without it, the route looks at all pre-match
   * periods. An in-play period returns `400`.
   */
  periodId?: number;
  /**
   * Exact line to match. Keeps only the rows at this line; both sides are still priced, also when
   * the other side has another line. Positive spreads need their plus sign, such as `+3.5`, and a
   * pick'em is `+0`. On a player prop or a team total, the line names the side too: `Over 25.5`,
   * `Under 25.5`, `Yes`, or `No`. The number alone finds nothing there. If you write the URL
   * yourself, send `Over%2025.5`, `%2B3.5`, or `%2B0`.
   */
  line?: number | string;
  /**
   * Set to `true` to look at alternate lines too. Has no effect when you send `line`. Default:
   * false.
   */
  includeAlternates?: boolean;
  /**
   * Sportsbook IDs. Keeps only the rows of these sportsbooks and exchanges. The fair value still
   * comes from every eligible sportsbook, so you can ask for one exchange alone.
   */
  affiliateIds?: IdList;
  /**
   * Whose prices to compare with the fair value: `exchange` (default), `sportsbook`, or `all`. An
   * unknown value returns `400`.
   */
  venueType?: VenueType;
  /**
   * The smallest difference in probability to list, in hundredths of a percentage point: `50`, the
   * default, is half a percentage point. Takes whole numbers from 0; anything else returns `400`.
   */
  minEdgeBps?: number;
  /**
   * Minimum `liquidity_usd` for exchange rows. With a value above `0`, exchange rows below it or
   * without a size are left out. Matchbook (`16`) and Onyx Odds (`38`) send no size, so set `0` to
   * get their rows. Sportsbook rows are not filtered. Defaults to 100.
   */
  minLiquidityUsd?: number;
  /**
   * What comes first: the largest difference (`edge`, the default), the highest expected value
   * (`ev`), or the highest estimated profit (`profit`). An unknown value returns `400`.
   */
  sort?: DislocationSort;
  /**
   * How to take the sportsbook's margin out of its prices. An unknown value returns `400`.
   * Default: power.
   */
  devig?: DevigMethod;
  /**
   * How many independent sportsbooks a consensus needs, 3 by default. A value above 20 counts as
   * 20. A value below 3, or one that isn't a whole number, counts as 3.
   */
  minBooks?: number;
  /**
   * How many rows to return, 250 by default. A value above 1000 counts as 1000. A value below 1,
   * or one that isn't a whole number, counts as 250. `meta.as_of` is the newest of all matching
   * rows, also the ones past the limit.
   */
  limit?: number;
}

/** Query parameters for `client.odds.dislocationsForEvent()`. */
export interface OddsDislocationsForEventParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes). `posted_price`
   * always stays American. `posted_decimal` and `posted_implied_probability` give the same price
   * in the other two forms.
   */
  oddsFormat?: OddsFormat;
  /**
   * A pre-match market. Without it, the route looks at all of them: moneyline, spread, total,
   * halves, quarters, team totals, player props, and three-way. An in-play market returns `400`.
   */
  marketId?: number;
  /**
   * The period of the market. `0` is the full game. Without it, the route looks at all pre-match
   * periods. An in-play period returns `400`.
   */
  periodId?: number;
  /**
   * Exact line to match. Keeps only the rows at this line; both sides are still priced, also when
   * the other side has another line. Positive spreads need their plus sign, such as `+3.5`, and a
   * pick'em is `+0`. On a player prop or a team total, the line names the side too: `Over 25.5`,
   * `Under 25.5`, `Yes`, or `No`. The number alone finds nothing there. If you write the URL
   * yourself, send `Over%2025.5`, `%2B3.5`, or `%2B0`.
   */
  line?: number | string;
  /**
   * Set to `true` to look at alternate lines too. Has no effect when you send `line`. Default:
   * false.
   */
  includeAlternates?: boolean;
  /**
   * Sportsbook IDs. Keeps only the rows of these sportsbooks and exchanges. The fair value still
   * comes from every eligible sportsbook, so you can ask for one exchange alone.
   */
  affiliateIds?: IdList;
  /**
   * Whose prices to compare with the fair value: `exchange` (default), `sportsbook`, or `all`. An
   * unknown value returns `400`.
   */
  venueType?: VenueType;
  /**
   * The smallest difference in probability to list, in hundredths of a percentage point: `50`, the
   * default, is half a percentage point. Takes whole numbers from 0; anything else returns `400`.
   */
  minEdgeBps?: number;
  /**
   * Minimum `liquidity_usd` for exchange rows. With a value above `0`, exchange rows below it or
   * without a size are left out. Matchbook (`16`) and Onyx Odds (`38`) send no size, so set `0` to
   * get their rows. Sportsbook rows are not filtered. Defaults to 100.
   */
  minLiquidityUsd?: number;
  /**
   * What comes first: the largest difference (`edge`, the default), the highest expected value
   * (`ev`), or the highest estimated profit (`profit`). An unknown value returns `400`.
   */
  sort?: DislocationSort;
  /**
   * How to take the sportsbook's margin out of its prices. An unknown value returns `400`.
   * Default: power.
   */
  devig?: DevigMethod;
  /**
   * How many independent sportsbooks a consensus needs, 3 by default. A value above 20 counts as
   * 20. A value below 3, or one that isn't a whole number, counts as 3.
   */
  minBooks?: number;
  /**
   * How many rows to return, 250 by default. A value above 1000 counts as 1000. A value below 1,
   * or one that isn't a whole number, counts as 250. `meta.as_of` is the newest of all matching
   * rows, also the ones past the limit.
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
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes). `posted_price`
   * always stays American. `posted_decimal` and `posted_implied_probability` give the same price
   * in the other two forms.
   */
  oddsFormat?: OddsFormat;
  /**
   * A pre-match market. Without it, the route looks at all of them: moneyline, spread, total,
   * halves, quarters, team totals, player props, and three-way. An in-play market returns `400`.
   */
  marketId?: number;
  /**
   * The period of the market. `0` is the full game. Without it, the route looks at all pre-match
   * periods. An in-play period returns `400`.
   */
  periodId?: number;
  /**
   * Exact line to match. Keeps only the rows at this line; both sides are still priced, also when
   * the other side has another line. Positive spreads need their plus sign, such as `+3.5`, and a
   * pick'em is `+0`. On a player prop or a team total, the line names the side too: `Over 25.5`,
   * `Under 25.5`, `Yes`, or `No`. The number alone finds nothing there. If you write the URL
   * yourself, send `Over%2025.5`, `%2B3.5`, or `%2B0`.
   */
  line?: number | string;
  /**
   * Set to `true` to look at alternate lines too. Has no effect when you send `line`. Default:
   * false.
   */
  includeAlternates?: boolean;
  /**
   * Sportsbook IDs. Keeps only the rows of these sportsbooks and exchanges. The fair value still
   * comes from every eligible sportsbook, so you can ask for one exchange alone.
   */
  affiliateIds?: IdList;
  /**
   * Whose prices to compare with the fair value: `exchange` (default), `sportsbook`, or `all`. An
   * unknown value returns `400`.
   */
  venueType?: VenueType;
  /**
   * The smallest difference in probability to list, in hundredths of a percentage point: `50`, the
   * default, is half a percentage point. Takes whole numbers from 0; anything else returns `400`.
   */
  minEdgeBps?: number;
  /**
   * Minimum `liquidity_usd` for exchange rows. With a value above `0`, exchange rows below it or
   * without a size are left out. Matchbook (`16`) and Onyx Odds (`38`) send no size, so set `0` to
   * get their rows. Sportsbook rows are not filtered. Defaults to 100.
   */
  minLiquidityUsd?: number;
  /**
   * What comes first: the largest difference (`edge`, the default), the highest expected value
   * (`ev`), or the highest estimated profit (`profit`). An unknown value returns `400`.
   */
  sort?: DislocationSort;
  /**
   * How to take the sportsbook's margin out of its prices. An unknown value returns `400`.
   * Default: power.
   */
  devig?: DevigMethod;
  /**
   * How many independent sportsbooks a consensus needs, 3 by default. A value above 20 counts as
   * 20. A value below 3, or one that isn't a whole number, counts as 3.
   */
  minBooks?: number;
  /** Has no effect on this route. Use `limit` to cap the number of rows. */
  sampleLimit?: number;
  /**
   * How many rows to return, 250 by default. A value above 1000 counts as 1000. A value below 1,
   * or one that isn't a whole number, counts as 250. `meta.as_of` is the newest of all matching
   * rows, also the ones past the limit.
   */
  limit?: number;
}

/** Query parameters for `client.odds.steamers()`. */
export interface OddsSteamersParams {
  /** The sport ID. Required. */
  sportId: number;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * The day, as `YYYY-MM-DD`. Without it, you get today. `offset` sets when the day begins.
   * Without `offset`, it begins at midnight UTC.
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
   * How many minutes to look back, 5 by default. A value above 120 counts as 120. A value below 1,
   * or one that isn't a whole number, counts as 5.
   */
  windowMinutes?: number;
  /**
   * IDs of the sportsbooks to use. Without it, you get every sportsbook in your plan. Entries that
   * are empty or not a number are ignored.
   */
  affiliateIds?: IdList;
  /**
   * How many rows to return, 25 by default. A value above 100 counts as 100. A value below 1, or
   * one that isn't a whole number, counts as 25.
   */
  limit?: number;
}

/** Query parameters for `client.odds.steamersByDate()`. */
export interface OddsSteamersByDateParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
   * How many minutes to look back, 5 by default. A value above 120 counts as 120. A value below 1,
   * or one that isn't a whole number, counts as 5.
   */
  windowMinutes?: number;
  /**
   * IDs of the sportsbooks to use. Without it, you get every sportsbook in your plan. Entries that
   * are empty or not a number are ignored.
   */
  affiliateIds?: IdList;
  /**
   * How many rows to return, 25 by default. A value above 100 counts as 100. A value below 1, or
   * one that isn't a whole number, counts as 25.
   */
  limit?: number;
}

/** Query parameters for `client.odds.outliers()`. */
export interface OddsOutliersParams {
  /** The sport ID. Required. */
  sportId: number;
  /** The sportsbook whose prices you want to compare with the others, by its ID. Required. */
  affiliateId: number;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * The day, as `YYYY-MM-DD`. Without it, you get today. `offset` sets when the day begins.
   * Without `offset`, it begins at midnight UTC.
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
   * The market to look at, by its ID. Without it, the route looks at all markets, alternate lines
   * included, and the filters for period, participant, and line have no effect.
   */
  marketId?: number;
  /**
   * Period of the market, used only with `market_id`. Without it, or with an invalid value, the
   * route uses the full game (`0`). A market on a part of the game needs its own period: for the
   * first-half moneyline (`market_id=4`), send `1`. Default: 0.
   */
  periodId?: number;
  /**
   * Only this team, player, or result. `0` or no value means all. Works only with `market_id`.
   */
  participantId?: number;
  /**
   * Only teams (`1`), players (`2`), or results (`3`). `0` or no value means all. Works only with
   * `market_id`.
   */
  participantType?: number;
  /**
   * Only this team, player, or result in one game, by the `market_participant_id` it has at this
   * sportsbook. Works only with `market_id`.
   */
  marketParticipantId?: number;
  /** Has no effect on this route. */
  side?: TotalSide;
  /**
   * Exact line to match. On a player prop or a team total, the line names the side too: `Over
   * 25.5`, `Under 25.5`, `Yes`, or `No`. The number alone finds nothing there. Positive spreads
   * need their plus sign, such as `+3.5`, and a pick'em is `+0`. If you write the URL yourself,
   * send `Over%2025.5`, `%2B3.5`, or `%2B0`. Works only with `market_id`.
   */
  line?: number | string;
  /**
   * Set to `true` to look at alternate lines too. Works only with `market_id`: without it, they
   * are always included. Has no effect when you send `line`. Default: false.
   */
  includeAlternates?: boolean;
  /**
   * IDs of the sportsbooks to use. Without it, you get every sportsbook in your plan. Entries that
   * are empty or not a number are ignored.
   */
  affiliateIds?: IdList;
  /**
   * How many other sportsbooks need a price, 2 by default. A value below 1, or one that isn't a
   * whole number, counts as 2. With only two, one odd price moves the average a lot, and such rows
   * often come first. Send 5 or more for a steadier comparison.
   */
  minPeers?: number;
  /**
   * How many prices of the sportsbook the route reads before it ranks them, 1000 by default. With
   * a small number, rows can be missing. A value above 5000 counts as 5000. A value below 1, or
   * one that isn't a whole number, counts as 1000.
   */
  sampleLimit?: number;
  /**
   * How many rows to return, 25 by default. A value above 100 counts as 100. A value below 1, or
   * one that isn't a whole number, counts as 25.
   */
  limit?: number;
}

/** Query parameters for `client.odds.outliersByDate()`. */
export interface OddsOutliersByDateParams {
  /** The sportsbook whose prices you want to compare with the others, by its ID. Required. */
  affiliateId: number;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
   * The market to look at, by its ID. Without it, the route looks at all markets, alternate lines
   * included, and the filters for period, participant, and line have no effect.
   */
  marketId?: number;
  /**
   * Period of the market, used only with `market_id`. Without it, or with an invalid value, the
   * route uses the full game (`0`). A market on a part of the game needs its own period: for the
   * first-half moneyline (`market_id=4`), send `1`. Default: 0.
   */
  periodId?: number;
  /**
   * Only this team, player, or result. `0` or no value means all. Works only with `market_id`.
   */
  participantId?: number;
  /**
   * Only teams (`1`), players (`2`), or results (`3`). `0` or no value means all. Works only with
   * `market_id`.
   */
  participantType?: number;
  /**
   * Only this team, player, or result in one game, by the `market_participant_id` it has at this
   * sportsbook. Works only with `market_id`.
   */
  marketParticipantId?: number;
  /** Has no effect on this route. */
  side?: TotalSide;
  /**
   * Exact line to match. On a player prop or a team total, the line names the side too: `Over
   * 25.5`, `Under 25.5`, `Yes`, or `No`. The number alone finds nothing there. Positive spreads
   * need their plus sign, such as `+3.5`, and a pick'em is `+0`. If you write the URL yourself,
   * send `Over%2025.5`, `%2B3.5`, or `%2B0`. Works only with `market_id`.
   */
  line?: number | string;
  /**
   * Set to `true` to look at alternate lines too. Works only with `market_id`: without it, they
   * are always included. Has no effect when you send `line`. Default: false.
   */
  includeAlternates?: boolean;
  /**
   * IDs of the sportsbooks to use. Without it, you get every sportsbook in your plan. Entries that
   * are empty or not a number are ignored.
   */
  affiliateIds?: IdList;
  /**
   * How many other sportsbooks need a price, 2 by default. A value below 1, or one that isn't a
   * whole number, counts as 2. With only two, one odd price moves the average a lot, and such rows
   * often come first. Send 5 or more for a steadier comparison.
   */
  minPeers?: number;
  /**
   * How many prices of the sportsbook the route reads before it ranks them, 1000 by default. With
   * a small number, rows can be missing. A value above 5000 counts as 5000. A value below 1, or
   * one that isn't a whole number, counts as 1000.
   */
  sampleLimit?: number;
  /**
   * How many rows to return, 25 by default. A value above 100 counts as 100. A value below 1, or
   * one that isn't a whole number, counts as 25.
   */
  limit?: number;
}

/** Query parameters for `client.odds.parlayBook()`. */
export interface OddsParlayBookParams {
  /**
   * Sportsbook IDs. You rarely need it, because the request body has `affiliate_ids` too. If you
   * send both, only sportsbooks in both lists count.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.odds.bestParlayBook()`. */
export interface OddsBestParlayBookParams {
  /**
   * Sportsbook IDs. You rarely need it, because the request body has `affiliate_ids` too. If you
   * send both, only sportsbooks in both lists count.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.futures.list()`. */
export interface FuturesListParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Start of the period, as a time such as `2026-12-20T18:00:00Z` or as `YYYY-MM-DD` (then
   * `offset` sets when the day begins). You get the competitions whose `settle_by` is at or after
   * it. The default is now. With `include_settled=true`, or with a `to` in the past, there is no
   * start by default.
   */
  from?: string;
  /**
   * End of the period, as a time or as `YYYY-MM-DD` (then the whole day counts, and `offset` sets
   * when it begins). You get the competitions whose `event_date`, their start, is at or before it.
   * Without it, there is no end.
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
  /**
   * Futures on one page, 50 by default. A value above 200 counts as 200. `0`, a negative number,
   * or a value that isn't a whole number returns `400`.
   */
  limit?: number;
  /**
   * Page token. Leave it out for the first page. For the next one, send `meta.next_cursor` of the
   * last answer unchanged.
   */
  cursor?: string;
  /**
   * Set to `true`, in lower case, to get settled markets too, with the result in `settlement`, and
   * competitions that are finished or canceled. The list then has no start by default, so limit it
   * with `from` and `to`.
   */
  includeSettled?: boolean;
  /**
   * IDs of futures markets, for example `1141`, the tournament winner. `GET
   * /api/v2/markets?class=future` lists them all. Without it, you get every futures market. With
   * IDs of game markets, the competitions come back without markets.
   */
  marketIds?: IdList;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /** `all` returns every line. `main` returns only main lines, closed ones too. Default: all. */
  lineScope?: LineScope;
  /**
   * Futures usually have no in-play version, so this rarely changes anything. `false`, in lower
   * case, keeps the API from adding in-play market IDs. Default: true.
   */
  includeLive?: boolean;
  /**
   * `true` leaves closed prices out. `false` or no value keeps them. Every other value, such as
   * `0` or `no`, leaves them out too. Whether the list has settled futures is up to
   * `include_settled`. Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.futures.get()`. */
export interface FuturesGetParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /** IDs of futures markets. Without it, you get every futures market. */
  marketIds?: IdList;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /** `all` returns every line. `main` returns only main lines, closed ones too. Default: all. */
  lineScope?: LineScope;
  /**
   * Futures usually have no in-play version, so this rarely changes anything. `false`, in lower
   * case, keeps the API from adding in-play market IDs. Default: true.
   */
  includeLive?: boolean;
  /**
   * `true` leaves closed prices out. `false` or no value keeps them. Every other value, such as
   * `0` or `no`, leaves them out too. Whether the list has settled futures is up to
   * `include_settled`. Default: false.
   */
  hideClosed?: boolean;
}

/** Query parameters for `client.promotions.list()`. */
export interface PromotionsListParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
  /** The `next_cursor` from the previous page. */
  cursor?: string;
}

/** Query parameters for `client.teams.stats()`. */
export interface TeamsStatsParams {
  /** Stat IDs. Only the first 12 count. `GET /api/v2/stats` lists the IDs. */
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
  /**
   * Older name of `stats_ids`. Used only when `stats_ids` is missing. Only the first 12 IDs count.
   */
  statIds?: IdList;
}

/** Query parameters for `client.teams.playerStats()`. */
export interface TeamsPlayerStatsParams {
  /** Stat IDs. Only the first 12 count. `GET /api/v2/stats` lists the IDs. */
  statsIds?: IdList;
  /** Player IDs. Only the first 6 count. Without it, you get all players. */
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
  /**
   * Older name of `stats_ids`. Used only when `stats_ids` is missing. Only the first 12 IDs count.
   */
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
  /** Stat IDs. Only the first 12 count. `GET /api/v2/stats` lists the IDs. */
  statsIds?: IdList;
  /** Filter by team ID. */
  teamId?: number;
  /**
   * Older name of `stats_ids`. Used only when `stats_ids` is missing. Only the first 12 IDs count.
   */
  statIds?: IdList;
}

/** Query parameters for `client.stats.playersForEvent()`. */
export interface StatsPlayersForEventParams {
  /** Stat IDs. Only the first 12 count. `GET /api/v2/stats` lists the IDs. */
  statsIds?: IdList;
  /** Player IDs. Only the first 6 count. Without it, you get all players. */
  playerIds?: IdList;
  /**
   * Older name of `stats_ids`. Used only when `stats_ids` is missing. Only the first 12 IDs count.
   */
  statIds?: IdList;
}

/** Query parameters for `client.reference.affiliates()`. */
export interface ReferenceAffiliatesParams {
  /**
   * `regions` adds the regions of each sportsbook, `sports` its status in each sport. For both,
   * send `include=regions,sports`.
   */
  include?: AffiliateInclude | readonly AffiliateInclude[];
  /**
   * One sport ID. `status` then tells how each sportsbook is doing in that sport, and each entry
   * has `status_scope` set to `sport`. The list always has all sportsbooks. `healthy` doesn't mean
   * that a sportsbook covers the sport: one without a status of its own there is `healthy` too,
   * even for a sport ID that doesn't exist. An empty value, `0`, text, or more than one ID returns
   * `400`.
   */
  sportId?: number;
}

/** Query parameters for `client.reference.sportsbooks()`. */
export interface ReferenceSportsbooksParams {
  /**
   * `regions` adds the regions of each sportsbook, `sports` its status in each sport. For both,
   * send `include=regions,sports`.
   */
  include?: AffiliateInclude | readonly AffiliateInclude[];
  /**
   * One sport ID. `status` then tells how each sportsbook is doing in that sport, and each entry
   * has `status_scope` set to `sport`. The list always has all sportsbooks. `healthy` doesn't mean
   * that a sportsbook covers the sport: one without a status of its own there is `healthy` too,
   * even for a sport ID that doesn't exist. An empty value, `0`, text, or more than one ID returns
   * `400`.
   */
  sportId?: number;
}

/** Query parameters for `client.public.odds()`. */
export interface PublicOddsParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
}

/** Query parameters for `client.public.schedule()`. */
export interface PublicScheduleParams {
  /**
   * This route has no odds, so the format changes nothing. An unknown value returns `400`.
   * Default: american.
   */
  oddsFormat?: OddsFormat;
}

/** Query parameters for `client.public.scheduleEvent()`. */
export interface PublicScheduleEventParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
}

/** Query parameters for `client.public.tournament()`. */
export interface PublicTournamentParams {
  /**
   * This route has no odds, so the format changes nothing. An unknown value returns `400`.
   * Default: american.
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
   * How many games to return on one page, 50 by default. A value above 500 counts as 500. A value
   * below 1, or one that isn't a whole number, counts as 50.
   */
  limit?: number;
  /**
   * Only games of this season, by its year. The season's year can differ from the calendar year.
   */
  seasonYear?: number;
  /** Only games of this season type. `GET /api/v1/season_types` lists the IDs. */
  seasonTypeId?: number;
  /**
   * The first day, as `YYYY-MM-DD`. Without it, or with a wrong value, the list begins now. Has no
   * effect together with `last_event_uuid`.
   */
  from?: DateInput;
  /** Only games of this team, at home or away. */
  teamId?: number;
  /**
   * For the next page, send the `event_uuid` of the last game on this page. Keep `sort` and the
   * filters the same.
   */
  lastEventUuid?: string;
  /**
   * `asc`, the default, goes forward in time, `desc` goes back. Any other value counts as `asc`.
   */
  sort?: SortOrder;
  /** Only games with at least one team from this conference. */
  conferenceId?: number;
  /** Only games with at least one team from this division. */
  divisionId?: number;
  /** `teams` adds `away_team_detail` and `home_team_detail`. */
  include?: ScheduleInclude | readonly ScheduleInclude[];
}

/** Query parameters for `client.v1.events.list()`. */
export interface V1EventsListParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
  /** Only games with at least one team from this conference. */
  conferenceId?: number;
  /** Only games with at least one team from this division. */
  divisionId?: number;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Statuses to leave out, for example `STATUS_CANCELED`. Applied after `event_status`. */
  excludeStatus?: StringList;
  /**
   * To send more than one, repeat the parameter: `include=teams&include=all_periods`. A
   * comma-separated list has no effect. `all_periods` returns `line_periods` instead of `lines`,
   * with every period and the in-play lines; it needs a plan with live odds. `teams` adds the
   * teams to every line. The score is always there, so `scores` changes nothing.
   */
  include?: V1EventsInclude | readonly V1EventsInclude[];
  /**
   * Decides only which periods `include=all_periods` returns. With `1`, `2`, `3`, and `563` alone,
   * you get only full-game lines from before the game; with any other ID, every period in your
   * plan. V1 always returns moneyline, spread, and total together. To pick single markets, use V2.
   */
  marketIds?: IdList;
}

/** Query parameters for `client.v1.events.get()`. */
export interface V1EventsGetParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /** Affiliate IDs. */
  affiliateIds?: IdList;
  /**
   * To send more than one, repeat the parameter: `include=teams&include=all_periods`. A
   * comma-separated list has no effect. `all_periods` returns `line_periods` instead of `lines`,
   * with every period and the in-play lines; it needs a plan with live odds. `teams` adds the
   * teams to every line. The score is always there, so `scores` changes nothing.
   */
  include?: V1EventInclude | readonly V1EventInclude[];
  /**
   * Decides only which periods `include=all_periods` returns. With `1`, `2`, `3`, and `563` alone,
   * you get only full-game lines from before the game; with any other ID, every period in your
   * plan. V1 always returns moneyline, spread, and total together. To pick single markets, use V2.
   */
  marketIds?: IdList;
}

/** Query parameters for `client.v1.events.getByLine()`. */
export interface V1EventsGetByLineParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * To send more than one, repeat the parameter: `include=teams&include=all_periods`. A
   * comma-separated list has no effect. `all_periods` returns `line_periods` instead of `lines`,
   * with every period and the in-play lines; it needs a plan with live odds. `teams` adds the
   * teams to every line. The score is always there, so `scores` changes nothing.
   */
  include?: V1EventInclude | readonly V1EventInclude[];
  /**
   * Decides only which periods `include=all_periods` returns. With `1`, `2`, `3`, and `563` alone,
   * you get only full-game lines from before the game; with any other ID, every period in your
   * plan. V1 always returns moneyline, spread, and total together. To pick single markets, use V2.
   */
  marketIds?: IdList;
}

/** Query parameters for `client.v1.events.openers()`. */
export interface V1EventsOpenersParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
  /** Only games with at least one team from this conference. */
  conferenceId?: number;
  /** Only games with at least one team from this division. */
  divisionId?: number;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Statuses to leave out, for example `STATUS_CANCELED`. Applied after `event_status`. */
  excludeStatus?: StringList;
  /**
   * To send more than one, repeat the parameter: `include=teams&include=all_periods`. A
   * comma-separated list has no effect. `all_periods` returns `line_periods` instead of `lines`,
   * with every period and the in-play lines; it needs a plan with live odds. `teams` adds the
   * teams to every line. The score is always there, so `scores` changes nothing.
   */
  include?: V1EventsInclude | readonly V1EventsInclude[];
  /**
   * Decides only which periods `include=all_periods` returns. With `1`, `2`, `3`, and `563` alone,
   * you get only full-game lines from before the game; with any other ID, every period in your
   * plan. V1 always returns moneyline, spread, and total together. To pick single markets, use V2.
   */
  marketIds?: IdList;
}

/** Query parameters for `client.v1.events.closing()`. */
export interface V1EventsClosingParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
  /** Only games with at least one team from this conference. */
  conferenceId?: number;
  /** Only games with at least one team from this division. */
  divisionId?: number;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * Event status strings to include (e.g. `STATUS_IN_PROGRESS,STATUS_HALFTIME`). Applied before
   * `exclude_status`.
   */
  eventStatus?: StringList;
  /** Statuses to leave out, for example `STATUS_CANCELED`. Applied after `event_status`. */
  excludeStatus?: StringList;
  /**
   * To send more than one, repeat the parameter: `include=teams&include=all_periods`. A
   * comma-separated list has no effect. `all_periods` returns `line_periods` instead of `lines`,
   * with every period and the in-play lines; it needs a plan with live odds. `teams` adds the
   * teams to every line. The score is always there, so `scores` changes nothing.
   */
  include?: V1EventsInclude | readonly V1EventsInclude[];
  /**
   * Decides only which periods `include=all_periods` returns. With `1`, `2`, `3`, and `563` alone,
   * you get only full-game lines from before the game; with any other ID, every period in your
   * plan. V1 always returns moneyline, spread, and total together. To pick single markets, use V2.
   */
  marketIds?: IdList;
}

/** Query parameters for `client.v1.events.delta()`. */
export interface V1EventsDeltaParams {
  /**
   * Your cursor, 36 characters long. The first one comes from `meta.delta_last_id` in a V1 list of
   * events. After that, always send the `meta.delta_last_id` of the last response. This route
   * refuses a cursor of only zeros with a `400`, but `/api/v1/deltaV2` takes it and gives you the
   * current cursor.
   */
  lastId: string;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /** One sport ID. Without it, you get the changes of all sports. */
  sportId?: number;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
  /**
   * To send more than one, repeat the parameter: `include=teams&include=all_periods`. A
   * comma-separated list has no effect. `all_periods` returns `line_periods` instead of `lines`,
   * with every period and the in-play lines; it needs a plan with live odds. `teams` adds the
   * teams to every line. The score is always there, so `scores` changes nothing.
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
   * Your cursor, 36 characters long. With `00000000-0000-0000-0000-000000000000`, you get the
   * current cursor and no changes. After that, always send the `meta.delta_last_id` of the last
   * response.
   */
  lastId: string;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /** One sport ID. Without it, you get the changes of all sports. */
  sportId?: number;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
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
  /** Comma-separated `event_id` values, at most 50. Required: without it, the answer is `400`. */
  eventIds: StringList;
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * The period to compare, for example `period_first_half`. An unknown name counts as
   * `period_full_game`. For a game in progress, send a live period such as
   * `period_live_full_game`. Don't send one for a game that has ended. Default: period_full_game.
   */
  period?: Period;
  /**
   * Comma-separated [sportsbook IDs](https://docs.therundown.io/reference/sportsbooks), for
   * example `19,23` for DraftKings and FanDuel. In V2 lists of events, single events, and their
   * opening and closing lines, `0` returns games and scores without prices.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.v1.lines.moneyline()`. */
export interface V1LinesMoneylineParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
   * Sportsbook IDs. A line belongs to one sportsbook, so you rarely need this. If you leave that
   * sportsbook out, the answer has no prices.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.v1.lines.spread()`. */
export interface V1LinesSpreadParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
   * Sportsbook IDs. A line belongs to one sportsbook, so you rarely need this. If you leave that
   * sportsbook out, the answer has no prices.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.v1.lines.total()`. */
export interface V1LinesTotalParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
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
   * Sportsbook IDs. A line belongs to one sportsbook, so you rarely need this. If you leave that
   * sportsbook out, the answer has no prices.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.v1.lines.teamTotal()`. */
export interface V1LinesTeamTotalParams {
  /**
   * The format of the odds: `american` (default), `decimal`, `fractional` (for example `10/11`),
   * or `probability` (from 0 to 1). An empty, repeated, or unknown value returns `400`. See [which
   * fields change](https://docs.therundown.io/guides/odds-formats#what-changes).
   */
  oddsFormat?: OddsFormat;
  /**
   * Set to `all_periods` to include period team totals and, with live odds access, in-play team
   * totals (returned under `period_live_full_game`). For full in-play team-total history use `GET
   * /api/v2/events/{eventID}/markets/history?market_ids=96`.
   */
  include?: LineInclude;
  /**
   * Sportsbook IDs. A line belongs to one sportsbook, so you rarely need this. If you leave that
   * sportsbook out, the answer has no prices.
   */
  affiliateIds?: IdList;
}

/** Query parameters for `client.v1.reference.affiliates()`. */
export interface V1ReferenceAffiliatesParams {
  /**
   * `regions` adds the regions of each sportsbook, `sports` its status in each sport. For both,
   * send `include=regions,sports`.
   */
  include?: AffiliateInclude | readonly AffiliateInclude[];
  /**
   * One sport ID. `status` then tells how each sportsbook is doing in that sport, and each entry
   * has `status_scope` set to `sport`. The list always has all sportsbooks. `healthy` doesn't mean
   * that a sportsbook covers the sport: one without a status of its own there is `healthy` too,
   * even for a sport ID that doesn't exist. An empty value, `0`, text, or more than one ID returns
   * `400`.
   */
  sportId?: number;
}

/** Query parameters for `client.v1.reference.sportsbooks()`. */
export interface V1ReferenceSportsbooksParams {
  /**
   * `regions` adds the regions of each sportsbook, `sports` its status in each sport. For both,
   * send `include=regions,sports`.
   */
  include?: AffiliateInclude | readonly AffiliateInclude[];
  /**
   * One sport ID. `status` then tells how each sportsbook is doing in that sport, and each entry
   * has `status_scope` set to `sport`. The list always has all sportsbooks. `healthy` doesn't mean
   * that a sportsbook covers the sport: one without a status of its own there is `healthy` too,
   * even for a sport ID that doesn't exist. An empty value, `0`, text, or more than one ID returns
   * `400`.
   */
  sportId?: number;
}
