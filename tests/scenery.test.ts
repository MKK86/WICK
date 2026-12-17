import { test, expect } from "vitest";
import { scenery } from "../src/game/forest";
import { check } from "../src/engine/schema";
import first from "../content/worlds/01-dark-forest/levels/01.json";
import { Sim, empty } from "../src/engine/sim";
test("scenery overrides individual world defaults and accepts no effects", () => {
  const level = check({ ...first, scenery: { effects: [], density: 0 } });
  expect(
    scenery(level, {
      scenery: {
        foreground: "ferns",
        grade: "#336699",
        density: 2,
        effects: ["rain"],
      },
    }),
  ).toEqual({ foreground: "ferns", grade: "#336699", density: 0, effects: [] });
  expect(scenery(check(first)).effects).toContain("mist");
  for (const invalid of [
    { density: -1 },
    { effects: ["thunder"] },
    { grade: "red" },
    { foreground: "tree" },
  ])
    expect(() => check({ ...first, scenery: invalid })).toThrow();
});
test("grade, rain and foreground do not change simulation state", () => {
  const run = (level: unknown) => {
    const s = new Sim(check(level), empty());
    for (let i = 0; i < 244; i++) s.step();
    return s.snapshot();
  };
  expect(run(first)).toEqual(
    run({
      ...first,
      scenery: {
        grade: "#112266",
        effects: ["rain"],
        density: 2,
        foreground: "roots",
      },
    }),
  );
});
