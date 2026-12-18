import { sapHeight } from "../parts/raft";
import { Toybox, isToy, width } from "./toybox";
import { span, seatPlank, thickness } from "../parts/plank";
import { launch } from "../parts/spring";
import { wind } from "../parts/fan";
import { attached } from "../parts/lantern_weight";
import { lit } from "../parts/glow_mushroom";
import { slack } from "../parts/rope";
import { ratio } from "../parts/pulley";
import { walking } from "../creatures/sleepwalker";
import { weight } from "../creatures/bumble";
import { nearest } from "../creatures/moth";
import { frame } from "../creatures/wick";
import { accepts } from "../engine/burrow";
import { flight } from "../engine/bellows";
import { sample } from "../engine/tube";
import { opens } from "../engine/moth_jar";
import { loaded } from "../engine/hook";
import { blocks } from "../engine/gate";
import { pressed } from "../engine/pressure_plate";
import { torque } from "../engine/seesaw";
import { inside } from "../engine/dark_zone";
import { danger } from "../engine/thorns";
import { canLift } from "../engine/root_beast";
import { surface } from "../engine/terrain";
import { Physics, HZ, gravity, vector } from "./physics";
import { RevoluteJoint, RopeJoint, PulleyJoint } from "planck";
import type { Piece, Level, Point, XY, Solution, Fixture, Tap } from "./types";
export const empty = (): Solution => ({
  name: "My machine",
  parts: [],
  taps: [],
});
export const clamp = (n: number, a: number, b: number) =>
  Math.max(a, Math.min(n, b));
export const distance = (a: XY, b: XY) => Math.hypot(a.x - b.x, a.y - b.y);
function slotMatches(level: Level, p: Piece, s: Piece) {
  if (p.part !== "plank") return distance(p, s) < 1;
  const placed = { ...s };
  seatPlank(level, placed, 0);
  return distance(p, s) < 1 || distance(p, placed) < 1;
}
export function position(level: Level, parts: Piece[], p: Piece) {
  if (["rope", "drive_band"].includes(p.part)) {
    const all = [...level.fixed, ...parts];
    if (
      !p.from ||
      !p.to ||
      p.from === p.to ||
      ![p.from, p.to].every((id) => all.some((a) => a.id === id))
    )
      return false;
    if (
      p.via &&
      !all.some(
        (o) => o.id === p.via && ("part" in o ? o.part : o.type) === "pulley",
      )
    )
      return false;
  }
  let item = level.tray.find((t) => t.part === p.part);
  if (!item || parts.filter((a) => a.part === p.part).length >= item.count)
    return false;
  if (
    p.x < 0 ||
    p.x > 1920 ||
    p.y < 0 ||
    p.y > 1080 ||
    parts.some(
      (q) => distance(q, p) < 44 && !["rope", "drive_band"].includes(p.part),
    )
  )
    return false;
  for (let [key, val] of Object.entries(p.knobs ?? {})) {
    let r = item.knobs?.[key];
    if (
      !r &&
      level.placement === "slots" &&
      level.slots?.some(
        (s) =>
          s.part === p.part &&
          slotMatches(level, p, s) &&
          s.knobs?.[key] === val,
      )
    )
      continue;
    if (!r || val < r[0] || val > r[1]) return false;
  }
  if (level.placement === "slots")
    return !!level.slots?.some(
      (s) => s.part === p.part && slotMatches(level, p, s),
    );
  if (p.part === "glow_mushroom" && level.tray.some((t) => t.part === "rope"))
    return true;
  if (["fan", "spring", "glow_mushroom"].includes(p.part))
    return level.terrain.some((t) =>
      t.points.some(
        (a, i) =>
          t.points[(i + 1) % t.points.length][0] > a[0] &&
          Math.abs(p.y - surface(a, t.points[(i + 1) % t.points.length], p.x)) <
            28,
      ),
    );
  return true;
}
function walker(l: Level, index: number) {
  let c = l.creatures[index];
  return {
    ...c,
    index,
    x: l.spawn.x,
    y: l.spawn.y,
    dir: l.spawn.direction === "right" ? 1 : -1,
    start: Math.round(index * (l.spawn.interval_s ?? 1.5) * HZ),
    vx: 0,
    vy: 0,
    top: l.spawn.y,
    air: false,
    home: false,
    homeTick: -1,
    reactionTick: -100,
    launchTick: -100,
    turnX: l.spawn.x,
    stride: 0,
    reaction: "idle",
    waiting: false,
    used: "",
    tube: null as Fixture | null,
    entry: 0,
    origin: [0, 0],
    mass: weight(c.type),
  };
}
export type Walker = ReturnType<typeof walker>;
const yReason = (p: Walker, objects: Fixture[]) =>
  p.y > 1100
    ? "fell into the pit"
    : objects.some((o) => o.type === "thorns" && danger(p, o))
      ? "hit thorns"
      : "fell too far";
