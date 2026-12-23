import { TheRundownError } from "../core/errors.js";
import type { WebSocketConstructor, WebSocketLike } from "./types.js";

/** Where a WebSocket constructor came from, which decides what it can do. */
export type SocketKind = "custom" | "ws" | "standard";

export interface SocketImplementation {
  readonly ctor: WebSocketConstructor;
  readonly kind: SocketKind;
}

/** What the stream needs to hear from a socket. */
export interface SocketEvents {
  onOpen(): void;
  /** A frame: text, or the bytes of a text. */
  onMessage(data: unknown): void;
  onClose(code: number, reason: string): void;
  onError(error: unknown): void;
  /** The server answered the upgrade with an HTTP error. Only the `ws` package reports this. */
  onUpgradeRejected(status: number, headers: Headers, body: string): void;
}

/** An open or opening socket. */
export interface SocketHandle {
  send(text: string): void;
  /** Starts the closing handshake, with code 1000. */
  close(): void;
  /** Drops the connection at once, without the closing handshake where the socket allows it. */
  terminate(): void;
}

const MAX_REJECTION_BODY = 64 * 1024;

function inNode(): boolean {
  const versions = (globalThis as { process?: { versions?: { node?: string } } }).process?.versions;
  return typeof versions?.node === "string";
}

/** True in a browser page or worker, where a WebSocket cannot send request headers. */
export function inBrowser(): boolean {
  const scope = globalThis as { document?: unknown; importScripts?: unknown };
  return scope.document !== undefined || typeof scope.importScripts === "function";
}

let cached: Promise<SocketImplementation> | undefined;

/**
 * Finds a WebSocket constructor: the one passed in, else the `ws` package on Node.js when it is
 * installed, else the standard `WebSocket` of the runtime.
 */
export function resolveWebSocket(custom?: WebSocketConstructor): Promise<SocketImplementation> {
  if (custom !== undefined) {
    return Promise.resolve({ ctor: custom, kind: "custom" });
  }
  cached ??= findWebSocket();
  return cached;
}

async function findWebSocket(): Promise<SocketImplementation> {
  if (inNode()) {
    try {
      // A variable keeps bundlers from trying to include this optional package.
      const name = "ws";
      const loaded = (await import(/* webpackIgnore: true */ /* @vite-ignore */ name)) as {
        WebSocket?: WebSocketConstructor;
        default?: WebSocketConstructor & { WebSocket?: WebSocketConstructor };
      };
      const ctor = loaded.WebSocket ?? loaded.default?.WebSocket ?? loaded.default;
      if (typeof ctor === "function") {
        return { ctor, kind: "ws" };
      }
    } catch {
      // Not installed: fall through to the standard WebSocket.
    }
  }
  const standard = (globalThis as { WebSocket?: WebSocketConstructor }).WebSocket;
  if (typeof standard === "function") {
    return { ctor: standard, kind: "standard" };
  }
  throw new TheRundownError(
    "No WebSocket implementation was found. On Node.js 18 and 20, install the ws package (npm install ws), or pass a WebSocket constructor in the stream options.",
  );
}

/** The part of an `http.IncomingMessage` that is read here. */
interface IncomingResponse {
  readonly statusCode: number;
  readonly headers: Readonly<Record<string, string | string[]>>;
  setEncoding(encoding: "utf8"): void;
  on(event: "data", listener: (text: string) => void): void;
  on(event: "error" | "close", listener: () => void): void;
}

/** Opens a socket and wires its events. Throws when the constructor itself throws. */
export function openSocket(
  implementation: SocketImplementation,
  url: string,
  headers: Record<string, string>,
  events: SocketEvents,
): SocketHandle {
  const { ctor, kind } = implementation;
  let socket: WebSocketLike;
  if (kind === "ws") {
    // By default ws asks for compressed messages. It unpacks them slowly, so on a large stream the
    // updates could come later and later, without an error.
    socket = new ctor(url, { headers, perMessageDeflate: false });
  } else if (Object.keys(headers).length > 0) {
    socket = new ctor(url, { headers });
  } else {
    socket = new ctor(url);
  }

  socket.addEventListener("open", () => events.onOpen());
  socket.addEventListener("message", (event: { data?: unknown }) => events.onMessage(event.data));
  socket.addEventListener("close", (event: { code?: unknown; reason?: unknown }) => {
    events.onClose(typeof event.code === "number" ? event.code : 1006, String(event.reason ?? ""));
  });
  socket.addEventListener("error", (event: { error?: unknown; message?: unknown }) => {
    events.onError(event.error ?? event.message ?? event);
  });

  // The ws package reports the HTTP answer when the server refuses the upgrade.
  const on = (socket as { on?: unknown }).on;
  if (typeof on === "function") {
    on.call(socket, "unexpected-response", (_request: unknown, response: IncomingResponse) => {
      const answered = new Headers();
      for (const [name, value] of Object.entries(response.headers)) {
        answered.set(name, [value].flat().join(", "));
      }
      let body = "";
      response.setEncoding("utf8");
      response.on("data", (text) => {
        if (body.length < MAX_REJECTION_BODY) {
          body += text;
        }
      });
      // An answer that breaks off is reported too: after the error comes the close.
      response.on("error", () => {});
      response.on("close", () => events.onUpgradeRejected(response.statusCode, answered, body));
    });
  }

  const terminate = (socket as { terminate?: unknown }).terminate;
  const unlessClosed = (end: () => void) => (): void => {
    try {
      end();
    } catch {
      // Already closed.
    }
  };
  return {
    send: (text) => socket.send(text),
    close: unlessClosed(() => socket.close(1000)),
    terminate: unlessClosed(() =>
      typeof terminate === "function" ? terminate.call(socket) : socket.close(),
    ),
  };
}
