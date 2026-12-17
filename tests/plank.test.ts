import { test, expect } from "vitest";
import { span } from "../src/parts/plank";
import { snap } from "../src/engine/drop";
import { Sim } from "../src/engine/sim";
import { box, run, inspect } from "./toyhelper";
test("parts/plank", () =>
  expect(span({ part: "plank", x: 0, y: 0, knobs: { length: 2 } })).toEqual(
    240,
  ));

test.each([90, -90, 30, -40])(
  "the lowest corner of a %i degree plank sits on the floor",
  (rotation) => {
    const level = box([]).level;
    const p = { part: "plank", x: 800, y: 765, knobs: { rotation, length: 2 } };
    snap(level, p);
    const a = (rotation * Math.PI) / 180;
    expect(
      p.y + 9 + 120 * Math.abs(Math.sin(a)) + 9 * Math.abs(Math.cos(a)),
    ).toBeCloseTo(780);
  },
);
test.each([-5, 0, 0.1, 4, 5])(
  "a 240 plank bridges 200 units with %f degrees of jitter",
  (rotation) => {
    const level = box([]).level;
    level.terrain = [0, 1000].map((x, i) => {
      const end = i ? 1920 : 800;
      return {
        type: "ground",
        points: [
          [x, 780],
          [end, 780],
          [end, 1080],
          [x, 1080],
        ],
      };
    });
    const p = {
      part: "plank",
      id: "board",
      x: 921,
      y: 798,
      knobs: { rotation, length: 2 },
    };
    snap(level, p);
    expect([p.x, p.y, p.knobs.rotation]).toEqual([900, 762, 0]);
    const sim = run(
      new Sim(level, {
        name: "bridge",
        parts: [{ ...p, y: 780, knobs: { rotation, length: 2 } }],
        taps: [],
      }),
      2800,
    );
    expect(inspect(sim).y("board")).toBeLessThan(780);
    expect(sim.home).toBe(3);
  },
);
test("a balloon lifts a dynamic deck but cannot move a static plank", () => {
  const sim = run(
    box([
      { id: "balloon", type: "balloon", x: 540, y: 500 },
      { id: "deck", type: "plank", dynamic: true, x: 540, y: 710, width: 240 },
      {
        id: "cable",
        type: "rope",
        x: 540,
        y: 610,
        from: "balloon",
        to: "deck",
      },
      { id: "shelf", type: "plank", x: 940, y: 710 },
    ]),
    90,
  );
  expect(inspect(sim).y("deck")).toBeLessThan(660);
  expect(inspect(sim).y("shelf")).toBeCloseTo(719);
});

test("a tilted plank on a slope touches at a corner without penetrating", () => {
  const level = box([]).level;
  level.terrain[0].points[1][1] = 588;
  const p = {
    part: "plank",
    x: 600,
    y: 710,
    knobs: { rotation: -30, length: 2 },
  };
  snap(level, p);
  const a = -Math.PI / 6;
  const gaps = [-120, 120].flatMap((u) =>
    [-9, 9].map((v) => {
      const x = p.x + u * Math.cos(a) - v * Math.sin(a);
      const y = p.y + 9 + u * Math.sin(a) + v * Math.cos(a);
      return 780 - 0.1 * x - y;
    }),
  );
  expect(Math.min(...gaps)).toBeCloseTo(0);
});
test("a recessed insert accepts one length tick of overshoot without changing the saved setup", () => {
  const level = box([]).level;
  level.terrain = [
    [0, 840, 780],
    [960, 1920, 780],
    [840, 852, 798],
    [948, 960, 798],
  ].map(([a, b, y]) => ({
    type: "ground",
    points: [
      [a, y],
      [b, y],
      [b, 1080],
      [a, 1080],
    ],
  }));
  const board = {
    part: "plank",
    x: 900,
    y: 780,
    knobs: { length: 1.05, rotation: 0.1 },
  };
  const s = new Sim(level, { name: "insert", parts: [board], taps: [] });
  expect(s.parts[0].knobs).toEqual({ length: 1, rotation: 0 });
  expect(s.parts[0].y).toBe(780);
  expect(board.knobs).toEqual({ length: 1.05, rotation: 0.1 });
});
