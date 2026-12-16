import { test, expect } from "vitest";
import { blocks } from "../src/engine/gate";
test("engine/gate", () =>
  expect(
    blocks({ x: 0, y: 40 }, { id: "a", type: "gate", x: 4, y: 50 }),
  ).toEqual(true));
