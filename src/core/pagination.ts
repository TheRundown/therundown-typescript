import type { APIResult } from "./types.js";

/**
 * Walks a cursor-paged endpoint and yields every item.
 *
 * It stops when a page has no next cursor, has no items, or repeats a cursor it already used.
 */
export async function* paginate<Page, Item>(
  fetchPage: (cursor: string | undefined) => Promise<APIResult<Page>>,
  items: (page: APIResult<Page>) => readonly Item[],
  next: (page: APIResult<Page>) => string | null | undefined,
  start?: string,
): AsyncIterableIterator<Item> {
  const seen = new Set<string>();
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
      batch.length === 0 ||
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
