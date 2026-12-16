import { test, expect } from "vitest";
import { inside } from "../src/engine/dark_zone";
test("engine/dark_zone", () =>
  expect(
    inside({ x: 25, y: 0 }, { id: "a", type: "dark_zone", x: 0, y: 0 }),
  ).toEqual(true));
