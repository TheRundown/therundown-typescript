// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type { DateInput } from "../core/query.js";
import type { BestLineResponse, DeltasResponse, EventsResponse, PlaysResponse } from "../models.js";
import type {
  EventsBestLineParams,
  EventsClosingForEventParams,
  EventsClosingParams,
  EventsDeltaParams,
  EventsGetParams,
  EventsListByDateParams,
  EventsListParams,
  EventsOpenersForEventParams,
  EventsOpenersParams,
  EventsPlaysParams,
} from "../params.js";

/**
 * Events with their markets and prices, opening and closing lines, play-by-play and event deltas.
 *
 * Reach it as `client.events`.
 */
export class Events extends APIResource {
  /**
   * Get events with markets for a sport and date.
   *
   * Returns events with full market/odds data for the specified sport and date. This is the
   * primary endpoint for building odds screens. For several sports on one date, send one request
   * to `GET /api/v2/sports/events/{date}` with `sport_ids` and `main_line=true` instead of one
   * request per sport. Every plan limits the requests per second, and a Free key can send one.
   *
   * `GET /api/v2/sports/{sportID}/events/{date}`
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
  async list(
    sportId: number,
    date: DateInput,
    params?: EventsListParams,
    options?: RequestOptions,
  ): Promise<APIResult<EventsResponse>> {
    return this.client.request<EventsResponse>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/events/${q.date(date)}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["offset", q.str(params?.offset)],
          ["market_ids", q.csv(params?.marketIds)],
          ["participant_ids", q.csv(params?.participantIds)],
          ["participant_type", q.str(params?.participantType)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["main_line", q.bool(params?.mainLine)],
          ["hide_closed", q.bool(params?.hideClosed)],
          ["hide_no_markets", q.bool(params?.hideNoMarkets)],
          ["event_status", q.csv(params?.eventStatus)],
          ["exclude_status", q.csv(params?.excludeStatus)],
          ["line_scope", q.str(params?.lineScope)],
          ["include_live", q.bool(params?.includeLive)],
          ["include", q.repeat(params?.include)],
        ],
      },
      options,
    );
  }

  /**
   * Get event snapshots across sports for a date.
   *
   * Returns the events of several sports for one date, with teams, scores, and prices. Name the
   * sports, markets and books you need with sport_ids, market_ids and affiliate_ids: without these
   * filters a busy day can return several megabytes and take more than 10 seconds. Set
   * main_line=true unless you need alternate lines, which can be most of the data points. For a
   * finished day, set line_scope=main and include_live=false instead, because main_line=true
   * leaves out closed prices.
   *
   * `GET /api/v2/sports/events/{date}`
   *
   * @param date - The day, as `YYYY-MM-DD`. `offset` sets when it begins. Without `offset`, it
   *   begins at midnight UTC.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async listByDate(
    date: DateInput,
    params?: EventsListByDateParams,
    options?: RequestOptions,
  ): Promise<APIResult<EventsResponse>> {
    return this.client.request<EventsResponse>(
      {
        method: "GET",
        path: path`/api/v2/sports/events/${q.date(date)}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["sport_ids", q.csv(params?.sportIds)],
          ["offset", q.str(params?.offset)],
          ["market_ids", q.csv(params?.marketIds)],
          ["participant_ids", q.csv(params?.participantIds)],
          ["participant_type", q.str(params?.participantType)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["main_line", q.bool(params?.mainLine)],
          ["hide_closed", q.bool(params?.hideClosed)],
          ["hide_no_markets", q.bool(params?.hideNoMarkets)],
          ["event_status", q.csv(params?.eventStatus)],
          ["exclude_status", q.csv(params?.excludeStatus)],
          ["line_scope", q.str(params?.lineScope)],
          ["include_live", q.bool(params?.includeLive)],
          ["include", q.repeat(params?.include)],
        ],
      },
      options,
    );
  }

  /**
   * Get a single event with markets.
   *
   * Returns one event with teams, score, and prices. `main_line=true` returns only main lines and
   * leaves out closed prices. Call the API from your server, with your key in the
   * `X-TheRundown-Key` header. The older `key` query parameter works too. Your plan decides which
   * sportsbooks, markets, and periods you get, and how much the data is delayed. Each event costs
   * two data points (three with `live_game_state`) and each price one. The `X-Datapoints` header
   * has the total, `X-Datapoints-Breakdown` the parts.
   *
   * `GET /api/v2/events/{eventID}`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async get(
    eventId: string,
    params?: EventsGetParams,
    options?: RequestOptions,
  ): Promise<APIResult<EventsResponse>> {
    return this.client.request<EventsResponse>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_ids", q.csv(params?.marketIds)],
          ["participant_ids", q.csv(params?.participantIds)],
          ["participant_type", q.str(params?.participantType)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["main_line", q.bool(params?.mainLine)],
          ["hide_closed", q.bool(params?.hideClosed)],
          ["line_scope", q.str(params?.lineScope)],
          ["include_live", q.bool(params?.includeLive)],
        ],
      },
      options,
    );
  }

  /**
   * Get opening lines for a sport and date.
   *
   * Returns events with the earliest recorded price for each available line at each sportsbook.
   * Opening snapshots are available whenever a price has been recorded, including before, during,
   * or after an event. Call the API from your server, with your key in the `X-TheRundown-Key`
   * header. The older `key` query parameter works too. You need the Starter plan or higher, and
   * your plan decides how far back you can go. Each event costs two data points (three with
   * `live_game_state`) and each price one.
   *
   * `GET /api/v2/sports/{sportID}/openers/{date}`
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
  async openers(
    sportId: number,
    date: DateInput,
    params?: EventsOpenersParams,
    options?: RequestOptions,
  ): Promise<APIResult<EventsResponse>> {
    return this.client.request<EventsResponse>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/openers/${q.date(date)}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["offset", q.str(params?.offset)],
          ["market_ids", q.csv(params?.marketIds)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["main_line", q.bool(params?.mainLine)],
          ["event_status", q.csv(params?.eventStatus)],
          ["exclude_status", q.csv(params?.excludeStatus)],
          ["hide_closed", q.bool(params?.hideClosed)],
        ],
      },
      options,
    );
  }

  /**
   * Get closing lines for a sport and date.
   *
   * Returns events with the latest recorded price for each available line and sportsbook at or
   * before each event's scheduled start time. Before an event starts, the prices can still change.
   * Period markets use the event start time as their closing cutoff. Omit `hide_closed` or use
   * `false` to include currently closed prices in completed-event snapshots. Events can be
   * returned without prices when no recorded lines match the filters.
   *
   * `GET /api/v2/sports/{sportID}/closing/{date}`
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
  async closing(
    sportId: number,
    date: DateInput,
    params?: EventsClosingParams,
    options?: RequestOptions,
  ): Promise<APIResult<EventsResponse>> {
    return this.client.request<EventsResponse>(
      {
        method: "GET",
        path: path`/api/v2/sports/${sportId}/closing/${q.date(date)}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["offset", q.str(params?.offset)],
          ["market_ids", q.csv(params?.marketIds)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["main_line", q.bool(params?.mainLine)],
          ["event_status", q.csv(params?.eventStatus)],
          ["exclude_status", q.csv(params?.excludeStatus)],
          ["hide_closed", q.bool(params?.hideClosed)],
        ],
      },
      options,
    );
  }

  /**
   * Get opening prices for an event.
   *
   * Returns the earliest recorded price for each available line at each sportsbook. Opening
   * snapshots are available whenever a price has been recorded, including before, during, or after
   * an event. The response always uses an `events` array, even for one event ID. Call the API from
   * your server, with your key in the `X-TheRundown-Key` header. The older `key` query parameter
   * works too. You need the Starter plan or higher, and your plan decides how far back you can go.
   *
   * `GET /api/v2/events/{eventID}/openers`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async openersForEvent(
    eventId: string,
    params?: EventsOpenersForEventParams,
    options?: RequestOptions,
  ): Promise<APIResult<EventsResponse>> {
    return this.client.request<EventsResponse>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/openers`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_ids", q.csv(params?.marketIds)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["main_line", q.bool(params?.mainLine)],
          ["hide_closed", q.bool(params?.hideClosed)],
        ],
      },
      options,
    );
  }

  /**
   * Get closing prices for an event.
   *
   * Returns the latest recorded price for each available line and sportsbook at or before the
   * event's scheduled start time. Before the event starts, the prices can still change. Period
   * markets use the event start time as their closing cutoff. The response always uses an `events`
   * array, even for one event ID. Omit `hide_closed` or use `false` to include currently closed
   * prices in completed-event snapshots. The event can be returned without prices when no recorded
   * lines match the filters.
   *
   * `GET /api/v2/events/{eventID}/closing`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async closingForEvent(
    eventId: string,
    params?: EventsClosingForEventParams,
    options?: RequestOptions,
  ): Promise<APIResult<EventsResponse>> {
    return this.client.request<EventsResponse>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/closing`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["market_ids", q.csv(params?.marketIds)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["main_line", q.bool(params?.mainLine)],
          ["hide_closed", q.bool(params?.hideClosed)],
        ],
      },
      options,
    );
  }

  /**
   * Get best available line for an event.
   *
   * Returns the best moneyline, spread, and total of one event among the sportsbooks and the
   * period that you choose. The lines come in V1 format. For the spread and the total, it compares
   * each sportsbook's main line, the number before the price; an alternate line counts only when
   * its sportsbook has no open main line. During a game, that can happen for a few seconds, and
   * the answer can then name a line far from the others. A market is left out when no selected
   * sportsbook has an open line for it.
   *
   * `GET /api/v2/events/{eventID}/best-line`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async bestLine(
    eventId: string,
    params?: EventsBestLineParams,
    options?: RequestOptions,
  ): Promise<APIResult<BestLineResponse>> {
    return this.client.request<BestLineResponse>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/best-line`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["period", q.str(params?.period)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
        ],
      },
      options,
    );
  }

  /**
   * Get play-by-play for an event.
   *
   * Returns the play-by-play timeline for a live or completed event: one entry per play with the
   * description, period, game clock, running score and, once confirmed, the players involved. Live
   * game state and play-by-play require an Ultra plan or higher; keys on lower tiers receive a
   * `403`. The companion `live_game_state` snapshot (current inning/quarter, count, base runners,
   * possession, and more) is embedded on live event payloads for entitled keys.
   *
   * `GET /api/v2/events/{eventID}/plays`
   *
   * @param eventId - The `event_id` of the game, from any list of events.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async plays(
    eventId: string,
    params?: EventsPlaysParams,
    options?: RequestOptions,
  ): Promise<APIResult<PlaysResponse>> {
    return this.client.request<PlaysResponse>(
      {
        method: "GET",
        path: path`/api/v2/events/${eventId}/plays`,
        query: [
          ["limit", q.str(params?.limit)],
          ["before_sequence", q.str(params?.beforeSequence)],
          ["after_sequence", q.str(params?.afterSequence)],
        ],
      },
      options,
    );
  }

  /**
   * Get event changes since a delta ID.
   *
   * Returns the changes since `last_id`, one entry per change. For odds, use it only without a
   * data delay, as on Ultra and above. With a delay, [load lists
   * instead](https://docs.therundown.io/guides/efficient-polling#1-fetch-the-full-snapshot). Each
   * entry is an object with `meta` and `data`. `meta.type` names what changed: a line
   * (`moneyline`, `spread` or `total`, with live and period variants such as `moneyline_live` or
   * `spread_first_half`), a `score`, or an `event` (a game's start time or teams changed).
   *
   * `GET /api/v2/delta`
   *
   * @param params - Query parameters. Required: `lastId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async delta(
    params: EventsDeltaParams,
    options?: RequestOptions,
  ): Promise<APIResult<DeltasResponse>> {
    return this.client.request<DeltasResponse>(
      {
        method: "GET",
        path: path`/api/v2/delta`,
        query: [
          ["last_id", q.str(params.lastId)],
          ["sport_id", q.str(params?.sportId)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["affiliate_visibility_token", q.str(params?.affiliateVisibilityToken)],
        ],
      },
      options,
    );
  }
}
