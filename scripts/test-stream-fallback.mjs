import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";
import md5 from "js-md5";

async function load(path, imports = {}) {
  const source = await fs.readFile(new URL(path, import.meta.url), "utf8");
  const js = ts.transpile(source, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
    jsx: ts.JsxEmit.React }).replace(/if \(import\.meta\.hot\) \{[^}]*\}/, "");
  const exports = {};
  new Function("exports", "require", "React", js)(exports, (name) => imports[name] ?? {}, {
    createElement: (_, { value }) => value,
  });
  return exports;
}

globalThis.MediaError = { MEDIA_ERR_ABORTED: 1, MEDIA_ERR_NETWORK: 2, MEDIA_ERR_DECODE: 3, MEDIA_ERR_SRC_NOT_SUPPORTED: 4 };

const policy = await load("../src/player/stream-policy.ts");
const { planStream } = policy;
const { SubsonicClient } = await load("../src/lib/subsonic.ts", { "js-md5": { md5 } });
const actualClient = new SubsonicClient({ url: "https://music.test", username: "listener", password: "secret" });
const actualStream = new URL(actualClient.streamUrl("1", planStream({ suffix: "dsf" }, "web", {}, null).primary));
assert.equal(actualStream.searchParams.get("format"), "flac");
assert.equal(actualStream.searchParams.has("maxBitRate"), false);
assert.equal(actualStream.searchParams.get("u"), "listener");
assert.equal(actualStream.searchParams.get("t"), md5(`secret${actualStream.searchParams.get("s")}`));
const preferred = { format: "mp3", maxBitRate: 192 };
const flac = { format: "flac" };
for (const engine of ["web", "android"]) {
  for (const source of [{ suffix: " .DSF " }, { suffix: "DFF" }, { suffix: "dsd" },
    { contentType: "Audio/X-DSDIFF; charset=binary" }]) {
    const plan = planStream(source, engine, preferred, "track.dsf");
    assert.equal(plan.useLocal, false);
    assert.deepEqual(plan.primary, flac);
    assert.equal(plan.compatibility, undefined);
  }
  assert.deepEqual(planStream({}, engine, preferred, "C:\\Music\\only-local.DFF").primary, flac);
  assert.equal(planStream({ suffix: "dsf" }, engine, preferred, "download.flac").useLocal, true);
  assert.deepEqual(planStream({ suffix: "flac" }, engine, preferred, null).primary, preferred);
  assert.deepEqual(planStream({}, engine, { ...flac, maxBitRate: 192 }, null).compatibility, flac);
  assert.equal(planStream({}, engine, flac, null).compatibility, undefined);
}
assert.deepEqual(planStream({ suffix: "DSF" }, "mpv", preferred, "track.dsf"), { useLocal: true, primary: preferred });
assert.deepEqual(planStream({ suffix: "DSF" }, "mpv", preferred, null), { useLocal: false, primary: preferred });

