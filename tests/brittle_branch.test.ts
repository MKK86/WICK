import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("brittle_branch chain", () => {
  const s = run(
    box([
      { id: "brittle_branch", type: "brittle_branch", x: 580, y: 530 },
      { id: "stone", type: "stone", x: 580, y: 495 },
    ]),
    100,
  );
  const { y } = inspect(s);
  expect(
    s.broken.has("brittle_branch") && y("stone") > 650,
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
