import { useNavigate } from "@solidjs/router";
import { Match, Show, Switch, createSignal, type JSX } from "solid-js";
import {
  Download,
  FolderOpen,
  Info,
  ListEnd,
  ListMusic,
  ListPlus,
  Play,
  Plus,
  Radio,
  Share2,
  Trash2,
  X,
} from "lucide-solid";
import type { Song } from "~/lib/types";
import { usePlayer } from "~/player/store";
import { usePlaylists } from "~/state/playlists";
import { revealDownload, useDownloads } from "~/state/downloads";
import { t } from "~/i18n";
import { SongInfoDialog } from "~/components/song-info-dialog";
import { ShareDialog } from "~/components/share-dialog";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
} from "~/components/ui/context-menu";
import { DropdownMenu, DropdownMenuContent } from "~/components/ui/dropdown-menu";
import { RatingSubmenu } from "~/components/annotations";

/**
 * Everything a track can do. Wraps its trigger: a `ContextMenuTrigger` for
 * right click, or a `DropdownMenuTrigger` with `dropdown` set.
 */
export function TrackMenu(props: {
  song: Song;
  onPlay: () => void;
  /** Shows "remove from playlist". */
  onRemove?: () => void;
  dropdown?: boolean;
  children: JSX.Element;
}) {
  const player = usePlayer();
  const playlists = usePlaylists();
  const downloads = useDownloads();
  const navigate = useNavigate();
  // The player bar's song changes as the queue plays. The menu and its dialogs
  // keep the song they were opened for.
  const [song, setSong] = createSignal(props.song);
  const pinSong = (open: boolean) => {
    if (open) setSong(props.song);
  };
  const downloadState = () => downloads.status(song())?.state ?? null;
  const [infoOpen, setInfoOpen] = createSignal(false);
  const [shareOpen, setShareOpen] = createSignal(false);

  // Kobalte's menu items are the same component in both kinds of menu.
  const items = () => (
    <>
      <ContextMenuItem onSelect={() => props.onPlay()}>
        <Play class="size-4" />
        {t("action.play")}
      </ContextMenuItem>
      <ContextMenuItem onSelect={() => player.playNext([song()])}>
        <ListEnd class="size-4" />
        {t("action.playNext")}
      </ContextMenuItem>
      <ContextMenuItem onSelect={() => player.addToQueue([song()])}>
        <ListPlus class="size-4" />
        {t("action.addToQueue")}
      </ContextMenuItem>
      <ContextMenuItem onSelect={() => player.startRadio(song())}>
        <Radio class="size-4" />
        {t("action.startRadio")}
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem onSelect={() => playlists.openAddTo([song()])}>
        <ListMusic class="size-4" />
        {t("playlist.addTo.action")}
      </ContextMenuItem>
      <RatingSubmenu item={song()} />
      <ContextMenuItem onSelect={() => setShareOpen(true)}>
        <Share2 class="size-4" />
        {t("action.share")}
      </ContextMenuItem>
      <Show when={downloads.available}>
        <Switch>
          <Match when={downloadState() === "done"}>
            <ContextMenuItem
              onSelect={() => {
                const status = downloads.status(song());
                if (status?.state === "done") {
                  void revealDownload(status.entry.path);
                }
              }}
            >
              <FolderOpen class="size-4" />
              {t("download.showInFolder")}
            </ContextMenuItem>
            <ContextMenuItem
              class="text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
              onSelect={() => downloads.remove([song()])}
            >
              <Trash2 class="size-4" />
              {t("download.remove")}
            </ContextMenuItem>
          </Match>
          <Match
            when={
              downloadState() === "queued" ||
              downloadState() === "downloading"
            }
          >
            <ContextMenuItem onSelect={() => downloads.cancel([song()])}>
              <X class="size-4" />
              {t("download.cancel")}
            </ContextMenuItem>
          </Match>
          <Match when={true}>
            <ContextMenuItem
              onSelect={() => downloads.download([song()])}
            >
              <Download class="size-4" />
              {t("download.download")}
            </ContextMenuItem>
          </Match>
        </Switch>
      </Show>
      <Show when={props.onRemove}>
        <ContextMenuItem
          class="text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
          onSelect={() => props.onRemove?.()}
        >
          <X class="size-4" />
          {t("playlist.removeSong")}
        </ContextMenuItem>
      </Show>
      <ContextMenuSeparator />
      <Show when={song().albumId}>
        <ContextMenuItem
          onSelect={() => navigate(`/album/${song().albumId}`)}
        >
          <Plus class="size-4" />
          {t("action.goToAlbum")}
        </ContextMenuItem>
      </Show>
      <ContextMenuItem onSelect={() => setInfoOpen(true)}>
        <Info class="size-4" />
        {t("action.songInfo")}
      </ContextMenuItem>
    </>
  );

  return (
    <>
      <Show
        when={props.dropdown}
        fallback={
          <ContextMenu onOpenChange={pinSong}>
            {props.children}
            <ContextMenuContent>{items()}</ContextMenuContent>
          </ContextMenu>
        }
      >
        <DropdownMenu placement="top-start" onOpenChange={pinSong}>
          {props.children}
          <DropdownMenuContent>{items()}</DropdownMenuContent>
        </DropdownMenu>
      </Show>
      <SongInfoDialog
        song={song()}
        open={infoOpen()}
        onOpenChange={setInfoOpen}
      />
      <ShareDialog
        song={song()}
        open={shareOpen()}
        onOpenChange={setShareOpen}
      />
    </>
  );
}
