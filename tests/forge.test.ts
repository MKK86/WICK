import { expect, test } from "vitest";
import { Sim, position } from "../src/engine/sim";
import { anchors } from "../src/engine/connect";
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
