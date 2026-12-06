import { For, Show, onCleanup, onMount, type JSX } from "solid-js";
import { RotateCcw, X } from "lucide-solid";
import { t, type MessageKey } from "~/i18n";
import { cn } from "~/lib/utils";
import { Slider } from "~/components/ui/slider";
import { Switch } from "~/components/ui/switch";
import {
  VISUALIZER_PRESETS,
  VIZ_COLOR_MODES,
  VIZ_STYLES,
  applyVisualizerPreset,
  resetVisualizerSettings,
  updateVisualizerSettings,
  visualizerSettings,
  type VisualizerSettings,
} from "~/state/visualizer-settings";

type NumberKey = {
  [K in keyof VisualizerSettings]: VisualizerSettings[K] extends number ? K : never;
}[keyof VisualizerSettings];
type BooleanKey = {
  [K in keyof VisualizerSettings]: VisualizerSettings[K] extends boolean ? K : never;
}[keyof VisualizerSettings];

function Section(props: { title: string; children: JSX.Element }) {
  return (
    <section class="space-y-3 border-t border-border/50 pt-3 first:border-t-0 first:pt-0">
      <h3 class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {props.title}
      </h3>
      {props.children}
    </section>
  );
}

/** One row of mutually exclusive choices. */
function Segmented<T extends string>(props: {
  label: string;
  value: T;
  options: readonly T[];
  labelOf: (value: T) => string;
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={props.label} class="flex flex-wrap gap-1">
      <For each={props.options}>
        {(option) => (
          <button
            type="button"
            role="radio"
            aria-checked={props.value === option}
            onClick={() => props.onChange(option)}
            class={cn(
              "rounded-md px-2.5 py-1 text-xs transition-colors",
              props.value === option
                ? "bg-primary text-primary-foreground"
                : "bg-foreground/5 text-foreground/80 hover:bg-foreground/10",
            )}
          >
            {props.labelOf(option)}
          </button>
        )}
      </For>
    </div>
  );
}

function Range(props: {
  setting: NumberKey;
  label: MessageKey;
  min: number;
  max: number;
  step: number;
  format?: (value: number) => string;
  disabled?: boolean;
}) {
  const value = () => visualizerSettings()[props.setting];
  return (
    <div class={cn("space-y-1.5", props.disabled && "opacity-40")}>
      <div class="flex items-center justify-between text-xs">
        <span>{t(props.label)}</span>
        <span class="tabular-nums text-muted-foreground">
          {props.format ? props.format(value()) : value()}
        </span>
      </div>
      <Slider
        value={value()}
        min={props.min}
        max={props.max}
        step={props.step}
        disabled={props.disabled}
        ariaLabel={t(props.label)}
        onValueChange={(next) => updateVisualizerSettings({ [props.setting]: next })}
      />
    </div>
  );
}

function Toggle(props: { setting: BooleanKey; label: MessageKey; disabled?: boolean }) {
  return (
    <div class={cn("flex items-center justify-between gap-3 text-xs", props.disabled && "opacity-40")}>
      <span>{t(props.label)}</span>
      <Switch
        checked={visualizerSettings()[props.setting]}
        disabled={props.disabled}
        label={t(props.label)}
        onChange={(checked) => updateVisualizerSettings({ [props.setting]: checked })}
      />
    </div>
  );
}

function ColorSwatch(props: { setting: "color" | "color2" | "color3"; label: string }) {
  return (
    <label
      class="relative size-8 cursor-pointer overflow-hidden rounded-full ring-1 ring-border transition-transform hover:scale-110"
      style={{ background: visualizerSettings()[props.setting] }}
      title={props.label}
    >
      <input
        type="color"
        aria-label={props.label}
        value={visualizerSettings()[props.setting]}
        onInput={(event) => updateVisualizerSettings({ [props.setting]: event.currentTarget.value })}
        class="absolute inset-0 cursor-pointer opacity-0"
      />
    </label>
  );
}

const hz = (value: number) => (value >= 1000 ? `${(value / 1000).toFixed(1)} kHz` : `${value} Hz`);
const percent = (value: number) => `${Math.round(value)}%`;

