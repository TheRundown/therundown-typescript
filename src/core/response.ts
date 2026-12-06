import type { ResponseInfo } from "./types.js";

const INTEGER = /^-?[0-9]+$/;
const SECONDS = /^[0-9]+(\.[0-9]+)?$/;
// Every HTTP-date names its month. Date.parse alone also accepts strings such as "-3".
const HTTP_DATE_MONTH = /(^|[^a-z])(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)([^a-z]|$)/i;

function text(headers: Headers, name: string): string | null {
  const value = headers.get(name);
  if (value === null) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function integer(headers: Headers, name: string): number | null {
  const value = text(headers, name);
  return value !== null && INTEGER.test(value) ? Number(value) : null;
}

/**
 * Reads `Retry-After`: a number of seconds, or an HTTP date turned into the seconds from now
 * until then (never below 0). Anything else is null.
 */
export function parseRetryAfter(value: string | null, now: number = Date.now()): number | null {
  if (value === null) {
    return null;
  }
  const trimmed = value.trim();
  if (SECONDS.test(trimmed)) {
    return Number.parseFloat(trimmed);
  }
  const time = HTTP_DATE_MONTH.test(trimmed) ? Date.parse(trimmed) : Number.NaN;
  return Number.isNaN(time) ? null : Math.max(0, (time - now) / 1000);
}

/** Builds the response details from a status and headers. */
export function responseInfo(status: number, headers: Headers, retries: number): ResponseInfo {
  return Object.freeze({
    status,
    headers,
    requestId: text(headers, "X-Request-Id") ?? text(headers, "CF-Ray"),
    retries,
    datapoints: integer(headers, "X-Datapoints"),
    datapointsUsed: integer(headers, "X-Datapoints-Used"),
    datapointsRemaining: integer(headers, "X-Datapoints-Remaining"),
    datapointsLimit: integer(headers, "X-Datapoints-Limit"),
    datapointsPeriod: text(headers, "X-Datapoints-Period"),
    datapointsReset: text(headers, "X-Datapoints-Reset"),
    tier: text(headers, "X-Tier"),
    rateLimit: integer(headers, "X-Rate-Limit"),
    dataDelaySeconds: integer(headers, "X-Data-Delay-Seconds"),
    retryAfter: parseRetryAfter(headers.get("Retry-After")),
  });
}
