import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("shadow_moss chain", () => {
  const s = run(
    box([
      { id: "shadow_moss", type: "shadow_moss", x: 500, y: 500 },
      { id: "glow_mushroom", type: "glow_mushroom", x: 420, y: 480 },
      { id: "seed", type: "seed", x: 500, y: 320 },
    ]),
    170,
  );
  const { y, active } = inspect(s);
  expect(
    y("seed") < 500 && active("shadow_moss"),
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
