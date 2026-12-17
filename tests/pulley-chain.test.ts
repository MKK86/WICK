import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("pulley chain", () => {
  const s = run(
    box([
      { id: "bucket", type: "bucket", x: 600, y: 480 },
      { id: "stone", type: "stone", x: 1000, y: 480 },
      { id: "pulley", type: "pulley", x: 800, y: 200 },
      {
        id: "rope",
        type: "rope",
        x: 800,
        y: 250,
        from: "bucket",
        to: "stone",
        via: "pulley",
      },
    ]),
    85,
  );
  const { y } = inspect(s);
  expect(
    y("bucket") < 460 && y("stone") > 500,
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
