import { A, Navigate, useLocation, type RouteSectionProps } from "@solidjs/router";
import { Show, createEffect, createSignal, lazy, onCleanup } from "solid-js";
import { useServers } from "~/state/servers";
import { autoHidePlayer, playerLayout, uiStyle } from "~/state/settings";
import { usePlayer } from "~/player/store";
import { t } from "~/i18n";
import { MobileNav, Sidebar } from "~/components/sidebar";
import { PlayerBar } from "~/components/player-bar";
import { NowPlaying } from "~/components/now-playing";
import { QueuePanel } from "~/components/queue-panel";
import { OutputSheet } from "~/components/output-sheet";
import { BlurredArtwork, Spinner } from "~/components/common";
import { Logo } from "~/components/logo";

const DownloadsPage = lazy(() => import("~/routes/downloads"));
const offlineRoute = /^(\/downloads|\/library|\/settings(?:\/[^/]+)?)\/?$/;
const downloadsRoute = /^\/downloads\/?$/;

function BootScreen() {
  return (
    <div class="flex h-full flex-col items-center justify-center gap-4">
      <Logo class="size-12 rounded-2xl shadow-lg" />
      <Spinner />
      <p class="text-xs text-muted-foreground">{t("common.loading")}</p>
    </div>
  );
}

/** Liquid glass only: the playing track's artwork, blurred, behind every panel. */
function GlassBackdrop() {
  const player = usePlayer();
  const coverArt = () =>
    uiStyle() === "glass" ? player.current()?.coverArt : undefined;

  return (
    <Show when={coverArt()}>
      {(id) => (
        <div
          aria-hidden="true"
          class="glass-backdrop pointer-events-none fixed inset-0 -z-10 opacity-60"
        >
          {/* Blurred this heavily, a tiny thumbnail looks the same. */}
          <BlurredArtwork
            coverArtId={id()}
            blurClass="blur-[100px]"
            class="size-full scale-125 rounded-none"
            iconClass="hidden"
          />
        </div>
      )}
    </Show>
  );
}

export function AppLayout(props: RouteSectionProps) {
  const servers = useServers();
  const player = usePlayer();
  const location = useLocation();
  const floating = () => playerLayout() === "floating";
  const [bar, setBar] = createSignal<HTMLDivElement>();
  const [barSpace, setBarSpace] = createSignal(0);

  // A floating bar overlaps the content, so scroll areas reserve its height
  // (plus the gap below it) through `--player-space`.
  createEffect(() => {
    const element = bar();
    const hidden = autoHidePlayer() && player.state.queue.length === 0;
    if (!floating() || !element || hidden) {
      setBarSpace(0);
      return;
    }
    const observer = new ResizeObserver(() => {
      const bottomGap =
        element.offsetParent instanceof HTMLElement
          ? element.offsetParent.clientHeight -
            element.offsetTop -
            element.offsetHeight
          : 0;
      setBarSpace(element.offsetHeight + bottomGap * 2);
    });
    observer.observe(element);
    onCleanup(() => observer.disconnect());
  });

  return (
    <Show when={servers.ready()} fallback={<BootScreen />}>
      <Show
        when={servers.activeId()}
        fallback={
          <Navigate
            href={servers.servers().length > 0 ? "/servers" : "/setup"}
          />
        }
      >
        {/* `clip`, not `hidden`: panels wait past the edges, and focus or
            scrollIntoView could otherwise scroll the whole layout to them. */}
        <div
          class="relative flex h-full flex-col overflow-clip"
          style={
            floating() ? { "--player-space": `${barSpace()}px` } : undefined
          }
        >
          <GlassBackdrop />
          {/* Content and player bar share a box so a floating bar sits above
              the phone's bottom tab bar instead of covering it. */}
          <div class="relative flex min-h-0 flex-1 flex-col">
            <div class="relative isolate flex min-h-0 flex-1">
              <Sidebar />
              <main class="min-w-0 flex-1 overflow-y-auto">
                <Show
                  when={
                    !servers.client() && offlineRoute.test(location.pathname) &&
                    !downloadsRoute.test(location.pathname)
                  }
                >
                  <div class="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-sm text-muted-foreground">
                    <span>
                      {servers.connectingId() ? t("common.loading") : servers.activeServer()?.name}
                    </span>
                    <A href="/servers" class="text-primary hover:underline">
                      {t("servers.title")}
                    </A>
                  </div>
                </Show>
                <Show
                  when={servers.client() || offlineRoute.test(location.pathname)}
                  fallback={<DownloadsPage />}
                >
                  {props.children}
                </Show>
                <Show when={floating()}>
                  <div
                    aria-hidden="true"
                    style={{ height: `${barSpace()}px` }}
                  />
                </Show>
              </main>
              <QueuePanel />
              <NowPlaying />
              <OutputSheet />
            </div>
            <PlayerBar floating={floating()} ref={setBar} />
          </div>
          <MobileNav />
        </div>
      </Show>
    </Show>
  );
}
