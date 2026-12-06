// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import { lastItemCursor, paginate } from "../core/pagination.js";
import type {
  ConferencesResponse,
  DivisionsResponse,
  ScheduleResponse,
  ScheduledEvent,
  SportDates,
  SportsResponse,
  TeamsResponse,
} from "../models.js";
import type { V1SportsDatesParams, V1SportsScheduleParams } from "../params.js";

/**
 * Legacy V1 sports, dates and schedules.
 *
 * Reach it as `client.v1.sports`.
 */
export class V1Sports extends APIResource {
  /**
   * List all sports.
   *
   * Lists the sport IDs and names used by the API. Use these IDs in sport-scoped paths. No API key
   * is required. This metadata response reports `X-Datapoints: 0`; authenticated requests still
   * follow account and request-rate limits.
   *
   * `GET /api/v1/sports` This call needs no API key.
   *
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async list(options?: RequestOptions): Promise<APIResult<SportsResponse>> {
    return this.client.request<SportsResponse>(
      { method: "GET", path: path`/api/v1/sports`, keyless: true, operationId: "v1GetSports" },
      options,
    );
  }

  /**
   * Get available dates for a sport.
   *
   * Lists the caller-local dates with upcoming events for one exact sport, retaining the previous
   * local date while any of its events is unfinished. Use these date values to choose a dated
   * events request. Canceled events count unless explicitly excluded. Authenticate with
   * `X-TheRundown-Key` (recommended) or the `key` query parameter. Available to API plans within
   * their allowed sportsbooks, periods, live-odds access and data-delay settings.
   *
   * `GET /api/v1/sports/{sportID}/dates`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async dates(
    sportId: number,
    params?: V1SportsDatesParams,
    options?: RequestOptions,
  ): Promise<APIResult<SportDates>> {
    return this.client.request<SportDates>(
      {
        method: "GET",
        path: path`/api/v1/sports/${sportId}/dates`,
        query: [
          ["offset", q.str(params?.offset)],
          ["format", q.str(params?.format)],
          ["exclude_canceled", q.flagTrue(params?.excludeCanceled)],
        ],
        operationId: "v1GetDatesBySport",
      },
      options,
    );
  }

  /**
   * Get teams for a sport.
   *
   * Lists normalized teams or individual competitors for one exact sport ID, with available
   * conference/division metadata. An unknown sport returns an empty teams list. Authenticate with
   * `X-TheRundown-Key` (recommended) or the `key` query parameter. Available to API plans within
   * their allowed sportsbooks, periods, live-odds access and data-delay settings. This metadata
   * response reports `X-Datapoints: 0`; authenticated requests still follow account and
   * request-rate limits.
   *
   * `GET /api/v1/sports/{sportID}/teams`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async teams(sportId: number, options?: RequestOptions): Promise<APIResult<TeamsResponse>> {
    return this.client.request<TeamsResponse>(
      {
        method: "GET",
        path: path`/api/v1/sports/${sportId}/teams`,
        operationId: "v1GetTeamsBySport",
      },
      options,
    );
  }

  /**
   * Get divisions for a sport.
   *
   * Lists the divisions defined for one sport. Use the returned division IDs to filter event
   * schedules and dated event listings. Unknown sports return an empty list. Authenticate with
   * `X-TheRundown-Key` (recommended) or the `key` query parameter. Available to API plans within
   * their allowed sportsbooks, periods, live-odds access and data-delay settings. This metadata
   * response reports `X-Datapoints: 0`; authenticated requests still follow account and
   * request-rate limits.
   *
   * `GET /api/v1/sports/{sportID}/divisions`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async divisions(
    sportId: number,
    options?: RequestOptions,
  ): Promise<APIResult<DivisionsResponse>> {
    return this.client.request<DivisionsResponse>(
      {
        method: "GET",
        path: path`/api/v1/sports/${sportId}/divisions`,
        operationId: "v1GetDivisionsBySport",
      },
      options,
    );
  }

  /**
   * Get conferences for a sport.
   *
   * Lists the conferences defined for one sport. Use the returned conference IDs to filter event
   * schedules and dated event listings. Unknown sports return an empty list. Authenticate with
   * `X-TheRundown-Key` (recommended) or the `key` query parameter. Available to API plans within
   * their allowed sportsbooks, periods, live-odds access and data-delay settings. This metadata
   * response reports `X-Datapoints: 0`; authenticated requests still follow account and
   * request-rate limits.
   *
   * `GET /api/v1/sports/{sportID}/conferences`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async conferences(
    sportId: number,
    options?: RequestOptions,
  ): Promise<APIResult<ConferencesResponse>> {
    return this.client.request<ConferencesResponse>(
      {
        method: "GET",
        path: path`/api/v1/sports/${sportId}/conferences`,
        operationId: "v1GetConferencesBySport",
      },
      options,
    );
  }

  /**
   * Get event schedule for a sport.
   *
   * Lists scheduled event metadata without sportsbook prices. Use it to discover event IDs,
   * normalized teams and start times before requesting odds. The exclusive `last_event_uuid`
   * cursor pages the schedule in event-UUID order. Without a cursor, `from` bounds start times in
   * the selected sort direction; with a cursor, the UUID bound replaces that date bound.
   * Authenticate with `X-TheRundown-Key` (recommended) or the `key` query parameter.
   *
   * `GET /api/v1/sports/{sportID}/schedule`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async schedule(
    sportId: number,
    params?: V1SportsScheduleParams,
    options?: RequestOptions,
  ): Promise<APIResult<ScheduleResponse>> {
    return this.client.request<ScheduleResponse>(
      {
        method: "GET",
        path: path`/api/v1/sports/${sportId}/schedule`,
        query: [
          ["limit", q.str(params?.limit)],
          ["season_year", q.str(params?.seasonYear)],
          ["season_type_id", q.str(params?.seasonTypeId)],
          ["from", q.date(params?.from)],
          ["team_id", q.str(params?.teamId)],
          ["last_event_uuid", q.str(params?.lastEventUuid)],
          ["sort", q.str(params?.sort)],
          ["conference_id", q.str(params?.conferenceId)],
          ["division_id", q.str(params?.divisionId)],
          ["include", q.repeat(params?.include)],
        ],
        operationId: "v1GetScheduleBySport",
      },
      options,
    );
  }

  /**
   * Iterate over every item that `schedule()` returns, following the cursor from page to page.
   *
   * Takes the same arguments as `schedule()`. Each page is one request, made when the loop reaches
   * it.
   *
   * `GET /api/v1/sports/{sportID}/schedule`
   *
   * @param sportId - Sport ID, such as 2 for NFL, 4 for NBA or 6 for NHL. The sports list returns
   *   every ID.
   * @param params - Optional query parameters.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns An async iterator over every item, fetching pages as needed.
   */
  scheduleAll(
    sportId: number,
    params?: V1SportsScheduleParams,
    options?: RequestOptions,
  ): AsyncIterableIterator<ScheduledEvent> {
    return paginate<ScheduleResponse, ScheduledEvent>(
      (cursor) => this.schedule(sportId, { ...params, lastEventUuid: cursor }, options),
      (page) => page.data.schedules ?? [],
      (page) => lastItemCursor(page.data.schedules, "event_uuid"),
      params?.lastEventUuid,
    );
  }
}
