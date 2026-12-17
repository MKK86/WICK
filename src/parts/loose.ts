import { seed } from "./seed";
import { stone } from "./stone";
import { acorn } from "./acorn";
import { puffball } from "./puffball";
import { dewdrop } from "./dewdrop";
import { crate } from "./crate";
import { Circle } from "planck";
import { vector, type Physics } from "../engine/physics";
import type { Fixture } from "../engine/types";
export const loose: Record<string, typeof seed> = {
  seed,
  stone,
  acorn,
  puffball,
  dewdrop,
  crate,
};
export function spawnBody(ph: Physics, o: Fixture) {
  const { mass, radius: r, bounce, drag } = loose[o.type];
  const b =
    o.type === "crate"
      ? ph.box(o.id, o.x, o.y, 80, 80, mass)
      : ph.world.createDynamicBody({
          position: vector(o.x, o.y),
          bullet: true,
        });
  if (o.type === "crate") {
    b.setFixedRotation(true);
    b.getFixtureList()!.setFriction(0.34);
  } else
    b.createFixture(new Circle(r / 120), {
      density: mass / (Math.PI * (r / 120) ** 2),
      friction: 0.62,
      restitution: bounce,
    });
  b.setLinearDamping(drag);
  b.setAngularDamping(drag);
  ph.bodies.set(o.id, b);
  return b;
}
