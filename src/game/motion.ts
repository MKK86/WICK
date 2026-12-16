import type { Sim } from "../engine/sim";
import type { XY } from "../engine/types";
import { walkerPose, cheerTicks } from "./animation";

type Person = Sim["people"][number];
const unit = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => v * v * (3 - 2 * v);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lag = (ms: number) => 1 - Math.exp(-ms / 97);

// Only the two most recent world samples participate in a rendered frame.
// Key by object identity so resets, replay seeks and level changes cannot smear.
export class Motion {
  private before = new WeakMap<XY, XY & { stride: number }>();
  capture(s: Sim) {
    for (const p of s.people) this.sample(p, p.stride);
    if (s.pip) this.sample(s.pip);
    for (const o of s.objects) if (o.type === "root_beast") this.sample(o);
  }
  private sample(p: XY, stride = 0) {
    let a = this.before.get(p);
    if (!a) {
      a = { x: 0, y: 0, stride: 0 };
      this.before.set(p, a);
    }
    a.x = p.x;
    a.y = p.y;
    a.stride = stride;
  }
  point(p: XY, alpha: number) {
    const a = this.before.get(p) ?? p;
    return { x: mix(a.x, p.x, alpha), y: mix(a.y, p.y, alpha) };
  }
  walker(
    p: Person,
    tick: number,
    alpha: number,
    build: boolean,
    idleTime: number,
  ) {
    let { x, y } = this.point(p, alpha);
    const stride = mix(this.before.get(p)?.stride ?? p.stride, p.stride, alpha);
    const pose = walkerPose(p, tick, build),
      big = p.mass === 3;
    const age = tick - p.reactionTick;
    const hop = p.home ? unit((tick - p.homeTick) / cheerTicks) : 0;
    let blink = 0,
      lean = 0,
      sy = 1,
      dir = p.dir;
    if (pose === "walk") {
      y -= (big ? 2 : 2.7) * Math.sin((Math.PI * (stride % 2)) / 2) ** 2;
      lean = dir * (big ? 0.02 : 0.046);
    } else if (pose === "wait" || pose === "idle") {
      const clock = idleTime + p.index * 0.73;
      blink = Math.max(0, 1 - Math.abs((clock % 4.3) - 3.8) * 10);
      sy += 0.026 * Math.sin(clock * (big ? 2 : 3)) - blink * 0.066;
      lean = 0.024 * Math.sin(clock * 1.6);
    }
    if (
      (pose === "land" ||
        pose === "press" ||
        (big && p.reaction === "idle" && age < 32)) &&
      age >= 0
    )
      sy -= 0.22 * Math.sin(Math.PI * unit(age / 25)) * (1 - age / 36);
    if (pose === "fall")
      sy += 0.19 * Math.sin(Math.PI * unit((tick - p.launchTick) / 29));
    if (pose === "bump") {
      // Hold the contact point for 150 ms, then ease back to the true position.
      x = mix(p.turnX, x, ease(unit((age - 18) / 14)));
      lean = dir * 0.18 * Math.sin(age * 0.42) * (1 - age / 32);
      if (age < 18) dir = -dir;
    }
    if (p.home) {
      x += p.dir * 32 * hop;
      y -= 46 * Math.sin(hop * Math.PI);
    }
    return { x, y, dir, pose, step: stride, sy, lean, hop, blink };
  }
  moth(p: NonNullable<Sim["pip"]>, tick: number, alpha: number) {
    const { x, y } = this.point(p, alpha),
      prev = this.before.get(p) ?? p;
    const dx = p.x - prev.x,
      dy = p.y - prev.y;
    const r = Math.hypot(dx, dy);
    const bend =
      p.rest > 0 || p.home || r === 0 ? 0 : (Math.sin(tick / 14) * 12) / r;
    return { x: x - dy * bend, y: y + dx * bend, dir: dx < 0 ? -1 : 1 };
  }
}
