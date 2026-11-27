import type { StreamOptions } from "~/lib/subsonic";
import type { Song } from "~/lib/types";

const DSD_SUFFIX = /^\.?(dsf|dff|dsd)$/i;
const DSD_MIME = /^(?:audio|application)\/(?:x-)?(?:dsf|dff|dsd|dsdiff)$/i;
const COMPATIBILITY_FLAC = { format: "flac" } as const;

export interface StreamPlan {
  useLocal: boolean;
  primary: StreamOptions;
  compatibility?: StreamOptions;
}

export function planStream(
  song: Pick<Song, "suffix" | "contentType">,
  engine: "web" | "android" | "mpv",
  preferred: StreamOptions,
  localPath: string | null,
): StreamPlan {
  if (engine === "mpv") return { useLocal: !!localPath, primary: preferred };

  const dsd = DSD_SUFFIX.test(song.suffix?.trim() ?? "") ||
    DSD_MIME.test(song.contentType?.split(";", 1)[0].trim() ?? "");
  const localSuffix = localPath?.split(/[\\/]/).pop()?.match(/\.[^.]+$/)?.[0];
  const localDsd = localSuffix ? DSD_SUFFIX.test(localSuffix) : dsd;
  const primary: StreamOptions = dsd || (localPath && localDsd) ? COMPATIBILITY_FLAC : preferred;
  return {
    useLocal: !!localPath && !localDsd,
    primary,
    compatibility: primary.format === "flac" && !((primary.maxBitRate ?? 0) > 0)
      ? undefined
      : COMPATIBILITY_FLAC,
  };
}
