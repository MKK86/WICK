import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("an impact pops a puff, a soft landing keeps it intact", () => {
  const make = (y: number) =>
    run(box([{ id: "ball", type: "puffball", x: 940, y }]), 130);
  expect(make(320).broken.has("ball")).toBe(true);
  expect(make(736).broken.has("ball")).toBe(false);
});
test("dewdrop stops a burning vine before it reaches its rope", () => {
  const s = box([
    { id: "f", type: "fuse_vine", x: 500, y: 740, width: 370, target: "r" },
    { id: "drop", type: "dewdrop", x: 600, y: 716 },
    { id: "a", type: "hook", x: 800, y: 200 },
    { id: "b", type: "stone", x: 800, y: 620 },
    { id: "r", type: "rope", from: "a", to: "b", x: 800, y: 410 },
  ]);
  s.toys!.ignite(s.objects[0]);
  run(s, 360);
  expect(s.toys!.wet.has("f")).toBe(true);
  expect(s.ropes.has("r")).toBe(true);
});
test("only the first nudge is spent and replay repeats exactly", () => {
  const play = () =>
    box(
      [
        { id: "s", type: "seed", x: 300, y: 200 },
        { id: "a", type: "acorn", x: 800, y: 200 },
      ],
      {
        name: "push",
        parts: [],
        taps: ["s", "a"].map((target) => ({
          at: "build",
          target,
          action: "nudge",
          direction: -1,
        })),
      },
    );
  const s = run(play(), 45);
  expect(inspect(s).x("a")).toBe(800);
  expect(inspect(s).x("s")).toBeLessThan(260);
  expect(s.snapshot()).toEqual(run(play(), 45).snapshot());
});
test("a second passenger sinks the leaf ferry", () => {
  const s = box([{ id: "boat", type: "leaf_ferry", x: 300, y: 780 }]);
  for (const p of s.people.slice(0, 2))
    Object.assign(p, { x: 300, y: 780, start: 0 });
  run(s, 140);
  expect(s.failure?.reason).toContain("sank");
});
test("a perched walker lets its friends pass and leaves afterwards", () => {
  const s = box([
    { id: "p", type: "perch", x: 400, y: 780, target: "door" },
    { id: "door", type: "gate", x: 950, y: 780 },
  ]);
  run(s, 1400);
  expect(s.people[0].x).toBeGreaterThan(500);
  expect(s.people[1].x).toBeGreaterThan(1000);
});
test("the weight of a seed pays out the bridge cable", () => {
  const s = box([
    { id: "bridge", type: "drawbridge", x: 1230, y: 780 },
    { id: "wheel", type: "pulley", x: 840, y: 155 },
    { id: "pail", type: "bucket", x: 840, y: 520 },
    {
      id: "r",
      type: "rope",
      x: 920,
      y: 415,
      from: "pail",
      via: "wheel",
      to: "bridge",
    },
    { id: "ball", type: "seed", x: 840, y: 240 },
  ]);
  run(s, 180);
  expect(s.active.has("bridge")).toBe(true);
  expect(inspect(s).y("pail")).toBeCloseTo(640, -1);
});
