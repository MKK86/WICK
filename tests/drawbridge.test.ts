import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("drawbridge chain", () => {
  const s = run(
    box([
      { id: "drawbridge", type: "drawbridge", x: 780, y: 640 },
      { id: "button", type: "button", x: 550, y: 780, target: "drawbridge" },
      { id: "seed", type: "seed", x: 550, y: 740 },
    ]),
    30,
  );
  const { active } = inspect(s);
  expect(
    active("drawbridge") && s.active.has("drawbridge"),
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
