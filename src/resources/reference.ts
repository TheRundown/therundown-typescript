// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type { AffiliatesResponse, SeasonTypesResponse } from "../models.js";
import type { ReferenceAffiliatesParams, ReferenceSportsbooksParams } from "../params.js";

/**
 * Reference data: sportsbooks and season types.
 *
 * Reach it as `client.reference`.
 */
export class Reference extends APIResource {
  /**
   * List all sportsbooks/affiliates.
   *
   * Returns the sportsbooks with their IDs, names, URLs, and status. With `sport_id`, `status` is
   * the status in that sport, and `status_scope` is `sport`. `include=sports` adds `sports[]`,
   * with the status in each sport and since when it has it. You can combine it with
   * `include=regions`. The status can be up to 15 seconds old, and it doesn't filter any odds.
   * Treat any other value as unknown. You don't need an API key, and the request uses no data
   * points.
   *
   * `GET /api/v2/affiliates` This call needs no API key.
   *
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async affiliates(
    params?: ReferenceAffiliatesParams,
    options?: RequestOptions,
  ): Promise<APIResult<AffiliatesResponse>> {
    return this.client.request<AffiliatesResponse>(
      {
        method: "GET",
        path: path`/api/v2/affiliates`,
        query: [
          ["include", q.csv(params?.include)],
          ["sport_id", q.str(params?.sportId)],
        ],
        keyless: true,
      },
      options,
    );
  }

  /**
   * List all sportsbooks (alias for /affiliates).
   *
   * Returns the sportsbooks with their IDs, names, URLs, and status. With `sport_id`, `status` is
   * the status in that sport, and `status_scope` is `sport`. `include=sports` adds `sports[]`,
   * with the status in each sport and since when it has it. You can combine it with
   * `include=regions`. The status can be up to 15 seconds old, and it doesn't filter any odds.
   * Treat any other value as unknown. You don't need an API key, and the request uses no data
   * points.
   *
   * `GET /api/v2/sportsbooks` This call needs no API key.
   *
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async sportsbooks(
    params?: ReferenceSportsbooksParams,
    options?: RequestOptions,
  ): Promise<APIResult<AffiliatesResponse>> {
    return this.client.request<AffiliatesResponse>(
      {
        method: "GET",
        path: path`/api/v2/sportsbooks`,
        query: [
          ["include", q.csv(params?.include)],
          ["sport_id", q.str(params?.sportId)],
        ],
        keyless: true,
      },
      options,
    );
  }

  /**
   * List season types per sport.
   *
   * List season types per sport You don't need an API key, and the request uses no data points.
   *
   * `GET /api/v2/season_types` This call needs no API key.
   *
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async seasonTypes(options?: RequestOptions): Promise<APIResult<SeasonTypesResponse>> {
    return this.client.request<SeasonTypesResponse>(
      { method: "GET", path: path`/api/v2/season_types`, keyless: true },
      options,
    );
  }
}
