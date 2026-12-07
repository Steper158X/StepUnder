import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  on,
  onCleanup,
  onMount,
  type Accessor,
  type JSX,
} from "solid-js";
import {
  AudioLines,
  ChevronDown,
  Heart,
  Settings2,
  Infinity as InfinityIcon,
  ListMusic,
  MicVocal,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from "lucide-solid";
import type { Lyrics, Song } from "~/lib/types";
import { usePlayer } from "~/player/store";
import { useServers } from "~/state/servers";
import { t, type MessageKey } from "~/i18n";
import { BlurredArtwork, Cover, Spinner } from "~/components/common";
import { cn } from "~/lib/utils";
import { formatTime } from "~/lib/format";
import { sheetDrag, shouldDismissSheet } from "~/lib/sheet-gesture";
import { isNarrow } from "~/lib/platform";
import { Slider } from "~/components/ui/slider";
import { QualityBadge, SleepTimerControl, toggleAutoMix, useCurrentStar } from "~/components/player-bar";
import { addPhonetics } from "~/lib/phonetic";
import { OutputButton } from "~/components/output-sheet";
import { QueueList } from "~/components/queue-panel";
import { VisualizerView } from "~/components/visualizer";
import { VisualizerSettingsPanel } from "~/components/visualizer-settings";
import {
  LYRICS_BLUR_MAX,
  lyricsBlur,
  lyricsBlurSmooth,
  lyricsLineMarker,
  phoneticLyrics,
  setVisualizer,
  visualizer,
} from "~/state/settings";

const LYRICS_CACHE_LIMIT = 50;
const lyricsCache = new Map<string, Lyrics | null>();
/**
 * Same lyrics with generated reading lines filled in, keyed by the source
 * lyrics object (not the song id) so a result can never be attached to a
 * different song's lyrics when the song changes mid-conversion.
 */
const phoneticCache = new WeakMap<Lyrics, Lyrics>();

function trackMeta(track: Song) {
  return [track.artist, track.album].filter(Boolean).join(" · ");
}

/** Lines further than this from the sung line all get the same blur. */
const MAX_BLUR_LINES = 6;

/** Shared size so the artwork keeps its scale in the lyrics view. */
const coverClass =
  "aspect-square w-[clamp(10rem,46vh,26rem)] max-w-full rounded-2xl shadow-2xl ring-1 ring-foreground/10";

/** Lyrics of `song`, following playback; `compact` sizes it for the side column. */
export function LyricsPanel(props: {
  song: Song;
  active: boolean;
  compact?: boolean;
}) {
  const player = usePlayer();
  const servers = useServers();
  // undefined = loading, null = no lyrics available
  const [lyrics, setLyrics] = createSignal<Lyrics | null | undefined>(undefined);
  let scroller: HTMLDivElement | undefined;
  let resizeObserver: ResizeObserver | undefined;

  createEffect(() => {
    const song = props.song;
    if (!props.active) return;
    const client = servers.client();
    let cancelled = false;
    onCleanup(() => {
      cancelled = true;
    });

    if (!client) {
      setLyrics(null);
      return;
    }

    const key = JSON.stringify([servers.activeId(), client.baseUrl, client.username, song.id]);
    const cached = lyricsCache.get(key);
    if (cached !== undefined) {
      lyricsCache.delete(key);
      lyricsCache.set(key, cached);
      setLyrics(cached);
      return;
    }

    setLyrics(undefined);
    void (async () => {
      const result =
        (await client.getLyricsBySongId(song.id)) ??
        (await client.getLyrics(song.artist ?? "", song.title));
      if (cancelled) return;
      lyricsCache.delete(key);
      lyricsCache.set(key, result);
      while (lyricsCache.size > LYRICS_CACHE_LIMIT) {
        lyricsCache.delete(lyricsCache.keys().next().value!);
      }
      setLyrics(result);
    })();
  });

  // Reading lines are built in the background; the plain lyrics show first.
  const [phonetic, setPhonetic] = createSignal<
    { source: Lyrics; result: Lyrics } | undefined
  >();
  createEffect(() => {
    const data = lyrics();
    setPhonetic(undefined);
    if (!data || !phoneticLyrics() || !props.active) return;
    const cached = phoneticCache.get(data);
    if (cached) {
      setPhonetic({ source: data, result: cached });
      return;
    }
    let cancelled = false;
    onCleanup(() => {
      cancelled = true;
    });
    void addPhonetics(data).then((result) => {
      phoneticCache.set(data, result);
      if (!cancelled) setPhonetic({ source: data, result });
    });
  });

  /** What the panel shows: lyrics with their reading lines when enabled. */
  const display = () => {
    const data = lyrics();
    if (!phoneticLyrics() || !data) return data;
    const built = phonetic();
    // Only use reading lines built from the lyrics currently shown.
    return built?.source === data ? built.result : data;
  };

  const activeIndex = createMemo(() => {
    const data = lyrics();
    if (!data?.synced) return -1;
    const position = player.state.position;
    let index = -1;
    for (let i = 0; i < data.lines.length; i += 1) {
      const start = data.lines[i].start;
      if (start === undefined) continue;
      if (start <= position + 0.2) index = i;
      else break;
    }
    return index;
  });

  function centerActiveLine(behavior: ScrollBehavior = "smooth") {
    const index = activeIndex();
    if (index < 0 || !scroller) return;
    const line = scroller.querySelector<HTMLElement>(`[data-line="${index}"]`);
    if (!line) return;
    scroller.scrollTo({
      top: Math.max(
        0,
        line.offsetTop - scroller.clientHeight / 2 + line.offsetHeight / 2,
      ),
      behavior,
    });
  }

  // Snap the current line to the center when the panel opens or lyrics load.
  createEffect(() => {
    if (!props.active) return;
    // Reading lines change line heights, so re-center when they appear.
    display();
    centerActiveLine("auto");
  });

  // Glide to the next line while playback moves on.
  createEffect(
    on(activeIndex, () => {
      if (props.active) centerActiveLine("smooth");
    }),
  );

  // The panel width animates, so re-center once the text has reflowed.
  function observeScroller(element: HTMLDivElement) {
    scroller = element;
    resizeObserver?.disconnect();
    if (typeof ResizeObserver === "undefined") return;
    resizeObserver = new ResizeObserver(() => {
      if (props.active) centerActiveLine("auto");
    });
    resizeObserver.observe(element);
  }

  onCleanup(() => resizeObserver?.disconnect());

  return (
    <Show
      when={lyrics() !== undefined}
      fallback={
        <div class="flex flex-1 items-center justify-center gap-3 text-xs text-muted-foreground">
          <Spinner class="size-4" />
          {t("player.lyricsLoading")}
        </div>
      }
    >
      <Show
        when={display()}
        fallback={
          <div class="flex flex-1 items-center justify-center px-6 text-center text-sm text-muted-foreground">
            {t("player.lyricsEmpty")}
          </div>
        }
      >
        {(data: Accessor<Lyrics>) => (
          <div
            ref={observeScroller}
            // The scroller clips the blur, so the gutter lives inside it to
            // leave the blurred glyphs room on both sides.
            class={cn(
              "lyrics-scroller relative min-h-0 flex-1 overflow-y-auto",
              props.compact ? "px-4" : "px-6",
            )}
          >
            <div class="h-1/2" />
            <div
              class={cn("flex flex-col", props.compact ? "gap-3" : "gap-4")}
            >
              <For each={data().lines}>
                {(line, index) => {
                  const clickable = () =>
                    data().synced && line.start !== undefined;
                  // Smooth blur grows with the distance from the sung line
                  // and tops out MAX_BLUR_LINES away; otherwise every other
                  // line gets the same half-strength blur.
                  const blur = () => {
                    const active = activeIndex();
                    if (!data().synced || active < 0) return 0;
                    const distance = Math.abs(index() - active);
                    if (distance === 0) return 0;
                    const max = LYRICS_BLUR_MAX[lyricsBlur()];
                    if (!lyricsBlurSmooth()) return max / 2;
                    return (max * Math.min(distance, MAX_BLUR_LINES)) /
                      MAX_BLUR_LINES;
                  };
                  return (
                    <button
                      type="button"
                      data-line={index()}
                      disabled={!clickable()}
                      onClick={() => {
                        if (line.start !== undefined) player.seek(line.start);
                      }}
                      style={{ "--lyric-blur": `${blur()}px` }}
                      class={cn(
                        "lyric-line block w-full text-left leading-relaxed transition-[color,border-color,opacity,background-color,filter] duration-300",
                        props.compact ? "text-xl" : "text-2xl md:text-3xl",
                        // Without the marker the text keeps the full width.
                        lyricsLineMarker() &&
                          (props.compact ? "border-l-2 pl-3" : "border-l-2 pl-4"),
                        !data().synced
                          ? "border-transparent text-foreground"
                          : index() === activeIndex()
                            ? "lyric-line-active border-primary font-semibold text-foreground"
                            : "border-transparent text-muted-foreground",
                        clickable() &&
                          "cursor-pointer hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      )}
                    >
                      {line.value}
                      <Show when={phoneticLyrics() && line.phonetic}>
                        <span
                          class={cn(
                            "mt-1 block leading-snug font-normal opacity-70",
                            props.compact ? "text-sm" : "text-sm md:text-base",
                          )}
                        >
                          {line.phonetic}
                        </span>
                      </Show>
                    </button>
                  );
                }}
              </For>
            </div>
            <div class="h-1/2" />
          </div>
        )}
      </Show>
    </Show>
  );
}

function NowPlayingBody(props: { track: Song }) {
  const player = usePlayer();
  const lyricsOpen = () => player.lyricsOpen();
  // Lyrics win the right column; the queue shows there when they are closed.
  const side = () => sideView(player);
  const sideOpen = () => side() !== null;

  return (
    <div class="flex min-h-0 flex-1 flex-col items-stretch overflow-hidden md:flex-row">
      {/* Artwork: full width when closed, slides to the left when lyrics open */}
      <div
        class={cn(
          "flex min-h-0 shrink-0 flex-col items-center justify-center gap-6 py-4 transition-[width] duration-500 ease-out",
          sideOpen() ? "w-full max-md:hidden md:w-1/2" : "w-full",
        )}
      >
        <Cover
          coverArtId={props.track.coverArt}
          size={800}
          alt={props.track.album ?? props.track.title}
          class={coverClass}
          iconClass="size-16"
        />

        <div class="w-full max-w-xl px-2 text-center">
          <h2 class="truncate text-2xl font-semibold tracking-tight sm:text-3xl">
            {props.track.title}
          </h2>
          <p class="mt-1.5 truncate text-sm text-muted-foreground">
            {trackMeta(props.track) || t("common.unknownArtist")}
          </p>
        </div>
      </div>

      {/* Lyrics or the queue: grows in from the right */}
      <div
        class={cn(
          "flex min-h-0 flex-col overflow-hidden transition-[width,opacity] duration-500 ease-out",
          sideOpen()
            ? "w-full flex-1 opacity-100 md:w-1/2 md:flex-none"
            : "w-0 flex-none opacity-0",
        )}
      >
        <Show when={side() === "queue"}>
          <QueueList large class="mx-auto w-full max-w-2xl" />
        </Show>
        <Show when={side() === "visualizer"}>
          <VisualizerPanel />
        </Show>
        <Show when={side() !== "queue" && side() !== "visualizer"}>
          <LyricsPanel song={props.track} active={lyricsOpen()} />
        </Show>
      </div>
    </div>
  );
}

/** Calls `onLeft` once the sheet's own close animation has finished. */
function onSheetAnimationEnd(event: AnimationEvent, leaving: boolean, onLeft: () => void) {
  if (event.target !== event.currentTarget) return;
  if (leaving && (event.animationName === "now-playing-out" || event.animationName === "fade-out")) onLeft();
}

function NowPlayingView(props: { track: Song; leaving: boolean; onLeft: () => void }) {
  const player = usePlayer();
  let panel: HTMLDivElement | undefined;

  onMount(() => {
    panel?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      player.setNowPlayingOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    onCleanup(() => window.removeEventListener("keydown", onKeyDown));
  });

  return (
    <div
      ref={panel}
      tabindex="-1"
      role="dialog"
      aria-label={t("player.nowPlaying")}
      data-state={props.leaving ? "closing" : "open"}
      onAnimationEnd={(event) => onSheetAnimationEnd(event, props.leaving, props.onLeft)}
      class={cn(
        "now-playing-sheet absolute inset-0 z-50 overflow-hidden bg-background outline-none",
        props.leaving && "pointer-events-none",
      )}
    >
      {/* Large blurred album art backdrop */}
      <div class="now-playing-backdrop absolute inset-0" aria-hidden="true">
        {/* Blurred this heavily, a tiny thumbnail looks the same and decodes to a fraction of the memory. */}
        <BlurredArtwork
          coverArtId={props.track.coverArt}
          blurClass="blur-[80px]"
          class="size-full scale-110"
          iconClass="size-32"
        />
        <div class="absolute inset-0 bg-background/40" />
        <div class="absolute inset-0 bg-gradient-to-b from-background/10 via-transparent to-background/70" />
      </div>

      <div class="now-playing-content relative flex h-full flex-col px-3 py-3 pb-[var(--player-space,0.75rem)] md:px-5 md:py-4 md:pb-[var(--player-space,1rem)]">
        <div class="flex shrink-0 justify-end">
          <button
            type="button"
            onClick={() => player.setNowPlayingOpen(false)}
            title={t("action.close")}
            aria-label={t("action.close")}
            class="-mr-1.5 -mt-1 rounded-full p-2 text-foreground/75 transition-colors hover:bg-foreground/10 hover:text-foreground"
          >
            <ChevronDown class="size-5" />
          </button>
        </div>

        <NowPlayingBody track={props.track} />
        <ViewMenu />
      </div>
    </div>
  );
}

type SideView = "lyrics" | "visualizer" | "queue";

/** What the right column of the full screen player shows; lyrics win. */
function sideView(player: ReturnType<typeof usePlayer>): SideView | null {
  if (player.lyricsOpen()) return "lyrics";
  if (visualizer()) return "visualizer";
  if (player.queueOpen()) return "queue";
  return null;
}

/** The visualizer in the right column, with its settings behind the gear. */
function VisualizerPanel() {
  const [settingsOpen, setSettingsOpen] = createSignal(false);
  return (
    <div class="relative flex min-h-0 flex-1 flex-col p-2">
      <VisualizerView />
      <button
        type="button"
        onClick={() => setSettingsOpen(!settingsOpen())}
        title={t("viz.settings")}
        aria-label={t("viz.settings")}
        aria-expanded={settingsOpen()}
        class={cn(
          "absolute right-1 top-1 rounded-full p-2 transition-colors hover:bg-foreground/10 hover:text-foreground",
          settingsOpen() ? "text-primary hover:text-primary" : "text-foreground/60",
        )}
      >
        <Settings2 class="size-4" />
      </button>
      <Show when={settingsOpen()}>
        <VisualizerSettingsPanel
          onClose={() => setSettingsOpen(false)}
          class="absolute right-1 top-11 z-10 max-h-[calc(100%-3rem)] w-80 max-w-[calc(100%-0.5rem)]"
        />
      </Show>
    </div>
  );
}

/** Small toggles for what the full screen player shows, bottom right. */
function ViewMenu() {
  const player = usePlayer();
  const item = (active: boolean) =>
    cn(
      "rounded-full p-2 transition-colors hover:bg-foreground/10 hover:text-foreground",
      active ? "text-primary hover:text-primary" : "text-foreground/60",
    );
  const side = () => sideView(player);
  /** Shows `view` in the right column, or closes it when it already shows. */
  const show = (view: SideView) => {
    const closing = side() === view;
    if (player.lyricsOpen()) player.toggleLyrics();
    if (view !== "visualizer" && visualizer()) setVisualizer(false);
    if (closing) {
      if (view === "queue") player.setQueueOpen(false);
      if (view === "visualizer") setVisualizer(false);
      return;
    }
    if (view === "lyrics") player.toggleLyrics();
    else if (view === "queue") player.setQueueOpen(true);
    else {
      player.setQueueOpen(false);
      setVisualizer(true);
    }
  };
  const views: { view: SideView; label: MessageKey; icon: typeof MicVocal }[] = [
    { view: "lyrics", label: "player.lyrics", icon: MicVocal },
    { view: "queue", label: "player.queue", icon: ListMusic },
    { view: "visualizer", label: "player.visualizer", icon: AudioLines },
  ];

  return (
    <div class="-mb-1 -mr-1.5 flex shrink-0 justify-end gap-0.5 pt-1">
      <For each={views}>
        {({ view, label, icon: Icon }) => (
          <button
            type="button"
            onClick={() => show(view)}
            title={t(label)}
            aria-label={t(label)}
            aria-pressed={side() === view}
            class={item(side() === view)}
          >
            <Icon class="size-4" />
          </button>
        )}
      </For>
    </div>
  );
}

/** Round icon button used by the phone player. */
function SheetButton(props: {
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  class?: string;
  children: JSX.Element;
}) {
  return (
    <button
      type="button"
      onClick={() => props.onClick()}
      disabled={props.disabled}
      title={props.label}
      aria-label={props.label}
      aria-pressed={props.active}
      class={cn(
        "relative flex cursor-pointer items-center justify-center rounded-full p-2.5 text-foreground/75 transition-[color,transform] active:scale-90 disabled:cursor-default disabled:opacity-40",
        props.active && "text-primary",
        props.class,
      )}
    >
      {props.children}
    </button>
  );
}

/**
 * Phone full screen player: a sheet that slides up over the whole app with
 * its own controls, laid out like a phone music player.
 */
function PhoneNowPlaying(props: { track: Song; leaving: boolean; onLeft: () => void }) {
  const player = usePlayer();
  const { starred, toggleStar } = useCurrentStar();
  const [drag, setDrag] = createSignal<number | null>(null);
  const duration = () => player.state.duration || props.track.duration || 0;
  const position = () => drag() ?? player.state.position;
  const close = () => player.setNowPlayingOpen(false);
  const [dismissOffset, setDismissOffset] = createSignal(0);
  const [dragging, setDragging] = createSignal(false);
  // Reopened mid-close: forget where the last swipe left the sheet.
  createEffect(on(() => props.leaving, (leaving) => {
    if (!leaving) setDismissOffset(0);
  }, { defer: true }));
  let swipe: { id: number; x: number; y: number } | undefined;
  let panel: HTMLDivElement | undefined;

  onMount(() => {
    panel?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close();
    };
    window.addEventListener("keydown", onKeyDown);
    onCleanup(() => window.removeEventListener("keydown", onKeyDown));
  });

  return (
    <div
      ref={panel}
      tabindex="-1"
      role="dialog"
      aria-label={t("player.nowPlaying")}
      data-state={props.leaving ? "closing" : "open"}
      data-dragging={dragging() ? "true" : "false"}
      onAnimationEnd={(event) => onSheetAnimationEnd(event, props.leaving, props.onLeft)}
      style={{
        transform: dismissOffset() ? `translate3d(0, ${dismissOffset()}px, 0)` : undefined,
        "--sheet-from": `${dismissOffset()}px`,
      }}
      class={cn(
        "now-playing-sheet fixed inset-0 z-50 overflow-hidden bg-background outline-none",
        props.leaving && "pointer-events-none",
      )}
    >
      <div class="now-playing-backdrop absolute inset-0" aria-hidden="true">
        <BlurredArtwork
          coverArtId={props.track.coverArt}
          blurClass="blur-[80px]"
          class="size-full scale-110"
          iconClass="size-32"
        />
        <div class="absolute inset-0 bg-background/40" />
        <div class="absolute inset-0 bg-gradient-to-b from-background/10 via-transparent to-background/70" />
      </div>

      <div class="now-playing-content relative flex h-full flex-col px-6 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {/* Header: only the chevron, which puts the player back down. */}
        <div class="-mx-2 flex h-14 shrink-0 touch-none items-center gap-2"
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
            swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
            setDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            if (!swipe || swipe.id !== event.pointerId) return;
            const distance = sheetDrag(swipe, { x: event.clientX, y: event.clientY });
            if (distance === null) { swipe = undefined; setDragging(false); setDismissOffset(0); return; }
            setDismissOffset(distance);
          }}
          onPointerUp={() => {
            const dismiss = shouldDismissSheet(dismissOffset());
            swipe = undefined;
            setDragging(false);
            // Dismissing keeps the offset so the close slides on from there.
            if (dismiss) close();
            else setDismissOffset(0);
          }}
          onPointerCancel={() => { swipe = undefined; setDragging(false); if (!props.leaving) setDismissOffset(0); }}
          onLostPointerCapture={() => { swipe = undefined; setDragging(false); if (!props.leaving) setDismissOffset(0); }}
        >
          <SheetButton label={t("action.close")} onClick={close}>
            <ChevronDown class="size-6" />
          </SheetButton>
        </div>

        {/* Artwork, or the lyrics in its place. */}
        <div class="flex min-h-0 flex-1 flex-col justify-center py-4">
          <Show
            when={player.lyricsOpen()}
            fallback={
              <Cover
                coverArtId={props.track.coverArt}
                size={800}
                alt={props.track.album ?? props.track.title}
                class="mx-auto aspect-square w-full max-w-[min(100%,46vh)] rounded-2xl shadow-2xl ring-1 ring-foreground/10"
                iconClass="size-16"
              />
            }
          >
            <div class="-mx-6 flex min-h-0 flex-1 flex-col">
              <LyricsPanel song={props.track} active compact />
            </div>
          </Show>
        </div>

        {/* Title, artist and favorite. */}
        <div class="flex shrink-0 items-center gap-3">
          <div class="min-w-0 flex-1">
            <h2 class="truncate text-xl font-bold tracking-tight">
              {props.track.title}
            </h2>
            <p class="truncate text-sm text-muted-foreground">
              {props.track.artist || t("common.unknownArtist")}
            </p>
          </div>
          <SheetButton
            label={t(starred() ? "action.unlike" : "action.like")}
            active={starred()}
            onClick={() => void toggleStar()}
            class="-mr-2.5"
          >
            <Heart class={cn("size-6", starred() && "fill-current")} />
          </SheetButton>
        </div>

        {/* Seek bar. */}
        <div class="mt-4 shrink-0">
          <Slider
            value={position()}
            max={duration() || 1}
            step={1}
            disabled={duration() === 0}
            ariaLabel={t("player.nowPlaying")}
            onValueChange={(value) => setDrag(value)}
            onValueCommit={(value) => {
              player.seek(value);
              setDrag(null);
            }}
          />
          <div class="mt-1.5 flex items-center justify-between gap-2 text-[11px] tabular-nums text-muted-foreground">
            <span class="w-10">{formatTime(position())}</span>
            <QualityBadge class="min-w-0 truncate" />
            <span class="w-10 text-right">{formatTime(duration())}</span>
          </div>
        </div>

        {/* Transport. */}
        <div class="mt-3 flex shrink-0 items-center justify-between">
          <SheetButton
            label={t("action.shuffle")}
            active={player.state.shuffle}
            onClick={player.toggleShuffle}
            class="-ml-2.5"
          >
            <Shuffle class="size-5" />
          </SheetButton>
          <SheetButton label={t("action.previous")} onClick={player.previous}>
            <SkipBack class="size-8 fill-current" />
          </SheetButton>
          <button
            type="button"
            onClick={player.toggle}
            class="flex size-[4.5rem] cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform active:scale-95"
            aria-label={t(player.state.playing ? "action.pause" : "action.play")}
          >
            <Show
              when={player.state.playing}
              fallback={<Play class="ml-1 size-8 fill-current" />}
            >
              <Pause class="size-8 fill-current" />
            </Show>
          </button>
          <SheetButton label={t("action.next")} onClick={player.next}>
            <SkipForward class="size-8 fill-current" />
          </SheetButton>
          <SheetButton
            label={t("action.repeat")}
            active={player.state.repeat !== "off"}
            onClick={player.cycleRepeat}
            class="-mr-2.5"
          >
            <Show
              when={player.state.repeat === "one"}
              fallback={<Repeat class="size-5" />}
            >
              <Repeat1 class="size-5" />
            </Show>
          </SheetButton>
        </div>

        {/* Lyrics, auto mix, audio output (Android), sleep timer and queue. */}
        <div class="mt-4 flex shrink-0 items-center justify-between">
          <SheetButton
            label={t("player.lyrics")}
            active={player.lyricsOpen()}
            onClick={player.toggleLyrics}
            class="-ml-2.5"
          >
            <MicVocal class="size-5" />
          </SheetButton>
          <SheetButton
            label={t("action.autoMix")}
            active={player.state.radio}
            onClick={() => toggleAutoMix(player)}
          >
            <InfinityIcon
              class={cn("size-5", player.radioLoading() && "animate-pulse")}
            />
          </SheetButton>
          <OutputButton />
          <SleepTimerControl sheet />
          <SheetButton
            label={t("player.queue")}
            active={player.queueOpen()}
            // The queue sheet slides up over this player instead of closing it.
            onClick={() => player.setQueueOpen(!player.queueOpen())}
            class="-mr-2.5"
          >
            <ListMusic class="size-5" />
          </SheetButton>
        </div>
      </div>
    </div>
  );
}

