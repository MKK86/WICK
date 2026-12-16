import { test, expect } from "vitest";
import { opens } from "../src/engine/moth_jar";
test("engine/moth_jar", () =>
  expect(opens("glow_mushroom", [])).toEqual(false));
