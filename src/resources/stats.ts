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
   * definition IDs in stats_ids on game and season-stat endpoints. Call the API from your server,
   * with your key in the `X-TheRundown-Key` header. The older `key` query parameter works too.
   * This request uses no data points.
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
      },
      options,
    );
  }

  /**
   * Get a fixed complete-game stats sample.
   *
   * Returns the box score of one finished MLB game, always the same one. It works on every plan
   * and uses no data points. Build and test your parser with it. Call the API from your server,
   * with your key in the `X-TheRundown-Key` header. The older `key` query parameter works too.
   * This request uses no data points.
   *
   * `GET /api/v2/stats/sample`
   *
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async sample(options?: RequestOptions): Promise<APIResult<StatsSampleResponse>> {
    return this.client.request<StatsSampleResponse>(
      { method: "GET", path: path`/api/v2/stats/sample` },
      options,
    );
  }

  /**
   * Get team game stats for an event.
   *
   * Returns the statistics of one game, grouped by team. `meta.complete` is `true` when the game
   * is over and its box score is complete. If nothing matches, the list is empty. Call the API
   * from your server, with your key in the `X-TheRundown-Key` header. The older `key` query
   * parameter works too. Your plan decides which statistics you get: see [Stats
   * Access](https://docs.therundown.io/guides/stats-access). If your plan doesn't include them,
   * you get `403`. A `503` means that we couldn't check your access at that moment.
   *
   * `GET /api/v2/events/{eventID}/stats`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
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
      },
      options,
    );
  }

  /**
   * Get player game stats for an event.
   *
   * Returns the statistics of one game, grouped by player: the box score. `meta.complete` is
   * `true` when the game is over and its box score is complete. Players who didn't play are
   * missing or have `did_not_play` set to `true`: see [Players missing from the box
   * score](https://docs.therundown.io/guides/scores-and-results#players-missing-from-the-box-score).
   * Call the API from your server, with your key in the `X-TheRundown-Key` header. The older `key`
   * query parameter works too.
   *
   * `GET /api/v2/events/{eventID}/players/stats`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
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
      },
      options,
    );
  }
}