function setupImports({ native, mpv, local, offline, streamSettings, visualizer }) {
  let audio, nativeQueue, receiveNative, receiveMpvState, receiveMpvEnd;
  let loadMpv = () => Promise.resolve();
  const urls = [];
  const mpvLoads = [];
  const mpvSeeks = [];
  let reports = 0;
  class FakeAudio extends EventTarget {
    constructor() { super(); audio = this; }
    set src(url) {
      this.url = url;
      this.error = null;
      this.readyState = 0;
      this.currentTime = 0;
      urls.push(url);
    }
    playCalls = 0;
    play() { this.playCalls++; return this.playResult ?? Promise.resolve(); }
    pause() { this.dispatchEvent(new Event("pause")); }
    removeAttribute() {}
    fail(code) { this.error = { code }; this.dispatchEvent(new Event("error")); }
    metadata() { this.readyState = 1; this.duration = 180; this.dispatchEvent(new Event("loadedmetadata")); }
  }
  globalThis.Audio = FakeAudio;
  const client = offline ? null : {
    streamUrl(id, options) {
      const url = new URL("https://music.test/rest/stream");
      url.searchParams.set("id", id);
      for (const [key, value] of Object.entries(options)) if (value) url.searchParams.set(key, value);
      return url.href;
    },
    scrobble() { reports++; return Promise.resolve(); },
  };
  const imports = {
    "./stream-policy": policy,
    "solid-js": { createContext: () => ({}), createEffect: () => {}, createMemo: (fn) => fn,
      createSignal: (value) => [() => value, (next) => { value = next; }],
      onMount: (fn) => { if (native || mpv) fn(); }, onCleanup: () => {}, on: () => {}, untrack: (fn) => fn() },
    "solid-js/store": { createStore: (state) => [state, (key, value) => {
      if (typeof key === "object") Object.assign(state, key);
      else state[key] = typeof value === "function" ? value(state[key]) : value;
    }] },
    "~/lib/platform": { isTauri: !!local || native || mpv },
    "~/state/servers": { useServers: () => ({ activeId: () => "a", client: () => client }) },
    "~/state/settings": { maxBitRate: () => streamSettings.maxBitRate, streamFormat: () => streamSettings.format,
      preferLocal: () => true, audioPlayer: () => mpv ? "mpv" : "web", mpvAudioDevice: () => undefined,
      scrobble: () => true, discordPresence: () => false, visualizer: () => visualizer },
    "~/state/downloads": {
      localPath: (_, id) => typeof local === "function" ? local(id) : local,
      downloadKey: (server, id) => `${server}:${id}`,
      forgetDownloads: () => assert.fail("a media error must not remove a download"),
    },
    "~/components/toaster": { toast: () => {} },
    "~/lib/audio-output": { claimAudioSessions: () => {} },
    "@tauri-apps/api/core": { convertFileSrc: (path) => `asset:///${path}` },
    "~/lib/android-player": {
      hasNativePlayer: () => native, nativeLoad: (queue) => { nativeQueue = queue; },
      onNativePlayerEvent: (fn) => { receiveNative = fn; }, nativeSnapshot: () => receiveNative({ type: "recovery" }),
      nativePause: () => {},
    },
    "~/lib/android-media": { onAndroidMediaAction: () => {} },
    "~/lib/mpv": {
      onMpvState: async (fn) => { receiveMpvState = fn; },
      onMpvEnd: async (fn) => { receiveMpvEnd = fn; },
      mpvLoad: (url, options) => { mpvLoads.push({ url, ...options }); return loadMpv(); },
      mpvPause: async () => {},
      mpvSeek: async (position) => { mpvSeeks.push(position); },
    },
    "~/lib/storage": { readSetting: async (_, fallback) => fallback },
    "~/i18n": { t: (message) => message },
  };
  return {
    imports, urls, mpvLoads, mpvSeeks,
    mpvState: (patch) => receiveMpvState({ playing: true, loading: false, position: 0, duration: 180, ...patch }),
    mpvEnd: (error) => receiveMpvEnd({ eof: !error, error }),
    set loadMpv(fn) { loadMpv = fn; },
    get audio() { return audio; }, get reports() { return reports; }, get nativeQueue() { return nativeQueue; },
  };
}

async function player({ native = false, mpv = false, local = null, offline = false, streamSettings = preferred, visualizer = false } = {}) {
  const setup = setupImports({ native, mpv, local, offline, streamSettings, visualizer });
  setup.document = Object.assign(new EventTarget(), { hidden: false });
  const { PlayerProvider } = await load("../src/player/store.tsx", setup.imports);
  const startTimer = globalThis.setInterval;
  const addEvent = globalThis.addEventListener;
  const previousDocument = globalThis.document;
  globalThis.document = setup.document;
  globalThis.setInterval = () => 0;
  globalThis.addEventListener = () => {};
  globalThis.window = globalThis;
  try { setup.controls = PlayerProvider({}); }
  finally {
    globalThis.setInterval = startTimer;
    globalThis.addEventListener = addEvent;
    globalThis.document = previousDocument;
  }
  return setup;
}

const song = { id: "1", title: "Test", duration: 180 };
const remoteUrl = "https://music.test/rest/stream?id=1";
const compatibleUrl = `${remoteUrl}&format=flac`;
const normalUrl = `${remoteUrl}&maxBitRate=192&format=mp3`;

