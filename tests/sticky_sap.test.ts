import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("sticky_sap chain", () => {
  const s = run(
    box([
      { id: "sticky_sap", type: "sticky_sap", x: 600, y: 780 },
      { id: "seed", type: "seed", x: 600, y: 750 },
    ]),
    90,
  );
  const { x } = inspect(s);
  expect(Math.abs(x("seed") - 600) < 2, JSON.stringify(s.toys?.logs)).toBe(
    true,
  );
});
