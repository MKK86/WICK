import { expect, test } from "vitest";
import { Sim, position } from "../src/engine/sim";
import { snap } from "../src/engine/drop";
import { anchors, threadPulley } from "../src/engine/connect";
import { select, tolerance } from "../tools/design";
import type { Level, Solution } from "../src/engine/types";
function run(level: Level, plan: Solution, seconds = 30) {
  const sim = new Sim(level, plan);
  while (sim.status === "run" && sim.tick < 120 * seconds) {
    sim.step();
    sim.events = [];
  }
  return sim;
}
for (const number of [1, 2, 3, 4, 5]) {
  const { level, solution } = select(
    `content/_forge/first-five/0${number}.json`,
  );
  test(
    level.title + " can be built, survives imprecision, and fails visibly",
    () => {
      expect(level.placement).toBe("free");
      expect(solution.parts.length).toBeGreaterThanOrEqual(3);
      for (const plan of level.solutions) {
        for (const [i, p] of plan.parts.entries()) {
          expect(position(level, plan.parts.slice(0, i), p)).toBe(true);
        }
        const s = run(level, plan);
        expect(s.home).toBe(3);
        expect(s.status).toBe("win");
        expect(tolerance(level, plan)).toBeGreaterThanOrEqual(70);
      }
      for (const plan of level.must_fail) {
        const result = run(level, plan);
        expect(result.status, plan.name).toBe("fail");
        expect(result.failure).toBeDefined();
        expect(result.tick).toBeGreaterThan(3 * 120);
      }
    },
    60000,
  );
  test(
    level.title + " needs each link of its primary solution",
    () => {
      for (const piece of solution.parts) {
        const parts = solution.parts
          .filter(
            (p) =>
              p !== piece &&
              (!piece.id || (p.from !== piece.id && p.to !== piece.id)),
          )
          .map((p) =>
            piece.id && p.via === piece.id ? { ...p, via: undefined } : p,
          );
        expect(
          run(level, { ...solution, parts, taps: [] }).status,
          piece.part,
        ).toBe("fail");
      }
    },
    15000,
  );
}
test("a fitted rope connects rings with optional pulley routing", () => {
  const { level, solution } = select("content/_forge/first-five/01.json");
  expect(
    anchors(level.fixed, solution.parts, "rope")
      .map((p) => p.id)
      .sort(),
  ).toEqual(["bridge", "pail", "wheel"]);
  expect(
    anchors(level.fixed, solution.parts, "drive_band")
      .map((p) => p.id)
      .sort(),
  ).toEqual(["deck", "wheelhouse"]);
});
test("the trio can wait for possession, then cross after a late ACTION", () => {
  const { level, solution } = select("01-20", "Lantern, then beast");
  expect(level.tray.map((p) => p.part)).not.toContain("fan");
  const waiting = run(level, { ...solution, taps: [] }, 30);
  expect(waiting.people.every((p) => p.waiting && !p.air && p.x < 886)).toBe(
    true,
  );
  expect(waiting.status).toBe("run");
  const delayed = run(
    level,
    {
      ...solution,
      taps: [
        { target: "root_beast", action: "possess", at_s: 30 },
        { target: "root_beast", action: "action", at_s: 31 },
      ],
    },
    55,
  );
  expect(delayed.status).toBe("win");
  expect(delayed.home).toBe(3);
});

test.each([false, true])(
  "repair the Seed Mill after the rope is tied (reversed %s)",
  (reverse) => {
    const { level, solution } = select("content/_forge/first-five/01.json");
    const attempt = structuredClone(
      level.must_fail.find((p) => p.name === "Unsupported pail")!,
    );
    const rope = attempt.parts.find((p) => p.part === "rope")!;
    if (reverse) [rope.from, rope.to] = [rope.to, rope.from];
    const swinging = run(level, attempt);
    expect(swinging.status).toBe("fail");
    if (!reverse) expect(swinging.toys?.loads.get("pail")).toBe(1);
    const wheel = {
      ...solution.parts.find((p) => p.part === "pulley")!,
      x: 1140,
      y: 240,
    };
    snap(level, wheel);
    attempt.parts.push(wheel);
    expect(threadPulley(level.fixed, attempt.parts, wheel)).toBe(true);
    expect(attempt.parts.at(-1)?.via).toBe(wheel.id);
    for (const [i, p] of attempt.parts.entries())
      expect(position(level, attempt.parts.slice(0, i), p)).toBe(true);
    const steady = run(level, attempt);
    expect(steady.toys?.loads.get("pail")).toBe(2);
    expect(steady.home).toBe(3);
    expect(steady.status).toBe("win");
  },
);

test("rerouting requires a free, aligned pulley and an unambiguous direct rope", () => {
  const { level, solution } = select("content/_forge/first-five/02.json");
  const parts = structuredClone(solution.parts);
  const rope = parts.find((p) => p.part === "rope")!;
  const fixed = level.fixed.find((o) => o.id === rope.via)!;
  delete rope.via;
  expect(threadPulley(level.fixed, parts, { ...fixed, x: fixed.x + 140 })).toBe(
    false,
  );
  expect(threadPulley(level.fixed, parts, { ...fixed, y: 840 })).toBe(false);
  expect(threadPulley(level.fixed, [...parts, { ...rope }], fixed)).toBe(false);
  expect(threadPulley(level.fixed, parts, fixed)).toBe(true);
  expect(threadPulley(level.fixed, [...parts, rope], fixed)).toBe(false);
  expect(run(level, { ...solution, parts }).status).toBe("win");
});
