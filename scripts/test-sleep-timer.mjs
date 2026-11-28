import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

process.env.TZ = "America/New_York";

const source = await readFile(new URL("../src/player/sleep-timer.ts", import.meta.url), "utf8");
const js = ts.transpile(source, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS });
const { nextSleepTime } = new Function("exports", `${js}\nreturn exports;`)({});

const january = (day, hour, minute = 0, second = 0) => +new Date(2026, 0, day, hour, minute, second);
const next = (hour, minute, period, now) => nextSleepTime({ hour, minute, period }, now);

test("chooses the next local occurrence, not a time in the past or present", () => {
  assert.deepEqual(next("8", "5", "PM", january(10, 19)), {
    status: "ready", day: "today", deadline: january(10, 20, 5),
  });
  for (const now of [january(10, 20, 5), january(10, 20, 5, 30)]) {
    assert.deepEqual(next("8", "05", "PM", now), {
      status: "ready", day: "tomorrow", deadline: january(11, 20, 5),
    });
  }
});

test("maps 12 AM to midnight, 12 PM to noon, and rolls across the month", () => {
  assert.deepEqual(next("12", "00", "AM", january(31, 23)), {
    status: "ready", day: "tomorrow", deadline: +new Date(2026, 1, 1, 0),
  });
  assert.deepEqual(next("12", "00", "PM", january(31, 11)), {
    status: "ready", day: "today", deadline: january(31, 12),
  });
});

test("rejects missing, out-of-range or malformed hours and minutes", () => {
  for (const hour of ["", "0", "13", "1.5", "-1", "1e1", "12junk", " 1"]) {
    assert.deepEqual(next(hour, "00", "AM", january(10, 0)), { status: "invalid" });
  }
  for (const minute of ["", "60", "01.5", "-1", "1e1", "001", "30junk"]) {
    assert.deepEqual(next("7", minute, "AM", january(10, 0)), { status: "invalid" });
  }
});

test("uses the next real occurrence when a spring-forward gap skips the selected time", () => {
  const deadline = Date.parse("2026-03-09T02:30:00-04:00");
  assert.deepEqual(next("2", "30", "AM", Date.parse("2026-03-08T01:00:00-05:00")), {
    status: "ready", day: "tomorrow", deadline,
  });
  assert.deepEqual(next("2", "30", "AM", Date.parse("2026-03-07T03:00:00-05:00")), {
    status: "ready", day: "later", deadline,
  });
});

test("finds the second occurrence when fall-back repeats the selected local minute", () => {
  assert.deepEqual(next("1", "30", "AM", Date.parse("2026-11-01T01:45:00-04:00")), {
    status: "ready", day: "today", deadline: Date.parse("2026-11-01T01:30:00-05:00"),
  });
});
