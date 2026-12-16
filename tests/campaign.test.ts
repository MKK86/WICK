import { test, expect } from "vitest";
import { check } from "../src/engine/schema";
import { Sim, empty } from "../src/engine/sim";
import first from "../content/_fixtures/01.json";
import second from "../content/_fixtures/02.json";
import third from "../content/_fixtures/03.json";

test("BUILD weight opens gate, party waits through lift, solutions replay exactly", () => {
  const level = check(third),
    solution = level.solutions[0],
    sim = new Sim(level, solution);
  expect(sim.active.has("gate")).toBe(true);
  while (sim.tick < 940) sim.step();
  expect(sim.people.every((p) => p.waiting)).toBe(true);
  while (sim.tick < 1100) sim.step();
  expect(sim.progress).toBeGreaterThan(0);
  expect(sim.people.every((p) => p.waiting)).toBe(true);
  const restored = new Sim(level, solution);
  while (restored.tick < 1100) restored.step();
  expect(restored.snapshot()).toBe(sim.snapshot());
  for (let i = 0; i < 1800; i++) sim.step();
  expect(sim.status).toBe("win");
  expect(sim.pip?.home).toBe(true);
});
test("Bumble breaks a fragile span", () => {
  const l = structuredClone(check(first));
  l.creatures = [{ type: "bumble" }];
  let p = l.solutions[0];
  p.parts[0].fragile = true;
  const sim = new Sim(l, p);
  for (let i = 0; i < 1200; i++) sim.step();
  expect(sim.status).toBe("fail");
  expect(sim.broken.size).toBe(1);
});
test("machine-only and rescue variants", () => {
  const l = check(second);
  for (let p of l.solutions) {
    let sim = new Sim(l, p);
    for (let i = 0; i < 2100; i++) sim.step();
    expect(sim.status).toBe("win");
    expect(!!sim.pip?.home).toBe(
      p.parts.some((q) => q.part === "glow_mushroom"),
    );
  }
});
test("cuttable rope releases a hanging weight", () => {
  const l = check(first),
    p = empty();
  p.parts = [
    { part: "lantern_weight", x: 200, y: 400, id: "a" },
    { part: "pulley", x: 200, y: 200, id: "b" },
    {
      part: "rope",
      x: 200,
      y: 300,
      from: "a",
      to: "b",
      cuttable: true,
      id: "c",
    },
  ];
  const sim = new Sim(l, p);
  for (let i = 0; i < 100; i++) sim.step();
  expect(sim.coord(p.parts[0]).y).toBeLessThan(415);
  sim.input({ action: "cut", target: "c" });
  for (let i = 0; i < 75; i++) sim.step();
  expect(sim.coord(p.parts[0]).y).toBeGreaterThan(560);
});
test("a loose weight can fire a plate and open its linked gate", () => {
  const l = structuredClone(check(first));
  l.fixed.push(
    { id: "plate", type: "pressure_plate", x: 320, y: 780, target: "door" },
    { id: "door", type: "gate", x: 600, y: 780 },
  );
  const sim = new Sim(l, {
    ...empty(),
    parts: [{ part: "lantern_weight", x: 320, y: 660 }],
  });
  expect(sim.active.has("door")).toBe(false);
  for (let i = 0; i < 120; i++) sim.step();
  expect(sim.active.has("door")).toBe(true);
});
test("ACTION from the sleeping position walks to the log, lifts and wins without a moth or arrow input", () => {
  const l = check(third);
  const solution = {
    name: "Phone tap",
    parts: [{ part: "lantern_weight", x: 753, y: 344 }],
    taps: [
      { target: "root_beast", action: "possess", at_s: 7 },
      { target: "root_beast", action: "action", at_s: 7.1 },
    ],
  };
  const sim = new Sim(l, solution);
  for (let i = 0; i < 860; i++) sim.step();
  expect(sim.approaching).toBe(true);
  expect(sim.lift).toBe(0);
  for (let i = 0; i < 2000; i++) sim.step();
  expect(sim.progress).toBe(1);
  expect(sim.home).toBe(3);
  expect(sim.status).toBe("win");
  const replay = new Sim(l, solution);
  for (let i = 0; i < 2860; i++) replay.step();
  expect(sim.snapshot()).toBe(replay.snapshot());
});
test("Exit cancels a queued pickup", () => {
  const l = check(third);
  const sim = new Sim(l, {
    ...empty(),
    parts: [{ part: "lantern_weight", x: 753, y: 344 }],
  });
  for (const action of ["possess", "action", "exit"])
    sim.input({ target: "root_beast", action });
  for (let i = 0; i < 200; i++) sim.step();
  expect(sim.approaching).toBe(false);
  expect(sim.lift).toBe(0);
});
