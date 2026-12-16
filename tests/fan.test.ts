import { test, expect } from "vitest";
import { wind } from "../src/parts/fan";
test("parts/fan", () => expect(wind(80, 0, 1, 0, 3)).toEqual(0));
