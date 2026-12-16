// The server that the stream tests play. Not a test file itself.
import assert from "node:assert/strict";
import { on, once } from "node:events";
import { createServer } from "node:http";
import nodeTest from "node:test";
import { WebSocket, WebSocketServer } from "ws";
import { TheRundown } from "../dist/esm/index.js";
import { KEY } from "./helpers.mjs";

export const FAST = { initialDelayMs: 5, maxDelayMs: 20 };
export const HEARTBEAT = { meta: { type: "heartbeat" }, data: {} };
export const DONE = { value: undefined, done: true };

/** A test that is stuck fails, and does not hold up the run. */
export const test = (name, run) => nodeTest(name, { timeout: 10000 }, run);

/** A message of the markets stream that carries a number. */
export const price = (id) => ({ meta: { type: "market_price" }, data: { id } });

/** The numbers of the next messages. */
export async function read(stream, count) {
  const ids = [];
  while (ids.length < count) {
    const { value, done } = await stream.next();
    assert.equal(done, false);
    ids.push(value.data.id);
  }
  return ids;
}

/** Like a standard WebSocket, it does not tell why the server refused it. */
export class Quiet extends WebSocket {
  on(name, listener) {
    return name === "unexpected-response" ? this : super.on(name, listener);
  }
}

/** What a stream can run on: the ws package is the default, and Node.js 22 has its own. */
export const SOCKETS = [
  ["ws", undefined],
  ["a quiet WebSocket", Quiet],
  ["the built-in WebSocket", globalThis.WebSocket],
].filter(([name, Socket]) => name === "ws" || Socket !== undefined);

/** One connection of a stream, as the server sees it. */
class Connection {
  constructor(ws) {
    this.ws = ws;
    this.received = on(ws, "message");
    /** The close code, once the connection has ended. */
    this.closed = once(ws, "close").then(([code]) => code);
  }

  send(...frames) {
    for (const frame of frames) {
      this.ws.send(frame?.constructor === Object ? JSON.stringify(frame) : frame);
    }
  }

  /** Sends frames, and waits until the stream has them. */
  async deliver(...frames) {
    this.send(...frames);
    this.ws.ping();
    await once(this.ws, "pong");
  }

  /** The next action the client sends. */
  async next() {
    const { value } = await this.received.next();
    return JSON.parse(value[0]);
  }
}

/** A server on 127.0.0.1. The test takes each connection and plays the server. */
export async function serve(t) {
  const server = {
    requests: [],
    /**
     * What the next handshakes get: nothing to connect, "drop" to lose the connection,
     * "silence" to wait for ever, the status, body and headers of a refusal, or a function
     * that writes the answer.
     */
    refusals: [],
    /** What a plain GET gets. Like the API, it repeats the last refusal. */
    answer: undefined,

    /** Starts a stream with these options and parameters, and options of the client. */
    start(name, options, params, client) {
      const { stream } = new TheRundown({ apiKey: KEY, baseUrl, ...client });
      streams.push(name === "multiplexed" ? stream[name](options) : stream[name](params, options));
      return streams.at(-1);
    },

    /** Opens a stream. Gives it, its connection and the list of what `onClose` gets. */
    async open(name, options) {
      const closes = [];
      const onClose = (info) => closes.push(info);
      const stream = server.start(name, { reconnect: FAST, onClose, ...options });
      await stream.opened();
      return { stream, conn: await server.next(), closes };
    },

    /** The next connection that opens. */
    async next() {
      const { value } = await connections.next();
      return value[0].connection;
    },
  };
  const streams = [];
  const http = createServer(async (request, response) => {
    server.requests.push(request);
    const [status, body, headers] = await server.answer;
    response.writeHead(status, headers).end(JSON.stringify(body));
  });
  const verifyClient = ({ req }, done) => {
    server.requests.push(req);
    const refusal = server.refusals.shift();
    if (refusal === undefined) {
      done(true);
    } else if (refusal === "drop") {
      req.socket.destroy();
    } else if (typeof refusal === "function") {
      refusal(req.socket);
    } else if (refusal !== "silence") {
      const [status, body, headers] = (server.answer = refusal);
      done(false, status, JSON.stringify(body), headers);
    }
  };
  const wss = new WebSocketServer({ server: http, verifyClient });
  wss.on("connection", (ws) => Object.assign(ws, { connection: new Connection(ws) }));
  const connections = on(wss, "connection");
  await new Promise((resolve) => http.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${http.address().port}`;
  t.after(() => {
    for (const stream of streams) {
      stream.close();
    }
    for (const ws of wss.clients) {
      ws.terminate();
    }
    http.closeAllConnections();
    http.close();
  });
  return server;
}
