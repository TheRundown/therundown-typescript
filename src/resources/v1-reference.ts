// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type { AffiliatesResponse, SeasonTypesResponse } from "../models.js";
import type { V1ReferenceAffiliatesParams, V1ReferenceSportsbooksParams } from "../params.js";

/**
 * Legacy V1 reference data.
 *
 * Reach it as `client.v1.reference`.
 */
export class V1Reference extends APIResource {
  /**
   * List all sportsbooks/affiliates.
   *
   * Lists the enabled sportsbooks/affiliates and their public URLs/status. Include regions or
   * sport-scoped status when needed. No API key is required. This metadata response reports
   * `X-Datapoints: 0`; authenticated requests still follow account and request-rate limits.
   *
   * `GET /api/v1/affiliates` This call needs no API key.
   *
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async affiliates(
    params?: V1ReferenceAffiliatesParams,
    options?: RequestOptions,
  ): Promise<APIResult<AffiliatesResponse>> {
    return this.client.request<AffiliatesResponse>(
      {
        method: "GET",
        path: path`/api/v1/affiliates`,
        query: [
          ["include", q.csv(params?.include)],
          ["sport_id", q.str(params?.sportId)],
        ],
        keyless: true,
        operationId: "v1GetAffiliates",
      },
      options,
    );
  }

  /**
   * List all sportsbooks (alias).
   *
   * Alias of `/api/v1/affiliates`: lists the enabled sportsbooks and their public URLs/status. No
   * API key is required. This metadata response reports `X-Datapoints: 0`; authenticated requests
   * still follow account and request-rate limits.
   *
   * `GET /api/v1/sportsbooks` This call needs no API key.
   *
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async sportsbooks(
    params?: V1ReferenceSportsbooksParams,
    options?: RequestOptions,
  ): Promise<APIResult<AffiliatesResponse>> {
    return this.client.request<AffiliatesResponse>(
      {
        method: "GET",
        path: path`/api/v1/sportsbooks`,
        query: [
          ["include", q.csv(params?.include)],
          ["sport_id", q.str(params?.sportId)],
        ],
        keyless: true,
        operationId: "v1GetSportsbooks",
      },
      options,
    );
  }

  /**
   * List season types per sport.
   *
   * Lists season types observed for games, grouped by sport metadata. Use the returned season type
   * IDs in schedule filters. Unlike `/api/v2/season_types`, this V1 path requires authentication.
   * Authenticate with `X-TheRundown-Key` (recommended) or the `key` query parameter. Available to
   * API plans within their allowed sportsbooks, periods, live-odds access and data-delay settings.
   * This metadata response reports `X-Datapoints: 0`; authenticated requests still follow account
   * and request-rate limits.
   *
   * `GET /api/v1/season_types`
   *
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async seasonTypes(options?: RequestOptions): Promise<APIResult<SeasonTypesResponse>> {
    return this.client.request<SeasonTypesResponse>(
      { method: "GET", path: path`/api/v1/season_types`, operationId: "v1GetSeasonTypes" },
      options,
    );
  }
}
