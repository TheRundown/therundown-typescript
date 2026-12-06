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
   * Returns currently published sportsbook IDs, names, URLs and overall status. With sport_id,
   * status is sport-scoped and status_scope is sport. include=sports adds sport_id, status and
   * since for each stored sport row; combine with include=regions. Responses without parameters
   * are unchanged. Status data is cached for up to 15 seconds. Treat unknown status values as
   * unknown. Health labels do not filter odds. No authentication required. No API key is required.
   * This reference endpoint consumes zero data points.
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
        operationId: "v2GetAffiliates",
      },
      options,
    );
  }

  /**
   * List all sportsbooks (alias for /affiliates).
   *
   * Returns currently published sportsbook IDs, names, URLs and overall status. With sport_id,
   * status is sport-scoped and status_scope is sport. include=sports adds sport_id, status and
   * since for each stored sport row; combine with include=regions. Responses without parameters
   * are unchanged. Status data is cached for up to 15 seconds. Treat unknown status values as
   * unknown. Health labels do not filter odds. No authentication required. No API key is required.
   * This reference endpoint consumes zero data points.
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
        operationId: "v2GetSportsbooks",
      },
      options,
    );
  }

  /**
   * List season types per sport.
   *
   * List season types per sport No API key is required. This reference endpoint consumes zero data
   * points.
   *
   * `GET /api/v2/season_types` This call needs no API key.
   *
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async seasonTypes(options?: RequestOptions): Promise<APIResult<SeasonTypesResponse>> {
    return this.client.request<SeasonTypesResponse>(
      {
        method: "GET",
        path: path`/api/v2/season_types`,
        keyless: true,
        operationId: "v2GetSeasonTypes",
      },
      options,
    );
  }
}
