import { For, Show, createResource, createSignal } from "solid-js";
import {
  ChevronLeft,
  ChevronRight,
  EllipsisVertical,
  Pause,
  Play,
  RefreshCw,
} from "lucide-solid";
import type { Song } from "~/lib/types";
import type { SubsonicClient } from "~/lib/subsonic";
import { useServers } from "~/state/servers";
import { usePlayer } from "~/player/store";
import { t } from "~/i18n";
import { cn } from "~/lib/utils";
import { BlurredArtwork, Cover, PlayingBars } from "~/components/common";
import { TrackMenu } from "~/components/track-menu";
import { Button } from "~/components/ui/button";
import { DropdownMenuTrigger } from "~/components/ui/dropdown-menu";
import { Skeleton } from "~/components/ui/select";

const PICK_COUNT = 5;
/** Similar songs can need a slow outside lookup on the server. */
const SIMILAR_TIMEOUT = 4000;

interface Picks {
  songs: Song[];
  /** The liked song every pick is similar to, when there is one. */
  seed?: Song;
}

/** One song per album, so the covers differ. */
function distinct(songs: Song[]): Song[] {
  const seen = new Set<string>();
  return songs.filter((song) => {
    const key = song.albumId ?? song.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Songs like one of the user's favorites, topped up with random ones. */
async function loadPicks(client: SubsonicClient, liked: Song[]): Promise<Picks> {
  const seed = liked[Math.floor(Math.random() * liked.length)];
  const [similar, random] = await Promise.all([
    seed
      ? Promise.race([
          client.getSimilarSongs(seed.id, 30).catch((): Song[] => []),
          new Promise<Song[]>((resolve) =>
            setTimeout(() => resolve([]), SIMILAR_TIMEOUT),
          ),
        ])
      : [],
    client.getRandomSongs(30).catch((): Song[] => []),
  ]);
  const matches = distinct(similar.filter((song) => song.id !== seed?.id));
  return {
    songs: distinct([...matches, ...random]).slice(0, PICK_COUNT),
    seed: matches.length >= PICK_COUNT ? seed : undefined,
  };
}

/**
 * Home's spotlight: a slideshow of recommended songs, swiped or dragged
 * sideways. A wide card lists them all beside it; a narrow one has arrows and
 * dots instead.
 */
export function SongPicks(props: { liked: Song[] }) {
  const servers = useServers();
  const player = usePlayer();
  const [selected, setSelected] = createSignal(0);

  const [picks, { refetch }] = createResource(
    () => servers.client() ?? undefined,
    async (client) => {
      const next = await loadPicks(client, props.liked);
      setSelected(0);
      return next;
    },
  );

  // `latest` keeps the old picks on screen while new ones load.
  const songs = () => picks.latest?.songs ?? [];
  const isPlaying = (song: Song) =>
    player.isCurrent(song.id) && player.state.playing;

  const [drag, setDrag] = createSignal<number | null>(null);
  let press: { id: number; x: number; width: number } | null = null;
  let dragged = false;

  function go(index: number) {
    setSelected(Math.min(Math.max(index, 0), songs().length - 1));
  }

  function onPointerDown(event: PointerEvent & { currentTarget: HTMLElement }) {
    if (!event.isPrimary || event.button !== 0) return;
    // Solid also reports presses inside the track menu's portalled dialogs.
    if (!event.currentTarget.contains(event.target as Node)) return;
    dragged = false;
    press = {
      id: event.pointerId,
      x: event.clientX,
      width: event.currentTarget.clientWidth,
    };
  }

  function onPointerMove(event: PointerEvent & { currentTarget: HTMLElement }) {
    if (event.pointerId !== press?.id) return;
    // An open menu or another element can take the release.
    if (!event.buttons) return onPointerEnd(event);
    const dx = event.clientX - press.x;
    if (!dragged) {
      // A press that barely moves stays a click on the buttons inside.
      if (Math.abs(dx) < 8) return;
      dragged = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const atEnd = dx > 0 ? selected() === 0 : selected() === songs().length - 1;
    setDrag(atEnd ? dx / 4 : dx);
  }

  function onPointerEnd(event: PointerEvent) {
    if (event.pointerId !== press?.id) return;
    const dx = drag() ?? 0;
    const far = Math.abs(dx) > Math.min(press.width * 0.2, 80);
    press = null;
    setDrag(null);
    // Stays set until the click that follows the release is eaten.
    setTimeout(() => (dragged = false));
    if (far && event.type === "pointerup") go(selected() - Math.sign(dx));
  }

  function play(index: number) {
    const song = songs()[index];
    setSelected(index);
    if (player.isCurrent(song.id)) player.toggle();
    else player.playNow(songs(), index, t("home.picks"));
  }

  return (
    <Show
      when={picks.state !== "pending"}
      fallback={<Skeleton class="h-72 w-full rounded-2xl" />}
    >
      <Show when={songs().length > 0}>
        <section aria-label={t("home.picks")} class="@container">
          <div class="glass-panel relative isolate overflow-hidden rounded-2xl border border-border/60 bg-card shadow-lg">
            <div aria-hidden="true" class="absolute inset-0 -z-10">
              <BlurredArtwork
                coverArtId={songs()[selected()]?.coverArt}
                blurClass="blur-3xl"
                class="size-full scale-125 rounded-none"
                iconClass="hidden"
              />
              <div class="absolute inset-0 bg-gradient-to-r from-background/75 to-background/60" />
            </div>

            <div class="grid @3xl:grid-cols-[minmax(0,1fr)_20.5rem] @3xl:gap-2">
              <div
                class="min-w-0 touch-pan-y select-none overflow-clip"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
                // The release after a drag still clicks the button under it.
                on:click={{
                  capture: true,
                  handleEvent: (event: MouseEvent) => {
                    if (!dragged) return;
                    event.preventDefault();
                    event.stopPropagation();
                  },
                }}
              >
                <div
                  class={cn(
                    "flex h-full",
                    drag() === null &&
                      "transition-transform duration-[400ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
                  )}
                  style={{
                    transform: `translateX(calc(${-100 * selected()}% + ${drag() ?? 0}px))`,
                  }}
                >
                  <For each={songs()}>
                    {(song, index) => (
                      <div
                        class="flex w-full shrink-0 items-center gap-4 p-4 @lg:gap-6 @lg:p-6"
                        inert={index() === selected() ? undefined : true}
                      >
                        <Cover
                          coverArtId={song.coverArt}
                          size={500}
                          alt={song.album ?? song.title}
                          class="size-28 shrink-0 rounded-xl shadow-2xl @lg:size-48 @4xl:size-56"
                        />
                        <div class="min-w-0 flex-1">
                          <p class="line-clamp-2 text-xs font-medium text-foreground/75">
                            {picks.latest?.seed
                              ? t("home.picksBecause", {
                                  title: picks.latest.seed.title,
                                })
                              : t("home.picks")}
                          </p>
                          <h2
                            class="mt-1 line-clamp-2 text-xl font-bold leading-snug tracking-tight @lg:text-3xl @lg:leading-snug"
                            title={song.title}
                          >
                            {song.title}
                          </h2>
                          <p class="mt-1 truncate text-sm text-foreground/75">
                            {[song.artist, song.album].filter(Boolean).join(" · ")}
                          </p>
                          <div class="mt-3 flex items-center gap-1 @lg:mt-5">
                            <Button class="mr-1" onClick={() => play(index())}>
                              <Show
                                when={isPlaying(song)}
                                fallback={<Play class="size-4 fill-current" />}
                              >
                                <Pause class="size-4 fill-current" />
                              </Show>
                              {t(isPlaying(song) ? "action.pause" : "action.play")}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={picks.loading}
                              onClick={() => void refetch()}
                              title={t("home.picksRefresh")}
                              aria-label={t("home.picksRefresh")}
                            >
                              <RefreshCw
                                class={cn("size-4", picks.loading && "animate-spin")}
                              />
                            </Button>
                            <TrackMenu
                              dropdown
                              song={song}
                              onPlay={() =>
                                player.playNow(songs(), index(), t("home.picks"))
                              }
                            >
                              <DropdownMenuTrigger
                                as={Button}
                                variant="ghost"
                                size="icon"
                                title={t("action.more")}
                                aria-label={t("action.more")}
                              >
                                <EllipsisVertical class="size-4" />
                              </DropdownMenuTrigger>
                            </TrackMenu>
                          </div>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </div>

              <div class="hidden content-center gap-1 py-6 pr-6 @3xl:grid">
                <For each={songs()}>
                  {(item, index) => (
                    <button
                      type="button"
                      onClick={() => play(index())}
                      aria-label={`${t(isPlaying(item) ? "action.pause" : "action.play")}: ${item.title}`}
                      title={item.title}
                      class={cn(
                        "flex min-w-0 cursor-pointer items-center gap-3 rounded-lg p-1.5 text-left transition-colors hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        index() === selected() && "bg-foreground/10",
                      )}
                    >
                      <span class="relative size-10 shrink-0 overflow-hidden rounded-md">
                        <Cover
                          coverArtId={item.coverArt}
                          size={128}
                          alt=""
                          class="size-full rounded-none"
                        />
                        <Show when={player.isCurrent(item.id)}>
                          <span class="absolute inset-0 flex items-center justify-center bg-black/50">
                            <PlayingBars paused={!isPlaying(item)} />
                          </span>
                        </Show>
                      </span>
                      <span class="min-w-0 flex-1">
                        <span class="block truncate text-sm font-medium">
                          {item.title}
                        </span>
                        <span class="block truncate text-xs text-foreground/70">
                          {item.artist ?? t("common.unknownArtist")}
                        </span>
                      </span>
                    </button>
                  )}
                </For>
              </div>
            </div>
          </div>

          <div class="mt-2 flex items-center justify-center gap-1 @3xl:hidden">
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={selected() === 0}
              onClick={() => go(selected() - 1)}
              aria-label={t("action.previous")}
            >
              <ChevronLeft class="size-4" />
            </Button>
            <For each={songs()}>
              {(song, index) => (
                <button
                  type="button"
                  onClick={() => go(index())}
                  aria-label={song.title}
                  aria-current={index() === selected() ? "true" : undefined}
                  class="group flex h-8 cursor-pointer items-center px-1 focus-visible:outline-none"
                >
                  <span
                    class={cn(
                      "h-1.5 rounded-full transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-ring",
                      index() === selected()
                        ? "w-5 bg-foreground"
                        : "w-1.5 bg-foreground/35 group-hover:bg-foreground/60",
                    )}
                  />
                </button>
              )}
            </For>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={selected() === songs().length - 1}
              onClick={() => go(selected() + 1)}
              aria-label={t("action.next")}
            >
              <ChevronRight class="size-4" />
            </Button>
          </div>
        </section>
      </Show>
    </Show>
  );
}
