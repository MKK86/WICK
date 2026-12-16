import { test, expect } from "vitest";
import { nearest } from "../src/creatures/moth";
test("creatures/moth", () =>
  expect(
    nearest({ x: 0, y: 0 }, [
      { x: 2, y: 3 },
      { x: 0, y: 1 },
    ]),
  ).toEqual(1));
