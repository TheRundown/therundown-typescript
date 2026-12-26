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
   * Returns the futures of a sport, for example who wins a tournament or the season. Each event in
   * the answer is a competition with its futures markets, prices, and results. The lists of games
   * by date don't contain competitions. Futures are in early access, and you need the Ultra plan
   * or higher. A competition has a start, `event_date`, and a day by which it must be decided,
   * `settle_by`. It has no `teams` and no score. Its name is in `schedule.event_name`.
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
   * Returns one competition with its futures markets, in the same form as `GET
   * /api/v2/sports/{sportID}/futures`. It can have three more fields: `progress`, `leaders`, and
   * `player_leaders`. Futures are in early access, and you need the Ultra plan or higher.
   * `progress` is the current state of the competition: a golf leaderboard, the standings of a
   * league, or the points table in Formula 1. It's updated separately from the prices.
   *
   * `GET /api/v2/sports/{sportID}/futures/{eventID}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param eventId - The `event_id` of the game, from any list of events.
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
      },
      options,
    );
  }
}
