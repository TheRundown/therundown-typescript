// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type { DateInput } from "../core/query.js";
import type { DeltasResponse, V1Event, V1EventsResponse } from "../models.js";
import type {
  V1EventsClosingParams,
  V1EventsDeltaParams,
  V1EventsDeltaV2Params,
  V1EventsGetByLineParams,
  V1EventsGetParams,
  V1EventsListParams,
  V1EventsOpenersParams,
} from "../params.js";

/**
 * Legacy V1 events with line-based odds, and V1 deltas.
 *
 * Reach it as `client.v1.events`.
 */
export class V1Events extends APIResource {
  /**
   * Get events with lines for a sport and date.
   *
   * Returns the events of one day with scores and V1 lines. V1 has fewer sportsbooks than V2,
   * above all while a game is in play. Days are UTC days unless you send `offset`. If nothing
   * matches, the `events` list is empty. Send your key in the `X-TheRundown-Key` header
   * (recommended) or as the `key` query parameter. Your plan decides which sportsbooks and periods
   * you get, whether in-play odds are included, and how much the data is delayed. The
   * `X-Datapoints` header has the number of data points that the response used.
   *
   * `GET /api/v1/sports/{sportID}/events/{date}`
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
    params?: V1EventsListParams,
    options?: RequestOptions,
  ): Promise<APIResult<V1EventsResponse>> {
    return this.client.request<V1EventsResponse>(
      {
        method: "GET",
        path: path`/api/v1/sports/${sportId}/events/${q.date(date)}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["offset", q.str(params?.offset)],
          ["conference_id", q.str(params?.conferenceId)],
          ["division_id", q.str(params?.divisionId)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["event_status", q.csv(params?.eventStatus)],
          ["exclude_status", q.csv(params?.excludeStatus)],
          ["include", q.repeat(params?.include)],
          ["market_ids", q.csv(params?.marketIds)],
        ],
      },
      options,
    );
  }

  /**
   * Get a single event with lines.
   *
   * Returns one event with its score and V1 lines. You find the event ID in the list of events for
   * a date. An `event_uuid` is a different identifier and is not accepted as `eventId`. Send your
   * key in the `X-TheRundown-Key` header (recommended) or as the `key` query parameter. Your plan
   * decides which sportsbooks and periods you get, whether in-play odds are included, and how much
   * the data is delayed. The `X-Datapoints` header has the number of data points that the response
   * used.
   *
   * `GET /api/v1/events/{eventId}`
   *
   * @param eventId - The `event_id` of the game, from any list of events. Not the `event_uuid`.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async get(
    eventId: string,
    params?: V1EventsGetParams,
    options?: RequestOptions,
  ): Promise<APIResult<V1Event>> {
    return this.client.request<V1Event>(
      {
        method: "GET",
        path: path`/api/v1/events/${eventId}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["include", q.repeat(params?.include)],
          ["market_ids", q.csv(params?.marketIds)],
        ],
      },
      options,
    );
  }

  /**
   * Get event by line ID.
   *
   * Returns the V1 event view restricted to one sportsbook line. Both the event ID and the line ID
   * must refer to that same event; a line ID is a sportsbook-specific numeric identifier, not an
   * event UUID. Send your key in the `X-TheRundown-Key` header (recommended) or as the `key` query
   * parameter. Your plan decides which sportsbooks and periods you get, whether in-play odds are
   * included, and how much the data is delayed. The `X-Datapoints` header has the number of data
   * points that the response used.
   *
   * `GET /api/v1/events/{eventId}/lines/{lineId}`
   *
   * @param eventId - The `event_id` of the game, from any list of events. Not the `event_uuid`.
   * @param lineId - Numeric line ID (`line_id`) belonging to the event and one sportsbook.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async getByLine(
    eventId: string,
    lineId: string | number,
    params?: V1EventsGetByLineParams,
    options?: RequestOptions,
  ): Promise<APIResult<V1Event>> {
    return this.client.request<V1Event>(
      {
        method: "GET",
        path: path`/api/v1/events/${eventId}/lines/${lineId}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["include", q.repeat(params?.include)],
          ["market_ids", q.csv(params?.marketIds)],
        ],
      },
      options,
    );
  }

  /**
   * Get opening lines for a sport and date.
   *
   * Returns the opening V1 lines for the events of one day, not the current ones. `offset` sets
   * the time zone of the day. If nothing matches, the `events` list is empty. You need the Starter
   * plan or higher. Other keys get `403`: `{"error":"Historical data requires a Starter plan or
   * higher","upgrade_url":"/pricing/api"}`. The date must also be within your plan's history
   * window. Send your key in the `X-TheRundown-Key` header (recommended) or as the `key` query
   * parameter.
   *
   * `GET /api/v1/sports/{sportID}/openers/{date}`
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
    params?: V1EventsOpenersParams,
    options?: RequestOptions,
  ): Promise<APIResult<V1EventsResponse>> {
    return this.client.request<V1EventsResponse>(
      {
        method: "GET",
        path: path`/api/v1/sports/${sportId}/openers/${q.date(date)}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["offset", q.str(params?.offset)],
          ["conference_id", q.str(params?.conferenceId)],
          ["division_id", q.str(params?.divisionId)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["event_status", q.csv(params?.eventStatus)],
          ["exclude_status", q.csv(params?.excludeStatus)],
          ["include", q.repeat(params?.include)],
          ["market_ids", q.csv(params?.marketIds)],
        ],
      },
      options,
    );
  }

  /**
   * Get closing lines for a sport and date.
   *
   * Returns the closing V1 lines for the events of one day. `offset` sets the time zone of the
   * day. These are the last prices of the pre-match lines. If `date_updated` is more than 15
   * minutes after `event_date`, the line can be far from the last one before the start. That is
   * common from April 2025 to June 2026: see [how to get the line before the
   * start](https://docs.therundown.io/guides/historical-odds#the-opening-and-closing-spread-and-total).
   * If nothing matches, the `events` list is empty.
   *
   * `GET /api/v1/sports/{sportID}/closing/{date}`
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
    params?: V1EventsClosingParams,
    options?: RequestOptions,
  ): Promise<APIResult<V1EventsResponse>> {
    return this.client.request<V1EventsResponse>(
      {
        method: "GET",
        path: path`/api/v1/sports/${sportId}/closing/${q.date(date)}`,
        query: [
          ["odds_format", q.str(params?.oddsFormat)],
          ["offset", q.str(params?.offset)],
          ["conference_id", q.str(params?.conferenceId)],
          ["division_id", q.str(params?.divisionId)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["event_status", q.csv(params?.eventStatus)],
          ["exclude_status", q.csv(params?.excludeStatus)],
          ["include", q.repeat(params?.include)],
          ["market_ids", q.csv(params?.marketIds)],
        ],
      },
      options,
    );
  }

  /**
   * Get event deltas (V1 format).
   *
   * Returns the V1 events that changed after your cursor, each with its current data. Use it to
   * keep the events you hold up to date. For odds, use it only without a data delay, as on Ultra
   * and above. With a delay, [load lists
   * instead](https://docs.therundown.io/guides/efficient-polling#1-fetch-the-full-snapshot). Games
   * without a V1 line are left out. With `affiliate_ids`, so are games without a line from those
   * sportsbooks, even if their score changed. The cursor must be one of ours and not older than 30
   * minutes.
   *
   * `GET /api/v1/delta`
   *
   * @param params - Query parameters. Required: `lastId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async delta(
    params: V1EventsDeltaParams,
    options?: RequestOptions,
  ): Promise<APIResult<V1EventsResponse>> {
    return this.client.request<V1EventsResponse>(
      {
        method: "GET",
        path: path`/api/v1/delta`,
        query: [
          ["last_id", q.str(params.lastId)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["sport_id", q.str(params?.sportId)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["include", q.repeat(params?.include)],
          ["affiliate_visibility_token", q.str(params?.affiliateVisibilityToken)],
        ],
      },
      options,
    );
  }

  /**
   * Get event deltas (V2 format via V1 path).
   *
   * Returns the same entries as `/api/v2/delta` through the V1 path, one per change. For odds, use
   * it only without a data delay, as on Ultra and above. With a delay, [load lists
   * instead](https://docs.therundown.io/guides/efficient-polling#1-fetch-the-full-snapshot).
   * `meta.type` names what changed: a line (`moneyline`, `spread` or `total`, with live and period
   * variants such as `moneyline_live` or `spread_first_half`), a `score`, or an `event` (a game's
   * start time or teams changed).
   *
   * `GET /api/v1/deltaV2`
   *
   * @param params - Query parameters. Required: `lastId`.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async deltaV2(
    params: V1EventsDeltaV2Params,
    options?: RequestOptions,
  ): Promise<APIResult<DeltasResponse>> {
    return this.client.request<DeltasResponse>(
      {
        method: "GET",
        path: path`/api/v1/deltaV2`,
        query: [
          ["last_id", q.str(params.lastId)],
          ["odds_format", q.str(params?.oddsFormat)],
          ["sport_id", q.str(params?.sportId)],
          ["affiliate_ids", q.csv(params?.affiliateIds)],
          ["affiliate_visibility_token", q.str(params?.affiliateVisibilityToken)],
        ],
      },
      options,
    );
  }
}
