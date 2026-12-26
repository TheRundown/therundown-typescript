// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.
//
// The response types of TheRundown API. Every field is optional because the API leaves out
// fields that have no value. A price is `number | string`: the `odds_format` parameter decides
// which. Timestamps are strings exactly as the API sends them.

/** Sport or competition directory entry. */
export interface Sport {
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Display name of the sport or competition. */
  sport_name?: string;
}

/** Directory response containing available sports. */
export interface SportsResponse {
  /** Sports available in the directory. */
  sports?: Sport[];
}

/** The dates on which one sport has events. */
export interface SportDates {
  /**
   * One entry per day with events, the earliest first. `offset` sets your time zone. The list has
   * today and later days, and the day before while one of its events isn't finished.
   */
  dates?: (number | string)[];
}

/** Conference directory entry. */
export interface Conference {
  /** Conference identifier within the sport. */
  conference_id?: number;
  /**
   * Division the conference belongs to, when set (for example `1`, FBS, in NCAA Football). Omitted
   * otherwise.
   */
  division_id?: number;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Conference display name. */
  name?: string;
}

/** Division directory entry. */
export interface Division {
  /** Division identifier within the sport. */
  division_id?: number;
  /** Conference identifier within the sport. */
  conference_id?: number;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Division display name. */
  name?: string;
}

/** Team or individual-competitor profile. */
export interface Team {
  /** Team identifier returned by the team and roster endpoints. */
  team_id?: number;
  /** Team or competitor display name. */
  name?: string;
  /** Team nickname or mascot. */
  mascot?: string;
  /** Short display abbreviation for this team or statistical category. */
  abbreviation?: string;
  /** Published team ranking; zero or 99 can indicate unranked data. */
  ranking?: number | null;
  /** Formatted team win/loss record, when available. */
  record?: string;
  /** Conference information for this team, when available. */
  conference?: Conference;
  /** Division information for this team, when available. */
  division?: Division;
  /**
   * Optional lowercase three-letter nationality code for an athlete represented as a team (for
   * example usa). Omitted when unavailable; ordinary team-sport teams are unaffected.
   */
  country_code?: string;
}

/** Team directory response. */
export interface TeamsResponse {
  /** Teams or individual competitors associated with the event or line. */
  teams?: Team[];
}

/** Division directory response. */
export interface DivisionsResponse {
  /** Divisions associated with the requested sport. */
  divisions?: Division[];
}

/** Conference directory response. */
export interface ConferencesResponse {
  /** Conferences associated with the requested sport. */
  conferences?: Conference[];
}

/** Metadata attached to an event snapshot. */
export interface EventsSnapshotMeta {
  /**
   * Continuation cursor identifying the last delta included; persist it for the next delta
   * request.
   */
  delta_last_id?: number | string;
  /**
   * Stands for the set of sportsbooks that were available when this response was built. Send it as
   * `affiliate_visibility_token` with every request for changes. When it is out of date, you get
   * `409`: load your data again.
   */
  affiliate_visibility_token?: string;
}

/** One side's score in one innings of a cricket match. */
export interface CricketInningsScore {
  /**
   * Innings of the match, starting at 1: the side that batted first has `1`, the other side `2`.
   */
  inning?: number;
  /** Runs scored in the innings. */
  runs?: number;
  /** Wickets lost in the innings. */
  wickets?: number;
  /** Overs faced in the innings, such as 8.3 for eight overs and three balls. */
  overs?: number;
}

/** Event score, status and clock information. */
export interface Score {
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
}

/** A team or competitor. Its ID is the same for every sportsbook. */
export interface TeamNormalized {
  /** Conference ID for the team, when it belongs to one. Omitted otherwise. */
  conference_id?: number;
  /** Division ID for the team, when it belongs to one. Omitted otherwise. */
  division_id?: number;
  /** Team identifier returned by the team and roster endpoints. */
  team_id?: number;
  /** Team or competitor display name. */
  name?: string;
  /** Team nickname or mascot. */
  mascot?: string;
  /** Short display abbreviation for this team or statistical category. */
  abbreviation?: string;
  /** Formatted team win/loss record, when available. */
  record?: string;
  /** Whether this team occupies the home side of the event. */
  is_home?: boolean;
  /** Whether this team occupies the away side of the event. */
  is_away?: boolean;
  /** Published team ranking; zero or 99 can indicate unranked data. */
  ranking?: number | null;
  /** Conference information for this team, when available. */
  conference?: Conference;
  /** Division information for this team, when available. */
  division?: Division;
  /**
   * Optional lowercase three-letter nationality code for an athlete represented as a team (for
   * example usa). Omitted when unavailable; ordinary team-sport teams are unaffected.
   */
  country_code?: string;
}

/** Season, competition, week and attendance metadata for an event. */
export interface Schedule {
  /** Season-phase name, such as preseason, regular season or postseason. */
  season_type?: string;
  /** Year identifying the season, which can span two calendar years. */
  season_year?: number;
  /** Whether the event is classified as a conference competition. */
  conference_competition?: boolean | null;
  /** Display name of the conference associated with the event. */
  conference_name?: string;
  /** Display name of the league or competition. */
  league_name?: string | null;
  /** Display title of the event. */
  event_name?: string;
  /** Reported event attendance, when available. */
  attendance?: string;
  /** Short event headline, when available. */
  event_headline?: string;
  /**
   * Game number for a true MLB doubleheader. Omitted for ordinary and standalone makeup games.
   */
  game_number?: number;
  /** Structured MLB doubleheader or makeup classification. Omitted for ordinary games. */
  game_type?: "doubleheader" | "makeup" | "doubleheader_makeup" | (string & {});
  /** Numeric week identifier within the season, when applicable. */
  week?: number;
  /** Display name of the week or round. */
  week_name?: string;
  /** Additional week or round detail, when available. */
  week_detail?: string;
}

/** Starting pitcher identity and handedness. */
export interface Pitcher {
  /** Player identifier for the starting pitcher. */
  id?: number;
  /** Starting pitcher display name. */
  name?: string;
  /** Whether the starting pitcher throws left-handed. */
  throws_left_handed?: boolean | null;
  /** Whether the starting pitcher throws right-handed. */
  throws_right_handed?: boolean | null;
  /** Whether the starting pitcher bats left-handed. */
  bats_left_handed?: boolean | null;
  /** Whether the starting pitcher bats right-handed. */
  bats_right_handed?: boolean | null;
}

/** One sportsbook price for a line or selection. */
export interface MarketLinePriceResponse {
  /** Identifier of this book line-price record. */
  id?: string;
  /**
   * American odds price. If `closed_at` is set, the line is closed and this is the last price
   * before the close.
   */
  price?: number | string;
  /**
   * The last change of the price: the new American number minus the old one. A move from `+100` to
   * `-110` is `-210`. Left out when the price has never changed, and sometimes after the line was
   * closed or opened again.
   */
  price_delta?: number | null;
  /** Whether this is the primary/main line */
  is_main_line?: boolean;
  /**
   * The sportsbook's own identifier for this price/selection, when available. Omitted when the
   * book does not expose one. For Polymarket (affiliate 26) this encodes
   * `<event-slug>-<gamma-market-id>-<clob-token-id>` (parse from the right; the two trailing
   * fields are numeric); see the Source identifiers section of the Sportsbook reference for the
   * full mapping recipe.
   */
  source_id?: string;
  /**
   * Link to this exact selection on the sportsbook, on books that support it (for example BetMGM
   * and Kalshi). Omitted when no exact link is available.
   */
  deep_link?: string;
  /**
   * USD size or max stake, depending on the affiliate. A missing field means no reading is stored.
   * Polymarket and Polymarket US can return a stored zero. Read `closed_at` for the price's closed
   * status. See [liquidity and max stake by
   * book](https://docs.therundown.io/reference/data-model#liquidity-and-max-stake-by-book).
   */
  liquidity_usd?: number;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string;
  /**
   * Closing timestamp for a closed current price. Omitted while open; when applying a full price
   * object, absence means open and clears any previously stored closure timestamp.
   */
  closed_at?: string;
}

/** A participant line or selection and its book prices. */
export interface MarketLinesResponse {
  /** Identifier of this market line. */
  id?: string;
  /**
   * Line value. For spreads/totals this is numeric; for some prop and special markets it can be a
   * method, round, threshold, or other display value. When `line_value_is_participant` is true,
   * the participant usually carries the selection.
   */
  value?: string;
  /**
   * Not sent today. The side is in the participant's `name`, or in `value`, for example `Over
   * 14.5`.
   */
  selection?: string;
  /** Not sent today. The number is in `value`. */
  handicap?: string;
  /** Prices keyed by affiliate ID */
  prices?: Record<string, MarketLinePriceResponse>;
}

/** Participant within an event market, with available lines. */
export interface MarketParticipantResponse {
  /**
   * Stable, joinable participant identifier. Join on this field rather than name to avoid
   * shared-name collisions. Its meaning depends on `type`: for `TYPE_TEAM` it is the normalized
   * team ID (stable across seasons, matches `event.teams[].team_id`; full record at GET
   * /api/v2/teams/{team_id}); for `TYPE_PLAYER` it is the player ID (full record at GET
   * /api/v2/players/{player_id}); for `TYPE_RESULT` it is a small outcome index (e.g. 0/1 for
   * Over/Under) and is not a team or player resource key.
   */
  id?: number;
  /** Kind of participant. Determines what `id` points to (team, player, or result outcome). */
  type?: "TYPE_TEAM" | "TYPE_PLAYER" | "TYPE_RESULT" | (string & {});
  /** Display name. Not guaranteed unique across participants: join on `id`, not `name`. */
  name?: string;
  /** Priced lines or thresholds available for this participant. */
  lines?: MarketLinesResponse[];
  /**
   * Optional lowercase three-letter nationality code for an athlete represented as a team (for
   * example usa). Omitted when unavailable; ordinary team-sport teams are unaffected.
   */
  country_code?: string;
}

/** Market with participants and prices for a specific event */
export interface MarketResponse {
  /** Event-market association identifier. */
  id?: number;
  /** Market definition identifier returned by the markets directory. */
  market_id?: number;
  /**
   * The part of the game that this market is for: `0` is the full game, `7` the full game in play.
   * See all [period IDs](https://docs.therundown.io/reference/periods).
   */
  period_id?: number;
  /** Market display name. */
  name?: string;
  /** Human-readable description of the market and outcome being priced. */
  market_description?: string;
  /** Participants represented in this market. */
  participants?: MarketParticipantResponse[];
}

/** Player or team that took part in the play. */
export interface PlayParticipant {
  /** The player's ID, as on the player routes */
  player_id?: number;
  /** Display name of the play participant. */
  name?: string;
  /** Team identifier returned by the team and roster endpoints. */
  team_id?: number;
  /**
   * Role of this participant in the play, such as `scorer`, `passer` or `batter`. Tennis omits it.
   */
  role?: string;
  /** Position abbreviation, such as `G`, `QB` or `LW`. */
  position?: string;
}

/**
 * Short form of the latest confirmed play. While a newer play is provisional, this still shows the
 * play before it. It does not include the score after the play.
 */
export interface LastPlayRef {
  /**
   * Clock when the play happened. It does not run with the game clock, but it can be corrected,
   * usually by a few seconds, when the play is confirmed. The live clock is `display_clock` on
   * `live_game_state`.
   */
  display_clock?: string;
  /** Identifier of the play within the event. */
  play_id?: number;
  /** Ordering value for plays within the event. */
  sequence?: number;
  /** Sport-specific play type. */
  type?: string;
  /** Outcome of the play, where it has one, such as `saved` for a soccer shot. */
  result?: string;
  /** Human-readable explanation of the play. */
  description?: string;
  /** Team identifier returned by the team and roster endpoints. */
  team_id?: number;
  /** Whether this play produced a score. */
  scoring_play?: boolean;
  /** Points or runs credited for this scoring play. */
  score_value?: number;
  /** Timestamp at which this play occurred, in UTC. */
  occurred_at?: string;
  /** Players involved in the play. Omitted when the play names no player. */
  participants?: PlayParticipant[];
}

/** Compact player profile attached to a play. */
export interface PlayPlayerSummary {
  /** The player's ID, as on the team and player routes. */
  player_id?: number;
  /** Player display name. */
  name?: string;
  /** Team identifier returned by the team and roster endpoints. */
  team_id?: number;
}

/** Baseball-only snapshot */
export interface LiveGameStateMlb {
  /** Balls in the current baseball count. */
  balls?: number;
  /** Strikes in the current baseball count. */
  strikes?: number;
  /** Outs in the current half-inning. */
  outs?: number;
  /**
   * Runner on first base. Omitted when the base is empty. When the runner is not identified,
   * `player_id` is 0 and `name` is empty.
   */
  on_first?: PlayPlayerSummary;
  /**
   * Runner on second base. Omitted when the base is empty. When the runner is not identified,
   * `player_id` is 0 and `name` is empty.
   */
  on_second?: PlayPlayerSummary;
  /**
   * Runner on third base. Omitted when the base is empty. When the runner is not identified,
   * `player_id` is 0 and `name` is empty.
   */
  on_third?: PlayPlayerSummary;
  /** Current batter profile, when supplied. */
  current_batter?: PlayPlayerSummary;
  /** Current pitcher profile, when supplied. */
  current_pitcher?: PlayPlayerSummary;
}

/** NFL/NCAAF-only snapshot */
export interface LiveGameStateFootball {
  /** Team identifier currently recorded in possession. */
  possession_team_id?: number;
  /** Current football down. */
  down?: number;
  /** Yards required for the next first down. */
  distance?: number;
  /** Field position supplied for the current football situation. */
  yard_line?: number;
  /** Formatted down-and-distance text. */
  down_distance_text?: string;
  /** Abbreviated down-and-distance text. */
  short_down_distance_text?: string;
  /** Display text describing possession. */
  possession_text?: string;
  /** Whether the current offense is in the red zone. */
  is_red_zone?: boolean;
  /** Remaining home-team timeouts. */
  home_timeouts?: number;
  /** Remaining away-team timeouts. */
  away_timeouts?: number;
}

/** NBA/WNBA/NCAAB-only snapshot */
export interface LiveGameStateBasketball {
  /** Team identifier currently recorded in possession. */
  possession_team_id?: number;
  /** Remaining home-team timeouts. Sent for some college games. */
  home_timeouts?: number;
  /** Remaining away-team timeouts. Sent for some college games. */
  away_timeouts?: number;
  /**
   * Whether the home team is currently in the bonus. Sent for the NBA and for some college games.
   */
  home_in_bonus?: boolean;
  /**
   * Whether the away team is currently in the bonus. Sent for the NBA and for some college games.
   */
  away_in_bonus?: boolean;
}

/** NHL-only snapshot */
export interface LiveGameStateHockey {
  /** Team identifier currently recorded in possession. */
  possession_team_id?: number;
  /**
   * Skaters of both teams, larger number first: `5v5`, `5v4`, `5v3`, `4v4`, `4v3` or `3v3`. Sent
   * while the game is in play. Right after a penalty, while the clock is stopped, it can briefly
   * say `5v3` instead of `5v4`.
   */
  strength?: string;
  /** Identifier of the team on the power play. Omitted when neither team has one. */
  power_play_team_id?: number;
  /** Recorded home shots on goal. */
  home_shots_on_goal?: number;
  /** Recorded away shots on goal. */
  away_shots_on_goal?: number;
  /** Whether the home goalie is currently pulled. Not sent yet. */
  home_goalie_pulled?: boolean;
  /** Whether the away goalie is currently pulled. Not sent yet. */
  away_goalie_pulled?: boolean;
}

