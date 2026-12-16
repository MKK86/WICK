import { test, expect } from "vitest";
import { sample } from "../src/engine/tube";
test("engine/tube", () =>
  expect(
    sample(
      [
        [0, 0],
        [10, 20],
      ],
      0.5,
    ),
  ).toEqual([5, 10]));
