import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("hatch chain", () => {
  const s = run(
    box([
      {
        id: "hatch",
        type: "hatch",
        x: 500,
        y: 150,
        load: "seed",
        count: 3,
        auto: "play",
      },
    ]),
    80,
  );
  expect(s.toys!.balls.length === 3, JSON.stringify(s.toys?.logs)).toBe(true);
});
