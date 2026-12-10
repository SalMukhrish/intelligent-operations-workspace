import assert from "node:assert/strict";
import test from "node:test";
import {
  daysBetweenLocalDayKeys,
  getDayKey,
  getTomorrowDateKey,
} from "../src/lib/day-cycle.mjs";

test("getDayKey uses local YYYY-MM-DD", () => {
  const key = getDayKey(new Date(2026, 11, 10, 15, 30));
  assert.equal(key, "2026-12-10");
});

test("getTomorrowDateKey advances one calendar day", () => {
  assert.equal(getTomorrowDateKey(new Date(2026, 11, 10)), "2026-12-11");
});

test("daysBetweenLocalDayKeys counts whole days", () => {
  assert.equal(daysBetweenLocalDayKeys("2026-12-08", "2026-12-10"), 2);
  assert.equal(daysBetweenLocalDayKeys("bad", "2026-12-10"), 0);
});