/** Soccer-only snapshot */
export interface LiveGameStateSoccer {
  /** Yellow cards shown to the home team. */
  home_yellow_cards?: number;
  /** Yellow cards shown to the away team. */
  away_yellow_cards?: number;
  /** Red cards shown to the home team. */
  home_red_cards?: number;
  /** Red cards shown to the away team. */
  away_red_cards?: number;
  /** Stoppage time announced for the current half, in minutes. Omitted until it is announced. */
  stoppage_time?: number;
  /** Share of possession held by the home team, in percent. */
  home_possession_pct?: number;
  /** Share of possession held by the away team, in percent. */
  away_possession_pct?: number;
  /** Shots by the home team. */
  home_shots?: number;
  /** Shots by the away team. */
  away_shots?: number;
  /** Shots on target by the home team. */
  home_shots_on_target?: number;
  /** Shots on target by the away team. */
  away_shots_on_target?: number;
  /** Corner kicks taken by the home team. */
  home_corners?: number;
  /** Corner kicks taken by the away team. */
  away_corners?: number;
}

/** Tennis-only snapshot */
export interface LiveGameStateTennis {
  /** Team ID of the side serving. Matches the event's home or away team ID. */
  serving_team_id?: number;
  /** Games won by the away side in the current set. */
  away_games?: number;
  /** Games won by the home side in the current set. */
  home_games?: number;
  /**
   * Points of the away side in the current game, such as "0", "15", "30", "40" or "AD". Omitted
   * during a tiebreak.
   */
  away_points?: string;
  /**
   * Points of the home side in the current game, such as "0", "15", "30", "40" or "AD". Omitted
   * during a tiebreak.
   */
  home_points?: string;
  /** Tiebreak points of the away side. Present during a tiebreak. */
  away_tiebreak?: number;
  /** Tiebreak points of the home side. Present during a tiebreak. */
  home_tiebreak?: number;
  /** Free-text note on the match situation, such as the reason for a suspension. */
  status_text?: string;
}

/**
 * Real-time game-state snapshot embedded on live event payloads. Requires the live game state
 * entitlement (Ultra plan or higher); keys without it never receive this field. Sport-specific
 * blocks (`mlb`, `football`, `basketball`, `hockey`, `soccer`, `tennis`) are present only for the
 * relevant sport.
 */
export interface LiveGameState {
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /**
   * Sport slug: `mlb`, `nba`, `nba-summer`, `ncaab`, `nfl`, `ncaaf`, `nhl`, `wnba`, `soccer`,
   * `tennis`, or `ufc`
   */
  sport?: string;
  /** Current period/inning/quarter number */
  period?: number;
  /** `top` or `bot` in baseball, and `half` at halftime in basketball. Omitted otherwise. */
  half_indicator?: string;
  /**
   * Clock display string, for example `12:00`. The last minute of an NBA quarter shows tenths
   * instead, for example `5.3`. Omitted when inapplicable or not yet known.
   */
  display_clock?: string;
  /**
   * The same clock in whole seconds, rounded down. Omitted when inapplicable or not yet known.
   */
  clock_seconds?: number;
  /**
   * Whether the clock has been observed running. Sent for football, soccer, the NBA, and many
   * college basketball games. In the NBA it is `false` during a stoppage. In college games it can
   * still be `true` then. Hockey games omit it until the game is over, when it is `false`.
   */
  clock_running?: boolean;
  /**
   * When this clock value was observed, separate from the state row's updated_at. An ISO 8601
   * timestamp.
   */
  clock_as_of?: string;
  /** Most recent covered play and its participants. */
  last_play?: LastPlayRef;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string;
  /** Baseball-only snapshot */
  mlb?: LiveGameStateMlb;
  /** NFL/NCAAF-only snapshot */
  football?: LiveGameStateFootball;
  /** NBA/WNBA/NCAAB-only snapshot */
  basketball?: LiveGameStateBasketball;
  /** NHL-only snapshot */
  hockey?: LiveGameStateHockey;
  /** Soccer-only snapshot */
  soccer?: LiveGameStateSoccer;
  /** Tennis-only snapshot */
  tennis?: LiveGameStateTennis;
}

/** An event with teams, score, and markets. */
export interface Event {
  /**
   * The event's ID. Send it unchanged in requests and filters, and use it to match updates to the
   * event.
   */
  event_id?: string;
  /** An older ID of the event. Don't use it in requests: send `event_id`. */
  event_uuid?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Scheduled event start time as supplied by the API. */
  event_date?: string;
  /** Sportsbook rotation number associated with the away side. */
  rotation_number_away?: number;
  /** Sportsbook rotation number associated with the home side. */
  rotation_number_home?: number;
  /** Event score, clock and status information. */
  score?: Score;
  /** Teams or individual competitors associated with the event or line. */
  teams?: TeamNormalized[];
  /** Season, competition and scheduled-event metadata. */
  schedule?: Schedule;
  /** Away starting pitcher profile, when known. */
  pitcher_away?: Pitcher;
  /** Home starting pitcher profile, when known. */
  pitcher_home?: Pitcher;
  /** Markets and their available participants, lines and book prices. */
  markets?: MarketResponse[];
  /** Sport-specific live game situation; fields are present only where coverage supplies them. */
  live_game_state?: LiveGameState;
  /**
   * Map of affiliate ID (as a string) to that sportsbook's own identifier for this event, when
   * available. Useful for deep-linking or joining against a book's data. For Polymarket (affiliate
   * 26) the value is the Polymarket event slug; see the Source identifiers section of the
   * Sportsbook reference.
   */
  affiliate_source_ids?: Record<string, string>;
  /**
   * The same team objects as `teams`, repeated under the V1 field name for V1-to-V2 migration
   * parity.
   */
  teams_normalized?: TeamNormalized[];
  /**
   * Navigation URLs keyed by affiliate ID (as a string). Each URL is the event's page on that
   * sportsbook unless `affiliate_deep_link_types` marks it as a catalog fallback. Omitted when no
   * links are available.
   */
  affiliate_deep_links?: Record<string, string>;
  /**
   * Route type for entries in `affiliate_deep_links`, keyed by affiliate ID. `catalog` marks a
   * validated sportsbook catalog page used as a fallback; an affiliate ID absent from this map has
   * an event-page URL.
   */
  affiliate_deep_link_types?: Record<string, "catalog" | (string & {})>;
}

/** Event-snapshot response containing an events array. */
export interface EventsResponse {
  /** Response metadata, including continuation or snapshot information when available. */
  meta?: EventsSnapshotMeta;
  /** Event records matching the requested scope. */
  events?: Event[];
}

/** Sportsbook and timestamp supplying a selected best price. */
export interface BestAffiliateInfo {
  /** Sportsbook or exchange identifier returned by the affiliates directory. */
  affiliate_id?: number;
  /** Display name of the sportsbook or exchange. */
  affiliate_name?: string;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string;
}

/** Best available home, away and draw moneyline prices. */
export interface BestMoneyline {
  /** Home-side moneyline odds; 0.0001 indicates off board. */
  moneyline_home?: number | string | null;
  /** Away-side moneyline odds; 0.0001 indicates off board. */
  moneyline_away?: number | string | null;
  /** Draw moneyline odds where that outcome is offered. */
  moneyline_draw?: number | string | null;
  /** Sportsbook providing the selected best home-side price. */
  best_affiliate_home?: BestAffiliateInfo;
  /** Sportsbook providing the selected best away-side price. */
  best_affiliate_away?: BestAffiliateInfo;
  /** Sportsbook providing the selected best draw price. */
  best_affiliate_draw?: BestAffiliateInfo;
}

/** Best available spread handicaps and their prices. */
export interface BestSpread {
  /** Home-side spread handicap. */
  point_spread_home?: number | null;
  /** Away-side spread handicap. */
  point_spread_away?: number | null;
  /** Odds offered on the home-side spread. */
  point_spread_home_money?: number | string | null;
  /** Odds offered on the away-side spread. */
  point_spread_away_money?: number | string | null;
  /** Sportsbook providing the selected best home-side price. */
  best_affiliate_home?: BestAffiliateInfo;
  /** Sportsbook providing the selected best away-side price. */
  best_affiliate_away?: BestAffiliateInfo;
}

/** Best available over and under thresholds and prices. */
export interface BestTotal {
  /** Over-side total threshold. */
  total_over?: number | null;
  /** Under-side total threshold. */
  total_under?: number | null;
  /** Odds offered on the over side. */
  total_over_money?: number | string | null;
  /** Odds offered on the under side. */
  total_under_money?: number | string | null;
  /** Sportsbook providing the selected best over-side price. */
  best_affiliate_over?: BestAffiliateInfo;
  /** Sportsbook providing the selected best under-side price. */
  best_affiliate_under?: BestAffiliateInfo;
}

/** The best moneyline, spread and total for one period of an event. */
export interface BestLinePeriod {
  /** Moneyline quotes for this period. */
  moneyline?: BestMoneyline;
  /** Spread quotes for this period. */
  spread?: BestSpread;
  /** Total quotes for this period. */
  total?: BestTotal;
}

/** Best available main-market prices for one event. */
export interface BestLineResponse {
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /** Moneyline quotes for this period. */
  moneyline?: BestMoneyline;
  /** Spread quotes for this period. */
  spread?: BestSpread;
  /** Total quotes for this period. */
  total?: BestTotal;
  /** Not returned today. To compare another period, send `period`. */
  periods?: Record<string, BestLinePeriod>;
}

/** Baseball-only play details */
export interface PlayMlb {
  /** Batter profile for the play. */
  batter?: PlayPlayerSummary;
  /** Pitcher profile for the play. */
  pitcher?: PlayPlayerSummary;
  /** Player profile credited with the score. */
  scorer?: PlayPlayerSummary;
  /** Pitch velocity in miles per hour, when supplied. */
  pitch_speed_mph?: number;
  /** Batted-ball exit velocity in miles per hour. Not sent yet. */
  exit_velocity_mph?: number;
  /** Batted-ball travel distance in feet. Not sent yet. */
  hit_distance_ft?: number;
  /** Batted-ball launch angle in degrees. Not sent yet. */
  launch_angle_deg?: number;
}

/** NFL/NCAAF-only play details */
export interface PlayFootball {
  /** Field position at the start of the play, 0 to 100 from the home team's goal line. */
  start_yard_line?: number;
  /**
   * Field position at the end of the play, 0 to 100 from the home team's goal line. Omitted while
   * the play is provisional.
   */
  end_yard_line?: number;
  /** Yardage credited in the play statistics, when supplied. */
  stat_yardage?: number;
  /** Football drive description associated with the play. */
  drive_description?: string;
  /**
   * Down at the start of the football play, when the source supplies a valid value from 1 through
   * 4. Omitted when missing or invalid.
   */
  start_down?: number;
  /**
   * Distance to gain at the start of the football play, when supplied. On goal-to-go this is the
   * distance to the goal line. Zero means there is no down, as on a kickoff or a timeout. Omitted
   * when missing, negative or outside the supported range.
   */
  start_distance?: number;
  /**
   * Source-provided starting down-and-distance label, such as 2nd & Goal. Omitted when absent or
   * blank.
   */
  start_down_distance_text?: string;
}

/** A recorded play with sport-specific details and participants. */
export interface Play {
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
}

/** Event play-by-play response. */
export interface PlaysResponse {
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Sport name associated with this play feed. */
  sport?: string;
  /** Plays in ascending sequence order. Always an array, never null. */
  plays?: Play[];
  /**
   * Highest `sequence` currently available for this event (`0` when it has no plays). Present on
   * every response, including empty pages. If your `after_sequence` cursor is above this value,
   * lower it to this value so polling resumes.
   */
  latest_sequence?: number;
  /** `play_id` of the play at `latest_sequence` (`0` when the event has no plays). */
  latest_play_id?: number;
}

/** The cursor for your next request for changes, and what goes with it. */
export interface DeltaMeta {
  /**
   * Continuation cursor identifying the last delta included; persist it for the next delta
   * request.
   */
  delta_last_id?: string;
  /**
   * Stands for the set of sportsbooks that were available when this response was built. Send it as
   * `affiliate_visibility_token` with every request for changes. When it is out of date, you get
   * `409`: load your data again.
   */
  affiliate_visibility_token?: string;
  /**
   * Sent only by the delta endpoints. `true` when the request left out
   * `affiliate_visibility_token` (HTTP 200, changes included) or sent one that is out of date
   * (HTTP 409, no changes). After a 409, replace retained state from a new snapshot.
   */
  reset_required?: boolean;
  /**
   * `true` when the response reached its limit and more changes are waiting after `delta_last_id`:
   * send the next request right away. `false` when you are caught up. Event lists do not send this
   * field.
   */
  has_more?: boolean;
}

/** Names the kind of change. */
export interface EventDeltaMeta {
  /**
   * What changed: a line (`moneyline`, `spread` or `total`, with live and period variants such as
   * `moneyline_live` or `spread_first_half`), a `score`, or an `event` (a game's start time or
   * teams changed).
   */
  type?: string;
}

/** One change. The members of `data` depend on `meta.type`. */
export interface EventDelta {
  /** Names the kind of change. */
  meta?: EventDeltaMeta;
  /**
   * The current values as structured JSON, not a JSON-encoded string. The members depend on
   * `meta.type`. In a line entry, `0.0001` means that the sportsbook has no open line.
   */
  data?: Record<string, unknown>;
}

/** Event-delta response and its continuation metadata. */
export interface DeltasResponse {
  /** Response metadata, including continuation or snapshot information when available. */
  meta?: DeltaMeta;
  /** Changed records included in this delta page. */
  deltas?: EventDelta[];
}

/**
 * Catalog entry from GET /api/v2/markets. Includes the legacy market fields plus classification,
 * sport membership and an in-play-period flag. live_variant_id is omitted when no variant exists;
 * period_id can be null. Results are ordered by market ID.
 */
export interface MarketDefinition {
  /** Market definition identifier. */
  id?: number;
  /** Market display name. */
  name?: string;
  /** Human-readable explanation of the market. */
  description?: string;
  /** Short display description of the market. */
  short_description?: string;
  /**
   * If true, the selection is carried by the participant and line values may be placeholders or
   * labels. If false, the line value is meaningful and should be displayed when present.
   */
  line_value_is_participant?: boolean;
  /**
   * Not a player-prop marker. It is `true` for most markets, including the moneyline, the spread
   * and the total. Use `class` and `scope` to classify markets.
   */
  proposition?: boolean;
  /**
   * Associated period. 0=Full Game, 1=1st Half, 2=2nd Half, 3-6=Quarters/periods, 7=Live Full
   * Game, 13-18=Live periods. For tennis, 3/4 represent prematch Set 1/Set 2 and 15/16 represent
   * live Set 1/Set 2.
   */
  period_id?: number | null;
  /** ID of the live/in-play variant of this market */
  live_variant_id?: number | null;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string;
  /**
   * Market classification. Defaults to special when no catalog entry exists. The response may
   * contain values outside the current filter vocabulary.
   */
  class?: string;
  /**
   * Market family. Defaults to other when no catalog entry exists. The response may contain values
   * outside the current filter vocabulary.
   */
  family?: string;
  /**
   * What the outcome refers to. Omitted when no scope is recorded; no default. The response may
   * contain values outside the current filter vocabulary.
   */
  scope?: string;
  /** Optional display-group override. Omitted when absent or outside the listed values. */
  display_group?: "main" | "game" | "team" | "player" | (string & {});
  /**
   * When the market settles. Defaults to event when no catalog entry exists. The response may
   * contain values outside the current filter vocabulary.
   */
  settlement?: string;
  /** True for a definition whose period_id is an in-play period. */
  live?: boolean;
  /**
   * Full sport membership, sorted by sport ID. Always an array, empty when no membership is
   * available. A sport_id filter does not trim it.
   */
  sports?: number[];
}

