import { LogicalSize } from "@tauri-apps/api/dpi";
import { emitTo, listen } from "@tauri-apps/api/event";
import { Effect, getCurrentWindow } from "@tauri-apps/api/window";
import { Infinity as InfinityIcon, ListMusic, Music, Pause, Pin, PinOff, Play, SkipBack, SkipForward, Trash2, X } from "lucide-solid";
import { createEffect, createMemo, createSignal, onCleanup, onMount, Show, type JSX } from "solid-js";
import { RadioQueueLoading } from "~/components/radio-queue-loading";
import { Slider } from "~/components/ui/slider";
import { VirtualList } from "~/components/virtual-list";
import { initI18n, t } from "~/i18n";
import { formatTime } from "~/lib/format";
import {
  MINI_PLAYER_ACTION, MINI_PLAYER_QUEUE, MINI_PLAYER_SETTING, MINI_PLAYER_STATE, MINI_PLAYER_WINDOW,
  type MiniPlayerAction, type MiniPlayerQueue, type MiniPlayerState,
} from "~/lib/mini-player";
import { isWindows } from "~/lib/platform";
import { writeSetting } from "~/lib/storage";
import { cn } from "~/lib/utils";

const QUEUE_ROW_HEIGHT = 40;

function QueueList(props: {
  queue: MiniPlayerQueue;
  onJump: (index: number, id: string) => void;
  onRemove: (index: number, id: string) => void;
}) {
  let scroller!: HTMLDivElement;
  onMount(() => {
    const frame = requestAnimationFrame(() => {
      scroller.scrollTop = Math.max(0, (props.queue.index - 1) * QUEUE_ROW_HEIGHT);
    });
    onCleanup(() => cancelAnimationFrame(frame));
  });

  return (
    <div ref={scroller} class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2">
      <Show when={props.queue.tracks.length > 0} fallback={<p class="px-2 py-4 text-center text-xs text-muted-foreground">{t("player.queueEmpty")}</p>}>
        <VirtualList items={props.queue.tracks} estimateSize={QUEUE_ROW_HEIGHT}>
          {(track, index) => {
            const current = () => index === props.queue.index;
            return (
              <div class={cn("flex h-10 items-center gap-1 rounded-md px-1 hover:bg-accent", current() && "bg-accent text-primary")}>
                <button
                  type="button"
                  aria-current={current() ? "true" : undefined}
                  onClick={() => props.onJump(index, track.id)}
                  class="flex h-full min-w-0 flex-1 items-center gap-2 rounded-md px-1 text-left text-xs focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  <span aria-hidden="true" class="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded bg-secondary text-muted-foreground">
                    <Music class="size-3.5" />
                    <Show when={track.cover} keyed>
                      {(cover) => (
                        <img src={cover} alt="" loading="lazy" decoding="async" draggable={false} class="absolute inset-0 size-full object-cover"
                          onError={(event) => { event.currentTarget.hidden = true; }} />
                      )}
                    </Show>
                    <Show when={current()}>
                      <span class="absolute inset-0 grid place-items-center bg-black/55 text-white">
                        <Music class="size-3.5" />
                      </span>
                    </Show>
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block truncate font-medium" title={track.title}>{track.title}</span>
                    <span class="block truncate text-[11px] text-muted-foreground">{track.artist ?? t("common.unknownArtist")}</span>
                  </span>
                  <Show when={track.duration !== undefined}>
                    <span class="shrink-0 text-[11px] tabular-nums text-muted-foreground">{formatTime(track.duration)}</span>
                  </Show>
                </button>
                <IconButton label={`${t("player.remove")}: ${track.title}`} onClick={() => props.onRemove(index, track.id)} class="size-7 text-muted-foreground hover:text-destructive">
                  <X class="size-4" />
                </IconButton>
              </div>
            );
          }}
        </VirtualList>
      </Show>
      <Show when={props.queue.autoMixLoading}>
        <RadioQueueLoading compact />
      </Show>
    </div>
  );
}

function IconButton(props: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
  class?: string;
  children: JSX.Element;
}) {
  return (
    <button
      type="button"
      title={props.label}
      aria-label={props.label}
      aria-pressed={props.pressed}
      aria-expanded={props.expanded}
      aria-controls={props.controls}
      disabled={props.disabled}
      onClick={props.onClick}
      class={cn("grid size-8 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-40", props.class)}
    >
      {props.children}
    </button>
  );
}

