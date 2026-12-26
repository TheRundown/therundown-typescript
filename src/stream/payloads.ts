// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.
//
// The payloads carried by the WebSocket streams. As with the REST types, every field is
// optional and timestamps are strings exactly as the API sends them.

import type {
  CricketInningsScore,
  LiveGameState,
  PlayFootball,
  PlayMlb,
  PlayParticipant,
  PlayerGameStatResponse,
  TeamGameStatResponse,
  V1Spread,
  V1Total,
} from "../models.js";

/**
 * One price change for one participant, market, line and sportsbook. Sent on the markets stream,
 * on the `markets` and `futures` channels, and bridged onto the V1 stream.
 */
export interface MarketPriceUpdate {
  /** Identifier of the price record. It matches the price `id` in REST responses. */
  id?: number;
  /** Canonical V2 event ID. */
  event_id?: string;
  /** Sport ID. */
  sport_id?: number;
  /** Sportsbook ID. */
  affiliate_id?: number;
  /**
   * Market ID. A live price carries its in-play market ID (for example 41, 42 or 43), not the
   * pre-game ID it was requested with.
   */
  market_id?: number;
  /** Period ID of the market. */
  period_id?: number;
  /** Identifier of this sportsbook's participant row for the market. */
  market_participant_id?: number;
  /** Canonical participant ID. It matches the participant `id` in REST responses. */
  normalized_market_participant_id?: number;
  /** Canonical participant type: 1 team, 2 player, 3 result such as over or under. */
  normalized_market_participant_type?: number;
  /**
   * Line value such as "-4.5" or "247.5", or a team or selection name on moneylines and futures.
   */
  line?: string;
  /** Current American odds, such as "-102" or "+220". */
  price?: string;
  /** American odds before this update. Left out on a newly opened price. */
  previous_price?: string;
  /** Change from `previous_price`. Left out when the price is new or unchanged. */
  price_delta?: number;
  /** Whether this is the sportsbook's main line for the market, participant and period. */
  is_main_line?: boolean;
  /** When the price changed, in UTC. An ISO 8601 timestamp. */
  updated_at?: string;
  /**
   * When the price closed, in UTC. Present on a closed price and left out while it is open. An ISO
   * 8601 timestamp.
   */
  closed_at?: string;
  /** The sportsbook's own identifier for the selection, when available. */
  source_id?: string;
  /** Size available or maximum stake in US dollars, on sportsbooks that report it. */
  liquidity_usd?: number;
}

/**
 * Marks a change of game state that this update reports, such as the start of a period. Left out
 * of ordinary updates.
 */
export interface ScoreTransition {
  /**
   * What changed, such as `period_start`, `period_end`, `halftime` or `clock_start`. New values
   * can be added.
   */
  type?: string;
  /** The period the change applies to, when there is one. */
  period?: number;
}

/**
 * A score, clock or status change for one event. The `live` channel and the V1 stream add
 * `live_game_state`; the `scores` channel leaves it out.
 */
