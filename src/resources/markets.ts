// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type { DateInput } from "../core/query.js";
import { paginate } from "../core/pagination.js";
import type {
  AvailableMarket,
  ChartResponse,
  EventMarket,
  MarketDefinition,
  MarketDeltaResponse,
  MarketHistoryResponse,
  MarketLinePriceHistory,
  MarketParticipantsResponse,
  OpeningPricesResponse,
} from "../models.js";
import type {
  MarketsAvailableByDateParams,
  MarketsAvailableParams,
  MarketsDeltaParams,
  MarketsForEventParams,
  MarketsHistoryParams,
  MarketsLineHistoryParams,
  MarketsListParams,
  MarketsOpeningParams,
  MarketsParticipantsParams,
  MarketsPriceHistoryParams,
} from "../params.js";

/**
 * Market definitions, the markets available for a date or an event, price history and market
 * deltas.
 *
 * Reach it as `client.markets`.
 */
export class Markets extends APIResource {
  /**
   * List all market definitions.
   *
   * Returns canonical market definitions with class, family, scope, settlement, sports, live and
   * optional display_group metadata. Use this dictionary to interpret market IDs; combine filters
   * with AND. Unknown valid sport IDs return an empty list. Authenticate server-side using
   * X-TheRundown-Key, or the legacy key query parameter. Availability, bookmaker/period filters,
   * history depth and data delay follow the API key's plan. This endpoint consumes zero data
   * points.
   *
   * `GET /api/v2/markets`
   *
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async list(
    params?: MarketsListParams,
    options?: RequestOptions,
  ): Promise<APIResult<MarketDefinition[]>> {
    return this.client.request<MarketDefinition[]>(
      {
        method: "GET",
        path: path`/api/v2/markets`,
        query: [
          ["class", q.csv(params?.class)],
          ["family", q.csv(params?.family)],
          ["scope", q.csv(params?.scope)],
          ["settlement", q.csv(params?.settlement)],
          ["sport_id", q.str(params?.sportId)],
        ],
        operationId: "v2GetAllMarkets",
      },
      options,
    );
  }

  /**
   * Get available markets for a sport and date.
   *
   * Lists available market definitions for one sport and caller-local date. With include_counts=1
   * each definition also reports the number of distinct matching sportsbooks; filters constrain
   * the count. Authenticate server-side using X-TheRundown-Key, or the legacy key query parameter.
   * Availability, bookmaker/period filters, history depth and data delay follow the API key's
   * plan. This endpoint consumes zero data points.
   *
   * `GET /api/v2/sports/{sportID}/markets/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - Caller-local calendar date, formatted YYYY-MM-DD. The offset query parameter
   *   sets the day boundary.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async available(
    sportId: number,
    date: DateInput,
    params?: MarketsAvailableParams,
    options?: RequestOptions,
  ): Promise<APIResult<Record<string, AvailableMarket[]>>> {
    return this.client.request<Record<string, AvailableMarket[]>>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/markets/${q.date(date)}`,
        query: [
          ["market_ids", q.csv(params?.marketIds)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["participant_ids", q.csv(params?.participantIds)],
          ["participant_type", q.str(params?.participantType)],
          ["hide_closed_markets", q.flag01(params?.hideClosedMarkets)],
          ["include_counts", q.flag01(params?.includeCounts)],
          ["offset", q.str(params?.offset)],
        ],
        operationId: "v2GetMarketsBySportAndDate",
      },
      options,
    );
  }

  /**
   * Get available markets by date.
   *
   * Lists available market definitions for events on a caller-local date, grouped by sport. Use
   * include_counts=1 to add distinct sportsbook coverage counts without returning the full
   * event-price tree. Authenticate server-side using X-TheRundown-Key, or the legacy key query
   * parameter. Availability, bookmaker/period filters, history depth and data delay follow the API
   * key's plan. This endpoint consumes zero data points.
   *
   * `GET /api/v2/sports/markets/{date}`
   *
   * @param date - Caller-local calendar date, formatted YYYY-MM-DD. The offset query parameter
   *   sets the day boundary.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async availableByDate(
    date: DateInput,
    params?: MarketsAvailableByDateParams,
    options?: RequestOptions,
  ): Promise<APIResult<Record<string, AvailableMarket[]>>> {
    return this.client.request<Record<string, AvailableMarket[]>>(
      {
        method: "GET",
        path: path`/api/v2/sports/markets/${q.date(date)}`,
        query: [
          ["market_ids", q.csv(params?.marketIds)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["participant_ids", q.csv(params?.participantIds)],
          ["participant_type", q.str(params?.participantType)],
          ["hide_closed_markets", q.flag01(params?.hideClosedMarkets)],
          ["include_counts", q.flag01(params?.includeCounts)],
          ["offset", q.str(params?.offset)],
        ],
        operationId: "v2GetMarketsByDate",
      },
      options,
    );
  }

  /**
   * Get available markets for an event.
   *
   * Lists market definitions available on one event, with optional participant, book and taxonomy
   * filters. include_counts=1 adds distinct sportsbook coverage counts. Invalid class/family
   * values are ignored on this legacy listing; the dictionary route validates them strictly.
   * Authenticate server-side using X-TheRundown-Key, or the legacy key query parameter.
   * Availability, bookmaker/period filters, history depth and data delay follow the API key's
   * plan.
   *
   * `GET /api/v2/events/{eventID}/markets`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async forEvent(
    eventId: string,
    params?: MarketsForEventParams,
    options?: RequestOptions,
  ): Promise<APIResult<EventMarket[]>> {
    return this.client.request<EventMarket[]>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/markets`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_ids", q.csv(params?.marketIds)],
          ["participant_ids", q.csv(params?.participantIds)],
          ["participant_type", q.str(params?.participantType)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["hide_closed", q.bool(params?.hideClosed)],
          ["class", q.csv(params?.class)],
          ["family", q.csv(params?.family)],
          ["include_counts", q.flag01(params?.includeCounts)],
        ],
        operationId: "v2GetAvailableMarketsByEvent",
      },
      options,
    );
  }

  /**
   * Get market price history for an event.
   *
   * Returns recorded price changes for the requested markets and sportsbooks, subject to your
   * plan's historical-data access. Data can be available before, during, or after an event as
   * prices are recorded. Each page is bounded by the requested limit. While `meta.has_more` is
   * `true`, older rows are left to read: send the same request again with `cursor` set to
   * `meta.next_cursor`. Each market is read on its own.
   *
   * `GET /api/v2/events/{eventID}/markets/history`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async history(
    eventId: string,
    params?: MarketsHistoryParams,
    options?: RequestOptions,
  ): Promise<APIResult<MarketHistoryResponse>> {
    return this.client.request<MarketHistoryResponse>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/markets/history`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_ids", q.csv(params?.marketIds)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["from", q.dateTime(params?.from)],
          ["to", q.dateTime(params?.to)],
          ["limit", q.str(params?.limit)],
          ["cursor", q.str(params?.cursor)],
          ["main_line", q.bool(params?.mainLine)],
        ],
        operationId: "v2GetMarketHistoryByEvent",
      },
      options,
    );
  }

  /**
   * Iterate over every item that `history()` returns, following the cursor from page to page.
   *
   * Takes the same arguments as `history()`. Each page is one request, made when the loop reaches
   * it.
   *
   * `GET /api/v2/events/{eventID}/markets/history`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns An async iterator over every item, fetching pages as needed.
   */
  historyAll(
    eventId: string,
    params?: MarketsHistoryParams,
    options?: RequestOptions,
  ): AsyncIterableIterator<MarketLinePriceHistory> {
    return paginate<MarketHistoryResponse, MarketLinePriceHistory>(
      (cursor) => this.history(eventId, { ...params, cursor }, options),
      (page) => page.data.history ?? [],
      (page) => page.data.meta?.next_cursor,
      params?.cursor,
    );
  }

