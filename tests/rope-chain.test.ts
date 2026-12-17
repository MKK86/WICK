import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("rope chain", () => {
  const s = run(
    box([
      { id: "hook", type: "hook", x: 500, y: 200 },
      { id: "seed", type: "seed", x: 500, y: 380 },
      {
        id: "rope",
        type: "rope",
        x: 500,
        y: 280,
        from: "hook",
        to: "seed",
        cuttable: true,
      },
    ]),
    90,
  );
  const { y } = inspect(s);
  expect(
    y("seed") < 400 &&
      (s.input({ action: "cut", target: "rope" }),
      run(s, 100),
      y("seed") > 690),
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
