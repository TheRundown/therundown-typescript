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
   * primary endpoint for building odds screens. `main_line=true` also excludes closed prices while
   * selecting main lines. For known zero-delay access, this response's positive whole-integer
   * `meta.delta_last_id` can bootstrap `/api/v2/markets/delta` only when this response explicitly
   * reports `X-Data-Delay-Seconds: 0`.
   *
   * `GET /api/v2/sports/{sportID}/events/{date}`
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
        operationId: "v2GetEventsBySportAndDate",
      },
      options,
    );
  }

  /**
   * Get event snapshots across sports for a date.
   *
   * Returns event snapshots across the requested sports for one date, including scores, teams and
   * matching market prices. Omit sport_ids to select all game sports in the one-day window;
   * futures/competition events use the futures endpoints. The normal plan event cap applies
   * independently per sport. When truncation occurs, X-Total-Events is the combined pre-cap count
   * and X-Events-Limit is the per-sport cap. Authenticate with X-TheRundown-Key (recommended) or
   * key=.
   *
   * `GET /api/v2/sports/events/{date}`
   *
   * @param date - Caller-local calendar date, formatted YYYY-MM-DD. The offset query parameter
   *   sets the day boundary.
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
        operationId: "v2GetEventsByDate",
      },
      options,
    );
  }

  /**
   * Get a single event with markets.
   *
   * `main_line=true` also excludes closed prices while selecting main lines. Authenticate
   * server-side using X-TheRundown-Key, or the legacy key query parameter. Availability,
   * bookmaker/period filters, history depth and data delay follow the API key's plan. Returned
   * events, score/state objects and odds cells are metered; use X-Datapoints and
   * X-Datapoints-Breakdown for the actual response total.
   *
   * `GET /api/v2/events/{eventID}`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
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
        operationId: "v2GetEventByID",
      },
      options,
    );
  }

  /**
   * Get opening lines for a sport and date.
   *
   * Returns events with the earliest recorded price for each available line at each sportsbook.
   * Opening snapshots are available whenever a price has been recorded, including before, during,
   * or after an event. Authenticate server-side using X-TheRundown-Key, or the legacy key query
   * parameter. Availability, bookmaker/period filters, history depth and data delay follow the API
   * key's plan. Historical data requires Starter or higher and is constrained by the plan's
   * history window.
   *
   * `GET /api/v2/sports/{sportID}/openers/{date}`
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
        operationId: "v2GetOpenersBySportAndDate",
      },
      options,
    );
  }

  /**
   * Get closing lines for a sport and date.
   *
   * Returns events with the latest recorded price for each available line and sportsbook at or
   * before each event's scheduled start time. Before an event starts, the snapshot is provisional.
   * Period markets use the event start time as their closing cutoff. Historical-data access and
   * the event-date lookback depend on your plan. Omit `hide_closed` or use `false` to include
   * currently closed prices in completed-event snapshots. Events can be returned without prices
   * when no recorded lines match the filters.
   *
   * `GET /api/v2/sports/{sportID}/closing/{date}`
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
        operationId: "v2GetClosingBySportAndDate",
      },
      options,
    );
  }

  /**
   * Get opening prices for an event.
   *
   * Returns the earliest recorded price for each available line at each sportsbook. Opening
   * snapshots are available whenever a price has been recorded, including before, during, or after
   * an event. The response always uses an `events` array, even for one event ID. Authenticate
   * server-side using X-TheRundown-Key, or the legacy key query parameter. Availability,
   * bookmaker/period filters, history depth and data delay follow the API key's plan.
   *
   * `GET /api/v2/events/{eventID}/openers`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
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
        operationId: "v2GetEventOpeners",
      },
      options,
    );
  }

  /**
   * Get closing prices for an event.
   *
   * Returns the latest recorded price for each available line and sportsbook at or before the
   * event's scheduled start time. Before the event starts, the snapshot is provisional. Period
   * markets use the event start time as their closing cutoff. The response always uses an `events`
   * array, even for one event ID. Historical-data access and the event-date lookback depend on
   * your plan. Omit `hide_closed` or use `false` to include currently closed prices in
   * completed-event snapshots.
   *
   * `GET /api/v2/events/{eventID}/closing`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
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
        operationId: "v2GetEventClosing",
      },
      options,
    );
  }

  /**
   * Get best available line for an event.
   *
   * Returns the best available legacy moneyline, spread and total prices for one event across the
   * selected enabled sportsbooks and period. Use this one-event comparison when you do not need
   * the broader odds-analysis filters. Authenticate server-side using X-TheRundown-Key, or the
   * legacy key query parameter. Availability, bookmaker/period filters, history depth and data
   * delay follow the API key's plan. Best-line access requires Starter or higher.
   *
   * `GET /api/v2/events/{eventID}/best-line`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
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
        operationId: "v2GetBestLineByEvent",
      },
      options,
    );
  }

  /**
   * Get play-by-play for an event.
   *
   * Returns the play-by-play timeline for a live or completed event: one entry per play with
   * description, period, game clock, running score, and (as attribution rolls out) the players
   * involved. Live game state and play-by-play require an Ultra plan or higher; keys on lower
   * tiers receive a `403`. The companion `live_game_state` snapshot (current inning/quarter,
   * count, base runners, possession, and more) is embedded on live event payloads for entitled
   * keys.
   *
   * `GET /api/v2/events/{eventID}/plays`
   *
   * @param eventId - Canonical V2 event ID from the `event_id` field returned by event endpoints.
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
        operationId: "v2GetPlaysByEvent",
      },
      options,
    );
  }

  /**
   * Get event changes since a delta ID.
   *
   * Returns the changes since `last_id`, one entry per change. Each entry is a raw delta producer
   * envelope: an object with `meta` and `data`. `meta.type` names what changed, a line
   * (`moneyline`, `spread` or `total`, with live and period variants such as `moneyline_live` or
   * `spread_first_half`) or a `score`.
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
        operationId: "v2GetDelta",
      },
      options,
    );
  }
}
