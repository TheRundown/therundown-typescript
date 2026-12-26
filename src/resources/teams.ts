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
   * Returns one team, with conference, division, and ranking where we have them. An unknown ID
   * gives an empty `teams` array. Call the API from your server, with your key in the
   * `X-TheRundown-Key` header. The older `key` query parameter works too. This request uses no
   * data points.
   *
   * `GET /api/v2/teams/{teamID}/`
   *
   * @param teamId - The team's ID, from a list of teams.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async get(teamId: number, options?: RequestOptions): Promise<APIResult<TeamsResponse>> {
    return this.client.request<TeamsResponse>(
      { method: "GET", path: path`/api/v2/teams/${teamId}/` },
      options,
    );
  }

  /**
   * Get players for a team.
   *
   * Returns every player we have saved for a team, including former players. For the current
   * roster, keep the players whose `active` is `true`. Use the player IDs to filter participants
   * and player statistics. An unknown team ID gives an empty `players` array. Call the API from
   * your server, with your key in the `X-TheRundown-Key` header. The older `key` query parameter
   * works too. This request uses no data points.
   *
   * `GET /api/v2/teams/{teamID}/players`
   *
   * @param teamId - The team's ID, from a list of teams.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async players(teamId: number, options?: RequestOptions): Promise<APIResult<PlayersResponse>> {
    return this.client.request<PlayersResponse>(
      { method: "GET", path: path`/api/v2/teams/${teamId}/players` },
      options,
    );
  }

  /**
   * Get season stats for a team.
   *
   * Returns the season statistics of a team. Send `year` with every request, such as `2027` for
   * the 2026-27 NBA season: without it, accounts created before September 7, 2026 get the current
   * calendar year, and newer accounts get the current season of the sport. `season_type` defaults
   * to `2`, the regular season in most sports. For UFC fighters, send `1`. Call the API from your
   * server, with your key in the `X-TheRundown-Key` header. The older `key` query parameter works
   * too.
   *
   * `GET /api/v2/teams/{teamID}/stats`
   *
   * @param teamId - The team's ID, from a list of teams.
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
      },
      options,
    );
  }

  /**
   * Get player season stats for a team.
   *
   * Returns the season statistics of a team's players. You can filter by player and by statistic.
   * Send `year` with every request, such as `2027` for the 2026-27 NBA season: without it,
   * accounts created before September 7, 2026 get the current calendar year, and newer accounts
   * get the current season of the sport. `season_type` defaults to `2`, the regular season in most
   * sports and the season so far in soccer. Call the API from your server, with your key in the
   * `X-TheRundown-Key` header.
   *
   * `GET /api/v2/teams/{teamID}/players/stats`
   *
   * @param teamId - The team's ID, from a list of teams.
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
      },
      options,
    );
  }
}
