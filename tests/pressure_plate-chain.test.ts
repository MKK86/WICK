import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("pressure_plate chain", () => {
  const s = run(
    box([
      {
        id: "pressure_plate",
        type: "pressure_plate",
        x: 700,
        y: 780,
        target: "gate",
      },
      { id: "gate", type: "gate", x: 910, y: 780 },
      { id: "stone", type: "stone", x: 700, y: 200 },
    ]),
    200,
  );
  expect(s.active.has("gate"), JSON.stringify(s.toys?.logs)).toBe(true);
});
