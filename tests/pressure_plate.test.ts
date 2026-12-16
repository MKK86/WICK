import { test, expect } from "vitest";
import { pressed } from "../src/engine/pressure_plate";
test("engine/pressure_plate", () => expect(pressed(1)).toEqual(false));
