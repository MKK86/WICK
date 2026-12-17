import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("slingshot_flower chain", () => {
  const s = run(
    box([
      {
        id: "slingshot_flower",
        type: "slingshot_flower",
        x: 320,
        y: 620,
        load: "stone",
      },
    ]),
    33,
  );
  const { x, y } = inspect(s);
  expect(
    x("slingshot_flower#1") > 440 && y("slingshot_flower#1") < 530,
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
