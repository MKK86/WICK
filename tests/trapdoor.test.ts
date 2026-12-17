import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("trapdoor chain", () => {
  const s = run(
    box([
      { id: "trapdoor", type: "trapdoor", x: 700, y: 600 },
      { id: "stone", type: "stone", x: 700, y: 550 },
      { id: "button", type: "button", x: 550, y: 780, target: "trapdoor" },
      { id: "seed", type: "seed", x: 550, y: 740 },
    ]),
    130,
  );
  const { y, active } = inspect(s);
  expect(
    !active("trapdoor") && y("stone") > 700,
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
