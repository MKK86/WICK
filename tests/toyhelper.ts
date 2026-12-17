import { Sim, empty } from "../src/engine/sim";
import type { Fixture, Solution } from "../src/engine/types";
import { check } from "../src/engine/schema";
import first from "../content/worlds/01-dark-forest/levels/01.json";
export function box(fixed: Fixture[], plan: Solution = empty()) {
  return new Sim(
    {
      ...check(first),
      placement: "free",
      terrain: [
        {
          type: "ground",
          points: [
            [0, 780],
            [1920, 780],
            [1920, 1080],
            [0, 1080],
          ],
        },
      ],
      fixed: [...fixed, { type: "burrow", id: "home", x: 1810, y: 780 }],
    },
    plan,
  );
}
export function run(s: Sim, ticks: number) {
  for (let i = 0; i < ticks; i++) s.step();
  return s;
}
export function inspect(s: Sim) {
  const b = (id: string) => s.phy.bodies.get(id)!;
  return {
    x: (id: string) => b(id).getPosition().x * 120,
    y: (id: string) => b(id).getPosition().y * 120,
    active: (id: string) => b(id).isActive(),
  };
}
