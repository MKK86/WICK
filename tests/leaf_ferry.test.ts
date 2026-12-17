import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
import { check } from "../src/engine/schema";
import tutorial from "../content/_fixtures/v1/01.json";
test("leaf_ferry chain", () => {
  const s = run(
    box([{ id: "leaf_ferry", type: "leaf_ferry", x: 300, y: 780 }]),
    148,
  );
  expect(s.people[0].x > 465, JSON.stringify(s.toys?.logs)).toBe(true);
});
test("a holding perch lets walkers take three separate round trips", () => {
  const s = box([
    {
      id: "boat",
      type: "leaf_ferry",
      x: 680,
      y: 780,
      width: 120,
      landing: [1120, 780],
    },
    { id: "queue", type: "perch", x: 330, y: 780, target: "boat", holds: 2 },
  ]);
  run(s, 550);
  expect(s.people.slice(1).every((p) => p.waiting && p.x <= 330)).toBe(true);
  run(s, 4500);
  expect(s.toys!.returns.get("boat")).toBeGreaterThanOrEqual(2);
  expect(s.home).toBe(3);
});

test("validate the ferry link and optional catalogue flavour", () => {
  const level = {
    ...tutorial,
    flavour: "timing",
    fixed: [
      ...tutorial.fixed,
      { id: "boat", type: "leaf_ferry", x: 680, y: 780 },
      { id: "queue", type: "perch", x: 330, y: 780, target: "boat", holds: 2 },
    ],
  };
  expect(check(level).flavour).toBe("timing");
  expect(() => check({ ...level, flavour: "river" })).toThrow();
  expect(() =>
    check({
      ...level,
      fixed: level.fixed.map((f) =>
        f.id === "queue" ? { ...f, holds: 3 } : f,
      ),
    }),
  ).toThrow();
  expect(() =>
    check({
      ...level,
      fixed: level.fixed.map((f) =>
        f.id === "boat" ? { ...f, type: "plank" } : f,
      ),
    }),
  ).toThrow();
});
