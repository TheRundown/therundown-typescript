import { TheRundownError } from "../core/errors.js";

/**
 * The server closed a stream and the SDK will not reconnect: either the close reason says not
 * to (`quota_exceeded`, `account_suspended`, `credential_revoked`), reconnecting is turned off,
 * or too many attempts in a row failed.
 */
export class StreamClosedError extends TheRundownError {
  /** The WebSocket close code, or 1006 when the connection dropped without one. */
  readonly code: number;
  /** The close reason, such as `quota_exceeded:do_not_reconnect_until_reset`. */
  readonly reason: string;

  constructor(code: number, reason: string, message?: string) {
    super(
      message ??
        `The stream closed with code ${code}${reason === "" ? "" : ` (${reason})`} and will not reconnect`,
    );
    this.code = code;
    this.reason = reason;
  }
}

/** Messages arrived faster than the loop read them and the buffer filled. The stream is closed. */
export class StreamBufferOverflowError extends TheRundownError {
  /** The buffer size that was exceeded. */
  readonly limit: number;

  constructor(limit: number) {
    super(
      `More than ${limit} stream messages were waiting to be read. Read faster, filter the stream, or raise maxBufferedMessages.`,
    );
    this.limit = limit;
  }
}

/** The server refused a subscription or another action on the multiplexed stream. */
export class StreamActionError extends TheRundownError {
  /** The subscription the action was about. */
  readonly id: string | null;
  /** The server's machine-readable code, such as `forbidden` or `subscription_limit`. */
  readonly code: string | null;

  constructor(message: string, code: string | null, id: string | null) {
    super(message);
    this.code = code;
    this.id = id;
  }
}
