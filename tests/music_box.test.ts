import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("music_box chain", () => {
  const s = run(
    box([
      { id: "music_box", type: "music_box", x: 520, y: 780 },
      { id: "seed", type: "seed", x: 520, y: 750 },
      { id: "snip", type: "snip", x: 700, y: 780 },
    ]),
    200,
  );
  const { x } = inspect(s);
  expect(
    s.toys!.frozen.get("snip") === 600 && x("snip") < 705,
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
