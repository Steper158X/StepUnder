import { emitTo, listen } from "@tauri-apps/api/event";
import { createEffect, createMemo, createSignal, onCleanup, onMount } from "solid-js";
import {
  MINI_PLAYER_ACTION, MINI_PLAYER_CLOSED, MINI_PLAYER_QUEUE, MINI_PLAYER_STATE, MINI_PLAYER_WINDOW,
  type MiniPlayerAction, type MiniPlayerQueue, type MiniPlayerState,
} from "~/lib/mini-player";
import { toggleAutoMix } from "~/components/player-bar";
import { usePlayer } from "~/player/store";
import { useServers } from "~/state/servers";
import {
  ACCENT_HUES, accent, darkActive, glassBlur, glassBrightness, glassBrightnessLight,
  uiStyle, windowEffect, windowOpacity,
} from "~/state/settings";

/** The main window owns playback; the mini window never creates a player. */
export function MiniPlayerBridge() {
  const player = usePlayer();
  const servers = useServers();
  const [session, setSession] = createSignal(0);
  const [showQueue, setShowQueue] = createSignal(false);
  let nextSession = 0;
  const canAutoMix = () => player.state.radio || Boolean(player.current() && servers.client());

  onMount(() => {
    const target = { target: "main" };
    const subscriptions = [
      listen<MiniPlayerAction>(MINI_PLAYER_ACTION, ({ payload }) => {
        if (payload?.type === "ready") {
          setShowQueue(false);
          setSession(++nextSession);
          return;
        }
        if (!session()) return;
        if (payload?.type === "queue") {
          setShowQueue(payload.open === true);
          return;
        }
        switch (payload?.type) {
          case "previous": if (player.current()) player.previous(); break;
          case "toggle": if (player.current()) player.toggle(); break;
          case "next": if (player.current()) player.next(); break;
          case "seek":
            if (player.current() && Number.isFinite(payload.seconds)) player.seek(payload.seconds);
            break;
          case "jump":
          case "remove":
            if (showQueue() && Number.isInteger(payload.index) && typeof payload.id === "string" &&
                player.state.queue[payload.index]?.id === payload.id) {
              if (payload.type === "jump") player.jumpTo(payload.index);
              else player.removeAt(payload.index);
            }
            break;
          case "clear-queue":
            if (showQueue() && player.state.queue.length > 0) player.clearQueue();
            break;
          case "auto-mix":
            if (showQueue() && canAutoMix()) toggleAutoMix(player);
            break;
        }
      }, target),
      listen(MINI_PLAYER_CLOSED, () => {
        setSession(0);
        setShowQueue(false);
      }, target),
    ];
    for (const subscription of subscriptions) {
      void subscription.catch((error) => console.error("Mini Player listener failed", error));
    }
    onCleanup(() => {
      for (const subscription of subscriptions) void subscription.then((off) => off(), () => {});
    });
  });

  const track = createMemo<MiniPlayerState["track"]>(() => {
    if (!session()) return null;
    const song = player.current();
    if (!song) return null;
    return {
      title: song.title,
      artist: song.artist,
      cover: song.coverArt ? servers.client()?.coverSrc(song.coverArt, 128) : undefined,
    };
  });

  const position = createMemo(() => Math.floor(player.state.position));

  createEffect(() => {
    if (!session()) return;
    const state: MiniPlayerState = {
      track: track(),
      playing: player.state.playing,
      position: position(),
      duration: player.state.duration || player.current()?.duration || 0,
      appearance: {
        dark: darkActive(),
        hue: ACCENT_HUES[accent()],
        style: uiStyle(),
        glassBrightness: glassBrightness(),
        glassBrightnessLight: glassBrightnessLight(),
        glassBlur: glassBlur(),
        windowEffect: windowEffect(),
        windowOpacity: windowOpacity(),
      },
    };
    void emitTo(MINI_PLAYER_WINDOW, MINI_PLAYER_STATE, state).catch(() => {});
  });

  // Keep queue changes separate from playback ticks and only send while visible.
  const tracks = createMemo<MiniPlayerQueue["tracks"]>(() => {
    if (!showQueue()) return [];
    const client = servers.client();
    return player.state.queue.map(({ id, title, artist, duration, coverArt }) => ({
      id, title, artist, duration,
      cover: coverArt ? client?.coverSrc(coverArt, 64) : undefined,
    }));
  });
  createEffect(() => {
    if (!session() || !showQueue()) return;
    const queue: MiniPlayerQueue = {
      tracks: tracks(),
      index: player.state.index,
      autoMix: player.state.radio,
      autoMixLoading: player.radioLoading(),
      canAutoMix: canAutoMix(),
    };
    void emitTo(MINI_PLAYER_WINDOW, MINI_PLAYER_QUEUE, queue).catch(() => {});
  });

  return null;
}
