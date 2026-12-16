import { test, expect } from "vitest";
import { weight } from "../src/creatures/bumble";
test("creatures/bumble", () => expect(weight("bumble")).toEqual(3));
