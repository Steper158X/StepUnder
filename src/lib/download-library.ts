import type { Song } from "./types";

export interface DownloadAlbum {
  key: string;
  title: string;
  artist: string;
  songs: Song[];
}

function albumArtist(song: Song): string {
  const metadata: Song & {
    displayAlbumArtist?: string;
    albumArtists?: { name: string }[];
  } = song;
  return (
    metadata.displayAlbumArtist?.trim() ||
    metadata.albumArtists?.map(({ name }) => name.trim()).filter(Boolean).join(", ") ||
    song.artist?.trim() ||
    song.artists?.map(({ name }) => name.trim()).filter(Boolean).join(", ") ||
    ""
  );
}

function position(value: number | undefined, fallback: number): number {
  return value && Number.isFinite(value) && value > 0 ? value : fallback;
}

export function groupDownloadedAlbums(songs: readonly Song[]): DownloadAlbum[] {
  const albums = new Map<string, DownloadAlbum>();
  for (const song of songs) {
    const id = song.albumId?.trim();
    const title = song.album?.trim() ?? "";
    const artist = albumArtist(song);
    const key = JSON.stringify(
      id ? ["album", id] : title && artist ? ["metadata", title, artist, song.year ?? null] : ["song", song.id],
    );
    const album = albums.get(key);
    if (album) {
      album.title ||= title;
      album.artist ||= artist;
      album.songs.push(song);
    } else {
      albums.set(key, { key, title, artist, songs: [song] });
    }
  }

  for (const { songs } of albums.values()) {
    songs.sort((a, b) =>
      position(a.discNumber, 1) - position(b.discNumber, 1) ||
      position(a.track, Infinity) - position(b.track, Infinity),
    );
  }
  return [...albums.values()];
}