/** A market definition with the number of events that offer it. */
export interface AvailableMarket {
  /** Market definition identifier. */
  id?: number;
  /** Market display name. */
  name?: string;
  /** Human-readable explanation of the market. */
  description?: string;
  /** Short display description of the market. */
  short_description?: string;
  /**
   * If true, the selection is carried by the participant and line values may be placeholders or
   * labels. If false, the line value is meaningful and should be displayed when present.
   */
  line_value_is_participant?: boolean;
  /**
   * Not a player-prop marker. It is `true` for most markets, including the moneyline, the spread
   * and the total. To list player markets, send `participant_type=TYPE_PLAYER`.
   */
  proposition?: boolean;
  /**
   * Associated period. 0=Full Game, 1=1st Half, 2=2nd Half, 3-6=Quarters/periods, 7=Live Full
   * Game, 13-18=Live periods. For tennis, 3/4 represent prematch Set 1/Set 2 and 15/16 represent
   * live Set 1/Set 2.
   */
  period_id?: number | null;
  /** ID of the live/in-play variant of this market */
  live_variant_id?: number | null;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string;
  /**
   * Present only with `include_counts=1`. Number of distinct games in the requested date window
   * with at least one price for this market after the request's filters.
   */
  event_count?: number;
  /**
   * Present only with `include_counts=1`. Number of those games with at least one currently open
   * price after the request's filters.
   */
  open_event_count?: number;
  /**
   * Present only with `include_counts=1`. Number of distinct sportsbooks with at least one price
   * for this market after the request's filters.
   */
  book_count?: number;
}

/** A market definition with the number of sportsbooks that price it for the event. */
export interface EventMarket {
  /** Market definition identifier. */
  id?: number;
  /** Market display name. */
  name?: string;
  /** Human-readable explanation of the market. */
  description?: string;
  /** Short display description of the market. */
  short_description?: string;
  /**
   * If true, the selection is carried by the participant and line values may be placeholders or
   * labels. If false, the line value is meaningful and should be displayed when present.
   */
  line_value_is_participant?: boolean;
  /**
   * Not a player-prop marker. It is `true` for most markets, including the moneyline, the spread
   * and the total. To list player markets, send `participant_type=TYPE_PLAYER`.
   */
  proposition?: boolean;
  /**
   * Associated period. 0=Full Game, 1=1st Half, 2=2nd Half, 3-6=Quarters/periods, 7=Live Full
   * Game, 13-18=Live periods. For tennis, 3/4 represent prematch Set 1/Set 2 and 15/16 represent
   * live Set 1/Set 2.
   */
  period_id?: number | null;
  /** ID of the live/in-play variant of this market */
  live_variant_id?: number | null;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string;
  /**
   * Present only with include_counts=1. Number of distinct currently enabled sportsbooks with a
   * published price matching all event/market/participant/affiliate and closure filters; a book
   * counts once across alternate lines and participants.
   */
  book_count?: number;
}

/** Response metadata, including continuation or snapshot information when available. */
export interface MarketHistoryMeta {
  /** The event's ID. Sent on event history only. */
  event_id?: string;
  /** Number of records reported for this response. */
  count?: number;
  /**
   * On event history, `true` when older rows are left to read. Always `false` on `GET
   * /api/v2/markets/history`, which has no paging.
   */
  has_more?: boolean;
  /**
   * The token for the next page of event history. Sent only when `has_more` is `true`. Send it
   * back unchanged as `cursor`.
   */
  next_cursor?: string;
}

/** One stored update to a sportsbook line price. */
export interface MarketLinePriceHistory {
  /**
   * USD size or max stake stored with this history row. The field is omitted when no reading was
   * recorded. A recorded zero remains a number. See [liquidity and max stake by
   * book](https://docs.therundown.io/reference/data-model#liquidity-and-max-stake-by-book).
   */
  liquidity_usd?: number;
  /** Identifier of this market line price history record. */
  id?: number;
  /** Identifier of the current book price whose stored history is returned. */
  market_line_price_id?: number;
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Sportsbook or exchange identifier returned by the affiliates directory. */
  affiliate_id?: number;
  /** The participant in this market at this sportsbook. Every sportsbook has its own number. */
  market_participant_id?: number;
  /** Market definition identifier returned by the markets directory. */
  market_id?: number;
  /**
   * Line or threshold associated with the price, such as -3.5 or 224.5; empty for markets without
   * a numeric line.
   */
  line?: string;
  /**
   * Quoted odds in the response odds format. Rows from before February 2026 can have `0.0001` for
   * a withdrawn line.
   */
  price?: string;
  /** Price before this change. Omitted on `open` rows, which have none. */
  previous_price?: string;
  /** Closing timestamp for this history row; omitted if no recorded closure. */
  closed_at?: string;
  /**
   * Type of change: `price` (odds moved on this line), `open` (line first offered), `close` (line
   * taken down), `reopen` (line offered again), `main_line` (only the main-line flag changed; see
   * `is_main_line`), `liquidity` (only the `liquidity_usd` reading changed; `price` equals
   * `previous_price`), or `current` (no history rows exist yet for the requested line, so the row
   * reflects the current price). When odds and the main-line flag change together the row is a
   * `price` row, so read `is_main_line` on every row rather than relying on `change_type` alone.
   */
  change_type?: string;
  /**
   * Whether this line was the sportsbook's main line when the row was written. Always present. To
   * reconstruct main-line moves, keep rows with `is_main_line` = true (or pass `main_line=true`),
   * sort by `id`, and each change of `line` for a participant is a main-line move at that
   * timestamp.
   */
  is_main_line?: boolean;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string;
}

/** Stored market-price history for the requested event or price identifiers. */
export interface MarketHistoryResponse {
  /** Response metadata, including continuation or snapshot information when available. */
  meta?: MarketHistoryMeta;
  /** Stored price updates matching the requested scope and time window. */
  history?: MarketLinePriceHistory[];
}

/** Response metadata, including continuation or snapshot information when available. */
export interface OpeningPricesMeta {
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /** Number of records reported for this response. */
  count?: number;
}

/** The first price one sportsbook recorded for a line. */
export interface OpeningPricesPrice {
  /**
   * Quoted odds in the response odds format. Rows from before February 2026 can have `0.0001` for
   * a withdrawn line.
   */
  price?: string;
  /** Time at which this opening price was recorded, in UTC. */
  timestamp?: string;
}

/** One value of the `lines` map in `OpeningPricesMarket`. */
export interface OpeningPricesLine {
  /** Identifier of the team, player or other participant, interpreted with participant_type. */
  participant_id?: number;
  /** Participant category used to interpret participant_id, such as team or player. */
  participant_type?: "TYPE_TEAM" | "TYPE_PLAYER" | "TYPE_RESULT" | (string & {});
  /** Display name of the priced participant. */
  participant_name?: string;
  /** Keyed by affiliate ID */
  prices?: Record<string, OpeningPricesPrice>;
}

/** One value of the `markets` map in `OpeningPricesResponse`. */
export interface OpeningPricesMarket {
  /** Market definition identifier returned by the markets directory. */
  market_id?: number;
  /** Display name of the market. */
  market_name?: string;
  /**
   * The opening prices of each side and line. The key has two parts, such as `26999903:+1.5` or
   * `45046225:Over 14.5`. The second part is the line, and only the key has it. On a moneyline, it
   * is the name. The first part is the market participant ID, not the `participant_id`: that one
   * is in the entry.
   */
  lines?: Record<string, OpeningPricesLine>;
}

/** Opening-price observations for the requested event markets. */
export interface OpeningPricesResponse {
  /** Response metadata, including continuation or snapshot information when available. */
  meta?: OpeningPricesMeta;
  /** Keyed by market ID */
  markets?: Record<string, OpeningPricesMarket>;
}

/** Response metadata, including continuation or snapshot information when available. */
export interface ChartMeta {
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /** Market definition identifier returned by the markets directory. */
  market_id?: number;
  /** Display name of the market. */
  market_name?: string;
}

/** One point of a price history series. The short keys keep long series small. */
export interface ChartSeriesPoint {
  /** Timestamp. Points are ordered oldest first. */
  t?: string;
  /** Price */
  p?: string;
  /** Closing timestamp for this history point; omitted if no recorded closure. */
  c?: string;
  /**
   * Line value the point belongs to (for example "-3.5" or "224.5"; empty for moneylines). Select
   * a participant with `participant_id`, then group on `l` or pass `main_line=true` to follow that
   * participant's main line.
   */
  l?: string;
  /**
   * Whether this line was the main line when the point was written. Always present. With
   * `participant_id` and `main_line=true`, each change of `l` across the series is a main-line
   * move for that participant.
   */
  m?: boolean;
}

/** Timestamped prices for one sportsbook chart series. */
export interface ChartSeries {
  /** Display name of the sportsbook or exchange. */
  affiliate_name?: string;
  /** Chart points for this sportsbook, ordered oldest first. */
  data?: ChartSeriesPoint[];
}

/** Line-movement chart series and its event/market metadata. */
export interface ChartResponse {
  /** Response metadata, including continuation or snapshot information when available. */
  meta?: ChartMeta;
  /** Keyed by affiliate ID */
  series?: Record<string, ChartSeries>;
}

/** Association between an event market and a team or player participant. */
export interface MarketParticipant {
  /** Identifier of this event-market participant association. */
  id?: number;
  /** Identifier of the event-market association containing this participant. */
  market_event_id?: number;
  /** Identifier of the team, player or other participant, interpreted with participant_type. */
  participant_id?: number;
  /** Participant category used to interpret participant_id, such as team or player. */
  participant_type?: "TYPE_TEAM" | "TYPE_PLAYER" | "TYPE_RESULT" | (string & {});
  /** Display name of the priced participant. */
  participant_name?: string;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string;
}

/** Market-participant directory response. */
export interface MarketParticipantsResponse {
  /** Participants represented in this market. */
  participants?: MarketParticipant[];
}

/** Response metadata, including continuation or snapshot information when available. */
export interface MarketDeltaMeta {
  /**
   * Continuation cursor identifying the last delta included; persist it for the next delta
   * request.
   */
  delta_last_id?: number | string;
  /** Number of records reported for this response. */
  count?: number;
  /**
   * `true` when there is more to read after `delta_last_id`: send the next request right away. Go
   * by this, not by the number of changes. One request looks through at most 1,000,000 IDs of the
   * feed, so with narrow filters a response can be empty and still say `true`.
   */
  has_more?: boolean;
  /**
   * Stands for the set of sportsbooks that were available when this response was built. Send it as
   * `affiliate_visibility_token` with every request for changes. When it is out of date, you get
   * `409`: load your data again.
   */
  affiliate_visibility_token?: string;
  /**
   * Sent only by the delta endpoints. `true` when the request left out
   * `affiliate_visibility_token` (HTTP 200, changes included) or sent one that is out of date
   * (HTTP 409, no changes). After a 409, replace retained state from a new snapshot.
   */
  reset_required?: boolean;
}

/** A single market line price change entry from the delta feed */
export interface MarketDeltaEntry {
  /** Identifier of this market delta entry record. */
  id?: number;
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Sportsbook or exchange identifier returned by the affiliates directory. */
  affiliate_id?: number;
  /** Market definition identifier returned by the markets directory. */
  market_id?: number;
  /** Display name of the market. */
  market_name?: string;
  /** The participant's ID: the ID of a team, a player, or a result */
  participant_id?: number;
  /** Participant category used to interpret participant_id, such as team or player. */
  participant_type?: "TYPE_TEAM" | "TYPE_PLAYER" | "TYPE_RESULT" | (string & {});
  /** Display name of the priced participant. */
  participant_name?: string;
  /** Line value (e.g., "-4.5" for spread, "224.5" for total, "" for moneyline) */
  line?: string;
  /** American odds price as a string (e.g., "-110", "150") */
  price?: string;
  /** Price before this change. Omitted on `open` rows, which have none. */
  previous_price?: string;
  /**
   * Type of change: `price`, `open`, `close`, `reopen`, `main_line` (main-line flag changed at the
   * same odds), or `liquidity` (size changed at the same odds; `price` equals `previous_price`).
   * This delta response omits the size amount.
   */
  change_type?: string;
  /**
   * Whether this price is on the primary/main line. Always present, so clients can switch main
   * lines from the delta feed alone.
   */
  is_main_line?: boolean;
  /** Closing timestamp for this delta entry; omitted if no recorded closure. */
  closed_at?: string;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string;
}

/** Page of changed market prices and its continuation metadata. */
export interface MarketDeltaResponse {
  /** Response metadata, including continuation or snapshot information when available. */
  meta?: MarketDeltaMeta;
  /** Changed records included in this delta page. */
  deltas?: MarketDeltaEntry[];
}

/** Response source, freshness, result count and diagnostic metadata. */
export interface OddsDiscoveryMeta {
  /** Source used to serve the response. */
  source?: string;
  /**
   * Latest included price-update time; the current UTC response time when no price rows
   * contribute. This is not a guaranteed observation or delivery timestamp.
   */
  as_of?: string;
  /** Number of rows returned. */
  count?: number;
  /** Sport scope for sport/date discovery endpoints. */
  sport_id?: number;
  /** Event date scope. */
  date?: string;
  /** UTC lower bound used for the event date scope. An ISO 8601 timestamp. */
  date_from?: string;
  /** UTC upper bound used for the event date scope. An ISO 8601 timestamp. */
  date_to?: string;
  /** How many minutes back we looked for moves (steamers only). */
  window_minutes?: number;
  /**
   * `true` when the newest price change in the answer is more than 15 minutes old. Left out
   * otherwise. A sportsbook that rarely changes its prices can still be right.
   */
  stale?: boolean;
  /** Notes on the answer, for example that its prices are old. Left out when there are none. */
  warnings?: string[];
}

