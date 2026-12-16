import { test, expect } from "vitest";
import { canLift } from "../src/engine/root_beast";
test("engine/root_beast", () =>
  expect(canLift({ x: 1, y: 0 }, { x: 150, y: 0 })).toEqual(false));
