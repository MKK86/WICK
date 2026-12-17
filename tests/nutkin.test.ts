import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("nutkin chain", () => {
  const s = run(
    box([
      { id: "nutkin", type: "nutkin", x: 450, y: 730 },
      { id: "acorn", type: "acorn", x: 720, y: 740 },
    ]),
    45,
  );
  expect(s.toys!.power.get("nutkin") === 1, JSON.stringify(s.toys?.logs)).toBe(
    true,
  );
});
