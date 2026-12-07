import type { Song } from "~/lib/types";

export interface AudioQuality {
  /** True when the file plays as stored; false when the server converts it. */
  original: boolean;
  /** e.g. "FLAC · 24-bit · 96 kHz" or "MP3 · 320 kbps · 44.1 kHz". */
  label: string;
}

const LOSSLESS = new Set(["flac", "wav", "alac", "aiff", "aif", "ape", "wv"]);
/** Highest sample rate each lossy encoder writes; Opus always runs at 48 kHz. */
const MAX_RATE: Record<string, number> = { mp3: 48000, aac: 96000, opus: 48000 };

const khz = (rate: number) => `${Number((rate / 1000).toFixed(1))} kHz`;

/**
 * Describes what is actually playing: the stored file, or the server's
 * conversion of it. `url` is the source the player loaded; a stream URL with
 * `format` or `maxBitRate` asks the server to convert. Sample rates of a
 * conversion are the encoder's limits applied to the source, since the server
 * does not report them.
 */
export function audioQuality(
  song: Pick<Song, "suffix" | "bitDepth" | "samplingRate" | "bitRate">,
  url: string | null,
): AudioQuality | null {
  const suffix = song.suffix?.trim().replace(/^\./, "").toLowerCase() ?? "";
  let format: string | null = null;
  let maxBitRate = 0;
  if (url && /\/rest\/stream(\.view)?\b/.test(url)) {
    try {
      const params = new URL(url, "http://localhost").searchParams;
      format = params.get("format")?.toLowerCase() || null;
      maxBitRate = Number(params.get("maxBitRate")) || 0;
    } catch {
      // Not a URL we can read; treat it as the original file.
    }
  }

  // The server sends the file untouched when asked for its own format, or
  // when the bit rate cap is already above the file's.
  const sameFormat = format === null || format === suffix || format === "raw";
  const underCap = maxBitRate <= 0 || (!!song.bitRate && song.bitRate <= maxBitRate);
  if (sameFormat && underCap) {
    const label = [
      suffix.toUpperCase(),
      song.bitDepth ? `${song.bitDepth}-bit` : "",
      song.samplingRate ? khz(song.samplingRate) : "",
    ].filter(Boolean).join(" · ");
    return label ? { original: true, label } : null;
  }

  // A bit rate cap without a format uses the server's default, usually MP3.
  const target = format ?? "mp3";
  const lossless = LOSSLESS.has(target);
  const source = song.samplingRate ?? 0;
  // DSD runs in the MHz range; its PCM conversion rate is up to the server.
  const rate = source > 0 && source <= 384000
    ? Math.min(source, MAX_RATE[target] ?? source)
    : target === "opus" ? 48000 : 0;
  const label = [
    target.toUpperCase(),
    lossless && song.bitDepth && source <= 384000 ? `${song.bitDepth}-bit` : "",
    !lossless && maxBitRate > 0 ? `${maxBitRate} kbps` : "",
    rate ? khz(rate) : "",
  ].filter(Boolean).join(" · ");
  return { original: false, label };
}
