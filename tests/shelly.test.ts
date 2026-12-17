import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("shelly chain", () => {
  const s = run(
    box([
      { id: "shelly", type: "shelly", x: 550, y: 780 },
      { id: "seed", type: "seed", x: 570, y: 710 },
    ]),
    32,
  );
  expect(
    s.phy.bodies.get("shelly")!.getMass() > 2.99,
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
