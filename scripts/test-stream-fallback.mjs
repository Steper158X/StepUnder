import assert from "node:assert/strict";
import fs from "node:fs/promises";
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

function setupImports({ native, local, offline, streamSettings }) {
  let audio, nativeQueue, receiveNative;
  const urls = [];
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
      onMount: (fn) => { if (native) fn(); }, onCleanup: () => {}, on: () => {} },
    "solid-js/store": { createStore: (state) => [state, (key, value) => {
      if (typeof key === "object") Object.assign(state, key);
      else state[key] = typeof value === "function" ? value(state[key]) : value;
    }] },
    "~/lib/platform": { isTauri: !!local || native },
    "~/state/servers": { useServers: () => ({ activeId: () => "a", client: () => client }) },
    "~/state/settings": { maxBitRate: () => streamSettings.maxBitRate, streamFormat: () => streamSettings.format,
      preferLocal: () => true, audioPlayer: () => "web", scrobble: () => true, discordPresence: () => false },
    "~/state/downloads": { localPath: () => local, forgetDownloads: () => assert.fail("a media error must not remove a download") },
    "@tauri-apps/api/core": { convertFileSrc: (path) => `asset:///${path}` },
    "~/lib/android-player": {
      hasNativePlayer: () => native, nativeLoad: (queue) => { nativeQueue = queue; },
      onNativePlayerEvent: (fn) => { receiveNative = fn; }, nativeSnapshot: () => receiveNative({ type: "recovery" }),
    },
    "~/lib/android-media": { onAndroidMediaAction: () => {} },
    "~/lib/mpv": { onMpvState: async () => {}, onMpvEnd: async () => {} },
    "~/lib/storage": { readSetting: async (_, fallback) => fallback },
    "~/i18n": { t: (message) => message },
  };
  return { imports, urls, get audio() { return audio; }, get reports() { return reports; }, get nativeQueue() { return nativeQueue; } };
}

async function player({ native = false, local = null, offline = false, streamSettings = preferred } = {}) {
  const setup = setupImports({ native, local, offline, streamSettings });
  const { PlayerProvider } = await load("../src/player/store.tsx", setup.imports);
  const startTimer = globalThis.setInterval;
  const addEvent = globalThis.addEventListener;
  globalThis.setInterval = () => 0;
  globalThis.addEventListener = () => {};
  globalThis.window = globalThis;
  try { setup.controls = PlayerProvider({}); }
  finally {
    globalThis.setInterval = startTimer;
    globalThis.addEventListener = addEvent;
  }
  return setup;
}

const song = { id: "1", title: "Test", duration: 180 };
const remoteUrl = "https://music.test/rest/stream?id=1";
const compatibleUrl = `${remoteUrl}&format=flac`;
const normalUrl = `${remoteUrl}&maxBitRate=192&format=mp3`;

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
