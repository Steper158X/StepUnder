import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { test } from "node:test";
import * as solid from "solid-js/dist/solid.js";
import ts from "typescript";
import md5 from "js-md5";

async function load(path, imports) {
  const source = await fs.readFile(new URL(path, import.meta.url), "utf8");
  const js = ts.transpile(source, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS });
  const exports = {};
  new Function("exports", "require", js)(exports, (name) => {
    assert.ok(name in imports, `Unexpected import: ${name}`);
    return imports[name];
  });
  return exports;
}

const requests = [];
const originalFetch = globalThis.fetch;
globalThis.fetch = (url) => new Promise((resolve) => {
  requests.push({
    url: new URL(url),
    reply(result = {}, status = 200) {
      resolve(new Response(JSON.stringify({
        "subsonic-response": { status: "ok", searchResult3: result },
      }), { status }));
    },
  });
});
const subsonic = await load("../src/lib/subsonic.ts", {
  "js-md5": { md5 },
  "@tauri-apps/api/core": {},
  "@tauri-apps/plugin-http": {},
  "./platform": { isTauri: false },
  "./phonetic": {},
});
globalThis.fetch = originalFetch;
const { createSearchPagination } = await load("../src/lib/search-pagination.ts", {
  "solid-js": solid,
  "./subsonic": subsonic,
});

const client = (host = "music.test") => new subsonic.SubsonicClient({
  url: `https://${host}`, username: "listener", password: "secret",
});
const flush = () => new Promise((resolve) => setImmediate(resolve));
const items = (start, count) => Array.from({ length: count }, (_, i) => ({ id: String(start + i) }));
const next = () => {
  assert.ok(requests.length > 0, "Expected a request");
  return requests.shift();
};
const params = ({ url }, expected) => {
  assert.equal(url.pathname, "/rest/search3");
  for (const [key, value] of Object.entries(expected)) {
    assert.equal(url.searchParams.get(key), value == null ? null : String(value), key);
  }
};
const start = (context) => solid.createRoot((dispose) => {
  context.after(() => {
    dispose();
    assert.equal(requests.length, 0, "Unexpected extra requests");
  });
  const [scope, setScope] = solid.createSignal({ client: client(), term: "blue" });
  return { ...createSearchPagination(scope), setScope, scope };
});

test("loads beyond 25, advances by raw count and leaves other categories alone", async (context) => {
  const search = start(context);
  const initial = next();
  params(initial, { query: "blue", songCount: 25, albumCount: 25, artistCount: 25, songOffset: null });
  initial.reply({ song: items(1, 25), album: items(100, 1) });
  await flush();
  assert.equal(search.state().pages.artists.items.length, 0);
  assert.equal(search.state().pages.artists.status, "done");
  await search.loadMore("artists");
  assert.equal(requests.length, 0);

  const loading = search.loadMore("songs");
  assert.equal(search.state().pages.songs.items.length, 25);
  assert.equal(search.state().pages.songs.status, "loading");
  await search.loadMore("songs");
  const second = next();
  params(second, { query: "blue", songOffset: 25, songCount: 25, albumCount: 0, artistCount: 0, albumOffset: null });
  assert.equal(requests.length, 0);
  second.reply({ song: items(25, 8), album: items(999, 1) });
  await loading;
  assert.deepEqual(search.state().pages.songs.items, items(1, 32));
  assert.deepEqual(search.state().pages.albums.items, items(100, 1));

  const last = search.loadMore("songs");
  const third = next();
  params(third, { songOffset: 33 });
  third.reply();
  await last;
  assert.equal(search.state().pages.songs.status, "done");
  assert.equal(search.state().pages.songs.items.length, 32);
  await search.loadMore("songs");
});

test("keeps probing short capped pages and stops if the server ignores offsets", async (context) => {
  const search = start(context);
  next().reply({ artist: items(1, 4) });
  await flush();
  const more = search.loadMore("artists");
  const second = next();
  params(second, { artistOffset: 4, artistCount: 25, albumCount: 0, songCount: 0 });
  second.reply({ artist: items(5, 4) });
  await more;
  const repeat = search.loadMore("artists");
  const third = next();
  params(third, { artistOffset: 8 });
  third.reply({ artist: items(1, 4).reverse() });
  await repeat;
  assert.deepEqual(search.state().pages.artists.items, items(1, 8));
  assert.equal(search.state().pages.artists.status, "done");
  await search.loadMore("artists");
});

test("retries a failed page at the same offset and merges independent requests", async (context) => {
  const search = start(context);
  next().reply({ album: items(1, 2), song: items(3, 2) });
  await flush();
  const albums = search.loadMore("albums");
  const albumRequest = next();
  params(albumRequest, { albumOffset: 2, albumCount: 25, songCount: 0, artistCount: 0 });
  const songs = search.loadMore("songs");
  next().reply({ song: items(5, 2) });
  await songs;
  albumRequest.reply({}, 500);
  await albums;
  assert.equal(search.state().pages.albums.status, "error");
  assert.deepEqual(search.state().pages.albums.items, items(1, 2));

  const retry = search.loadMore("albums");
  const retryRequest = next();
  params(retryRequest, { albumOffset: 2 });
  retryRequest.reply({ album: items(3, 1) });
  await retry;
  assert.deepEqual(search.state().pages.albums.items, items(1, 3));
  assert.deepEqual(search.state().pages.songs.items, items(3, 4));
});

test("ignores old initial and pagination responses when the query or client changes", async (context) => {
  const search = start(context);
  const oldInitial = next();
  search.setScope({ ...search.scope(), term: "new" });
  next().reply({ song: items(20, 1) });
  await flush();
  oldInitial.reply({ song: items(1, 10) });
  await flush();
  assert.deepEqual(search.state().pages.songs.items, items(20, 1));

  const pending = search.loadMore("songs");
  const oldPage = next();
  search.setScope({ ...search.scope(), client: client("second.test") });
  const newInitial = next();
  assert.equal(newInitial.url.hostname, "second.test");
  assert.equal(search.state().status, "loading");
  newInitial.reply();
  await flush();
  oldPage.reply({ song: items(21, 1) });
  await pending;
  assert.deepEqual(search.state().pages.songs.items, []);
  assert.equal(search.state().pages.songs.status, "done");
});

test("retries an initial failure and clears pending results when the query is emptied", async (context) => {
  const search = start(context);
  next().reply({}, 500);
  await flush();
  assert.equal(search.state().status, "error");
  const retry = search.retry();
  const pending = next();
  assert.equal(search.state().status, "loading");
  search.setScope(undefined);
  pending.reply({ song: items(1, 1) });
  await retry;
  assert.equal(search.state(), undefined);
});
