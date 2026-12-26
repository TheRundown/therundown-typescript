// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type {
  PublicOddsResponse,
  PublicScheduleEventResponse,
  PublicScheduleResponse,
  PublicTournamentResponse,
} from "../models.js";
import type {
  PublicOddsParams,
  PublicScheduleEventParams,
  PublicScheduleParams,
  PublicTournamentParams,
} from "../params.js";

/**
 * Keyless, delayed odds and schedules. These calls need no API key.
 *
 * Reach it as `client.public`.
 */
export class Public extends APIResource {
  /**
   * Get public delayed odds.
   *
   * Returns a small set of odds without an API key. The prices are at least 10 minutes old. You
   * get DraftKings (`19`), BetMGM (`22`), and FanDuel (`23`), and per sport at most 40 events and
   * at most three games in play. Upcoming games normally cover today through six days ahead in
   * America/Chicago. These three books have not priced sport 45, so its markets arrays are empty.
   * Filters are ignored; only `odds_format` works.
   *
   * `GET /api/v2/public/odds/{sportID}` This call needs no API key.
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async odds(
    sportId: number,
    params?: PublicOddsParams,
    options?: RequestOptions,
  ): Promise<APIResult<PublicOddsResponse>> {
    return this.client.request<PublicOddsResponse>(
      {
        method: "GET",
        path: path`/api/v2/public/odds/${sportId}`,
        query: [["odds_format", q.str(params?.oddsFormat)]],
        keyless: true,
      },
      options,
    );
  }

  /**
   * Get public schedule and finals.
   *
   * Returns a schedule without an API key and without odds: games in play, games of today and the
   * next six days, and finished games of the past seven days. Days are days in the America/Chicago
   * time zone. Coupe de France (sport 45) looks 21 days ahead. FBS/Division I filters apply to
   * NCAAF/NCAAB. We build it every five minutes, and an answer can be up to 30 minutes old.
   * Filters are ignored. The request uses no data points. You can't add other sports or
   * sportsbooks.
   *
   * `GET /api/v2/public/schedule/{sportID}` This call needs no API key.
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async schedule(
    sportId: number,
    params?: PublicScheduleParams,
    options?: RequestOptions,
  ): Promise<APIResult<PublicScheduleResponse>> {
    return this.client.request<PublicScheduleResponse>(
      {
        method: "GET",
        path: path`/api/v2/public/schedule/${sportId}`,
        query: [["odds_format", q.str(params?.oddsFormat)]],
        keyless: true,
      },
      options,
    );
  }

  /**
   * Get one public schedule event.
   *
   * Returns one event of the public schedule, without an API key. `list` says whether it is in
   * `upcoming` or `finals`. A finished game can have `opening_markets` and `closing_markets` of
   * the three public sportsbooks for the moneyline, spread, and total; they can arrive up to about
   * an hour after the end. What a sportsbook didn't offer is left out. An event outside the days
   * of the schedule gives `404`. The request uses no data points. You can't add other sports or
   * sportsbooks.
   *
   * `GET /api/v2/public/schedule/{sportID}/events/{eventID}` This call needs no API key.
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param eventId - The `event_id` of a game in the public schedule. Letters, numbers, `_`, and
   *   `-`, 64 characters at most.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async scheduleEvent(
    sportId: number,
    eventId: string,
    params?: PublicScheduleEventParams,
    options?: RequestOptions,
  ): Promise<APIResult<PublicScheduleEventResponse>> {
    return this.client.request<PublicScheduleEventResponse>(
      {
        method: "GET",
        path: path`/api/v2/public/schedule/${sportId}/events/${eventId}`,
        query: [["odds_format", q.str(params?.oddsFormat)]],
        keyless: true,
      },
      options,
    );
  }

  /**
   * Get a public tournament schedule.
   *
   * Returns the games and scores of a tournament, without an API key and without odds. The only
   * tournament is `fifa` (FIFA World Cup 2026, June 11 to July 19, UTC days). We cache the answer
   * for 15 seconds and the scores for 10 seconds. The request uses no data points. You can't add
   * other sports or sportsbooks. In the default odds format, every `200` carries an `ETag`. Send
   * it back in `If-None-Match`, and an unchanged response returns `304` with no body.
   *
   * `GET /api/v2/public/tournament/{tournament}` This call needs no API key.
   *
   * @param tournament - The name of the tournament. Only `fifa` is available.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async tournament(
    tournament: string,
    params?: PublicTournamentParams,
    options?: RequestOptions,
  ): Promise<APIResult<PublicTournamentResponse>> {
    return this.client.request<PublicTournamentResponse>(
      {
        method: "GET",
        path: path`/api/v2/public/tournament/${tournament}`,
        query: [["odds_format", q.str(params?.oddsFormat)]],
        keyless: true,
      },
      options,
    );
  }
}
