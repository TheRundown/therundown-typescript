// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type { PlayerStatResponse, PlayersResponse, TeamStats, TeamsResponse } from "../models.js";
import type { TeamsPlayerStatsParams, TeamsStatsParams } from "../params.js";

/**
 * A team, its players and its season statistics.
 *
 * Reach it as `client.teams`.
 */
export class Teams extends APIResource {
  /**
   * Get a team by ID.
   *
   * Returns normalized team records for a canonical team ID, including conference, division and
   * ranking metadata when available. Unknown IDs return an empty teams array. Authenticate
   * server-side using X-TheRundown-Key, or the legacy key query parameter. Availability,
   * bookmaker/period filters, history depth and data delay follow the API key's plan. This
   * endpoint consumes zero data points.
   *
   * `GET /api/v2/teams/{teamID}/`
   *
   * @param teamId - Normalized team ID.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async get(teamId: number, options?: RequestOptions): Promise<APIResult<TeamsResponse>> {
    return this.client.request<TeamsResponse>(
      { method: "GET", path: path`/api/v2/teams/${teamId}/`, operationId: "v2GetTeamByID" },
      options,
    );
  }

  /**
   * Get players for a team.
   *
   * Returns normalized players currently associated with a canonical team ID. Use the player IDs
   * for participant filters and player statistics; unknown team IDs return an empty players array.
   * Authenticate server-side using X-TheRundown-Key, or the legacy key query parameter.
   * Availability, bookmaker/period filters, history depth and data delay follow the API key's
   * plan. This endpoint consumes zero data points.
   *
   * `GET /api/v2/teams/{teamID}/players`
   *
   * @param teamId - Normalized team ID.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async players(teamId: number, options?: RequestOptions): Promise<APIResult<PlayersResponse>> {
    return this.client.request<PlayersResponse>(
      {
        method: "GET",
        path: path`/api/v2/teams/${teamId}/players`,
        operationId: "v2GetPlayersByTeam",
      },
      options,
    );
  }

  /**
   * Get season stats for a team.
   *
   * Returns team season aggregates for a canonical team. Without year, the new-account policy uses
   * the current league season; legacy policy uses the current calendar year. season_type defaults
   * to regular season (2). Authenticate server-side using X-TheRundown-Key, or the legacy key
   * query parameter. Availability, bookmaker/period filters, history depth and data delay follow
   * the API key's plan.
   *
   * `GET /api/v2/teams/{teamID}/stats`
   *
   * @param teamId - Canonical normalized team ID from a teams response.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async stats(
    teamId: number,
    params?: TeamsStatsParams,
    options?: RequestOptions,
  ): Promise<APIResult<TeamStats[]>> {
    return this.client.request<TeamStats[]>(
      {
        method: "GET",
        path: path`/api/v2/teams/${teamId}/stats`,
        query: [
          ["stats_ids", q.csv(params?.statsIds)],
          ["year", q.str(params?.year)],
          ["season_type", q.str(params?.seasonType)],
          ["stat_ids", q.csv(params?.statIds)],
        ],
        operationId: "v2GetTeamStats",
      },
      options,
    );
  }

  /**
   * Get player season stats for a team.
   *
   * Returns season aggregates for players on a canonical team, optionally filtered by player and
   * stat IDs. Without year, the current league season is selected for a policy-governed key;
   * legacy policy uses the calendar year. Authenticate server-side using X-TheRundown-Key, or the
   * legacy key query parameter. Availability, bookmaker/period filters, history depth and data
   * delay follow the API key's plan.
   *
   * `GET /api/v2/teams/{teamID}/players/stats`
   *
   * @param teamId - Canonical normalized team ID from a teams response.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async playerStats(
    teamId: number,
    params?: TeamsPlayerStatsParams,
    options?: RequestOptions,
  ): Promise<APIResult<PlayerStatResponse[]>> {
    return this.client.request<PlayerStatResponse[]>(
      {
        method: "GET",
        path: path`/api/v2/teams/${teamId}/players/stats`,
        query: [
          ["stats_ids", q.csv(params?.statsIds)],
          ["player_ids", q.csv(params?.playerIds)],
          ["year", q.str(params?.year)],
          ["season_type", q.str(params?.seasonType)],
          ["stat_ids", q.csv(params?.statIds)],
        ],
        operationId: "v2GetPlayerStatsByTeam",
      },
      options,
    );
  }
}
