import { For, Show, type JSX } from "solid-js";
import { Check } from "lucide-solid";
import { isNarrow } from "~/lib/platform";
import type { AlbumPaging, CoverShape, TrackSize } from "~/state/settings";
import { cn } from "~/lib/utils";

/** A setting whose options are small pictures of the result. */
export function PreviewChoice<T extends string>(props: {
  label: string;
  description?: string;
  value: T;
  options: Array<{ value: T; label: string; preview: () => JSX.Element }>;
  onChange: (value: T) => void;
}) {
  return (
    <div class="py-3.5">
      <p class="text-sm font-medium">{props.label}</p>
      <Show when={props.description}>
        <p class="mt-0.5 text-xs text-muted-foreground">{props.description}</p>
      </Show>
      <div
        role="group"
        aria-label={props.label}
        class="mt-3 grid grid-cols-3 gap-2 md:gap-4"
        classList={{ "max-md:grid-cols-2": props.options.length === 2 }}
      >
        <For each={props.options}>
          {(option) => {
            const selected = () => props.value === option.value;
            return (
              <button
                type="button"
                aria-pressed={selected()}
                onClick={() => props.onChange(option.value)}
                class="group min-w-0 rounded-lg text-center"
              >
                <span
                  aria-hidden="true"
                  class={cn(
                    "relative block aspect-[8/5] overflow-hidden rounded-lg border border-border bg-background ring-offset-2 ring-offset-card transition-shadow",
                    selected()
                      ? "ring-2 ring-primary"
                      : "group-hover:ring-2 group-hover:ring-border",
                  )}
                >
                  {option.preview()}
                  <Show when={selected()}>
                    <span class="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check class="size-3" stroke-width={3} />
                    </span>
                  </Show>
                </span>
                <span
                  class={cn(
                    "mt-2 block truncate text-xs font-medium",
                    selected() ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {option.label}
                </span>
              </button>
            );
          }}
        </For>
      </div>
    </div>
  );
}

/** Stand-in artwork colors. */
const ART = [
  "oklch(0.68 0.16 25)",
  "oklch(0.7 0.13 200)",
  "oklch(0.75 0.14 80)",
  "oklch(0.62 0.17 300)",
  "oklch(0.68 0.14 150)",
  "oklch(0.64 0.15 255)",
];

const SVG = {
  viewBox: "0 0 160 100",
  class: "absolute inset-0 size-full",
} as const;

/** The whole app in miniature; phones have a tab bar instead of a sidebar. */
export function AppPreview(props: {
  dark: boolean;
  glass: boolean;
  floating: boolean;
}) {
  const ink = () => (props.dark ? "#fff" : "#18181b");
  const background = () => {
    const base = props.dark ? "#111114" : "#f7f7f9";
    if (!props.glass) return base;
    const glow = (hue: string) =>
      `oklch(${props.dark ? "0.45 0.12" : "0.87 0.07"} ${hue})`;
    return `radial-gradient(circle at 12% 15%, ${glow("var(--brand-h)")}, transparent 55%), radial-gradient(circle at 90% 85%, ${glow("200")}, transparent 60%), ${base}`;
  };
  const panel = () => {
    if (props.glass) return props.dark ? "#ffffff24" : "#ffffff99";
    return props.dark ? "#26262b" : "#ffffff";
  };
  const edge = () =>
    props.glass
      ? props.dark
        ? "#ffffff55"
        : "#ffffff"
      : props.dark
        ? "#ffffff1c"
        : "#00000018";
  const left = () => (isNarrow() ? 10 : 46);
  const step = () => (isNarrow() ? 48 : 37);
  const panelProps = () => ({
    fill: panel(),
    stroke: edge(),
    "stroke-width": 0.8,
  });

  return (
    <span class="absolute inset-0" style={{ background: background() }}>
      <svg {...SVG}>
        <rect x={left()} y="10" width="34" height="5" rx="2.5" fill={ink()} opacity="0.85" />
        <For each={[0, 1, 2]}>
          {(index) => (
            <>
              <rect
                x={left() + index * step()}
                y="22"
                width={step() - 6}
                height={step() - 6}
                rx="3"
                fill={ART[index]}
              />
              <rect
                x={left() + index * step()}
                y={step() + 20}
                width={step() - 14}
                height="3"
                rx="1.5"
                fill={ink()}
                opacity="0.4"
              />
            </>
          )}
        </For>

        <Show when={!isNarrow()}>
          <rect
            x={props.glass ? 4 : -1}
            y={props.glass ? 4 : -1}
            width={props.glass ? 33 : 38}
            height={props.floating ? (props.glass ? 70 : 76) : props.glass ? 74 : 83}
            rx={props.glass ? 5 : 0}
            {...panelProps()}
          />
          <For each={[0, 1, 2, 3]}>
            {(index) => (
              <rect
                x="10"
                y={13 + index * 9}
                width={index % 2 ? 16 : 21}
                height="3.5"
                rx="1.75"
                fill={index === 1 ? "var(--primary)" : ink()}
                opacity={index === 1 ? 1 : 0.4}
              />
            )}
          </For>
        </Show>

        <rect
          x={props.floating ? 5 : -1}
          y={props.floating ? 78 : 82}
          width={props.floating ? 150 : 162}
          height={props.floating ? 17 : 20}
          rx={props.floating ? 5 : 0}
          {...panelProps()}
        />
        <g transform={`translate(0 ${props.floating ? 86.5 : 91})`}>
          <rect x="10" y="-4.5" width="9" height="9" rx="2" fill={ART[3]} />
          <rect x="23" y="-1.5" width="20" height="3" rx="1.5" fill={ink()} opacity="0.5" />
          <circle cx="80" cy="0" r="5" fill="var(--primary)" />
          <rect x="122" y="-1.25" width="26" height="2.5" rx="1.25" fill={ink()} opacity="0.35" />
        </g>
      </svg>
    </span>
  );
}

/** Both palettes, split down the middle. */
export function SystemThemePreview(props: { glass: boolean; floating: boolean }) {
  return (
    <>
      <AppPreview dark={false} glass={props.glass} floating={props.floating} />
      <span
        class="absolute inset-0"
        style={{ "clip-path": "polygon(58% 0, 100% 0, 100% 100%, 42% 100%)" }}
      >
        <AppPreview dark glass={props.glass} floating={props.floating} />
      </span>
    </>
  );
}

function Line(props: {
  x: number;
  y: number;
  width: number;
  height?: number;
  faint?: boolean;
}) {
  return (
    <rect
      x={props.x}
      y={props.y}
      width={props.width}
      height={props.height ?? 4}
      rx={(props.height ?? 4) / 2}
      fill="var(--foreground)"
      opacity={props.faint ? 0.3 : 0.75}
    />
  );
}

/** Track rows at half scale: cover size, row height and text height in px. */
const TRACK_ROWS: Record<TrackSize, [cover: number, row: number, text: number]> = {
  small: [16, 25, 4],
  medium: [24, 31, 4],
  large: [32, 39, 5],
};

export function TrackSizePreview(props: { size: TrackSize; shape: CoverShape }) {
  const row = () => TRACK_ROWS[props.size];
  return (
    <svg {...SVG}>
      <For each={[0, 1, 2, 3]}>
        {(index) => {
          const middle = () => 4 + row()[1] * (index + 0.5);
          const text = () => 18 + row()[0];
          return (
            <>
              <rect
                x="10"
                y={middle() - row()[0] / 2}
                width={row()[0]}
                height={row()[0]}
                rx={props.shape === "square" ? 0 : 2.5}
                fill={ART[index]}
              />
              <Line x={text()} y={middle() - row()[2] - 1.5} width={index % 2 ? 44 : 56} height={row()[2]} />
              <Line x={text()} y={middle() + 2} width={index % 2 ? 34 : 28} height={row()[2] - 1} faint />
            </>
          );
        }}
      </For>
    </svg>
  );
}

export function CoverShapePreview(props: { shape: CoverShape }) {
  return (
    <svg {...SVG}>
      <For each={[0, 1]}>
        {(index) => (
          <>
            <rect
              x={18 + index * 66}
              y="14"
              width="58"
              height="58"
              rx={props.shape === "square" ? 0 : 9}
              fill={ART[index + 2]}
            />
            <Line x={18 + index * 66} y={79} width={40} />
          </>
        )}
      </For>
    </svg>
  );
}

export function AlbumPagingPreview(props: { paging: AlbumPaging; shape: CoverShape }) {
  const paged = () => props.paging === "pages";
  return (
    <svg {...SVG}>
      <For each={paged() ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6, 7, 8]}>
        {(index) => (
          <rect
            x={26 + (index % 3) * 37}
            y={8 + Math.floor(index / 3) * 36}
            width="32"
            height="32"
            rx={props.shape === "square" ? 0 : 4}
            fill={ART[index % ART.length]}
          />
        )}
      </For>
      <Show
        when={paged()}
        fallback={
          <>
            <rect x="148" y="8" width="3" height="84" rx="1.5" fill="var(--foreground)" opacity="0.15" />
            <rect x="148" y="8" width="3" height="28" rx="1.5" fill="var(--primary)" />
          </>
        }
      >
        <For each={[0, 1, 2, 3]}>
          {(index) => (
            <rect
              x={56 + index * 13}
              y="83"
              width="9"
              height="9"
              rx="2.5"
              fill={index === 0 ? "var(--primary)" : "var(--foreground)"}
              opacity={index === 0 ? 1 : 0.2}
            />
          )}
        </For>
      </Show>
    </svg>
  );
}
