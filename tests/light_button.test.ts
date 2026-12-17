import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("light_button chain", () => {
  const s = run(
    box([
      {
        id: "light_button",
        type: "light_button",
        x: 320,
        y: 780,
        target: "gate",
      },
      { id: "gate", type: "gate", x: 900, y: 780 },
    ]),
    130,
  );
  expect(
    s.active.has("gate") && (run(s, 410), !s.active.has("gate")),
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
