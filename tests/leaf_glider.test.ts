import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("leaf_glider chain", () => {
  const s = run(
    box([
      { id: "leaf_glider", type: "leaf_glider", x: 700, y: 220 },
      { id: "stone", type: "stone", x: 700, y: 200 },
    ]),
    120,
  );
  const { y } = inspect(s);
  expect(y("stone") < 360, JSON.stringify(s.toys?.logs)).toBe(true);
});
