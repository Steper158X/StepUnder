import { invoke } from "@tauri-apps/api/core";
import { readSetting } from "~/lib/storage";
import type { UiStyle, WindowEffect } from "~/state/settings";

export const MINI_PLAYER_WINDOW = "mini-player";
export const MINI_PLAYER_SETTING = "miniPlayerAlwaysOnTop";
export const MINI_PLAYER_ACTION = "mini-player-action";
export const MINI_PLAYER_STATE = "mini-player-state";
export const MINI_PLAYER_QUEUE = "mini-player-queue";
export const MINI_PLAYER_CLOSED = "mini-player-closed";

export type MiniPlayerAction =
  | { type: "ready" | "previous" | "toggle" | "next" }
  | { type: "seek"; seconds: number }
  | { type: "queue"; open: boolean }
  | { type: "jump" | "remove"; index: number; id: string }
  | { type: "clear-queue" | "auto-mix" };

export type MiniPlayerQueue = {
  index: number;
  autoMix: boolean;
  autoMixLoading: boolean;
  canAutoMix: boolean;
  tracks: { id: string; title: string; artist?: string; duration?: number; cover?: string }[];
};

export type MiniPlayerState = {
  track: { title: string; artist?: string; cover?: string } | null;
  playing: boolean;
  position: number;
  duration: number;
  appearance: {
    dark: boolean;
    hue: number;
    style: UiStyle;
    glassBrightness: number;
    glassBrightnessLight: number;
    glassBlur: number;
    windowEffect: WindowEffect;
    windowOpacity: number;
  };
};

export async function openMiniPlayer() {
  const pinned = await readSetting(MINI_PLAYER_SETTING, false);
  await invoke("open_mini_player", { alwaysOnTop: pinned === true });
}
