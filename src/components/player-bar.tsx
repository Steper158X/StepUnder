import { For, Show, createEffect, createMemo, createSignal, createUniqueId, onCleanup, type JSX } from "solid-js";
import { A, useNavigate } from "@solidjs/router";
import {
  EllipsisVertical,
  Heart,
  Infinity as InfinityIcon,
  ListMusic,
  MicVocal,
  Pause,
  PictureInPicture2,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Square,
  Timer,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-solid";
import { usePlayer } from "~/player/store";
import { autoHidePlayer } from "~/state/settings";
import { nextSleepTime, type SleepTimeDraft } from "~/player/sleep-timer";
import { useServers } from "~/state/servers";
import { useDownloads } from "~/state/downloads";
import { downloadOnStar } from "~/state/settings";
import { intlLocale, t, type MessageKey } from "~/i18n";
import { formatTime } from "~/lib/format";
import { audioQuality } from "~/lib/audio-quality";
import { subsonicErrorKey } from "~/lib/subsonic";
import { cn } from "~/lib/utils";
import { isDesktopApp, isMobile } from "~/lib/platform";
import { openMiniPlayer } from "~/lib/mini-player";
import { toast } from "~/components/toaster";
import { Cover } from "~/components/common";
import { TrackMenu } from "~/components/track-menu";
import { DropdownMenuTrigger } from "~/components/ui/dropdown-menu";
import { Slider } from "~/components/ui/slider";
import { Button } from "~/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "~/components/ui/dialog";
import { Select } from "~/components/ui/select";

function ControlButton(props: {
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  label: string;
  children: import("solid-js").JSX.Element;
  class?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => props.onClick?.()}
      disabled={props.disabled}
      title={props.label}
      aria-label={props.label}
      class={cn(
        "flex cursor-pointer items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground disabled:cursor-default disabled:opacity-40 max-md:p-2",
        props.active && "text-primary hover:text-primary",
        props.class,
      )}
    >
      {props.children}
    </button>
  );
}

function MiniPlayerControl() {
  const [opening, setOpening] = createSignal(false);

  async function open() {
    if (opening()) return;
    setOpening(true);
    try {
      await openMiniPlayer();
    } catch (error) {
      console.error("Failed to open Mini Player", error);
      toast(t("miniPlayer.error"), undefined, "error");
    } finally {
      setOpening(false);
    }
  }

  return (
    <ControlButton label={t("miniPlayer.open")} disabled={opening()} onClick={() => void open()}>
      <PictureInPicture2 class="size-4" />
    </ControlButton>
  );
}

/** Favorite state of the playing track, shared by the bar and the phone player. */
export function useCurrentStar() {
  const player = usePlayer();
  const servers = useServers();
  const downloads = useDownloads();
  const [starBusy, setStarBusy] = createSignal(false);
  const track = () => player.current();

  const starred = () => {
    const current = track();
    return current ? player.isStarred(current) : false;
  };

  async function toggleStar() {
    const current = track();
    const client = servers.client();
    if (!current || !client || starBusy()) return;
    setStarBusy(true);
    const next = !starred();
    try {
      if (next) await client.star(current.id);
      else await client.unstar(current.id);
      player.patchSongStar(current.id, next);
      // Phones show the filled heart; a toast would cover the controls.
      if (!isMobile) {
        toast(t(next ? "toast.starred" : "toast.unstarred"), undefined, "success");
      }
      if (next && downloadOnStar()) downloads.download([current]);
    } catch (error) {
      toast(t(subsonicErrorKey(error) as MessageKey), undefined, "error");
    } finally {
      setStarBusy(false);
    }
  }

  return { starred, toggleStar };
}

/** Starts or stops the auto-mix radio from the playing track. */
export function toggleAutoMix(player: ReturnType<typeof usePlayer>) {
  const current = player.current();
  if (player.state.radio) player.stopRadio();
  else if (current) player.startRadio(current);
}

const sleepTimerPresets = [15, 30, 45, 60] as const;
const sleepTimerPeriods = [{ value: "AM", label: "AM" }, { value: "PM", label: "PM" }];

/**
 * Sleep timer button and its dialog. `sheet` styles the button like the other
 * controls in the phone full screen player.
 */
