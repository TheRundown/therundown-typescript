import type { APIResult } from "./types.js";

/**
 * Walks a cursor-paged endpoint and yields every item.
 *
 * It stops when a page has no next cursor, or gives a cursor it already used: the one it started
 * from counts. A page without items does not stop it, because the API can leave a page empty while
 * more items follow.
 */
export async function* paginate<Page, Item>(
  fetchPage: (cursor: string | undefined) => Promise<APIResult<Page>>,
  items: (page: APIResult<Page>) => readonly Item[],
  next: (page: APIResult<Page>) => string | null | undefined,
  start?: string,
): AsyncIterableIterator<Item> {
  const seen = new Set<string>(start ? [start] : []);
  let cursor = start;
  for (;;) {
    const page = await fetchPage(cursor);
    const batch = items(page);
    for (const item of batch) {
      yield item;
    }
    const nextCursor = next(page);
    if (
      nextCursor === undefined ||
      nextCursor === null ||
      nextCursor === "" ||
      seen.has(nextCursor)
    ) {
      return;
    }
    seen.add(nextCursor);
    cursor = nextCursor;
  }
}

/** The cursor for endpoints that page by the last item of the previous page. */
export function lastItemCursor<Item extends object>(
  items: readonly Item[] | undefined,
  field: string,
): string | undefined {
  const last = items?.[items.length - 1] as Record<string, unknown> | undefined;
  const value = last?.[field];
  return typeof value === "string" && value !== "" ? value : undefined;
}