  /**
   * Get opening prices for an event's markets.
   *
   * Get opening prices for an event's markets Authenticate server-side using X-TheRundown-Key, or
   * the legacy key query parameter. Availability, bookmaker/period filters, history depth and data
   * delay follow the API key's plan. Historical data requires Starter or higher and is constrained
   * by the plan's history window. Returned events, score/state objects and odds cells are metered;
   * use X-Datapoints and X-Datapoints-Breakdown for the actual response total.
   *
   * `GET /api/v2/events/{eventID}/markets/opening`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async opening(
    eventId: string,
    params?: MarketsOpeningParams,
    options?: RequestOptions,
  ): Promise<APIResult<OpeningPricesResponse>> {
    return this.client.request<OpeningPricesResponse>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/markets/opening`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_ids", q.csv(params?.marketIds)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
        ],
        operationId: "v2GetOpeningPricesByEvent",
      },
      options,
    );
  }

  /**
   * Get line price chart data for a specific market.
   *
   * Returns time-series price data suitable for charting line movement. To chart one participant,
   * first discover its public `participant_id` with `GET /api/v2/markets/participants` for the
   * same event and market, then pass that value here. For totals (market `3`), discover the
   * `TYPE_RESULT` Over and Under participants and request each side separately. Series are grouped
   * by affiliate and can otherwise contain points for more than one participant.
   *
   * `GET /api/v2/events/{eventID}/markets/{marketID}/history`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
   * @param marketId - Market ID.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async lineHistory(
    eventId: string,
    marketId: number,
    params?: MarketsLineHistoryParams,
    options?: RequestOptions,
  ): Promise<APIResult<ChartResponse>> {
    return this.client.request<ChartResponse>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/markets/${marketId}/history`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["participant_id", q.str(params?.participantId)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["line", q.str(params?.line)],
          ["from", q.dateTime(params?.from)],
          ["to", q.dateTime(params?.to)],
          ["limit", q.str(params?.limit)],
          ["main_line", q.bool(params?.mainLine)],
        ],
        operationId: "v2GetMarketLineHistoryByEvent",
      },
      options,
    );
  }

  /**
   * Get price history for specific market line prices.
   *
   * Get price history for specific market line prices Authenticate server-side using
   * X-TheRundown-Key, or the legacy key query parameter. Availability, bookmaker/period filters,
   * history depth and data delay follow the API key's plan. Historical data requires Starter or
   * higher and is constrained by the plan's history window. Returned history rows or chart points
   * are metered; X-Datapoints reports the response total.
   *
   * `GET /api/v2/markets/history`
   *
   * @param params - Query parameters. Required: `marketLinePriceIds`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async priceHistory(
    params: MarketsPriceHistoryParams,
    options?: RequestOptions,
  ): Promise<APIResult<MarketHistoryResponse>> {
    return this.client.request<MarketHistoryResponse>(
      {
        method: "GET",
        path: path`/api/v2/markets/history`,
        query: [
          ["market_line_price_ids", q.csv(params.marketLinePriceIds)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["from", q.dateTime(params?.from)],
          ["to", q.dateTime(params?.to)],
          ["limit", q.str(params?.limit)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["main_line", q.bool(params?.mainLine)],
        ],
        operationId: "v2GetMarketLinePriceHistory",
      },
      options,
    );
  }

  /**
   * Get market participants.
   *
   * Resolves market participants into normalized team, player or result identities, optionally
   * constrained by event and market IDs. Use this endpoint to interpret participant_id values
   * without retrieving prices. Authenticate server-side using X-TheRundown-Key, or the legacy key
   * query parameter. Availability, bookmaker/period filters, history depth and data delay follow
   * the API key's plan. This endpoint consumes zero data points.
   *
   * `GET /api/v2/markets/participants`
   *
   * @param params - Query parameters. Required: `eventId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async participants(
    params: MarketsParticipantsParams,
    options?: RequestOptions,
  ): Promise<APIResult<MarketParticipantsResponse>> {
    return this.client.request<MarketParticipantsResponse>(
      {
        method: "GET",
        path: path`/api/v2/markets/participants`,
        query: [
          ["event_id", q.str(params.eventId)],
          ["market_ids", q.csv(params?.marketIds)],
          ["participant_ids", q.csv(params?.participantIds)],
          ["participant_type", q.str(params?.participantType)],
        ],
        operationId: "v2GetMarketsParticipants",
      },
      options,
    );
  }

  /**
   * Get market price changes since a given ID.
   *
   * Returns recorded changes to market line prices since the specified `last_id`. A `change_type:
   * "liquidity"` row reports a recorded size change at unchanged odds. Its `price` equals its
   * `previous_price`. This endpoint omits `liquidity_usd`. Read a scoped [current V2 price
   * snapshot](https://docs.therundown.io/reference/data-model#price-object) for the latest size.
   * Some [WebSocket size
   * updates](https://docs.therundown.io/api-reference/v2/websocket#liquidity-and-max-stake) have
   * no matching REST delta row.
   *
   * `GET /api/v2/markets/delta`
   *
   * @param params - Query parameters. Required: `lastId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async delta(
    params: MarketsDeltaParams,
    options?: RequestOptions,
  ): Promise<APIResult<MarketDeltaResponse>> {
    return this.client.request<MarketDeltaResponse>(
      {
        method: "GET",
        path: path`/api/v2/markets/delta`,
        query: [
          ["last_id", q.str(params.lastId)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["sport_id", q.str(params?.sportId)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["market_ids", q.csv(params?.marketIds)],
          ["event_id", q.str(params?.eventId)],
          ["limit", q.str(params?.limit)],
          ["affiliate_visibility_token", q.str(params?.affiliateVisibilityToken)],
        ],
        operationId: "v2GetMarketsDelta",
      },
      options,
    );
  }
}