export interface ScoreUpdate {
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /**
   * Event status. Common values: STATUS_SCHEDULED, STATUS_IN_PROGRESS, STATUS_FINAL,
   * STATUS_POSTPONED, STATUS_CANCELED, STATUS_SUSPENDED, STATUS_DELAYED, STATUS_RAIN_DELAY,
   * STATUS_HALFTIME, STATUS_END_PERIOD, STATUS_END_OF_REGULATION, STATUS_OVERTIME,
   * STATUS_FIRST_HALF, STATUS_SECOND_HALF
   */
  event_status?: string;
  /** Away team ID. Omitted when zero. */
  team_id_away?: number;
  /** Home team ID. Omitted when zero. */
  team_id_home?: number;
  /** Current away-side score. */
  score_away?: number;
  /** Current home-side score. */
  score_home?: number;
  /** Whether the away side is recorded as the winner. */
  winner_away?: number;
  /** Whether the home side is recorded as the winner. */
  winner_home?: number;
  /**
   * Away team's per-period scores, not running totals; index `0` is the first period. Overtime
   * periods are appended. Read this array by its own length. Its sum is not guaranteed to equal
   * `score_away`; verify before using it.
   */
  score_away_by_period?: number[];
  /**
   * Home team's per-period scores, not running totals; index `0` is the first period. Overtime
   * periods are appended. Read this array by its own length. Its sum is not guaranteed to equal
   * `score_home`; verify before using it.
   */
  score_home_by_period?: number[];
  /** Arena or stadium name. May be an empty string when unavailable. */
  venue_name?: string;
  /** City and state. May be an empty string when unavailable. */
  venue_location?: string;
  /** Game-clock value supplied for the current event state. */
  game_clock?: number;
  /** Formatted clock text for the current game state. */
  display_clock?: string;
  /** Clock-running flag when supplied. Omitted when unavailable. */
  is_clock_running?: boolean;
  /** Current quarter, half, inning or period. */
  game_period?: number;
  /** Listed broadcaster or broadcast information, when available. */
  broadcast?: string;
  /** Human-readable event status detail. */
  event_status_detail?: string;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string;
  /** Home side's score for each innings. Cricket only; `null` until the home side has batted. */
  cricket_score_home_by_period?: CricketInningsScore[] | null;
  /** Away side's score for each innings. Cricket only; `null` until the away side has batted. */
  cricket_score_away_by_period?: CricketInningsScore[] | null;
  /** Runs scored by the home side. Cricket only; omitted when zero. */
  cricket_runs_home?: number;
  /** Runs scored by the away side. Cricket only; omitted when zero. */
  cricket_runs_away?: number;
  /** Wickets lost by the home side. Cricket only; omitted when zero. */
  cricket_wickets_home?: number;
  /** Wickets lost by the away side. Cricket only; omitted when zero. */
  cricket_wickets_away?: number;
  /**
   * Overs faced by the home side, such as 8.3 for eight overs and three balls. Cricket only;
   * omitted when zero.
   */
  cricket_overs_home?: number;
  /**
   * Overs faced by the away side, such as 8.3 for eight overs and three balls. Cricket only;
   * omitted when zero.
   */
  cricket_overs_away?: number;
  /** Sport ID. */
  sport_id?: number;
  live_game_state?: LiveGameState;
  /**
   * Marks a change of game state that this update reports, such as the start of a period. Left out
   * of ordinary updates.
   */
  transition?: ScoreTransition;
}

/**
 * One play of an event. A play you already received can arrive again with the same `play_id` and
 * `sequence`: `revised` marks a correction and `retracted` marks a withdrawal.
 */
