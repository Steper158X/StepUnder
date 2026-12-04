import { For, Show } from "solid-js";
import { t, type MessageKey } from "~/i18n";
import { LanguageSwitcher } from "~/components/language-switcher";
import { isNarrow } from "~/lib/platform";
import {
  Check,
  Droplet,
  PanelBottom,
  RectangleHorizontal,
  Square,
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
  setUiStyle,
  setWindowEffect,
  setWindowOpacity,
  theme,
  uiStyle,
  windowEffect,
  windowOpacity,
  type Accent,
  type AlbumPaging,
  type CoverShape,
  type PlayerLayout,
  type Theme,
  type UiStyle,
  type WindowEffect,
} from "~/state/settings";
import { isLinux, isTauri, isWindows } from "~/lib/platform";
import { Select } from "~/components/ui/select";
import { Slider } from "~/components/ui/slider";
import { Switch } from "~/components/ui/switch";
import { cn } from "~/lib/utils";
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

const playerLayoutOptions: Array<{
  value: PlayerLayout;
  key: MessageKey;
  icon: typeof PanelBottom;
}> = [
  { value: "docked", key: "settings.playerLayout.docked", icon: PanelBottom },
  {
    value: "floating",
    key: "settings.playerLayout.floating",
    icon: RectangleHorizontal,
  },
];

const uiStyleOptions: Array<{
  value: UiStyle;
  key: MessageKey;
  icon: typeof Square;
}> = [
  { value: "standard", key: "settings.uiStyle.standard", icon: Square },
  { value: "glass", key: "settings.uiStyle.glass", icon: Droplet },
];

const coverShapeOptions: Array<{ value: CoverShape; key: MessageKey }> = [
  { value: "rounded", key: "settings.coverShape.rounded" },
  { value: "square", key: "settings.coverShape.square" },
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
      }
    >
      <Row label={t("settings.theme")}>
        <Segmented
          value={theme()}
          onChange={setTheme}
          options={themeOptions.map((option) => ({
            value: option.value,
            label: t(option.key),
          }))}
        />
      </Row>

      <Row
        label={t("settings.uiStyle")}
        description={t("settings.uiStyleHint")}
      >
        <Segmented
          value={uiStyle()}
          onChange={setUiStyle}
          options={uiStyleOptions.map((option) => ({
            value: option.value,
            label: t(option.key),
            icon: <option.icon class="size-3.5" />,
          }))}
        />
      </Row>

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

      <Row
        label={t("settings.coverShape")}
        description={t("settings.coverShapeHint")}
      >
        <Segmented
          value={coverShape()}
          onChange={setCoverShape}
          options={coverShapeOptions.map((option) => ({
            value: option.value,
            label: t(option.key),
            icon: (
              <span
                class={cn(
                  "size-3 border-[1.5px] border-current",
                  option.value === "rounded" ? "rounded-[3px]" : "rounded-none",
                )}
              />
            ),
          }))}
        />
      </Row>

      <Row
        label={t("settings.albumPaging")}
        description={t("settings.albumPagingHint")}
      >
        <Segmented
          value={albumPaging()}
          onChange={setAlbumPaging}
          options={albumPagingOptions.map((option) => ({
            value: option.value,
            label: t(option.key),
          }))}
        />
      </Row>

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

      {/* Phones always use the floating player bar. */}
      <Show when={!isNarrow()}>
        <Row
          label={t("settings.playerLayout")}
          description={t("settings.playerLayoutHint")}
        >
          <Segmented
            value={playerLayout()}
            onChange={setPlayerLayout}
            options={playerLayoutOptions.map((option) => ({
              value: option.value,
              label: t(option.key),
              icon: <option.icon class="size-3.5" />,
            }))}
          />
        </Row>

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
      </Show>

      <Row label={t("settings.language")}>
        <LanguageSwitcher class="max-md:w-full" selectClass="max-md:w-full" />
      </Row>
    </SettingsSubPage>
  );
}
