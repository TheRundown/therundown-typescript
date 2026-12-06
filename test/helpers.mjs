// Shared helpers for the test files. Not a test file itself (the runner only picks *.test.*).
import { TheRundown } from "../dist/esm/index.js";

export const KEY = "test-key-123";
export const ENV_NAMES = ["THERUNDOWN_API_KEY", "RUNDOWN_KEY"];

/** Saves and clears both key variables. Returns a function that restores them. */
export function isolateKeyEnv(values = {}) {
  const saved = {};
  for (const name of ENV_NAMES) {
    saved[name] = process.env[name];
    delete process.env[name];
  }
  for (const [name, value] of Object.entries(values)) {
    process.env[name] = value;
  }
  return () => {
    for (const name of ENV_NAMES) {
      if (saved[name] === undefined) {
        delete process.env[name];
      } else {
        process.env[name] = saved[name];
      }
    }
  };
}

/** Runs `fn` with the key variables set to `values` (and any other one cleared), then restores. */
export async function withEnv(values, fn) {
  const restore = isolateKeyEnv(values);
  try {
    return await fn();
  } finally {
    restore();
  }
}

export function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

export function textResponse(text, status = 200, headers = {}) {
  return new Response(text, { status, headers });
}

/**
 * A fake fetch. `responder(call, index)` returns a Response (or a promise of one) and may throw.
 * Every call is recorded in `calls` as `{ url, init, headers, method, body }`.
 */
export function recorder(responder) {
  const calls = [];
  const fetch = async (url, init = {}) => {
    const call = {
      url,
      init,
      method: init.method,
      headers: new Headers(init.headers),
      body: init.body,
      parsed: new URL(url),
    };
    calls.push(call);
    return responder(call, calls.length - 1);
  };
  return { fetch, calls };
}

/** A client whose fetch answers every call with `body` (status 200 unless told otherwise). */
export function clientWith(responder, options = {}) {
  const rec = recorder(typeof responder === "function" ? responder : () => responder);
  const client = new TheRundown({ apiKey: KEY, fetch: rec.fetch, ...options });
  return { client, calls: rec.calls };
}

/** Quick retry settings so retry tests finish in a few milliseconds. */
export const FAST_RETRY = { initialDelayMs: 1, maxDelayMs: 5 };

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Polls `check` until it returns truthy or the time runs out. */
export async function waitFor(check, timeoutMs = 3000, label = "condition") {
  const start = Date.now();
  for (;;) {
    const value = await check();
    if (value) {
      return value;
    }
    if (Date.now() - start > timeoutMs) {
      throw new Error(`timed out waiting for ${label}`);
    }
    await sleep(5);
  }
}