/** One eligible sportsbook or exchange price with selection identity and timestamps. */
export interface OddsPrice {
  /**
   * Identifier of this price record. Keep it unchanged when linking to the corresponding history
   * resource.
   */
  id?: number;
  /** TheRundown event identifier. */
  event_id?: string;
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /** TheRundown sportsbook or exchange affiliate identifier. */
  affiliate_id?: number;
  /** Display name of the sportsbook or exchange. */
  affiliate_name?: string;
  /** TheRundown market-definition identifier. */
  market_id?: number;
  /** The participant in this market at this sportsbook. Every sportsbook has its own number. */
  market_participant_id?: number;
  /** Identifier of the team, player or other selection participant. */
  participant_id?: number;
  /**
   * Numeric participant type, when supplied: `1` team, `2` player, `3` result (such as Over or
   * Under).
   */
  participant_type?: number;
  /** Market period identifier; 0 is full game. */
  period_id?: number;
  /**
   * The selection. On a spread or a total, the number: `+3.5` or `224.5`. On a player prop or a
   * team total, the number with its side: `Over 25.5`. On a moneyline, the team's name.
   */
  line?: string;
  /**
   * Current quoted odds, American by default; odds_format can return decimal, fractional or
   * probability representations.
   */
  price?: string;
  /** Previous recorded price, when available; represented in the requested odds format. */
  previous_price?: string;
  /** Raw implied win probability calculated from the price, as a fraction from 0 to 1. */
  implied_probability?: number;
  /**
   * How far the last change moved the implied probability, in basis points (100 is 1 percentage
   * point). Never below zero. Left out when it is `0`.
   */
  move_bps?: number;
  /** Whether this is the source book's current main line for the selection. */
  is_main_line?: boolean;
  /** UTC timestamp of the source price update. */
  updated_at?: string;
  /** Timestamp when closed. Omitted while open. */
  closed_at?: string;
  /** UTC time the price document was indexed for odds discovery, when supplied. */
  indexed_at?: string;
  /**
   * USD size or maximum stake that the source sends with this price. What it measures depends on
   * the source, as listed in [Liquidity and max
   * stake](https://docs.therundown.io/api-reference/v2/websocket#liquidity-and-max-stake). Left
   * out when the source sends none.
   */
  liquidity_usd?: number;
}

/** BestLine response. */
export interface BestPriceResponse {
  /** Response source, freshness, result count and diagnostic metadata. */
  meta?: OddsDiscoveryMeta;
  /** Highest-ranked matching open price; omitted when no eligible price is available. */
  best?: OddsPrice;
  /**
   * Matching open prices, best first, up to `limit`. Every side of the market counts, so the
   * default of 25 can leave out sportsbooks.
   */
  all?: OddsPrice[];
}

/** A selection group and its best current price, with optional ranked matches. */
export interface BestPricesRow {
  /** TheRundown event identifier. */
  event_id?: string;
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /** TheRundown market-definition identifier. */
  market_id?: number;
  /** The participant in this market at this sportsbook. Every sportsbook has its own number. */
  market_participant_id?: number;
  /** Identifier of the team, player or other selection participant. */
  participant_id?: number;
  /**
   * Numeric participant type, when supplied: `1` team, `2` player, `3` result (such as Over or
   * Under).
   */
  participant_type?: number;
  /** Market period identifier; 0 is full game. */
  period_id?: number;
  /**
   * The line of the best price. On a spread or a total, the number: `+3.5` or `224.5`. On a player
   * prop or a team total, the number with its side: `Over 25.5`. On a moneyline, the team's name.
   */
  line?: string;
  /** Highest-ranked matching open price; omitted when no eligible price is available. */
  best?: OddsPrice;
  /** Ranked prices for this selection, returned only when include_all=true. */
  all?: OddsPrice[];
  /** Number of distinct sportsbooks with matching prices. */
  book_count?: number;
  /** Number of matching price rows considered for this selection. */
  price_count?: number;
}

/** BulkBestLine response. */
export interface BestPricesResponse {
  /** Response source, freshness, result count and diagnostic metadata. */
  meta?: OddsDiscoveryMeta;
  /** One best-price row per matching event/market/period/participant group. */
  best_lines?: BestPricesRow[];
}

/** A selection's fair probability and equivalent prices. */
export interface ConsensusSide {
  /** Identifier of the team, player or other selection participant. */
  participant_id?: number;
  /**
   * Numeric participant type, when supplied: `1` team, `2` player, `3` result (such as Over or
   * Under).
   */
  participant_type?: number;
  /** The participant in this market at this sportsbook. Every sportsbook has its own number. */
  market_participant_id?: number;
  /**
   * The selection. On a spread or a total, the number: `+3.5` or `224.5`. On a player prop or a
   * team total, the number with its side: `Over 25.5`. On a moneyline, the team's name.
   */
  line?: string;
  /** De-vigged consensus probability for this selection, as a fraction from 0 to 1. */
  fair_probability?: number;
  /** Reciprocal of fair_probability, expressed as decimal odds. */
  fair_decimal?: number;
  /**
   * Fair odds, American by default and converted by odds_format; omitted at fair probabilities of
   * 0.98 or higher and for non-ok status.
   */
  fair_price?: number | string;
}

/** A sportsbook's accepted two-way quote after removing its margin. */
export interface ConsensusContribution {
  /** TheRundown sportsbook or exchange affiliate identifier. */
  affiliate_id?: number;
  /** Display name of the sportsbook or exchange. */
  affiliate_name?: string;
  /**
   * The group in which this sportsbook counts. Sportsbooks that share a price feed are in one
   * group, such as `bovada_bodog`, and only one of them counts. A sportsbook with its own feed is
   * a group by itself, such as `affiliate_19`.
   */
  cluster?: string;
  /**
   * The price for the first entry of `sides`, always in American odds, whatever you send as
   * `odds_format`.
   */
  side_a_price?: string;
  /**
   * The price for the second entry of `sides`, always in American odds, whatever you send as
   * `odds_format`.
   */
  side_b_price?: string;
  /**
   * This sportsbook's probability for the first entry of `sides`, without its margin, from 0 to 1.
   */
  side_a_fair_probability?: number;
  /**
   * This sportsbook's probability for the second entry of `sides`, without its margin, from 0 to
   * 1.
   */
  side_b_fair_probability?: number;
  /**
   * This sportsbook's margin in basis points: 1 minus 1 divided by the sum of both implied
   * probabilities. With `-110` on both sides, it is `455`, or 4.55%.
   */
  hold_bps?: number;
  /**
   * `side_a_fair_probability` minus the `fair_probability` of the first entry of `sides`, in basis
   * points (100 is 1 percentage point). Below zero when this sportsbook thinks the first side less
   * likely than the consensus does.
   */
  deviation_bps?: number;
  /** UTC timestamp of the source price update. */
  updated_at?: string;
}

/** A book that did not qualify for the sportsbook consensus core. */
export interface ConsensusExcludedBook {
  /** TheRundown sportsbook or exchange affiliate identifier. */
  affiliate_id?: number;
  /** Display name of the sportsbook or exchange. */
  affiliate_name?: string;
  /**
   * Why it doesn't count: `exchange` (exchanges never do), `sister_book` (another sportsbook with
   * the same price feed counts), `incomplete_pair` (one side has no price), `invalid_price`,
   * `invalid_overround` (the prices have no margin), `excessive_hold` (the margin is too high),
   * `devig_failed` (the margin can't be taken out), or `outlier` (too far from the others).
   */
  reason?: string;
  /**
   * The numbers or the group behind the reason, as text. Sent with `sister_book`,
   * `excessive_hold`, and `outlier`.
   */
  detail?: string;
  /**
   * Sent with `outlier` only: this sportsbook's fair probability for the first entry of `sides`
   * minus the median of the sportsbooks, in basis points (100 is 1 percentage point). Below zero
   * when it is lower.
   */
  deviation_bps?: number;
}

/** Exchange quotes and their distance from the sportsbook fair probability. */
export interface ConsensusExchange {
  /** TheRundown sportsbook or exchange affiliate identifier. */
  affiliate_id?: number;
  /** Display name of the sportsbook or exchange. */
  affiliate_name?: string;
  /**
   * The price for the first entry of `sides`, always in American odds, whatever you send as
   * `odds_format`.
   */
  side_a_price?: string;
  /**
   * The price for the second entry of `sides`, always in American odds, whatever you send as
   * `odds_format`.
   */
  side_b_price?: string;
  /** The win probability that `side_a_price` implies, from 0 to 1. */
  side_a_implied_probability?: number;
  /** The win probability that `side_b_price` implies, from 0 to 1. */
  side_b_implied_probability?: number;
  /**
   * USD size that the exchange reports for `side_a_price`. What it measures depends on the
   * exchange, as listed in [Liquidity and max
   * stake](https://docs.therundown.io/api-reference/v2/websocket#liquidity-and-max-stake). Left
   * out when there is no reading.
   */
  side_a_liquidity_usd?: number;
  /**
   * USD size that the exchange reports for `side_b_price`. What it measures depends on the
   * exchange, as listed in [Liquidity and max
   * stake](https://docs.therundown.io/api-reference/v2/websocket#liquidity-and-max-stake). Left
   * out when there is no reading.
   */
  side_b_liquidity_usd?: number;
  /**
   * The `fair_probability` of the first entry of `sides` minus `side_a_implied_probability`, in
   * basis points (100 is 1 percentage point). Above zero, the exchange pays more than the fair
   * price. Below zero, it pays less. Left out when there is no fair price.
   */
  side_a_dislocation_bps?: number;
  /**
   * The `fair_probability` of the second entry of `sides` minus `side_b_implied_probability`, in
   * basis points (100 is 1 percentage point). Above zero, the exchange pays more than the fair
   * price. Below zero, it pays less. Left out when there is no fair price.
   */
  side_b_dislocation_bps?: number;
  /** UTC timestamp of the source price update. */
  updated_at?: string;
}

/** Consensus values and diagnostics for one prematch two-way event market. */
export interface ConsensusMarket {
  /** TheRundown event identifier. */
  event_id?: string;
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /** TheRundown market-definition identifier. */
  market_id?: number;
  /** Market period identifier; 0 is full game. */
  period_id?: number;
  /**
   * The number of the first entry in `sides`, without a plus sign: `4.5` means that the first side
   * has `+4.5`. Missing on a moneyline.
   */
  line?: string;
  /** Method used to remove sportsbook margin: power, multiplicative, shin or curve. */
  devig_method?: string;
  /** How many sportsbooks count. Of those that share a price feed, only one does. */
  book_count?: number;
  /** The same number as `book_count`, because only one sportsbook of each price feed counts. */
  independent_book_count?: number;
  /** How many sportsbooks and exchanges have a price for this bet, whether they count or not. */
  total_books_evaluated?: number;
  /** The median margin (`hold_bps`) of the sportsbooks that count, in basis points. */
  median_hold_bps?: number;
  /**
   * The distance between the highest and the lowest fair probability of the sportsbooks that
   * count, in basis points.
   */
  spread_bps?: number;
  /**
   * The standard deviation of the fair probabilities of the sportsbooks that count, in basis
   * points.
   */
  std_dev_bps?: number;
  /** UTC timestamp of the source price update. */
  updated_at?: string;
  /**
   * `ok`: there is a fair price. `insufficient_books`: not enough sportsbooks count.
   * `past_prematch_cutoff`: the scheduled start was more than 10 minutes ago. `non_two_way`: the
   * market doesn't have exactly two sides.
   */
  status?: "ok" | "insufficient_books" | "past_prematch_cutoff" | "non_two_way" | (string & {});
  /**
   * The two sides of the bet. Fields that begin with `side_a` belong to the first entry, those
   * with `side_b` to the second. The order doesn't tell you who plays at home. The fair values are
   * there only when `status` is `ok`.
   */
  sides?: ConsensusSide[];
  /**
   * The sportsbooks that count. For one game, they are left out with `include_books=false`. For a
   * whole day, they are sent only with `include_books=true`.
   */
  contributing_books?: ConsensusContribution[];
  /**
   * The sportsbooks and exchanges that don't count, and why. Sent when `contributing_books` is.
   */
  excluded_books?: ConsensusExcludedBook[];
  /**
   * The prices of exchanges next to the fair price. They have no influence on it. Left out with
   * `include_exchanges=false`.
   */
  exchanges?: ConsensusExchange[];
}

/** Consensus response. */
export interface ConsensusResponse {
  /** Response source, freshness, result count and diagnostic metadata. */
  meta?: OddsDiscoveryMeta;
  /** Primary consensus row for the event. Left out when no market matches. */
  consensus?: ConsensusMarket;
  /**
   * Matching consensus market rows; an event response may have more than one line. Left out when
   * no market matches.
   */
  markets?: ConsensusMarket[];
}

/** BulkConsensus response. */
export interface BulkConsensusResponse {
  /** Response source, freshness, result count and diagnostic metadata. */
  meta?: OddsDiscoveryMeta;
  /** One consensus row per matching market. `null` or an empty array when no market matches. */
  consensus?: ConsensusMarket[] | null;
}

/** Ranked positive-edge price dislocation compared against fair-value sportsbook consensus. */
export interface DislocationRow {
  /** TheRundown event identifier. */
  event_id?: string;
  /** TheRundown sport or league identifier. */
  sport_id?: number;
  /** Prematch two-way market identifier. */
  market_id?: number;
  /** Market period identifier; 0 is full game. */
  period_id?: number;
  /**
   * The selection. On a spread or a total, the number: `+3.5` or `224.5`. On a player prop or a
   * team total, the number with its side: `Over 25.5`. On a moneyline, the team's name.
   */
  line?: string;
  /**
   * Which side of the bet the price is for: `over` or `under`, `yes` or `no`, or a letter (`a`,
   * `b`, and `c` in a three-way market). On game totals such as market `3`, `a` is Over and `b` is
   * Under. On moneylines and spreads, the letter doesn't tell you the team. Read `participant_id`
   * for that.
   */
  side?: string;
  /** Participant identifier for the dislocated side. */
  participant_id?: number;
  /**
   * Numeric participant type, when present: `1` team, `2` player, `3` result (such as Over or
   * Under).
   */
  participant_type?: number;
  /** The participant in this market at this sportsbook. Every sportsbook has its own number. */
  market_participant_id?: number;
  /** Venue affiliate identifier. */
  affiliate_id?: number;
  /** Display name of the exchange or sportsbook quoting the price. */
  affiliate_name?: string;
  /** Venue classification (exchange or sportsbook). */
  venue_type?: "exchange" | "sportsbook" | (string & {});
  /**
   * The price at this sportsbook or exchange, always in American odds, whatever you send as
   * `odds_format`. `posted_decimal` and `posted_implied_probability` give the same price in the
   * other two forms.
   */
  posted_price?: string;
  /** Decimal payout multiplier of the quoted price. */
  posted_decimal?: number;
  /** Implied win probability of the quoted price (1 / posted_decimal). */
  posted_implied_probability?: number;
  /** De-vigged fair win probability from the sportsbook consensus core. */
  fair_probability?: number;
  /** Fair decimal odds (1 / fair_probability). */
  fair_decimal?: number;
  /**
   * The fair price that belongs to `fair_probability`, in American odds or in the format you send
   * as `odds_format`.
   */
  fair_price?: number;
  /** Positive probability edge in basis points. */
  dislocation_bps?: number;
  /** Expected value percentage relative to fair_probability. */
  ev_pct?: number;
  /** Full Kelly staking fraction for the dislocation. */
  kelly_fraction?: number;
  /**
   * USD size the exchange reports for this price. What it measures depends on the venue, as listed
   * in [Liquidity and max
   * stake](https://docs.therundown.io/api-reference/v2/websocket#liquidity-and-max-stake). For
   * Kalshi, Polymarket and Novig it is resting depth across the order book, not the stake
   * available at the posted price. It is the newest stored size when the row is sent, and the
   * field is left out when that size is missing or zero. Kalshi and Novig store a size change at
   * unchanged odds without sending an update, so a WebSocket row keeps its size until the row's
   * next update.
   */
  liquidity_usd?: number;
  /**
   * Equal to `liquidity_usd` when it is present. For Kalshi, Polymarket and Novig that is
   * book-wide depth, so it can be more than you can stake at the posted price.
   */
  executable_stake_usd?: number;
  /**
   * Expected profit in USD, `executable_stake_usd` × `ev_pct` / 100, rounded to cents. The same
   * venue note as `executable_stake_usd` applies. `sort=profit` ranks by it.
   */
  estimated_executable_profit_usd?: number;
  /**
   * Always `top_of_book` when `liquidity_usd` is present, whatever the venue measures. Read
   * `liquidity_usd` for what the size covers.
   */
  liquidity_depth_level?: string;
  /** Number of independent sportsbook clusters in the fair consensus. */
  independent_books_used?: number;
  /** Margin-removal method used (power, multiplicative, shin, or curve). */
  devig_method?: string;
  /** UTC timestamp of the venue quote. */
  updated_at?: string;
}

