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
   * Returns one player, inside a `players` array. An unknown ID gives an empty array. Call the API
   * from your server, with your key in the `X-TheRundown-Key` header. The older `key` query
   * parameter works too. This request uses no data points.
   *
   * `GET /api/v2/players/{playerID}`
   *
   * @param playerId - The player's ID, from a list of players.
   * @param options - Per-call options: `signal`, `timeoutMs`, `maxRetries`, `headers`.
   * @returns `{ data, response }`: the parsed body and the response details (status, headers,
   *   usage).
   */
  async get(playerId: number, options?: RequestOptions): Promise<APIResult<PlayersResponse>> {
    return this.client.request<PlayersResponse>(
      { method: "GET", path: path`/api/v2/players/${playerId}` },
      options,
    );
  }
}
