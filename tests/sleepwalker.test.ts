import { test, expect } from "vitest";
import { walking } from "../src/creatures/sleepwalker";
test("creatures/sleepwalker", () => expect(walking(1, true)).toEqual(-120));
