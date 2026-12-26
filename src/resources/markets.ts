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
   * Lists all markets, with `class`, `family`, `scope`, `settlement`, `sports`, and `live`. Look
   * up here what a market ID means. With several filters, a market must match all of them. An
   * unknown sport ID gives an empty list. Call the API from your server, with your key in the
   * `X-TheRundown-Key` header. The older `key` query parameter works too. Your plan decides which
   * markets you get prices for: see [Sportsbooks and markets by
   * plan](https://docs.therundown.io/rate-limits#sportsbooks-and-markets-by-plan).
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
      },
      options,
    );
  }

  /**
   * Get available markets for a sport and date.
   *
   * Lists the markets that the games of one sport have on one day, without prices. `offset` sets
   * the time zone of the day. With `include_counts=1`, each market also has the number of games
   * and sportsbooks that match your filters. Call the API from your server, with your key in the
   * `X-TheRundown-Key` header. The older `key` query parameter works too. Your plan decides which
   * markets you get prices for: see [Sportsbooks and markets by
   * plan](https://docs.therundown.io/rate-limits#sportsbooks-and-markets-by-plan).
   *
   * `GET /api/v2/sports/{sportID}/markets/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - The day, as `YYYY-MM-DD`. `offset` sets when it begins. Without `offset`, it
   *   begins at midnight UTC.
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
      },
      options,
    );
  }

  /**
   * Get available markets by date.
   *
   * Lists the markets that the games of one day have, grouped by sport. `offset` sets the time
   * zone of the day. With `include_counts=1`, each market also has the number of games and
   * sportsbooks, so you don't have to load the prices. Call the API from your server, with your
   * key in the `X-TheRundown-Key` header. The older `key` query parameter works too. Your plan
   * decides which markets you get prices for: see [Sportsbooks and markets by
   * plan](https://docs.therundown.io/rate-limits#sportsbooks-and-markets-by-plan).
   *
   * `GET /api/v2/sports/markets/{date}`
   *
   * @param date - The day, as `YYYY-MM-DD`. `offset` sets when it begins. Without `offset`, it
   *   begins at midnight UTC.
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
      },
      options,
    );
  }

  /**
   * Get available markets for an event.
   *
   * Lists the markets that one event has. You can filter by participant, sportsbook, `class`, and
   * `family`. With `include_counts=1`, each market also has the number of sportsbooks. A wrong
   * `class` or `family` is ignored here, but `GET /api/v2/markets` answers it with `400`. Call the
   * API from your server, with your key in the `X-TheRundown-Key` header. The older `key` query
   * parameter works too. Your plan decides which sportsbooks, markets, and periods you get.
   *
   * `GET /api/v2/events/{eventID}/markets`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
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
      },
      options,
    );
  }

  /**
   * Get market price history for an event.
   *
   * Returns recorded price changes for the requested markets and sportsbooks, before, during, or
   * after the event. While `meta.has_more` is `true`, older rows are left to read: send the same
   * request again with `cursor` set to `meta.next_cursor`. Each market is read on its own.
   * `affiliate_ids` is optional and takes any number of sportsbook ids; omitted means every
   * sportsbook your plan includes.
   *
   * `GET /api/v2/events/{eventID}/markets/history`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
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
   * @param eventId - The `event_id` of the game, from any list of events.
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
   * Returns the first recorded price of every line of an event, alternate lines included, but not
   * which one was the main line. The spread of one NBA game at one sportsbook alone can have
   * nearly 100 prices. For the moneyline, spread and total that a sportsbook opened with, use
   * [`GET
   * /api/v1/sports/{sportID}/openers/{date}`](https://docs.therundown.io/guides/historical-odds#the-opening-and-closing-spread-and-total).
   * Call the API from your server, with your key in the `X-TheRundown-Key` header.
   *
   * `GET /api/v2/events/{eventID}/markets/opening`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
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
   * @param eventId - The `event_id` of the game, from any list of events.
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
      },
      options,
    );
  }

  /**
   * Get price history for specific market line prices.
   *
   * Get price history for specific market line prices Call the API from your server, with your key
   * in the `X-TheRundown-Key` header. The older `key` query parameter works too. You need the
   * Starter plan or higher, and your plan decides how far back you can go. Each returned row or
   * chart point costs one data point: the `X-Datapoints` header has the total.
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
      },
      options,
    );
  }

  /**
   * Get market participants.
   *
   * Lists the teams, players, or results (such as Over and Under) behind the participants of the
   * events and markets you name, without prices. Call the API from your server, with your key in
   * the `X-TheRundown-Key` header. The older `key` query parameter works too. This request uses no
   * data points.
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
      },
      options,
    );
  }

  /**
   * Get market price changes since a given ID.
   *
   * Returns the price changes that were saved after `last_id`, oldest first. A row with
   * `change_type: "liquidity"` says that only the size of a price changed: its `price` equals its
   * `previous_price`. The new size isn't in the row. Read it from the [current
   * prices](https://docs.therundown.io/reference/data-model#price-object). Some size changes
   * arrive only on the
   * [WebSocket](https://docs.therundown.io/api-reference/v2/websocket#liquidity-and-max-stake).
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
      },
      options,
    );
  }
}
