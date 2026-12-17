import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("bouncy_cap chain", () => {
  const s = run(
    box([
      { id: "bouncy_cap", type: "bouncy_cap", x: 600, y: 600 },
      { id: "seed", type: "seed", x: 600, y: 300 },
    ]),
    290,
  );
  expect(
    s.toys!.logs.filter((t) => t.includes("launched")).length === 1,
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
