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
 * Best prices, consensus, +EV (positive expected value), steamers, outliers, sample odds and
 * same-book parlay prices.
 *
 * Reach it as `client.odds`.
 */
export class Odds extends APIResource {
  /**
   * Get best price.
   *
   * Returns the best open price for one market of one game, and in `all` every matching price,
   * best first. Send your key in the `X-TheRundown-Key` header (recommended) or as the `key` query
   * parameter. Your plan decides which sportsbooks, player props, and in-play periods you get, and
   * how much the data is delayed. You need the Starter plan or higher. Other keys get `403`:
   * `{"error":"Best lines require Starter plan or higher","upgrade_url":"/pricing/api"}`.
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
      },
      options,
    );
  }

  /**
   * Get best price for an event.
   *
   * Returns the best open price for one market of one game, and in `all` every matching price,
   * best first. Send your key in the `X-TheRundown-Key` header (recommended) or as the `key` query
   * parameter. Your plan decides which sportsbooks, player props, and in-play periods you get, and
   * how much the data is delayed. You need the Starter plan or higher. Other keys get `403`:
   * `{"error":"Best lines require Starter plan or higher","upgrade_url":"/pricing/api"}`.
   *
   * `GET /api/v2/events/{eventID}/odds/best-line`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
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
      },
      options,
    );
  }

  /**
   * Get best prices by sport and date.
   *
   * Returns the best open price of every team, player, or result in one market, for all games of a
   * sport on one day. On a player prop or a team total, the over and the under of a player or team
   * share one row. With `include_all=true`, each row lists the next best prices too. Send your key
   * in the `X-TheRundown-Key` header (recommended) or as the `key` query parameter. Your plan
   * decides which sportsbooks, player props, and in-play periods you get, and how much the data is
   * delayed.
   *
   * `GET /api/v2/sports/{sportID}/odds/best-lines/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - The day, as `YYYY-MM-DD`. `offset` sets when it begins. Without `offset`, it
   *   begins at midnight UTC.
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
      },
      options,
    );
  }

  /**
   * Get fair-value consensus.
   *
   * Returns the fair value of markets with two sides, before the start of a game: each side's
   * chance of winning without the sportsbooks' margin, and the price that fits it. It's the
   * average of several sportsbooks. Exchanges don't count, but the answer shows how their prices
   * compare with it. Use it for moneylines, spreads, and totals, not for player props or team
   * totals. A sportsbook counts only if it has a price on both sides and a margin of at most 15%.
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
      },
      options,
    );
  }

  /**
   * Get event fair-value consensus.
   *
   * Returns the fair value of markets with two sides, before the start of a game: each side's
   * chance of winning without the sportsbooks' margin, and the price that fits it. It's the
   * average of several sportsbooks. Exchanges don't count, but the answer shows how their prices
   * compare with it. Use it for moneylines, spreads, and totals, not for player props or team
   * totals. A sportsbook counts only if it has a price on both sides and a margin of at most 15%.
   *
   * `GET /api/v2/events/{eventID}/odds/consensus`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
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
      },
      options,
    );
  }

  /**
   * Get fair-value consensus by sport and date.
   *
   * Returns the fair value of markets with two sides, before the start of a game: each side's
   * chance of winning without the sportsbooks' margin, and the price that fits it. It's the
   * average of several sportsbooks. Exchanges don't count, but the answer shows how their prices
   * compare with it. Use it for moneylines, spreads, and totals, not for player props or team
   * totals. A sportsbook counts only if it has a price on both sides and a margin of at most 15%.
   *
   * `GET /api/v2/sports/{sportID}/odds/consensus/{date}`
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
      },
      options,
    );
  }

  /**
   * Get +EV (positive expected value) prices by event ID.
   *
   * Pass `event_id` in the query to compare the prices for one game. A price has
   * [+EV](https://docs.therundown.io/guides/plus-ev) when it pays more than the [fair
   * odds](https://docs.therundown.io/guides/fair-value-consensus). The API ranks prices by
   * probability edge unless you set `sort=ev` for expected return or `sort=profit` for estimated
   * profit in dollars. Set `venue_type=sportsbook` for sportsbooks or `venue_type=all` to include
   * them alongside exchanges.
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
      },
      options,
    );
  }

  /**
   * Get +EV (positive expected value) prices for one event.
   *
   * Pass `eventID` in the path. You get the same +EV prices as a [request with `event_id` in the
   * query](https://docs.therundown.io/api-reference/generated/v2-odds/get-ev). A price has
   * [+EV](https://docs.therundown.io/guides/plus-ev) when it pays more than the [fair
   * odds](https://docs.therundown.io/guides/fair-value-consensus). The API ranks prices by
   * probability edge unless you set `sort=ev` for expected return or `sort=profit` for estimated
   * profit in dollars.
   *
   * `GET /api/v2/events/{eventID}/odds/dislocations`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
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
      },
      options,
    );
  }

  /**
   * Get +EV (positive expected value) prices by sport and date.
   *
   * Compare prematch prices for all games on one date. Set `offset` to choose when the day starts.
   * A price has [+EV](https://docs.therundown.io/guides/plus-ev) when it pays more than the [fair
   * odds](https://docs.therundown.io/guides/fair-value-consensus). The API ranks prices by
   * probability edge unless you set `sort=ev` for expected return or `sort=profit` for estimated
   * profit in dollars. Set `venue_type=sportsbook` for sportsbooks or `venue_type=all` to include
   * them alongside exchanges.
   *
   * `GET /api/v2/sports/{sportID}/odds/dislocations/{date}`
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
      },
      options,
    );
  }

  /**
   * Get a fixed V2 odds showcase sample.
   *
   * Returns a fixed sample: the odds of one game in the V2 format, so you can see what the API
   * has. You need a valid key (`X-TheRundown-Key` header, or the older `key` query parameter). The
   * request uses no data points, so the response has no `X-Datapoints` header. A Free key can load
   * it even after it has used up its data points for the day or the month.
   *
   * `GET /api/v2/odds/sample`
   *
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async sample(options?: RequestOptions): Promise<APIResult<OddsSampleResponse>> {
    return this.client.request<OddsSampleResponse>(
      { method: "GET", path: path`/api/v2/odds/sample` },
      options,
    );
  }

  /**
   * Get steamers.
   *
   * Returns the open prices that moved most in the last `window_minutes`. A move is the change in
   * the chance of winning that the price stands for. Send your key in the `X-TheRundown-Key`
   * header (recommended) or as the `key` query parameter. Your plan decides which sportsbooks,
   * player props, and in-play periods you get, and how much the data is delayed. Every plan can
   * use this route. Each row costs one data point. The biggest move (`move_bps`) comes first, and
   * between equal moves the newest.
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
      },
      options,
    );
  }

  /**
   * Get steamers by sport and date.
   *
   * Returns the open prices that moved most in the last `window_minutes`. A move is the change in
   * the chance of winning that the price stands for. Send your key in the `X-TheRundown-Key`
   * header (recommended) or as the `key` query parameter. Your plan decides which sportsbooks,
   * player props, and in-play periods you get, and how much the data is delayed. Every plan can
   * use this route. Each row costs one data point. The biggest move (`move_bps`) comes first, and
   * between equal moves the newest.
   *
   * `GET /api/v2/sports/{sportID}/odds/steamers/{date}`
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
      },
      options,
    );
  }

  /**
   * Get outliers.
   *
   * Shows where the open prices of one sportsbook differ from the average of the other
   * sportsbooks. Send your key in the `X-TheRundown-Key` header (recommended) or as the `key`
   * query parameter. Your plan decides which sportsbooks, player props, and in-play periods you
   * get, and how much the data is delayed. Every plan can use this route, within its history
   * window. Each row costs one data point. The average is taken from the prices as they are, with
   * the sportsbooks' margin in them.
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
      },
      options,
    );
  }

  /**
   * Get outliers by sport and date.
   *
   * Shows where the open prices of one sportsbook differ from the average of the other
   * sportsbooks. Send your key in the `X-TheRundown-Key` header (recommended) or as the `key`
   * query parameter. Your plan decides which sportsbooks, player props, and in-play periods you
   * get, and how much the data is delayed. Every plan can use this route, within its history
   * window. Each row costs one data point. The average is taken from the prices as they are, with
   * the sportsbooks' margin in them.
   *
   * `GET /api/v2/sports/{sportID}/odds/outliers/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - The day, as `YYYY-MM-DD`. `offset` sets when it begins. Without `offset`, it
   *   begins at midnight UTC.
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
      },
      options,
    );
  }

  /**
   * Find a same-book parlay price.
   *
   * Returns the combined price of a parlay at each sportsbook that has all of its legs open. It's
   * the product of the single prices. The API places no bet, and the sportsbook may not accept
   * this parlay. Send your key in the `X-TheRundown-Key` header (recommended) or as the `key`
   * query parameter. Your plan decides which sportsbooks, player props, and in-play periods you
   * get, and how much the data is delayed. Every plan can use this route. A request needs 2 to 25
   * legs. Each sportsbook in the answer costs one data point.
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
      },
      options,
    );
  }

  /**
   * Find a same-book parlay price (alias).
   *
   * Returns the combined price of a parlay at each sportsbook that has all of its legs open. It's
   * the product of the single prices. The API places no bet, and the sportsbook may not accept
   * this parlay. Send your key in the `X-TheRundown-Key` header (recommended) or as the `key`
   * query parameter. Your plan decides which sportsbooks, player props, and in-play periods you
   * get, and how much the data is delayed. Every plan can use this route. A request needs 2 to 25
   * legs. Each sportsbook in the answer costs one data point.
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
      },
      options,
    );
  }
}
