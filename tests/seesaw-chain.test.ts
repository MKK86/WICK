import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("seesaw chain", () => {
  const s = run(
    box([
      { id: "seesaw", type: "seesaw", x: 700, y: 650 },
      { id: "seed", type: "seed", x: 825, y: 620 },
      { id: "stone", type: "stone", x: 575, y: 250 },
    ]),
    112,
  );
  expect(
    s.toys!.logs.some((t) => t.includes("launched seed")),
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
