// Generated from the OpenAPI file by codegen/generate.py. Change the generator or naming.yaml, not this file.

import type { Requester } from "../core/resource.js";
import { Sports } from "./sports.js";
import { Events } from "./events.js";
import { Markets } from "./markets.js";
import { Odds } from "./odds.js";
import { Futures } from "./futures.js";
import { Promotions } from "./promotions.js";
import { Teams } from "./teams.js";
import { Players } from "./players.js";
import { Stats } from "./stats.js";
import { Reference } from "./reference.js";
import { Public } from "./public.js";
import { V1Sports } from "./v1-sports.js";
import { V1Events } from "./v1-events.js";
import { V1Lines } from "./v1-lines.js";
import { V1Reference } from "./v1-reference.js";

export {
  Sports,
  Events,
  Markets,
  Odds,
  Futures,
  Promotions,
  Teams,
  Players,
  Stats,
  Reference,
  Public,
  V1Sports,
  V1Events,
  V1Lines,
  V1Reference,
};

/**
 * The legacy V1 API, which returns line-based odds. New integrations should use the V2 resources
 * on the client itself.
 */
export class V1 {
  /** Legacy V1 sports, dates and schedules. */
  readonly sports: V1Sports;
  /** Legacy V1 events with line-based odds, and V1 deltas. */
  readonly events: V1Events;
  /** Legacy V1 line history and best lines. */
  readonly lines: V1Lines;
  /** Legacy V1 reference data. */
  readonly reference: V1Reference;

  constructor(client: Requester) {
    this.sports = new V1Sports(client);
    this.events = new V1Events(client);
    this.lines = new V1Lines(client);
    this.reference = new V1Reference(client);
  }
}

/** Every resource of the API. The client extends this class. */
export class Resources<R extends Requester = Requester> {
  /** Sends the requests. */
  protected readonly transport: R;
  /** Sports, the dates that have events, and each sport's teams, divisions and conferences. */
  readonly sports: Sports;
  /**
   * Events with their markets and prices, opening and closing lines, play-by-play and event
   * deltas.
   */
  readonly events: Events;
  /**
   * Market definitions, the markets available for a date or an event, price history and market
   * deltas.
   */
  readonly markets: Markets;
  /**
   * Derived odds views: best price, consensus, dislocations, steamers, outliers, sample showcase
   * and same-book parlay prices.
   */
  readonly odds: Odds;
  /** Futures and outright competitions such as championship and tournament winners. */
  readonly futures: Futures;
  /** Sportsbook promotions such as boosts. */
  readonly promotions: Promotions;
  /** A team, its players and its season statistics. */
  readonly teams: Teams;
  /** Players. */
  readonly players: Players;
  /** Statistic definitions and box-score statistics for an event. */
  readonly stats: Stats;
  /** Reference data: sportsbooks and season types. */
  readonly reference: Reference;
  /** Keyless, delayed odds and schedules. These calls need no API key. */
  readonly public: Public;
  /** The legacy V1 API. */
  readonly v1: V1;

  constructor(transport: R) {
    this.transport = transport;
    this.sports = new Sports(transport);
    this.events = new Events(transport);
    this.markets = new Markets(transport);
    this.odds = new Odds(transport);
    this.futures = new Futures(transport);
    this.promotions = new Promotions(transport);
    this.teams = new Teams(transport);
    this.players = new Players(transport);
    this.stats = new Stats(transport);
    this.reference = new Reference(transport);
    this.public = new Public(transport);
    this.v1 = new V1(transport);
  }
}