await test("Visualizer asks for CORS and falls back to plain playback when the server refuses it", async () => {
  const plain = await player();
  plain.controls.playNow([song]);
  assert.equal(plain.audio.crossOrigin, null, "no CORS mode while the visualizer is off");

  const p = await player({ visualizer: true });
  p.controls.playNow([song, { ...song, id: "2" }]);
  assert.equal(p.audio.crossOrigin, "anonymous");
  p.audio.fail(MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED);
  assert.deepEqual(p.urls, [normalUrl, normalUrl], "the same stream is retried, not the transcode fallback");
  assert.equal(p.audio.crossOrigin, null);
  assert.equal(p.controls.state.error, null);
  p.controls.next();
  assert.equal(p.audio.crossOrigin, null, "the refusing server is remembered");
});

await test("Sleep timer replaces or cancels the deadline and pauses at expiry without rewinding", async ({ mock }) => {
  const p = await player();
  const secondSong = { ...song, id: "2" };
  p.controls.playNow([song, secondSong]);
  p.audio.metadata();
  p.audio.dispatchEvent(new Event("playing"));
  mock.timers.enable({ apis: ["Date", "setTimeout"], now: 0 });

  p.controls.startSleepTimerAt(Date.now() + 15 * 60_000);
  mock.timers.tick(10 * 60_000);
  p.controls.startSleepTimerAt(40 * 60_000);
  p.controls.next();
  assert.equal(p.controls.sleepDeadline(), 40 * 60_000, "changing tracks keeps the replacement deadline");
  p.audio.metadata();
  p.audio.dispatchEvent(new Event("playing"));
  p.controls.seek(42);
  mock.timers.tick(5 * 60_000);
  assert.equal(p.controls.state.playing, true, "the replaced deadline does not pause");
  p.controls.cancelSleepTimer();
  mock.timers.tick(25 * 60_000);
  assert.equal(p.controls.state.playing, true, "the canceled deadline does not pause");
  assert.equal(p.controls.sleepDeadline(), null);

  p.controls.startSleepTimerAt(Date.now() + 15 * 60_000);
  const queue = p.controls.state.queue;
  mock.timers.tick(15 * 60_000);
  assert.equal(p.controls.state.playing, false);
  assert.equal(p.controls.sleepDeadline(), null);
  assert.equal(p.controls.current(), secondSong);
  assert.equal(p.controls.state.queue, queue);
  assert.equal(p.audio.currentTime, 42);
});

await test("Sleep timer pauses a native player when visibility returns after a missed deadline", async ({ mock }) => {
  const p = await player({ native: true });
  const pause = mock.method(p.imports["~/lib/android-player"], "nativePause", () => {});
  mock.timers.enable({ apis: ["Date", "setTimeout"], now: 0 });
  p.controls.startSleepTimerAt(Date.now() + 15 * 60_000);
  mock.timers.setTime(16 * 60_000);
  const previousDocument = globalThis.document;
  globalThis.document = p.document;
  try {
    p.document.dispatchEvent(new Event("visibilitychange"));
    p.document.dispatchEvent(new Event("visibilitychange"));
    mock.timers.tick(15 * 60_000);
  } finally {
    globalThis.document = previousDocument;
  }
  assert.equal(pause.mock.callCount(), 1);
  assert.equal(p.controls.sleepDeadline(), null);
});

const web = await player();
web.controls.playSong(song);
web.audio.metadata();
web.controls.seek(42);
web.audio.fail(3);
assert.deepEqual(web.urls, [normalUrl, compatibleUrl]);
web.audio.metadata();
assert.equal(web.audio.currentTime, 42);
assert.equal(web.audio.playCalls, 2);
assert.equal(web.reports, 1, "switching sources is not a new play");
web.audio.fail(4);
assert.deepEqual(web.urls, [normalUrl, compatibleUrl]);
assert.equal(web.controls.state.error, "player.streamError");

const paused = await player();
paused.controls.playSong(song);
paused.controls.pause();
paused.controls.seek(23);
paused.audio.fail(4);
paused.audio.metadata();
assert.equal(paused.audio.currentTime, 23);
assert.equal(paused.audio.playCalls, 1, "a paused track stays paused after switching");
assert.deepEqual(paused.urls, [normalUrl, compatibleUrl]);

