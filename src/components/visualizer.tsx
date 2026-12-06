import { createEffect, createSignal, onCleanup, onMount, Show } from "solid-js";
import { usePlayer } from "~/player/store";
import { cn } from "~/lib/utils";
import { t } from "~/i18n";
import {
  loadVisualizerSettings,
  visualizerSettings,
  type VisualizerSettings,
} from "~/state/visualizer-settings";

const MAX_BARS = 160;
/** Frames of silence while playing before the bars stop waiting for real data. */
const SILENT_FRAMES = 45;

interface Spectrum {
  /** Fills `out[0..count)` with 0..1 levels; false when it heard only silence. */
  read(out: Float32Array, count: number, settings: VisualizerSettings): boolean;
  /** True when the current song was loaded in CORS mode, so silence is real silence. */
  trusted(): boolean;
  dispose(): void;
}

/**
 * Live levels of the web engine's audio. It listens to a captured copy, so
 * playback, volume and the chosen output device are left untouched. Media
 * loaded without CORS captures as silence.
 */
function openSpectrum(audio: HTMLMediaElement): Spectrum | null {
  const capture = (audio as HTMLMediaElement & { captureStream?: () => MediaStream })
    .captureStream;
  if (typeof capture !== "function" || typeof AudioContext === "undefined") return null;
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 4096;
  const bins = new Uint8Array(analyser.frequencyBinCount);
  const hzPerBin = context.sampleRate / analyser.fftSize;

  // A capture keeps the CORS state of the song it started on, so take a
  // fresh one whenever the element starts playing a new source.
  let source: MediaStreamAudioSourceNode | null = null;
  let stream: MediaStream | null = null;
  const release = () => {
    source?.disconnect();
    source = null;
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
  };
  const connect = () => {
    release();
    try {
      stream = capture.call(audio);
      if (stream.getAudioTracks().length === 0) return;
      source = context.createMediaStreamSource(stream);
      source.connect(analyser);
    } catch {
      release();
    }
  };
  connect();
  audio.addEventListener("playing", connect);
  void context.resume().catch(() => {});

  return {
    read(out, count, settings) {
      if (context.state === "suspended") void context.resume().catch(() => {});
      analyser.smoothingTimeConstant = settings.smoothing;
      analyser.getByteFrequencyData(bins);
      const { minHz, maxHz } = settings;
      const log = settings.scale === "log";
      const edge = (i: number) => {
        const hz = log
          ? minHz * (maxHz / minHz) ** (i / count)
          : minHz + ((maxHz - minHz) * i) / count;
        return Math.max(1, Math.round(hz / hzPerBin));
      };
      let heard = false;
      let from = edge(0);
      for (let bar = 0; bar < count; bar++) {
        const to = Math.max(from + 1, edge(bar + 1));
        let peak = 0;
        for (let bin = from; bin < to && bin < bins.length; bin++) {
          if (bins[bin] > peak) peak = bins[bin];
        }
        if (peak > 0) heard = true;
        out[bar] = (peak / 255) ** 1.6;
        from = to;
      }
      return heard;
    },
    trusted: () => audio.crossOrigin === "anonymous",
    dispose() {
      audio.removeEventListener("playing", connect);
      release();
      void context.close().catch(() => {});
    },
  };
}

/** Motion for when no audio data is available (mpv, Android, no CORS). */
function ambient(out: Float32Array, count: number, time: number) {
  for (let bar = 0; bar < count; bar++) {
    const slope = 1 - (0.6 * bar) / count;
    const a = Math.sin(time * (1.7 + (bar % 7) * 0.31) + bar * 1.3);
    const b = Math.sin(time * (0.9 + (bar % 5) * 0.27) + bar * 0.7);
    out[bar] = slope * (0.18 + 0.42 * (0.5 + 0.5 * a) * (0.55 + 0.45 * b));
  }
}

type Paint = string | CanvasGradient;

/**
 * Spectrum drawing for the full screen player. It only animates while the
 * song plays (and while falling bars settle), and reads its look from the
 * visualizer settings every frame so changes show at once.
 */
