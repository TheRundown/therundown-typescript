// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type {
  PlayerGameStatResponse,
  StatDefinition,
  StatsSampleResponse,
  TeamGameStatResponse,
} from "../models.js";
import type {
  StatsForEventParams,
  StatsListParams,
  StatsPlayersForEventParams,
} from "../params.js";

/**
 * Statistic definitions and box-score statistics for an event.
 *
 * Reach it as `client.stats`.
 */
export class Stats extends APIResource {
  /**
   * List all stat definitions.
   *
   * Lists statistic definitions, optionally filtered by one stat ID and sport ID. Use the returned
   * definition IDs in stats_ids on game and season-stat endpoints. Authenticate server-side using
   * X-TheRundown-Key, or the legacy key query parameter. Availability, bookmaker/period filters,
   * history depth and data delay follow the API key's plan. This endpoint consumes zero data
   * points.
   *
   * `GET /api/v2/stats`
   *
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async list(
    params?: StatsListParams,
    options?: RequestOptions,
  ): Promise<APIResult<StatDefinition[]>> {
    return this.client.request<StatDefinition[]>(
      {
        method: "GET",
        path: path`/api/v2/stats`,
        query: [
          ["id", q.str(params?.id)],
          ["sport_id", q.str(params?.sportId)],
        ],
        operationId: "v2GetAllStats",
      },
      options,
    );
  }

  /**
   * Get a fixed complete-game stats sample.
   *
   * Returns a fixed, marked complete-game statistics fixture for schema and parser evaluation. It
   * is not live data, grants no production-data entitlement, and should not be polled.
   * Authenticate server-side using X-TheRundown-Key, or the legacy key query parameter.
   * Availability, bookmaker/period filters, history depth and data delay follow the API key's
   * plan. This endpoint consumes zero data points.
   *
   * `GET /api/v2/stats/sample`
   *
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async sample(options?: RequestOptions): Promise<APIResult<StatsSampleResponse>> {
    return this.client.request<StatsSampleResponse>(
      { method: "GET", path: path`/api/v2/stats/sample`, operationId: "v2GetStatsSample" },
      options,
    );
  }

  /**
   * Get team game stats for an event.
   *
   * Returns team game statistics grouped by team for one event. The completion metadata identifies
   * a fully processed game box; empty matching data remains an empty list. Authenticate
   * server-side using X-TheRundown-Key, or the legacy key query parameter. Availability,
   * bookmaker/period filters, history depth and data delay follow the API key's plan. Production
   * statistics use the key's game, season, history and live-stat capabilities; see [Stats
   * Access](https://docs.therundown.io/guides/stats-access).
   *
   * `GET /api/v2/events/{eventID}/stats`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async forEvent(
    eventId: string,
    params?: StatsForEventParams,
    options?: RequestOptions,
  ): Promise<APIResult<TeamGameStatResponse[]>> {
    return this.client.request<TeamGameStatResponse[]>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/stats`,
        query: [
          ["stats_ids", q.csv(params?.statsIds)],
          ["team_id", q.str(params?.teamId)],
          ["stat_ids", q.csv(params?.statIds)],
        ],
        operationId: "v2GetStatsByEvent",
      },
      options,
    );
  }

  /**
   * Get player game stats for an event.
   *
   * Returns player game statistics grouped by player for one event. Each group carries the player
   * identity once and event-specific completion metadata; use this for an event box score.
   * Authenticate server-side using X-TheRundown-Key, or the legacy key query parameter.
   * Availability, bookmaker/period filters, history depth and data delay follow the API key's
   * plan. Production statistics use the key's game, season, history and live-stat capabilities;
   * see [Stats Access](https://docs.therundown.io/guides/stats-access).
   *
   * `GET /api/v2/events/{eventID}/players/stats`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async playersForEvent(
    eventId: string,
    params?: StatsPlayersForEventParams,
    options?: RequestOptions,
  ): Promise<APIResult<PlayerGameStatResponse[]>> {
    return this.client.request<PlayerGameStatResponse[]>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/players/stats`,
        query: [
          ["stats_ids", q.csv(params?.statsIds)],
          ["player_ids", q.csv(params?.playerIds)],
          ["stat_ids", q.csv(params?.statIds)],
        ],
        operationId: "v2GetPlayerStatsByEvent",
      },
      options,
    );
  }
}