export interface PlayUpdate {
  /** Identifier of the play within the event. */
  play_id?: number;
  /**
   * Position of the play in the timeline. Use with `before_sequence` to page backwards or
   * `after_sequence` to fetch newer plays. Key stored plays by `play_id`, because a confirmed
   * basket or goal can move to a higher `sequence`. A football play keeps its `sequence` when it
   * is confirmed.
   */
  sequence?: number;
  /** Team the play belongs to. Omitted on plays without a team, such as the end of a period. */
  team_id?: number;
  /**
   * Quarter, half, inning, set, round or period of the play. Omitted on plays outside a period.
   */
  period?: number;
  /** Baseball half-inning indicator, such as top or bottom. */
  half_indicator?: string;
  /**
   * Play type slug from the source feed (e.g. `pitch` or `play_result` for MLB, `jump_shot` or
   * `defensive_rebound` for NBA, `shot` or `face_off` for NHL, `rush` or `pass_reception` for NFL)
   */
  type?: string;
  /** Outcome of the play, where it has one, such as `saved` for a soccer shot. */
  result?: string;
  /** Human-readable explanation of the play. */
  description?: string;
  /** Whether this play scored. */
  scoring_play?: boolean;
  /** Points/runs/goals credited by this play */
  score_value?: number;
  /**
   * Away score after this play. Omitted on provisional college football plays. On a provisional
   * NFL play it is the game score when the play arrived, so a touchdown can show 6 points before
   * the extra point is added.
   */
  score_away_after?: number;
  /**
   * Home score after this play. Omitted on provisional college football plays. On a provisional
   * NFL play it is the game score when the play arrived, so a touchdown can show 6 points before
   * the extra point is added.
   */
  score_home_after?: number;
  /**
   * Clock at the moment of the play. Football and basketball send the time left in the period,
   * hockey the time played, soccer the match minute. Baseball omits it.
   */
  display_clock?: string;
  /** Timestamp at which this play occurred, in UTC. */
  occurred_at?: string;
  /** Players involved in the play. Omitted when the play names no player. */
  participants?: PlayParticipant[];
  /** Baseball-only play details */
  mlb?: PlayMlb;
  /** NFL/NCAAF-only play details */
  football?: PlayFootball;
  /**
   * `true` while a play waits for confirmation. In football that is most runs, passes, kickoffs
   * and punts. In basketball, hockey and soccer it is a basket or a goal. The confirmed play keeps
   * its `play_id` and omits this field, but a basketball, hockey or soccer play can move to a
   * higher `sequence`. Update by `play_id` rather than append a second copy.
   */
  provisional?: boolean;
  /** Canonical V2 event ID. */
  event_id?: string;
  /** Sport ID. */
  sport_id?: number;
  /** Sport slug, such as `nba` or `nhl`. */
  sport?: string;
  /** True when this replaces a play that was sent before. */
  revised?: boolean;
  /** True when a play that was sent before has been withdrawn. */
  retracted?: boolean;
}

/**
 * Box-score statistics that changed for one event. Each frame carries the changed rows, never the
 * full box score: update each row by its owner and `stat_id`. A frame with no rows and `complete`
 * true marks the box score final. A frame with no rows and no `complete` asks you to fetch the box
 * score again over REST.
 */
export interface GameStatsUpdate {
  /** Canonical V2 event ID. */
  event_id?: string;
  /** Sport ID. */
  sport_id?: number;
  /** Sport slug, such as `nba` or `nhl`. */
  sport?: string;
  /** Whether the box score for the event is final. */
  complete?: boolean;
  /**
   * When the statistics changed: usually a UTC timestamp string, and Unix seconds on a frame that
   * asks for a refetch.
   */
  updated_at?: number | string;
  /** Teams whose statistics changed. Left out when none did. */
  team_stats?: TeamGameStatResponse[];
  /** Players whose statistics changed. Left out when none did. */
  player_stats?: PlayerGameStatResponse[];
}

/**
 * Data point usage for the key, sent in-band on a stream. The numbers match the `X-Datapoints-*`
 * response headers of the REST API.
 */
export interface StreamUsage {
  /** Data points used in the current window. */
  used?: number;
  /** Data points left in the current window. Left out on unlimited plans. */
  remaining?: number;
  /** Data points included in the current window. Left out on unlimited plans. */
  limit?: number;
  /** The window: `daily`, `weekly` or `monthly`. */
  period?: string;
  /** When the current window resets, in UTC. An ISO 8601 timestamp. */
  reset?: string;
  /** Data points used this calendar month, on plans with a daily window and a monthly limit. */
  monthly_used?: number;
  /** Data points left this calendar month, on plans with a daily window and a monthly limit. */
  monthly_remaining?: number;
  /** The monthly limit, on plans with a daily window and a monthly limit. */
  monthly_limit?: number;
  /** When the monthly limit resets, in UTC. An ISO 8601 timestamp. */
  monthly_reset?: string;
  /** Data points billed on this connection so far. */
  connection_datapoints?: number;
}

/** The keep-alive the server sends every 15 seconds. */
export interface StreamHeartbeat {
  /** The server's time, in UTC. */
  now?: string;
}

