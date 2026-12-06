import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  on,
  onCleanup,
} from "solid-js";
import {
  Infinity as InfinityIcon,
  ListMusic,
  LoaderCircle,
  Maximize2,
  MicVocal,
  Trash2,
  X,
} from "lucide-solid";
import { usePlayer } from "~/player/store";
import { autoHidePlayer, sideLyrics } from "~/state/settings";
import { LyricsPanel } from "~/components/now-playing";
import { toggleAutoMix } from "~/components/player-bar";
import { t } from "~/i18n";
import { formatTime } from "~/lib/format";
import { cn } from "~/lib/utils";
import { isNarrow } from "~/lib/platform";
import { Cover, EmptyState, PlayingBars } from "~/components/common";
import { Button } from "~/components/ui/button";
import { VirtualList } from "~/components/virtual-list";

/**
 * The right column: the queue, and (with the side lyrics setting) a lyrics
 * card above it. Lyrics fill the column while the queue is closed and share
 * it half and half while it is open; app.css `.side-column` runs the motion.
 */
export function QueuePanel() {
  return (
    <Show when={isNarrow()} fallback={<SidePanel />}>
      <QueueSheet />
    </Show>
  );
}

/**
 * Phones: the queue pops up from the bottom over half the screen and slides
 * back down when closed. Phones have no room for the side lyrics column.
 */
function QueueSheet() {
  const player = usePlayer();
  const [leaving, setLeaving] = createSignal(false);
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;

  createEffect(
    on(player.queueOpen, (open, wasOpen) => {
      clearTimeout(leaveTimer);
      if (open) {
        setLeaving(false);
        return;
      }
      if (!wasOpen) return;
      setLeaving(true);
      leaveTimer = setTimeout(() => setLeaving(false), 280);
    }),
  );
  onCleanup(() => clearTimeout(leaveTimer));

  const close = () => player.setQueueOpen(false);

  return (
    <Show when={player.queueOpen() || leaving()}>
      <div class={cn("fixed inset-0 z-[60]", leaving() && "pointer-events-none")}>
        <div
          aria-hidden="true"
          onClick={close}
          class={cn(
            "absolute inset-0 bg-black/50",
            leaving() ? "animate-fade-out" : "animate-fade-in",
          )}
        />
        <aside
          role="dialog"
          aria-label={t("player.queue")}
          class={cn(
            "absolute inset-x-0 bottom-0 flex h-[50dvh] flex-col overflow-hidden rounded-t-2xl border-t border-border/60 bg-card pb-[env(safe-area-inset-bottom)] shadow-2xl",
            leaving() ? "animate-sheet-down" : "animate-sheet-up",
          )}
        >
          <div class="flex shrink-0 justify-center pt-2" aria-hidden="true">
            <div class="h-1 w-10 rounded-full bg-muted-foreground/40" />
          </div>
          <div class="min-h-0 flex-1">
            <QueueList class="w-full max-w-none" />
          </div>
        </aside>
      </div>
    </Show>
  );
}

/** Stays true a little after `shown` ends, so content can slide out. */
function lingering(shown: () => boolean) {
  const [held, setHeld] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  createEffect(
    on(shown, (value) => {
      clearTimeout(timer);
      if (value) setHeld(true);
      else timer = setTimeout(() => setHeld(false), 340);
    }),
  );
  onCleanup(() => clearTimeout(timer));

  return () => shown() || held();
}

function SidePanel() {
  const player = usePlayer();
  const lyricsShown = createMemo(
    () => sideLyrics() && player.current() !== null,
  );
  // The button that opens the queue is on the player bar, so an empty queue
  // hides along with the bar.
  const queueShown = createMemo(
    () =>
      player.queueOpen() &&
      (!autoHidePlayer() || player.state.queue.length > 0),
  );
  const open = () => queueShown() || lyricsShown();
  const lyricsMounted = lingering(lyricsShown);
  const queueMounted = lingering(queueShown);

  return (
    <aside
      class="app-side-panel glass-bar glass-inset flex w-[22rem] shrink-0 flex-col overflow-hidden border-l border-border/60 bg-card/25 md:mb-[var(--player-space,0px)]"
      data-hidden={open() ? undefined : ""}
      inert={open() ? undefined : true}
      aria-label={t("player.queue")}
    >
      <Show
        when={lyricsMounted()}
        fallback={
          <Show when={queueMounted()}>
            <QueueList />
          </Show>
        }
      >
        <div
          class="side-column h-full w-[22rem] max-w-[92vw]"
          data-queue={player.queueOpen() ? "open" : "closed"}
        >
          <SideLyrics />
          <div
            class="side-queue min-h-0 overflow-hidden border-t border-border/60"
            inert={player.queueOpen() ? undefined : true}
          >
            <Show when={queueMounted()}>
              <QueueList />
            </Show>
          </div>
        </div>
      </Show>
    </aside>
  );
}

function SideLyrics() {
  const player = usePlayer();

  return (
    <section
      class="flex min-h-0 flex-col overflow-hidden"
      aria-label={t("player.lyrics")}
    >
      <div class="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-4">
        <div class="flex items-center gap-2">
          <MicVocal class="size-4 text-muted-foreground" />
          <h2 class="text-sm font-semibold">{t("player.lyrics")}</h2>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => player.toggleLyrics()}
          title={t("player.nowPlaying")}
          aria-label={t("player.nowPlaying")}
        >
          <Maximize2 class="size-4" />
        </Button>
      </div>
      <div class="flex min-h-0 flex-1 flex-col">
        <Show when={player.current()}>
          {(song) => (
            <LyricsPanel
              song={song()}
              active={!player.nowPlayingOpen()}
              compact
            />
          )}
        </Show>
      </div>
    </section>
  );
}