export default function MiniPlayer() {
  const appWindow = getCurrentWindow();
  const [state, setState] = createSignal<MiniPlayerState>();
  const [pinned, setPinned] = createSignal<boolean>();
  const [pinBusy, setPinBusy] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  const [seek, setSeek] = createSignal<number>();
  const [queueOpen, setQueueOpen] = createSignal(false);
  const [queueBusy, setQueueBusy] = createSignal(false);
  const [queue, setQueue] = createSignal<MiniPlayerQueue>();
  const track = () => state()?.track;
  const duration = () => state()?.duration ?? 0;
  const position = () => Math.min(seek() ?? state()?.position ?? 0, duration());
  const glass = () => state()?.appearance.style === "glass";
  const material = createMemo(() => glass() ? state()?.appearance.windowEffect ?? "none" : "none");

  // Apply the native material only when it changes, not on every playback update.
  if (isWindows) createEffect(() => {
    const effect = material();
    const root = document.documentElement;
    let current = true;
    onCleanup(() => { current = false; });

    if (effect === "none") delete root.dataset.windowEffect;
    const apply = effect === "none"
      ? appWindow.clearEffects()
      : appWindow.setEffects({ effects: [effect === "mica" ? Effect.Mica : Effect.Acrylic] });
    void apply.then(() => {
      if (current && effect !== "none") root.dataset.windowEffect = effect;
    }).catch((error) => {
      // Keep the CSS glass surface if the OS cannot apply the native material.
      if (!current) return;
      delete root.dataset.windowEffect;
      console.warn("Mini Player window effect unavailable", error);
    });
  });

  async function send(action: MiniPlayerAction) {
    try {
      await emitTo("main", MINI_PLAYER_ACTION, action);
    } catch (error) {
      setFailed(true);
      console.error("Mini Player command failed", error);
    }
  }

  onMount(() => {
    document.documentElement.classList.add("dark");
    void initI18n();
    void appWindow.isAlwaysOnTop().then(setPinned).catch(reportError);
    let disposed = false;
    const subscription = listen<MiniPlayerState>(MINI_PLAYER_STATE, ({ payload }) => {
      if (disposed) return;
      const root = document.documentElement;
      const appearance = payload.appearance;
      root.classList.toggle("dark", appearance.dark);
      root.dataset.style = appearance.style;
      root.style.colorScheme = appearance.dark ? "dark" : "light";
      root.style.setProperty("--brand-h", String(appearance.hue));
      root.style.setProperty("--glass-level", String(appearance.glassBrightness / 100));
      root.style.setProperty("--glass-level-light", String(appearance.glassBrightnessLight / 100));
      root.style.setProperty("--glass-blur", `${appearance.glassBlur}px`);
      root.style.setProperty("--window-opacity", String(appearance.windowOpacity / 100));
      setState(payload);
    }, { target: MINI_PLAYER_WINDOW });
    const queueSubscription = listen<MiniPlayerQueue>(MINI_PLAYER_QUEUE, ({ payload }) => {
      if (!disposed && queueOpen()) setQueue(payload);
    }, { target: MINI_PLAYER_WINDOW });
    const subscriptions = [subscription, queueSubscription];
    void Promise.all(subscriptions).then(() => {
      if (!disposed) void send({ type: "ready" });
    }, reportError);
    onCleanup(() => {
      disposed = true;
      for (const pending of subscriptions) void pending.then((off) => off(), () => {});
    });
  });

  function reportError(error: unknown) {
    setFailed(true);
    console.error("Mini Player window operation failed", error);
  }

  async function toggleQueue() {
    if (queueBusy()) return;
    const open = !queueOpen();
    setQueueBusy(true);
    try {
      // Keep the compact size in sync with the native window's initial size.
      await appWindow.setSize(new LogicalSize(340, open ? 398 : 174));
      setQueue(undefined);
      setQueueOpen(open);
      setFailed(false);
      await send({ type: "queue", open });
    } catch (error) {
      reportError(error);
    } finally {
      setQueueBusy(false);
    }
  }

  async function togglePin() {
    if (pinBusy() || pinned() === undefined) return;
    const next = !pinned();
    setPinBusy(true);
    try {
      await appWindow.setAlwaysOnTop(next);
      setPinned(next);
      await writeSetting(MINI_PLAYER_SETTING, next);
      setFailed(false);
    } catch (error) {
      reportError(error);
    } finally {
      setPinBusy(false);
    }
  }

  return (
    <main class="glass-panel relative isolate flex h-full flex-col overflow-hidden border border-border bg-card text-card-foreground">
      <Show when={glass() && track()?.cover} keyed>
        {(cover) => (
          <div aria-hidden="true" class="glass-backdrop pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <img src={cover} alt="" class="size-full scale-150 object-cover blur-[48px]" />
          </div>
        )}
      </Show>
      <header data-tauri-drag-region class="flex h-8 shrink-0 items-center border-b border-border px-2 text-xs text-muted-foreground">
        <span data-tauri-drag-region class="min-w-0 flex-1 select-none truncate pl-1 font-medium">
          {t("miniPlayer.title")}
        </span>
        <IconButton label={t("player.queue")} expanded={queueOpen()} controls={queueOpen() ? "mini-player-queue" : undefined} disabled={queueBusy() || !state()} onClick={() => void toggleQueue()} class={cn("size-7", queueOpen() && "text-primary")}>
          <ListMusic class="size-4" />
        </IconButton>
        <IconButton label={t("miniPlayer.alwaysOnTop")} pressed={pinned() ?? false} disabled={pinned() === undefined || pinBusy()} onClick={() => void togglePin()} class={cn("size-7", pinned() && "text-primary")}>
          <Show when={pinned()} fallback={<PinOff class="size-3.5" />}><Pin class="size-3.5 fill-current" /></Show>
        </IconButton>
        <IconButton label={t("action.close")} onClick={() => void appWindow.close().catch(reportError)} class="size-7 hover:bg-destructive hover:text-destructive-foreground">
          <X class="size-4" />
        </IconButton>
      </header>

      <div class="flex h-[140px] shrink-0 flex-col justify-between px-3 py-2.5">
        <div class="flex min-w-0 items-center gap-3">
          <div class="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-secondary text-muted-foreground">
            <Music class="size-5" />
            <Show when={track()?.cover} keyed>
              {(cover) => <img src={cover} alt="" draggable={false} class="absolute inset-0 size-full object-cover" onError={(event) => { event.currentTarget.hidden = true; }} />}
            </Show>
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold" title={track()?.title}>{track()?.title ?? t("player.nowPlaying")}</p>
            <p class="truncate text-xs text-muted-foreground" title={track()?.artist}>{track()?.artist ?? (track() ? "" : t("player.queueEmptyHint"))}</p>
          </div>
        </div>

        <div class="flex items-center justify-center gap-3">
          <IconButton label={t("action.previous")} disabled={!track()} onClick={() => void send({ type: "previous" })}>
            <SkipBack class="size-4 fill-current" />
          </IconButton>
          <IconButton label={t(state()?.playing ? "action.pause" : "action.play")} disabled={!track()} onClick={() => void send({ type: "toggle" })} class="size-9 rounded-full bg-primary text-primary-foreground hover:bg-primary/85">
            <Show when={state()?.playing} fallback={<Play class="ml-0.5 size-4 fill-current" />}><Pause class="size-4 fill-current" /></Show>
          </IconButton>
          <IconButton label={t("action.next")} disabled={!track()} onClick={() => void send({ type: "next" })}>
            <SkipForward class="size-4 fill-current" />
          </IconButton>
        </div>

        <div class="flex items-center gap-2 text-[11px] tabular-nums text-muted-foreground">
          <span class="min-w-8 text-right">{formatTime(position())}</span>
          <Slider ariaLabel={t("player.nowPlaying")} value={position()} max={duration() || 1} disabled={!track() || duration() <= 0}
            class="flex-1" onValueChange={setSeek} onValueCommit={(seconds) => {
              void send({ type: "seek", seconds });
              setSeek(undefined);
            }} />
          <span class="min-w-8">{formatTime(duration())}</span>
        </div>
      </div>
      <Show when={queueOpen()}>
        <section id="mini-player-queue" aria-labelledby="mini-player-queue-label" class="flex min-h-0 flex-1 flex-col border-t border-border pb-2">
          <header class="flex h-9 shrink-0 items-center gap-2 px-3 text-xs">
            <h2 id="mini-player-queue-label" class="font-semibold">{t("player.queue")}</h2>
            <Show when={queue()}>
              {(snapshot) => (
                <>
                  <span class="text-muted-foreground">{snapshot().tracks.length}</span>
                  <div class="ml-auto flex items-center gap-1">
                    <IconButton label={t("action.autoMix")} pressed={snapshot().autoMix} disabled={!snapshot().canAutoMix}
                      onClick={() => void send({ type: "auto-mix" })} class={cn("size-7 text-muted-foreground", snapshot().autoMix && "text-primary")}>
                      <InfinityIcon class={cn("size-4", snapshot().autoMixLoading && "motion-safe:animate-pulse")} />
                    </IconButton>
                    <IconButton label={t("player.clearQueue")} disabled={!snapshot().tracks.length}
                      onClick={() => void send({ type: "clear-queue" })} class="size-7 text-muted-foreground hover:text-destructive">
                      <Trash2 class="size-4" />
                    </IconButton>
                  </div>
                </>
              )}
            </Show>
          </header>
          <Show when={queue()} fallback={<p role="status" class="px-3 text-xs text-muted-foreground">{t("common.loading")}</p>}>
            {(snapshot) => (
              <QueueList queue={snapshot()}
                onJump={(index, id) => void send({ type: "jump", index, id })}
                onRemove={(index, id) => void send({ type: "remove", index, id })} />
            )}
          </Show>
        </section>
      </Show>
      <Show when={failed()}>
        <p role="alert" class="absolute bottom-1 left-2 right-2 rounded bg-destructive px-2 py-1 text-xs text-destructive-foreground">{t("miniPlayer.error")}</p>
      </Show>
    </main>
  );
}
