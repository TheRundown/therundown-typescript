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
   * Returns scheduled events and eligible V1 sportsbook lines for the requested caller-local day.
   * Scores are included in this dated response. Use `offset` to select a day boundary outside UTC.
   * Empty or unmatched sport/date filters return an empty events list. Authenticate with
   * `X-TheRundown-Key` (recommended) or the `key` query parameter. Available to API plans within
   * their allowed sportsbooks, periods, live-odds access and data-delay settings.
   *
   * `GET /api/v1/sports/{sportID}/events/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - Caller-local event date in YYYY-MM-DD form; `offset` controls the UTC day
   *   boundary.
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
        operationId: "v1GetEventsBySportAndDate",
      },
      options,
    );
  }

  /**
   * Get a single event with lines.
   *
   * Returns one event with its V1 composite sportsbook lines, score and navigation identifiers.
   * Use this when the event ID is already known; use the dated events listing to discover IDs. An
   * `event_uuid` is a different identifier and is not accepted as `eventId`. Authenticate with
   * `X-TheRundown-Key` (recommended) or the `key` query parameter. Available to API plans within
   * their allowed sportsbooks, periods, live-odds access and data-delay settings.
   *
   * `GET /api/v1/events/{eventId}`
   *
   * @param eventId - Stable event ID (`event_id`) from an event listing, not `event_uuid`.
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
        operationId: "v1GetEventByID",
      },
      options,
    );
  }

  /**
   * Get event by line ID.
   *
   * Returns the V1 event view restricted to one sportsbook line. Both the event ID and the line ID
   * must refer to that same event; a line ID is a sportsbook-specific numeric identifier, not an
   * event UUID. Authenticate with `X-TheRundown-Key` (recommended) or the `key` query parameter.
   * Available to API plans within their allowed sportsbooks, periods, live-odds access and
   * data-delay settings.
   *
   * `GET /api/v1/events/{eventId}/lines/{lineId}`
   *
   * @param eventId - Stable event ID (`event_id`) from an event listing, not `event_uuid`.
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
        operationId: "v1GetByLineID",
      },
      options,
    );
  }

  /**
   * Get opening lines for a sport and date.
   *
   * Returns the recorded opening V1 lines for events on the requested caller-local day. The
   * opening snapshot is distinct from current lines; empty or unmatched filters return an empty
   * events list. Requires Starter or higher for history access; a refusal returns
   * `{"error":"Historical data requires a Starter plan or higher","upgrade_url":"/pricing/api"}`.
   * The event date must also be within the plan history window. Authenticate with
   * `X-TheRundown-Key` (recommended) or the `key` query parameter.
   *
   * `GET /api/v1/sports/{sportID}/openers/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - Caller-local event date in YYYY-MM-DD form; `offset` controls the UTC day
   *   boundary.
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
        operationId: "v1GetOpenersBySportAndDate",
      },
      options,
    );
  }

  /**
   * Get closing lines for a sport and date.
   *
   * Returns the recorded closing V1 lines for events on the requested caller-local day. Use it for
   * the final available prices around event start, rather than current lines. Empty or unmatched
   * filters return an empty events list. Requires Starter or higher for history access; a refusal
   * returns `{"error":"Historical data requires a Starter plan or
   * higher","upgrade_url":"/pricing/api"}`. The event date must also be within the plan history
   * window.
   *
   * `GET /api/v1/sports/{sportID}/closing/{date}`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param date - Caller-local event date in YYYY-MM-DD form; `offset` controls the UTC day
   *   boundary.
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
        operationId: "v1GetClosingBySportAndDate",
      },
      options,
    );
  }

  /**
   * Get event deltas (V1 format).
   *
   * Returns current V1 event snapshots for events whose data changed after the supplied
   * event-delta cursor. Use it to keep a retained V1 event view current. The cursor must be known
   * and newer than 30 minutes; the all-zero bootstrap cursor is not accepted here. Bootstrap with
   * `/api/v1/deltaV2`, then pass each response's `meta.delta_last_id`. Over-cap results are paged
   * (up to 75 events) with a forward cursor rather than requesting an unbounded backlog.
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
        operationId: "v1GetDelta",
      },
      options,
    );
  }

  /**
   * Get event deltas (V2 format via V1 path).
   *
   * Returns V2-shaped event/score deltas through the V1 compatibility path. This is an event-delta
   * stream, not the integer-cursor market price delta feed. The all-zero cursor returns the
   * current cursor with an empty `deltas` array; subsequently pass each response's
   * `meta.delta_last_id`. Non-bootstrap cursors must be known and newer than 30 minutes.
   * Authenticate with `X-TheRundown-Key` (recommended) or the `key` query parameter.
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
        operationId: "v1GetDeltaV2",
      },
      options,
    );
  }
}
