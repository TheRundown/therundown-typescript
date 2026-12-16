// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type { DateInput } from "../core/query.js";
import type {
  BestPriceResponse,
  BestPricesResponse,
  BulkConsensusResponse,
  ConsensusResponse,
  DislocationsResponse,
  OddsSampleResponse,
  OutlierResponse,
  ParlayBookRequest,
  ParlayBookResponse,
  SteamerResponse,
} from "../models.js";
import type {
  OddsBestLineForEventParams,
  OddsBestLineParams,
  OddsBestLinesParams,
  OddsBestParlayBookParams,
  OddsConsensusByDateParams,
  OddsConsensusForEventParams,
  OddsConsensusParams,
  OddsDislocationsByDateParams,
  OddsDislocationsForEventParams,
  OddsDislocationsParams,
  OddsOutliersByDateParams,
  OddsOutliersParams,
  OddsParlayBookParams,
  OddsSteamersByDateParams,
  OddsSteamersParams,
} from "../params.js";

/**
 * Derived odds views: best price, consensus, dislocations, steamers, outliers, sample showcase and
 * same-book parlay prices.
 *
 * Reach it as `client.odds`.
 */
export class Odds extends APIResource {
  /**
   * Get best price.
   *
   * Find the best currently open price and ranked matching prices for one event market.
   * Authenticate with X-TheRundown-Key (recommended) or key=. Returned books, player props, live
   * periods and data delay respect the subscription. API Starter+ best-lines access is required;
   * an ineligible plan receives {"error":"Best lines require Starter plan or
   * higher","upgrade_url":"/pricing/api"}. Each entry in all costs one data point; best is not
   * charged a second time.
   *
   * `GET /api/v2/odds/best-line`
   *
   * @param params - Query parameters. Required: `eventId`, `marketId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async bestLine(
    params: OddsBestLineParams,
    options?: RequestOptions,
  ): Promise<APIResult<BestPriceResponse>> {
    return this.client.request<BestPriceResponse>(
      {
        method: "GET",
        path: path`/api/v2/odds/best-line`,
        query: [
          ["event_id", q.str(params.eventId)],
          ["market_id", q.str(params.marketId)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["period_id", q.str(params?.periodId)],
          ["participant_id", q.str(params?.participantId)],
          ["participant_type", q.str(params?.participantType)],
          ["market_participant_id", q.str(params?.marketParticipantId)],
          ["side", q.str(params?.side)],
          ["line", q.str(params?.line)],
          ["include_alternates", q.bool(params?.includeAlternates)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["limit", q.str(params?.limit)],
          ["include_live", q.bool(params?.includeLive)],
        ],
        operationId: "v2GetBestOdds",
      },
      options,
    );
  }

  /**
   * Get best price for an event.
   *
   * Find the best currently open price and ranked matching prices for one event market.
   * Authenticate with X-TheRundown-Key (recommended) or key=. Returned books, player props, live
   * periods and data delay respect the subscription. API Starter+ best-lines access is required;
   * an ineligible plan receives {"error":"Best lines require Starter plan or
   * higher","upgrade_url":"/pricing/api"}. Each entry in all costs one data point; best is not
   * charged a second time.
   *
   * `GET /api/v2/events/{eventID}/odds/best-line`
   *
   * @param eventId - The unique event ID.
   * @param params - Query parameters. Required: `marketId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async bestLineForEvent(
    eventId: string,
    params: OddsBestLineForEventParams,
    options?: RequestOptions,
  ): Promise<APIResult<BestPriceResponse>> {
    return this.client.request<BestPriceResponse>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/odds/best-line`,
        query: [
          ["market_id", q.str(params.marketId)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["period_id", q.str(params?.periodId)],
          ["participant_id", q.str(params?.participantId)],
          ["participant_type", q.str(params?.participantType)],
          ["market_participant_id", q.str(params?.marketParticipantId)],
          ["side", q.str(params?.side)],
          ["line", q.str(params?.line)],
          ["include_alternates", q.bool(params?.includeAlternates)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["limit", q.str(params?.limit)],
          ["include_live", q.bool(params?.includeLive)],
        ],
        operationId: "v2GetBestOddsByEvent",
      },
      options,
    );
  }

  /**
   * Get best prices by sport and date.
   *
   * Get one best open price per event/market/period/participant group on a sport date, with
   * optional ranked alternatives. Authenticate with X-TheRundown-Key (recommended) or key=.
   * Returned books, player props, live periods and data delay respect the subscription. API
   * Starter+ best-lines access is required; history-window restrictions also apply to dated reads.
   * X-Datapoints is the number of returned result rows; repeated prices nested within a bulk
   * best-line row are not counted again.
   *
   * `GET /api/v2/sports/{sportID}/odds/best-lines/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - Event date in YYYY-MM-DD format or Unix epoch timestamp.
   * @param params - Query parameters. Required: `marketId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async bestLines(
    sportId: number,
    date: DateInput,
    params: OddsBestLinesParams,
    options?: RequestOptions,
  ): Promise<APIResult<BestPricesResponse>> {
    return this.client.request<BestPricesResponse>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/odds/best-lines/${q.date(date)}`,
        query: [
          ["market_id", q.str(params.marketId)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["period_id", q.str(params?.periodId)],
          ["participant_id", q.str(params?.participantId)],
          ["participant_type", q.str(params?.participantType)],
          ["market_participant_id", q.str(params?.marketParticipantId)],
          ["side", q.str(params?.side)],
          ["line", q.str(params?.line)],
          ["include_alternates", q.bool(params?.includeAlternates)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["include_all", q.bool(params?.includeAll)],
          ["all_limit", q.str(params?.allLimit)],
          ["sample_limit", q.str(params?.sampleLimit)],
          ["limit", q.str(params?.limit)],
          ["offset", q.str(params?.offset)],
        ],
        operationId: "v2GetBestOddsBySportAndDate",
      },
      options,
    );
  }

  /**
   * Get fair-value consensus.
   *
   * Get de-vigged fair-value sportsbook consensus and exchange-price cross-checks for prematch
   * two-way markets. Authenticate with X-TheRundown-Key (recommended) or key=. Returned books,
   * player props, live periods and data delay respect the subscription. Requires Ultra+ API access
   * (Ultra, Super, Mega, Max or Enterprise); the web product separately requires Pro+. API denial
   * is {"error":"Fair-value consensus requires Ultra plan or
   * higher","upgrade_url":"/pricing/api"}; web denial uses Pro and /pricing/plans.
   *
   * `GET /api/v2/odds/consensus`
   *
   * @param params - Query parameters. Required: `eventId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async consensus(
    params: OddsConsensusParams,
    options?: RequestOptions,
  ): Promise<APIResult<ConsensusResponse>> {
    return this.client.request<ConsensusResponse>(
      {
        method: "GET",
        path: path`/api/v2/odds/consensus`,
        query: [
          ["event_id", q.str(params.eventId)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_id", q.str(params?.marketId)],
          ["period_id", q.str(params?.periodId)],
          ["line", q.str(params?.line)],
          ["include_alternates", q.bool(params?.includeAlternates)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["devig", q.str(params?.devig)],
          ["min_books", q.str(params?.minBooks)],
          ["include_books", q.bool(params?.includeBooks)],
          ["include_exchanges", q.bool(params?.includeExchanges)],
          ["participant_id", q.str(params?.participantId)],
          ["participant_type", q.str(params?.participantType)],
          ["market_participant_id", q.str(params?.marketParticipantId)],
          ["side", q.str(params?.side)],
        ],
        operationId: "v2GetConsensus",
      },
      options,
    );
  }

  /**
   * Get event fair-value consensus.
   *
   * Get de-vigged fair-value sportsbook consensus and exchange-price cross-checks for prematch
   * two-way markets. Authenticate with X-TheRundown-Key (recommended) or key=. Returned books,
   * player props, live periods and data delay respect the subscription. Requires Ultra+ API access
   * (Ultra, Super, Mega, Max or Enterprise); the web product separately requires Pro+. API denial
   * is {"error":"Fair-value consensus requires Ultra plan or
   * higher","upgrade_url":"/pricing/api"}; web denial uses Pro and /pricing/plans.
   *
   * `GET /api/v2/events/{eventID}/odds/consensus`
   *
   * @param eventId - Event identifier.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async consensusForEvent(
    eventId: string,
    params?: OddsConsensusForEventParams,
    options?: RequestOptions,
  ): Promise<APIResult<ConsensusResponse>> {
    return this.client.request<ConsensusResponse>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/odds/consensus`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_id", q.str(params?.marketId)],
          ["period_id", q.str(params?.periodId)],
          ["line", q.str(params?.line)],
          ["include_alternates", q.bool(params?.includeAlternates)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["devig", q.str(params?.devig)],
          ["min_books", q.str(params?.minBooks)],
          ["include_books", q.bool(params?.includeBooks)],
          ["include_exchanges", q.bool(params?.includeExchanges)],
          ["participant_id", q.str(params?.participantId)],
          ["participant_type", q.str(params?.participantType)],
          ["market_participant_id", q.str(params?.marketParticipantId)],
          ["side", q.str(params?.side)],
        ],
        operationId: "v2GetConsensusByEvent",
      },
      options,
    );
  }

  /**
   * Get fair-value consensus by sport and date.
   *
   * Get de-vigged fair-value sportsbook consensus and exchange-price cross-checks for prematch
   * two-way markets. Authenticate with X-TheRundown-Key (recommended) or key=. Returned books,
   * player props, live periods and data delay respect the subscription. Requires Ultra+ API access
   * (Ultra, Super, Mega, Max or Enterprise); the web product separately requires Pro+. API denial
   * is {"error":"Fair-value consensus requires Ultra plan or
   * higher","upgrade_url":"/pricing/api"}; web denial uses Pro and /pricing/plans.
   *
   * `GET /api/v2/sports/{sportID}/odds/consensus/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - Event date as YYYY-MM-DD or Unix epoch timestamp.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async consensusByDate(
    sportId: number,
    date: DateInput,
    params?: OddsConsensusByDateParams,
    options?: RequestOptions,
  ): Promise<APIResult<BulkConsensusResponse>> {
    return this.client.request<BulkConsensusResponse>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/odds/consensus/${q.date(date)}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["offset", q.str(params?.offset)],
          ["market_id", q.str(params?.marketId)],
          ["period_id", q.str(params?.periodId)],
          ["line", q.str(params?.line)],
          ["include_alternates", q.bool(params?.includeAlternates)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["devig", q.str(params?.devig)],
          ["min_books", q.str(params?.minBooks)],
          ["include_books", q.bool(params?.includeBooks)],
          ["include_exchanges", q.bool(params?.includeExchanges)],
          ["participant_id", q.str(params?.participantId)],
          ["participant_type", q.str(params?.participantType)],
          ["market_participant_id", q.str(params?.marketParticipantId)],
          ["side", q.str(params?.side)],
          ["sample_limit", q.str(params?.sampleLimit)],
          ["limit", q.str(params?.limit)],
        ],
        operationId: "v2GetConsensusBySportAndDate",
      },
      options,
    );
  }

  /**
   * Get cross-venue dislocations.
   *
   * Scan a single event for ranked positive-edge dislocations where prediction exchanges (Kalshi,
   * Polymarket, Polymarket US, Novig, ProphetX, Gemini, Matchbook) or retail sportsbooks quote a
   * price richer than the de-vigged fair-value sportsbook consensus across all prematch markets
   * (moneyline, spread, total, halves/quarters, team totals, player props, and 3-way markets).
   * Served from an event-driven in-memory engine (meta.source=memory). Authenticate with
   * X-TheRundown-Key (recommended) or key=.
   *
   * `GET /api/v2/odds/dislocations`
   *
   * @param params - Query parameters. Required: `eventId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async dislocations(
    params: OddsDislocationsParams,
    options?: RequestOptions,
  ): Promise<APIResult<DislocationsResponse>> {
    return this.client.request<DislocationsResponse>(
      {
        method: "GET",
        path: path`/api/v2/odds/dislocations`,
        query: [
          ["event_id", q.str(params.eventId)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_id", q.str(params?.marketId)],
          ["period_id", q.str(params?.periodId)],
          ["line", q.str(params?.line)],
          ["include_alternates", q.bool(params?.includeAlternates)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["venue_type", q.str(params?.venueType)],
          ["min_edge_bps", q.str(params?.minEdgeBps)],
          ["min_liquidity_usd", q.str(params?.minLiquidityUsd)],
          ["sort", q.str(params?.sort)],
          ["devig", q.str(params?.devig)],
          ["min_books", q.str(params?.minBooks)],
          ["limit", q.str(params?.limit)],
        ],
        operationId: "v2GetDislocations",
      },
      options,
    );
  }

  /**
   * Get event cross-venue dislocations.
   *
   * Path-parameter equivalent of GET /api/v2/odds/dislocations. Scans a single event for ranked
   * positive-edge dislocations across prediction exchanges (Kalshi, Polymarket, Polymarket US,
   * Novig, ProphetX, Gemini, Matchbook) and/or retail sportsbooks versus de-vigged fair-value
   * sportsbook consensus across all prematch markets (moneyline, spread, total, halves/quarters,
   * team totals, player props, and 3-way). Served from an event-driven in-memory engine
   * (meta.source=memory).
   *
   * `GET /api/v2/events/{eventID}/odds/dislocations`
   *
   * @param eventId - Canonical V2 event identifier.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async dislocationsForEvent(
    eventId: string,
    params?: OddsDislocationsForEventParams,
    options?: RequestOptions,
  ): Promise<APIResult<DislocationsResponse>> {
    return this.client.request<DislocationsResponse>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/odds/dislocations`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_id", q.str(params?.marketId)],
          ["period_id", q.str(params?.periodId)],
          ["line", q.str(params?.line)],
          ["include_alternates", q.bool(params?.includeAlternates)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["venue_type", q.str(params?.venueType)],
          ["min_edge_bps", q.str(params?.minEdgeBps)],
          ["min_liquidity_usd", q.str(params?.minLiquidityUsd)],
          ["sort", q.str(params?.sort)],
          ["devig", q.str(params?.devig)],
          ["min_books", q.str(params?.minBooks)],
          ["limit", q.str(params?.limit)],
        ],
        operationId: "v2GetEventDislocations",
      },
      options,
    );
  }

  /**
   * Get cross-venue dislocations by sport and date.
   *
   * Scan an entire prematch sport/date slate for ranked positive-edge dislocations across
   * prediction exchanges (Kalshi, Polymarket, Polymarket US, Novig, ProphetX, Gemini, Matchbook)
   * and/or retail sportsbooks versus de-vigged fair-value sportsbook consensus across all prematch
   * markets (moneyline, spread, total, halves/quarters, team totals, player props, and 3-way).
   * Served from an event-driven in-memory engine (meta.source=memory). Authenticate with
   * X-TheRundown-Key (recommended) or key=.
   *
   * `GET /api/v2/sports/{sportID}/odds/dislocations/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - Target slate date in YYYY-MM-DD format.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async dislocationsByDate(
    sportId: number,
    date: DateInput,
    params?: OddsDislocationsByDateParams,
    options?: RequestOptions,
  ): Promise<APIResult<DislocationsResponse>> {
    return this.client.request<DislocationsResponse>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/odds/dislocations/${q.date(date)}`,
        query: [
          ["offset", q.str(params?.offset)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_id", q.str(params?.marketId)],
          ["period_id", q.str(params?.periodId)],
          ["line", q.str(params?.line)],
          ["include_alternates", q.bool(params?.includeAlternates)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["venue_type", q.str(params?.venueType)],
          ["min_edge_bps", q.str(params?.minEdgeBps)],
          ["min_liquidity_usd", q.str(params?.minLiquidityUsd)],
          ["sort", q.str(params?.sort)],
          ["devig", q.str(params?.devig)],
          ["min_books", q.str(params?.minBooks)],
          ["sample_limit", q.str(params?.sampleLimit)],
          ["limit", q.str(params?.limit)],
        ],
        operationId: "v2GetDislocationsBySportAndDate",
      },
      options,
    );
  }

  /**
   * Get a fixed V2 odds showcase sample.
   *
   * Returns a fixed, marked single-event V2 odds showcase for schema and coverage evaluation.
   * Authenticate with X-TheRundown-Key (recommended) or key=. Returns X-Datapoints: 0 and consumes
   * zero data points. Accessible even after a Free API key reaches its daily or monthly data-point
   * cap. Demonstrates sharp and US sportsbooks (including Pinnacle), prediction exchanges (Kalshi,
   * Polymarket, Polymarket US, Novig, ProphetX), player props, openers and closing snapshots,
   * fair-value consensus, and cross-venue dislocations.
   *
   * `GET /api/v2/odds/sample`
   *
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async sample(options?: RequestOptions): Promise<APIResult<OddsSampleResponse>> {
    return this.client.request<OddsSampleResponse>(
      { method: "GET", path: path`/api/v2/odds/sample`, operationId: "v2GetOddsSample" },
      options,
    );
  }

  /**
   * Get steamers.
   *
   * Find open prices with the largest absolute implied-probability movements in a bounded recent
   * window. Authenticate with X-TheRundown-Key (recommended) or key=. Returned books, player
   * props, live periods and data delay respect the subscription. No extra product-tier gate
   * applies beyond the subscription's allowed data. X-Datapoints is the number of returned result
   * rows; repeated prices nested within a bulk best-line row are not counted again. Results are
   * ordered by move_bps descending, then updated_at descending.
   *
   * `GET /api/v2/odds/steamers`
   *
   * @param params - Query parameters. Required: `sportId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async steamers(
    params: OddsSteamersParams,
    options?: RequestOptions,
  ): Promise<APIResult<SteamerResponse>> {
    return this.client.request<SteamerResponse>(
      {
        method: "GET",
        path: path`/api/v2/odds/steamers`,
        query: [
          ["sport_id", q.str(params.sportId)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["date", q.str(params?.date)],
          ["offset", q.str(params?.offset)],
          ["window_minutes", q.str(params?.windowMinutes)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["limit", q.str(params?.limit)],
        ],
        operationId: "v2GetSteamers",
      },
      options,
    );
  }

  /**
   * Get steamers by sport and date.
   *
   * Find open prices with the largest absolute implied-probability movements in a bounded recent
   * window. Authenticate with X-TheRundown-Key (recommended) or key=. Returned books, player
   * props, live periods and data delay respect the subscription. No extra product-tier gate
   * applies beyond the subscription's allowed data. X-Datapoints is the number of returned result
   * rows; repeated prices nested within a bulk best-line row are not counted again. Results are
   * ordered by move_bps descending, then updated_at descending.
   *
   * `GET /api/v2/sports/{sportID}/odds/steamers/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - Event date as YYYY-MM-DD or Unix epoch timestamp.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async steamersByDate(
    sportId: number,
    date: DateInput,
    params?: OddsSteamersByDateParams,
    options?: RequestOptions,
  ): Promise<APIResult<SteamerResponse>> {
    return this.client.request<SteamerResponse>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/odds/steamers/${q.date(date)}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["offset", q.str(params?.offset)],
          ["window_minutes", q.str(params?.windowMinutes)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["limit", q.str(params?.limit)],
        ],
        operationId: "v2GetSteamersBySportAndDate",
      },
      options,
    );
  }

  /**
   * Get outliers.
   *
   * Compare one book's open prices against matching prices at other eligible books. Authenticate
   * with X-TheRundown-Key (recommended) or key=. Returned books, player props, live periods and
   * data delay respect the subscription. No extra product-tier gate applies beyond the
   * subscription's allowed data and date window. X-Datapoints is the number of returned result
   * rows; repeated prices nested within a bulk best-line row are not counted again.
   *
   * `GET /api/v2/odds/outliers`
   *
   * @param params - Query parameters. Required: `sportId`, `affiliateId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async outliers(
    params: OddsOutliersParams,
    options?: RequestOptions,
  ): Promise<APIResult<OutlierResponse>> {
    return this.client.request<OutlierResponse>(
      {
        method: "GET",
        path: path`/api/v2/odds/outliers`,
        query: [
          ["sport_id", q.str(params.sportId)],
          ["affiliate_id", q.str(params.affiliateId)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["date", q.str(params?.date)],
          ["offset", q.str(params?.offset)],
          ["market_id", q.str(params?.marketId)],
          ["period_id", q.str(params?.periodId)],
          ["participant_id", q.str(params?.participantId)],
          ["participant_type", q.str(params?.participantType)],
          ["market_participant_id", q.str(params?.marketParticipantId)],
          ["side", q.str(params?.side)],
          ["line", q.str(params?.line)],
          ["include_alternates", q.bool(params?.includeAlternates)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["min_peers", q.str(params?.minPeers)],
          ["sample_limit", q.str(params?.sampleLimit)],
          ["limit", q.str(params?.limit)],
        ],
        operationId: "v2GetOutliers",
      },
      options,
    );
  }

  /**
   * Get outliers by sport and date.
   *
   * Compare one book's open prices against matching prices at other eligible books. Authenticate
   * with X-TheRundown-Key (recommended) or key=. Returned books, player props, live periods and
   * data delay respect the subscription. No extra product-tier gate applies beyond the
   * subscription's allowed data and date window. X-Datapoints is the number of returned result
   * rows; repeated prices nested within a bulk best-line row are not counted again.
   *
   * `GET /api/v2/sports/{sportID}/odds/outliers/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - Event date as YYYY-MM-DD or Unix epoch timestamp.
   * @param params - Query parameters. Required: `affiliateId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async outliersByDate(
    sportId: number,
    date: DateInput,
    params: OddsOutliersByDateParams,
    options?: RequestOptions,
  ): Promise<APIResult<OutlierResponse>> {
    return this.client.request<OutlierResponse>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/odds/outliers/${q.date(date)}`,
        query: [
          ["affiliate_id", q.str(params.affiliateId)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["offset", q.str(params?.offset)],
          ["market_id", q.str(params?.marketId)],
          ["period_id", q.str(params?.periodId)],
          ["participant_id", q.str(params?.participantId)],
          ["participant_type", q.str(params?.participantType)],
          ["market_participant_id", q.str(params?.marketParticipantId)],
          ["side", q.str(params?.side)],
          ["line", q.str(params?.line)],
          ["include_alternates", q.bool(params?.includeAlternates)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["min_peers", q.str(params?.minPeers)],
          ["sample_limit", q.str(params?.sampleLimit)],
          ["limit", q.str(params?.limit)],
        ],
        operationId: "v2GetOutliersBySportAndDate",
      },
      options,
    );
  }

  /**
   * Find a same-book parlay price.
   *
   * Compare the mathematical combined price across books that currently have every requested leg
   * open. This is a read-only calculation and does not place a bet. Authenticate with
   * X-TheRundown-Key (recommended) or key=. Returned books, player props, live periods and data
   * delay respect the subscription. No separate Pro gate applies; ordinary plan data/period/prop
   * restrictions still apply. A request needs 2 to 25 legs. Each returned book costs one data
   * point. The two routes are aliases of the same handler.
   *
   * `POST /api/v2/odds/parlay-book`
   *
   * @param body - The request body.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async parlayBook(
    body: ParlayBookRequest,
    params?: OddsParlayBookParams,
    options?: RequestOptions,
  ): Promise<APIResult<ParlayBookResponse>> {
    return this.client.request<ParlayBookResponse>(
      {
        method: "POST",
        path: path`/api/v2/odds/parlay-book`,
        query: [["affiliate_ids", q.csv(params?.affiliateIds)]],
        body,
        operationId: "v2GetParlayBook",
      },
      options,
    );
  }

  /**
   * Find a same-book parlay price (alias).
   *
   * Compare the mathematical combined price across books that currently have every requested leg
   * open. This is a read-only calculation and does not place a bet. Authenticate with
   * X-TheRundown-Key (recommended) or key=. Returned books, player props, live periods and data
   * delay respect the subscription. No separate Pro gate applies; ordinary plan data/period/prop
   * restrictions still apply. A request needs 2 to 25 legs. Each returned book costs one data
   * point. The two routes are aliases of the same handler.
   *
   * `POST /api/v2/parlays/best-book`
   *
   * @param body - The request body.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async bestParlayBook(
    body: ParlayBookRequest,
    params?: OddsBestParlayBookParams,
    options?: RequestOptions,
  ): Promise<APIResult<ParlayBookResponse>> {
    return this.client.request<ParlayBookResponse>(
      {
        method: "POST",
        path: path`/api/v2/parlays/best-book`,
        query: [["affiliate_ids", q.csv(params?.affiliateIds)]],
        body,
        operationId: "v2GetBestParlayBook",
      },
      options,
    );
  }
}
