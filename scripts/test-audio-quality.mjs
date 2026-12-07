import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const source = await fs.readFile(new URL("../src/lib/audio-quality.ts", import.meta.url), "utf8");
const exports = {};
new Function("exports", "require", ts.transpile(source, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }))(exports, () => ({}));
const { audioQuality } = exports;

const flac = { suffix: "flac", bitDepth: 24, samplingRate: 96000, bitRate: 2900 };
const stream = (query = "") => `http://music.test/rest/stream.view?id=1&u=a${query}`;

test("Original stream, local file and download are the stored file", () => {
  for (const url of [stream(), "asset://localhost/C%3A/music/1.flac", "/storage/1.flac", null]) {
    assert.deepEqual(audioQuality(flac, url), { original: true, label: "FLAC · 24-bit · 96 kHz" });
  }
});

test("Conversions name the format, bit rate and the encoder's sample rate", () => {
  assert.deepEqual(audioQuality(flac, stream("&maxBitRate=320&format=mp3")), { original: false, label: "MP3 · 320 kbps · 48 kHz" });
  assert.deepEqual(audioQuality(flac, stream("&format=opus")), { original: false, label: "OPUS · 48 kHz" });
  assert.deepEqual(audioQuality({ ...flac, samplingRate: 44100 }, stream("&maxBitRate=256&format=aac")), { original: false, label: "AAC · 256 kbps · 44.1 kHz" });
  assert.deepEqual(audioQuality(flac, stream("&maxBitRate=192")), { original: false, label: "MP3 · 192 kbps · 48 kHz" });
});

test("The server sends the file untouched when it already fits", () => {
  const mp3 = { suffix: "mp3", samplingRate: 44100, bitRate: 192 };
  assert.equal(audioQuality(mp3, stream("&maxBitRate=320")).original, true);
  assert.equal(audioQuality(mp3, stream("&format=mp3")).original, true);
  assert.equal(audioQuality(mp3, stream("&maxBitRate=128")).original, false);
});

test("DSD converted to FLAC leaves out the MHz rate", () => {
  const dsd = { suffix: "dsf", bitDepth: 1, samplingRate: 2822400 };
  assert.deepEqual(audioQuality(dsd, stream("&format=flac")), { original: false, label: "FLAC" });
});

test("No metadata at all shows no badge", () => {
  assert.equal(audioQuality({}, stream()), null);
});
