import { test, expect } from "vitest";
import { Sim } from "../src/engine/sim";
import { levels } from "../src/game/content";
import { Motion, lag } from "../src/game/motion";
test("render interpolation, visual reactions and reset leave physics alone", () => {
  const m = new Motion(),
    s = new Sim(levels[0]),
    p = s.people[0];
  m.capture(s);
  p.x += 6;
  expect(m.point(p, 0.5).x).toBe(p.x - 3);
  Object.assign(p, {
    reaction: "bump",
    reactionTick: 120,
    turnX: p.x + 15,
    dir: -1,
  });
  const show = (n: number) => m.walker(p, 120 + n, 1, false, 0);
  expect(show(17).x).toBe(p.turnX);
  expect(show(18).dir).toBe(-1);
  expect(show(32).x).toBe(p.x);
  p.reaction = "land";
  expect(show(12).sy).toBeLessThan(1);
  p.air = true;
  p.launchTick = 120;
  expect(show(12).sy).toBeGreaterThan(1);
  const fresh = new Sim(levels[0]).people[0];
  expect(m.point(fresh, 0.5).x).toBe(levels[0].spawn.x);
  expect((1 - lag(8)) ** 2).toBeCloseTo(1 - lag(16));
});
test("footsteps coincide with alternating contact frames", () => {
  const s = new Sim(levels[0]),
    p = s.people[0];
  const steps: number[] = [];
  for (let i = 0; i < 360; i++) {
    s.events = [];
    s.step();
    if (s.events.includes("walk:0")) steps.push(Math.floor(p.stride) % 4);
  }
  expect(steps.slice(0, 4)).toEqual([2, 0, 2, 0]);
});
