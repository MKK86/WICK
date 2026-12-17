import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("button chain", () => {
  const s = run(
    box([
      { id: "button", type: "button", x: 600, y: 780, target: "gate" },
      { id: "seed", type: "seed", x: 600, y: 750 },
      { id: "gate", type: "gate", x: 1000, y: 780 },
    ]),
    80,
  );
  expect(s.active.has("gate"), JSON.stringify(s.toys?.logs)).toBe(true);
});