export function SleepTimerControl(props: { class?: string; sheet?: boolean }) {
  const player = usePlayer();
  const [open, setOpen] = createSignal(false);
  const [now, setNow] = createSignal(Date.now());
  const [draft, setDraft] = createSignal<SleepTimeDraft>({ hour: "", minute: "", period: "AM" });
  const [attempted, setAttempted] = createSignal(false);
  const [preset, setPreset] = createSignal<(typeof sleepTimerPresets)[number] | null>(null);
  let title: HTMLHeadingElement | undefined;
  const hintId = createUniqueId();
  const dayMinute = createMemo(() => Math.floor(now() / 60_000));
  const target = createMemo(() => nextSleepTime(draft(), dayMinute() * 60_000));
  const active = () => player.sleepDeadline() !== null;
  const label = () => t(active() ? "player.sleepTimerActive" : "player.sleepTimer");
  const remaining = () => formatTime(Math.max(0, Math.ceil(((player.sleepDeadline() ?? now()) - now()) / 1000)));
  const invalid = () => preset() === null && attempted() && target().status !== "ready";
  const inputClass = "h-10 w-full rounded-md border border-input bg-background px-2 text-center text-base tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  createEffect(() => {
    if (!open()) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    onCleanup(() => clearInterval(interval));
  });

  function changeOpen(value: boolean) {
    if (value) {
      setNow(Date.now());
      setDraft({ hour: "", minute: "", period: "AM" });
      setPreset(null);
      setAttempted(false);
    }
    setOpen(value);
  }

  function updateDraft(update: Partial<SleepTimeDraft>) {
    setPreset(null);
    setDraft((value) => ({ ...value, ...update }));
  }

  function submitTime(event: SubmitEvent) {
    event.preventDefault();
    const current = Date.now();
    const minutes = preset();
    setNow(current);

    if (minutes !== null) {
      player.startSleepTimerAt(current + minutes * 60_000);
    } else {
      const result = nextSleepTime(draft(), current);
      setAttempted(result.status !== "ready");
      if (result.status !== "ready") return;
      player.startSleepTimerAt(result.deadline);
    }
    title?.focus();
  }

  function hint() {
    if (preset() !== null) return t("player.sleepTimerLocalTime");
    const result = target();
    if (result.status === "ready") {
      if (result.day === "today") return t("player.sleepTimerToday");
      if (result.day === "tomorrow") return t("player.sleepTimerTomorrow");
      const date = new Date(result.deadline).toLocaleDateString(intlLocale(), { weekday: "long" });
      return t("player.sleepTimerLater", { date });
    }
    if (result.status === "unavailable") return t("player.sleepTimerUnavailable");
    return t(attempted() ? "player.sleepTimerInvalid" : "player.sleepTimerLocalTime");
  }

  function timeInput(part: "hour" | "minute"): JSX.Element {
    return (
      <label class="min-w-0 space-y-1 text-xs font-medium text-muted-foreground">
        <span>{t(part === "hour" ? "player.sleepTimerHour" : "player.sleepTimerMinute")}</span>
        <input
          type="text"
          inputmode="numeric"
          placeholder={part === "hour" ? "12" : "00"}
          autocomplete="off"
          class={inputClass}
          value={draft()[part]}
          onInput={(event) => updateDraft({ [part]: event.currentTarget.value })}
        />
      </label>
    );
  }

  return (
    <Dialog open={open()} onOpenChange={changeOpen}>
      <DialogTrigger
        title={label()}
        aria-label={label()}
        class={cn(
          props.sheet
            ? "relative flex shrink-0 cursor-pointer items-center justify-center rounded-full p-2.5 text-foreground/75 transition-[color,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-90"
            : "flex shrink-0 cursor-pointer items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active() && (props.sheet ? "text-primary" : "bg-primary/10 text-primary hover:text-primary"),
          props.class,
        )}
      >
        <Timer class={props.sheet ? "size-5" : "size-4"} aria-hidden="true" />
      </DialogTrigger>
      <DialogContent
        class="max-h-full max-w-sm space-y-5 overflow-y-auto max-[360px]:p-4"
        onOpenAutoFocus={(event) => { event.preventDefault(); title?.focus(); }}
      >
        <DialogTitle ref={title} tabIndex={-1} class="pr-7 outline-none">
          {t("player.sleepTimer")}
        </DialogTitle>
        <Show when={active()}>
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3">
            <div>
              <p aria-hidden="true" class="text-xs font-medium text-muted-foreground">{t("player.sleepTimerRemaining")}</p>
              <p role="timer" aria-live="off" aria-label={t("player.sleepTimerRemaining")} class="text-3xl leading-tight font-semibold text-primary tabular-nums">
                {remaining()}
              </p>
            </div>
            <Button variant="outline" size="sm" class="h-9 max-w-full whitespace-normal" onClick={() => {
              player.cancelSleepTimer();
              title?.focus();
            }}>
              {t("player.sleepTimerCancel")}
            </Button>
          </div>
        </Show>
        <form class="space-y-4" onSubmit={submitTime}>
          <fieldset class="space-y-2">
            <legend class="mb-2 text-sm font-medium">{t("player.sleepTimerPresets")}</legend>
            <div class="grid grid-cols-2 gap-2">
              <For each={sleepTimerPresets}>
                {(minutes) => (
                  <Button
                    variant={preset() === minutes ? "default" : "outline"}
                    aria-pressed={preset() === minutes}
                    class="h-auto min-h-10 px-2 whitespace-normal"
                    onClick={() => {
                      setPreset(minutes);
                      setAttempted(false);
                    }}
                  >
                    {t("player.sleepTimerMinutes", { minutes })}
                  </Button>
                )}
              </For>
            </div>
          </fieldset>
          <fieldset aria-describedby={hintId} aria-invalid={invalid()} class="space-y-2 border-t pt-4">
            <legend class="mb-2 text-sm font-medium">{t("player.sleepTimerCustom")}</legend>
            <div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_5.5rem] items-end gap-2">
              {timeInput("hour")}
              {timeInput("minute")}
              <div class="space-y-1 text-xs font-medium text-muted-foreground">
                <span aria-hidden="true">AM / PM</span>
                <Select
                  aria-label="AM / PM"
                  class="[&_button]:h-10 [&_button]:bg-background [&_button]:text-foreground"
                  options={sleepTimerPeriods}
                  value={draft().period}
                  onChange={(period) => updateDraft({ period: period === "PM" ? "PM" : "AM" })}
                />
              </div>
            </div>
            <p id={hintId} aria-live="polite" class={cn("text-xs text-muted-foreground", invalid() && "text-destructive")}>
              {hint()}
            </p>
          </fieldset>
          <Button type="submit" class="mt-1 min-h-10 w-full">{t("player.sleepTimerSet")}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Format, bit depth and sample rate of what is playing: yellow for the
 * original file, red when the server converts it.
 */
