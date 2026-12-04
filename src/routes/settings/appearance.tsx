import { For, Show } from "solid-js";
import { t, type MessageKey } from "~/i18n";
import { LanguageSwitcher } from "~/components/language-switcher";
import { isNarrow } from "~/lib/platform";
import {
  Check,
  Droplet,
  LayoutTemplate,
  Music,
  Type,
} from "lucide-solid";
import {
  ACCENT_HUES,
  DEFAULT_GLASS_BLUR,
  DEFAULT_GLASS_BRIGHTNESS,
  DEFAULT_GLASS_BRIGHTNESS_LIGHT,
  DEFAULT_WINDOW_OPACITY,
  FONT_IDS,
  FONTS,
  MAX_GLASS_BLUR,
  accent,
  albumPaging,
  autoHidePlayer,
  coverShape,
  darkActive,
  font,
  glassBlur,
  glassBrightness,
  glassBrightnessLight,
  isFont,
  playerLayout,
  setAccent,
  setAlbumPaging,
  setAutoHidePlayer,
  setCoverShape,
  setFont,
  setGlassBlur,
  setGlassBrightness,
  setPlayerLayout,
  setTheme,
  setTrackSize,
  setUiStyle,
  setWindowEffect,
  setWindowOpacity,
  theme,
  trackSize,
  uiStyle,
  windowEffect,
  windowOpacity,
  type Accent,
  type AlbumPaging,
  type CoverShape,
  type PlayerLayout,
  type Theme,
  type TrackSize,
  type UiStyle,
  type WindowEffect,
} from "~/state/settings";
import { isLinux, isTauri, isWindows } from "~/lib/platform";
import { Select } from "~/components/ui/select";
import { Slider } from "~/components/ui/slider";
import { Switch } from "~/components/ui/switch";
import { cn } from "~/lib/utils";
import {
  AlbumPagingPreview,
  AppPreview,
  CoverShapePreview,
  PreviewChoice,
  SystemThemePreview,
  TrackSizePreview,
} from "./previews";
import { Row, Segmented, SettingsSection, SettingsSubPage } from "./shared";

const themeOptions: Array<{ value: Theme; key: MessageKey }> = [
  { value: "dark", key: "settings.theme.dark" },
  { value: "light", key: "settings.theme.light" },
  { value: "system", key: "settings.theme.system" },
];

const accentOptions: Array<{ value: Accent; key: MessageKey }> = [
  { value: "purple", key: "settings.accent.purple" },
  { value: "blue", key: "settings.accent.blue" },
  { value: "teal", key: "settings.accent.teal" },
  { value: "green", key: "settings.accent.green" },
  { value: "orange", key: "settings.accent.orange" },
  { value: "red", key: "settings.accent.red" },
  { value: "pink", key: "settings.accent.pink" },
];

const playerLayoutOptions: Array<{ value: PlayerLayout; key: MessageKey }> = [
  { value: "docked", key: "settings.playerLayout.docked" },
  { value: "floating", key: "settings.playerLayout.floating" },
];

const uiStyleOptions: Array<{ value: UiStyle; key: MessageKey }> = [
  { value: "standard", key: "settings.uiStyle.standard" },
  { value: "glass", key: "settings.uiStyle.glass" },
];

const coverShapeOptions: Array<{ value: CoverShape; key: MessageKey }> = [
  { value: "rounded", key: "settings.coverShape.rounded" },
  { value: "square", key: "settings.coverShape.square" },
];

const trackSizeOptions: Array<{ value: TrackSize; key: MessageKey }> = [
  { value: "small", key: "settings.trackSize.small" },
  { value: "medium", key: "settings.trackSize.medium" },
  { value: "large", key: "settings.trackSize.large" },
];

const albumPagingOptions: Array<{ value: AlbumPaging; key: MessageKey }> = [
  { value: "pages", key: "settings.albumPaging.pages" },
  { value: "scroll", key: "settings.albumPaging.scroll" },
];

const windowEffectOptions: Array<{ value: WindowEffect; key: MessageKey }> = [
  { value: "none", key: "settings.windowEffect.none" },
  { value: "acrylic", key: "settings.windowEffect.acrylic" },
  { value: "mica", key: "settings.windowEffect.mica" },
];

