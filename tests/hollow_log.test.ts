import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("hollow_log chain", () => {
  const s = run(
    box([{ id: "hollow_log", type: "hollow_log", x: 380, y: 780, width: 450 }]),
    300,
  );
  expect(s.people[0].x > 800, JSON.stringify(s.toys?.logs)).toBe(true);
});
