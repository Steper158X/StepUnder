import { createEffect, createMemo, createSignal, on, onCleanup } from "solid-js";
import { SEARCH_PAGE_SIZE, type SearchCategory, type SubsonicClient } from "./subsonic";
import type { SearchResult } from "./types";

type Items = { [K in SearchCategory]: SearchResult[K][number] };
type RawResults = { [K in SearchCategory]: Items[K][] };

type PageRequest =
  | { status: "ready" | "loading" | "done" }
  | { status: "error"; error: unknown };

type Page<T> = PageRequest & {
  items: T[];
  offset: number;
  /** The last request came back short of a full page: likely the end, maybe a server cap. */
  short?: boolean;
};
type Pages = { [K in SearchCategory]: Page<Items[K]> };
type SearchScope = { client: Pick<SubsonicClient, "search3">; term: string };
type SearchState =
  | { status: "loading" }
  | { status: "error"; error: unknown }
  | { status: "ready"; pages: Pages };

function appendPage<T extends { id: string }>(
  page: Pick<Page<T>, "items" | "offset">,
  raw: T[],
): Page<T> {
  const seen = new Set(page.items.map(({ id }) => id));
  const items = page.items.slice();
  for (const item of raw) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    items.push(item);
  }
  return {
    items,
    offset: page.offset + raw.length,
    short: raw.length < SEARCH_PAGE_SIZE,
    // A short page can be a server cap. No new IDs also catches ignored offsets.
    status: items.length > page.items.length ? "ready" : "done",
  };
}

export function createSearchPagination(source: () => SearchScope | undefined) {
  const scope = createMemo(source);
  const [result, setResult] = createSignal<{ scope: SearchScope; state: SearchState }>();
  const state = (): SearchState | undefined => {
    const current = result();
    return current?.scope === scope() ? current?.state : undefined;
  };
  let disposed = false;
  onCleanup(() => { disposed = true; });

  async function initial(current: SearchScope) {
    setResult({ scope: current, state: { status: "loading" } });
    const empty = { items: [], offset: 0 };
    try {
      const raw = await current.client.search3(current.term);
      if (disposed || scope() !== current) return;
      setResult({
        scope: current,
        state: {
          status: "ready",
          pages: {
            songs: appendPage(empty, raw.songs),
            albums: appendPage(empty, raw.albums),
            artists: appendPage(empty, raw.artists),
          },
        },
      });
    } catch (error) {
      if (disposed || scope() !== current) return;
      setResult({ scope: current, state: { status: "error", error } });
    }
  }

  createEffect(on(scope, (current) => {
    if (current) void initial(current);
    else setResult(undefined);
  }));

  function retry() {
    const current = scope();
    if (current && state()?.status === "error") return initial(current);
  }

  async function loadMore<K extends SearchCategory>(category: K) {
    const current = scope();
    const value = state();
    if (!current || value?.status !== "ready") return;
    const page = value.pages[category];
    if (page.status !== "ready" && page.status !== "error") return;

    const update = (next: Page<Items[K]>) => {
      if (disposed || scope() !== current) return;
      const latest = state();
      if (latest?.status !== "ready") return;
      setResult({
        scope: current,
        state: { status: "ready", pages: { ...latest.pages, [category]: next } },
      });
    };

    const { items, offset, short } = page;
    update({ items, offset, short, status: "loading" });
    try {
      const raw: RawResults = await current.client.search3(current.term, {
        [category]: { count: SEARCH_PAGE_SIZE, offset },
      });
      update(appendPage(page, raw[category]));
    } catch (error) {
      update({ items, offset, short, status: "error", error });
    }
  }

  return { state, retry, loadMore };
}
