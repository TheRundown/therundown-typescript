// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import { paginate } from "../core/pagination.js";
import type { Promotion, PromotionsResponse } from "../models.js";
import type { PromotionsListParams } from "../params.js";

/**
 * Sportsbook promotions such as boosts.
 *
 * Reach it as `client.promotions`.
 */
export class Promotions extends APIResource {
  /**
   * Get sportsbook promotions.
   *
   * Read source-reported odds boosts and promotion records, optionally scoped by book, event,
   * sport, type or UTC start date. Authenticate with X-TheRundown-Key (recommended) or key=.
   * Requires a provisioned Pro, Ultra, Super, Mega, Max or Enterprise API subscription; Free,
   * Starter and absent/unknown subscriptions are denied. Each returned promotion costs one data
   * point. Filters may each be specified once; duplicate parameters are rejected. Results are
   * ordered by affiliate_id then promo_id.
   *
   * `GET /api/v2/promotions`
   *
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async list(
    params?: PromotionsListParams,
    options?: RequestOptions,
  ): Promise<APIResult<PromotionsResponse>> {
    return this.client.request<PromotionsResponse>(
      {
        method: "GET",
        path: path`/api/v2/promotions`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["sport_id", q.str(params?.sportId)],
          ["event_id", q.str(params?.eventId)],
          ["type", q.str(params?.type)],
          ["status", q.str(params?.status)],
          ["date", q.date(params?.date)],
          ["limit", q.str(params?.limit)],
          ["cursor", q.str(params?.cursor)],
        ],
        operationId: "v2GetPromotions",
      },
      options,
    );
  }

  /**
   * Iterate over every item that `list()` returns, following the cursor from page to page.
   *
   * Takes the same arguments as `list()`. Each page is one request, made when the loop reaches it.
   *
   * `GET /api/v2/promotions`
   *
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns An async iterator over every item, fetching pages as needed.
   */
  listAll(
    params?: PromotionsListParams,
    options?: RequestOptions,
  ): AsyncIterableIterator<Promotion> {
    return paginate<PromotionsResponse, Promotion>(
      (cursor) => this.list({ ...params, cursor }, options),
      (page) => page.data.promotions ?? [],
      (page) => page.data.next_cursor,
      params?.cursor,
    );
  }
}
