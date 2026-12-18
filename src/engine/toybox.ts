import { RopeJoint, Body, Circle, RevoluteJoint, Vec2 } from "planck";
import type { Sim, Walker } from "./sim";
import type { Fixture, Point, XY, Tap } from "./types";
import { vector, gravity, HZ } from "./physics";
import { loose, spawnBody } from "../parts/loose";
import { wind } from "../parts/fan";
import { launch } from "../parts/spring";
import { full } from "../parts/bucket";
import { buoyancy } from "../parts/balloon";
import { spin } from "../parts/windmill";
import { linked } from "../parts/drive_band";
import { reverse } from "../parts/gear";
import { belt } from "../parts/conveyor";
import { shut } from "../parts/trapdoor";
import { spout } from "../parts/funnel";
import { stuck } from "../parts/sticky_sap";
import { glide } from "../parts/leaf_glider";
import { spilled } from "../parts/ember_lantern";
import { burnDistance } from "../parts/fuse_vine";
import { toggle } from "../parts/button";
import { shot, powerTo } from "../parts/slingshot_flower";
import { reflect } from "../parts/bouncy_cap";
import { snaps } from "../parts/brittle_branch";
import { solid } from "../parts/shadow_moss";
import { silence } from "../parts/music_box";
import { held } from "../parts/light_button";
import { stay } from "../parts/perch";
import { deck } from "../parts/raft";
import { ferryX } from "../parts/leaf_ferry";
import { dispense } from "./hatch";
import { lowered } from "./drawbridge";
import { exitTime } from "./hollow_log";
import { scissors } from "../creatures/snip";
import { chase } from "../creatures/nutkin";
import { wakes } from "../creatures/hoot";
import { shellWeight } from "../creatures/shelly";
import { leap } from "../creatures/croak";
export const critters = ["snip", "nutkin", "hoot", "shelly", "croak"];
const surfaces = [
  "shadow_moss",
  "brittle_branch",
  "trapdoor",
  "drawbridge",
  "perch",
  "conveyor",
  "leaf_ferry",
  "raft",
];
const contactTypes = new Set([
  ...surfaces,
  "button",
  "pressure_plate",
  "light_button",
  "bucket",
  "moth_jar",
  "music_box",
  "seesaw",
  "bellows",
  "sticky_sap",
  "fan",
  "leaf_glider",
  "funnel",
  "hollow_log",
  "spring",
  "bouncy_cap",
  "slingshot_flower",
]);
export const mechanisms = [
  ...surfaces,
  "bucket",
  "balloon",
  "windmill",
  "gear",
  "drive_band",
  "funnel",
  "sticky_sap",
  "leaf_glider",
  "ember_lantern",
  "fuse_vine",
  "button",
  "light_button",
  "slingshot_flower",
  "bouncy_cap",
  "music_box",
  "hatch",
  "hollow_log",
];
const mobile = [
  "lantern_weight",
  "ember_lantern",
  "balloon",
  "bucket",
  "crate",
  "snip",
  "shelly",
  "croak",
];
export const isToy = (type: string) =>
  !!loose[type] || critters.includes(type) || mechanisms.includes(type);
const distance = (p: XY, q: XY) => Math.hypot(p.x - q.x, p.y - q.y);
const dir = (o: Fixture) => (o.facing === "left" ? -1 : 1);
const radians = (o: Fixture) =>
  ((o.knobs?.rotation ?? o.rotation ?? 0) * Math.PI) / 180;
export const width = (o: Fixture) =>
  o.width ??
  (o.knobs?.length ??
    o.knobs?.width ??
    (o.type === "seesaw" ? 3 : o.type === "plank" ? 1 : 2)) * 120;
function point(a: XY, b: XY, p: XY) {
  const x = b.x - a.x,
    y = b.y - a.y;
  const u = Math.max(
    0,
    Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1)),
  );
  return { x: a.x + x * u, y: a.y + y * u };
}
export function lineDistance(pts: XY[], p: XY) {
  return Math.min(
    ...pts.slice(1).map((b, i) => distance(point(pts[i], b, p), p)),
  );
}
export function links(o: Fixture, nodes: Fixture[]) {
  return [o.from, o.via, o.to].flatMap((id) =>
    nodes.filter((n) => n.id === id),
  );
}
const radius = (o: Fixture) =>
  loose[o.type]?.radius ?? (o.type === "bucket" ? 48 : 30);
