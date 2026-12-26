// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type {
  ConferencesResponse,
  DivisionsResponse,
  SportDates,
  SportsResponse,
  TeamsResponse,
} from "../models.js";
import type { SportsDatesForSportsParams, SportsDatesParams } from "../params.js";

/**
 * Sports, the dates that have events, and each sport's teams, divisions and conferences.
 *
 * Reach it as `client.sports`.
 */
export class Sports extends APIResource {
  /**
   * List all sports.
   *
   * Lists the sports and leagues with their IDs. Use these IDs as `sportID` in requests for
   * schedules, odds, and statistics. You don't need an API key, and the request uses no data
   * points.
   *
   * `GET /api/v2/sports` This call needs no API key.
   *
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async list(options?: RequestOptions): Promise<APIResult<SportsResponse>> {
    return this.client.request<SportsResponse>(
      { method: "GET", path: path`/api/v2/sports`, keyless: true },
      options,
    );
  }

  /**
   * Get available dates for a sport.
   *
   * Lists the coming days with games for one sport, and the day before while one of its games
   * isn't finished. Days are UTC days unless you send `offset`. A day in the list can still have
   * no prices at a sportsbook. Call the API from your server, with your key in the
   * `X-TheRundown-Key` header. The older `key` query parameter works too. This request uses no
   * data points.
   *
   * `GET /api/v2/sports/{sportID}/dates`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async dates(
    sportId: number,
    params?: SportsDatesParams,
    options?: RequestOptions,
  ): Promise<APIResult<SportDates>> {
    return this.client.request<SportDates>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/dates`,
        query: [
          ["offset", q.str(params?.offset)],
          ["format", q.str(params?.format)],
          ["exclude_canceled", q.flagTrue(params?.excludeCanceled)],
        ],
      },
      options,
    );
  }

  /**
   * Get available dates for multiple sports.
   *
   * Lists the days with games for several sports in one request. `offset` sets your time zone.
   * Each sport ID has its own `dates` array, so you can ask for events only on days with games.
   * Call the API from your server, with your key in the `X-TheRundown-Key` header. The older `key`
   * query parameter works too. This request uses no data points.
   *
   * `GET /api/v2/sports/dates`
   *
   * @param params - Query parameters. Required: `sportIds`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async datesForSports(
    params: SportsDatesForSportsParams,
    options?: RequestOptions,
  ): Promise<APIResult<Record<string, SportDates>>> {
    return this.client.request<Record<string, SportDates>>(
      {
        method: "GET",
        path: path`/api/v2/sports/dates`,
        query: [
          ["sport_ids", q.csv(params.sportIds)],
          ["offset", q.str(params?.offset)],
          ["format", q.str(params?.format)],
          ["exclude_canceled", q.flagTrue(params?.excludeCanceled)],
        ],
      },
      options,
    );
  }

  /**
   * Get teams for a sport.
   *
   * Lists the teams or athletes of a sport, with conference, division, and ranking where we have
   * them. An unknown sport ID gives an empty `teams` array. Call the API from your server, with
   * your key in the `X-TheRundown-Key` header. The older `key` query parameter works too. This
   * request uses no data points.
   *
   * `GET /api/v2/sports/{sportID}/teams`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async teams(sportId: number, options?: RequestOptions): Promise<APIResult<TeamsResponse>> {
    return this.client.request<TeamsResponse>(
      { method: "GET", path: path`/api/v2/sports/${sportId}/teams` },
      options,
    );
  }

  /**
   * Get divisions for a sport.
   *
   * Lists divisions used by teams in one sport. Use division IDs and names to group schedule or
   * team data. Call the API from your server, with your key in the `X-TheRundown-Key` header. The
   * older `key` query parameter works too. This request uses no data points.
   *
   * `GET /api/v2/sports/{sportID}/divisions`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async divisions(
    sportId: number,
    options?: RequestOptions,
  ): Promise<APIResult<DivisionsResponse>> {
    return this.client.request<DivisionsResponse>(
      { method: "GET", path: path`/api/v2/sports/${sportId}/divisions` },
      options,
    );
  }

  /**
   * Get conferences for a sport.
   *
   * Lists conferences used by teams in one sport. Use conference IDs and names to organize league
   * coverage. Call the API from your server, with your key in the `X-TheRundown-Key` header. The
   * older `key` query parameter works too. This request uses no data points.
   *
   * `GET /api/v2/sports/{sportID}/conferences`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async conferences(
    sportId: number,
    options?: RequestOptions,
  ): Promise<APIResult<ConferencesResponse>> {
    return this.client.request<ConferencesResponse>(
      { method: "GET", path: path`/api/v2/sports/${sportId}/conferences` },
      options,
    );
  }
}
