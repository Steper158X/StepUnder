import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  on,
  onCleanup,
  onMount,
  untrack,
  useContext,
  type Accessor,
  type JSX,
} from "solid-js";
import { createStore } from "solid-js/store";
import type { Song } from "~/lib/types";
import { useServers } from "~/state/servers";
import {
  audioDeviceId,
  audioPlayer,
  discordPresence,
  maxBitRate,
  mpvAudioDevice,
  preferLocal,
  scrobble,
  setAudioPlayer,
  streamFormat,
  visualizer,
} from "~/state/settings";
import { convertFileSrc } from "@tauri-apps/api/core";
import { localPath } from "~/state/downloads";
import { applyAudioOutput, claimAudioSessions } from "~/lib/audio-output";
import {
  mpvEnsure,
  mpvLoad,
  mpvPause,
  mpvSeek,
  mpvSetAudioDevice,
  mpvSetMute,
  mpvSetVolume,
  mpvStop,
  onMpvEnd,
  onMpvState,
  type MpvSnapshot,
} from "~/lib/mpv";
import { isTauri } from "~/lib/platform";
import {
  clearAndroidMedia,
  hasAndroidMedia,
  onAndroidMediaAction,
  updateAndroidMedia,
} from "~/lib/android-media";
import {
  hasNativePlayer,
  nativeLoad,
  nativePause,
  nativePlay,
  nativeSeek,
  nativeSetMuted,
  nativeSetQueue,
  nativeSnapshot,
  nativeNext,
  nativePrevious,
  nativeSetVolume,
  nativeStop,
  onNativePlayerEvent,
  type NativePlayerEvent,
  type NativeQueueSnapshot,
  type NativeTrack,
} from "~/lib/android-player";
import { planStream } from "./stream-policy";
import { clearDiscordPresence, updateDiscordPresence } from "~/lib/discord";
import { readSetting, writeSetting } from "~/lib/storage";
import { toast } from "~/components/toaster";
import { t } from "~/i18n";

export type RepeatMode = "off" | "all" | "one";

export interface PlayerState {
  queue: Song[];
  index: number;
  playing: boolean;
  loading: boolean;
  position: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  error: string | null;
  sourceName: string | null;
  /** Track radio: the queue keeps growing with songs Navidrome finds similar. */
  radio: boolean;
}

interface PersistedPlayer {
  serverId: string;
  queue: Song[];
  index: number;
  position: number;
  volume: number;
  shuffle: boolean;
  repeat: RepeatMode;
  radio?: boolean;
  sourceName?: string | null;
}

/** How many songs a radio asks Navidrome for at a time. */
const RADIO_BATCH = 30;
const RADIO_HISTORY_LIMIT = 50;
/** Fewer new songs than this and the radio also tries the broader sources. */
const RADIO_MIN = 10;
/** A radio source slower than this is skipped so the queue fills quickly. */
const RADIO_SOURCE_TIMEOUT = 8000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

export interface PlayerContextValue {
  state: PlayerState;
  current: Accessor<Song | null>;
  queueOpen: Accessor<boolean>;
  setQueueOpen: (open: boolean) => void;
  nowPlayingOpen: Accessor<boolean>;
  setNowPlayingOpen: (open: boolean) => void;
  lyricsOpen: Accessor<boolean>;
  toggleLyrics: () => void;
  /** URL the current track plays from: a local file, the original stream or a conversion. */
  sourceUrl: Accessor<string | null>;
  /** The element playing audio, or null when mpv or ExoPlayer plays it. */
  webAudio: Accessor<HTMLAudioElement | null>;
  /**
   * Reloads the current song in CORS mode, at the same position, so the
   * visualizer can read it now instead of from the next song.
   */
  prepareVisualizer: () => void;
  playNow: (songs: Song[], index?: number, sourceName?: string) => void;
  playSong: (song: Song, context?: Song[], sourceName?: string) => void;
  startRadio: (song: Song) => void;
  stopRadio: () => void;
  /** True while the radio is fetching more songs for the queue. */
  radioLoading: Accessor<boolean>;
  addToQueue: (songs: Song[]) => void;
  playNext: (songs: Song[]) => void;
  toggle: () => void;
  play: () => void;
  pause: () => void;
  sleepDeadline: Accessor<number | null>;
  startSleepTimerAt: (deadline: number) => void;
  cancelSleepTimer: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  removeAt: (index: number) => void;
  jumpTo: (index: number) => void;
  clearQueue: () => void;
  isCurrent: (songId: string) => boolean;
  /** Works for songs and albums: anything with an id and `starred`. */
  isStarred: (item: { id: string; starred?: string }) => boolean;
  patchSongStar: (songId: string, starred: boolean) => void;
  /** Works for songs and albums: anything with an id and `userRating`. */
  ratingOf: (item: { id: string; userRating?: number }) => number;
  patchSongRating: (songId: string, rating: number) => void;
}

type PlaybackSource = Pick<NativeTrack, "url" | "fallbackUrl" | "compatibilityUrl">;

const PlayerContext = createContext<PlayerContextValue>();