/** Cross-venue dislocations response. */
export interface DislocationsResponse {
  /** Response source, freshness, result count and diagnostic metadata. */
  meta?: OddsDiscoveryMeta;
  /** Ranked positive-edge dislocation rows. */
  dislocations?: DislocationRow[];
}

/** A plan to upgrade to, with its price and what it includes. */
export interface OddsSampleUpgradeOption {
  /** Plan key (starter_weekly, starter, ultra_weekly). */
  plan?: string;
  /** Display price and cadence. */
  price?: string;
  /** Included data-point allowance for the plan cadence. */
  allowance?: string;
  /** Summary of capabilities included on the plan. */
  highlights?: string;
  /** Relative pricing page URL. */
  url?: string;
}

/** Fixed single-event V2 odds showcase response (0 data points). */
export interface OddsSampleResponse {
  /** Always true; identifies a fixed showcase fixture rather than live odds. */
  sample?: boolean;
  /** Explanation of the fixed showcase fixture and its evaluation scope. */
  description?: string;
  upgrade_options?: OddsSampleUpgradeOption[];
  /** Sample event metadata and teams. */
  event?: Record<string, unknown>;
  /**
   * Sample Moneyline and Player Points market trees with sharp sportsbooks and prediction
   * exchanges.
   */
  markets?: Record<string, unknown>[];
  /** Sample opening line snapshot (Starter+). */
  openers?: Record<string, unknown>;
  /** Sample closing line snapshot (Starter+). */
  closing?: Record<string, unknown>;
  /** Sample fair-value sportsbook consensus with exchange cross-checks (Ultra+). */
  consensus?: Record<string, unknown>;
  /** Sample ranked positive-edge cross-venue dislocation rows (Ultra+). */
  dislocations?: DislocationRow[];
}

/** Steamer response. */
export interface SteamerResponse {
  /** Response source, freshness, result count and diagnostic metadata. */
  meta?: OddsDiscoveryMeta;
  /** Open prices ranked by absolute implied-probability movement over the requested window. */
  steamers?: OddsPrice[];
}

/** A price that sits away from the consensus for its line, with what it was compared against. */
export interface OutlierPrice {
  /**
   * Identifier of this price record. Keep it unchanged when linking to the corresponding history
   * resource.
   */
  id?: number;
  /** TheRundown event identifier. */
  event_id?: string;
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /** TheRundown sportsbook or exchange affiliate identifier. */
  affiliate_id?: number;
  /** Display name of the sportsbook or exchange. */
  affiliate_name?: string;
  /** TheRundown market-definition identifier. */
  market_id?: number;
  /** The participant in this market at this sportsbook. Every sportsbook has its own number. */
  market_participant_id?: number;
  /** Identifier of the team, player or other selection participant. */
  participant_id?: number;
  /**
   * Numeric participant type, when supplied: `1` team, `2` player, `3` result (such as Over or
   * Under).
   */
  participant_type?: number;
  /** Market period identifier; 0 is full game. */
  period_id?: number;
  /**
   * The selection. On a spread or a total, the number: `+3.5` or `224.5`. On a player prop or a
   * team total, the number with its side: `Over 25.5`. On a moneyline, the team's name.
   */
  line?: string;
  /**
   * Current quoted odds, American by default; odds_format can return decimal, fractional or
   * probability representations.
   */
  price?: string;
  /** Previous recorded price, when available; represented in the requested odds format. */
  previous_price?: string;
  /** Raw implied win probability calculated from the price, as a fraction from 0 to 1. */
  implied_probability?: number;
  /**
   * How far the last change moved the implied probability, in basis points (100 is 1 percentage
   * point). Never below zero. Left out when it is `0`.
   */
  move_bps?: number;
  /** Whether this is the source book's current main line for the selection. */
  is_main_line?: boolean;
  /** UTC timestamp of the source price update. */
  updated_at?: string;
  /** Timestamp when closed. Omitted while open. */
  closed_at?: string;
  /** UTC time the price document was indexed for odds discovery, when supplied. */
  indexed_at?: string;
  /**
   * USD size or maximum stake that the source sends with this price. What it measures depends on
   * the source, as listed in [Liquidity and max
   * stake](https://docs.therundown.io/api-reference/v2/websocket#liquidity-and-max-stake). Left
   * out when the source sends none.
   */
  liquidity_usd?: number;
  /**
   * Mean raw implied probability of matching prices at other eligible books; this outlier peer
   * measure is not the de-vigged consensus endpoint.
   */
  consensus_probability?: number;
  /**
   * How far this price is from the others: the difference between `implied_probability` and
   * `consensus_probability`, in basis points (100 is 1 percentage point). Never below zero.
   */
  deviation_bps?: number;
  /** Number of matching peer prices used in the outlier calculation. */
  peer_count?: number;
}

/** Outlier response. */
export interface OutlierResponse {
  /** Response source, freshness, result count and diagnostic metadata. */
  meta?: OddsDiscoveryMeta;
  /**
   * Target-book prices ranked by their distance from the matching peer-book mean implied
   * probability.
   */
  outliers?: OutlierPrice[];
}

/** A sportsbook with a complete set of eligible legs and its combined mathematical price. */
export interface ParlayBookPick {
  /** TheRundown sportsbook or exchange affiliate identifier. */
  affiliate_id?: number;
  /** Display name of the sportsbook or exchange. */
  affiliate_name?: string;
  /** Product of the selected legs' decimal odds, rounded to four decimal places. */
  decimal_odds?: number;
  /** Combined same-book price expressed as American odds. */
  american_odds?: number;
  /**
   * Always true: this is the mathematical same-book combined price, not confirmation of sportsbook
   * betslip or same-game-parlay eligibility.
   */
  best_same_book_combined_only?: boolean;
  /** The selections used for this same-book combined price. */
  legs?: OddsPrice[];
}

/** ParlayBook response. */
export interface ParlayBookResponse {
  /** Response source, freshness, result count and diagnostic metadata. */
  meta?: OddsDiscoveryMeta;
  /**
   * Sportsbooks that currently have every requested leg open, sorted by combined decimal odds
   * descending.
   */
  books?: ParlayBookPick[];
}

/** One requested event/market selection in a same-book price calculation. */
export interface ParlayLegRequest {
  /** Required nonempty event ID for this leg. */
  event_id: string;
  /** Required market-definition ID for this leg; zero is rejected. */
  market_id: number;
  /** Optional market period identifier; defaults to 0 (full game) when omitted. */
  period_id?: number;
  /**
   * The team, the player, or the `Over` or `Under` participant of a total. Send it with every leg.
   * Without it, the API picks the participant that ranks best, usually the underdog on a
   * moneyline.
   */
  participant_id?: number;
  /**
   * Numeric participant type, when supplied: `1` team, `2` player, `3` result (such as Over or
   * Under).
   */
  participant_type?: number;
  /**
   * The participant in this market at one sportsbook. Every sportsbook has its own number, so use
   * `participant_id` to compare sportsbooks.
   */
  market_participant_id?: number;
  /**
   * Ranking hint for total-style markets (over ranks the lowest line first, under ranks the
   * highest line first). It does not choose between Over and Under; pass participant_id or line to
   * select the side.
   */
  side?: "over" | "under" | (string & {});
  /**
   * The line of the selection, exactly as the event list has it. On a player prop or a team total,
   * with its side: `Over 25.5`.
   */
  line?: string;
  /** Whether alternate/extended lines may be considered when an exact line is not supplied. */
  include_alternates?: boolean;
}

/** ParlayBook request. */
export interface ParlayBookRequest {
  /**
   * Between 2 and 25 requested selections; every returned book must have an eligible price for
   * every leg.
   */
  legs: ParlayLegRequest[];
  /**
   * Optional list of sportsbook affiliate IDs to consider; the subscription may further restrict
   * the returned set.
   */
  affiliate_ids?: number[];
  /** Maximum books returned. Missing, below 1 or above 100 uses 25. */
  limit?: number;
}

/** Futures-response continuation metadata. */
export interface FuturesMeta {
  /**
   * Continuation cursor identifying the last delta included; persist it for the next delta
   * request.
   */
  delta_last_id?: number | string;
  /**
   * The token for the next page. Missing on the last page. Send it back unchanged as `cursor`.
   */
  next_cursor?: string;
  /** Number of events on this page (the length of `events`). Always present. */
  count?: number;
  /**
   * `true` while more pages exist (the same signal as `next_cursor`, as a boolean). `false` on the
   * last page. Always present.
   */
  has_more?: boolean;
  /**
   * Number of events that match your filters, on all pages together. It counts events, not
   * markets, and is the same on every page.
   */
  total?: number;
  /**
   * Stands for the set of sportsbooks that were available when this response was built. Send it as
   * `affiliate_visibility_token` with every request for changes. When it is out of date, you get
   * `409`: load your data again.
   */
  affiliate_visibility_token?: string;
}

/** Per-market settlement state for a competition event. */
export interface FuturesSettlement {
  /**
   * Settlement state. A market with no `settlement` entry at all has not entered grading; entries
   * appear with a pre-grading status (e.g. `pending`) as the competition nears resolution, and
   * become `settled` once graded. `settled` is the only terminal value: treat anything else as
   * grading in progress; the vocabulary may grow.
   */
  status?: string;
  /**
   * Name of the winning participant, once the market is settled. Only markets with one winner have
   * it: markets such as Top 10 or Make The Cut are graded per participant.
   */
  winning_line?: string;
  /**
   * Participant ID of the winner, matching `markets[].participants[].id`. Present once settled,
   * for winner-shaped markets only.
   */
  winning_participant_id?: number;
  /** When the market graded. Present once settled. An ISO 8601 timestamp. */
  settled_at?: string;
}

/** Trimmed schedule block for a competition event. */
export interface FuturesSchedule {
  /** Human-readable competition name: the display identity of the event. */
  event_name?: string;
  /** Year identifying the season, which can span two calendar years. */
  season_year?: number;
  /** League or tour label, when applicable (e.g. `PGA Tour`). Omitted otherwise. */
  league_name?: string;
}

/**
 * One competition event. Competitions are intervals: `event_date` is the start and `settle_by` the
 * settlement horizon. Futures events have no `teams` array and no score block.
 */
export interface FuturesEvent {
  /**
   * The competition's ID. It stays the same until the competition is over, in lists and in
   * updates.
   */
  event_id?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** When the competition starts (interval start). An ISO 8601 timestamp. */
  event_date?: string;
  /**
   * Settlement horizon: when the competition must have graded (interval end). An ISO 8601
   * timestamp.
   */
  settle_by?: string;
  /**
   * Event status. The champion boards of most leagues, golf tournaments and some regular-season
   * team boards move to `STATUS_IN_PROGRESS` when the competition starts. Division, conference and
   * award boards stay `STATUS_SCHEDULED` until they are settled. Do not use this field to find
   * open boards: a price without `closed_at` is open.
   */
  event_status?: string;
  /**
   * Per-market settlement state, keyed by market ID. Empty (`{}`) until grading begins: a market
   * with no entry has not entered grading.
   */
  settlement?: Record<string, FuturesSettlement>;
  /** Season, competition and scheduled-event metadata. */
  schedule?: FuturesSchedule;
  /** Future-class markets in the standard V2 market/participant/line/price shape. */
  markets?: MarketResponse[];
}

/** Futures-event listing response. */
export interface FuturesEventsResponse {
  /** Response metadata, including continuation or snapshot information when available. */
  meta?: FuturesMeta;
  /** Event records matching the requested scope. */
  events?: FuturesEvent[];
}

/** Where the competition is in its lifecycle right now. */
export interface FuturesProgressPhase {
  /**
   * Same status vocabulary as `event_status` elsewhere (e.g. `STATUS_IN_PROGRESS`,
   * `STATUS_FINAL`).
   */
  status?: string;
  /** Human-readable phase label, synthesized for display (never raw upstream text). */
  label?: string;
  /**
   * The unit `current`/`total` are counted in: `round` for golf, `race` for Formula 1, an empty
   * string for league standings.
   */
  unit?: string;
  /**
   * Current position within `unit`. `null` when there is no meaningful "current", for example in
   * league standings.
   */
  current?: number | null;
  /** Total `unit` count for the competition, when known; `null` otherwise. */
  total?: number | null;
}

/**
 * The competition's live non-odds state (a leaderboard or a standings table), refreshed on its own
 * cycle, independent of the odds board. `entries[].participant_id` is the same participant ID
 * space `markets[].participants[].id` uses, so a progress row joins directly to a price. See
 * [Competition Stats
 * (Progress)](https://docs.therundown.io/guides/futures#competition-stats-progress) for the full
 * field list per `kind`.
 */
export interface FuturesProgress {
  /**
   * Which document shape `context`/`entries` follow. Live today: `stroke_play_leaderboard` (golf),
   * `league_standings` (team-sport championships) and `championship_points_table` (Formula 1).
   * More kinds can be added.
   */
  kind?:
    "stroke_play_leaderboard" | "league_standings" | "championship_points_table" | (string & {});
  /** When the document was last refreshed. An ISO 8601 timestamp. */
  as_of?: string;
  /** Current competition phase or stage. */
  phase?: FuturesProgressPhase;
  /**
   * Kind-specific competition-wide state. `stroke_play_leaderboard`: `cut_score`, `cut_count`,
   * `purse`, `round`, `round_state`. `league_standings`: `games_played`, the most games any team
   * has played. `championship_points_table`: `races_run`, `races_total`, `canceled_races`,
   * `calendar_entries_total`, `standings_races_total`, `calendar_all_races_final`.
   */
  context?: Record<string, unknown>;
  /**
   * Kind-specific ranked rows. `stroke_play_leaderboard`: `participant_id`, `name`, `position`,
   * `tied`, `score_to_par`, `today`, `thru` (a string), `status`, `rounds`, `total_strokes`,
   * `movement` (negative means the golfer moved up), `country`. `league_standings`:
   * `participant_id`, `name`, `rank`, `wins`, `losses`, `win_pct` and `group_rank`, plus fields
   * that not every league has, such as `ties`, `points`, `conference`, `division`, `seed`,
   * `games_behind`, `streak`, and (soccer) `goal_difference`. `championship_points_table`:
   * `participant_id`, `name`, `rank`, `points`, `wins`, `points_behind_leader`, plus `poles`,
   * `starts`, `top5s` and `nationality` where available. `participant_id` can be `null` for an
   * entrant we can't match.
   */
  entries?: Record<string, unknown>[];
}

