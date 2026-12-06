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
   * Get keyless, deliberately limited odds with prices delayed by at least 10 minutes. Only books
   * 19 (DraftKings), 22 (BetMGM), and 23 (FanDuel) are exposed, at most 40 events and three
   * delayed in-play games per sport. Upcoming games normally cover today through six days ahead in
   * America/Chicago. Sport 45 is schedule-only, so its markets arrays are empty. Snapshot scope
   * filters are ignored; odds_format changes presentation only.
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
        operationId: "v2GetPublicOdds",
      },
      options,
    );
  }

  /**
   * Get public schedule and finals.
   *
   * Get a keyless cached schedule without odds or bookmaker data: upcoming/in-progress games today
   * through six days ahead, plus completed games from the past seven days in America/Chicago.
   * Coupe de France (sport 45) looks 21 days ahead. FBS/Division I filters apply to NCAAF/NCAAB.
   * Snapshots are built in five-minute generations; the newest available generation within 30
   * minutes may be served. Scope query filters are ignored. No authentication or data-point
   * billing applies.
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
        operationId: "v2GetPublicSchedule",
      },
      options,
    );
  }

  /**
   * Get one public schedule event.
   *
   * Get one event from the keyless schedule snapshot. The list field identifies upcoming or
   * finals. A final may include the three public books' opening_markets and closing_markets for
   * full-game markets 1/2/3; a missing book/market/side is omitted, and the final's line cache can
   * take about an hour to warm. The route does not read live database prices and returns 404 when
   * the event is outside the stored window. No authentication or data-point billing applies.
   *
   * `GET /api/v2/public/schedule/{sportID}/events/{eventID}` This call needs no API key.
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param eventId - Event ID present in the cached public schedule; letters, numbers, underscore
   *   or hyphen,1 to 64 characters.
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
        operationId: "v2GetPublicScheduleEvent",
      },
      options,
    );
  }

  /**
   * Get a public tournament schedule.
   *
   * Get the allowlisted tournament's fixture schedule and scores without odds, markets or entitled
   * live-game-state data. The current allowlist is fifa (FIFA World Cup 2026, June 11, July 19
   * inclusive UTC). The whole response is cached 15 seconds; score overlay has its own 10-second
   * cache. This is a cached public schedule/score route, not a real-time priced data feed. No
   * authentication or data-point billing applies. Sport/tournament and book allowlists are fixed;
   * requesting a wider scope does not expand them.
   *
   * `GET /api/v2/public/tournament/{tournament}` This call needs no API key.
   *
   * @param tournament - Allowlisted tournament slug; currently only fifa.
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
        operationId: "v2GetPublicTournament",
      },
      options,
    );
  }
}