const network = await player();
network.controls.playSong(song);
network.audio.fail(2);
assert.deepEqual(network.urls, [normalUrl]);
assert.equal(network.controls.state.error, "player.streamError");

const rejected = await player();
rejected.audio.playResult = Promise.reject(new DOMException("gesture required", "NotAllowedError"));
rejected.controls.playSong(song);
await Promise.resolve();
assert.deepEqual(rejected.urls, [normalUrl]);
assert.equal(rejected.controls.state.error, "player.streamError");

const unsupported = await player({ streamSettings: { ...flac, maxBitRate: 192 } });
unsupported.audio.playResult = Promise.reject(new DOMException("unsupported", "NotSupportedError"));
unsupported.controls.playSong(song);
unsupported.audio.playResult = undefined;
await Promise.resolve();
assert.equal(unsupported.urls.length, 2);
assert.equal(new URL(unsupported.urls[0]).searchParams.get("format"), "flac");
assert.equal(new URL(unsupported.urls[0]).searchParams.get("maxBitRate"), "192");
assert.equal(unsupported.urls[1], compatibleUrl);
assert.equal(unsupported.audio.playCalls, 2);

const changed = await player();
let rejectOldPlay;
changed.audio.playResult = new Promise((_, reject) => { rejectOldPlay = reject; });
changed.controls.playSong(song);
changed.audio.playResult = undefined;
changed.controls.playSong({ ...song, id: "2" });
rejectOldPlay(new DOMException("unsupported", "NotSupportedError"));
await Promise.resolve();
assert.equal(changed.urls.length, 2, "a stale play rejection cannot switch the new track");
assert.equal(changed.controls.state.error, null);

const dsd = await player({ local: "download.DSF" });
dsd.controls.playSong(song);
assert.deepEqual(dsd.urls, [compatibleUrl]);
dsd.audio.fail(4);
assert.deepEqual(dsd.urls, [compatibleUrl]);

const offline = await player({ local: "download.DSF", offline: true });
offline.controls.playSong(song);
offline.audio.fail(4);
assert.deepEqual(offline.urls, ["asset:///download.DSF"]);
assert.equal(offline.controls.state.error, "player.streamError");

const download = await player({ local: "track.wav" });
download.controls.playSong(song);
download.audio.fail(2);
assert.deepEqual(download.urls, ["asset:///track.wav", normalUrl]);
download.audio.fail(4);
assert.deepEqual(download.urls, ["asset:///track.wav", normalUrl, compatibleUrl]);

const unsupportedDownload = await player({ local: "track.wav" });
unsupportedDownload.controls.playSong(song);
unsupportedDownload.audio.fail(4);
assert.deepEqual(unsupportedDownload.urls, ["asset:///track.wav", compatibleUrl]);

const native = await player({ native: true, local: "/music/track.wav" });
native.controls.playSong(song);
const [item] = native.nativeQueue.items;
assert.equal(item.url, "/music/track.wav");
assert.equal(item.fallbackUrl, normalUrl);
assert.equal(item.compatibilityUrl, compatibleUrl);
const nativeDsd = await player({ native: true, local: "/music/track.dff" });
nativeDsd.controls.playSong({ ...song, suffix: "dff" });
assert.equal(nativeDsd.nativeQueue.items[0].url, compatibleUrl);
assert.equal(nativeDsd.nativeQueue.items[0].fallbackUrl, undefined);
assert.equal(nativeDsd.nativeQueue.items[0].compatibilityUrl, undefined);
console.log("Stream plans, web source retries, and native queue URLs passed");

const queue = ["stream-a", "1", "stream-b", "2", "stream-c"].map((id) => ({ ...song, id }));
const localPath = (id) => /^[12]$/.test(id) ? `/${id}.wav` : null;
const loadSummary = ({ mpvLoads }) => mpvLoads.map(({ url, position, autoplay }) => [url, position, autoplay]);

