import { A } from "@solidjs/router";
import { createMemo, createResource, createSignal, onCleanup, onMount, Show } from "solid-js";
import { Users } from "lucide-solid";
import type { Artist } from "~/lib/types";
import { useServers } from "~/state/servers";
import { t, type MessageKey } from "~/i18n";
import { subsonicErrorKey } from "~/lib/subsonic";
import { Page, PageHeader } from "~/components/layout-bits";
import { VirtualList } from "~/components/virtual-list";
import {
  ArtistAvatar,
  EmptyState,
  ErrorState,
  Spinner,
} from "~/components/common";

export function ArtistTile(props: { artist: Artist }) {
  return (
    <A
      href={`/artist/${props.artist.id}`}
      class="glass-tile group flex w-36 flex-col items-center gap-2 text-center"
    >
      <ArtistAvatar
        id={props.artist.id}
        name={props.artist.name}
        coverArt={props.artist.coverArt}
        size={240}
        class="glass-cover glass-round size-28 text-2xl shadow-sm ring-1 ring-black/5 transition-all group-hover:ring-2 group-hover:ring-primary/40"
      />
      <p class="w-full truncate text-sm font-medium" title={props.artist.name}>
        {props.artist.name}
      </p>
      <p class="text-xs text-muted-foreground">
        {props.artist.albumCount ?? 0} {t("units.albums")}
      </p>
    </A>
  );
}

// Tile width (w-36) plus the row gap (gap-x-6), in px.
const TILE = 144;
const GAP = 24;

/** Libraries can hold thousands of artists, so only rows near the viewport are rendered. */
function ArtistGrid(props: { artists: Artist[] }) {
  let element!: HTMLDivElement;
  const [columns, setColumns] = createSignal(1);
  onMount(() => {
    const observer = new ResizeObserver(() =>
      setColumns(Math.max(1, Math.floor((element.clientWidth + GAP) / (TILE + GAP)))),
    );
    observer.observe(element);
    onCleanup(() => observer.disconnect());
  });
  const rows = createMemo(() => {
    const size = columns();
    const result: Artist[][] = [];
    for (let i = 0; i < props.artists.length; i += size) {
      result.push(props.artists.slice(i, i + size));
    }
    return result;
  });
  return (
    <div ref={element}>
      <VirtualList items={rows()} estimateSize={200}>
        {(row) => (
          <div class="flex gap-x-6 pb-7">
            {row.map((artist) => (
              <ArtistTile artist={artist} />
            ))}
          </div>
        )}
      </VirtualList>
    </div>
  );
}

export default function ArtistsPage() {
  const servers = useServers();

  const [artists, { refetch: reloadArtists }] = createResource(
    () => servers.client() ?? undefined,
    (client) => client.getArtists(),
  );

  return (
    <Page>
      <PageHeader title={t("artists.title")} />

      <Show
        when={!artists.loading}
        fallback={
          <div class="flex justify-center py-16">
            <Spinner />
          </div>
        }
      >
        <Show
          when={!artists.error}
          fallback={
            <ErrorState
              message={t(subsonicErrorKey(artists.error) as MessageKey)}
              onRetry={() => reloadArtists()}
              retryLabel={t("action.retry")}
            />
          }
        >
          <Show
            when={artists()?.length}
            fallback={
              <EmptyState
                icon={<Users class="size-5" />}
                title={t("artists.empty")}
              />
            }
          >
            <ArtistGrid artists={artists()!} />
          </Show>
        </Show>
      </Show>
    </Page>
  );
}
