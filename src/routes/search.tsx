import {
  For,
  Match,
  Show,
  Switch,
  type JSX,
  createEffect,
  createSignal,
  on,
  onCleanup,
  onMount,
} from "solid-js";
import { ChevronRight, Search } from "lucide-solid";
import { useServers } from "~/state/servers";
import { t, type MessageKey } from "~/i18n";
import { subsonicErrorKey, type SearchCategory } from "~/lib/subsonic";
import { createSearchPagination } from "~/lib/search-pagination";
import { Page, PageHeader } from "~/components/layout-bits";
import { AlbumGrid } from "~/components/album-card";
import { TrackList } from "~/components/track-row";
import { ArtistTile } from "~/routes/artists";
import { EmptyState, ErrorState, Spinner } from "~/components/common";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { cn } from "~/lib/utils";
import { takeKeyboardFocus } from "~/lib/keyboard";

type Tab = "all" | SearchCategory;

const tabs: Tab[] = ["all", "songs", "albums", "artists"];
const PREVIEW = 8;

export default function SearchPage() {
  const servers = useServers();
  const [input, setInput] = createSignal("");
  const [query, setQuery] = createSignal("");
  const [tab, setTab] = createSignal<Tab>("all");
  let searchInput: HTMLInputElement | undefined;

  // `autofocus` is ignored on elements added after page load, so focus the box
  // here. The bottom tab already focused a stand-in during the tap, which is
  // what makes the phone keyboard open.
  onMount(() => takeKeyboardFocus(searchInput));

  createEffect(
    on(input, (value) => {
      const timer = setTimeout(() => setQuery(value.trim()), 300);
      onCleanup(() => clearTimeout(timer));
    }),
  );

  const search = createSearchPagination(() => {
    const client = servers.client();
    const term = query();
    return client && term ? { client, term } : undefined;
  });
  const initialError = () => {
    const state = search.state();
    return state?.status === "error" ? state : undefined;
  };
  const pages = () => {
    const state = search.state();
    return state?.status === "ready" ? state.pages : undefined;
  };
  const activeCategory = () => {
    const value = tab();
    return value === "all" ? undefined : value;
  };
  const hasResults = () => {
    const value = pages();
    if (!value) return false;
    const category = activeCategory();
    return category
      ? value[category].items.length > 0
      : Object.values(value).some((page) => page.items.length > 0);
  };

  function CategoryResults(props: { category: SearchCategory; preview?: boolean; class?: string }) {
    const page = () => pages()?.[props.category];
    const visibleItems = <T,>(items: T[] | undefined) =>
      props.preview ? items?.slice(0, PREVIEW) ?? [] : items ?? [];
    const pageError = () => {
      const value = page();
      return value?.status === "error" ? value : undefined;
    };
    const statusLabel = () => {
      const status = page()?.status;
      if (status === "loading") return t("common.loading");
      if (status === "done") return t("search.noMoreResults");
    };
    // A short page is usually the end. Check for more quietly instead of
    // offering a button that would most likely answer "no more results".
    const [probing, setProbing] = createSignal(false);
    createEffect(() => {
      const value = page();
      if (props.preview || probing() || value?.status !== "ready" || !value.short) return;
      setProbing(true);
      void search.loadMore(props.category).finally(() => setProbing(false));
    });
    const showButton = () => {
      const value = page();
      if (!value || probing()) return false;
      if (value.status === "error") return true;
      if (value.status === "loading") return true;
      return value.status === "ready" && !value.short;
    };

    return (
      <Show when={page()?.items.length}>
        <ResultSection
          title={t(`search.${props.category}`)}
          onMore={props.preview ? () => setTab(props.category) : undefined}
          class={props.class}
        >
          <Switch>
            <Match when={props.category === "songs"}>
              <TrackList
                songs={visibleItems(pages()?.songs.items)}
                sourceName={t("search.songs")}
                showAlbum
                showCover
              />
            </Match>
            <Match when={props.category === "albums"}>
              <AlbumGrid albums={visibleItems(pages()?.albums.items)} />
            </Match>
            <Match when={props.category === "artists"}>
              <ArtistRow artists={visibleItems(pages()?.artists.items)} />
            </Match>
          </Switch>
          <Show when={!props.preview}>
            <div class="space-y-2 pt-2">
              <div role="status" class="sr-only">
                {statusLabel()}
              </div>
              <Show when={pageError()}>
                {(failure) => (
                  <p role="alert" class="text-sm text-destructive">
                    {t(subsonicErrorKey(failure().error) as MessageKey)}
                  </p>
                )}
              </Show>
              <Show when={showButton()}>
                <Button
                  variant="outline"
                  aria-disabled={Boolean(statusLabel())}
                  class="aria-disabled:cursor-default aria-disabled:opacity-60"
                  onClick={() => void search.loadMore(props.category)}
                >
                  {statusLabel() ?? t(pageError() ? "action.retry" : "action.loadMore")}
                </Button>
              </Show>
            </div>
          </Show>
        </ResultSection>
      </Show>
    );
  }

  return (
    <Page>
      <PageHeader title={t("search.title")} />

      <div class="relative mb-5 max-w-md">
        <Search class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={searchInput}
          value={input()}
          onInput={(event) => setInput(event.currentTarget.value)}
          placeholder={t("search.placeholder")}
          class="h-10 pl-9"
          autofocus
          spellcheck={false}
          autocomplete="off"
        />
      </div>

      <div class="mb-5 flex flex-wrap gap-1.5">
        <For each={tabs}>
          {(item) => (
            <Button
              variant={tab() === item ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={tab() === item}
              class={cn(tab() !== item && "text-muted-foreground")}
              onClick={() => setTab(item)}
            >
              {t(`search.${item}`)}
            </Button>
          )}
        </For>
      </div>

      <Switch>
        <Match when={!query()}>
          <EmptyState
            icon={<Search class="size-5" />}
            title={t("search.empty")}
            description={t("search.hint")}
          />
        </Match>
        <Match when={initialError()}>
          {(failure) => (
            <ErrorState
              message={t(subsonicErrorKey(failure().error) as MessageKey)}
              onRetry={() => void search.retry()}
              retryLabel={t("action.retry")}
            />
          )}
        </Match>
        <Match when={search.state()?.status === "loading" || (!pages() && servers.client())}>
          <div class="flex justify-center py-14" role="status" aria-label={t("common.loading")}>
            <Spinner />
          </div>
        </Match>
        <Match when={!hasResults()}>
          <EmptyState
            icon={<Search class="size-5" />}
            title={t("search.noResults", { query: query() })}
          />
        </Match>
        <Match when={activeCategory()} keyed>
          {(category) => <CategoryResults category={category} />}
        </Match>
        <Match when={tab() === "all"}>
          <div class="space-y-10">
            <Show when={pages()?.songs.items.length || pages()?.albums.items.length}>
              <div
                class={cn(
                  "grid gap-8",
                  pages()?.songs.items.length && pages()?.albums.items.length && "lg:grid-cols-2 lg:gap-10",
                )}
              >
                <CategoryResults category="songs" preview class="min-w-0" />
                <CategoryResults category="albums" preview class="min-w-0" />
              </div>
            </Show>
            <CategoryResults category="artists" preview />
          </div>
        </Match>
      </Switch>
    </Page>
  );
}

function ResultSection(props: {
  title: string;
  onMore?: () => void;
  class?: string;
  children: JSX.Element;
}) {
  return (
    <section class={cn("space-y-3", props.class)}>
      <div class="flex items-baseline justify-between gap-3">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {props.title}
        </h2>
        <Show when={props.onMore}>
          <button
            type="button"
            onClick={() => props.onMore?.()}
            class="flex shrink-0 items-center gap-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {t("home.more")}
            <ChevronRight class="size-3.5" />
          </button>
        </Show>
      </div>
      {props.children}
    </section>
  );
}

function ArtistRow(props: { artists: Parameters<typeof ArtistTile>[0]["artist"][] }) {
  return (
    <div class="flex flex-wrap gap-x-6 gap-y-7">
      <For each={props.artists}>{(artist) => <ArtistTile artist={artist} />}</For>
    </div>
  );
}
