import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
import { shot, powerTo } from "../src/parts/slingshot_flower";
import { stone } from "../src/parts/stone";
test("slingshot_flower chain", () => {
  const s = run(
    box([
      {
        id: "slingshot_flower",
        type: "slingshot_flower",
        x: 320,
        y: 620,
        load: "stone",
      },
    ]),
    33,
  );
  const { x, y } = inspect(s);
  expect(
    x("slingshot_flower#1") > 440 && y("slingshot_flower#1") < 530,
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});

test.each([true, false])(
  "stone follows the preview until a solid collision, preloaded=%s",
  (preloaded) => {
    const cup = {
      id: "cup",
      type: "slingshot_flower",
      x: 300,
      y: 480,
      knobs: { angle: 35, power: 1 },
    };
    const s = run(
      box(
        preloaded
          ? [{ ...cup, load: "stone" }]
          : [cup, { type: "stone", x: 300, y: 480, id: "rock" }],
      ),
      60,
    );
    const id = preloaded ? "cup#1" : "rock";
    const b = s.phy.bodies.get(id)!;
    expect(b.getLinearDamping()).toBe(0);
    expect(inspect(s).x(id)).toBeCloseTo(300 + shot(35).vx / 2);
    expect(inspect(s).y(id)).toBeCloseTo(
      480 + shot(35).vy / 2 + 300 * (0.5 + 1 / 120),
    );
    run(s, 110);
    expect(b.getLinearDamping()).toBe(stone.drag);
  },
);
test("targeted authoring computes an ordinary playable power", () => {
  const power = powerTo({ x: 300, y: 700 }, { x: 1100, y: 400 }, 60);
  const { vx, vy } = shot(60, power);
  const t = 800 / vx;
  expect(700 + t * vy + 600 * t * (t + 1 / 120)).toBeCloseTo(400);
  expect(() => powerTo({ x: 0, y: 0 }, { x: 5000, y: 0 }, 45)).toThrow();
});
