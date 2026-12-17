import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("bellows chain", () => {
  const s = run(
    box([
      { id: "bellows", type: "bellows", x: 600, y: 780 },
      { id: "seed", type: "seed", x: 600, y: 650 },
    ]),
    90,
  );
  const { x } = inspect(s);
  expect(x("seed") > 695, JSON.stringify(s.toys?.logs)).toBe(true);
});
