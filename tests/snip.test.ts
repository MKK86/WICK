import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("snip chain", () => {
  const s = run(
    box([
      { id: "snip", type: "snip", x: 400, y: 780 },
      { id: "hook", type: "hook", x: 480, y: 200 },
      { id: "stone", type: "stone", x: 480, y: 750 },
      { id: "rope", type: "rope", x: 480, y: 350, from: "hook", to: "stone" },
    ]),
    130,
  );
  expect(s.broken.has("rope"), JSON.stringify(s.toys?.logs)).toBe(true);
});
