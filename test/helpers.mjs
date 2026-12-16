// Shared helpers for the test files. Not a test file itself (the runner only picks *.test.*).
import assert from "node:assert/strict";
import { TheRundown } from "../dist/esm/index.js";

export const KEY = "test-key-123";

// No test may depend on the key variables of the machine that runs it.
delete process.env.THERUNDOWN_API_KEY;
delete process.env.RUNDOWN_KEY;

/**
 * A client and the API it talks to. Request N gets answer N, and the last answer repeats. An
 * answer is `[status, body, headers]`, or an error of `fetch`, or a function of the call that
 * gives one of these.
 */
export function api(answers, options) {
  const calls = [];
  const fetch = async (url, init) => {
    const call = { url, init, headers: new Headers(init.headers) };
    calls.push(call);
    let answer = answers[Math.min(calls.length, answers.length) - 1];
    if (typeof answer === "function") {
      answer = await answer(call);
    }
    if (answer instanceof Error) {
      throw answer;
    }
    const [status, body, headers] = answer;
    const text = typeof body === "string" ? body : JSON.stringify(body);
    return new Response(text, { status, headers });
  };
  return { client: new TheRundown({ apiKey: KEY, fetch, ...options }), calls };
}

/** The path and query of each call, without the part that all of them share. */
export const paths = (calls) =>
  calls.map(({ url }) => url.replace("https://therundown.io/api/", ""));

/** The error that a promise rejects with. */
export const failure = (promise) =>
  promise.then(
    () => assert.fail("the call did not fail"),
    (error) => error,
  );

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
