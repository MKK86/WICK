import { test, expect } from "vitest";
import { flight } from "../src/engine/bellows";
test("engine/bellows", () => expect(flight(0.5)).toEqual(220));
