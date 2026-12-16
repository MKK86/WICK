import { test, expect } from "vitest";
import { torque } from "../src/engine/seesaw";
test("engine/seesaw", () => expect(torque(120, 3)).toEqual(3));