export function QualityBadge(props: { class?: string }) {
  const player = usePlayer();
  const quality = () => {
    const song = player.current();
    return song ? audioQuality(song, player.sourceUrl()) : null;
  };
  return (
    <Show when={quality()}>
      {(info) => (
        <span
          title={`${t(info().original ? "player.qualityOriginal" : "player.qualityConverted")}: ${info().label}`}
          class={cn(
            "shrink-0 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
            info().original
              ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
              : "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400",
            props.class,
          )}
        >
          {info().label}
        </span>
      )}
    </Show>
  );
}

export function PlayerBar(props: {
  floating?: boolean;
  ref?: (element: HTMLDivElement) => void;
}) {
  const player = usePlayer();
  const navigate = useNavigate();
  const { starred, toggleStar } = useCurrentStar();
  const [drag, setDrag] = createSignal<number | null>(null);

  const track = () => player.current();
  const duration = () => player.state.duration || track()?.duration || 0;
  const position = () => drag() ?? player.state.position;

  /** "Play" in the track menu: resume, or start the playing track over. */
  function playFromMenu() {
    if (player.state.playing) player.seek(0);
    else player.play();
  }

  const volumeIcon = () => {
    if (player.state.muted || player.state.volume === 0) return VolumeX;
    if (player.state.volume < 0.5) return Volume1;
    return Volume2;
  };

  return (
    <div
      ref={props.ref}
      class={cn(
        "player-bar shrink-0",
        // The phone full screen player brings its own controls.
        player.nowPlayingOpen() && "max-md:hidden",
        // Phones show no bar until something is loaded.
        !track() && "max-md:hidden",
        props.floating
          ? "glass-panel absolute inset-x-2 bottom-2 z-10 animate-fade-in rounded-2xl border border-border/50 bg-card/55 shadow-2xl shadow-black/30 backdrop-blur-2xl backdrop-saturate-150 transition-[background-color,border-color] duration-300 focus-within:border-border/80 focus-within:bg-card/85 hover:border-border/80 hover:bg-card/85 md:inset-x-3 md:bottom-3"
          : "glass-bar border-t border-border/60 bg-card/50 backdrop-blur",
      )}
      data-layout={props.floating ? "floating" : "docked"}
      // Wider windows slide the bar away until there is something to play.
      data-hidden={
        autoHidePlayer() && player.state.queue.length === 0 ? "" : undefined
      }
    >
      {/* Phones: tapping the track opens the full screen player. */}
      <div class="relative overflow-hidden rounded-[inherit] md:hidden">
        <div class="flex items-center gap-3 px-3 py-2">
          <button
            type="button"
            onClick={() => player.setNowPlayingOpen(true)}
            disabled={!track()}
            aria-label={t("player.openFullscreen")}
            class="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
          >
            <Cover
              coverArtId={track()?.coverArt}
              size={96}
              alt={track()?.album ?? track()?.title ?? ""}
              class="size-11 shrink-0 rounded-md shadow-sm"
            />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium">
                {track()?.title ?? t("player.nothingPlaying")}
              </p>
              <p
                class={cn(
                  "truncate text-xs text-muted-foreground",
                  player.state.error && "text-destructive",
                )}
              >
                {player.state.error ??
                  track()?.artist ??
                  t("player.queueEmptyHint")}
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={player.toggle}
            disabled={!track()}
            class="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow transition-transform active:scale-95 disabled:cursor-default disabled:opacity-40"
            aria-label={t(player.state.playing ? "action.pause" : "action.play")}
          >
            <Show
              when={player.state.playing}
              fallback={<Play class="ml-0.5 size-4 fill-current" />}
            >
              <Pause class="size-4 fill-current" />
            </Show>
          </button>
        </div>
        <div
          aria-hidden="true"
          class="absolute inset-x-0 bottom-0 h-0.5 bg-foreground/10"
        >
          <div
            class="h-full bg-primary transition-[width] duration-300 ease-linear"
            style={{
              width: `${duration() > 0 ? Math.min((position() / duration()) * 100, 100) : 0}%`,
            }}
          />
        </div>
      </div>

      <div
        class={cn(
          "max-md:hidden",
          "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-3 py-2.5 md:grid-cols-[minmax(0,1fr)_minmax(320px,1.5fr)_minmax(0,1fr)] md:gap-4 md:px-4 md:py-0",
          props.floating ? "md:h-[80px]" : "md:h-[92px]",
        )}
      >
        <div class="flex min-w-0 items-center gap-2.5 md:gap-3">
          <button
            type="button"
            onClick={() => player.setNowPlayingOpen(!player.nowPlayingOpen())}
            disabled={!track()}
            title={t(
              player.nowPlayingOpen()
                ? "action.close"
                : "player.openFullscreen",
            )}
            aria-label={t(
              player.nowPlayingOpen()
                ? "action.close"
                : "player.openFullscreen",
            )}
            class="group shrink-0 cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
          >
            <Cover
              coverArtId={track()?.coverArt}
              size={96}
              alt={track()?.album ?? track()?.title ?? ""}
              class="size-11 rounded-md shadow-sm transition-transform duration-200 group-enabled:group-hover:scale-105 md:size-12"
            />
          </button>
          <div class="min-w-0">
            <p class="truncate text-sm font-medium">
              <Show
                when={track()?.albumId}
                fallback={track()?.title ?? t("player.nothingPlaying")}
              >
                {(albumId) => (
                  <A
                    href={`/album/${albumId()}`}
                    title={track()?.album ?? track()?.title}
                    class="cursor-pointer rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {track()?.title}
                  </A>
                )}
              </Show>
            </p>
            <p
              class={cn(
                "truncate text-xs text-muted-foreground",
                player.state.error && "text-destructive",
              )}
            >
              <Show
                when={player.state.error}
                fallback={
                  <Show
                    when={track()?.artistId}
                    fallback={
                      track()?.artist ?? t("player.queueEmptyHint")
                    }
                  >
                    {(artistId) => (
                      <A
                        href={`/artist/${artistId()}`}
                        title={track()?.artist}
                        class="cursor-pointer rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {track()?.artist}
                      </A>
                    )}
                  </Show>
                }
              >
                {player.state.error}
              </Show>
            </p>
          </div>
          <Show when={track()}>
            {(song) => (
              <TrackMenu dropdown song={song()} onPlay={playFromMenu}>
                <DropdownMenuTrigger
                  class="-mx-1 shrink-0 cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[expanded]:bg-accent data-[expanded]:text-foreground"
                  title={t("action.more")}
                  aria-label={t("action.more")}
                >
                  <EllipsisVertical class="size-4" />
                </DropdownMenuTrigger>
              </TrackMenu>
            )}
          </Show>
          <Show when={track()}>
            <button
              type="button"
              onClick={() => void toggleStar()}
              class={cn(
                "-ml-2 hidden shrink-0 cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground disabled:cursor-default sm:block",
                starred() && "text-primary hover:text-primary",
              )}
              aria-label={t(starred() ? "action.unlike" : "action.like")}
            >
              <Heart class={cn("size-4", starred() && "fill-current")} />
            </button>
          </Show>
          <QualityBadge class="hidden lg:inline-block" />
        </div>

        <div class="col-span-2 row-start-2 flex min-w-0 flex-col items-center gap-1 md:col-span-1 md:col-start-auto md:row-start-auto">
          <div class="flex items-center gap-0.5 md:gap-1">
            <ControlButton
              label={t("action.stop")}
              onClick={player.stop}
              disabled={!track()}
            >
              <Square class="size-3.5 fill-current" />
            </ControlButton>
            <ControlButton
              label={t("action.shuffle")}
              active={player.state.shuffle}
              onClick={player.toggleShuffle}
            >
              <Shuffle class="size-4" />
            </ControlButton>
            <ControlButton
              label={t("action.previous")}
              onClick={player.previous}
              disabled={!track()}
            >
              <SkipBack class="size-4 fill-current" />
            </ControlButton>
            <button
              type="button"
              onClick={player.toggle}
              disabled={!track()}
              class="mx-1 flex size-10 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow transition-transform hover:scale-105 disabled:cursor-default disabled:opacity-40 md:size-9"
              aria-label={t(player.state.playing ? "action.pause" : "action.play")}
            >
              <Show
                when={player.state.playing}
                fallback={<Play class="ml-0.5 size-4 fill-current" />}
              >
                <Pause class="size-4 fill-current" />
              </Show>
            </button>
            <ControlButton
              label={t("action.next")}
              onClick={player.next}
              disabled={!track()}
            >
              <SkipForward class="size-4 fill-current" />
            </ControlButton>
            <ControlButton
              label={t("action.repeat")}
              active={player.state.repeat !== "off"}
              onClick={player.cycleRepeat}
            >
              <Show
                when={player.state.repeat === "one"}
                fallback={<Repeat class="size-4" />}
              >
                <Repeat1 class="size-4" />
              </Show>
            </ControlButton>
            <ControlButton
              label={t("action.autoMix")}
              active={player.state.radio}
              disabled={!track()}
              onClick={() => toggleAutoMix(player)}
            >
              <InfinityIcon
                class={cn("size-4", player.radioLoading() && "animate-pulse")}
              />
            </ControlButton>
          </div>

          <div class="player-progress flex w-full items-center gap-2">
            <span class="w-8 shrink-0 text-right text-[10px] tabular-nums text-muted-foreground md:w-9 md:text-[11px]">
              {formatTime(position())}
            </span>
            <Slider
              value={position()}
              max={duration() || 1}
              step={1}
              disabled={!track() || duration() === 0}
              ariaLabel={t("player.nowPlaying")}
              class="flex-1"
              onValueChange={(value) => setDrag(value)}
              onValueCommit={(value) => {
                player.seek(value);
                setDrag(null);
              }}
            />
            <span class="w-8 shrink-0 text-[10px] tabular-nums text-muted-foreground md:w-9 md:text-[11px]">
              {formatTime(duration())}
            </span>
          </div>
        </div>

        <div class="col-start-2 row-start-1 flex items-center justify-end gap-0.5 md:col-start-auto md:row-start-auto md:gap-1.5">
          <SleepTimerControl />
          <Show when={isDesktopApp}>
            <MiniPlayerControl />
          </Show>
          <ControlButton
            label={t("player.lyrics")}
            active={player.lyricsOpen() && player.nowPlayingOpen()}
            disabled={!track()}
            onClick={player.toggleLyrics}
          >
            <MicVocal class="size-4" />
          </ControlButton>
          <ControlButton
            label={t("player.queue")}
            active={player.queueOpen()}
            onClick={() => {
              if (player.nowPlayingOpen()) {
                player.setNowPlayingOpen(false);
                navigate("/");
                player.setQueueOpen(true);
                return;
              }
              player.setQueueOpen(!player.queueOpen());
            }}
            class="relative"
          >
            <ListMusic class="size-4" />
            <Show when={player.state.queue.length > 0}>
              <span class="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold text-primary-foreground">
                {player.state.queue.length}
              </span>
            </Show>
          </ControlButton>
          <div class="flex min-w-0 items-center gap-1.5">
            <ControlButton
              label={t(player.state.muted ? "action.unmute" : "action.mute")}
              onClick={player.toggleMute}
            >
              {(() => {
                const Icon = volumeIcon();
                return <Icon class="size-4" />;
              })()}
            </ControlButton>
            <Slider
              value={player.state.muted ? 0 : player.state.volume * 100}
              max={100}
              step={1}
              class="w-24 min-w-8"
              ariaLabel={t("action.volume")}
              onValueChange={(value) => player.setVolume(value / 100)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
