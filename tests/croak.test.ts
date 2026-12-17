import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("croak chain", () => {
  const s = run(
    box([
      { id: "croak", type: "croak", x: 600, y: 780 },
      { id: "seed", type: "seed", x: 740, y: 580 },
    ]),
    100,
  );
  const { y } = inspect(s);
  expect(y("croak") < 690, JSON.stringify(s.toys?.logs)).toBe(true);
});