await test("MPV retries a local error once at the paused position without reporting the track again", async () => {
  const p = await player({ mpv: true, local: localPath });
  p.controls.playSong(song);
  p.mpvState({ position: 95 });
  p.controls.pause();
  p.mpvState({ playing: false, position: 95 });
  p.mpvEnd("local decode error");
  assert.deepEqual(loadSummary(p), [["/1.wav", 0, true], [normalUrl, 95, false]]);
  assert.equal(p.controls.state.index, 0);
  assert.equal(p.controls.state.error, null);
  p.mpvState({ playing: false, position: 96 });
  assert.equal(p.reports, 2, "one now-playing report and one completed scrobble across both sources");
  p.mpvEnd("stream decode error");
  assert.equal(p.mpvLoads.length, 2);
  assert.equal(p.controls.state.error, "player.mpvError");
  assert.equal(p.controls.state.loading, false);
});

await test("MPV offline error stops loading and keeps the selected download and queue", async () => {
  const p = await player({ mpv: true, offline: true, local: localPath });
  p.controls.playNow(queue, 1);
  p.mpvEnd("local file error");
  assert.deepEqual(loadSummary(p), [["/1.wav", 0, true]]);
  assert.deepEqual(p.controls.state.queue, queue);
  assert.equal(p.controls.state.index, 1);
  assert.equal(p.controls.state.error, "player.mpvError");
  assert.equal(p.controls.state.playing, false);
  assert.equal(p.controls.state.loading, false);
  p.controls.play();
  assert.equal(p.mpvLoads.at(-1).url, "/1.wav", "the download stays selectable");
});

await test("MPV command rejection retries local playback and ignores an older rejection", async () => {
  const p = await player({ mpv: true, local: localPath });
  let rejectFirst;
  p.loadMpv = () => new Promise((_, reject) => { rejectFirst = reject; });
  p.controls.playNow(queue, 1);
  p.controls.pause();
  p.controls.seek(12);
  p.loadMpv = () => Promise.resolve();
  rejectFirst(new Error("command rejected"));
  await new Promise(setImmediate);
  assert.deepEqual(loadSummary(p), [["/1.wav", 0, true], [normalUrl, 12, false]]);

  let rejectOld;
  p.loadMpv = () => new Promise((_, reject) => { rejectOld = reject; });
  p.controls.playNow(queue, 1);
  p.loadMpv = () => Promise.resolve();
  p.controls.playNow(queue, 3);
  rejectOld(new Error("stale rejection"));
  await new Promise(setImmediate);
  assert.equal(p.mpvLoads.length, 4);
  assert.equal(p.mpvLoads.at(-1).url, "/2.wav");
  assert.equal(p.controls.state.error, null);
});

await test("MPV ignores a command rejection after an event has already retried that load", async () => {
  const p = await player({ mpv: true, local: localPath });
  let rejectLocal;
  p.loadMpv = () => new Promise((_, reject) => { rejectLocal = reject; });
  p.controls.playSong(song);
  p.loadMpv = () => Promise.resolve();
  p.mpvEnd("local error");
  rejectLocal(new Error("old command rejected"));
  await new Promise(setImmediate);
  assert.deepEqual(loadSummary(p), [["/1.wav", 0, true], [normalUrl, 0, true]]);
  assert.equal(p.controls.state.error, null);
});

await test("MPV track skips keep playing while the current track is opening or buffering", async () => {
  const p = await player({ mpv: true, offline: true, local: localPath });
  p.controls.playNow(queue, 1);
  p.mpvState({ playing: false, loading: false });
  p.controls.next();
  assert.deepEqual(loadSummary(p).at(-1), ["/2.wav", 0, true]);

  p.mpvState({ playing: false, loading: true });
  p.controls.previous();
  assert.deepEqual(loadSummary(p).at(-1), ["/1.wav", 0, true]);

  p.mpvState();
  p.controls.pause();
  p.controls.next();
  assert.deepEqual(loadSummary(p).at(-1), ["/2.wav", 0, false]);
});

await test("MPV can be paused while the current track is opening or buffering", async () => {
  for (const loading of [false, true]) {
    const p = await player({ mpv: true, offline: true, local: localPath });
    const pauses = [];
    p.imports["~/lib/mpv"].mpvPause = async (paused) => { pauses.push(paused); };
    p.controls.playNow(queue, 1);
    p.mpvState({ playing: false, loading });
    assert.equal(p.controls.state.playing, true);
    p.controls.toggle();
    assert.equal(p.controls.state.playing, false);
    p.controls.toggle();
    assert.equal(p.controls.state.playing, true);
    assert.deepEqual(pauses, [true, false]);
  }
});

