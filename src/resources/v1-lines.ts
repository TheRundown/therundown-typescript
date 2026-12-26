// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type {
  BestLineResponse,
  MoneylineHistoryResponse,
  SpreadHistoryResponse,
  TeamTotalHistoryResponse,
  TotalHistoryResponse,
} from "../models.js";
import type {
  V1LinesBestParams,
  V1LinesMoneylineParams,
  V1LinesSpreadParams,
  V1LinesTeamTotalParams,
  V1LinesTotalParams,
} from "../params.js";

/**
 * Legacy V1 line history and best lines.
 *
 * Reach it as `client.v1.lines`.
 */
export class V1Lines extends APIResource {
  /**
   * Get best lines for multiple events.
   *
   * Compares the eligible sportsbooks and returns the best moneyline, spread and total for each
   * requested event and period. For the spread and the total, it compares each sportsbook''s main
   * line, the number before the price; an alternate line counts only when its sportsbook has no
   * open main line. During a game, that can happen for a few seconds, and the answer can then name
   * a line far from the others. Results are keyed by event ID; events without any qualifying
   * priced market are omitted.
   *
   * `GET /api/v1/lines/best`
   *
   * @param params - Query parameters. Required: `eventIds`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async best(
    params: V1LinesBestParams,
    options?: RequestOptions,
  ): Promise<APIResult<Record<string, BestLineResponse>>> {
    return this.client.request<Record<string, BestLineResponse>>(
      {
        method: "GET",
        path: path`/api/v1/lines/best`,
        query: [
          ["event_ids", q.csv(params.eventIds)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["period", q.str(params?.period)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
        ],
      },
      options,
    );
  }

  /**
   * Get moneyline price history for a line.
   *
   * Returns recorded moneyline price changes for one sportsbook line, newest first. Without
   * `include`, the response contains full-game pregame history. Each page has up to `limit` rows
   * per period, 1,000 by default. While `meta.has_more` is `true`, older rows are left: send the
   * same request again with `cursor` set to `meta.next_cursor`. A page can hold fewer rows than
   * `limit` and still have more, so stop only when `has_more` is `false`.
   *
   * `GET /api/v1/lines/{id}/moneyline`
   *
   * @param lineId - Line ID (`line_id`) from a V1 event response. Each line ID belongs to one
   *   sportsbook.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async moneyline(
    lineId: string | number,
    params?: V1LinesMoneylineParams,
    options?: RequestOptions,
  ): Promise<APIResult<MoneylineHistoryResponse>> {
    return this.client.request<MoneylineHistoryResponse>(
      {
        method: "GET",
        path: path`/api/v1/lines/${lineId}/moneyline`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["include", q.str(params?.include)],
          ["limit", q.str(params?.limit)],
          ["cursor", q.str(params?.cursor)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
        ],
      },
      options,
    );
  }

  /**
   * Get spread price history for a line.
   *
   * Returns recorded spread and handicap price changes for one sportsbook line, newest first.
   * Without `include`, the response contains full-game pregame history. Each page has up to
   * `limit` rows per period, 1,000 by default. While `meta.has_more` is `true`, older rows are
   * left: send the same request again with `cursor` set to `meta.next_cursor`. A page can hold
   * fewer rows than `limit` and still have more, so stop only when `has_more` is `false`.
   *
   * `GET /api/v1/lines/{id}/spread`
   *
   * @param lineId - Line ID (`line_id`) from a V1 event response. Each line ID belongs to one
   *   sportsbook.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async spread(
    lineId: string | number,
    params?: V1LinesSpreadParams,
    options?: RequestOptions,
  ): Promise<APIResult<SpreadHistoryResponse>> {
    return this.client.request<SpreadHistoryResponse>(
      {
        method: "GET",
        path: path`/api/v1/lines/${lineId}/spread`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["include", q.str(params?.include)],
          ["limit", q.str(params?.limit)],
          ["cursor", q.str(params?.cursor)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
        ],
      },
      options,
    );
  }

  /**
   * Get total (over/under) price history for a line.
   *
   * Returns recorded over/under total price changes for one sportsbook line, newest first. Without
   * `include`, the response contains full-game pregame history. Each page has up to `limit` rows
   * per period, 1,000 by default. While `meta.has_more` is `true`, older rows are left: send the
   * same request again with `cursor` set to `meta.next_cursor`. A page can hold fewer rows than
   * `limit` and still have more, so stop only when `has_more` is `false`.
   *
   * `GET /api/v1/lines/{id}/total`
   *
   * @param lineId - Line ID (`line_id`) from a V1 event response. Each line ID belongs to one
   *   sportsbook.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async total(
    lineId: string | number,
    params?: V1LinesTotalParams,
    options?: RequestOptions,
  ): Promise<APIResult<TotalHistoryResponse>> {
    return this.client.request<TotalHistoryResponse>(
      {
        method: "GET",
        path: path`/api/v1/lines/${lineId}/total`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["include", q.str(params?.include)],
          ["limit", q.str(params?.limit)],
          ["cursor", q.str(params?.cursor)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
        ],
      },
      options,
    );
  }

  /**
   * Get team totals for a line.
   *
   * Returns team-total price data associated with one sportsbook line, including eligible period
   * data when requested. The line ID is scoped to one sportsbook. Send your key in the
   * `X-TheRundown-Key` header (recommended) or as the `key` query parameter. Your plan decides
   * which sportsbooks and periods you get, whether in-play odds are included, and how much the
   * data is delayed. A response that has lines uses data points, but this older route can leave
   * out the `X-Datapoints` header.
   *
   * `GET /api/v1/lines/{id}/team_total`
   *
   * @param lineId - Line ID (`line_id`) from a V1 event response. Each line ID belongs to one
   *   sportsbook.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async teamTotal(
    lineId: string | number,
    params?: V1LinesTeamTotalParams,
    options?: RequestOptions,
  ): Promise<APIResult<TeamTotalHistoryResponse>> {
    return this.client.request<TeamTotalHistoryResponse>(
      {
        method: "GET",
        path: path`/api/v1/lines/${lineId}/team_total`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["include", q.str(params?.include)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
        ],
      },
      options,
    );
  }
}
