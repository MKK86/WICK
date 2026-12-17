import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("ember_lantern chain", () => {
  const s = run(
    box([
      { id: "ember_lantern", type: "ember_lantern", x: 500, y: 610 },
      { id: "fuse_vine", type: "fuse_vine", x: 500, y: 750 },
    ]),
    80,
  );
  expect(s.toys!.times.has("fuse_vine"), JSON.stringify(s.toys?.logs)).toBe(
    true,
  );
});
