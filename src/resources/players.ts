// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { APIResult, RequestOptions } from "../core/types.js";
import { APIResource, path } from "../core/resource.js";
import * as q from "../core/query.js";
import type { PlayersResponse } from "../models.js";

/**
 * Players.
 *
 * Reach it as `client.players`.
 */
export class Players extends APIResource {
  /**
   * Get a player by ID.
   *
   * Returns normalized player records for a canonical player ID. The response retains the players
   * array wrapper even for a single ID; an unknown player produces an empty array. Authenticate
   * server-side using X-TheRundown-Key, or the legacy key query parameter. Availability,
   * bookmaker/period filters, history depth and data delay follow the API key's plan. This
   * endpoint consumes zero data points.
   *
   * `GET /api/v2/players/{playerID}`
   *
   * @param playerId - Canonical normalized player ID from a players response.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async get(playerId: number, options?: RequestOptions): Promise<APIResult<PlayersResponse>> {
    return this.client.request<PlayersResponse>(
      { method: "GET", path: path`/api/v2/players/${playerId}`, operationId: "v2GetPlayerByID" },
      options,
    );
  }
}
