import { test, expect } from "vitest";
import { lit } from "../src/parts/glow_mushroom";
test("parts/glow_mushroom", () =>
  expect(lit({ x: 0, y: 0 }, { x: 241, y: 0 })).toEqual(false));