/** One ranked participant within a curated stat. */
export interface FuturesLeaderEntry {
  /**
   * In `leaders`, a team ID, as in `markets[].participants[].id` and `progress.entries[]`. In
   * `player_leaders`, a player ID, as in the participants of player prop markets. A team and a
   * player can have the same number.
   */
  participant_id?: number;
  /** Display name of the ranked entrant. */
  name?: string;
  /** The stat's value for this participant, in the stat's native unit. */
  value?: number;
  /**
   * 1-based rank within this stat's top 5. Ascending stats (e.g. ERA) rank the MINIMUM value as 1.
   */
  rank?: number;
}

/** One curated stat's top-5 leaderboard. */
export interface FuturesLeaderStat {
  /** House display name (never an upstream stat's raw field name). */
  stat?: string;
  /** Internal stat identifier, exposed the same way `market_id` is elsewhere. */
  stat_id?: number;
  /** The most recent season with data for this stat, derived per request (never hardcoded). */
  season_year?: number;
  /** Top 5 ranked rows for this stat. */
  entries?: FuturesLeaderEntry[];
}

/** Detailed futures event including progress and leaders. */
export interface FuturesEventDetail {
  /**
   * The competition's ID. It stays the same until the competition is over, in lists and in
   * updates.
   */
  event_id?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** When the competition starts (interval start). An ISO 8601 timestamp. */
  event_date?: string;
  /**
   * Settlement horizon: when the competition must have graded (interval end). An ISO 8601
   * timestamp.
   */
  settle_by?: string;
  /**
   * Event status. The champion boards of most leagues, golf tournaments and some regular-season
   * team boards move to `STATUS_IN_PROGRESS` when the competition starts. Division, conference and
   * award boards stay `STATUS_SCHEDULED` until they are settled. Do not use this field to find
   * open boards: a price without `closed_at` is open.
   */
  event_status?: string;
  /**
   * Per-market settlement state, keyed by market ID. Empty (`{}`) until grading begins: a market
   * with no entry has not entered grading.
   */
  settlement?: Record<string, FuturesSettlement>;
  /** Season, competition and scheduled-event metadata. */
  schedule?: FuturesSchedule;
  /** Future-class markets in the standard V2 market/participant/line/price shape. */
  markets?: MarketResponse[];
  /** Available competition progress and standings information. */
  progress?: FuturesProgress;
  /**
   * Optional team-grain season-stats leaderboard, omitted entirely (never an empty array) when the
   * sport has no curated stat set or the competition has no resolvable team participant. Curated
   * today for NFL, NCAAF, NBA, WNBA, NCAAB, MLB, NHL, MLS, EPL, Ligue 1, Bundesliga, La Liga, and
   * Serie A.
   */
  leaders?: FuturesLeaderStat[];
  /**
   * Optional PLAYER-grain season-stats leaderboard: the same `{stat, stat_id, season_year,
   * entries[]}` shape as `leaders`, but league-wide rather than competition-scoped (player season
   * stats carry no team linkage) and keyed on the player ID space. Curated today for NFL, NCAAF,
   * NBA, WNBA, NCAAB, MLB, and NHL; omitted entirely when the sport has no curated player-stat set
   * or no rows exist yet.
   */
  player_leaders?: FuturesLeaderStat[];
}

/** Detailed futures-event response. */
export interface FuturesEventDetailResponse {
  /** Response metadata, including continuation or snapshot information when available. */
  meta?: FuturesMeta;
  /** A single-element array: one event per request, no paging. */
  events?: FuturesEventDetail[];
}

/** One source-reported sportsbook promotion. */
export interface Promotion {
  /** Source promotion identifier; unique with affiliate_id. */
  promo_id?: string;
  /** TheRundown sportsbook or exchange affiliate identifier. */
  affiliate_id?: number;
  /** Event identifier when supplied by the source. */
  event_id?: string | null;
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /** Source promotion category: boost, sgp_boost or profit_boost. */
  type?: "boost" | "sgp_boost" | "profit_boost" | (string & {});
  /** Promotion title provided by the source. */
  title?: string;
  /** Source-supplied promotion legs. Contents vary by promotion type; an empty array is valid. */
  legs?: Record<string, unknown>[];
  /** Boosted American odds when provided. */
  boosted_price?: number | string | null;
  /** Original American odds; null when unknown. */
  original_price?: number | string | null;
  /** Source-provided maximum stake; null when unknown. */
  max_stake?: number | null;
  /** Source start time in UTC; null when unknown. */
  starts_at?: string | null;
  /** Source expiry time in UTC; null when unknown. */
  expires_at?: string | null;
  /** First observation in UTC. An ISO 8601 timestamp. */
  first_seen?: string;
  /** Most recent source observation in UTC. An ISO 8601 timestamp. */
  last_seen?: string;
  /** Current promotion status: active, suspended or expired. */
  status?: "active" | "suspended" | "expired" | (string & {});
}

/** Promotions response. */
export interface PromotionsResponse {
  /** Returned promotions; an empty result is an empty array. */
  promotions?: Promotion[];
  /** The token for the next page. `null` on the last page. */
  next_cursor?: string | null;
}

/** A player with team, position, and personal data. */
export interface PlayerNormalized {
  /** The player's ID. */
  id?: number;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Team identifier returned by the team and roster endpoints. */
  team_id?: number;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string | null;
  /** Player first name. */
  first_name?: string;
  /** Player last name. */
  last_name?: string;
  /** Human-readable display name. */
  display_name?: string;
  /** Player weight in pounds, when available. */
  weight?: number;
  /** Player height in inches, when available. */
  height?: number;
  /** Formatted weight including its unit. */
  display_weight?: string;
  /** Formatted height including its unit. */
  display_height?: string;
  /** Player age in years as stored in the player profile. */
  age?: number;
  /** Player birth date; a time or UTC offset may be included in the supplied string. */
  date_of_birth?: string;
  /** URL-friendly player identifier. */
  slug?: string;
  /** Jersey number as display text. */
  jersey?: string;
  /** Full position name. */
  position?: string;
  /** Short position abbreviation. */
  position_abbreviation?: string;
  /** First season year of the player career, when available. */
  debut_year?: number;
  /** City recorded as the player birthplace. */
  birth_place_city?: string;
  /** Country recorded as the player birthplace. */
  birth_place_country?: string;
  /** Number of recorded seasons of player experience. */
  experience_years?: number;
  /** `true` for a current player. Use this field, not `status`, to pick the current roster. */
  active?: boolean;
  /**
   * Status text. Former players can still have `Active` here: use `active` to pick current
   * players.
   */
  status?: string;
  /** MLB only: batting side */
  bats?: string;
  /** MLB only: throwing arm */
  throws?: string;
}

/** Player directory response. */
export interface PlayersResponse {
  /** Player profile records. */
  players?: PlayerNormalized[];
}

/** Definition, category and display labels for a statistic. */
export interface StatDefinition {
  /** Statistic definition identifier. */
  id?: number | null;
  /** Stable name of the statistical category. */
  name?: string;
  /** Statistical grouping, such as passing, batting or defense. */
  category?: string;
  /** Human-readable display name. */
  display_name?: string;
  /** Short display abbreviation for this team or statistical category. */
  abbreviation?: string;
  /** Human-readable explanation of the statistical category. */
  description?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
}

/** One team statistic for the requested season and phase. */
export interface TeamStats {
  /** Team identifier returned by the team and roster endpoints. */
  team_id?: number | null;
  /** Statistical definition identifier used to join the stat directory. */
  stat_id?: number | null;
  /** Definition and display metadata for this statistical value. */
  stat?: StatDefinition;
  /** Year identifying the season, which can span two calendar years. */
  season_year?: number;
  /** Numeric season-phase identifier; discover labels through the season-types directory. */
  season_type?: number;
  /** Display name of the season phase. */
  season_type_name?: string;
  /**
   * Recorded value for the statistic identified by stat/stat_id; interpret its unit using that
   * statistical definition.
   */
  value?: number;
  /** Formatted statistical value for display. */
  display_value?: string;
  /** Per-game average for this statistic in the selected season. */
  per_game_value?: number;
  /** Formatted per-game average for display. */
  per_game_display_value?: string;
  /** Rank of this team or player for the statistic in the selected season. */
  rank?: number;
  /** Formatted rank for display. */
  rank_display_value?: string;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string | null;
}

/** One player statistic for the requested season and phase. */
export interface PlayerStats {
  /** The player's ID, as on the team and player routes. */
  player_id?: number | null;
  /** Player profile associated with these statistics. */
  player?: PlayerNormalized;
  /** Statistical definition identifier used to join the stat directory. */
  stat_id?: number | null;
  /** Definition and display metadata for this statistical value. */
  stat?: StatDefinition;
  /** Year identifying the season, which can span two calendar years. */
  season_year?: number;
  /** Numeric season-phase identifier; discover labels through the season-types directory. */
  season_type?: number;
  /** Display name of the season phase. */
  season_type_name?: string;
  /**
   * Recorded value for the statistic identified by stat/stat_id; interpret its unit using that
   * statistical definition.
   */
  value?: number;
  /** Formatted statistical value for display. */
  display_value?: string;
  /** Per-game average for this statistic in the selected season. */
  per_game_value?: number;
  /** Formatted per-game average for display. */
  per_game_display_value?: string;
  /** Rank of this team or player for the statistic in the selected season. */
  rank?: number;
  /** Formatted rank for display. */
  rank_display_value?: string;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string | null;
}

/** Player profile and associated statistics. */
export interface PlayerStatResponse {
  /** Player profile associated with these statistics. */
  player?: PlayerNormalized;
  /** Statistical values for the requested team, player or event. */
  stats?: PlayerStats[];
}

/** Historical event represented by this sample. */
export interface StatsSampleEvent {
  /** The event's ID. */
  event_id?: string;
  /** Sport identifier; the supplied fixed sample is MLB (3). */
  sport_id?: number;
  /** Season year represented by the fixture. */
  season_year?: number;
  /** Scheduled event start in UTC. An ISO 8601 timestamp. */
  date_event?: string;
  /** Final status of the historical event. */
  event_status?: string;
}

/** Event-statistics completeness metadata. */
export interface StatsMeta {
  /** Whether the available event statistics are marked complete. */
  complete?: boolean;
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
}

/** One team statistic recorded for an event. */
export interface TeamGameStats {
  /** Team identifier returned by the team and roster endpoints. */
  team_id?: number | null;
  /** Team profile associated with these statistics. */
  team?: TeamNormalized;
  /** Statistical definition identifier used to join the stat directory. */
  stat_id?: number | null;
  /** Definition and display metadata for this statistical value. */
  stat?: StatDefinition;
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /**
   * Recorded value for the statistic identified by stat/stat_id; interpret its unit using that
   * statistical definition.
   */
  value?: string;
}

/** Event team-statistics response. */
export interface TeamGameStatResponse {
  /** Team profile associated with these statistics. */
  team?: TeamNormalized;
  /** Response metadata, including continuation or snapshot information when available. */
  meta?: StatsMeta;
  /** Statistical values for the requested team, player or event. */
  stats?: TeamGameStats[];
}

/** One player statistic recorded for an event. */
export interface PlayerGameStats {
  /**
   * Present on live WebSocket delta rows; REST responses carry the owner once in the group's
   * player.id.
   */
  player_id?: number | null;
  /** Player profile associated with these statistics. */
  player?: PlayerNormalized;
  /**
   * Present on live WebSocket delta rows; use stat.id as the key when normalizing a REST baseline.
   */
  stat_id?: number | null;
  /** Definition and display metadata for this statistical value. */
  stat?: StatDefinition;
  /**
   * Recorded value for the statistic identified by stat/stat_id; interpret its unit using that
   * statistical definition.
   */
  value?: string;
  /** Timestamp of the most recent update to this record, in UTC. */
  updated_at?: string | null;
  /**
   * Canonical event identifier, when included on an event-stat row. The group meta.event_id
   * identifies the event for a REST group.
   */
  event_id?: string;
}

/** Event player-statistics response. */
export interface PlayerGameStatResponse {
  /** Player profile associated with these statistics. */
  player?: PlayerNormalized;
  /** Response metadata, including continuation or snapshot information when available. */
  meta?: StatsMeta;
  /** Statistical values for the requested team, player or event. */
  stats?: PlayerGameStats[];
  /**
   * true if the player dressed but didn't enter the game. Without this field, the API doesn't say
   * whether the player took part. false may be added later, so check for true.
   */
  did_not_play?: boolean;
  /** The reason, if it's known. Only present together with did_not_play. */
  dnp_reason?: string;
}

/**
 * Fixed historical complete-game statistics example; this is not live coverage or a
 * production-access grant.
 */
export interface StatsSampleResponse {
  /** Always true: identifies a fixed sample instead of a live statistics response. */
  sample?: boolean;
  /** Explanation of the fixed sample and its limitations. */
  description?: string;
  /** Historical event represented by this sample. */
  event?: StatsSampleEvent;
  /** Team game-stat groups in the same shape as GET /api/v2/events/{eventID}/stats. */
  team_stats?: TeamGameStatResponse[];
  /** Player game-stat groups in the same shape as GET /api/v2/events/{eventID}/players/stats. */
  player_stats?: PlayerGameStatResponse[];
}

/** Delivery status for one sportsbook and sport scope. */
export interface AffiliateSportStatus {
  /** Sport identifier. */
  sport_id?: number;
  /** `healthy`, `unhealthy`, or `beta` in this sport. Treat any other value as unknown. */
  status?: string;
  /**
   * When the status last changed, in UTC. `null` when that isn't known. An ISO 8601 timestamp.
   */
  since?: string | null;
}

/** Sportsbook jurisdiction or region entry. */
export interface Region {
  /** Region or jurisdiction identifier. */
  id?: number;
  /** Display name of the jurisdiction. */
  name?: string;
}

/** Sportsbook or exchange directory entry, with available jurisdiction and health metadata. */
export interface Affiliate {
  /** Sportsbook or exchange identifier returned by the affiliates directory. */
  affiliate_id?: number;
  /** Display name of the sportsbook or exchange. */
  affiliate_name?: string;
  /** Public website URL for the sportsbook or exchange. */
  affiliate_url?: string;
  /**
   * `healthy`, `unhealthy`, or `beta`, for the sportsbook as a whole. With `sport_id`, it is the
   * status in that sport. Treat any other value as unknown.
   */
  status?: string;
  /** Present only when sport_id scopes status to one sport. */
  status_scope?: "sport" | (string & {});
  /**
   * The status of this sportsbook in each sport. Sent with `include=sports`. An empty list means
   * that no status is stored, not that everything works. See [how to read the
   * status](https://docs.therundown.io/reference/sportsbooks#current-integration-status).
   */
  sports?: AffiliateSportStatus[];
  /** Jurisdictions in which this sportsbook is available, when supplied. */
  regions?: Region[];
}

/** Sportsbook and exchange directory response. */
export interface AffiliatesResponse {
  /** Sportsbook and exchange directory entries. */
  affiliates?: Affiliate[];
}

/** Season-phase definition for one sport. */
export interface SeasonTypeSport {
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Display name of the sport or competition. */
  sport_name?: string;
  /** Identifier of the season phase, such as preseason, regular season or postseason. */
  season_type_id?: number;
  /** Display name of the season phase. */
  season_type_name?: string;
}

/** Season-phase directory response. */
export interface SeasonTypesResponse {
  /** Season phases grouped by sport. */
  season_types?: SeasonTypeSport[];
}