/** Every visualizer option, grouped; changes apply live and are saved. */
export function VisualizerSettingsPanel(props: { onClose: () => void; class?: string }) {
  const s = visualizerSettings;
  const bars = () => s().style !== "wave";
  const colorStops = () => (s().colorMode === "gradient" ? (s().threeStops ? 3 : 2) : 1);

  // Escape closes this panel first, not the whole full screen player. A
  // capturing window listener runs before the player's own one.
  onMount(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      event.preventDefault();
      props.onClose();
    };
    window.addEventListener("keydown", onKeyDown, true);
    onCleanup(() => window.removeEventListener("keydown", onKeyDown, true));
  });

  return (
    <div
      role="dialog"
      aria-label={t("viz.settings")}
      class={cn(
        "glass-popover flex flex-col overflow-hidden rounded-xl border border-border/60 bg-popover text-popover-foreground shadow-2xl",
        props.class,
      )}
    >
      <div class="flex shrink-0 items-center justify-between gap-2 border-b border-border/60 px-4 py-2.5">
        <h2 class="text-sm font-semibold">{t("viz.settings")}</h2>
        <div class="flex items-center gap-0.5">
          <button
            type="button"
            onClick={resetVisualizerSettings}
            title={t("viz.reset")}
            aria-label={t("viz.reset")}
            class="rounded-full p-1.5 text-foreground/60 transition-colors hover:bg-foreground/10 hover:text-foreground"
          >
            <RotateCcw class="size-3.5" />
          </button>
          <button
            type="button"
            onClick={props.onClose}
            title={t("action.close")}
            aria-label={t("action.close")}
            class="rounded-full p-1.5 text-foreground/60 transition-colors hover:bg-foreground/10 hover:text-foreground"
          >
            <X class="size-4" />
          </button>
        </div>
      </div>

      <div class="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <Section title={t("viz.presets")}>
          <div class="grid grid-cols-3 gap-1.5">
            <For each={Object.keys(VISUALIZER_PRESETS)}>
              {(name) => (
                <button
                  type="button"
                  onClick={() => applyVisualizerPreset(name)}
                  class="rounded-md bg-foreground/5 px-2 py-1.5 text-xs transition-colors hover:bg-foreground/10"
                >
                  {t(`viz.preset.${name}` as MessageKey)}
                </button>
              )}
            </For>
          </div>
        </Section>

        <Section title={t("viz.style")}>
          <Segmented
            label={t("viz.style")}
            value={s().style}
            options={VIZ_STYLES}
            labelOf={(style) => t(`viz.style.${style}` as MessageKey)}
            onChange={(style) => updateVisualizerSettings({ style })}
          />
        </Section>

        <Section title={t("viz.color")}>
          <Segmented
            label={t("viz.color")}
            value={s().colorMode}
            options={VIZ_COLOR_MODES}
            labelOf={(mode) => t(`viz.color.${mode}` as MessageKey)}
            onChange={(colorMode) => updateVisualizerSettings({ colorMode })}
          />
          <Show when={s().colorMode === "solid" || s().colorMode === "gradient"}>
            <div class="flex items-center gap-2">
              <ColorSwatch setting="color" label={`${t("viz.colors")} 1`} />
              <Show when={colorStops() >= 2}>
                <ColorSwatch setting="color2" label={`${t("viz.colors")} 2`} />
              </Show>
              <Show when={colorStops() >= 3}>
                <ColorSwatch setting="color3" label={`${t("viz.colors")} 3`} />
              </Show>
            </div>
          </Show>
          <Show when={s().colorMode === "gradient"}>
            <Toggle setting="threeStops" label="viz.threeStops" />
            <Segmented
              label={t("viz.direction")}
              value={s().direction}
              options={["vertical", "horizontal"] as const}
              labelOf={(direction) => t(`viz.direction.${direction}` as MessageKey)}
              onChange={(direction) => updateVisualizerSettings({ direction })}
            />
          </Show>
          <Show when={s().colorMode === "rainbow"}>
            <Range setting="rainbowSpeed" label="viz.rainbowSpeed" min={0} max={180} step={5} format={(v) => `${v}°/s`} />
          </Show>
        </Section>

        <Section title={t("viz.response")}>
          <Range setting="sensitivity" label="viz.sensitivity" min={0.3} max={4} step={0.1} format={(v) => `${v.toFixed(1)}×`} />
          <Range setting="floor" label="viz.floor" min={0} max={0.5} step={0.01} format={(v) => percent(v * 100)} />
          <Range setting="smoothing" label="viz.smoothing" min={0} max={0.95} step={0.05} format={(v) => percent(v * 100)} />
          <Range setting="fall" label="viz.fall" min={1} max={10} step={1} />
          <Range setting="minHz" label="viz.minHz" min={20} max={1000} step={10} format={hz} />
          <Range setting="maxHz" label="viz.maxHz" min={2000} max={20000} step={500} format={hz} />
          <Segmented
            label={t("viz.scale")}
            value={s().scale}
            options={["log", "linear"] as const}
            labelOf={(scale) => t(`viz.scale.${scale}` as MessageKey)}
            onChange={(scale) => updateVisualizerSettings({ scale })}
          />
        </Section>

        <Section title={t("viz.shape")}>
          <Range setting="bars" label="viz.bars" min={8} max={160} step={4} />
          <Range setting="thickness" label="viz.thickness" min={10} max={100} step={5} format={percent} disabled={!bars()} />
          <Range setting="radius" label="viz.radius" min={0} max={100} step={5} format={percent} disabled={!bars()} />
          <Range setting="lineWidth" label="viz.lineWidth" min={1} max={12} step={1} format={(v) => `${v}px`} disabled={bars()} />
          <Toggle setting="fill" label="viz.fill" disabled={bars()} />
          <Toggle setting="mirrorX" label="viz.mirrorX" />
        </Section>

        <Section title={t("viz.effects")}>
          <Toggle setting="peaks" label="viz.peaks" disabled={!bars()} />
          <Range setting="glow" label="viz.glow" min={0} max={40} step={1} format={(v) => `${v}px`} />
          <Range setting="opacity" label="viz.opacity" min={10} max={100} step={5} format={percent} />
        </Section>
      </div>
    </div>
  );
}
