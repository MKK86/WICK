import { test, expect } from "vitest";
import { ratio } from "../src/parts/pulley";
test("parts/pulley", () => expect(ratio(2, 3)).toEqual(5));