/** One item of `books` in `PublicOddsMeta`. */
export interface PublicOddsBook {
  /** TheRundown sportsbook or exchange affiliate identifier. */
  affiliate_id?: number;
  /** Display name of the team, competition, book or market represented by this object. */
  name?: string;
}

/** Response source, freshness, result count and diagnostic metadata. */
export interface PublicOddsMeta {
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /**
   * UTC generation time of this cached public snapshot; individual record timestamps retain their
   * own meaning.
   */
  as_of?: string;
  /**
   * Required minimum age of the public odds prices, in seconds (600); this does not describe the
   * age of all event metadata or score fields.
   */
  delay_seconds?: number;
  /**
   * Public sportsbooks represented in this snapshot, identified by affiliate_id and display name.
   */
  books?: PublicOddsBook[];
  /** Event IDs selected for delayed in-play odds; at most three per sport snapshot. */
  in_play_event_ids?: string[];
}

/** One value of the `prices` map in `PublicOddsOpeningMarketLine`. */
export interface PublicOddsOpeningMarketPrice {
  /** Identifier of this book price record, used by price-history requests. */
  id?: string;
  /**
   * Current price. American by default; an odds_format selection changes its representation
   * without changing the selection.
   */
  price?: number | string;
  /** Whether this is the source book's current main line for the selection. */
  is_main_line?: boolean;
  /** UTC timestamp of the source price update. */
  updated_at?: string;
}

/** One item of `lines` in `PublicOddsOpeningMarketParticipant`. */
export interface PublicOddsOpeningMarketLine {
  /** The line's ID. */
  id?: string;
  /** Prices keyed by sportsbook affiliate ID. */
  prices?: Record<string, PublicOddsOpeningMarketPrice>;
  /**
   * Quoted line or selection value as a string, such as a spread handicap, total threshold or
   * yes/no outcome; omitted when the market has no line value.
   */
  value?: string;
}

/** One item of `participants` in `PublicOddsOpeningMarket`. */
export interface PublicOddsOpeningMarketParticipant {
  /** The participant's ID: the ID of a team, a player, or a result, as `type` says. */
  id?: number;
  /** Participant-kind label, such as TYPE_TEAM or TYPE_PLAYER. */
  type?: string;
  /** Display name of the team, competition, book or market represented by this object. */
  name?: string;
  /** The participant's lines. */
  lines?: PublicOddsOpeningMarketLine[];
}

/** One item of `opening_markets` in `PublicOddsEvent`. */
export interface PublicOddsOpeningMarket {
  /**
   * Event-specific market record identifier; market_id identifies the shared market definition.
   */
  id?: number;
  /** TheRundown market-definition identifier. */
  market_id?: number;
  /** Market period identifier; 0 is full game. */
  period_id?: number;
  /** Display name of the team, competition, book or market represented by this object. */
  name?: string;
  /** Human-readable explanation of the bet. */
  market_description?: string;
  /** Selections offered for this market. */
  participants?: PublicOddsOpeningMarketParticipant[];
}

/** One value of the `prices` map in `PublicOddsMarketLine`. */
export interface PublicOddsMarketPrice {
  /** Identifier of this book price record, used by price-history requests. */
  id?: string;
  /**
   * Current price. American by default; an odds_format selection changes its representation
   * without changing the selection.
   */
  price?: number | string;
  /**
   * Difference in American-odds points from the preceding price; this unit does not change with
   * odds_format.
   */
  price_delta?: number;
  /** Whether this is the source book's current main line for the selection. */
  is_main_line?: boolean;
  /** UTC timestamp of the source price update. */
  updated_at?: string;
}

/** One item of `lines` in `PublicOddsMarketParticipant`. */
export interface PublicOddsMarketLine {
  /** The line's ID. */
  id?: string;
  /** Prices keyed by sportsbook affiliate ID. */
  prices?: Record<string, PublicOddsMarketPrice>;
  /**
   * Quoted line or selection value as a string, such as a spread handicap, total threshold or
   * yes/no outcome; omitted when the market has no line value.
   */
  value?: string;
}

/** One item of `participants` in `PublicOddsMarket`. */
export interface PublicOddsMarketParticipant {
  /** The participant's ID: the ID of a team, a player, or a result, as `type` says. */
  id?: number;
  /** Participant-kind label, such as TYPE_TEAM or TYPE_PLAYER. */
  type?: string;
  /** Display name of the team, competition, book or market represented by this object. */
  name?: string;
  /** The participant's lines. */
  lines?: PublicOddsMarketLine[];
}

/** One item of `markets` in `PublicOddsEvent`. */
export interface PublicOddsMarket {
  /**
   * Event-specific market record identifier; market_id identifies the shared market definition.
   */
  id?: number;
  /** TheRundown market-definition identifier. */
  market_id?: number;
  /** Market period identifier; 0 is full game. */
  period_id?: number;
  /** Display name of the team, competition, book or market represented by this object. */
  name?: string;
  /** Human-readable explanation of the bet. */
  market_description?: string;
  /** Selections offered for this market. */
  participants?: PublicOddsMarketParticipant[];
}

/** One item of `events` in `PublicOddsResponse`. */
export interface PublicOddsEvent {
  /**
   * Public-book main lines at opening. NFL and regular-season NCAAF use the documented weekly
   * opening anchor rather than the opening of today's main line.
   */
  opening_markets?: PublicOddsOpeningMarket[];
  /** `true` for a game in `meta.in_play_event_ids`. Left out otherwise. */
  in_play?: boolean;
  /** TheRundown event identifier. */
  event_id?: string;
  /** An older ID of the event. Don't use it in requests: send `event_id`. */
  event_uuid?: string;
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /** Scheduled event start in UTC. An ISO 8601 timestamp. */
  event_date?: string;
  /** Event status, scores and venue/broadcast metadata available for this snapshot. */
  score?: Score;
  /** Teams or individual competitors associated with the event. */
  teams?: TeamNormalized[];
  /** The event's teams or competitors. Their IDs are the same for every sportsbook. */
  teams_normalized?: TeamNormalized[];
  /** Season and fixture metadata. */
  schedule?: Schedule;
  /**
   * The main lines of the sportsbooks in `meta.books`, at least 10 minutes old: pregame markets
   * for games that haven't started, and in-play markets for games in `meta.in_play_event_ids`. The
   * list is empty for all other games, and while none of these sportsbooks has a price.
   */
  markets?: PublicOddsMarket[];
}

/** PublicOdds response. */
export interface PublicOddsResponse {
  /** Response source, freshness, result count and diagnostic metadata. */
  meta?: PublicOddsMeta;
  /**
   * Event records in this public snapshot; the price-delay requirement applies to odds fields.
   */
  events?: PublicOddsEvent[];
}

/** Response source, freshness, result count and diagnostic metadata. */
export interface PublicScheduleMeta {
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /**
   * UTC generation time of this cached public snapshot; individual record timestamps retain their
   * own meaning.
   */
  as_of?: string;
  /** First date included in the snapshot, in its declared timezone. */
  from?: string;
  /** Last date included in the snapshot, in its declared timezone. */
  to?: string;
  /** Timezone used to choose the snapshot's calendar-day window (America/Chicago). */
  timezone?: string;
  /** Which poll the team rankings come from. Sent for college basketball only. */
  ranking_source?: string;
}

/** One item of `upcoming` in `PublicScheduleResponse`. */
export interface PublicScheduleUpcomingEvent {
  /** TheRundown event identifier. */
  event_id?: string;
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /** Scheduled event start in UTC. An ISO 8601 timestamp. */
  event_date?: string;
  /** True when the game is played at a neutral site. Omitted otherwise. */
  neutral_site?: boolean;
  /** Event status, scores and venue/broadcast metadata available for this snapshot. */
  score?: Score;
  /** The event's teams or competitors. Their IDs are the same for every sportsbook. */
  teams_normalized?: TeamNormalized[];
  /** Season and fixture metadata. */
  schedule?: Schedule;
}

/** One item of `finals` in `PublicScheduleResponse`. */
export interface PublicScheduleFinalEvent {
  /** TheRundown event identifier. */
  event_id?: string;
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /** Scheduled event start in UTC. An ISO 8601 timestamp. */
  event_date?: string;
  /** True when the game was played at a neutral site. Omitted otherwise. */
  neutral_site?: boolean;
  /** Event status, scores and venue/broadcast metadata available for this snapshot. */
  score?: Score;
  /** The event's teams or competitors. Their IDs are the same for every sportsbook. */
  teams_normalized?: TeamNormalized[];
  /** Season and fixture metadata. */
  schedule?: Schedule;
}

/** PublicSchedule response. */
export interface PublicScheduleResponse {
  /** Response source, freshness, result count and diagnostic metadata. */
  meta?: PublicScheduleMeta;
  /**
   * Upcoming or in-progress schedule entries within the public window; no live odds are attached
   * by the schedule list.
   */
  upcoming?: PublicScheduleUpcomingEvent[];
  /** Finished events of the past seven days. */
  finals?: PublicScheduleFinalEvent[];
}

/** Response source, freshness, result count and diagnostic metadata. */
export interface PublicScheduleEventMeta {
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /**
   * UTC generation time of this cached public snapshot; individual record timestamps retain their
   * own meaning.
   */
  as_of?: string;
  /** First date included in the snapshot, in its declared timezone. */
  from?: string;
  /** Last date included in the snapshot, in its declared timezone. */
  to?: string;
  /** Timezone used to choose the snapshot's calendar-day window (America/Chicago). */
  timezone?: string;
  /** Which poll the team rankings come from. Sent for college basketball only. */
  ranking_source?: string;
}

/** One value of the `prices` map in `PublicScheduleEventLine`. */
export interface PublicScheduleEventPrice {
  /** Identifier of this book price record, used by price-history requests. */
  id?: string;
  /**
   * Current price. American by default; an odds_format selection changes its representation
   * without changing the selection.
   */
  price?: number | string;
  /** Whether this is the source book's current main line for the selection. */
  is_main_line?: boolean;
  /** UTC timestamp of the source price update. */
  updated_at?: string;
}

/** One item of `lines` in `PublicScheduleEventParticipant`. */
export interface PublicScheduleEventLine {
  /** The line's ID. */
  id?: string;
  /** Prices keyed by sportsbook affiliate ID. */
  prices?: Record<string, PublicScheduleEventPrice>;
  /**
   * Quoted line or selection value as a string, such as a spread handicap, total threshold or
   * yes/no outcome; omitted when the market has no line value.
   */
  value?: string;
}

/** One item of `participants` in `PublicScheduleEventClosingMarket`. */
export interface PublicScheduleEventParticipant {
  /** The participant's ID: the ID of a team, a player, or a result, as `type` says. */
  id?: number;
  /** Participant-kind label, such as TYPE_TEAM or TYPE_PLAYER. */
  type?: string;
  /** Display name of the team, competition, book or market represented by this object. */
  name?: string;
  /** The participant's lines. */
  lines?: PublicScheduleEventLine[];
}

/** One item of `closing_markets` in `PublicScheduleEventDetail`. */
export interface PublicScheduleEventClosingMarket {
  /**
   * Event-specific market record identifier; market_id identifies the shared market definition.
   */
  id?: number;
  /** TheRundown market-definition identifier. */
  market_id?: number;
  /** Market period identifier; 0 is full game. */
  period_id?: number;
  /** Display name of the team, competition, book or market represented by this object. */
  name?: string;
  /** Human-readable explanation of the bet. */
  market_description?: string;
  /** Selections offered for this market. */
  participants?: PublicScheduleEventParticipant[];
}

/** One item of `opening_markets` in `PublicScheduleEventDetail`. */
export interface PublicScheduleEventOpeningMarket {
  /**
   * Event-specific market record identifier; market_id identifies the shared market definition.
   */
  id?: number;
  /** TheRundown market-definition identifier. */
  market_id?: number;
  /** Market period identifier; 0 is full game. */
  period_id?: number;
  /** Display name of the team, competition, book or market represented by this object. */
  name?: string;
  /** Human-readable explanation of the bet. */
  market_description?: string;
  /** Selections offered for this market. */
  participants?: PublicScheduleEventParticipant[];
}

/** The selected public schedule entry. */
export interface PublicScheduleEventDetail {
  /**
   * Public-book main lines at close, priced from the last recorded price at or before kickoff;
   * omitted while the final's line cache is not yet available.
   */
  closing_markets?: PublicScheduleEventClosingMarket[];
  /**
   * Public-book main lines at opening. NFL and regular-season NCAAF use the documented weekly
   * opening anchor rather than the opening of today's main line.
   */
  opening_markets?: PublicScheduleEventOpeningMarket[];
  /** TheRundown event identifier. */
  event_id?: string;
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /** Scheduled event start in UTC. An ISO 8601 timestamp. */
  event_date?: string;
  /** True when the game is played at a neutral site. Omitted otherwise. */
  neutral_site?: boolean;
  /** Event status, scores and venue/broadcast metadata available for this snapshot. */
  score?: Score;
  /** The event's teams or competitors. Their IDs are the same for every sportsbook. */
  teams_normalized?: TeamNormalized[];
  /** Season and fixture metadata. */
  schedule?: Schedule;
}

/** PublicScheduleEvent response. */
export interface PublicScheduleEventResponse {
  /** Response source, freshness, result count and diagnostic metadata. */
  meta?: PublicScheduleEventMeta;
  /** Schedule collection containing this event: upcoming or finals. */
  list?: string;
  /** The selected public schedule entry. */
  event?: PublicScheduleEventDetail;
}

/** One item of `events` in `PublicTournamentResponse`. */
export interface PublicTournamentEvent {
  /** TheRundown event identifier. */
  event_id?: string;
  /** An older ID of the event. Don't use it in requests: send `event_id`. */
  event_uuid?: string;
  /** TheRundown sport or league identifier; see the Sports reference. */
  sport_id?: number;
  /** Scheduled event start in UTC. An ISO 8601 timestamp. */
  event_date?: string;
  /** Event status, scores and venue/broadcast metadata available for this snapshot. */
  score?: Score;
  /** Teams or individual competitors associated with the event. */
  teams?: TeamNormalized[];
  /** The event's teams or competitors. Their IDs are the same for every sportsbook. */
  teams_normalized?: TeamNormalized[];
  /** Season and fixture metadata. */
  schedule?: Schedule;
  /** Always empty: this route has no odds. */
  markets?: Record<string, unknown>[];
}

/** PublicTournament response. */
export interface PublicTournamentResponse {
  /** Always an empty object on this route. */
  meta?: Record<string, unknown>;
  /** Tournament fixtures and score state included in the cached public schedule. */
  events?: PublicTournamentEvent[];
}

