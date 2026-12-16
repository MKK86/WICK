import { test, expect } from "vitest";
import { danger } from "../src/engine/thorns";
test("engine/thorns", () =>
  expect(
    danger({ x: 25, y: 0 }, { id: "t", type: "thorns", x: 0, y: 0 }),
  ).toEqual(true));