/** `large` is the roomier layout used by the full screen player. */
export function QueueList(props: { class?: string; large?: boolean }) {
  const player = usePlayer();
  const large = () => props.large === true;

  return (
    <div class={cn("flex h-full w-[22rem] max-w-[92vw] flex-col", props.class)}>
      <div
        class={cn(
          "flex shrink-0 items-center justify-between gap-2 border-b border-border/60 px-4",
          large() ? "h-16" : "h-14",
        )}
      >
        <div class="flex items-center gap-2">
          <ListMusic class={cn("text-muted-foreground", large() ? "size-5" : "size-4")} />
          <h2 class={cn("font-semibold", large() ? "text-lg" : "text-sm")}>{t("player.queue")}</h2>
          <span class={cn("text-muted-foreground", large() ? "text-sm" : "text-xs")}>
            {player.state.queue.length}
          </span>
        </div>
        <div class="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={!player.current()}
            onClick={() => toggleAutoMix(player)}
            class={cn(player.state.radio && "text-primary hover:text-primary")}
            title={t("action.autoMix")}
            aria-label={t("action.autoMix")}
            aria-pressed={player.state.radio}
          >
            <InfinityIcon
              class={cn("size-4", player.radioLoading() && "animate-pulse")}
            />
          </Button>
          <Show when={player.state.queue.length > 0}>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => player.clearQueue()}
              title={t("player.clearQueue")}
              aria-label={t("player.clearQueue")}
            >
              <Trash2 class="size-4" />
            </Button>
          </Show>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => player.setQueueOpen(false)}
            aria-label={t("action.close")}
          >
            <X class="size-4" />
          </Button>
        </div>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto p-2">
        <Show
          when={player.state.queue.length > 0}
          fallback={
            <EmptyState
              icon={<ListMusic class="size-5" />}
              title={t("player.queueEmpty")}
              description={t("player.queueEmptyHint")}
              class="mt-6 border-none"
            />
          }
        >
          <VirtualList items={player.state.queue} estimateSize={large() ? 68 : 48}>
            {(song, index) => {
              const isCurrent = () => index === player.state.index;
              return (
                <div
                  class={cn(
                    "group flex items-center rounded-md transition-colors hover:bg-accent/60",
                    large() ? "gap-3.5 rounded-lg px-2.5 py-2" : "gap-2.5 px-1.5 py-1.5",
                    isCurrent() && "bg-accent/50",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => player.jumpTo(index)}
                    class={cn(
                      "relative shrink-0 overflow-hidden",
                      large() ? "size-12 rounded-md" : "size-9 rounded",
                    )}
                    aria-label={t("action.play")}
                  >
                    <Cover
                      coverArtId={song.coverArt}
                      size={large() ? 96 : 64}
                      alt={song.album ?? song.title}
                      class={large() ? "size-12 rounded-md" : "size-9 rounded"}
                    />
                    <Show when={isCurrent()}>
                      <span class="absolute inset-0 flex items-center justify-center bg-black/55">
                        <PlayingBars paused={!player.state.playing} />
                      </span>
                    </Show>
                  </button>
                  <button
                    type="button"
                    onClick={() => player.jumpTo(index)}
                    class="min-w-0 flex-1 text-left"
                  >
                    <p
                      class={cn(
                        "truncate font-medium",
                        large() ? "text-[15px]" : "text-xs",
                        isCurrent() && "text-primary",
                      )}
                    >
                      {song.title}
                    </p>
                    <p
                      class={cn(
                        "truncate text-muted-foreground",
                        large() ? "mt-0.5 text-[13px]" : "text-[11px]",
                      )}
                    >
                      {song.artist ?? t("common.unknownArtist")}
                    </p>
                  </button>
                  <span
                    class={cn(
                      "tabular-nums text-muted-foreground",
                      large() ? "text-[13px]" : "text-[11px]",
                    )}
                  >
                    {formatTime(song.duration)}
                  </span>
                  <button
                    type="button"
                    // Touch screens have no hover, so phones always show it.
                    class="rounded p-1 text-muted-foreground opacity-0 transition-colors hover:text-destructive group-hover:opacity-100 max-md:opacity-100"
                    onClick={() => player.removeAt(index)}
                    aria-label={t("player.remove")}
                  >
                    <Trash2 class={large() ? "size-4" : "size-3.5"} />
                  </button>
                </div>
              );
            }}
          </VirtualList>
        </Show>
        <Show when={player.radioLoading()}>
          <div role="status" aria-live="polite">
            <div class="flex items-center gap-2 px-1.5 pb-1 pt-3 text-xs text-muted-foreground">
              <LoaderCircle class="size-3.5 animate-spin text-primary" />
              {t("radio.loading")}
            </div>
            <For each={[0, 1, 2, 3]}>
              {(row) => (
                <div
                  class="flex animate-pulse items-center gap-2.5 px-1.5 py-1.5"
                  style={{ "animation-delay": `${row * 150}ms` }}
                >
                  <div class="size-9 shrink-0 rounded bg-muted" />
                  <div class="flex-1 space-y-1.5">
                    <div class="h-2.5 w-3/4 rounded bg-muted" />
                    <div class="h-2 w-1/2 rounded bg-muted/70" />
                  </div>
                </div>
              )}
            </For>
          </div>
        </Show>
      </div>
    </div>
  );
}
