import { InvalidArgumentError } from "./errors.js";

/** One id, a list of ids, or a ready comma-separated string such as `"1,2,3"`. */
export type IdList = number | string | readonly (number | string)[];

/** One value, a list of values, or a ready comma-separated string. */
export type StringList = string | readonly string[];

/** A calendar date: a `YYYY-MM-DD` string, or a `Date` whose UTC day is used. */
export type DateInput = string | Date;

/** A point in time: an RFC 3339 string, or a `Date`. */
export type DateTimeInput = string | Date;

/** One query entry: a name and its value, values, or nothing. */
export type QueryEntry = readonly [string, string | readonly string[] | undefined];

function scalar(name: string, value: unknown): string {
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }
  throw new InvalidArgumentError(`${name} must be a string or a finite number`);
}

/** A list sent as one comma-separated value. An empty list is rejected so it cannot widen a query. */
export function csv(value: IdList | StringList | null | undefined): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) {
      throw new InvalidArgumentError(
        "a list parameter must not be empty: leave it out to apply no filter",
      );
    }
    return value.map((item) => scalar("a list item", item)).join(",");
  }
  return scalar("a list parameter", value);
}

/** A list sent as a repeated parameter: `include=teams&include=all_periods`. */
export function repeat(value: string | readonly string[] | null | undefined): string[] | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  const items = Array.isArray(value) ? value : [value];
  return items.map((item) => scalar("a list item", item));
}

/** A boolean sent as `true` or `false`. */
export function bool(value: boolean | null | undefined): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value !== "boolean") {
    throw new InvalidArgumentError("a boolean parameter must be true or false");
  }
  return value ? "true" : "false";
}

/** A boolean sent as `1` or `0`. */
export function flag01(value: boolean | null | undefined): string | undefined {
  const text = bool(value);
  return text === undefined ? undefined : text === "true" ? "1" : "0";
}

/** A switch the API reads only when it is `true`; `false` sends nothing. */
export function flagTrue(value: boolean | null | undefined): string | undefined {
  return bool(value) === "true" ? "true" : undefined;
}

/** A calendar date as `YYYY-MM-DD`. A `Date` gives its UTC day. */
export function date(value: DateInput): string;
export function date(value: DateInput | null | undefined): string | undefined;
export function date(value: DateInput | null | undefined): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new InvalidArgumentError("a date parameter is an invalid Date");
    }
    return value.toISOString().slice(0, 10);
  }
  return scalar("a date parameter", value);
}

/** A point in time as an RFC 3339 string. */
export function dateTime(value: DateTimeInput | null | undefined): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new InvalidArgumentError("a time parameter is an invalid Date");
    }
    return value.toISOString();
  }
  return scalar("a time parameter", value);
}

/** Any other parameter, sent as text. */
export function str(value: string | number | boolean | null | undefined): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  return scalar("a parameter", value);
}

/** Builds the query string from entries, in order, leaving out anything undefined. */
export function encodeQuery(entries: readonly QueryEntry[]): string {
  const search = new URLSearchParams();
  for (const [name, value] of entries) {
    if (value === undefined) {
      continue;
    }
    if (typeof value === "string") {
      search.append(name, value);
    } else {
      for (const item of value) {
        search.append(name, item);
      }
    }
  }
  return search.toString();
}
