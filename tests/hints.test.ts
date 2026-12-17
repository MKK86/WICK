import { test, expect, vi } from "vitest";
import one from "../content/_fixtures/v1/01.json";
import two from "../content/_fixtures/v1/02.json";
import three from "../content/_fixtures/03.json";
import { Wallet, nudge, preview, settings } from "../src/game/hints";
import { check } from "../src/engine/schema";
const levels = [one, two, three].map(check);
test("one optional line overrides the solution-derived clue", () => {
  const level = levels[0];
  expect(nudge(level)).toContain("plank");
  expect(nudge(check({ ...level, hints: "Listen for Pip." }))).toBe(
    "Listen for Pip.",
  );
  for (const hints of ["  ", "a\nb", "x".repeat(141)])
    expect(() => check({ ...level, hints })).toThrow();
  expect(settings(levels[1].solutions[0].parts[0])).toContain("angle 20");
});
test("ghost replays the author's build taps and timed inputs without changing the level", () => {
  for (const level of levels) {
    const original = structuredClone(level.solutions);
    const s = preview(level);
    while (s.tick < 18000 && s.status === "run") s.step();
    expect(s.status, level.id).toBe("win");
    expect(level.solutions).toEqual(original);
  }
});
test("glimmers persist, refuse overspending and reward creatures, stars and Pip", () => {
  const storage = new Map();
  vi.stubGlobal("localStorage", {
    setItem: (k: string, v: string) => storage.set(k, v),
    getItem: (k: string) => storage.get(k) ?? null,
  });
  try {
    const w = new Wallet();
    expect(w.spend("ghost")).toBe(true);
    expect(new Wallet().spend("nudge")).toBe(false);
    const s = preview(levels[0]);
    while (s.status === "run" && s.tick < 5000) s.step();
    expect(w.award(s, 3)).toBe(7);
    expect(w.spend("part")).toBe(true);
    expect(w.spend("nudge")).toBe(true);
    expect(new Wallet().balance).toBe(3);
  } finally {
    vi.unstubAllGlobals();
  }
});
