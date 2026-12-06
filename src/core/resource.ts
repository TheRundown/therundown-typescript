import { InvalidArgumentError } from "./errors.js";
import type { QueryEntry } from "./query.js";
import type { APIResult, RequestOptions } from "./types.js";

/** One API call, ready to send. Built by the resource methods. */
export interface OperationSpec {
  readonly method: "GET" | "POST";
  /** The path with its parameters filled in and encoded. */
  readonly path: string;
  readonly query?: readonly QueryEntry[];
  /** A JSON request body. */
  readonly body?: unknown;
  /** True when the call needs no API key. */
  readonly keyless?: boolean;
  /** The operation's id in the OpenAPI file. */
  readonly operationId?: string;
}

/** Anything that can send an operation. The client implements this. */
export interface Requester {
  request<T>(spec: OperationSpec, options?: RequestOptions): Promise<APIResult<T>>;
}

/** The base of every resource class. */
export class APIResource {
  protected readonly client: Requester;

  constructor(client: Requester) {
    this.client = client;
  }
}

/**
 * Builds a request path. Each interpolated value becomes one encoded path segment, so a value
 * can never add or remove segments.
 */
export function path(strings: TemplateStringsArray, ...values: readonly unknown[]): string {
  let out = strings[0] ?? "";
  values.forEach((value, index) => {
    out += segment(value) + (strings[index + 1] ?? "");
  });
  return out;
}

function segment(value: unknown): string {
  let text: string;
  if (typeof value === "string") {
    text = value.trim();
  } else if (typeof value === "number" && Number.isFinite(value)) {
    text = String(value);
  } else {
    throw new InvalidArgumentError("a path parameter must be a string or a finite number");
  }
  if (text === "" || text === "." || text === "..") {
    throw new InvalidArgumentError("a path parameter must not be empty, '.' or '..'");
  }
  return encodeURIComponent(text);
}
