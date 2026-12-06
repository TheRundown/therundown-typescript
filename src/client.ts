import type { OperationSpec, Requester } from "./core/resource.js";
import { Transport } from "./core/transport.js";
import type { APIResult, ClientOptions, RequestOptions } from "./core/types.js";
import { Resources } from "./resources/index.js";
import { Streams } from "./stream/streams.js";

/**
 * The client for TheRundown sports data API.
 *
 * ```ts
 * import { TheRundown } from "therundown";
 *
 * const client = new TheRundown(); // reads THERUNDOWN_API_KEY
 * const { data } = await client.sports.list();
 * ```
 *
 * Methods are grouped by resource: `client.events`, `client.markets`, `client.odds` and so
 * on. Each resolves to `{ data, response }`. The WebSocket streams are under `client.stream`
 * and the legacy V1 API is under `client.v1`.
 */
export class TheRundown extends Resources<Transport> implements Requester {
  /** The WebSocket streams: live prices, scores, plays and statistics. */
  readonly stream: Streams;

  constructor(options: ClientOptions = {}) {
    super(new Transport(options));
    this.stream = new Streams(this.transport);
  }

  /** The API origin this client calls. */
  get baseUrl(): string {
    return this.transport.baseUrl;
  }

  /** True when the client has an API key. The key itself is never exposed. */
  get hasApiKey(): boolean {
    return this.transport.hasApiKey;
  }

  /**
   * Sends a request that has no method of its own yet. Most code should use the resource
   * methods instead.
   *
   * ```ts
   * const { data } = await client.request<{ sports: unknown[] }>({
   *   method: "GET",
   *   path: "/api/v2/sports",
   *   keyless: true,
   * });
   * ```
   */
  request<T = unknown>(spec: OperationSpec, options?: RequestOptions): Promise<APIResult<T>> {
    return this.transport.request<T>(spec, options);
  }

  /** Hides the key when the client is logged or serialised. */
  toJSON(): Record<string, unknown> {
    return {
      baseUrl: this.transport.baseUrl,
      auth: this.transport.auth,
      hasApiKey: this.transport.hasApiKey,
    };
  }
}