/** Slider with its value and a reset link; saves once the drag ends. */
function SliderRow(props: {
  label: string;
  description: string;
  value: number;
  max: number;
  defaultValue: number;
  onChange: (value: number, save?: boolean) => void;
}) {
  return (
    <Row label={props.label} description={props.description}>
      <div class="flex w-full items-center gap-3 md:w-56">
        <Slider
          value={props.value}
          max={props.max}
          step={1}
          class="flex-1"
          ariaLabel={props.label}
          onValueChange={(value) => props.onChange(value, false)}
          onValueCommit={(value) => props.onChange(value)}
        />
        <span class="w-8 text-right text-xs tabular-nums text-muted-foreground">
          {props.value}
        </span>
        <button
          type="button"
          disabled={props.value === props.defaultValue}
          onClick={() => props.onChange(props.defaultValue)}
          class="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
        >
          {t("settings.reset")}
        </button>
      </div>
    </Row>
  );
}

export default function AppearanceSettingsPage() {
  return (
    <SettingsSubPage
      title={t("settings.appearance")}
      sections={
        <>
          <Show when={uiStyle() === "glass"}>
            <SettingsSection
              title={t("settings.uiStyle.glass")}
              icon={<Droplet class="size-4" />}
            >
              <SliderRow
                label={t("settings.glassBrightness")}
                description={t(
                  darkActive()
                    ? "settings.glassBrightnessHint"
                    : "settings.glassBrightnessHintLight",
                )}
                value={darkActive() ? glassBrightness() : glassBrightnessLight()}
                max={100}
                defaultValue={
                  darkActive()
                    ? DEFAULT_GLASS_BRIGHTNESS
                    : DEFAULT_GLASS_BRIGHTNESS_LIGHT
                }
                onChange={setGlassBrightness}
              />

              {/* Linux turns backdrop blur off for performance (see app.css). */}
              <Show when={!isLinux}>
                <SliderRow
                  label={t("settings.glassBlur")}
                  description={t("settings.glassBlurHint")}
                  value={glassBlur()}
                  max={MAX_GLASS_BLUR}
                  defaultValue={DEFAULT_GLASS_BLUR}
                  onChange={setGlassBlur}
                />
              </Show>

              <Show when={isTauri && isWindows}>
                <Row
                  label={t("settings.windowEffect")}
                  description={t("settings.windowEffectHint")}
                >
                  <Segmented
                    value={windowEffect()}
                    onChange={setWindowEffect}
                    options={windowEffectOptions.map((option) => ({
                      value: option.value,
                      label: t(option.key),
                    }))}
                  />
                </Row>

                <Show when={windowEffect() !== "none"}>
                  <SliderRow
                    label={t("settings.windowOpacity")}
                    description={t("settings.windowOpacityHint")}
                    value={windowOpacity()}
                    max={100}
                    defaultValue={DEFAULT_WINDOW_OPACITY}
                    onChange={setWindowOpacity}
                  />
                </Show>
              </Show>
            </SettingsSection>
          </Show>

          {/* Phones always use the floating player bar. */}
          <Show when={!isNarrow()}>
            <SettingsSection
              title={t("settings.group.layout")}
              icon={<LayoutTemplate class="size-4" />}
            >
              <PreviewChoice
                label={t("settings.playerLayout")}
                description={t("settings.playerLayoutHint")}
                value={playerLayout()}
                onChange={setPlayerLayout}
                options={playerLayoutOptions.map((option) => ({
                  value: option.value,
                  label: t(option.key),
                  preview: () => (
                    <AppPreview
                      dark={darkActive()}
                      glass={uiStyle() === "glass"}
                      floating={option.value === "floating"}
                    />
                  ),
                }))}
              />

              <Row
                label={t("settings.autoHidePlayer")}
                description={t("settings.autoHidePlayerHint")}
                inline
              >
                <Switch
                  checked={autoHidePlayer()}
                  onChange={setAutoHidePlayer}
                  label={t("settings.autoHidePlayer")}
                />
              </Row>
            </SettingsSection>
          </Show>

          <SettingsSection
            title={t("settings.group.music")}
            icon={<Music class="size-4" />}
          >
            <PreviewChoice
              label={t("settings.trackSize")}
              description={t("settings.trackSizeHint")}
              value={trackSize()}
              onChange={setTrackSize}
              options={trackSizeOptions.map((option) => ({
                value: option.value,
                label: t(option.key),
                preview: () => (
                  <TrackSizePreview size={option.value} shape={coverShape()} />
                ),
              }))}
            />

            <PreviewChoice
              label={t("settings.coverShape")}
              description={t("settings.coverShapeHint")}
              value={coverShape()}
              onChange={setCoverShape}
              options={coverShapeOptions.map((option) => ({
                value: option.value,
                label: t(option.key),
                preview: () => (
                  <CoverShapePreview shape={option.value} />
                ),
              }))}
            />

            <PreviewChoice
              label={t("settings.albumPaging")}
              description={t("settings.albumPagingHint")}
              value={albumPaging()}
              onChange={setAlbumPaging}
              options={albumPagingOptions.map((option) => ({
                value: option.value,
                label: t(option.key),
                preview: () => (
                  <AlbumPagingPreview paging={option.value} shape={coverShape()} />
                ),
              }))}
            />
          </SettingsSection>

          <SettingsSection
            title={t("settings.group.text")}
            icon={<Type class="size-4" />}
          >
            <Row label={t("settings.font")} description={t("settings.fontHint")}>
              <div class="w-full md:w-44">
                <Select
                  aria-label={t("settings.font")}
                  value={font()}
                  options={FONT_IDS.map((value) => ({
                    value,
                    label: FONTS[value].family ?? t("settings.font.system"),
                  }))}
                  onChange={(value) => {
                    if (isFont(value)) setFont(value);
                  }}
                />
              </div>
            </Row>

            <Row label={t("settings.language")}>
              <LanguageSwitcher class="max-md:w-full" selectClass="max-md:w-full" />
            </Row>
          </SettingsSection>
        </>
      }
    >
      <PreviewChoice
        label={t("settings.theme")}
        value={theme()}
        onChange={setTheme}
        options={themeOptions.map((option) => ({
          value: option.value,
          label: t(option.key),
          preview: () => (
            <Show
              when={option.value !== "system"}
              fallback={
                <SystemThemePreview
                  glass={uiStyle() === "glass"}
                  floating={playerLayout() === "floating"}
                />
              }
            >
              <AppPreview
                dark={option.value === "dark"}
                glass={uiStyle() === "glass"}
                floating={playerLayout() === "floating"}
              />
            </Show>
          ),
        }))}
      />

      <PreviewChoice
        label={t("settings.uiStyle")}
        description={t("settings.uiStyleHint")}
        value={uiStyle()}
        onChange={setUiStyle}
        options={uiStyleOptions.map((option) => ({
          value: option.value,
          label: t(option.key),
          preview: () => (
            <AppPreview
              dark={darkActive()}
              glass={option.value === "glass"}
              floating={playerLayout() === "floating"}
            />
          ),
        }))}
      />

      <Row label={t("settings.accent")}>
        <div class="flex flex-wrap gap-2">
          <For each={accentOptions}>
            {(option) => (
              <button
                type="button"
                title={t(option.key)}
                aria-label={t(option.key)}
                aria-pressed={accent() === option.value}
                onClick={() => setAccent(option.value)}
                class={cn(
                  "flex size-8 items-center justify-center rounded-full text-white md:size-7 ring-offset-2 ring-offset-card transition-shadow",
                  accent() === option.value
                    ? "ring-2 ring-foreground/70"
                    : "hover:ring-2 hover:ring-border",
                )}
                style={{
                  "background-color": `oklch(0.6 0.2 ${ACCENT_HUES[option.value]})`,
                }}
              >
                <Show when={accent() === option.value}>
                  <Check class="size-3.5" stroke-width={3} />
                </Show>
              </button>
            )}
          </For>
        </div>
      </Row>
    </SettingsSubPage>
  );
}