await test("MPV keeps playing or stays paused when the current track is removed while buffering", async () => {
  for (const paused of [false, true]) {
    const p = await player({ mpv: true, offline: true, local: (id) => `/${id}.wav` });
    p.controls.playNow(queue, 1);
    if (paused) p.controls.pause();
    p.mpvState({ playing: false, loading: true });
    p.controls.removeAt(1);
    assert.deepEqual(loadSummary(p).at(-1), ["/stream-b.wav", 0, !paused]);
  }
});

await test("desktop offline manual queue navigation skips gaps, wraps, and restarts", async () => {
  const p = await player({ mpv: true, offline: true, local: localPath });
  p.controls.playNow(queue, 1);
  p.mpvState({ position: 10 });
  p.controls.previous();
  assert.deepEqual(p.mpvSeeks, [0]);
  assert.equal(p.controls.state.index, 1);
  p.controls.previous();
  assert.equal(p.controls.state.index, 3);
  p.controls.previous();
  assert.equal(p.controls.state.index, 1);
  p.controls.next();
  assert.equal(p.controls.state.index, 3);
  p.controls.next();
  assert.equal(p.controls.state.index, 1);
  assert.deepEqual(p.controls.state.queue, queue);
});

await test("desktop web audio uses local-only navigation offline and keeps stream candidates online", async () => {
  const offline = await player({ offline: true, local: localPath });
  offline.controls.playNow(queue, 1);
  offline.audio.dispatchEvent(new Event("ended"));
  assert.equal(offline.controls.state.index, 3);
  assert.deepEqual(offline.urls, ["asset:////1.wav", "asset:////2.wav"]);
  offline.controls.previous();
  assert.equal(offline.controls.state.index, 1);

  const online = await player({ local: localPath });
  online.controls.playNow(queue, 1);
  online.controls.next();
  assert.equal(online.controls.state.index, 2);
  assert.equal(new URL(online.urls.at(-1)).searchParams.get("id"), "stream-b");
});

await test("desktop offline EOF skips gaps, stops without repeat, and honors repeat all and one", async () => {
  const p = await player({ mpv: true, offline: true, local: localPath });
  p.controls.playNow(queue, 1);
  p.mpvState();
  p.mpvEnd();
  assert.equal(p.controls.state.index, 3);
  p.mpvState();
  p.mpvEnd();
  assert.equal(p.controls.state.index, 3);
  assert.equal(p.controls.state.error, null);
  assert.equal(p.controls.state.playing, false);
  assert.equal(p.controls.state.loading, false);
  assert.equal(p.mpvLoads.length, 2);

  p.controls.cycleRepeat();
  p.controls.playSong(queue[3], queue);
  p.mpvEnd();
  assert.equal(p.controls.state.index, 1);
  p.controls.cycleRepeat();
  p.mpvEnd();
  assert.equal(p.controls.state.index, 1);
  assert.deepEqual(loadSummary(p), [["/1.wav", 0, true], ["/2.wav", 0, true], ["/2.wav", 0, true], ["/1.wav", 0, true], ["/1.wav", 0, true]]);
});

await test("desktop offline navigation without indexed candidates preserves selection and stops at EOF", async () => {
  let indexed = true;
  const p = await player({ mpv: true, offline: true, local: (id) => indexed ? localPath(id) : null });
  p.controls.playNow(queue, 1);
  p.mpvState({ loading: true });
  indexed = false;
  p.controls.next();
  p.controls.previous();
  assert.equal(p.controls.state.index, 1);
  assert.equal(p.controls.state.error, null);
  assert.equal(p.controls.state.playing, true);
  p.controls.cycleRepeat();
  p.mpvEnd();
  assert.equal(p.controls.state.index, 1);
  assert.equal(p.controls.state.error, null);
  assert.equal(p.controls.state.playing, false);
  assert.equal(p.controls.state.loading, false);
  assert.equal(p.mpvLoads.length, 1);
});
