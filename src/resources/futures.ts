// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import { paginate } from "../core/pagination.js";
import type { FuturesEvent, FuturesEventDetailResponse, FuturesEventsResponse } from "../models.js";
import type { FuturesGetParams, FuturesListParams } from "../params.js";

/**
 * Futures and outright competitions such as championship and tournament winners.
 *
 * Reach it as `client.futures`.
 */
export class Futures extends APIResource {
  /**
   * Get futures for a sport.
   *
   * Returns futures/outright competition events (e.g. tournament winner) for a sport, with
   * future-class markets in the standard V2 market > participants > lines > prices shape and
   * per-market settlement state. Competition events are excluded from the dated game endpoints and
   * served only here. Early access: requires an Ultra plan or higher. A competition is an
   * interval, not an instant: `event_date` is when it starts and `settle_by` is when it must have
   * graded.
   *
   * `GET /api/v2/sports/{sportID}/futures`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async list(
    sportId: number,
    params?: FuturesListParams,
    options?: RequestOptions,
  ): Promise<APIResult<FuturesEventsResponse>> {
    return this.client.request<FuturesEventsResponse>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/futures`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["from", q.str(params?.from)],
          ["to", q.str(params?.to)],
          ["offset", q.str(params?.offset)],
          ["limit", q.str(params?.limit)],
          ["cursor", q.str(params?.cursor)],
          ["include_settled", q.bool(params?.includeSettled)],
          ["market_ids", q.csv(params?.marketIds)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["line_scope", q.str(params?.lineScope)],
          ["include_live", q.bool(params?.includeLive)],
          ["hide_closed", q.bool(params?.hideClosed)],
        ],
        operationId: "v2GetFuturesForSport",
      },
      options,
    );
  }

  /**
   * Iterate over every item that `list()` returns, following the cursor from page to page.
   *
   * Takes the same arguments as `list()`. Each page is one request, made when the loop reaches it.
   *
   * `GET /api/v2/sports/{sportID}/futures`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns An async iterator over every item, fetching pages as needed.
   */
  listAll(
    sportId: number,
    params?: FuturesListParams,
    options?: RequestOptions,
  ): AsyncIterableIterator<FuturesEvent> {
    return paginate<FuturesEventsResponse, FuturesEvent>(
      (cursor) => this.list(sportId, { ...params, cursor }, options),
      (page) => page.data.events ?? [],
      (page) => page.data.meta?.next_cursor,
      params?.cursor,
    );
  }

  /**
   * Get one futures competition, with progress and leaders.
   *
   * Returns one futures/outright competition event, the same envelope and event object shape as
   * `GET /api/v2/sports/{sportID}/futures` (`meta.delta_last_id`, `events` with a single event
   * carrying `event_id`, `sport_id`, `event_date`, `settle_by`, `event_status`, `settlement`,
   * `schedule`, `markets`), plus up to three optional detail-only keys not served on the listing.
   * Early access: requires an Ultra plan or higher.
   *
   * `GET /api/v2/sports/{sportID}/futures/{eventID}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async get(
    sportId: number,
    eventId: string,
    params?: FuturesGetParams,
    options?: RequestOptions,
  ): Promise<APIResult<FuturesEventDetailResponse>> {
    return this.client.request<FuturesEventDetailResponse>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/futures/${eventId}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_ids", q.csv(params?.marketIds)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["line_scope", q.str(params?.lineScope)],
          ["include_live", q.bool(params?.includeLive)],
          ["hide_closed", q.bool(params?.hideClosed)],
        ],
        operationId: "v2GetFuturesEventByID",
      },
      options,
    );
  }
}
