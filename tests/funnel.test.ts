import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("funnel chain", () => {
  const s = run(
    box([
      { id: "seed", type: "seed", x: 664, y: 250 },
      { id: "funnel", type: "funnel", x: 600, y: 500 },
    ]),
    90,
  );
  const { x, y } = inspect(s);
  expect(
    Math.abs(x("seed") - 600) < 4 && y("seed") > 530,
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
