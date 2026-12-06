import { createSignal } from "solid-js";
import { readSetting, writeSetting } from "~/lib/storage";

export const VIZ_STYLES = ["bars", "blocks", "mirror", "wave", "radial"] as const;
export const VIZ_COLOR_MODES = ["accent", "solid", "gradient", "rainbow"] as const;
export type VizStyle = (typeof VIZ_STYLES)[number];
export type VizColorMode = (typeof VIZ_COLOR_MODES)[number];

export interface VisualizerSettings {
  style: VizStyle;
  colorMode: VizColorMode;
  /** Solid color, and the first gradient stop. */
  color: string;
  color2: string;
  color3: string;
  threeStops: boolean;
  direction: "vertical" | "horizontal";
  /** Degrees per second the rainbow turns; 0 keeps it still. */
  rainbowSpeed: number;
  /** Gain applied to the levels. */
  sensitivity: number;
  /** Levels under this share of full scale are dropped. */
  floor: number;
  /** AnalyserNode smoothing, 0 to 0.95. */
  smoothing: number;
  /** How fast bars fall back, 1 (slow) to 10 (instant). */
  fall: number;
  minHz: number;
  maxHz: number;
  scale: "log" | "linear";
  bars: number;
  /** Share of each slot the bar fills, in percent. */
  thickness: number;
  /** Corner rounding in percent of half the bar width. */
  radius: number;
  lineWidth: number;
  fill: boolean;
  /** Put the bass in the middle and mirror it to both sides. */
  mirrorX: boolean;
  peaks: boolean;
  glow: number;
  /** Percent. */
  opacity: number;
}

export const DEFAULT_VISUALIZER: VisualizerSettings = {
  style: "bars",
  colorMode: "accent",
  color: "#a78bfa",
  color2: "#38bdf8",
  color3: "#f472b6",
  threeStops: false,
  direction: "vertical",
  rainbowSpeed: 30,
  sensitivity: 0.7,
  floor: 0.05,
  smoothing: 0.7,
  fall: 4,
  minHz: 40,
  maxHz: 16000,
  scale: "log",
  bars: 64,
  thickness: 75,
  radius: 50,
  lineWidth: 3,
  fill: true,
  mirrorX: false,
  peaks: false,
  glow: 0,
  opacity: 90,
};

export const VISUALIZER_PRESETS: Record<string, Partial<VisualizerSettings>> = {
  classic: { ...DEFAULT_VISUALIZER },
  neon: {
    style: "bars", colorMode: "gradient", color: "#22d3ee", color2: "#a855f7", color3: "#f472b6",
    threeStops: true, direction: "vertical", glow: 18, peaks: true, thickness: 60, radius: 100,
    bars: 48, sensitivity: 0.8, opacity: 100,
  },
  sunset: {
    style: "wave", colorMode: "gradient", color: "#f97316", color2: "#ec4899", color3: "#8b5cf6",
    threeStops: true, direction: "horizontal", lineWidth: 4, fill: true, glow: 8, mirrorX: true,
    bars: 96, smoothing: 0.8,
  },
  minimal: {
    style: "mirror", colorMode: "solid", color: "#e5e7eb", bars: 96, thickness: 45, radius: 100,
    peaks: false, glow: 0, opacity: 70, mirrorX: true,
  },
  halo: {
    style: "radial", colorMode: "rainbow", rainbowSpeed: 40, bars: 96, thickness: 60, radius: 100,
    glow: 12, peaks: true, mirrorX: true, sensitivity: 0.75,
  },
  retro: {
    style: "blocks", colorMode: "gradient", color: "#22c55e", color2: "#eab308", color3: "#ef4444",
    threeStops: true, direction: "vertical", bars: 32, thickness: 85, radius: 0, peaks: true,
    glow: 0, fall: 3,
  },
};

const RANGES: Partial<Record<keyof VisualizerSettings, [number, number]>> = {
  rainbowSpeed: [0, 180],
  sensitivity: [0.3, 4],
  floor: [0, 0.5],
  smoothing: [0, 0.95],
  fall: [1, 10],
  minHz: [20, 1000],
  maxHz: [2000, 20000],
  bars: [8, 160],
  thickness: [10, 100],
  radius: [0, 100],
  lineWidth: [1, 12],
  glow: [0, 40],
  opacity: [10, 100],
};
const COLOR = /^#[0-9a-f]{6}$/i;

/** Keeps every field valid so a stored value from an older build cannot break drawing. */
function sanitize(value: unknown): VisualizerSettings {
  const input = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const out = { ...DEFAULT_VISUALIZER } as Record<string, unknown>;
  for (const [key, fallback] of Object.entries(DEFAULT_VISUALIZER)) {
    const given = input[key];
    if (typeof fallback === "number") {
      if (typeof given !== "number" || !Number.isFinite(given)) continue;
      const [min, max] = RANGES[key as keyof VisualizerSettings] ?? [-Infinity, Infinity];
      out[key] = Math.min(max, Math.max(min, given));
    } else if (typeof fallback === "boolean") {
      if (typeof given === "boolean") out[key] = given;
    } else if (typeof given === "string") {
      if (key.startsWith("color") && key !== "colorMode" ? COLOR.test(given) : true) out[key] = given;
    }
  }
  if (!(VIZ_STYLES as readonly string[]).includes(out.style as string)) out.style = DEFAULT_VISUALIZER.style;
  if (!(VIZ_COLOR_MODES as readonly string[]).includes(out.colorMode as string)) out.colorMode = DEFAULT_VISUALIZER.colorMode;
  if (out.direction !== "horizontal") out.direction = "vertical";
  if (out.scale !== "linear") out.scale = "log";
  const settings = out as unknown as VisualizerSettings;
  if (settings.maxHz <= settings.minHz * 2) settings.maxHz = Math.min(20000, settings.minHz * 2);
  return settings;
}

const [visualizerSettings, setSettingsSignal] = createSignal<VisualizerSettings>(DEFAULT_VISUALIZER);
let loaded = false;

/** Reads the saved settings once; later calls do nothing. */
export async function loadVisualizerSettings() {
  if (loaded) return;
  loaded = true;
  setSettingsSignal(sanitize(await readSetting<unknown>("visualizerSettings", null)));
}

let saveTimer: ReturnType<typeof setTimeout> | undefined;
export function updateVisualizerSettings(patch: Partial<VisualizerSettings>) {
  const next = sanitize({ ...visualizerSettings(), ...patch });
  setSettingsSignal(next);
  // Sliders fire on every step; write once they settle.
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => void writeSetting("visualizerSettings", next), 300);
}

export function resetVisualizerSettings() {
  updateVisualizerSettings(DEFAULT_VISUALIZER);
}

export function applyVisualizerPreset(name: string) {
  const preset = VISUALIZER_PRESETS[name];
  if (preset) updateVisualizerSettings({ ...DEFAULT_VISUALIZER, ...preset });
}

export { visualizerSettings };
