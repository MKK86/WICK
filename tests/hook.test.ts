import { test, expect } from "vitest";
import { loaded } from "../src/engine/hook";
test("engine/hook", () => expect(loaded(3)).toEqual(true));