type Hit = {
  id: string;
  x: number;
  y: number;
  mass: number;
  vy: number;
  vx: number;
  r: number;
  body?: Body;
  walker?: Walker;
};
export class Toybox {
  nodes: Fixture[];
  balls: Fixture[] = [];
  used = new Set<string>();
  signals = new Map<string, boolean>();
  frozen = new Map<string, number>();
  times = new Map<string, number>();
  loads = new Map<string, number>();
  power = new Map<string, number>();
  wet = new Set<string>();
  last = new Set<string>();
  next = new Set<string>();
  hidden = new Set<string>();
  nudged = new Set<string>();
  impacts = new Map<string, number>();
  logs: string[] = [];
  landings: XY[] = [];
  transit = new Map<string, { exit: XY; end: number }>();
  holders = new Map<string, number>();
  // Each completed round trip releases one more walker in spawn order.
  returns = new Map<string, number>();
  riders = new Map<number, string>();
  serial = 0;
  constructor(public s: Sim) {
    this.nodes = [
      ...s.objects,
      ...s.parts.map((p) => ({ ...p, type: p.part, id: p.id! })),
    ];
    for (const o of this.nodes) this.create(o);
    s.phy.world.on("begin-contact", (contact) => {
      if (contact.getFixtureA().isSensor() || contact.getFixtureB().isSensor())
        return;
      const a = contact.getFixtureA().getBody(),
        b = contact.getFixtureB().getBody();
      const speed =
        Vec2.distance(a.getLinearVelocity(), b.getLinearVelocity()) * 120;
      for (const body of [a, b]) {
        const id = body.getUserData() as string;
        if (id)
          this.impacts.set(id, Math.max(speed, this.impacts.get(id) ?? 0));
        if (speed > 95 && body.isDynamic())
          this.landings.push({
            x: body.getPosition().x * 120,
            y: body.getPosition().y * 120,
          });
      }
    });
  }
  get tick() {
    return this.s.tick;
  }
  log(id: string, message: string) {
    this.used.add(id);
    if (this.logs.length < 300)
      this.logs.push((this.tick / HZ).toFixed(2) + "s " + id + " " + message);
  }
  node(id?: string) {
    return this.nodes.find((o) => o.id === id);
  }
  body(o: Fixture) {
    return this.s.phy.bodies.get(o.id);
  }
  at(o: Fixture) {
    return this.s.coord(o);
  }
  live(o: Fixture) {
    return !this.s.broken.has(o.id);
  }
  create(o: Fixture) {
    const ph = this.s.phy,
      t = o.type,
      k = o.id,
      a = radians(o);
    let b = this.body(o);
    if (loose[t]) b = spawnBody(ph, o);
    else if (t === "gate") {
      if (b) ph.world.destroyBody(b);
      const h = o.height ?? 300;
      b = ph.box(k, o.x, o.y - h / 2, 24, h);
    } else if (t === "seesaw" && !b) {
      b = ph.box(k, o.x, o.y + 10, width(o), 20, 2, o.rotation);
      const anchor = vector(o.x + ((o.knobs?.pivot ?? 0) * width(o)) / 2, o.y);
      ph.world.createJoint(
        new RevoluteJoint(
          { enableLimit: true, lowerAngle: -0.44, upperAngle: 0.44 },
          ph.world.createBody({ position: anchor }),
          b,
          anchor,
        ),
      );
    } else if (t === "plank" && !b)
      b = ph.box(
        k,
        o.x,
        o.y + 9,
        width(o),
        18,
        o.dynamic ? 1 : 0,
        (a * 180) / Math.PI,
      );
    else if (t === "lantern_weight" && !b) b = ph.box(k, o.x, o.y, 49, 60, 3);
    else if (t === "bucket" || t === "ember_lantern" || t === "balloon") {
      b = ph.box(
        k,
        o.x,
        o.y,
        t === "bucket" ? 104 : 46,
        t === "bucket" ? 14 : 56,
        1,
        o.rotation,
      );
      if (t === "bucket") b.setFixedRotation(true);
      if (t === "balloon") b.setLinearDamping(1.7);
    } else if (["snip", "shelly", "croak"].includes(t)) {
      b = ph.world.createDynamicBody({
        position: vector(o.x, o.y - 30),
        fixedRotation: true,
      });
      b.createFixture(new Circle(0.25), {
        density: (t === "croak" ? 2 : 1) / (Math.PI * 0.0625),
        friction: 0.8,
      });
      ph.bodies.set(k, b);
    } else if (surfaces.includes(t)) {
      b = ph.box(k, o.x, o.y + 9, width(o), 18, 0, (a * 180) / Math.PI);
      if (t === "leaf_ferry" || t === "raft") b.setKinematic();
    } else if (
      t === "glow_mushroom" &&
      this.nodes.some((n) => n.type === "rope" && [n.from, n.to].includes(k))
    )
      b = ph.box(k, o.x, o.y, 50, 52, 1);
    else if (!b && t !== "rope" && t !== "drive_band" && Number.isFinite(o.x)) {
      b = ph.box(k, o.x, o.y, 4, 4);
      b.getFixtureList()!.setSensor(true);
    }
    if (b) b.setUserData(k);
    if (
      b &&
      (loose[t] ||
        mobile.includes(t) ||
        (t === "glow_mushroom" && b.isDynamic()))
    )
      this.balls.push(o);
    if (o.type === "shadow_moss" || o.type === "drawbridge")
      b?.setActive(false);
  }
  spawn(o: Fixture, type: string, vx = 0, vy = 0) {
    if (!loose[type]) return;
    const n = { type, id: o.id + "#" + ++this.serial, x: o.x, y: o.y };
    this.nodes.push(n);
    this.create(n);
    this.body(n)!.setLinearVelocity(vector(vx, vy));
    if (o.type === "slingshot_flower") this.body(n)!.setLinearDamping(0);
    this.log(o.id, "released " + type);
  }
  cable(o: Fixture) {
    return links(o, this.nodes).map((n) => this.at(n));
  }
  cut(o: Fixture) {
    if (!this.live(o)) return;
    this.s.broken.add(o.id);
    this.s.events.push("cut");
    this.log(o.id, "cut");
    const joint = this.s.ropes.get(o.id);
    if (joint) {
      this.s.phy.world.destroyJoint(joint);
      this.s.ropes.delete(o.id);
    }
    for (const n of links(o, this.nodes)) {
      if (n.type === "leaf_ferry") this.hidden.add(n.id);
      if (n.type === "drawbridge" || n.type === "trapdoor")
        this.s.active.add(n.id);
      if (n.type === "moth_jar") this.s.release(n);
      this.body(n)?.setAwake(true);
    }
  }
  remove(o: Fixture) {
    if (!this.live(o)) return;
    for (const c of this.nodes)
      if (c.type === "rope" && [c.from, c.to, c.via].includes(o.id))
        this.cut(c);
    this.body(o)?.setActive(false);
    this.s.broken.add(o.id);
    this.log(o.id, "broke");
    this.s.events.push("crack");
  }
  input(t: Tap) {
    const n = this.node(t.target);
    if (!n) return;
    if (t.action === "cut" && n.type === "rope" && n.cuttable) {
      this.cut(n);
      return;
    }
    if (n.manual && (t.action === "aim" || t.action === "fire")) {
      if (
        t.aimAt ||
        t.angle === undefined ||
        t.power === undefined ||
        !n.load ||
        this.fired.has(n.id)
      )
        return;
      const angle = Math.max(0, Math.min(180, t.angle)),
        power = Math.max(0.25, Math.min(1.5, t.power));
      if (t.action === "aim" && t.at === "build" && n.manual === "build") {
        n.knobs = { ...n.knobs, angle, power };
        this.armed.add(n.id);
      }
      if (t.action === "fire" && t.at !== "build" && n.manual === "live") {
        const v = shot(angle, power);
        this.spawn(n, n.load, v.vx, v.vy);
        this.fired.add(n.id);
      }
      return;
    }
    if (t.at !== "build") return;
    if (t.action === "aim" && n.type === "slingshot_flower") {
      n.knobs = {
        ...n.knobs,
        angle: Math.min(180, Math.max(0, t.angle ?? 45)),
        power: t.aimAt
          ? powerTo(n, this.node(t.aimAt)!, t.angle ?? 45)
          : Math.min(1.5, Math.max(0.25, t.power ?? 1)),
      };
      return;
    }
    if (
      t.action === "nudge" &&
      loose[n.type] &&
      this.nudged.size < (this.s.level.nudges ?? 1) &&
      !this.nudged.has(n.id)
    ) {
      this.nudged.add(n.id);
      this.body(n)!.setLinearVelocity(
        vector(t.direction === -1 ? -240 : 240, 0),
      );
      this.log(n.id, "nudged");
    }
  }
  signal(o: Fixture, on: boolean) {
    if ((this.signals.get(o.id) ?? false) === on) return;
    this.signals.set(o.id, on);
    this.log(o.id, on ? "on" : "off");
    if (on) this.s.active.add(o.id);
    else this.s.active.delete(o.id);
    if (!o.target) return;
    const dest = this.node(o.target);
    if (on) {
      if (dest?.type === "moth_jar") this.s.release(dest);
      if (dest?.type === "bellows") this.gust(dest);
      if (dest?.type === "fuse_vine") this.ignite(dest);
      this.s.active.add(o.target);
    } else if (
      !this.nodes.some((n) => n.target === o.target && this.s.active.has(n.id))
    )
      this.s.active.delete(o.target);
  }
  launch(h: Hit, vx: number, vy: number, source: Fixture) {
    if (h.body) {
      if (source.type === "slingshot_flower" && loose[this.node(h.id)!.type])
        h.body.setLinearDamping(0);
      h.body.setLinearVelocity(vector(vx, vy));
    }
    if (h.walker)
      Object.assign(h.walker, {
        vx,
        vy,
        air: true,
        top: h.y,
        launchTick: this.tick,
        used: source.id,
        waiting: false,
      });
    this.log(source.id, "launched " + h.id);
  }
  lit(p: XY) {
    const pip = this.s.pip;
    if (pip && !pip.home && distance(pip, p) < 140) return true;
    const source = this.nodes.find(
      (n) =>
        this.live(n) &&
        ([
          "glow_mushroom",
          "lantern_weight",
          "light",
          "balloon",
          "wick_light",
        ].includes(n.type) ||
          n.id === this.s.owner) &&
        solid(
          distance(this.at(n), p),
          120 * (n.knobs?.radius ?? (n.type === "lantern_weight" ? 1.5 : 2)),
        ),
    );
    if (source) this.used.add(source.id);
    return !!source;
  }
  hits() {
    const all: Hit[] = [];
    for (const n of this.balls) {
      const b = this.body(n)!;
      if (!b.isActive() || this.transit.has(n.id)) continue;
      const { x, y } = this.at(n),
        v = b.getLinearVelocity();
      all.push({
        x,
        y,
        vx: v.x * 120,
        vy: v.y * 120,
        r: radius(n),
        id: n.id,
        mass: b.getMass(),
        body: b,
      });
    }
    for (const p of this.s.people)
      if (!p.home && p.start <= this.tick && !this.transit.has("@" + p.index))
        all.push({
          x: p.x,
          y: p.y,
          r: 0,
          vx: p.vx,
          vy: p.vy,
          mass: p.mass,
          walker: p,
          id: "@" + p.index,
        });
    return all;
  }
  gust(o: Fixture, burst = false) {
    const p = this.at(o),
      d = dir(o);
    for (const h of this.hits()) {
      const r = distance(p, h),
        dx = (h.x - p.x) * d;
      if (
        h.id === o.id ||
        h.mass >= 3 ||
        !(burst ? r <= 240 : dx >= -45 && dx < 650 && Math.abs(h.y - p.y) < 165)
      )
        continue;
      this.launch(
        h,
        burst ? Math.sign(h.x - p.x) * 530 : d * 660,
        burst ? Math.min(-190, ((h.y - p.y) * 530) / (r || 1)) : -370,
        o,
      );
    }
    for (const m of this.nodes)
      if (
        m.type === "windmill" &&
        (burst
          ? distance(p, m) <= 240
          : (m.x - p.x) * d >= 0 &&
            (m.x - p.x) * d < 650 &&
            Math.abs(m.y - p.y) < 165)
      )
        this.times.set(m.id, this.tick + 240);
    for (const jar of this.s.objects)
      if (jar.type === "moth_jar" && distance(p, jar) < (burst ? 240 : 440))
        this.s.release(jar);
    this.s.events.push("bellows");
    this.log(o.id, burst ? "spore burst" : "gust");
  }
  ignite(o: Fixture) {
    if (this.wet.has(o.id) || this.times.has(o.id)) return;
    this.times.set(o.id, this.tick);
    this.log(o.id, "ignited");
  }
  flame(p: XY) {
    for (const n of this.nodes) {
      if (!this.live(n)) continue;
      if (n.type === "rope" && lineDistance(this.cable(n), p) < 30) this.cut(n);
      if (distance(this.at(n), p) > 52) continue;
      if (n.type === "balloon") this.remove(n);
      if (n.type === "fuse_vine") this.ignite(n);
    }
  }
  fuse(o: Fixture) {
    const elapsed = this.tick - (this.times.get(o.id) ?? Infinity);
    if (elapsed < 0 || this.wet.has(o.id) || !this.live(o)) return;
    const length = width(o),
      d = Math.min(length, burnDistance(elapsed));
    return {
      x: o.x + d * Math.cos(radians(o)),
      y: o.y + d * Math.sin(radians(o)),
      done: d >= length,
    };
  }
  // Resolve sources before consumers so JSON order doesn't add a tick per gear.
  motors(preview = false) {
    this.power.clear();
    const queue: Fixture[] = [];
    for (const n of this.nodes) {
      if (!this.live(n) || (this.frozen.get(n.id) ?? 0) > this.tick) continue;
      let speed = 0;
      if (n.type === "windmill") {
        for (const f of this.nodes)
          if (
            f.type === "fan" &&
            wind(
              (n.x - f.x) * dir(f),
              n.y - f.y,
              f.knobs?.strength ?? 1,
              f.knobs?.tilt ?? 0,
              1,
            )
          ) {
            speed = dir(f);
            if (!preview) this.used.add(f.id);
          }
        speed ||= spin(dir(n), this.times.get(n.id) ?? 0, this.tick);
      } else if (n.type === "nutkin") {
        const food = this.balls
          .filter(
            (a) =>
              a.type === "acorn" && this.live(a) && this.body(a)?.isActive(),
          )
          .sort((a, b) => distance(this.at(a), n) - distance(this.at(b), n))[0];
        if (food) {
          const p = this.at(food);
          let visible = true;
          this.s.phy.world.rayCast(
            vector(n.x, n.y),
            vector(p.x, p.y),
            (fixture) => {
              const body = fixture.getBody();
              if (
                !fixture.isSensor() &&
                body.isStatic() &&
                body !== this.body(n)
              ) {
                visible = false;
                return 0;
              }
              return 1;
            },
          );
          if (visible) speed = chase(p.x - n.x, distance(n, p));
        }
      } else if (n.type === "conveyor" && this.s.active.has(n.id)) speed = 1;
      if (speed) {
        this.power.set(n.id, speed);
        queue.push(n);
      }
    }
    for (const n of queue) {
      if (!preview) this.used.add(n.id);
      for (const c of this.nodes)
        if (c.type === "drive_band" && this.live(c)) {
          const other = this.node(n.id === c.from ? c.to : c.from);
          if (
            !other ||
            this.power.has(other.id) ||
            !linked(n.id, other.id, c.from, c.to)
          )
            continue;
          const speed = this.power.get(n.id)!;
          this.power.set(
            other.id,
            other.type === "gear" ? reverse(speed) : speed,
          );
          queue.push(other);
          if (!preview) this.used.add(c.id);
        }
    }
    if (preview) return;
    for (const n of this.nodes)
      if (
        ["gear", "nutkin", "windmill", "conveyor"].includes(n.type) &&
        n.target
      )
        this.signal(n, this.power.has(n.id));
  }
  critter(n: Fixture, hits: Hit[]) {
    const t = n.type,
      k = n.id,
      p = this.at(n),
      b = this.body(n)!;
    if ((this.frozen.get(k) ?? 0) > this.tick) {
      if (b.isDynamic()) {
        b.setLinearVelocity(vector(0, 0));
        b.setGravityScale(0);
      }
      return;
    }
    if (b.isDynamic()) b.setGravityScale(1);
    if (t === "hoot" && wakes(this.lit(n), this.times.has(k))) {
      this.times.set(k, this.tick);
      this.gust(n);
    }
    if (t === "snip") {
      for (const c of this.nodes) {
        if (
          c.type === "rope" &&
          this.live(c) &&
          scissors(
            lineDistance(this.cable(c), { x: p.x + dir(n) * 30, y: p.y }),
            0,
          )
        )
          this.cut(c);
        if (c.type === "balloon" && distance(p, this.at(c)) < 65)
          this.remove(c);
      }
    }
    const v = b.getLinearVelocity();
    if (t === "shelly") {
      const touched = hits.some(
        (h) =>
          h.id !== k &&
          distance(p, { x: h.x, y: h.y - (h.walker ? 25 : 0) }) < h.r + 46,
      );
      if (
        !this.hidden.has(k) &&
        (touched || (this.impacts.get(k) ?? 0) > 300)
      ) {
        this.hidden.add(k);
        this.times.set(k, this.tick);
        b.setFixedRotation(false);
        b.setLinearVelocity(vector(dir(n) * 185, v.y * 120));
        this.log(k, "hid");
      } else if (
        this.hidden.has(k) &&
        !touched &&
        v.length() < 0.1 &&
        this.tick - (this.times.get(k) ?? 0) > 75
      ) {
        this.hidden.delete(k);
        b.setFixedRotation(true);
        b.setAngle(0);
      }
      if (Math.abs(b.getMass() - shellWeight(this.hidden.has(k))) > 0.01) {
        b.getFixtureList()!.setDensity(
          shellWeight(this.hidden.has(k)) / (Math.PI * 0.0625),
        );
        b.resetMassData();
      }
      b.setLinearDamping(this.hidden.has(k) ? 1 : 0);
    }
    if (
      (t === "snip" || t === "shelly") &&
      !this.hidden.has(k) &&
      Math.abs(v.y) < 0.2
    ) {
      let wall = false;
      for (let edge = b.getContactList(); edge; edge = edge.next)
        if (
          edge.contact.isTouching() &&
          Math.abs(edge.contact.getWorldManifold(null)?.normal.x ?? 0) > 0.75
        )
          wall = true;
      if (
        (wall || (p.x <= 30 && dir(n) < 0) || (p.x >= 1890 && dir(n) > 0)) &&
        (this.times.get(k + ":turn") ?? 0) <= this.tick
      ) {
        n.facing = dir(n) > 0 ? "left" : "right";
        this.times.set(k + ":turn", this.tick + 24);
      }
      b.setLinearVelocity(
        vector(dir(n) * (t === "snip" ? 105 : 44), v.y * 120),
      );
    }
    if (
      t === "croak" &&
      this.landings.some((q) => distance(q, p) < 240 && distance(q, p) > 2) &&
      (this.times.get(k) ?? 0) <= this.tick
    ) {
      const u = leap(dir(n));
      b.setLinearVelocity(vector(u.vx, u.vy));
      this.times.set(k, this.tick + 180);
      this.log(k, "leapt");
    }
  }
  armed = new Set<string>();
  fired = new Set<string>();
  docked = new Set<string>();
  waitingOnRaft(p: Walker) {
    return this.nodes.some(
      (n) =>
        n.type === "raft" &&
        n.landing &&
        !this.docked.has(n.id) &&
        Math.abs(p.y - this.at(n).y + 9) < 2 &&
        Math.abs(p.x - n.x) <= width(n) / 2 &&
        (p.x - n.x) * p.dir >= width(n) / 2 - 52 - 86 * p.index,
    );
  }
  private float(o: Fixture, b: Body) {
    if (this.docked.has(o.id)) return;
    const prev = this.at(o).y - 9,
      dock = o.landing?.[1];
    let next = deck(o.y, this.s.sap, dock);
    if (dock !== undefined && (this.times.has(o.id) || next <= dock + 90)) {
      if (!this.times.has(o.id)) {
        this.times.set(o.id, this.tick);
        this.log(o.id, "caught the rail");
        this.s.events.push("plate");
      }
      next = Math.max(dock, prev - 2);
    }
    if (
      this.s.drainAt !== undefined &&
      this.s.people.some(
        (p) =>
          !p.home &&
          Math.abs(p.x - o.x) < width(o) / 2 &&
          Math.abs(p.y - prev) < 2,
      ) &&
      dock !== undefined &&
      !this.times.has(o.id) &&
      this.tick - this.s.drainAt >= 60
    )
      this.s.lose("The raft missed the catch");

    if (next === o.landing?.[1]) {
      this.docked.add(o.id);
      this.log(o.id, "docked");
    }
    if (next === prev) return;
    if (next < o.y && !this.used.has(o.id)) this.log(o.id, "floats on the sap");
    b.setPosition(vector(o.x, next + 9));
    for (const p of this.s.people)
      if (
        !p.home &&
        !p.air &&
        Math.abs(p.x - o.x) <= width(o) / 2 &&
        Math.abs(p.y - prev) < 2
      ) {
        p.y = next;
        p.top = next;
      }
  }
  before() {
    for (const n of this.nodes)
      if (n.type === "raft") this.float(n, this.body(n)!);
    const s = this.s;
    this.next.clear();
    for (const [id, t] of this.transit)
      if (t.end <= this.tick) {
        const b = s.phy.bodies.get(id);
        if (b) {
          b.setPosition(vector(t.exit.x, t.exit.y));
          b.setActive(true);
          b.setLinearVelocity(vector(150, 0));
        } else
          Object.assign(s.people[Number(id.slice(1))], t.exit, {
            top: t.exit.y,
          });
        this.transit.delete(id);
      }
    const hits = this.hits();
    for (const o of this.nodes) {
      if (!this.live(o)) continue;
      const k = o.id,
        t = o.type,
        b = this.body(o),
        p = this.at(o);
      if (t === "dewdrop")
        for (const q of this.nodes) {
          if (!["fuse_vine", "ember_lantern", "sticky_sap"].includes(q.type))
            continue;
          if (
            distance(p, this.fuse(q) ?? this.at(q)) < 70 ||
            (q.type === "sticky_sap" &&
              Math.abs(p.x - q.x) < width(q) / 2 &&
              Math.abs(p.y - q.y) < 55)
          ) {
            this.wet.add(q.id);
            this.log(k, "washed " + q.id);
            this.remove(o);
            break;
          }
        }
      if (t === "balloon") {
        if ((this.impacts.get(k) ?? 0) >= 440) {
          this.remove(o);
          continue;
        }
        b!.applyForceToCenter(
          vector(0, -gravity * buoyancy(o.knobs?.lift)),
          true,
        );
        if (
          this.nodes.some(
            (n) =>
              ["thorns", "brittle_branch"].includes(n.type) &&
              Math.abs(n.y - p.y) < 65 &&
              Math.abs(n.x - p.x) < (n.width ?? 120) / 2 + 30,
          )
        )
          this.remove(o);
      }
      if (t === "ember_lantern" && (this.impacts.get(k) ?? 0) >= 440)
        for (const c of this.nodes)
          if (c.type === "rope" && [c.from, c.to].includes(k)) this.cut(c);
      if (loose[t] && this.impacts.has(k)) b!.setLinearDamping(loose[t].drag);
      if (t === "puffball" && (this.impacts.get(k) ?? 0) >= 440) {
        this.gust(o, true);
        this.remove(o);
      }
      if (
        t === "ember_lantern" &&
        !this.wet.has(k) &&
        (spilled(p.angle, p.y - o.y) || this.times.has(k))
      ) {
        this.ignite(o);
        this.flame(p);
      }
      if (t === "fuse_vine") {
        const tip = this.fuse(o);
        if (tip) {
          this.flame(tip);
          if (tip.done) {
            const other = this.node(o.target);
            if (other?.type === "rope") this.cut(other);
            else this.signal(o, true);
            this.remove(o);
          }
        }
      }
      if (
        t === "slingshot_flower" &&
        this.tick === 0 &&
        o.load &&
        (!o.manual || this.armed.has(k))
      ) {
        this.fired.add(k);
        const v = shot(o.knobs?.angle, o.knobs?.power);
        this.spawn(o, o.load, v.vx, v.vy);
      }
      if (t === "hatch" && (s.active.has(k) || o.auto === "play")) {
        if (!this.times.has(k)) this.times.set(k, this.tick);
        if (dispense(this.tick - this.times.get(k)!, o.count ?? 1))
          this.spawn(o, o.load ?? "seed", this.serial % 2 ? 54 : -54, 10);
      }
      if (t === "rope") {
        const ends = links(o, this.nodes);
        const pull = ends.some(
          (a) =>
            (this.loads.get(a.id) ?? 0) >= (a.threshold ?? 1) ||
            (this.at(a).y - a.y > 40 && a.type !== "bucket"),
        );
        const pulled = this.signals.get(k);
        this.signals.set(k, pull);
        // As the bridge lowers, pay out one cell of cable on the bucket side.
        const bucket = ends.find((e) => e.type === "bucket");
        const bridge = ends.find(
          (e) => e.type === "drawbridge" || (e.type === "gate" && e.eyelet),
        );
        const joint = s.ropes.get(k);
        if (pull && !pulled && joint && bucket && bridge) {
          const anchor = this.body(this.node(o.via) ?? bridge)!,
            load = this.body(bucket)!;
          s.phy.world.destroyJoint(joint);
          const tether = new RopeJoint({
            bodyA: s.phy.world.createBody({ position: anchor.getPosition() }),
            bodyB: load,
            localAnchorA: vector(0, 0),
            localAnchorB: vector(0, 0),
            maxLength:
              Vec2.distance(anchor.getPosition(), load.getPosition()) + 1,
          });
          s.phy.world.createJoint(tether);
          s.ropes.set(k, tether);
        }
        for (const e of ends)
          if (["trapdoor", "drawbridge", "gate"].includes(e.type)) {
            if (pull) {
              s.active.add(e.id);
              this.used.add(k);
            } else if (
              pulled &&
              !this.nodes.some(
                (n) => n.target === e.id && this.signals.get(n.id),
              )
            )
              s.active.delete(e.id);
          }
        if (ends.some((e) => e.type === "trapdoor" && s.active.has(e.id)))
          this.cut(o);
      }
      if (t === "gate") b?.setActive(!s.active.has(k));
    }
    for (const n of this.nodes)
      if (this.live(n) && critters.includes(n.type)) this.critter(n, hits);
    this.landings = [];
    this.motors();
    for (const n of this.nodes)
      if (contactTypes.has(n.type) && this.live(n)) this.contact(n, hits);
    this.impacts.clear();
    [this.last, this.next] = [this.next, this.last];
  }
  contact(o: Fixture, hits: Hit[]) {
    const s = this.s,
      k = o.id,
      t = o.type,
      b = this.body(o),
      p = this.at(o),
      w = width(o);
    const cx = t === "gate" ? o.x : p.x,
      cy = surfaces.includes(t) ? p.y - 9 : p.y;
    const near = hits.filter(
      (h) =>
        h.id !== k && h.body?.isActive() !== false && !this.transit.has(h.id),
    );
    const on = near.filter(
      (h) =>
        Math.abs(h.x - cx) < w / 2 + 6 &&
        Math.abs(h.y + h.r - (cy + (h.x - cx) * Math.tan(p.angle))) < 26,
    );
    const mass = on.reduce((sum, h) => sum + h.mass, 0);
    const touching = near.filter((h) => distance(p, h) < h.r + 50);
    const key = (h: Hit) => k + "|" + h.id;
    const first = (h: Hit) => {
      this.next.add(key(h));
      return !this.last.has(key(h));
    };
    if (t === "button") {
      const down = touching.length > 0,
        was = this.last.has(k);
      if (down) this.next.add(k);
      this.signal(o, toggle(!!this.signals.get(k), down, was));
    }
    if (t === "pressure_plate" || t === "light_button" || t === "perch") {
      const weights = on.filter(
        (h) => Math.abs(h.x - cx) < (o.width ?? 144) / 2,
      );
      for (const h of weights) this.used.add(h.id);
      const total = weights.reduce((a, h) => a + h.mass, 0);
      this.signal(
        o,
        t === "pressure_plate" ? total >= (o.threshold ?? 3) : held(total),
      );
    }
    if (t === "bucket") {
      for (const h of near)
        if (
          h.body &&
          Math.abs(h.x - cx) < 54 &&
          h.y < cy &&
          h.y >= cy - 85 &&
          h.vy >= -1 &&
          loose[this.node(h.id)!.type]
        ) {
          const value = (this.loads.get(k) ?? 0) + Math.round(h.mass);
          this.loads.set(k, value);
          this.remove(this.node(h.id)!);
          b!.getFixtureList()!.setDensity(((value + 1) * 14400) / (104 * 14));
          b!.resetMassData();
          b!.setAwake(true);
          this.log(k, "weight " + value + " of " + (o.threshold ?? 1));
          this.signal(o, full(value, o.threshold));
        }
    }
    if (
      t === "moth_jar" &&
      !s.active.has(k) &&
      touching.some((h) => h.body && Math.hypot(h.vx, h.vy) > 180)
    )
      s.release(o);
    if (t === "music_box" && touching.some((h) => first(h))) {
      for (const a of this.nodes)
        if (critters.includes(a.type) && distance(this.at(a), p) <= 480)
          this.frozen.set(a.id, silence(this.tick));
      this.log(k, "plays for 5s");
      s.events.push("star");
    }
    if (t === "seesaw") {
      const pivot = o.x + ((o.knobs?.pivot ?? 0) * w) / 2;
      for (const h of on) {
        if (!first(h)) continue;
        const side = Math.sign(h.x - pivot);
        for (const q of on)
          if ((q.x - pivot) * side < 0) {
            const speed = Math.min(
              1180,
              (590 + 125 * h.mass + Math.max(0, h.vy) * 0.38) /
                Math.sqrt(q.mass),
            );
            this.launch(q, -side * speed * 0.56, -speed, o);
            this.next.add(key(q));
          }
        if (o.target) this.signal(o, true);
      }
    }
    if (t === "brittle_branch" && snaps(mass, this.impacts.get(k) ?? 0)) {
      this.signal(o, true);
      this.remove(o);
      return;
    }
    if (t === "shadow_moss") b?.setActive(this.lit(o));
    if (t === "drawbridge") b?.setActive(lowered(s.active.has(k), false));
    if (t === "trapdoor") b?.setActive(shut(s.active.has(k)));
    if (t === "perch")
      b?.setActive(
        !this.nodes.some((a) => a.target === k && s.active.has(a.id)),
      );
    if (t === "leaf_ferry" && b) this.ferry(o, b, on);
    if (t === "conveyor") {
      const speed = belt(dir(o), this.power.get(k) ?? 0);
      for (const h of on)
        if (h.body && speed) h.body.setLinearVelocity(vector(speed, h.vy));
    }
    if (
      t === "bellows" &&
      touching.some((h) => first(h) && (!h.walker || !o.target))
    )
      this.gust(o);
    if (t === "sticky_sap" && !this.wet.has(k))
      for (const h of on)
        if (h.body && stuck(false, h.vx)) {
          h.body.setLinearVelocity(vector(0, 0));
          h.body.setAngularVelocity(0);
          this.used.add(k);
        }
    for (const h of near) {
      if (t === "fan" && h.body) {
        const v = wind(
          (h.x - o.x) * dir(o),
          h.y - o.y,
          o.knobs?.strength ?? 1,
          o.knobs?.tilt ?? 0,
          h.mass,
        );
        if (v) {
          this.used.add(k);
          h.body.setLinearVelocity(
            vector(
              dir(o) * v,
              v * Math.tan(((o.knobs?.tilt ?? 0) * Math.PI) / 180),
            ),
          );
        }
      }
      if (
        t === "leaf_glider" &&
        Math.abs(h.x - cx) < w / 2 &&
        h.y >= cy - 35 &&
        h.y < cy + 360
      ) {
        if (h.body) h.body.setLinearVelocity(vector(h.vx, glide(h.vy)));
        if (h.walker && h.vy > 0) {
          h.walker.vy = glide(h.vy);
          h.walker.top = h.y;
        }
      }
      if (
        t === "funnel" &&
        h.body &&
        Math.abs(h.x - cx) < 95 &&
        h.y >= cy - 70 &&
        h.y <= cy + 10 &&
        h.vy >= 0
      ) {
        const v = spout(radians(o));
        h.body.setPosition(vector(cx, cy + 55));
        this.launch(h, v.vx, v.vy, o);
      }
      if (t === "hollow_log" && distance(p, h) < 52 && first(h)) {
        const [x, y] = o.landing ?? [o.x + w, o.y];
        this.transit.set(h.id, {
          exit: { x, y },
          end: this.tick + exitTime(distance(p, { x, y })),
        });
        h.body?.setActive(false);
        this.log(k, "took " + h.id);
      }
      if (
        t === "spring" &&
        h.body &&
        distance(p, h) < 75 &&
        h.vy >= 0 &&
        first(h)
      ) {
        const v = launch(
          o.knobs?.tension ?? 1,
          o.knobs?.angle ?? 0,
          h.mass,
          dir(o),
        );
        this.launch(h, v.vx, v.vy, o);
      }
      if (
        t === "bouncy_cap" &&
        h.vy > 0 &&
        Math.abs(h.x - o.x) < (o.width ?? 150) / 2 &&
        Math.abs(h.y + h.r - o.y) < 23 &&
        !this.times.has(key(h))
      ) {
        this.times.set(key(h), this.tick);
        const v = reflect(h.vx, Math.max(h.vy, 520), radians(o));
        this.launch(h, v.vx, v.vy, o);
      }
      if (
        t === "slingshot_flower" &&
        !o.manual &&
        distance(p, h) < 48 &&
        first(h) &&
        !h.id.startsWith(k + "#")
      ) {
        const v = shot(o.knobs?.angle, o.knobs?.power);
        this.launch(h, v.vx, v.vy, o);
      }
    }
  }
  ferry(o: Fixture, b: Body, on: Hit[]) {
    const id = o.id,
      passengers = on.filter((h) => h.walker);
    if (passengers.length > 1) this.hidden.add(id);
    if (this.hidden.has(id)) {
      for (const h of passengers) this.riders.set(h.walker!.index, id);
      b.setLinearVelocity(vector(0, 360));
      return;
    }
    if (!this.times.has(id) && passengers.length) this.times.set(id, this.tick);
    const cable = this.nodes.find(
      (n) => n.type === "rope" && [n.from, n.to].includes(id),
    );
    const dock = cable && this.node(cable.from === id ? cable.to : cable.from);
    const age = this.tick - (this.times.get(id) ?? this.tick),
      end = o.landing?.[0] ?? dock?.x ?? o.x + 480;
    const delta =
      age <= 300 ? ferryX(age, end - o.x) : ferryX(660 - age, end - o.x);
    const x = o.x + delta;
    b.setLinearVelocity(vector((x - this.at(o).x) * 120, 0));
    for (const h of passengers)
      if (age < 300) this.riders.set(h.walker!.index, id);
    if (age >= 660) {
      this.times.delete(id);
      this.returns.set(id, (this.returns.get(id) ?? 0) + 1);
    }
  }
  walk(p: Walker) {
    if (this.transit.has("@" + p.index)) return true;
    const rider = this.riders.get(p.index);
    if (rider) {
      const n = this.node(rider)!;
      if (
        this.tick - (this.times.get(rider) ?? 0) < 300 ||
        this.hidden.has(rider)
      ) {
        const a = this.at(n);
        p.x = a.x;
        p.y = a.y - 9;
        p.waiting = true;
        if (p.y > 1100) {
          this.s.status = "fail";
          this.s.failure = {
            index: p.index,
            reason: "sank on the ferry",
            tick: this.tick,
            x: p.x,
            y: p.y,
            closest: this.s.closest(p),
          };
          this.s.events.push("lost:" + p.index);
        }
        return true;
      }
      this.riders.delete(p.index);
    }
    for (const o of this.nodes) {
      if (!this.live(o)) continue;
      const q = this.at(o);
      if (
        o.type === "perch" &&
        this.body(o)?.isActive() &&
        !p.air &&
        Math.abs(p.x - o.x) < 42 &&
        Math.abs(p.y - o.y) < 25
      ) {
        if (o.holds && o.target) {
          const allowed =
            this.s.people.length - o.holds + (this.returns.get(o.target) ?? 0);
          if (p.index < allowed) continue;
          p.waiting = true;
          return true;
        }
        if (!this.holders.has(o.id)) this.holders.set(o.id, p.index);
        if (this.holders.get(o.id) !== p.index) continue;
        const gate = this.node(o.target);
        const passed =
          !!gate &&
          this.s.people.every((a) => a === p || a.home || a.x > gate.x + 35);
        if (stay(this.s.home, this.s.people.length, passed)) {
          p.waiting = true;
          return true;
        }
      }
      if (
        o.type === "crate" &&
        !p.air &&
        Math.abs(p.x - q.x) < 64 &&
        Math.abs(p.y - q.y) < 60
      ) {
        this.body(o)!.setLinearVelocity(vector(p.dir * 120, 0));
      }
      if (
        o.type === "stone" &&
        !p.air &&
        Math.abs(p.x - q.x) < 54 &&
        Math.abs(p.y - q.y) < 46 &&
        (q.x - p.x) * p.dir > 0 &&
        !this.nudged.has(o.id)
      )
        p.dir *= -1;
    }
    return false;
  }
  floors(p: Walker, edge: (a: Point, b: Point) => void) {
    for (const n of this.nodes) {
      if (!this.live(n) || !(surfaces.includes(n.type) || n.type === "crate"))
        continue;
      const b = this.body(n);
      if (!b?.isActive()) continue;
      const q = this.at(n),
        w = n.type === "crate" ? 40 : width(n) / 2;
      const dx = Math.cos(q.angle) * w,
        dy = Math.sin(q.angle) * w,
        y = q.y - (n.type === "crate" ? 40 : 9);
      edge([q.x - dx, y - dy], [q.x + dx, y + dy]);
    }
  }
  speed(p: Walker) {
    for (const o of this.nodes)
      if (
        o.type === "conveyor" &&
        Math.abs(o.x - p.x) <= width(o) / 2 &&
        Math.abs(p.y - o.y - (p.x - o.x) * Math.tan(radians(o))) < 24
      )
        return belt(dir(o), this.power.get(o.id) ?? 0);
    return 0;
  }
  snapshot() {
    return [
      [...this.armed],
      [...this.fired],
      [...this.docked],
      [...this.times],
      [...this.power],
      [...this.frozen],
      [...this.loads],
      [...this.wet],
      [...this.hidden],
      [...this.transit],
      [...this.riders],
      [...this.holders],
      [...this.returns],
      [...this.signals],
      [...this.last],
    ];
  }
}
