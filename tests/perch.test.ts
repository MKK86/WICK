import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("perch chain", () => {
  const s = run(
    box([
      { id: "perch", type: "perch", x: 400, y: 780, target: "gate" },
      { id: "gate", type: "gate", x: 950, y: 780 },
    ]),
    210,
  );
  expect(
    s.people[0].waiting && s.active.has("gate"),
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
