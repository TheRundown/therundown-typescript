import { APIConnectionError, APIError, RateLimitError, isUsedUp } from "./errors.js";
import type { RetryOptions } from "./types.js";

/** Retry settings with every default filled in. */
export type RetryPolicy = Readonly<Required<RetryOptions>>;

export function retryPolicy(options: RetryOptions | undefined): RetryPolicy {
  return {
    initialDelayMs: options?.initialDelayMs ?? 500,
    maxDelayMs: options?.maxDelayMs ?? 8000,
    maxRetryAfterMs: options?.maxRetryAfterMs ?? 60000,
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
 */
export function retryDelayMs(error: unknown, attempt: number, policy: RetryPolicy): number | null {
  if (error instanceof APIConnectionError) {
    return backoff(attempt, policy);
  }
  if (!(error instanceof APIError)) {
    return null;
  }
  if (error instanceof RateLimitError) {
    if (isUsedUp(error)) {
      return null;
    }
  } else if (!RETRYABLE_STATUS.has(error.status)) {
    return null;
  }
  const retryAfter = error.response.retryAfter;
  if (retryAfter !== null) {
    const wait = retryAfter * 1000;
    // A little jitter so many clients told to wait one second do not all return together.
    return wait > policy.maxRetryAfterMs ? null : wait + Math.random() * 250;
  }
  return backoff(attempt, policy);
}

/** A delay that doubles with each attempt up to the maximum, spread by a quarter up and down. */
export function backoff(
  attempt: number,
  policy: Pick<RetryPolicy, "initialDelayMs" | "maxDelayMs">,
): number {
  const base = Math.min(policy.maxDelayMs, policy.initialDelayMs * 2 ** (attempt - 1));
  return base * (0.75 + Math.random() * 0.5);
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
