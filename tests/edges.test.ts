import { test, expect } from "vitest";
import { check } from "../src/engine/schema";
import { Sim, position, empty } from "../src/engine/sim";
import { levels } from "../src/game/content";
import wall from "../content/worlds/01-dark-forest/levels/08.json";
import gate from "../content/worlds/01-dark-forest/levels/04.json";
test("campaign loads the authored forest, never fixtures", () => {
  expect(levels[0].title).toBe("First Light");
  expect(
    levels.filter((l) => l.id.startsWith("01-")).length,
  ).toBeGreaterThanOrEqual(15);
  expect(levels.some((l) => l.id.startsWith("fx-"))).toBe(false);
});
test.each([-1, 1])(
  "stays on the floor when turning at screen edge %i",
  (dir) => {
    const s = new Sim(check(wall)),
      p = s.people[0];
    p.x = dir < 0 ? 0 : 1920;
    p.dir = dir;
    for (let i = 0; i < 60; i++) {
      s.step();
      expect(p.y).toBe(780);
      expect(p.air).toBe(false);
    }
    expect(p.dir).toBe(-dir);
  },
);
test("a spring beneath the wall cannot rescue a walker", () => {
  const l = check(wall),
    part = { part: "spring", x: 855, y: 1080 };
  expect(position(l, [], part)).toBe(false);
  const sim = new Sim(l, { ...empty(), parts: [part] });
  for (let i = 0; i < 5000; i++) sim.step();
  expect(sim.home).toBe(0);
  expect(sim.people.every((p) => p.y === 780 && p.x < 1000)).toBe(true);
});
test.each([-1, 1])(
  "wind cannot carry a walker through a shut gate %i",
  (dir) => {
    const l = check(gate),
      door = l.fixed.find((o) => o.type === "gate")!;
    const s = new Sim(l, {
      ...empty(),
      parts: [
        {
          part: "fan",
          x: door.x - dir * 150,
          y: door.y,
          facing: dir > 0 ? "right" : "left",
        },
      ],
    });
    const p = s.people[0];
    p.x = door.x - dir * 100;
    p.dir = dir;
    for (let i = 0; i < 120; i++) {
      s.step();
      expect((door.x - p.x) * dir).toBeGreaterThanOrEqual(25);
    }
    expect(p.waiting).toBe(true);
    s.active.add(door.id);
    for (let i = 0; i < 30; i++) s.step();
    expect((p.x - door.x) * dir).toBeGreaterThan(0);
  },
);