export function Visualizer(props: { class?: string; onSimulated?: (simulated: boolean) => void }) {
  const player = usePlayer();
  let canvas!: HTMLCanvasElement;
  let spectrum: Spectrum | null = null;
  const bands = new Float32Array(MAX_BARS);
  const shown = new Float32Array(MAX_BARS);
  const peaks = new Float32Array(MAX_BARS);
  const peakHold = new Float32Array(MAX_BARS);
  let silent = SILENT_FRAMES;
  let simulated: boolean | undefined;
  let frame = 0;
  let width = 0;
  let height = 0;

  void loadVisualizerSettings();

  createEffect(() => {
    const audio = player.webAudio();
    spectrum?.dispose();
    spectrum = audio ? openSpectrum(audio) : null;
    silent = SILENT_FRAMES;
    if (audio) player.prepareVisualizer();
  });
  onCleanup(() => {
    spectrum?.dispose();
    spectrum = null;
  });

  function report(next: boolean) {
    if (next === simulated) return;
    simulated = next;
    props.onSimulated?.(next);
  }

  /** Fills `bands` with this frame's raw levels. */
  function sample(count: number, settings: VisualizerSettings, now: number) {
    if (!player.state.playing) {
      bands.fill(0, 0, count);
      return;
    }
    if (spectrum) {
      const heard = spectrum.read(bands, count, settings);
      if (heard || spectrum.trusted()) {
        silent = 0;
        report(false);
        return;
      }
    }
    if (++silent < SILENT_FRAMES) return;
    ambient(bands, count, now / 1000);
    report(true);
  }

  function draw(now: number) {
    frame = 0;
    const s = visualizerSettings();
    const context = canvas.getContext("2d");
    if (!context || width === 0 || height === 0) return;

    const count = Math.min(MAX_BARS, Math.round(s.bars));
    // Mirrored layouts show half as many bands, each twice.
    const bandCount = s.mirrorX ? Math.ceil(count / 2) : count;
    sample(bandCount, s, now);

    const fall = 0.04 + (s.fall / 10) * 0.5;
    let moving = false;
    for (let band = 0; band < bandCount; band++) {
      const floor = s.floor;
      const level = Math.min(1, Math.max(0, (bands[band] * s.sensitivity - floor) / (1 - floor)));
      shown[band] += (level - shown[band]) * (level > shown[band] ? 0.6 : fall);
      if (shown[band] >= peaks[band]) {
        peaks[band] = shown[band];
        peakHold[band] = 30;
      } else if (peakHold[band] > 0) peakHold[band]--;
      else peaks[band] = Math.max(0, peaks[band] - 0.012);
      if (shown[band] > 0.003 || peaks[band] > 0.003) moving = true;
    }
    const at = (i: number) =>
      s.mirrorX ? Math.floor(Math.abs(i - (count - 1) / 2)) : i;

    const scale = window.devicePixelRatio || 1;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    context.globalAlpha = s.opacity / 100;
    const accent = getComputedStyle(canvas).color;
    const base = s.colorMode === "solid" ? s.color : accent;
    context.shadowBlur = s.glow;
    context.shadowColor = s.colorMode === "gradient" ? s.color2 : base;

    const gradient = (x0: number, y0: number, x1: number, y1: number): CanvasGradient => {
      const g = context.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, s.color);
      if (s.threeStops) g.addColorStop(0.5, s.color2);
      g.addColorStop(1, s.threeStops ? s.color3 : s.color2);
      return g;
    };
    const hue = (i: number) =>
      `hsl(${((i / count) * 300 + (now / 1000) * s.rainbowSpeed) % 360} 85% 62%)`;
    /** Paint for bar `i`; gradients span the whole canvas so bars line up. */
    const shared: Paint | null =
      s.colorMode === "gradient"
        ? s.direction === "horizontal"
          ? gradient(0, 0, width, 0)
          : s.style === "mirror"
            ? null
            : gradient(0, height, 0, 0)
        : s.colorMode === "rainbow"
          ? null
          : base;
    const paintFor = (i: number, top: number, bottom: number): Paint =>
      shared ?? (s.colorMode === "rainbow" ? hue(i) : gradient(0, bottom, 0, top));

    if (s.style === "radial") drawRadial(context, s, count, at, paintFor);
    else if (s.style === "wave") drawWave(context, s, count, at, paintFor);
    else drawBars(context, s, count, at, paintFor);

    if (player.state.playing || moving) frame = requestAnimationFrame(draw);
  }

  function drawBars(
    context: CanvasRenderingContext2D,
    s: VisualizerSettings,
    count: number,
    at: (i: number) => number,
    paintFor: (i: number, top: number, bottom: number) => Paint,
  ) {
    const slot = width / count;
    const barWidth = Math.max(1, slot * (s.thickness / 100));
    const radius = (barWidth / 2) * (s.radius / 100);
    const mirror = s.style === "mirror";
    const middle = height / 2;
    const span = mirror ? height / 2 : height;
    const segment = Math.max(4, Math.min(12, barWidth * 0.5));
    for (let i = 0; i < count; i++) {
      const value = shown[at(i)];
      const x = i * slot + (slot - barWidth) / 2;
      const barHeight = Math.max(2, value * span);
      const top = mirror ? middle - barHeight : height - barHeight;
      const bottom = mirror ? middle + barHeight : height;
      context.fillStyle = paintFor(i, mirror ? middle - span : 0, mirror ? middle + span : height);
      context.beginPath();
      if (s.style === "blocks") {
        const step = segment + 2;
        const lit = Math.max(1, Math.floor(barHeight / step));
        for (let k = 0; k < lit; k++) {
          context.roundRect(x, height - (k + 1) * step + 2, barWidth, segment, Math.min(radius, segment / 2));
        }
      } else {
        context.roundRect(x, top, barWidth, bottom - top, radius);
      }
      context.fill();
      if (s.peaks) {
        const peak = peaks[at(i)] * span;
        if (peak > 3) {
          context.beginPath();
          const capY = mirror ? middle - peak - 4 : height - peak - 5;
          context.roundRect(x, capY, barWidth, 3, Math.min(radius, 1.5));
          if (mirror) context.roundRect(x, middle + peak + 1, barWidth, 3, Math.min(radius, 1.5));
          context.fill();
        }
      }
    }
  }

  function drawWave(
    context: CanvasRenderingContext2D,
    s: VisualizerSettings,
    count: number,
    at: (i: number) => number,
    paintFor: (i: number, top: number, bottom: number) => Paint,
  ) {
    const pad = s.lineWidth;
    const x = (i: number) => (count === 1 ? width / 2 : (i / (count - 1)) * width);
    const y = (i: number) => height - pad - shown[at(i)] * (height - pad * 2);
    context.beginPath();
    context.moveTo(x(0), y(0));
    for (let i = 1; i < count; i++) {
      const midX = (x(i - 1) + x(i)) / 2;
      const midY = (y(i - 1) + y(i)) / 2;
      context.quadraticCurveTo(x(i - 1), y(i - 1), midX, midY);
    }
    context.lineTo(x(count - 1), y(count - 1));
    const paint = paintFor(0, 0, height);
    context.lineWidth = s.lineWidth;
    context.lineJoin = "round";
    context.lineCap = "round";
    context.strokeStyle = paint;
    context.stroke();
    if (s.fill) {
      context.lineTo(width, height);
      context.lineTo(0, height);
      context.closePath();
      const alpha = context.globalAlpha;
      context.globalAlpha = alpha * 0.28;
      context.fillStyle = paint;
      context.fill();
      context.globalAlpha = alpha;
    }
  }

  function drawRadial(
    context: CanvasRenderingContext2D,
    s: VisualizerSettings,
    count: number,
    at: (i: number) => number,
    paintFor: (i: number, top: number, bottom: number) => Paint,
  ) {
    const cx = width / 2;
    const cy = height / 2;
    const size = Math.min(width, height);
    const inner = size * 0.22;
    const reach = size / 2 - inner - 8;
    const thick = Math.max(1, ((2 * Math.PI * inner) / count) * (s.thickness / 100));
    context.lineWidth = thick;
    context.lineCap = s.radius > 0 ? "round" : "butt";
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
      const length = Math.max(2, shown[at(i)] * reach);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      context.strokeStyle = paintFor(i, cy - inner - reach, cy);
      context.beginPath();
      context.moveTo(cx + cos * inner, cy + sin * inner);
      context.lineTo(cx + cos * (inner + length), cy + sin * (inner + length));
      context.stroke();
      if (s.peaks) {
        const peak = peaks[at(i)] * reach;
        if (peak > 3) {
          const r = inner + peak + thick;
          context.beginPath();
          context.moveTo(cx + cos * r, cy + sin * r);
          context.lineTo(cx + cos * (r + 2), cy + sin * (r + 2));
          context.stroke();
        }
      }
    }
  }

  const start = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };

  onMount(() => {
    const observer = new ResizeObserver(([entry]) => {
      const scale = window.devicePixelRatio || 1;
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      start();
    });
    observer.observe(canvas);
    onCleanup(() => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    });
  });

  createEffect(() => {
    if (player.state.playing) start();
  });
  // Redraw once on a settings change so a paused visualizer shows it too.
  createEffect(() => {
    visualizerSettings();
    start();
  });

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      class={cn("block text-primary", props.class)}
    />
  );
}

/** The visualizer as a full panel, with the note shown when the motion is simulated. */
export function VisualizerView(props: { class?: string }) {
  const [simulated, setSimulated] = createSignal(false);
  return (
    <div class={cn("relative min-h-0 flex-1", props.class)}>
      <Visualizer class="absolute inset-0 size-full" onSimulated={setSimulated} />
      <Show when={simulated()}>
        <p class="pointer-events-none absolute left-1 top-1 max-w-[calc(100%-3rem)] rounded-md bg-background/50 px-2 py-1 text-[11px] text-muted-foreground backdrop-blur-sm">
          {t("viz.simulated")}
        </p>
      </Show>
    </div>
  );
}
