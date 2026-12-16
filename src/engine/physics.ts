import { World, Vec2, Box, Polygon, Body } from "planck";
import earcut from "earcut";
import type { Point } from "./types";
export const HZ = 120,
  scale = 120,
  gravity = 1200;
export const vector = (x: number, y: number) => new Vec2(x / scale, y / scale);
export class Physics {
  world = new World(vector(0, gravity));
  bodies = new Map<string, Body>();
  terrain(points: Point[]) {
    const vertices = points.map(([x, y]) => vector(x, y)),
      faces = earcut(points.flat()),
      ground = this.world.createBody();
    for (let i = 0; i < faces.length; i += 3)
      ground.createFixture(
        new Polygon(faces.slice(i, i + 3).map((k) => vertices[k])),
        { friction: 0.8 },
      );
  }
  box(
    id: string,
    x: number,
    y: number,
    w: number,
    h: number,
    mass = 0,
    angle = 0,
  ) {
    const body = this.world.createBody({
      position: vector(x, y),
      type: mass ? "dynamic" : "static",
      angle: (angle * Math.PI) / 180,
    });
    body.createFixture(new Box(w / 240, h / 240), {
      density: (mass * scale * scale) / (w * h),
      friction: 0.86,
    });
    this.bodies.set(id, body);
    return body;
  }
  step() {
    this.world.step(1 / HZ, 8, 3);
  }
  snapshot() {
    return Array.from(this.bodies, ([key, b]) => [
      key,
      b.getPosition(),
      b.getAngle(),
      b.getLinearVelocity(),
      b.getAngularVelocity(),
    ]);
  }
}
export function seeded(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