export class Sim {
  phy = new Physics();
  toys?: Toybox;
  used = new Set<string>();
  failure?: {
    index: number;
    reason: string;
    x: number;
    y: number;
    tick: number;
    closest?: Piece;
  };
  closest(p: XY) {
    return this.parts
      .filter((q) => q.part !== "rope")
      .sort(
        (a, b) => distance(this.coord(a), p) - distance(this.coord(b), p),
      )[0];
  }
  tick = 0;
  sap = Infinity;
  drainAt?: number;
  lose(reason: string, p = this.people.find((w) => !w.home)) {
    if (!p || this.status !== "run") return;
    this.status = "fail";
    this.failure = { reason, index: p.index, tick: this.tick, x: p.x, y: p.y };
    this.events.push("lost:" + p.index);
  }
  status: "run" | "win" | "fail" = "run";
  people: Walker[];
  objects: Fixture[];
  parts: Piece[];
  active = new Set<string>();
  broken = new Set<string>();
  events: string[] = [];
  pip:
    | (XY & {
        visited: string[];
        rest: number;
        home: boolean;
        homeTick: number;
      })
    | null = null;
  owner = "";
  move = 0;
  lift = 0;
  approaching = false;
  log?: Fixture;
  scheduled = new Map<number, Tap[]>();
  constructor(
    public level: Level,
    public solution: Solution = empty(),
  ) {
    if (level.flood) this.sap = sapHeight(level.flood, 0);
    this.objects = structuredClone(level.fixed);
    this.people = level.creatures.map((_, i) => walker(level, i));
    this.parts = solution.parts.map((a, i) => ({
      ...a,
      id: a.id ?? "piece" + i,
    }));
    for (const p of this.parts) if (p.part === "plank") seatPlank(level, p, 0);
    const enhanced =
      this.objects.some(
        (n) =>
          isToy(n.type) ||
          [
            "rope",
            "plank",
            "seesaw",
            "spring",
            "fan",
            "lantern_weight",
            "glow_mushroom",
            "pulley",
          ].includes(n.type) ||
          (n.type === "bellows" && !n.target),
      ) || this.parts.some((n) => isToy(n.part) || n.part === "rope");
    const ph = this.phy;
    for (const t of level.terrain) ph.terrain(t.points);
    for (let o of this.objects) {
      if (["hook", "gate"].includes(o.type)) ph.box(o.id, o.x, o.y, 4, 4);
      if (o.type === "seesaw" && !enhanced) {
        const pivot = ph.world.createBody({ position: vector(o.x, o.y) }),
          board = ph.box(o.id, o.x, o.y + 10, o.width ?? 360, 20, 2);
        ph.world.createJoint(
          new RevoluteJoint(
            { enableLimit: true, lowerAngle: -0.44, upperAngle: 0.44 },
            pivot,
            board,
            pivot.getPosition(),
          ),
        );
      }
    }
    for (const p of this.parts) {
      const id = p.id!;
      if (p.part === "plank")
        ph.box(
          id,
          p.x,
          p.y + thickness / 2,
          span(p),
          thickness,
          1,
          p.knobs?.rotation ?? p.rotation,
        );
      if (p.part === "pulley") ph.box(id, p.x, p.y, 25, 25);
      if (p.part === "lantern_weight") {
        const hook = this.objects.find(
          (o) => o.type === "hook" && attached(p, o),
        );
        const body = ph.box(id, p.x, p.y, 49, 60, 3);
        if (hook && loaded(body.getMass())) {
          this.used.add(id);
          this.trigger(hook);
          const anchor = ph.bodies.get(hook.id)!;
          ph.world.createJoint(
            new RopeJoint({
              bodyA: anchor,
              bodyB: body,
              maxLength: 0.65,
              localAnchorA: vector(0, 0),
              localAnchorB: vector(0, 0),
            }),
          );
        }
      }
    }
    if (enhanced) this.toys = new Toybox(this);
    for (const p of [
      ...this.parts.filter((p) => p.part === "rope"),
      ...this.objects.filter((o) => o.type === "rope"),
    ]) {
      let a = ph.bodies.get(p.from!),
        b = ph.bodies.get(p.to!),
        wheel = ph.bodies.get(p.via!);
      if (!a || !b || a === b || (!a.isDynamic() && !b.isDynamic())) continue;
      // A raised deck has no collision fixture, but its rope anchor stays active.
      if (a.isStatic()) a = ph.world.createBody({ position: a.getPosition() });
      if (b.isStatic()) b = ph.world.createBody({ position: b.getPosition() });
      let x = a.getPosition(),
        y = b.getPosition(),
        v = wheel?.getPosition();
      const joint = v
        ? new PulleyJoint({
            bodyA: a,
            bodyB: b,
            groundAnchorA: v,
            groundAnchorB: v,
            localAnchorA: vector(0, 0),
            localAnchorB: vector(0, 0),
            lengthA: ratio(0, slack(x, v) * 120),
            lengthB: slack(y, v) * 120,
            ratio: 1,
          })
        : new RopeJoint({
            bodyA: a,
            bodyB: b,
            maxLength: p.knobs?.length ?? slack(x, y) * 120,
            localAnchorA: vector(0, 0),
            localAnchorB: vector(0, 0),
          });
      ph.world.createJoint(joint);
      this.ropes.set(p.id!, joint);
    }
    for (const tap of solution.taps) {
      let t = frame(tap);
      if (t < 0) this.input(tap);
      else this.scheduled.set(t, [...(this.scheduled.get(t) ?? []), tap]);
    }
  }
  ropes = new Map<string, RopeJoint | PulleyJoint>();
  trigger(o: Fixture) {
    if (this.active.has(o.id)) return;
    this.active.add(o.id);
    if (o.target) {
      this.active.add(o.target);
      this.events.push("gate");
    }
  }
  release(o: Fixture) {
    if (
      this.pip ||
      !opens(
        o.requires,
        this.parts.map((p) => p.part),
      )
    )
      return;
    this.active.add(o.id);
    this.pip = {
      x: o.x,
      y: o.y,
      visited: [],
      rest: 0,
      home: false,
      homeTick: -1,
    };
    this.events.push("jar", "moth_free");
  }
  input(t: Tap) {
    this.toys?.input(t);
    const o = this.objects.find((f) => f.id === t.target);
    if (o?.type === "moth_jar" && !o.auto) this.release(o);
    if (t.at === "build") return;
    if (
      t.action === "cut" &&
      this.parts.find((p) => p.id === t.target)?.cuttable
    ) {
      const j = this.ropes.get(t.target);
      if (j) {
        this.phy.world.destroyJoint(j);
        this.ropes.delete(t.target);
      }
    }
    if (o?.type !== "root_beast" || o.fragileSleep || this.lift) return;
    if (
      t.action === "possess" &&
      (!o.requires || this.active.has(o.requires))
    ) {
      this.owner = o.id;
      this.events.push("possess", "wake");
    }
    if (this.owner !== o.id) return;
    if (t.action === "exit") {
      this.owner = "";
      this.move = 0;
      this.approaching = false;
    }
    if (t.action === "action") {
      this.move = 0;
      this.tryLift(o);
    }
    if (["left", "right", "stop"].includes(t.action!)) {
      this.approaching = false;
      this.move = t.action === "left" ? -1 : t.action === "right" ? 1 : 0;
    }
  }
  private tryLift(o: Fixture) {
    const log = this.objects.find((q) => q.id === o.target && q.type === "log");
    this.approaching = false;
    if (!log?.landing) return;
    if (!canLift(o, log)) {
      // Approach only if the authored travel range contains a valid pickup point.
      const [min, max] = o.range ?? [0, 1920];
      this.approaching = canLift({ x: clamp(log.x, min, max), y: o.y }, log);
      return;
    }
    this.lift = this.tick + 1;
    this.log = log;
    this.owner = "";
    this.move = 0;
    this.events.push("creak");
  }
  get progress() {
    return this.lift ? clamp((this.tick + 1 - this.lift) / 192, 0, 1) : 0;
  }
  get home() {
    return this.people.filter((p) => p.home).length;
  }
  coord(o: Piece | Fixture) {
    const b = this.phy.bodies.get(o.id!);
    return b
      ? {
          x: b.getPosition().x * 120,
          y: b.getPosition().y * 120,
          angle: b.getAngle(),
        }
      : { x: o.x, y: o.y, angle: 0 };
  }
  fly() {
    const p = this.pip;
    if (!p || p.home || p.rest-- > 0) return;
    let lights = [
      ...this.objects.filter((o) =>
        ["burrow", "bloom_switch", "light"].includes(o.type),
      ),
      ...(this.toys
        ? this.toys.nodes
            .filter(
              (o) =>
                this.toys!.live(o) &&
                ["glow_mushroom", "lantern_weight"].includes(o.type),
            )
            .map((o) => ({ ...o, ...this.coord(o) }))
        : this.parts.filter((o) =>
            ["glow_mushroom", "lantern_weight"].includes(o.part),
          )),
    ].filter((o) => !p.visited.includes(o.id!));
    const candidates = lights.map((o) => ("part" in o ? this.coord(o) : o));
    const index = nearest(p, candidates)!;
    let q = lights[index];
    if (!q) return;
    const dest = candidates[index];
    let r = distance(p, dest);
    if (r <= 3) {
      this.used.add(q.id!);
      p.visited.push(q.id!);
      p.rest = 120;
      p.home = "type" in q && q.type === "burrow";
      if (p.home) p.homeTick = this.tick;
      if ("type" in q && q.type === "bloom_switch") this.trigger(q);
      this.events.push("moth_land");
    } else {
      p.x += (3 * (dest.x - p.x)) / r;
      p.y += (3 * (dest.y - p.y)) / r;
      if (this.tick % 60 === 0) this.events.push("flutter");
    }
  }
  step() {
    if (this.status !== "run") return;
    for (const t of this.scheduled.get(this.tick) ?? []) this.input(t);
    for (let o of this.objects)
      if (o.id === this.owner) {
        let direction = this.move;
        if (this.approaching) {
          const log = this.objects.find((q) => q.id === o.target)!;
          direction = Math.sign(log.x - o.x);
        }
        o.x = clamp(o.x + direction * 2, ...(o.range ?? ([0, 1920] as Point)));
        if (direction && this.tick % 80 === 0) this.events.push("stomp");
        if (this.approaching) this.tryLift(o);
      }
    if (this.log && this.tick === this.lift + 191) {
      this.events.push("plank");
      this.trigger(this.log);
    }
    const flood = this.level.flood;
    if (flood) {
      if (flood.drain && this.active.has(flood.drain))
        this.drainAt ??= this.tick;
      this.sap = sapHeight(flood, this.tick, this.drainAt);
    }
    this.toys?.before();
    if (!this.toys)
      for (const p of this.parts)
        if (p.part === "fan" || p.part === "spring")
          for (const [id, b] of this.phy.bodies) {
            if (!b.isDynamic() || this.objects.some((o) => o.id === id))
              continue;
            const q = {
                x: b.getPosition().x * 120,
                y: b.getPosition().y * 120,
              },
              s = p.facing === "left" ? -1 : 1;
            if (p.part === "fan") {
              let v = wind(
                (q.x - p.x) * s,
                q.y - p.y,
                p.knobs?.strength ?? 1,
                p.knobs?.tilt ?? 0,
                b.getMass(),
              );
              if (v) b.applyForceToCenter(vector(v * s * 2, -gravity), true);
            } else if (distance(p, q) < 75 && b.getLinearVelocity().y >= 0) {
              let a = launch(
                p.knobs?.tension ?? 1,
                p.knobs?.angle ?? 0,
                b.getMass(),
                s,
              );
              b.setLinearVelocity(vector(a.vx, a.vy));
            }
          }
    this.phy.step();
    for (const o of this.objects) {
      if (!this.toys && o.type === "pressure_plate" && !this.active.has(o.id)) {
        const mass =
          this.parts.filter(
            (p) =>
              p.part === "lantern_weight" && distance(this.coord(p), o) <= 50,
          ).length * 3;
        if (pressed(mass)) {
          this.trigger(o);
          for (const q of this.parts)
            if (q.part === "lantern_weight" && distance(this.coord(q), o) <= 50)
              this.used.add(q.id!);
          this.events.push("plate");
        }
      }
    }
    this.fly();
    for (let p of this.people)
      if (!p.home && this.tick >= p.start) this.walk(p);
    if (flood) {
      for (const p of this.people)
        if (!p.home && p.start <= this.tick && p.y > this.sap + 8)
          this.lose("Swallowed by the sap", p);
    }
    if (this.objects.some((o) => o.fragileSleep && this.active.has(o.id)))
      this.lose("Pip woke the sleeping giant");
    this.tick++;
    if (this.home === this.people.length) this.status = "win";
  }
  walk(p: Walker) {
    const emit = (key: string) => {
      if (key === "spring" || key === "bellows") p.launchTick = this.tick;
      if (key === "turn") p.turnX = p.x;
      // Retain short reactions across render frames and reconstruct them on rewind.
      if (key === "turn" || key === "land" || key === "bumble_press") {
        p.reactionTick = this.tick;
        p.reaction =
          p.type === "bumble"
            ? key === "bumble_press"
              ? "press"
              : "idle"
            : key === "turn"
              ? "bump"
              : "land";
      }
      if (key === "lost" && !this.failure)
        this.failure = {
          index: p.index,
          reason: yReason(p, this.objects),
          x: p.x,
          y: p.y,
          tick: this.tick,
          closest: this.closest(p),
        };
      this.events.push(key + ":" + p.index);
    };
    if (this.toys?.walk(p)) return;
    if (this.tick === p.start) emit("spawn");
    if (p.tube) {
      let t = (this.tick - p.entry) / HZ,
        path = p.tube.path!;
      if (t < 0.75) {
        let a = t / 0.75;
        p.x = p.origin[0] * (1 - a) + path[0][0] * a;
        p.y = p.origin[1] * (1 - a) + path[0][1] * a - flight(a);
      } else {
        [p.x, p.y] = sample(path, Math.min(1, t - 0.75));
        if (t === 0.75) emit("tube");
        if (t === 1.25)
          for (let o of this.objects)
            if (o.type === "moth_jar" && o.auto === p.tube.id) this.release(o);
        if (t >= 1.75) {
          p.tube = null;
          p.air = true;
          p.top = p.y;
          p.vx = 0;
          p.vy = 0;
        }
      }
      return;
    }
    if (!p.air && (this.tick - p.start) % 240 === 120) emit("breath");
    let blocked = false,
      stop = false;
    for (const o of this.objects) {
      if (o.type === "burrow" && accepts(p, o, p.color)) {
        p.home = true;
        p.homeTick = this.tick;
        emit(p.mass === 3 ? "bumble_home" : "home");
        return;
      }
      if (o.type === "thorns" && danger(p, o)) {
        this.status = "fail";
        emit("lost");
        return;
      }
      if (
        o.type === "gate" &&
        !this.active.has(o.id) &&
        blocks(p, o) &&
        p.dir * (o.x - p.x) >= 0
      )
        blocked = true;
      if (
        !this.toys &&
        o.type === "pressure_plate" &&
        distance(p, o) < 50 &&
        pressed(p.mass) &&
        !this.active.has(o.id)
      ) {
        this.trigger(o);
        emit("plate");
        emit("bumble_press");
      }
      if (
        o.type === "dark_zone" &&
        inside(p, o) &&
        !this.toys?.lit(p) &&
        !this.parts.some(
          (q) =>
            q.part === "glow_mushroom" &&
            lit(p, q, q.knobs?.radius) &&
            this.used.add(q.id!),
        )
      )
        stop = true;
      if (
        o.type === "log" &&
        o.wait &&
        this.progress < 1 &&
        o.landing &&
        p.x >= o.landing[0] - (o.width ?? 600) / 2 - 36 - p.index * 82
      )
        stop = true;
      if (
        o.type === "bellows" &&
        o.target &&
        this.objects.some((t) => t.type === "tube" && t.id === o.target) &&
        distance(o, p) < 37 &&
        p.used !== o.id
      ) {
        p.tube = this.objects.find((a) => a.id === o.target)!;
        p.used = o.id;
        p.origin = [p.x, p.y];
        p.entry = this.tick;
        emit("bellows");
        return;
      }
    }
    if (!p.air && this.toys?.waitingOnRaft(p)) stop = true;
    if (stop && !p.air) {
      if (!p.waiting) emit("wait");
      p.waiting = true;
      return;
    }
    p.waiting = false;
    if (!p.air) {
      p.vx = walking(p.dir, blocked);
      if (blocked) {
        p.dir *= -1;
        emit("turn");
      }
    }
    let windY: number | undefined;
    if (this.toys && !p.air) p.vx += this.toys.speed(p);
    for (const q of this.toys
      ? this.toys.nodes
          .filter((n) => ["fan", "spring"].includes(n.type))
          .map((n) => ({ ...n, part: n.type }))
      : this.parts) {
      let k = q.knobs ?? {},
        sign = q.facing === "left" ? -1 : 1;
      if (
        q.part === "spring" &&
        Math.abs(q.x - p.x) < 49 &&
        p.y <= q.y + 12 &&
        p.y + p.vy / HZ >= q.y - 46 &&
        p.vy >= 0 &&
        p.used !== q.id
      ) {
        Object.assign(p, launch(k.tension ?? 1, k.angle ?? 0, p.mass, sign));
        p.used = q.id!;
        p.air = true;
        p.top = p.y;
        this.used.add(q.id!);
        emit("spring");
        emit("whee");
      }
      if (q.part === "fan") {
        let v = wind(
          (p.x - q.x) * sign,
          p.y - q.y,
          k.strength ?? 1,
          k.tilt ?? 0,
          p.mass,
        );
        if (v) {
          if (p.used !== q.id) {
            emit("fan");
            emit("whee");
            p.used = q.id!;
          }
          this.used.add(q.id!);
          p.vx = v * sign;
          windY = v * Math.tan(((k.tilt ?? 0) * Math.PI) / 180);
        }
      }
    }
    let x = p.x + p.vx / HZ;
    p.vy = windY ?? p.vy + gravity / HZ;
    let y = p.y + p.vy / HZ,
      floor = Infinity,
      wall = false;
    // Resolve the actual motion after all impulses, before sampling the floor.
    if (x < 0 || x > 1920) {
      p.dir = x < 0 ? 1 : -1;
      p.vx = p.dir * 120;
      x = clamp(x, 0, 1920);
      emit("turn");
    }
    for (const o of this.objects) {
      if (o.type !== "gate" || this.active.has(o.id)) continue;
      const sign = Math.sign(x - p.x);
      if (!sign || (o.x - p.x) * sign < 0 || (o.x - x) * sign > 25) continue;
      if (
        Math.min(p.y, y) > o.y + 10 ||
        Math.max(p.y, y) <= o.y - (o.height ?? 300)
      )
        continue;
      x = p.x;
      p.vx = 0;
      if (p.dir === sign) {
        p.dir = -sign;
        emit("turn");
      }
      if (windY !== undefined && !p.air) p.waiting = true;
    }
    const edge = (a: Point, b: Point) => {
      if (Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0])) {
        let cross = surface([a[1], a[0]], [b[1], b[0]], p.y - 16);
        if (
          (cross - p.x) * Math.sign(p.vx) > 0 &&
          (cross - x) * Math.sign(p.vx) <= 0
        )
          wall = true;
        return;
      }
      let z = surface(a, b, x);
      if (
        z >= p.y - (p.air ? 0.001 : 25) &&
        z <= y + (p.air ? 0 : 4) &&
        p.vy >= 0
      )
        floor = Math.min(floor, z);
    };
    for (let t of this.level.terrain)
      t.points.forEach((v, i) => edge(v, t.points[(i + 1) % t.points.length]));
    this.toys?.floors(p, edge);
    for (const q of [...this.parts, ...this.objects]) {
      let kind = "part" in q ? q.part : q.type;
      if (kind === "log" && this.progress === 1 && this.log === q) {
        let [u, v] = this.log.landing!,
          w = this.log.width ?? 600;
        edge([u - w / 2, v], [u + w / 2, v]);
        continue;
      }
      if (!["plank", "seesaw"].includes(kind) || this.broken.has(q.id!))
        continue;
      let { x: cx, y: cy, angle } = this.coord(q),
        w = width({ ...q, type: kind, id: q.id! }) / 2,
        dx = w * Math.cos(angle),
        dy = w * Math.sin(angle);
      if (Math.abs(cx - p.x) < w && Math.abs(cy - p.y) < 35) {
        this.used.add(q.id!);
        if ("part" in q && q.fragile && p.mass === 3) {
          this.broken.add(q.id!);
          this.phy.world.destroyBody(this.phy.bodies.get(q.id!)!);
          continue;
        }
        if (kind === "seesaw")
          this.phy.bodies
            .get(q.id!)!
            .applyTorque(torque(p.x - cx, p.mass) * 10, true);
      }
      edge([cx - dx, cy - dy - 10], [cx + dx, cy + dy - 10]);
    }
    if (wall) {
      p.dir *= -1;
      p.vx = p.dir * 120;
      x = p.x;
      emit("turn");
    }
    if (floor !== Infinity) {
      if (p.air && floor - p.top > 360.0001) {
        this.status = "fail";
        emit("lost");
      } else if (p.air) {
        this.toys?.landings.push({ x, y: floor });
        emit("land");
      }
      y = floor;
      p.air = false;
      p.vy = 0;
      p.top = y;
    } else {
      if (!p.air && windY === undefined) {
        emit("danger");
        emit("fall");
      }
      p.air = true;
      p.top = Math.min(p.top, y);
    }
    // Each half-cycle ends on one foot contact. Never step in air or mid-reaction.
    if (!p.air && !p.waiting && this.tick - p.reactionTick >= 32) {
      const stride = p.stride + Math.abs(x - p.x) / (p.mass === 3 ? 21 : 15);
      if (Math.floor(stride / 2) > Math.floor(p.stride / 2))
        emit(p.mass === 3 ? "bumble_walk" : "walk");
      p.stride = stride;
    }
    p.x = x;
    p.y = y;
    if (y > 1100) {
      this.status = "fail";
      emit("lost");
    }
  }
  snapshot() {
    return JSON.stringify([
      this.tick,
      this.status,
      this.people,
      this.objects,
      this.pip,
      this.owner,
      this.move,
      this.lift,
      this.approaching,
      [...this.active],
      [...this.broken],
      this.phy.snapshot(),
      this.toys?.snapshot(),
      ...(this.level.flood ? [this.sap, this.drainAt] : []),
    ]);
  }
}