export function NowPlaying() {
  const player = usePlayer();
  // Keep the player mounted for its slide-down after closing,
  // showing the track it had even if the queue was cleared meanwhile.
  const [leaving, setLeaving] = createSignal(false);
  const [lastTrack, setLastTrack] = createSignal<Song | null>(null);
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;

  createEffect(
    on(
      () => player.nowPlayingOpen(),
      (open, wasOpen) => {
        clearTimeout(leaveTimer);
        if (open) {
          setLeaving(false);
          return;
        }
        if (!wasOpen) return;
        setLeaving(true);
        // The sheet reports its own animation end; this only covers the case
        // where no animation runs (hidden window, animations disabled).
        leaveTimer = setTimeout(() => setLeaving(false), 700);
      },
    ),
  );
  onCleanup(() => clearTimeout(leaveTimer));
  const finishLeaving = () => {
    clearTimeout(leaveTimer);
    setLeaving(false);
  };

  createEffect(() => {
    const track = player.current();
    if (track) setLastTrack(track);
  });

  const track = () =>
    player.nowPlayingOpen()
      ? player.current()
      : leaving()
        ? lastTrack()
        : null;

  return (
    <Show when={track()}>
      {(current) => (
        <Show
          when={isNarrow()}
          fallback={<NowPlayingView track={current()} leaving={leaving()} onLeft={finishLeaving} />}
        >
          <PhoneNowPlaying track={current()} leaving={leaving()} onLeft={finishLeaving} />
        </Show>
      )}
    </Show>
  );
}
