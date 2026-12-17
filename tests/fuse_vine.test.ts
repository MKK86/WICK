import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("fuse_vine chain", () => {
  const s = run(
    box([
      { id: "ember_lantern", type: "ember_lantern", x: 500, y: 610 },
      { id: "fuse_vine", type: "fuse_vine", x: 500, y: 750, width: 180 },
      { id: "hook", type: "hook", x: 680, y: 300 },
      { id: "stone", type: "stone", x: 680, y: 750 },
      { id: "rope", type: "rope", x: 680, y: 560, from: "hook", to: "stone" },
    ]),
    180,
  );
  expect(s.broken.has("rope"), JSON.stringify(s.toys?.logs)).toBe(true);
});
