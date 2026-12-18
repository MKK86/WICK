import { paintRail, paintSap } from "./sap";
import { arc } from "../parts/slingshot_flower";
import { Forest } from "./forest";
import { drawToys, sprite } from "./toys";
import { isToy } from "../engine/toybox";
import { viewport } from "./viewport";
import { accepts } from "../engine/burrow";
import { Terrain } from "./terrain";
import { Motion, lag } from "./motion";
import { guardPose } from "../creatures/moth_baron_guard";
import {
  spriteKey,
  walkerActor,
  beastPose,
  wickPose,
  type Actor,
} from "./animation";
import { Sim, clamp } from "../engine/sim";
import { span } from "../parts/plank";
import type { Piece, Point, XY } from "../engine/types";
const files = import.meta.glob<string>("/assets/**/*.{webp,png}", {
  eager: true,
  query: "?url",
  import: "default",
});
export const textures: Record<string, HTMLImageElement> = {};
for (const [key, url] of Object.entries(files)) {
  if (key.startsWith("/assets/backgrounds/") && !key.includes("/prototype/"))
    continue;
  let im = new Image();
  im.src = url;
  textures[key.slice(1)] = im;
  if (key.startsWith("/assets/objects/"))
    textures[key.split("/").pop()!.split(".")[0]] = im;
  if (key.endsWith(".webp")) textures[key.split("/").pop()!.split(".")[0]] = im;
}
// Release the previous scene on level changes instead of decoding every world at startup.
let current = "";
function backdrop(key: string) {
  if (current !== key) {
    if (current && !current.includes("/prototype/")) delete textures[current];
    current = key;
    if (files["/" + key] && !textures[key]) {
      const img = (textures[key] = new Image());
      img.src = files["/" + key];
    }
  }
  const image = textures[key];
  return !image || (image.complete && !image.naturalWidth) ? "forest" : key;
}
export class Paint {
  view = viewport(1920, 1080, false);
  private forest = new Forest();
  private terrain = new Terrain();
  motion = new Motion();
  private lastFrame = 0;
  private impactTime = -Infinity;
  private slowFrames = 0;
  reduced = false;
  onSlow?: () => void;
  private static halos = new Map<string, HTMLCanvasElement>();
  impact() {
    this.impactTime = performance.now();
  }
  private lastTap = -Infinity;
  private lastMotion = 0;
  tap() {
    this.lastTap = performance.now();
  }
  // Draw on a fixed anchor. Only prototype sleepwalkers need procedural limbs.
  private actor(
    actor: Actor,
    pose: string,
    step: number,
    x: number,
    y: number,
    width: number,
    height: number,
    dir = 1,
    lean = 0,
    sy = 1,
    blink = 0,
  ) {
    const key = spriteKey(
      actor,
      pose,
      step,
      (k) => !!textures[k]?.naturalWidth,
    );
    const g = this.g;
    g.save();
    g.translate(x, y + height / 2);
    g.rotate(lean);
    g.scale(1 / Math.sqrt(sy), sy);
    g.translate(0, -height / 2);
    if (dir < 0 !== (key === "moth")) g.scale(-1, 1);
    if (["pink", "teal", "purple"].includes(key)) {
      const z = actor === "bumble" ? 1.38 : 1;
      g.translate(0, height / 2 - 36 * z);
      g.scale(z, z);
      for (const i of [-1, 1])
        this.stroke(
          [
            [10 * i, 13],
            [14 * i + (pose === "walk" ? 8 * Math.sin(step * 1.57) : 0), 35],
          ],
          "#ffdebd",
          6,
        );
      this.image(key, 0, 0, 70, 65);
      g.beginPath();
      g.ellipse(0, -44, 19, 6, -0.17, 0, Math.PI * 2);
      g.strokeStyle = "#ffe4a0";
      g.lineWidth = 3;
      g.stroke();
    } else {
      this.image(key, 0, 0, width, height);
      // The sleepy poses are drawn eyes shut. Briefly peek between breaths.
      if (blink > 0 && (pose === "wait" || actor === "bumble")) {
        const eyes =
          actor === "bumble"
            ? [[0.72, 0.56]]
            : [
                [0.57, 0.56],
                [0.733, 0.58],
              ];
        for (const [u, v] of eyes) {
          const ex = (u - 0.5) * width,
            ey = (v - 0.5) * height;
          g.fillStyle = "#361927";
          g.beginPath();
          g.ellipse(
            ex,
            ey,
            width * 0.042,
            height * 0.073 * blink,
            0,
            0,
            Math.PI * 2,
          );
          g.fill();
          if (blink > 0.55) {
            g.fillStyle = "#fffbe0";
            g.fillRect(ex, ey - 3, 2, 2);
          }
        }
      }
    }
    g.restore();
  }
  sparks: number[][] = [];
  wick = { x: 492, y: 490 };
  constructor(public g: CanvasRenderingContext2D) {}
  texture(k: string) {
    return textures[k];
  }
  image(k: string, x: number, y: number, w: number, h: number) {
    let im = textures[k];
    if (im?.naturalWidth) this.g.drawImage(im, x - w / 2, y - h / 2, w, h);
  }
  stroke(points: Point[], color: string, width = 5) {
    let g = this.g;
    g.beginPath();
    for (let [x, y] of points) g.lineTo(x, y);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  }
  glow(x: number, y: number, r: number, c = "#ffb348") {
    const g = this.g;
    let halo = Paint.halos.get(c);
    if (!halo) {
      halo = document.createElement("canvas");
      halo.width = halo.height = 192;
      const ctx = halo.getContext("2d")!;
      const a = ctx.createRadialGradient(96, 96, 0, 96, 96, 96);
      a.addColorStop(0, c + "75");
      a.addColorStop(1, c + "00");
      ctx.fillStyle = a;
      ctx.fillRect(0, 0, 192, 192);
      Paint.halos.set(c, halo);
    }
    g.save();
    g.globalCompositeOperation = "lighter";
    g.drawImage(halo, x - r, y - r, 2 * r, 2 * r);
    g.restore();
  }
  text(s: string, x: number, y: number, size = 34, c = "#ffdda0") {
    let g = this.g;
    g.font = "600 " + size + "px Georgia";
    g.textAlign = "center";
    g.fillStyle = c;
    g.shadowColor = "#030611";
    g.shadowBlur = 9;
    g.fillText(s, x, y);
    g.shadowBlur = 0;
  }
  burst(x: number, y: number) {
    for (let i = 0; i < (this.reduced ? 12 : 32); i++)
      this.sparks.push([
        x,
        y,
        Math.sin(i * 4) * i * 0.25,
        Math.cos(i * 4) * i * 0.25,
        44,
      ]);
  }
  board(x: number, y: number, w: number, a: number, h = 22) {
    let g = this.g;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    this.image("plank", 0, 0, w, h);
    g.restore();
  }
  part(p: Piece, t: number, icon = false) {
    let { x, y } = p;
    const g = this.g;
    g.save();
    g.translate(x, y);
    g.rotate(((p.rotation ?? p.knobs?.rotation ?? 0) * Math.PI) / 180);
    if (p.facing === "left") g.scale(-1, 1);
    if (isToy(p.part) || p.part === "seesaw")
      sprite(this, p.part, 0, -48, 118, 110);
    if (p.part === "pressure_plate")
      this.image("pressure_plate", 0, -35, 160, 40);
    if (p.part === "bellows") this.image("bellows", 0, -50, 118, 110);
    if (p.part === "plank") this.board(0, 8, span(p), 0);
    if (p.part === "spring") {
      const h = 88 * (p.knobs?.tension ?? 1) ** 0.35;
      this.image("spring", 0, -h / 2, 112, h);
      if (!icon) this.text("➜", 73, -h / 2, 36, "#9cfff1");
    }
    if (p.part === "fan") {
      this.image("turbine", 0, -57, 115, 116);
      g.rotate(((p.knobs?.tilt ?? 0) * Math.PI) / 180);
      if (!icon)
        this.text("➜", 91 + 5 * Math.sin(t * 0.008), -37, 48, "#86ffed");
    }
    if (p.part === "pulley") {
      g.beginPath();
      g.rotate(t * 0.00065);
      this.image("sheave", 0, 0, 124, 124);
    }
    if (p.part === "lantern_weight") {
      if (!icon) this.glow(0, 0, 103);
      this.image("lamp", 0, -5, 58, 112);
    }
    if (p.part === "glow_mushroom") {
      if (!icon) this.glow(0, -50, 120 * (p.knobs?.radius ?? 2), "#36ffda");
      this.image("glow_mushroom", 0, -54, 116, 112);
    }
    g.restore();
  }
  private glassTube(points: Point[]) {
    const g = this.g;
    const tube = new Path2D();
    const [u, v] = points[0];
    tube.moveTo(u, v);
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i],
        [a, b] = points[i + 1];
      tube.quadraticCurveTo(x, y, (a + x) / 2, (b + y) / 2);
    }
    tube.lineTo(...points.at(-1)!);
    g.save();
    g.lineCap = "butt";
    for (const [color, r] of [
      ["#291c23", 91],
      ["#ffdc92", 86],
      ["#397288", 79],
      ["#9bede9", 72],
      ["#397589", 65],
      ["#254564", 55],
      ["#163856", 42],
    ] as const) {
      g.lineWidth = r;
      g.strokeStyle = color;
      g.stroke(tube);
    }
    g.translate(7, -14);
    g.strokeStyle = "#c2fbff82";
    g.lineWidth = 7;
    g.stroke(tube);
    g.restore();
    for (let i = 1; i < points.length; i++) {
      if (i % 2 === 0 && i !== points.length - 1) continue;
      const [x, y] = points[i],
        [a, b] = points[i - 1];
      g.save();
      g.translate(x, y);
      g.rotate(Math.atan2(y - b, x - a));
      const rim = g.createLinearGradient(0, -50, 0, 50);
      for (const [i, c] of [
        "#4e251c",
        "#fabc50",
        "#ffedb9",
        "#b17036",
        "#602c17",
        "#e39b43",
        "#573419",
      ].entries())
        rim.addColorStop(i / 6, c);
      g.fillStyle = rim;
      g.fillRect(-10, -50, 20, 100);
      for (const y of [-34, 34]) {
        g.fillStyle = "#623918";
        g.beginPath();
        g.arc(0, y, 5, 0, 7);
        g.fill();
        g.fillStyle = "#ffe6a3";
        g.fillRect(-3, y - 3, 5, 4);
      }
      g.restore();
    }
    sprite(this, "funnel", u, v - 24, 202, 176);
  }
  pull(o: Sim["objects"][number]) {
    const a = o.knobs?.angle ?? 45,
      power = o.knobs?.power ?? 1;
    const x = o.x - Math.cos((a * Math.PI) / 180) * power * 126,
      y = o.y + Math.sin((a * Math.PI) / 180) * power * 126;
    this.stroke(
      [
        [o.x - 30, o.y - 19],
        [x, y],
        [o.x + 30, o.y - 19],
      ],
      "#fbcc84",
      7,
    );
    this.glow(x, y, 68);
    sprite(this, o.load!, x, y, 78, 78);
    const g = this.g;
    for (const [u, v] of arc(a, power)) {
      if (v + o.y > 1080) break;
      g.beginPath();
      g.arc(o.x + u, o.y + v, 7, 0, Math.PI * 2);
      g.fillStyle = "#fff6c1";
      g.fill();
    }
  }
  draw(
    s: Sim,
    t: number,
    build: boolean,
    target: XY,
    ghost: Point[][],
    preview?: Piece,
    ok = true,
    victoryTicks = 0,
    alpha = 1,
  ) {
    let g = this.g,
      l = s.level,
      k =
        l.background.image ||
        "assets/backgrounds/" + l.world + "/" + l.id.split("-").pop() + ".png",
      w = this.wick;
    const tick = Math.max(0, s.tick - 1 + alpha) + victoryTicks;
    const now = performance.now(),
      dt = this.lastFrame ? Math.min(100, now - this.lastFrame) : 16;
    this.lastFrame = now;
    this.slowFrames = Math.max(0, this.slowFrames + (dt > 20 ? 1 : -0.5));
    if (this.slowFrames > 14 && !this.reduced) {
      this.reduced = true;
      this.slowFrames = 0;
    } else if (this.reduced && this.slowFrames > 20 && this.onSlow) {
      const reduce = this.onSlow;
      this.onSlow = undefined;
      requestAnimationFrame(reduce);
    }
    const impact = now - this.impactTime;
    g.save();
    if (impact < 180)
      g.translate(0, 2.4 * Math.sin(impact * 0.12) * (1 - impact / 180));
    g.lineCap = "round";
    const { w: width, h: height, padX, padY } = this.view;
    g.fillStyle = "#05112b";
    g.fillRect(-padX, -padY - 4, width, height + 8);
    this.forest.back(this, s, backdrop(k), t);
    this.terrain.draw(
      g,
      l,
      textures["moss-root"]?.naturalWidth
        ? textures["moss-root"]
        : textures.root,
      this.view,
    );
    this.forest.floor(s);
    for (let path of ghost) this.stroke(path, "#c7ffff42", 4);
    if (l.flood) paintRail(this, s, t);
    drawToys(this, s, build, t);
    for (let o of s.objects) {
      if (s.broken.has(o.id)) continue;
      let { x, y, type, id } = o,
        lit = s.active.has(id);
      if (type === "burrow") {
        this.image("home", x, y - 121, 352, 264);
        this.glow(x, y - 92, 126);
      }
      if (type === "bellows") {
        this.image("bellows", x - 24, y - 118, 240, 240);
        this.board(x, y, 170, 0);
      }
      if (type === "tube") {
        this.glassTube(o.path!);
      }
      if (type === "moth_jar" && !lit) {
        this.stroke(
          [
            [x, y - (o.chain_length ?? y)],
            [x, y - 50],
          ],
          "#7f5634",
          14,
        );
        g.setLineDash([10, 8]);
        this.stroke(
          [
            [x, y - (o.chain_length ?? y)],
            [x, y - 50],
          ],
          "#ffdd98",
        );
        g.setLineDash([]);
        this.glow(x, y, 162, "#ff69ad");
        this.image("moth_jar", x, y - 18, 130, 195);
      }
      if (type === "hook") {
        let gate = s.objects.find((a) => a.id === o.target);
        const raised = gate && s.active.has(gate.id);
        const top = gate
          ? gate.y - (gate.height ?? 300) - (raised ? 560 : 0)
          : y;
        this.stroke(
          [
            [gate?.x ?? x, Math.max(0, top + 6)],
            [gate?.x ?? x, 154],
            [x, 154],
            [x, y - 80],
          ],
          "#e1ba76",
          7,
        );
        this.part({ part: "pulley", x, y: 154 }, 0);
        const load = s.parts.find(
          (p) =>
            p.part === "lantern_weight" && Math.hypot(p.x - x, p.y - y) < 66,
        );
        const tip = load ? s.coord(load) : o;
        const bottom = tip.y - (load ? 56 : 0);
        this.stroke(
          [
            [x, y - 80],
            [tip.x, bottom - 66],
          ],
          "#e1ba76",
          7,
        );
        this.image("hook-gold", tip.x, bottom - 36, 44, 92);
      }
      if (type === "gate") {
        const h = o.height ?? 300;
        this.image(
          "gate",
          x,
          y - h / 2 - (lit ? (o.eyelet ? 280 : 560) : 0),
          Math.min(169, h * 0.49),
          h,
        );
      }
      if (type === "gate" && o.eyelet) {
        const v = y - (o.height ?? 300) / 2 - (lit ? 280 : 0);
        this.glow(x, v, 72, lit ? "#2dffb2" : "#ffba51");
        g.beginPath();
        g.arc(x, v, 22, 0, Math.PI * 2);
        g.lineWidth = 8;
        g.strokeStyle = "#ffde93";
        g.stroke();
        if (l.flood?.drain === id) this.text("Drain", x, v + 85, 40);
      }
      if (type === "root_beast") {
        const dir = s.approaching
          ? Math.sign((s.objects.find((q) => q.id === o.target)?.x ?? x) - x)
          : s.move;
        this.actor(
          "root-beast",
          o.fragileSleep && lit ? "wake" : beastPose(s, o),
          tick / 26,
          this.motion.point(o, alpha).x,
          y - 268,
          748,
          544 + (o.fragileSleep ? 10 * Math.sin(t * 0.0025) : 0),
          dir,
        );

        if (o.fragileSleep)
          this.text(
            lit ? "!" : "Z z",
            x + 170,
            y - 401 + Math.sin(t * 0.003) * 12,
            66,
            lit ? "#ff8479" : "#ffeaba",
          );
        else if (s.owner === id) this.glow(x + 36, y - 200, 170);
        else if (
          !build &&
          !s.lift &&
          (!o.requires || s.active.has(o.requires)) &&
          s.people.some((a) => a.waiting)
        ) {
          const pulse = Math.sin(t * 0.006);
          this.glow(x + 36, y - 200, 125 + 28 * pulse);
          this.text("Tap to wake", x, y - 342, 42);
          this.text("↓", x, y - 230 + 15 * pulse, 104);
        }
      }
      if (type === "moth_baron_guard") {
        const guard = guardPose(o, s, build);
        this.actor(
          "moth-baron-guard",
          guard.pose,
          s.tick / 20,
          guard.x,
          y - 94,
          160,
          192,
          guard.dir,
        );
      }
      if (type === "log") {
        let q = s.progress;
        g.save();
        g.translate(
          x + ((o.landing?.[0] ?? x) - x) * q,
          y +
            ((o.landing?.[1] ?? y) + 37 - y) * q -
            320 * Math.sin(q * Math.PI),
        );
        g.rotate(-0.57 * Math.sin(q * Math.PI));
        this.image("log", 0, 0, o.width ?? 600, 96);
        g.restore();
      }
      if (type === "seesaw") {
        this.image("cog", x, y + 58, 134, 134);
        this.board(x, y + 10, o.width ?? 360, s.coord(o).angle);
      }
      if (type === "light" || type === "bloom_switch") {
        this.glow(x, y, 125, "#ef75dc");
        this.image("bloom_switch", x, y, 119, 114);
        if (o.target && s.objects.some((f) => f.fragileSleep)) {
          const danger = s.objects.find((f) => f.id === o.target)?.fragileSleep;
          this.glow(x, y, 104, danger ? "#ff3737" : "#53ffe3");
          this.text(
            danger ? "!" : "⚿",
            x + 65,
            y + 10,
            57,
            danger ? "#ff8c82" : "#74fff0",
          );
        }
        if (lit) this.glow(x, y, 95, "#ffe476");
      }
      if (type === "pressure_plate") {
        const h = lit ? 17 : 39;
        this.image("pressure_plate", x, y - h / 2 + 6, 150, h);
      }
      if (type === "dark_zone") {
        const w = o.width ?? 120,
          h = o.height ?? 120;
        const fog = g.createLinearGradient(0, y - h, 0, y);
        fog.addColorStop(0, "#05031900");
        fog.addColorStop(0.22, "#06041bdc");
        fog.addColorStop(1, "#02020ffc");
        g.fillStyle = fog;
        g.fillRect(x - w / 2, y - h, w, h);
        for (const side of [-1, 1]) {
          g.save();
          g.translate(x + (side * w) / 2, y - h / 2);
          g.scale(side, 1);
          this.image("dark_edge", 0, 0, 76, h + 37);
          g.restore();
        }
      }
      if (type === "thorns") {
        const h = o.height ?? 53;
        this.image("thorns", x, y - h / 2, o.width ?? 120, h);
      }
    }
    if (build && l.placement === "slots")
      for (let a of l.slots ?? []) {
        if (
          s.parts.some(
            (p) =>
              p.part === a.part &&
              distance2(a, p) < (a.part === "plank" ? 19 : 3),
          )
        )
          continue;
        this.glow(a.x, a.y, 103, "#29ecde");
        g.setLineDash([12, 9]);
        g.strokeStyle = "#9bfff2";
        g.lineWidth = 5;
        g.beginPath();
        g.roundRect(a.x - 81, a.y - 62, 162, 94, 22);
        g.stroke();
        g.setLineDash([]);
        g.save();
        g.globalAlpha = 0.6;
        g.translate(a.x, a.y - 14);
        g.scale(0.67, 0.67);
        this.part(
          {
            ...a,
            x: 0,
            y: ["plank", "lantern_weight", "pulley"].includes(a.part) ? 0 : 52,
          },
          0,
          true,
        );
        g.restore();
      }
    for (let p of s.parts) {
      if (s.broken.has(p.id!)) continue;
      let q = s.coord(p);
      if (isToy(p.part) || p.part === "rope") continue;
      if (p.part === "seesaw") this.image("cog", q.x, q.y + 56, 134, 134);
      if (p.part === "seesaw")
        this.board(
          q.x,
          q.y,
          p.knobs?.length ? 120 * p.knobs.length : 360,
          q.angle,
        );
      else if (p.part === "plank")
        this.board(q.x, q.y + 3, span(p), q.angle, 30);
      else this.part({ ...p, ...q }, t);
    }

    for (const p of s.people) {
      const m = this.motion.walker(
        p,
        tick,
        alpha,
        build,
        build ? t / 1000 : tick / 120,
      );
      if (m.hop >= 1 || s.toys?.transit.has("@" + p.index)) continue;
      const miss =
        s.failure?.index === p.index || (p.air && p.vy > 260 && p.y > 850);
      if (miss) {
        m.lean += 0.2 * Math.sin(t * 0.035);
        m.pose = p.type === "bumble" ? "fall" : "bump";
        m.y = Math.min(995, m.y);
        this.text("!", m.x, m.y - 112, 66, "#ffb4be");
      }
      const big = p.type === "bumble",
        height = big ? 126 : 91,
        width = big ? 138 : 102;
      let x = m.x,
        y = m.y + 3 - height / 2;
      if (p.home) {
        const door = s.objects.find(
          (o) => o.type === "burrow" && accepts(p, o, p.color),
        );
        if (door) {
          x = p.x + (door.x - p.x) * m.hop;
          y += (door.y - p.y) * m.hop;
        }
      }

      if (build || s.tick < p.start) {
        const edge = p.dir === 1 ? l.spawn.x : 1920 - l.spawn.x;
        const inset = Math.max(0, 94 + (s.people.length - 1) * 86 - edge);
        x = clamp(l.spawn.x + p.dir * (inset - p.index * 86), 62, 1858);
      }
      if (!p.air) this.forest.shade(x, y + height / 2 - 3, width * 0.44);
      g.save();
      g.globalAlpha =
        s.tick < p.start && !build ? 0.67 : Math.min(1, (1 - m.hop) * 3);
      this.glow(
        x,
        y,
        big ? 118 : 85,
        big
          ? "#c1ff7c"
          : p.color === "pink"
            ? "#ff8fd1"
            : p.color === "teal"
              ? "#70fff4"
              : "#c492ff",
      );
      this.actor(
        walkerActor(p),
        m.pose,
        m.step,
        x,
        y,
        width,
        height,
        m.dir,
        m.lean,
        m.sy,
        m.blink,
      );
      g.restore();
      if (miss && s.failure) {
        g.save();
        g.translate(x + 8 * m.dir, y + 4);
        g.fillStyle =
          p.color === "teal"
            ? "#adffea"
            : p.color === "purple"
              ? "#daaeff"
              : "#ffbed4";
        g.strokeStyle = "#40193c99";
        g.lineWidth = 2;
        for (const side of [-1, 1]) {
          g.beginPath();
          g.ellipse(side * 10, 3, 9, 15, side * 0.4, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        }
        g.restore();
      }
      if (p.waiting) this.text("?", x, p.y - height - 8, 43);
    }
    if (s.pip && (!s.pip.home || s.tick + victoryTicks - s.pip.homeTick < 45)) {
      const { x, y, dir } = this.motion.moth(s.pip, tick, alpha);
      const rest = s.pip.rest;
      // Keep Pip’s eyes steady as the wings sweep from high to low.
      const phase = [0, 1, 2, 1][Math.floor(tick / 9) % 4];
      this.glow(x, y, 94, "#ff83af");
      this.actor(
        "moth",
        rest > 0 ? "land" : "fly",
        phase,
        x - dir * (rest > 0 ? 0 : [0, 8, 10][phase]),
        y + (rest <= 0 && phase === 2 ? 18 : 0),
        84,
        80,
        dir,
      );
    }
    if (l.flood) paintSap(this, s, t);
    let beast = s.objects.find((o) => o.id === s.owner),
      dest = beast
        ? { x: beast.x + 43, y: beast.y - 207 }
        : l.flood
          ? { x: Math.max(80, target.x - 122), y: Math.max(125, target.y - 62) }
          : target;
    w.x += (dest.x - w.x) * lag(dt);
    w.y += (dest.y - w.y) * lag(dt);
    this.glow(w.x, w.y, 148);

    if (Math.hypot(w.x - dest.x, w.y - dest.y) > 6) this.lastMotion = now;
    const quiet = now - Math.max(this.lastMotion, this.lastTap);
    const pose = wickPose(
      !!beast,
      now - this.lastTap < 360,
      build && quiet % 8500 > 5100 && quiet % 8500 < 7400,
    );
    this.actor("wick", pose, 0, w.x, w.y + 6 * Math.sin(t * 0.005), 93, 141);
    if (!this.reduced || this.sparks.length < 9)
      this.sparks.push([w.x, w.y + 30, Math.sin(t), 0.7, 18]);
    if (beast)
      this.sparks.push([
        w.x + 43 * Math.sin(t * 0.009),
        w.y + 40 * Math.cos(t * 0.009),
        Math.cos(t * 0.009),
        -1.6,
        22,
      ]);
    this.sparks = this.sparks.filter((a) => {
      g.fillStyle = "#ffcb68";
      g.fillRect((a[0] += a[2]), (a[1] += a[3]), a[4] / 6, a[4] / 6);
      return --a[4] > 0;
    });
    this.forest.front(s);
    if (s.failure?.closest) {
      const n = s.failure.closest;
      this.glow(n.x, n.y, 144, "#ffc450");
      this.text("↓", n.x, n.y - 88, 72);
    }
    if (preview) {
      g.save();
      g.translate(preview.x, preview.y - 50);
      g.scale(1.12, 1.12);
      g.translate(-preview.x, -preview.y);
      this.glow(preview.x, preview.y, 140, ok ? "#4effa6" : "#ff2033");
      this.part(preview, 0);
      g.restore();
    }
    g.restore();
  }
}
function distance2(a: XY, b: XY) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