/** A scheduled event, without prices. */
export interface ScheduledEvent {
  /** Schedule row identifier. */
  id?: string;
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /**
   * An older ID of the event. Only the V1 schedule uses it, for paging (`last_event_uuid`). In all
   * other requests, send `event_id`.
   */
  event_uuid?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Season-phase name, such as preseason, regular season or postseason. */
  season_type?: string;
  /** Year identifying the season, which can span two calendar years. */
  season_year?: number;
  /** The away team's ID. */
  away_team_id?: number;
  /** The home team's ID. */
  home_team_id?: number;
  /** Display name of the away team. */
  away_team?: string;
  /** Display name of the home team. */
  home_team?: string;
  /** Scheduled event start time in UTC. */
  date_event?: string;
  /** Whether the event is listed at a neutral venue. */
  neutral_site?: boolean | null;
  /** Whether the event is classified as a conference competition. */
  conference_competition?: boolean | null;
  /** Display name of the league or competition. */
  league_name?: string | null;
  /** Recorded away-side score. */
  away_score?: number | null;
  /** Recorded home-side score. */
  home_score?: number | null;
  /** Same as `winner_away` on the score object. */
  winner_away?: number | null;
  /** Same as `winner_home` on the score object. */
  winner_home?: number | null;
  /** Event headline, when available. Omitted otherwise. */
  headline?: string;
  /** Display title of the event. */
  event_name?: string | null;
  /**
   * Game number for a true MLB doubleheader. Omitted for ordinary and standalone makeup games.
   */
  game_number?: number;
  /** Structured MLB doubleheader or makeup classification. Omitted for ordinary games. */
  game_type?: "doubleheader" | "makeup" | "doubleheader_makeup" | (string & {});
  /** Listed broadcaster or broadcast information, when available. */
  broadcast?: string | null;
  /** Venue or event location, when supplied. */
  event_location?: string | null;
  /** Reported event attendance, when available. */
  attendance?: number | null;
  /** Home starting pitcher profile, when known. */
  pitcher_home?: Pitcher;
  /** Away starting pitcher profile, when known. */
  pitcher_away?: Pitcher;
  /** Last update time of the event record. Omitted when unknown. */
  updated_at?: string;
  /** Event status, for example `STATUS_SCHEDULED`. Omitted when empty. */
  event_status?: string;
  /** Human-readable status detail. Omitted when empty. */
  event_status_detail?: string;
  /** The away team. */
  away_team_detail?: TeamNormalized;
  /** The home team. */
  home_team_detail?: TeamNormalized;
}

/** A list of scheduled events. */
export interface ScheduleResponse {
  /** Scheduled events matching the requested sport and window. */
  schedules?: ScheduledEvent[];
}

/** One item of `teams` in `V1Event`. */
export interface V1EventTeam {
  /** Team identifier returned by the team and roster endpoints. */
  team_id?: number;
  /** The team's ID in `teams_normalized`. It is the same for every sportsbook. */
  team_normalized_id?: number;
  /** Team or competitor display name in this event. */
  name?: string;
  /** Whether this team occupies the home side of the event. */
  is_home?: boolean;
  /** Whether this team occupies the away side of the event. */
  is_away?: boolean;
}

/** A moneyline in V1 format. */
export interface V1Moneyline {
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
}

/** A spread in V1 format, with alternate spreads when there are any. */
export interface V1Spread {
  /** Line identifier, as used by the V1 line routes. */
  line_id?: number;
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Sportsbook or exchange identifier returned by the affiliates directory. */
  affiliate_id?: number;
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
  /** Timestamp of this recorded odds update, in UTC. */
  date_updated?: string | null;
  /** Odds-format name used for this V1 price record. */
  format?: string;
  /** Alternate spread quotes associated with this update, when supplied. */
  extended_spreads?: V1Spread[];
  /** Scheduled event start time, when populated. */
  event_date?: string;
  /** Period identifier for this history row, when populated. */
  period_id?: number;
  /** Human-readable period description, when populated. */
  period_description?: string;
  /** Fingerprint of the serialized alternate-line set; null when no fingerprint is stored. */
  extended_spreads_fingerprint?: string | null;
}

/** A total in V1 format, with alternate totals when there are any. */
export interface V1Total {
  /** Line identifier, as used by the V1 line routes. */
  line_id?: number;
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Sportsbook or exchange identifier returned by the affiliates directory. */
  affiliate_id?: number;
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
  /** Timestamp of this recorded odds update, in UTC. */
  date_updated?: string | null;
  /** Odds-format name used for this V1 price record. */
  format?: string;
  /** Alternate total quotes associated with this update, when supplied. */
  extended_totals?: V1Total[];
  /** Scheduled event start time, when populated. */
  event_date?: string;
  /** Period identifier for this history row, when populated. */
  period_id?: number;
  /** Human-readable period description, when populated. */
  period_description?: string;
  /** Fingerprint of the serialized alternate-line set; null when no fingerprint is stored. */
  extended_totals_fingerprint?: string | null;
}

/** One item of `teams` in `V1Line`. */
export interface V1LineTeam {
  /** Team identifier returned by the team and roster endpoints. */
  team_id?: number;
  /** The team's ID in `teams_normalized`. It is the same for every sportsbook. */
  team_normalized_id?: number;
  /** Team or competitor display name. */
  name?: string;
  /** Whether this team occupies the home side of the event. */
  is_home?: boolean;
  /** Whether this team occupies the away side of the event. */
  is_away?: boolean;
}

/** One sportsbook's line in V1 format. */
export interface V1Line {
  /** The line's ID in V1, for the V1 line history routes. */
  line_id?: number;
  /**
   * Moneyline quotes for this period. `null` when the API can't confirm which team a price belongs
   * to. This can happen in college basketball games at a neutral site.
   */
  moneyline?: V1Moneyline | null;
  /**
   * Spread quotes for this period. `null` when the API can't confirm which team a price belongs
   * to. This can happen in college basketball games at a neutral site.
   */
  spread?: V1Spread | null;
  /** Total quotes for this period. */
  total?: V1Total;
  /** Sportsbook metadata associated with this line. */
  affiliate?: Affiliate;
  /** Teams or individual competitors associated with the event or line. */
  teams?: V1LineTeam[];
  /**
   * The part of the game, as a [period ID](https://docs.therundown.io/reference/periods). Sent
   * with `include=all_periods`, but not for the full game (`0`).
   */
  period_id?: number;
  /** The name of the period, such as `PERIOD_FIRST_HALF`. Sent with `include=all_periods`. */
  period_description?: string;
}

/** V1 lines by period: the full game, its parts, and in play. */
export interface V1LinePeriods {
  /** Full game sportsbook lines; omitted when that segment has no data. */
  period_full_game?: V1Line;
  /** First half sportsbook lines; omitted when that segment has no data. */
  period_first_half?: V1Line;
  /** Second half sportsbook lines; omitted when that segment has no data. */
  period_second_half?: V1Line;
  /** First period sportsbook lines; omitted when that segment has no data. */
  period_first_period?: V1Line;
  /** Second period sportsbook lines; omitted when that segment has no data. */
  period_second_period?: V1Line;
  /** Third period sportsbook lines; omitted when that segment has no data. */
  period_third_period?: V1Line;
  /** Fourth period sportsbook lines; omitted when that segment has no data. */
  period_fourth_period?: V1Line;
  /** Live full game sportsbook lines; omitted when that segment has no data. */
  period_live_full_game?: V1Line;
  /** Live first half sportsbook lines; omitted when that segment has no data. */
  period_live_first_half?: V1Line;
  /** Live second half sportsbook lines; omitted when that segment has no data. */
  period_live_second_half?: V1Line;
  /** Live first period sportsbook lines; omitted when that segment has no data. */
  period_live_first_period?: V1Line;
  /** Live second period sportsbook lines; omitted when that segment has no data. */
  period_live_second_period?: V1Line;
  /** Live third period sportsbook lines; omitted when that segment has no data. */
  period_live_third_period?: V1Line;
  /** Live fourth period sportsbook lines; omitted when that segment has no data. */
  period_live_fourth_period?: V1Line;
}

/** An event in V1 format, with teams, score, and lines. */
export interface V1Event {
  /**
   * Navigation URLs keyed by affiliate ID (as a string). Each URL is the event's page on that
   * sportsbook unless `affiliate_deep_link_types` marks it as a catalog fallback. Omitted when no
   * links are available.
   */
  affiliate_deep_links?: Record<string, string>;
  /**
   * Route type for entries in `affiliate_deep_links`, keyed by affiliate ID. `catalog` marks a
   * validated sportsbook catalog page used as a fallback; an affiliate ID absent from this map has
   * an event-page URL.
   */
  affiliate_deep_link_types?: Record<string, "catalog" | (string & {})>;
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /**
   * An older ID of the event. Only the V1 schedule uses it, for paging (`last_event_uuid`). In all
   * other requests, send `event_id`.
   */
  event_uuid?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Scheduled event start time as supplied by the API. */
  event_date?: string;
  /** Sportsbook rotation number associated with the away side. */
  rotation_number_away?: number;
  /** Sportsbook rotation number associated with the home side. */
  rotation_number_home?: number;
  /** Event score, clock and status information. */
  score?: Score;
  /** Teams or individual competitors associated with the event or line. */
  teams?: V1EventTeam[];
  /** The event's teams or competitors. Their IDs are the same for every sportsbook. */
  teams_normalized?: TeamNormalized[];
  /** Season, competition and scheduled-event metadata. */
  schedule?: Schedule;
  /** Lines keyed by affiliate ID */
  lines?: Record<string, V1Line>;
  /** Period-specific lines keyed by affiliate ID (when `include=all_periods`) */
  line_periods?: Record<string, V1LinePeriods>;
  /** Away starting pitcher profile, when known. */
  pitcher_away?: Pitcher;
  /** Home starting pitcher profile, when known. */
  pitcher_home?: Pitcher;
}

/** Events in V1 format, from a list or a request for changes. */
export interface V1EventsResponse {
  /** Response metadata, including continuation or snapshot information when available. */
  meta?: DeltaMeta;
  /** Event records matching the requested scope. */
  events?: V1Event[];
}

/** History rows grouped by supported period; empty period groups are omitted. */
export interface V1MoneylineHistoryPeriods {
  /** History rows for full game. */
  period_full_game?: V1Moneyline[];
  /** History rows for first half. */
  period_first_half?: V1Moneyline[];
  /** History rows for second half. */
  period_second_half?: V1Moneyline[];
  /** History rows for first period. */
  period_first_period?: V1Moneyline[];
  /** History rows for second period. */
  period_second_period?: V1Moneyline[];
  /** History rows for third period. */
  period_third_period?: V1Moneyline[];
  /** History rows for fourth period. */
  period_fourth_period?: V1Moneyline[];
  /** History rows for live full game. */
  period_live_full_game?: V1Moneyline[];
}

/** Paging state of this response. Missing when the line has no rows. */
export interface V1LineHistoryMeta {
  /** `true` when older rows are left to read. */
  has_more?: boolean;
  /** Token for the next page. Present only when `has_more` is `true`. */
  next_cursor?: string;
}

/** Moneyline history for one V1 line. */
export interface MoneylineHistoryResponse {
  /**
   * Full-game history rows. An empty array when no row matches, for example when `affiliate_ids`
   * leaves out the line's sportsbook. Left out when a grouped response is requested.
   */
  moneylines?: V1Moneyline[];
  /** History grouped by period when include=all_periods is requested. */
  moneyline_periods?: V1MoneylineHistoryPeriods;
  meta?: V1LineHistoryMeta;
}

/** History rows grouped by supported period; empty period groups are omitted. */
export interface V1SpreadHistoryPeriods {
  /** History rows for full game. */
  period_full_game?: V1Spread[];
  /** History rows for first half. */
  period_first_half?: V1Spread[];
  /** History rows for second half. */
  period_second_half?: V1Spread[];
  /** History rows for first period. */
  period_first_period?: V1Spread[];
  /** History rows for second period. */
  period_second_period?: V1Spread[];
  /** History rows for third period. */
  period_third_period?: V1Spread[];
  /** History rows for fourth period. */
  period_fourth_period?: V1Spread[];
  /** History rows for live full game. */
  period_live_full_game?: V1Spread[];
}

/** Spread history for one V1 line. */
export interface SpreadHistoryResponse {
  /**
   * Full-game history rows. An empty array when no row matches, for example when `affiliate_ids`
   * leaves out the line's sportsbook. Left out when a grouped response is requested.
   */
  spreads?: V1Spread[];
  /** History grouped by period when include=all_periods is requested. */
  spread_periods?: V1SpreadHistoryPeriods;
  meta?: V1LineHistoryMeta;
}

/** History rows grouped by supported period; empty period groups are omitted. */
export interface V1TotalHistoryPeriods {
  /** History rows for full game. */
  period_full_game?: V1Total[];
  /** History rows for first half. */
  period_first_half?: V1Total[];
  /** History rows for second half. */
  period_second_half?: V1Total[];
  /** History rows for first period. */
  period_first_period?: V1Total[];
  /** History rows for second period. */
  period_second_period?: V1Total[];
  /** History rows for third period. */
  period_third_period?: V1Total[];
  /** History rows for fourth period. */
  period_fourth_period?: V1Total[];
  /** History rows for live full game. */
  period_live_full_game?: V1Total[];
}

/** Total history for one V1 line. */
export interface TotalHistoryResponse {
  /**
   * Full-game history rows. An empty array when no row matches, for example when `affiliate_ids`
   * leaves out the line's sportsbook. Left out when a grouped response is requested.
   */
  totals?: V1Total[];
  /** History grouped by period when include=all_periods is requested. */
  total_periods?: V1TotalHistoryPeriods;
  meta?: V1LineHistoryMeta;
}

/** V1 total history row for a specific team. All V1 total fields are retained. */
export interface V1TeamTotal {
  /** Line identifier, as used by the V1 line routes. */
  line_id?: number;
  /** The event's ID. Send it unchanged in other requests. */
  event_id?: string;
  /** Sport identifier returned by the sports directory. */
  sport_id?: number;
  /** Sportsbook or exchange identifier returned by the affiliates directory. */
  affiliate_id?: number;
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
  /** Timestamp of this recorded odds update, in UTC. */
  date_updated?: string | null;
  /** Odds-format name used for this V1 price record. */
  format?: string;
  /** Alternate total quotes associated with this update, when supplied. */
  extended_totals?: V1Total[];
  /** Scheduled event start time, when populated. */
  event_date?: string;
  /** Period identifier for this history row, when populated. */
  period_id?: number;
  /** Human-readable period description, when populated. */
  period_description?: string;
  /** Fingerprint of the serialized alternate-line set; null when no fingerprint is stored. */
  extended_totals_fingerprint?: string | null;
  /** Team identifier whose scoring total this row prices. */
  team_id?: number;
}

/** Team-total history rows grouped by supported public period name. */
export interface V1TeamTotalHistoryPeriods {
  /** Team-total rows for full game. */
  period_full_game?: V1TeamTotal[];
  /** Team-total rows for first half. */
  period_first_half?: V1TeamTotal[];
  /** Team-total rows for second half. */
  period_second_half?: V1TeamTotal[];
  /** Team-total rows for first period. */
  period_first_period?: V1TeamTotal[];
  /** Team-total rows for second period. */
  period_second_period?: V1TeamTotal[];
  /** Team-total rows for third period. */
  period_third_period?: V1TeamTotal[];
  /** Team-total rows for fourth period. */
  period_fourth_period?: V1TeamTotal[];
  /** Team-total rows for live full game. */
  period_live_full_game?: V1TeamTotal[];
}

/** Team total history for one V1 line. */
export interface TeamTotalHistoryResponse {
  /** Full-game away team-total rows; omitted when empty. */
  team_totals_away?: V1TeamTotal[];
  /** Full-game home team-total rows; omitted when empty. */
  team_totals_home?: V1TeamTotal[];
  /** Away team-total history grouped by period when include=all_periods is requested. */
  team_total_periods_away?: V1TeamTotalHistoryPeriods;
  /** Home team-total history grouped by period when include=all_periods is requested. */
  team_total_periods_home?: V1TeamTotalHistoryPeriods;
}
