import { APIConnectionError, APIError, RateLimitError } from "./errors.js";
import type { RetryOptions } from "./types.js";

/** Retry settings with every default filled in. */
export interface RetryPolicy {
  readonly initialDelayMs: number;
  readonly maxDelayMs: number;
  readonly maxRetryAfterMs: number;
}

export const DEFAULT_RETRY: RetryPolicy = {
  initialDelayMs: 500,
  maxDelayMs: 8000,
  maxRetryAfterMs: 60000,
};

export function retryPolicy(options: RetryOptions | undefined): RetryPolicy {
  return {
    initialDelayMs: options?.initialDelayMs ?? DEFAULT_RETRY.initialDelayMs,
    maxDelayMs: options?.maxDelayMs ?? DEFAULT_RETRY.maxDelayMs,
    maxRetryAfterMs: options?.maxRetryAfterMs ?? DEFAULT_RETRY.maxRetryAfterMs,
  };
}

const RETRYABLE_STATUS = new Set([408, 500, 502, 503, 504]);

/**
 * The wait before the next attempt, in milliseconds, or null when the error must not be retried.
 *
 * Retried: connection errors and timeouts; 408, 500, 502, 503 and 504; and a 429 unless it
 * reports a daily or monthly data point limit or asks for a wait longer than
 * `maxRetryAfterMs`. A `Retry-After` header sets the wait. Otherwise the wait doubles from
 * `initialDelayMs` up to `maxDelayMs`, with jitter.
 *
 * @param attempt - The number of the attempt that just failed, starting at 1.
 * @param random - A value in [0, 1), injectable for tests.
 */
export function retryDelayMs(
  error: unknown,
  attempt: number,
  policy: RetryPolicy,
  random: number = Math.random(),
): number | null {
  if (error instanceof APIConnectionError) {
    return backoff(attempt, policy, random);
  }
  if (!(error instanceof APIError)) {
    return null;
  }
  if (error instanceof RateLimitError) {
    if (error.limitType === "daily" || error.limitType === "monthly") {
      return null;
    }
  } else if (!RETRYABLE_STATUS.has(error.status)) {
    return null;
  }
  const retryAfter = error.response.retryAfter;
  if (retryAfter !== null) {
    const wait = retryAfter * 1000;
    // A little jitter so many clients told to wait one second do not all return together.
    return wait > policy.maxRetryAfterMs ? null : wait + random * 250;
  }
  return backoff(attempt, policy, random);
}

/** A delay that doubles with each attempt up to the maximum, spread by a quarter up and down. */
export function backoff(
  attempt: number,
  policy: Pick<RetryPolicy, "initialDelayMs" | "maxDelayMs">,
  random: number,
): number {
  const base = Math.min(policy.maxDelayMs, policy.initialDelayMs * 2 ** (attempt - 1));
  return base * (0.75 + random * 0.5);
}

/** Waits `ms` milliseconds. An abort of `signal` ends the wait and rejects with its reason. */
export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const onAbort = (): void => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}
