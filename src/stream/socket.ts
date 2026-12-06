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
  onMessage(text: string): void;
  onClose(code: number, reason: string): void;
  onError(error: unknown): void;
  /** The server answered the upgrade with an HTTP error. Only the `ws` package reports this. */
  onUpgradeRejected(status: number, headers: Headers, body: string): void;
}

/** An open or opening socket. */
export interface SocketHandle {
  send(text: string): void;
  close(code?: number, reason?: string): void;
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

function decode(data: unknown): string | null {
  if (typeof data === "string") {
    return data;
  }
  if (data instanceof ArrayBuffer) {
    return new TextDecoder().decode(data);
  }
  if (ArrayBuffer.isView(data)) {
    return new TextDecoder().decode(data as Uint8Array);
  }
  if (Array.isArray(data)) {
    return data.map((part) => decode(part) ?? "").join("");
  }
  return null;
}

interface IncomingResponse {
  statusCode?: number;
  headers?: Record<string, string | string[] | undefined>;
  on(event: string, listener: (chunk?: unknown) => void): unknown;
}

/** Opens a socket and wires its events. Throws when the constructor itself throws. */
export function openSocket(
  implementation: SocketImplementation,
  url: string,
  headers: Record<string, string>,
  events: SocketEvents,
): SocketHandle {
  const socket: WebSocketLike =
    Object.keys(headers).length > 0
      ? new implementation.ctor(url, { headers })
      : new implementation.ctor(url);

  socket.addEventListener("open", () => events.onOpen());
  socket.addEventListener("message", (event: { data?: unknown }) => {
    const text = decode(event.data);
    if (text !== null) {
      events.onMessage(text);
    }
  });
  socket.addEventListener("close", (event: { code?: unknown; reason?: unknown }) => {
    events.onClose(
      typeof event.code === "number" ? event.code : 1006,
      typeof event.reason === "string" ? event.reason : (decode(event.reason) ?? ""),
    );
  });
  socket.addEventListener("error", (event: { error?: unknown; message?: unknown }) => {
    events.onError(event.error ?? event.message ?? event);
  });

  // The ws package reports the HTTP answer when the server refuses the upgrade.
  const on = (socket as { on?: unknown }).on;
  if (typeof on === "function") {
    on.call(socket, "unexpected-response", (_request: unknown, response: IncomingResponse) => {
      const collected = new Headers();
      for (const [name, value] of Object.entries(response.headers ?? {})) {
        if (value !== undefined) {
          collected.set(name, Array.isArray(value) ? value.join(", ") : value);
        }
      }
      let body = "";
      const decoder = new TextDecoder();
      let reported = false;
      const report = (): void => {
        if (!reported) {
          reported = true;
          events.onUpgradeRejected(response.statusCode ?? 0, collected, body);
        }
      };
      response.on("data", (chunk) => {
        if (body.length < MAX_REJECTION_BODY) {
          body += typeof chunk === "string" ? chunk : decoder.decode(chunk as Uint8Array);
        }
      });
      response.on("end", report);
      response.on("error", report);
      response.on("close", report);
    });
  }

  const terminate = (socket as { terminate?: unknown }).terminate;
  return {
    send: (text) => socket.send(text),
    close: (code, reason) => {
      try {
        socket.close(code, reason);
      } catch {
        // Already closed, or the runtime rejects the code: nothing more to do.
      }
    },
    terminate: () => {
      try {
        if (typeof terminate === "function") {
          terminate.call(socket);
        } else {
          socket.close();
        }
      } catch {
        // Already closed.
      }
    },
  };
}