const INITIAL_STATE: PlayerState = {
  queue: [],
  index: -1,
  playing: false,
  loading: false,
  position: 0,
  duration: 0,
  volume: 0.8,
  muted: false,
  shuffle: false,
  repeat: "off",
  error: null,
  sourceName: null,
  radio: false,
};

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function PlayerProvider(props: { children: JSX.Element }) {
  const servers = useServers();
  const [state, setState] = createStore<PlayerState>({ ...INITIAL_STATE });
  const [queueOpen, setQueueOpen] = createSignal(false);
  const [nowPlayingOpen, setNowPlayingOpenSignal] = createSignal(false);
  const [lyricsOpen, setLyricsOpen] = createSignal(false);
  const [sleepDeadline, setSleepDeadline] = createSignal<number | null>(null);
  let sleepTimeout: ReturnType<typeof setTimeout> | undefined;
  const [persisted, setPersisted] = createSignal<PersistedPlayer | null>(null);
  // Star state shared by the player bar and every track list, so toggling a
  // favorite anywhere updates all of them.
  const [starOverrides, setStarOverrides] = createSignal<Record<string, boolean>>(
    {},
  );
  // Same idea for ratings, keyed by song id.
  const [ratingOverrides, setRatingOverrides] = createSignal<
    Record<string, number>
  >({});

  function setNowPlayingOpen(open: boolean) {
    // Keep the lyrics state: closing and re-opening the full screen player
    // returns to whichever view the user was last looking at.
    setNowPlayingOpenSignal(open);
  }

  function toggleLyrics() {
    // Lyrics are only closed from the full screen player; elsewhere the
    // button brings them back into view.
    if (lyricsOpen() && nowPlayingOpen()) {
      setLyricsOpen(false);
      return;
    }
    setLyricsOpen(true);
    setNowPlayingOpenSignal(true);
  }

  const audio = new Audio();
  audio.preload = "metadata";
  audio.volume = INITIAL_STATE.volume;

  // The MPV engine is validated lazily so a persisted "mpv" setting cannot
  // leave the app with a dead player when libmpv is not installed.
  const [mpvReady, setMpvReady] = createSignal(false);
  // Whether the engine currently has our track loaded. libmpv reports
  // END_FILE (reason STOP) when a file is replaced, which must not clear this.
  let mpvLoaded = false;
  // mpv renames its mixer entry for every file it loads, even when playback
  // never pauses between tracks, so each load needs its own claim.
  let mpvAudible = false;
  let mpvSource: (PlaybackSource & { autoplay: boolean }) | null = null;
  let webSource: (PlaybackSource & { autoplay: boolean }) | null = null;
  let webPlayAttempt = 0;

  // Android: ExoPlayer plays everything; the web and mpv engines are unused.
  const nativeEngine = hasNativePlayer();
  // Whether ExoPlayer has our current track loaded.
  let nativeLoaded = false;
  let nativeRecovery: PersistedPlayer | null = null;
  const [nativeReady, setNativeReady] = createSignal(!nativeEngine);
  let nativeServerId: string | null = null;
  let nativeQueueSignature = "";
  let pendingNativeSnapshot: Extract<NativePlayerEvent, { type: "snapshot" }> | null = null;
  const queueSignature = (queue: Song[], repeat: RepeatMode, shuffle: boolean, sourceName: string | null, radio = state.radio) =>
    JSON.stringify([queue, repeat, shuffle, sourceName, radio]);

  function usingMpv() {
    return !nativeEngine && isTauri && audioPlayer() === "mpv";
  }

  let pendingSeek = 0;
  let scrobbledCurrent = false;
  let restoreAttempted = false;
  let playerSettingsLoaded = false;
  let saveTimer: ReturnType<typeof setTimeout> | undefined;

  const current = createMemo<Song | null>(
    () => state.queue[state.index] ?? null,
  );

  // Hide the full screen player again when the queue is cleared.
  createEffect(() => {
    if (!current()) setNowPlayingOpen(false);
  });

  function updateMediaSession(track: Song) {
    if (!("mediaSession" in navigator)) return;
    try {
      const client = servers.client();
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist ?? "",
        album: track.album ?? "",
        artwork:
          track.coverArt && client
            ? [
                {
                  src: client.coverUrl(track.coverArt, 512),
                  sizes: "512x512",
                  type: "image/jpeg",
                },
              ]
            : [],
      });
    } catch (error) {
      console.warn("MediaSession metadata failed", error);
    }
  }

  function reportNowPlaying(track: Song) {
    const client = servers.client();
    if (!client || !scrobble()) return;
    void client.scrobble(track.id, false).catch(() => undefined);
  }

  function maybeScrobble() {
    const track = current();
    const client = servers.client();
    if (!track || !client || scrobbledCurrent || !scrobble()) return;
    if (state.duration > 30 && state.position > state.duration / 2) {
      scrobbledCurrent = true;
      void client.scrobble(track.id, true).catch(() => undefined);
    }
  }

  function syncMediaSessionPosition(position: number, duration: number) {
    if (duration <= 0) return;
    try {
      if (!("mediaSession" in navigator)) return;
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: 1,
        position: Math.min(Math.max(position, 0), duration),
      });
    } catch {
      // not supported
    }
  }

  function applyMpvSnapshot(snapshot: MpvSnapshot) {
    if (!usingMpv() || !mpvSource) return;
    // mpv renames its mixer entry after each track title; take it back.
    const audible = snapshot.playing && !snapshot.loading;
    if (audible && !mpvAudible) claimAudioSessions();
    mpvAudible = audible;
    // mpv reports "not playing" while it opens or buffers a track, so whether
    // the player is paused comes from the last play or pause command instead.
    setState({
      position: snapshot.position,
      playing: mpvSource.autoplay,
      loading: snapshot.loading,
      ...(snapshot.duration > 0 ? { duration: snapshot.duration } : {}),
    });
    maybeScrobble();
    syncMediaSessionPosition(snapshot.position, snapshot.duration);
  }

  function loadMpvSource(source: PlaybackSource, position: number, autoplay: boolean) {
    const attempt = { ...source, autoplay };
    mpvSource = attempt;
    setLoadedUrl(source.url);
    mpvLoaded = false;
    mpvAudible = false;
    setState("playing", autoplay);
    void mpvLoad(source.url, {
      position,
      autoplay,
      volume: state.volume,
      muted: state.muted,
      audioDevice: mpvAudioDevice(),
    }).then(() => {
      if (usingMpv() && mpvSource === attempt) mpvLoaded = true;
    }, (error) => {
      if (usingMpv() && mpvSource === attempt) handleMpvError(String(error));
    });
  }

  function handleMpvError(error: string) {
    if (!mpvSource) return;
    const { fallbackUrl, autoplay } = mpvSource;
    if (fallbackUrl && servers.client()) {
      setState({ error: null, loading: true });
      loadMpvSource({ url: fallbackUrl }, state.position, autoplay);
      return;
    }
    mpvSource = null;
    mpvLoaded = false;
    setState({ playing: false, loading: false, error: t("player.mpvError") });
    toast(t("player.mpvError"), error, "error");
  }

  function handleMpvEnd(payload: { eof: boolean; error?: string | null }) {
    if (!usingMpv() || !mpvSource) return;
    if (payload.error) {
      handleMpvError(payload.error);
      return;
    }
    if (!payload.eof) {
      // Replacing a file (next/previous/jump) also reports END_FILE with the
      // STOP reason. That is not a real stop, so keep the engine marked as
      // loaded or pause/mute/seek would be skipped for the new track.
      return;
    }
    mpvSource = null;
    mpvLoaded = false;
    advance(true);
  }

  function localFile(track: Song): string | null {
    const serverId = servers.activeId();
    return isTauri && (preferLocal() || !servers.client()) && serverId
      ? localPath(serverId, track.id)
      : null;
  }

  // ExoPlayer picks its source itself; it starts from the planned one.
  const [loadedUrl, setLoadedUrl] = createSignal<string | null>(null);
  const sourceUrl = createMemo(() => {
    const track = current();
    if (!track) return null;
    if (!nativeEngine) return loadedUrl();
    return playbackSource(track, localFile(track), "android").url || null;
  });

  function playbackSource(
    track: Song,
    local: string | null,
    engine: "web" | "android" | "mpv",
  ): PlaybackSource {
    const client = servers.client();
    const plan = planStream(track, engine, { maxBitRate: maxBitRate(), format: streamFormat() }, local);
    const localUrl = local && (plan.useLocal || !client)
      ? (engine === "web" ? convertFileSrc(local) : local)
      : undefined;
    const primary = client?.streamUrl(track.id, plan.primary);
    return {
      url: localUrl ?? primary ?? "",
      fallbackUrl: localUrl ? primary : undefined,
      compatibilityUrl: plan.compatibility && client ? client.streamUrl(track.id, plan.compatibility) : undefined,
    };
  }

  const nativeSources = new Map<string, PlaybackSource & Pick<NativeTrack, "artworkUrl">>();
  let nativeSourceClient: ReturnType<typeof servers.client> = null;
  function nativeQueue(index = state.index, position = state.position, autoplay = state.playing): NativeQueueSnapshot {
    const client = servers.client();
    if (client !== nativeSourceClient) {
      nativeSources.clear();
      nativeSourceClient = client;
    }
    const items = state.queue.map(song => {
      const local = localFile(song);
      const key = JSON.stringify([servers.activeId(), song.id, song.suffix, song.contentType, song.coverArt, local, maxBitRate(), streamFormat()]);
      let source = nativeSources.get(key);
      if (!source) {
        source = {
          ...playbackSource(song, local, "android"),
          artworkUrl: song.coverArt && client ? client.coverUrl(song.coverArt, 512) : undefined,
        };
        nativeSources.set(key, source);
      }
      return { id: song.id, song: { ...song }, ...source };
    });
    return {
      items,
      currentIndex: index, position, autoplay,
      repeat: state.repeat, shuffle: state.shuffle, radio: state.radio,
      serverId: servers.activeId(), sourceName: state.sourceName,
      volume: state.volume, muted: state.muted,
    };
  }

  function handleNativeEvent(event: NativePlayerEvent) {
    if (!nativeEngine) return;
    switch (event.type) {
      case "snapshot":
      case "state": {
        if (!servers.activeId()) {
          if (event.type === "snapshot") pendingNativeSnapshot = event;
          return;
        }
        if (event.serverId !== servers.activeId()) {
          nativeLoaded = false;
          if (event.type !== "snapshot" || event.items.length > 0) nativeStop();
          setNativeReady(true);
          return;
        }
        const changed = (event.type === "snapshot" && !nativeLoaded) || state.index !== event.currentIndex ||
          (event.type === "snapshot" && current()?.id !== event.items[event.currentIndex]?.id) ||
          (event.type === "state" && event.transition);
        restoreAttempted = true;
        if (event.type === "snapshot" || event.playing || !state.error) nativeLoaded = true;
        nativeServerId = event.serverId;
        if (event.type === "snapshot") {
          const queue = event.items.map(item => item.song);
          nativeQueueSignature = queueSignature(queue, event.repeat, event.shuffle, event.sourceName, event.radio);
          setState({ queue, index: event.currentIndex,
            repeat: event.repeat, shuffle: event.shuffle, radio: event.radio, sourceName: event.sourceName });
          nativeLoaded = event.items.length > 0;
          setNativeReady(true);
        } else setState("index", event.currentIndex);
        if (changed) {
          scrobbledCurrent = false;
          const track = current();
          if (track) { updateMediaSession(track); reportNowPlaying(track); }
        }
        setState({
          position: event.position,
          volume: event.volume,
          muted: event.muted,
          playing: event.playing,
          loading: event.loading,
          duration: event.duration > 0 ? event.duration : (current()?.duration ?? 0),
          ...(event.playing && !event.loading ? { error: null } : {}),
        });
        maybeScrobble();
        break;
      }
      case "recovery":
        if (event.items?.length && event.serverId) {
          nativeRecovery = { serverId: event.serverId, queue: event.items.map(item => item.song),
            index: event.currentIndex ?? 0, position: event.position ?? 0,
            volume: event.volume ?? 0.8, repeat: event.repeat ?? "off", shuffle: event.shuffle ?? false,
            sourceName: event.sourceName, radio: event.radio };
          setPersisted(nativeRecovery);
        }
        setNativeReady(true);
        break;
      case "error":
        console.warn("ExoPlayer playback failed", event.message);
        nativeLoaded = false;
        setState({
          playing: false,
          loading: false,
          error: t("player.streamError"),
        });
        break;
    }
  }

  function loadAndPlay(
    index: number,
    options: { autoplay?: boolean; position?: number } = {},
  ) {
    if (nativeEngine && (!nativeReady() || (nativeLoaded && nativeServerId !== servers.activeId()))) return;
    const client = servers.client();
    const track = state.queue[index];
    if (!track) return;
    const local = localFile(track);
    if (!client && !local) {
      setState({ playing: false, loading: false, error: t("player.streamError") });
      return;
    }
    if (nativeEngine && !client && state.queue.some((song) => !localFile(song))) {
      const queue = state.queue.filter((song) => localFile(song));
      index = state.queue.slice(0, index).filter((song) => localFile(song)).length;
      setState("queue", queue);
    }

    scrobbledCurrent = false;
    const resumeAt = options.position ?? 0;
    pendingSeek = resumeAt;

    setState({
      index,
      error: null,
      loading: true,
      position: resumeAt,
      duration: track.duration ?? 0,
    });

    updateMediaSession(track);
    reportNowPlaying(track);

    if (nativeEngine) {
      if (!nativeReady()) return;
      nativeLoaded = true;
      nativeServerId = servers.activeId();
      nativeQueueSignature = queueSignature(state.queue, state.repeat, state.shuffle, state.sourceName);
      nativeLoad(nativeQueue(index, resumeAt, options.autoplay !== false));
      return;
    }

    if (usingMpv()) {
      clearWebSource();
      loadMpvSource(playbackSource(track, local, "mpv"), resumeAt, options.autoplay !== false);
      return;
    }

    setWebSource(playbackSource(track, local, "web"), options.autoplay !== false);
  }

  function clearWebSource() {
    webSource = null;
    webPlayAttempt++;
    audio.pause();
    audio.removeAttribute("src");
  }

  // Origins whose streams failed to load in CORS mode this session.
  const corsBlocked = new Set<string>();
  const originOf = (url: string) => {
    try {
      return new URL(url, globalThis.location?.href).origin;
    } catch {
      return url;
    }
  };

  function setWebSource(source: PlaybackSource, autoplay: boolean) {
    webPlayAttempt++;
    setLoadedUrl(source.url);
    webSource = { ...source, autoplay };
    // The visualizer can only read audio fetched in CORS mode; anything else
    // captures as silence. Only ask for it while the visualizer is on.
    const cors = untrack(visualizer) && !corsBlocked.has(originOf(source.url));
    audio.crossOrigin = cors ? "anonymous" : null;
    audio.src = source.url;
    if (autoplay) playWebSource(webSource);
    else setState({ playing: false, loading: false });
  }

  function playWebSource(source: NonNullable<typeof webSource>) {
    source.autoplay = true;
    const attempt = ++webPlayAttempt;
    void audio.play().catch((error: DOMException) => {
      if (attempt !== webPlayAttempt || error.name === "AbortError") return;
      if (error.name === "NotSupportedError") {
        handleWebError(audio.error?.code ?? MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED);
      } else {
        source.autoplay = false;
        setState({ playing: false, loading: false, error: t("player.streamError") });
      }
    });
  }

  function prepareVisualizer() {
    const source = webSource;
    if (nativeEngine || usingMpv() || !source || audio.crossOrigin) return;
    if (!untrack(visualizer) || corsBlocked.has(originOf(source.url))) return;
    const playing = !audio.paused;
    pendingSeek = audio.readyState > 0 ? audio.currentTime : (pendingSeek || state.position);
    setState({ position: pendingSeek, loading: playing });
    setWebSource(source, playing);
  }

  function handleWebError(code: number) {
    const source = webSource;
    if (!source) return;
    // A server without CORS headers refuses CORS mode: play it the plain way.
    if (audio.crossOrigin && code !== MediaError.MEDIA_ERR_ABORTED) {
      corsBlocked.add(originOf(source.url));
      pendingSeek = audio.readyState > 0 ? audio.currentTime : (pendingSeek || state.position);
      setState({ position: pendingSeek, error: null, loading: true });
      setWebSource(source, source.autoplay);
      return;
    }
    const formatError = code === MediaError.MEDIA_ERR_DECODE || code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED;
    const useCompatibility = formatError && !!source.compatibilityUrl;
    const url = useCompatibility ? source.compatibilityUrl : source.fallbackUrl;
    if (url && code !== MediaError.MEDIA_ERR_ABORTED) {
      pendingSeek = audio.readyState > 0 ? audio.currentTime : (pendingSeek || state.position);
      setState({ position: pendingSeek, error: null, loading: true });
      setWebSource({ url, compatibilityUrl: useCompatibility ? undefined : source.compatibilityUrl }, source.autoplay);
      return;
    }
    source.autoplay = false;
    webPlayAttempt++;
    setState({ playing: false, loading: false, error: t("player.streamError") });
  }

  function playNow(songs: Song[], index = 0, sourceName?: string) {
    const list = songs.filter(Boolean);
    if (!list.length) return;
    const safeIndex = Math.min(Math.max(index, 0), list.length - 1);
    if (!servers.client() && !localFile(list[safeIndex])) return;
    restoreAttempted = true;
    stopRadio();
    setState({
      queue: [...list],
      index: safeIndex,
      sourceName: sourceName ?? null,
      position: 0,
      duration: list[safeIndex]?.duration ?? 0,
    });
    loadAndPlay(safeIndex, { autoplay: true });
  }

  // ---------------------------------------------------------------- radio
  // Bumped whenever the radio stops or restarts so a slow response from an
  // older radio never lands in the new queue.
  let radioToken = 0;
  let radioFetching = false;
  const [radioLoading, setRadioLoading] = createSignal(false);

  function stopRadio() {
    radioToken += 1;
    radioFetching = false;
    setRadioLoading(false);
    if (state.radio) setState("radio", false);
  }

  /**
   * Asks Navidrome for songs like the seed, from the closest match outwards:
   * similar songs, similar artists, the artist's top songs, the same genre
   * and finally random songs. Similarity needs an external agent (Last.fm)
   * that often knows nothing about a song, so the later sources keep the
   * radio from running dry. Anything in `exclude` is dropped so the radio
   * does not repeat itself.
   */
  async function fetchRadioSongs(seed: Song, exclude: Set<string>) {
    const client = servers.client();
    if (!client) return [];
    const sources: Array<[string, () => Promise<Song[]>]> = [
      ["getSimilarSongs", () => client.getSimilarSongs(seed.id, RADIO_BATCH)],
      [
        "getSimilarSongs2",
        async () =>
          seed.artistId
            ? client.getSimilarSongs2(seed.artistId, RADIO_BATCH)
            : [],
      ],
      [
        "getTopSongs",
        async () =>
          seed.artist ? client.getTopSongs(seed.artist, RADIO_BATCH) : [],
      ],
      [
        "getSongsByGenre",
        async () =>
          seed.genre
            ? shuffled(await client.getSongsByGenre(seed.genre, 200))
            : [],
      ],
      ["getRandomSongs", () => client.getRandomSongs(RADIO_BATCH)],
    ];

    // Ask every source at once; a slow similarity lookup on the server must
    // not hold up the broader sources behind it.
    const pending = sources.map(
      ([name, load]) =>
        [name, withTimeout(load(), RADIO_SOURCE_TIMEOUT)] as const,
    );
    for (const [, promise] of pending) promise.catch(() => undefined);

    const seen = new Set(exclude);
    const found: Song[] = [];
    for (const [name, promise] of pending) {
      if (found.length >= RADIO_MIN) break;
      let songs: Song[] = [];
      try {
        songs = await promise;
      } catch (error) {
        console.warn(`Radio: ${name} failed`, error);
      }
      for (const song of songs) {
        if (!song?.id || seen.has(song.id)) continue;
        seen.add(song.id);
        found.push(song);
        if (found.length >= RADIO_BATCH) break;
      }
    }
    return found;
  }

  async function extendRadio(seed: Song, notifyEmpty: boolean) {
    if (radioFetching) return;
    radioFetching = true;
    setRadioLoading(true);
    const token = radioToken;
    const songs = await fetchRadioSongs(
      seed,
      new Set(state.queue.map((song) => song.id)),
    );
    if (token !== radioToken) return;
    radioFetching = false;
    setRadioLoading(false);
    if (!songs.length) {
      // Nothing new to add; stop so the effect below does not keep asking.
      setState("radio", false);
      if (notifyEmpty) {
        toast(t("radio.empty"), t("radio.emptyHint"), "error");
      }
      return;
    }
    const trim = Math.max(0, state.index - RADIO_HISTORY_LIMIT);
    setState({
      queue: [...state.queue.slice(trim), ...songs],
      index: state.index - trim,
    });
  }

  function startRadio(song: Song) {
    const sourceName = t("radio.source", { name: song.title });
    const playing = current();
    if (playing?.id === song.id) {
      // Already on this song: rebuild the queue around it without
      // restarting playback.
      stopRadio();
      setState({ queue: [playing], index: 0, sourceName });
    } else {
      playNow([song], 0, sourceName);
    }
    // Start the request before flagging the radio, so the effect that keeps
    // the radio going sees a fetch in flight and leaves this one (which
    // reports an empty result) alone.
    const pending = extendRadio(song, true);
    setState("radio", true);
    void pending;
  }

  function playSong(song: Song, context?: Song[], sourceName?: string) {
    if (context && context.length) {
      const index = context.findIndex((item) => item.id === song.id);
      playNow(context, index >= 0 ? index : 0, sourceName);
    } else {
      playNow([song], 0, sourceName);
    }
  }

  function addToQueue(songs: Song[]) {
    if (!songs.length) return;
    setState("queue", (queue) => [...queue, ...songs]);
    if (state.index < 0) {
      setState({ index: 0, duration: songs[0]?.duration ?? 0 });
    }
  }

  function playNext(songs: Song[]) {
    if (!songs.length) return;
    setState("queue", (queue) => {
      const copy = [...queue];
      copy.splice(state.index + 1, 0, ...songs);
      return copy;
    });
  }

  function play() {
    if (!state.queue.length) return;
    if (state.index < 0) {
      loadAndPlay(0, { autoplay: true });
      return;
    }
    if (nativeEngine) {
      if (!nativeLoaded) {
        loadAndPlay(state.index, {
          autoplay: true,
          position: state.position,
        });
        return;
      }
      nativePlay();
      return;
    }
    if (usingMpv()) {
      const source = mpvSource;
      if (!source) {
        loadAndPlay(state.index, {
          autoplay: true,
          position: state.position,
        });
        return;
      }
      source.autoplay = true;
      setState("playing", true);
      void mpvPause(false).catch(() => {
        source.autoplay = false;
        if (usingMpv() && mpvSource === source) setState({ playing: false, loading: false });
      });
      return;
    }
    if (!webSource) {
      loadAndPlay(state.index, {
        autoplay: true,
        position: state.position,
      });
      return;
    }
    playWebSource(webSource);
  }

  function pause() {
    if (nativeEngine) {
      nativePause();
      return;
    }
    if (usingMpv()) {
      if (mpvSource) mpvSource.autoplay = false;
      setState("playing", false);
      void mpvPause(true).catch(() => undefined);
      return;
    }
    if (webSource) webSource.autoplay = false;
    webPlayAttempt++;
    audio.pause();
  }

  function cancelSleepTimer() {
    clearTimeout(sleepTimeout);
    sleepTimeout = undefined;
    setSleepDeadline(null);
  }

  function reconcileSleepTimer() {
    const deadline = sleepDeadline();
    if (deadline === null) return;
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      cancelSleepTimer();
      pause();
    } else {
      clearTimeout(sleepTimeout);
      sleepTimeout = setTimeout(reconcileSleepTimer, remaining);
    }
  }

  function startSleepTimerAt(deadline: number) {
    setSleepDeadline(deadline);
    reconcileSleepTimer();
  }

  /** Pause and rewind to the start of the current track. */
  function stop() {
    pause();
    if (state.index >= 0) seek(0);
  }

  function toggle() {
    if (state.playing) pause();
    else play();
  }

  function navigationIndex(step: -1 | 0 | 1, wrap: boolean): number | null {
    const { queue, index } = state;
    const localOnly = isTauri && !nativeEngine && !servers.client();
    let candidate = index;
    for (let checked = 0; checked < (step === 0 ? 1 : queue.length); checked++) {
      candidate += step;
      if (candidate < 0 || candidate >= queue.length) {
        if (!wrap) break;
        candidate = step < 0 ? queue.length - 1 : 0;
      }
      const track = queue[candidate];
      if (track && (!localOnly || localFile(track))) return candidate;
    }
    return null;
  }

  function advance(auto: boolean) {
    if (!state.queue.length) return;
    const repeatCurrent = auto && state.repeat === "one";
    const index = navigationIndex(repeatCurrent ? 0 : 1, !auto || state.repeat === "all");
    if (index !== null) {
      loadAndPlay(index, { autoplay: auto || state.playing });
    } else if (auto) {
      pause();
      setState({ playing: false, loading: false });
    }
  }

  function next() {
    if (nativeEngine && nativeLoaded) { nativeNext(); return; }
    advance(false);
  }

  function previous() {
    if (nativeEngine && nativeLoaded) { nativePrevious(); return; }
    if (state.position > 3) {
      seek(0);
      return;
    }
    const index = navigationIndex(-1, true);
    if (index !== null) loadAndPlay(index, { autoplay: state.playing });
  }

  function seek(seconds: number) {
    const duration = state.duration || current()?.duration || 0;
    const value = Math.min(Math.max(seconds, 0), duration > 0 ? duration : seconds);
    if (nativeEngine) {
      nativeSeek(value);
    } else if (usingMpv()) {
      void mpvSeek(value).catch(() => undefined);
    } else if (Number.isFinite(value)) {
      if (audio.readyState === 0) pendingSeek = value;
      else audio.currentTime = value;
    }
    setState("position", value);
    scheduleDiscordPresence(0);
  }

  function setVolume(value: number) {
    const clamped = Math.min(Math.max(value, 0), 1);
    setState({ volume: clamped, muted: clamped === 0 ? state.muted : false });
  }

  function toggleMute() {
    setState("muted", (muted) => !muted);
  }

  function toggleShuffle() {
    if (!state.shuffle) {
      const currentTrack = state.queue[state.index];
      const rest = state.queue.filter((_, index) => index !== state.index);
      const queue = currentTrack ? [currentTrack, ...shuffled(rest)] : shuffled(rest);
      setState({ queue, index: currentTrack ? 0 : state.index, shuffle: true });
    } else {
      setState("shuffle", false);
    }
  }

  function cycleRepeat() {
    setState("repeat", (mode) =>
      mode === "off" ? "all" : mode === "all" ? "one" : "off",
    );
  }

  function clearQueue() {
    clearWebSource();
    try {
      audio.load();
    } catch {
      // ignore
    }
    if (usingMpv()) void mpvStop().catch(() => undefined);
    mpvSource = null;
    mpvLoaded = false;
    if (nativeEngine) nativeStop();
    nativeLoaded = false;
    stopRadio();
    setState({
      queue: [],
      index: -1,
      playing: false,
      loading: false,
      position: 0,
      duration: 0,
      sourceName: null,
      error: null,
    });
    toast(t("toast.queueCleared"));
  }

  function removeAt(index: number) {
    if (index < 0 || index >= state.queue.length) return;
    const wasCurrent = index === state.index;
    const wasPlaying = state.playing;
    const queue = state.queue.filter((_, position) => position !== index);

    if (!queue.length) {
      clearQueue();
      return;
    }

    if (wasCurrent) {
      const target = Math.min(index, queue.length - 1);
      setState({ queue, index: target });
      loadAndPlay(target, { autoplay: wasPlaying });
      return;
    }

    setState({
      queue,
      index: index < state.index ? state.index - 1 : state.index,
    });
  }

  function jumpTo(index: number) {
    if (index < 0 || index >= state.queue.length) return;
    loadAndPlay(index, { autoplay: true });
  }

  function isCurrent(songId: string) {
    return current()?.id === songId;
  }

  function isStarred(item: { id: string; starred?: string }) {
    return starOverrides()[item.id] ?? Boolean(item.starred);
  }

  function patchSongStar(songId: string, starred: boolean) {
    setStarOverrides((overrides) => ({ ...overrides, [songId]: starred }));
    setState("queue", (queue) =>
      queue.map((song) =>
        song.id === songId
          ? { ...song, starred: starred ? new Date().toISOString() : undefined }
          : song,
      ),
    );
  }

  function ratingOf(item: { id: string; userRating?: number }) {
    return ratingOverrides()[item.id] ?? item.userRating ?? 0;
  }

  function patchSongRating(songId: string, rating: number) {
    setRatingOverrides((overrides) => ({ ...overrides, [songId]: rating }));
    setState("queue", (queue) =>
      queue.map((song) =>
        song.id === songId
          ? { ...song, userRating: rating || undefined }
          : song,
      ),
    );
  }

  function savePosition() {
    void writeSetting("playerPosition", {
      serverId: servers.activeId(),
      songId: current()?.id,
      index: state.index,
      position: state.position,
    });
  }

  function saveNow() {
    const serverId = servers.activeId();
    if (!playerSettingsLoaded || !servers.ready() || !nativeReady()) return;
    if (!serverId || state.queue.length === 0) {
      void writeSetting("player", null);
      return;
    }
    const payload: PersistedPlayer = {
      serverId,
      queue: state.queue,
      index: state.index,
      position: state.position,
      volume: state.volume,
      shuffle: state.shuffle,
      repeat: state.repeat,
      radio: state.radio,
      sourceName: state.sourceName,
    };
    void writeSetting("player", payload);
    savePosition();
  }

  function scheduleSave(delay = 700) {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, delay);
  }

  // ------------------------------------------------------------- discord
  // Discord's IPC has no push channel, so the activity is only updated when
  // the track, play state or seek position changes. The progress bar itself is
  // driven by Discord from the timestamps.
  let discordTimer: ReturnType<typeof setTimeout> | undefined;
  let discordCleared = true;

  function clipDiscord(value: string): string {
    // Discord truncates detail/state/large text at 128 characters.
    return value.length > 128 ? `${value.slice(0, 127)}…` : value;
  }

  function pushDiscordPresence() {
    const track = current();
    if (!isTauri || !discordPresence() || !track) {
      // The effect can fire several times in a row; only send one clear.
      if (!discordCleared) {
        discordCleared = true;
        void clearDiscordPresence();
      }
      return;
    }

    const client = servers.client();
    const playing = state.playing;
    const duration = state.duration || track.duration || 0;
    let start: number | undefined;
    let end: number | undefined;
    if (playing && duration > 0) {
      const position = Math.min(Math.max(state.position, 0), duration);
      start = Date.now() - Math.round(position * 1000);
      end = start + Math.round(duration * 1000);
    }
    const subtitle = [track.artist, track.album].filter(Boolean).join(" • ");
    const songLine = [track.title, track.artist].filter(Boolean).join(" • ");

    discordCleared = false;
    void updateDiscordPresence({
      // Paused playback replaces the first line with the status text and keeps
      // the song itself on the second line.
      details: clipDiscord(
        playing ? track.title || "StepUnder" : t("player.paused"),
      ),
      state: clipDiscord(
        playing ? subtitle || "StepUnder" : songLine || "StepUnder",
      ),
      largeImage:
        track.coverArt && client
          ? client.coverUrl(track.coverArt, 512)
          : undefined,
      largeText: clipDiscord(
        track.album || track.artist || track.title || "StepUnder",
      ),
      start,
      end,
      paused: !playing,
    });
  }

  function scheduleDiscordPresence(delay = 250) {
    if (!isTauri) return;
    if (discordTimer) clearTimeout(discordTimer);
    discordTimer = setTimeout(() => {
      discordTimer = undefined;
      pushDiscordPresence();
    }, delay);
  }

  audio.addEventListener("timeupdate", () => {
    if (!webSource || audio.readyState === 0) return;
    setState("position", audio.currentTime || 0);
    maybeScrobble();
    try {
      if ("mediaSession" in navigator && state.duration > 0) {
        navigator.mediaSession.setPositionState({
          duration: state.duration,
          playbackRate: audio.playbackRate,
          position: Math.min(audio.currentTime, state.duration),
        });
      }
    } catch {
      // not supported
    }
  });

  audio.addEventListener("loadedmetadata", () => {
    const duration = Number.isFinite(audio.duration)
      ? audio.duration
      : (current()?.duration ?? 0);
    setState("duration", duration);
    if (pendingSeek > 0) {
      try {
        audio.currentTime = pendingSeek;
      } catch {
        // ignore
      }
      pendingSeek = 0;
    }
  });

  audio.addEventListener("durationchange", () => {
    if (Number.isFinite(audio.duration)) setState("duration", audio.duration);
  });

  audio.addEventListener("playing", () => {
    setState({ playing: true, loading: false, error: null });
    claimAudioSessions();
  });

  audio.addEventListener("pause", () => setState("playing", false));

  audio.addEventListener("waiting", () => setState("loading", true));

  audio.addEventListener("canplay", () => setState("loading", false));

  audio.addEventListener("ended", () => advance(true));

  audio.addEventListener("error", () => {
    if (audio.error) handleWebError(audio.error.code);
  });

  createEffect(() => {
    audio.volume = state.volume;
    audio.muted = state.muted;
    if (nativeEngine && nativeLoaded) {
      nativeSetVolume(state.volume);
      nativeSetMuted(state.muted);
    }
    if (usingMpv()) {
      void mpvSetVolume(state.volume).catch(() => undefined);
      void mpvSetMute(state.muted).catch(() => undefined);
    }
  });

  // Switch the mpv engine to the speaker picked in Settings. New tracks get
  // the device through mpvLoad, so this only needs to handle live changes.
  createEffect(() => {
    const device = mpvAudioDevice();
    if (usingMpv() && mpvLoaded) {
      void mpvSetAudioDevice(device).catch(() => undefined);
    }
  });

  // Make sure the saved engine really works before any track is loaded into
  // it; libmpv is optional and may not be installed on this machine.
  createEffect(() => {
    if (nativeEngine || !isTauri || audioPlayer() !== "mpv") {
      setMpvReady(false);
      return;
    }
    if (mpvReady()) return;
    void (async () => {
      const status = await mpvEnsure();
      if (status.available) {
        setMpvReady(true);
        return;
      }
      setAudioPlayer("web");
      toast(t("settings.mpvMissingTitle"), status.error ?? undefined, "error");
    })();
  });

  // Move the current track between the two engines when the setting changes,
  // keeping the position and the play/pause state.
  createEffect(
    on(
      () => [audioPlayer(), mpvReady()] as const,
      (value, previous) => {
        const [engine, ready] = value;
        if (!previous || nativeEngine) return;
        const engineChanged = engine !== previous[0];
        const becameReady = engine === "mpv" && ready && !previous[1];
        if (!engineChanged && !becameReady) return;
        if (engine === "mpv" && !ready) return;

        const index = state.index;
        const wasPlaying = state.playing;
        const position = state.position;

        if (engine === "web") {
          if (previous[0] === "mpv") {
            void mpvStop().catch(() => undefined);
          }
          mpvSource = null;
          mpvLoaded = false;
        } else {
          clearWebSource();
        }

        if (index >= 0) {
          loadAndPlay(index, { autoplay: wasPlaying, position });
        }
      },
    ),
  );

  // Follow the playback output chosen in Settings. Persisted device ids are
  // stable per origin, so this also re-applies after a restart.
  createEffect(() => {
    const deviceId = audioDeviceId();
    if (nativeEngine || audioPlayer() !== "web") return;
    // Switching speakers opens a new mixer session on that device.
    void applyAudioOutput(audio, deviceId).then((ok) => {
      if (ok && !audio.paused) claimAudioSessions();
    });
  });

  createEffect(() => {
    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = state.playing
        ? "playing"
        : "paused";
    }
  });

  // Queue edits are commands; the service owns position and progression.
  createEffect(() => {
    const id = servers.activeId();
    if (pendingNativeSnapshot && id) {
      const snapshot = pendingNativeSnapshot;
      pendingNativeSnapshot = null;
      untrack(() => handleNativeEvent(snapshot));
    }
  });

  createEffect(() => {
    if (!nativeEngine || !nativeReady()) return;
    const signature = queueSignature(state.queue, state.repeat, state.shuffle, state.sourceName);
    if (signature === nativeQueueSignature) return;
    untrack(() => {
      if (!nativeLoaded || nativeServerId !== servers.activeId()) return;
      const snapshot = nativeQueue();
      if (snapshot.items.some((item) => !item.url)) return;
      nativeQueueSignature = signature;
      nativeSetQueue(snapshot);
    });
  });

  // Android: media notification, lock screen, Bluetooth buttons, Android Auto.
  // The bridge drops position updates that match its own extrapolation.
  createEffect(() => {
    if (!hasAndroidMedia()) return;
    const track = current();
    if (!track) {
      clearAndroidMedia();
      return;
    }
    const client = servers.client();
    updateAndroidMedia({
      title: track.title ?? "",
      artist: track.artist ?? "",
      album: track.album ?? "",
      artworkUrl:
        track.coverArt && client
          ? client.coverUrl(track.coverArt, 512)
          : undefined,
      playing: state.playing,
      loading: state.loading,
      position: state.position,
      duration: state.duration || track.duration || 0,
      hasNext: state.queue.length > 0,
      hasPrevious: state.queue.length > 0,
    });
  });

  // Track/play-state changes (and the moment a server becomes active) republish
  // the Discord activity.
  createEffect(
    on(
      () => [
        discordPresence(),
        current()?.id ?? null,
        state.playing,
        state.duration,
        servers.activeId(),
      ],
      () => scheduleDiscordPresence(),
    ),
  );

  // Stop and reset the queue when the active server changes.
  createEffect(
    on(
      servers.activeId,
      (id, previous) => {
        if (previous === undefined || id === previous) return;
        clearWebSource();
        if (usingMpv()) void mpvStop().catch(() => undefined);
        mpvSource = null;
        mpvLoaded = false;
        if (nativeEngine) nativeStop();
        nativeLoaded = false;
        stopRadio();
        setState({
          queue: [],
          index: -1,
          playing: false,
          loading: false,
          position: 0,
          duration: 0,
          sourceName: null,
          error: null,
        });
      },
      { defer: true },
    ),
  );

  // Restore queue metadata without loading or starting a playback source.
  createEffect(() => {
    if (!nativeReady() || restoreAttempted) return;
    const saved = persisted();
    const id = servers.activeId();
    if (!saved || !id) return;
    restoreAttempted = true;
    if (saved.serverId !== id || !saved.queue?.length) return;

    const index = Math.min(Math.max(saved.index ?? 0, 0), saved.queue.length - 1);
    const trim = saved.radio ? Math.max(0, index - RADIO_HISTORY_LIMIT) : 0;
    setState({
      queue: saved.queue.slice(trim),
      index: index - trim,
      position: saved.position ?? 0,
      duration: saved.queue[index]?.duration ?? 0,
      volume: typeof saved.volume === "number" ? saved.volume : 0.8,
      shuffle: Boolean(saved.shuffle),
      repeat: saved.repeat ?? "off",
      radio: Boolean(saved.radio),
      sourceName: saved.sourceName ?? null,
    });
    setPersisted(null);
  });

  // Keep a radio going: once playback nears the end of the queue, ask
  // Navidrome for more songs like the last one queued.
  createEffect(() => {
    if (!state.radio || state.index < 0) return;
    const length = state.queue.length;
    if (state.index < length - 2) return;
    const seed = state.queue[length - 1];
    if (seed) untrack(() => void extendRadio(seed, false));
  });

  createEffect(
    on(
      () => [
        state.queue,
        state.volume,
        state.shuffle,
        state.repeat,
        state.radio,
        servers.activeId(),
      ],
      () => scheduleSave(700),
    ),
  );

  createEffect(on(() => state.index, () => {
    if (playerSettingsLoaded) savePosition();
  }, { defer: true }));

  onMount(() => {
    void Promise.all([
      readSetting<PersistedPlayer | null>("player", null),
      readSetting<{ serverId: string; songId: string; index: number; position: number } | null>("playerPosition", null),
    ]).then(([saved, progress]) => {
      // Track changes only rewrite the small progress record, so it can name a
      // newer index than the saved queue snapshot.
      if (saved && progress && progress.serverId === saved.serverId &&
        saved.queue[progress.index]?.id === progress.songId) {
        saved.index = progress.index;
        saved.position = progress.position;
      }
      playerSettingsLoaded = true;
      if (!nativeLoaded && !restoreAttempted) setPersisted(nativeRecovery ?? saved);
      if (!nativeLoaded && saved && typeof saved.volume === "number") {
        setState("volume", saved.volume);
      }
    });

    // Re-apply the chosen output when devices appear (for example right after
    // the user unlocks the speaker list in Settings).
    const handleDeviceChange = () => {
      if (!nativeEngine && audioPlayer() === "web") {
        void applyAudioOutput(audio, audioDeviceId());
      }
    };
    navigator.mediaDevices?.addEventListener("devicechange", handleDeviceChange);

    // Playback state from libmpv arrives as events; the Rust engine is the
    // source of truth while MPV is selected.
    const unlisteners: Array<() => void> = [];
    let disposed = false;
    const keep = (promise: Promise<() => void>) => {
      void promise.then((off) => {
        if (disposed) off();
        else unlisteners.push(off);
      });
    };
    keep(onMpvState(applyMpvSnapshot));
    keep(onMpvEnd(handleMpvEnd));
    unlisteners.push(onNativePlayerEvent(handleNativeEvent));
    if (nativeEngine) nativeSnapshot();

    const interval = setInterval(() => {
      if (state.playing) savePosition();
    }, 12000);

    // Re-send the activity now and then so a Discord restart (or progress
    // drift) recovers without waiting for the next track change.
    const discordHeartbeat = setInterval(() => {
      if (state.playing && discordPresence()) scheduleDiscordPresence(0);
    }, 30000);

    const handleUnload = () => saveNow();
    window.addEventListener("beforeunload", handleUnload);
    const handleVisibility = () => {
      if (!document.hidden) reconcileSleepTimer();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pageshow", reconcileSleepTimer);

    onCleanup(() => {
      disposed = true;
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pageshow", reconcileSleepTimer);
      cancelSleepTimer();
      // A disposed player must not keep sounding with no UI attached to it.
      clearWebSource();
      if (usingMpv()) void mpvStop().catch(() => undefined);
      mpvSource = null;
      for (const off of unlisteners) off();
      clearInterval(interval);
      clearInterval(discordHeartbeat);
      window.removeEventListener("beforeunload", handleUnload);
      navigator.mediaDevices?.removeEventListener(
        "devicechange",
        handleDeviceChange,
      );
      if (saveTimer) clearTimeout(saveTimer);
      if (discordTimer) clearTimeout(discordTimer);
      // Do not leave a stale "listening to ..." behind after a reload.
      void clearDiscordPresence();
    });

    const offAndroidMedia = onAndroidMediaAction((action, value) => {
      switch (action) {
        case "play":
          play();
          break;
        case "pause":
          pause();
          break;
        case "stop":
          stop();
          break;
        case "next":
          next();
          break;
        case "previous":
          previous();
          break;
        case "seek":
          if (value !== null && Number.isFinite(value)) seek(value);
          break;
      }
    });
    onCleanup(() => {
      offAndroidMedia();
      clearAndroidMedia();
    });

    if ("mediaSession" in navigator) {
      const handlers: Array<[MediaSessionAction, () => void]> = [
        ["play", () => play()],
        ["pause", () => pause()],
        ["nexttrack", () => next()],
        ["previoustrack", () => previous()],
        ["seekbackward", () => seek(state.position - 10)],
        ["seekforward", () => seek(state.position + 10)],
        ["stop", () => stop()],
      ];
      for (const [action, handler] of handlers) {
        try {
          navigator.mediaSession.setActionHandler(action, handler);
        } catch {
          // action not supported
        }
      }
    }
  });

  const value: PlayerContextValue = {
    state,
    current,
    queueOpen,
    setQueueOpen,
    nowPlayingOpen,
    setNowPlayingOpen,
    lyricsOpen,
    toggleLyrics,
    sourceUrl,
    webAudio: () => (nativeEngine || usingMpv() ? null : audio),
    prepareVisualizer,
    playNow,
    playSong,
    startRadio,
    stopRadio,
    radioLoading,
    addToQueue,
    playNext,
    toggle,
    play,
    pause,
    sleepDeadline,
    startSleepTimerAt,
    cancelSleepTimer,
    stop,
    next,
    previous,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    removeAt,
    jumpTo,
    clearQueue,
    isCurrent,
    isStarred,
    patchSongStar,
    ratingOf,
    patchSongRating,
  };

  return (
    <PlayerContext.Provider value={value}>
      {props.children}
    </PlayerContext.Provider>
  );
}

export function usePlayer(): PlayerContextValue {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error("usePlayer must be used inside <PlayerProvider>");
  }
  return context;
}

// The player owns an <audio> element and engine listeners. Hot-swapping this
// module would build a second, empty player while the old one keeps playing,
// so the UI shows "Nothing playing" over audible music. Reload the page instead.
if (import.meta.hot) {
  import.meta.hot.accept(() => window.location.reload());
}
