import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("hoot chain", () => {
  const s = run(
    box([
      { id: "glow_mushroom", type: "glow_mushroom", x: 480, y: 700 },
      { id: "hoot", type: "hoot", x: 620, y: 700 },
      { id: "seed", type: "seed", x: 740, y: 700 },
    ]),
    60,
  );
  const { x } = inspect(s);
  expect(
    x("seed") > 830 &&
      s.toys!.logs.filter((t) => t.includes("gust")).length === 1,
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
