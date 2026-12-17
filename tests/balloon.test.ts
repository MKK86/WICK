import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("balloon chain", () => {
  const s = run(
    box([
      { id: "balloon", type: "balloon", x: 400, y: 600 },
      { id: "crate", type: "crate", x: 400, y: 750 },
      {
        id: "rope",
        type: "rope",
        x: 400,
        y: 650,
        from: "balloon",
        to: "crate",
      },
    ]),
    100,
  );
  const { y } = inspect(s);
  expect(y("crate") < 740, JSON.stringify(s.toys?.logs)).toBe(true);
});