/**
 * A legacy V1 line change. The frame's `meta.type` names the line family, such as `moneyline`,
 * `spread_live` or `total_first_half_live`, and decides which price fields are present:
 * `moneyline_*`, `point_spread_*` or `total_*`.
 */
export interface V1LineUpdate {
  /** Line identifier, as used by the V1 line routes. */
  line_id?: number;
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Sportsbook or exchange identifier returned by the affiliates directory. */
  affiliate_id?: number;
  /** The away team's price. `0.0001` means that it is closed. */
  moneyline_away?: number | string;
  /** Signed change in away-side moneyline odds from the preceding stored update. */
  moneyline_away_delta?: number;
  /** The home team's price. `0.0001` means that it is closed. */
  moneyline_home?: number | string;
  /** Signed change in home-side moneyline odds from the preceding stored update. */
  moneyline_home_delta?: number;
  /** Draw moneyline (soccer, UFC) */
  moneyline_draw?: number | string;
  /**
   * Signed change in draw moneyline odds where that outcome is offered from the preceding stored
   * update.
   */
  moneyline_draw_delta?: number;
  /** Timestamp of this recorded odds update, in UTC. */
  date_updated?: string | null;
  /** Odds-format name used for this V1 price record. */
  format?: string;
  /** Scheduled event start time, when populated. */
  event_date?: string;
  /** Period identifier for this history row, when populated. */
  period_id?: number;
  /** Human-readable period description, when populated. */
  period_description?: string;
  /** Away-side spread handicap. */
  point_spread_away?: number;
  /** Signed change in away-side spread handicap from the preceding stored update. */
  point_spread_away_delta?: number;
  /** Home-side spread handicap. */
  point_spread_home?: number;
  /** Signed change in home-side spread handicap from the preceding stored update. */
  point_spread_home_delta?: number;
  /**
   * The price of the away team's spread. `0.0001` means that it is closed, even if the spread
   * still shows a number.
   */
  point_spread_away_money?: number | string;
  /** Signed change in odds offered on the away-side spread from the preceding stored update. */
  point_spread_away_money_delta?: number;
  /**
   * The price of the home team's spread. `0.0001` means that it is closed, even if the spread
   * still shows a number.
   */
  point_spread_home_money?: number | string;
  /** Signed change in odds offered on the home-side spread from the preceding stored update. */
  point_spread_home_money_delta?: number;
  /** Alternate spread quotes associated with this update, when supplied. */
  extended_spreads?: V1Spread[];
  /** Fingerprint of the serialized alternate-line set; null when no fingerprint is stored. */
  extended_spreads_fingerprint?: string | null;
  /** Over-side total threshold. */
  total_over?: number;
  /** Signed change in over-side total threshold from the preceding stored update. */
  total_over_delta?: number;
  /** Under-side total threshold. */
  total_under?: number;
  /** Signed change in under-side total threshold from the preceding stored update. */
  total_under_delta?: number;
  /**
   * The price of the over. `0.0001` means that it is closed, even if the total still shows a
   * number.
   */
  total_over_money?: number | string;
  /** Signed change in odds offered on the over side from the preceding stored update. */
  total_over_money_delta?: number;
  /**
   * The price of the under. `0.0001` means that it is closed, even if the total still shows a
   * number.
   */
  total_under_money?: number | string;
  /** Signed change in odds offered on the under side from the preceding stored update. */
  total_under_money_delta?: number;
  /** Alternate total quotes associated with this update, when supplied. */
  extended_totals?: V1Total[];
  /** Fingerprint of the serialized alternate-line set; null when no fingerprint is stored. */
  extended_totals_fingerprint?: string | null;
  /** Team identifier whose scoring total this row prices. */
  team_id?: number;
  /** Rotation number of the away side. */
  rotation_number_away?: number;
  /** Rotation number of the home side. */
  rotation_number_home?: number;
}
