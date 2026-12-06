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
   * Lists supported sports and league IDs. Use this keyless reference list to select sportID
   * values for schedule, odds and statistics requests. No API key is required. This reference
   * endpoint consumes zero data points.
   *
   * `GET /api/v2/sports` This call needs no API key.
   *
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async list(options?: RequestOptions): Promise<APIResult<SportsResponse>> {
    return this.client.request<SportsResponse>(
      { method: "GET", path: path`/api/v2/sports`, keyless: true, operationId: "v2GetSports" },
      options,
    );
  }

  /**
   * Get available dates for a sport.
   *
   * Lists upcoming caller-local event dates for one exact sport, retaining the previous local date
   * while an event on it remains unfinished. Use these dates to discover the next slate.
   * Authenticate server-side using X-TheRundown-Key, or the legacy key query parameter.
   * Availability, bookmaker/period filters, history depth and data delay follow the API key's
   * plan. This endpoint consumes zero data points.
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
        operationId: "v2GetDatesBySportID",
      },
      options,
    );
  }

  /**
   * Get available dates for multiple sports.
   *
   * Lists available caller-local dates for multiple sport IDs in one request. Each sport ID maps
   * to an object containing its dates array; use the returned dates before requesting a dated
   * slate. Authenticate server-side using X-TheRundown-Key, or the legacy key query parameter.
   * Availability, bookmaker/period filters, history depth and data delay follow the API key's
   * plan. This endpoint consumes zero data points.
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
        operationId: "v2GetDatesBySportIDs",
      },
      options,
    );
  }

  /**
   * Get teams for a sport.
   *
   * Lists normalized teams or athletes for a sport, including available conference, division and
   * ranking metadata. Unknown sport IDs return an empty teams array. Authenticate server-side
   * using X-TheRundown-Key, or the legacy key query parameter. Availability, bookmaker/period
   * filters, history depth and data delay follow the API key's plan. This endpoint consumes zero
   * data points.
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
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/teams`,
        operationId: "v2GetTeamsBySport",
      },
      options,
    );
  }

  /**
   * Get divisions for a sport.
   *
   * Lists divisions used by teams in one sport. Use division IDs and names to group schedule or
   * team data. Authenticate server-side using X-TheRundown-Key, or the legacy key query parameter.
   * Availability, bookmaker/period filters, history depth and data delay follow the API key's
   * plan. This endpoint consumes zero data points.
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
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/divisions`,
        operationId: "v2GetDivisionsBySport",
      },
      options,
    );
  }

  /**
   * Get conferences for a sport.
   *
   * Lists conferences used by teams in one sport. Use conference IDs and names to organize league
   * coverage. Authenticate server-side using X-TheRundown-Key, or the legacy key query parameter.
   * Availability, bookmaker/period filters, history depth and data delay follow the API key's
   * plan. This endpoint consumes zero data points.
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
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/conferences`,
        operationId: "v2GetConferencesBySport",
      },
      options,
    );
  }
}
