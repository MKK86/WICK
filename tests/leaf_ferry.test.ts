import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("leaf_ferry chain", () => {
  const s = run(
    box([{ id: "leaf_ferry", type: "leaf_ferry", x: 300, y: 780 }]),
    148,
  );
  expect(s.people[0].x > 465, JSON.stringify(s.toys?.logs)).toBe(true);
});
