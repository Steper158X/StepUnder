import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/download-library.ts", import.meta.url), "utf8");
const js = ts.transpile(source, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext });
const { groupDownloadedAlbums } = await import(`data:text/javascript,${encodeURIComponent(js)}`);

function song(id, metadata = {}) {
  return { id, title: id, ...metadata };
}

test("album IDs join tracks with different or sparse metadata without joining other releases", () => {
  const songs = [
    song("bare", { albumId: "original" }),
    song("remaster", { albumId: "remastered", album: "Compilation", artist: "Band" }),
    song("guest", { albumId: "original", album: "Compilation", displayAlbumArtist: "Band", artist: "Guest" }),
  ];
  const [original, remastered] = groupDownloadedAlbums(songs);
  assert.equal(original.title, "Compilation");
  assert.equal(original.artist, "Band");
  assert.deepEqual(original.songs.map(({ id }) => id), ["bare", "guest"]);
  assert.deepEqual(remastered.songs.map(({ id }) => id), ["remaster"]);
  assert.notEqual(original.key, remastered.key);
  assert.equal(groupDownloadedAlbums([songs[2]])[0].key, original.key);
});

test("metadata fallback groups known releases but does not merge unidentified tracks", () => {
  const metadata = { album: " Live ", albumArtists: [{ name: "Band" }], year: 2000 };
  const songs = [
    song("one", { ...metadata, artist: "Guest", track: 1 }),
    song("two", { ...metadata, artist: "Band", track: 2 }),
    song("same title different artist", { album: "Live", artist: "Another Band", year: 2000 }),
    song("later release", { ...metadata, year: 2002 }),
    song("unknown one", { album: " ", artist: "Band" }),
    song("unknown two", { album: " ", artist: "Band" }),
    song("title only one", { album: "Live" }),
    song("title only two", { album: "Live" }),
  ];
  const albums = groupDownloadedAlbums(songs);
  assert.deepEqual(albums.map((album) => album.songs.map(({ id }) => id)), [
    ["one", "two"],
    ...songs.slice(2).map(({ id }) => [id]),
  ]);
  assert.equal(albums[0].title, "Live");
  assert.equal(albums[0].artist, "Band");
  assert.equal(new Set(albums.map(({ key }) => key)).size, albums.length);
});

test("album playback order sorts disc then track without changing the tracks view", () => {
  const songs = [
    song("disc 2 track 1", { discNumber: 2, track: 1 }),
    song("unnumbered", { discNumber: 1 }),
    song("disc 1 track 10", { discNumber: 1, track: 10 }),
    song("disc 1 track 2", { track: 2 }),
    song("invalid number", { discNumber: 0, track: -1 }),
  ].map((track) => ({ ...track, albumId: "album" }));
  const original = songs.map(({ id }) => id);
  assert.deepEqual(groupDownloadedAlbums(songs)[0].songs.map(({ id }) => id), [
    "disc 1 track 2", "disc 1 track 10", "unnumbered", "invalid number", "disc 2 track 1",
  ]);
  assert.deepEqual(songs.map(({ id }) => id), original);
  assert.deepEqual(groupDownloadedAlbums([]), []);
});
