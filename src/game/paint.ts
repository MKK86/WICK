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
  let im = new Image();
  im.src = url;
  textures[key.slice(1)] = im;
  if (key.endsWith(".webp")) textures[key.split("/").pop()!.split(".")[0]] = im;
}
export class Paint {
  motion = new Motion();
  private lastFrame = 0;
  private impactTime = -Infinity;
  private slowFrames = 0;
  reduced = false;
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
    let g = this.g,
      a = g.createRadialGradient(x, y, 0, x, y, r);
    a.addColorStop(0, c + "90");
    a.addColorStop(1, c + "00");
    g.fillStyle = a;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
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
    let grad = g.createLinearGradient(0, -h / 2, 0, h / 2);
    grad.addColorStop(0, "#ffcb71");
    grad.addColorStop(0.4, "#9b4e23");
    grad.addColorStop(1, "#371825");
    g.fillStyle = grad;
    g.beginPath();
    g.roundRect(-w / 2, -h / 2, w, h, h * 0.35);
    g.fill();
    for (let i = -1; i <= 1; i++)
      this.stroke(
        [
          [-w * 0.44, i * h * 0.23],
          [0, i * h * 0.22 + 3],
          [w * 0.43, i * h * 0.21],
        ],
        "#542c26",
        2,
      );
    for (let i of [-1, 1]) this.text("•", i * (w / 2 - 16), 8, 32);
    g.restore();
  }
  part(p: Piece, t: number) {
    let { x, y } = p;
    const g = this.g;
    g.save();
    g.translate(x, y);
    g.rotate(((p.rotation ?? p.knobs?.rotation ?? 0) * Math.PI) / 180);
    if (p.facing === "left") g.scale(-1, 1);
    if (p.part === "plank") this.board(0, 8, span(p), 0);
    if (p.part === "spring") {
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.ellipse(0, -12 - i * 14, 49, 10, -0.1, 0, Math.PI * 2);
        g.strokeStyle = "#42222c";
        g.lineWidth = 12;
        g.stroke();
        g.strokeStyle = "#ffe2ab";
        g.lineWidth = 6;
        g.stroke();
      }
      this.board(0, -74, 108, 0);
    }
    if (p.part === "fan" || p.part === "pulley") {
      g.translate(0, p.part === "fan" ? -54 : 0);
      g.beginPath();
      g.arc(0, 0, 50, 0, Math.PI * 2);
      g.fillStyle = "#061826";
      g.fill();
      g.strokeStyle = "#dfa358";
      g.lineWidth = 9;
      g.stroke();
      if (p.part === "fan") this.text("➜", 90, 12, 46, "#86ffed");
      g.rotate(t * 0.006);
      for (let i = 0; i < 6; i++) {
        g.rotate(Math.PI / 3);
        this.stroke(
          [
            [0, 0],
            [12, 33],
          ],
          "#5fdace",
          13,
        );
      }
      this.text("●", 0, 10);
    }
    if (p.part === "lantern_weight") {
      this.glow(0, 0, 103);
      this.board(0, 0, 74, 0, 83);
      this.text("✦", 0, 12, 43);
    }
    if (p.part === "glow_mushroom") {
      this.glow(0, -60, 136, "#36ffda");
      this.stroke(
        [
          [0, 0],
          [4, -50],
        ],
        "#bafff3",
        17,
      );
      g.fillStyle = "#55ffe2";
      g.beginPath();
      g.ellipse(0, -51, 53, 40, 0, Math.PI, 2 * Math.PI);
      g.fill();
      this.text("•  •", -4, -59, 33, "#faffed");
    }
    g.restore();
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
    if (this.slowFrames > 14) this.reduced = true;
    const impact = now - this.impactTime;
    g.save();
    if (impact < 180)
      g.translate(0, 2.4 * Math.sin(impact * 0.12) * (1 - impact / 180));
    g.lineCap = "round";
    g.fillStyle = "#05112b";
    g.fillRect(0, 0, 1920, 1080);
    this.image(
      textures[k] ? k : "forest",
      960 + (960 - w.x) * 0.028,
      530,
      2010,
      1100,
    );
    g.fillStyle = "rgba(2,10,35," + (0.35 - 0.045 * s.home) + ")";
    g.fillRect(0, 0, 1920, 1080);
    let mist = g.createLinearGradient(0, 760, 0, 1080);
    mist.addColorStop(0, "#01051b00");
    mist.addColorStop(0.45, "#03071dec");
    mist.addColorStop(1, "#000310");
    g.fillStyle = mist;
    g.fillRect(0, 760, 1920, 320);
    this.glow(1090, 1120, 244, "#2678bc");
    for (let i = 0; i < (this.reduced ? 16 : 52); i++) {
      g.fillStyle = "#f8e79699";
      g.fillRect(
        (t * 0.007 + i * 357) % 1920,
        190 + ((i * 87) % 722) + 14 * Math.sin(i + t * 0.001),
        4,
        4,
      );
    }
    for (let a of l.terrain) {
      g.beginPath();
      for (let [x, y] of a.points) g.lineTo(x, y);
      g.closePath();
      g.fillStyle = "#090c1cb9";
      g.fill();
      a.points.forEach(([x, y], i) => {
        let [u, v] = a.points[(i + 1) % a.points.length];
        if (u > x) {
          g.save();
          g.translate(x, y);
          g.rotate(Math.atan2(v - y, u - x));
          let d = Math.hypot(u - x, v - y);
          let count = Math.max(1, Math.round(d / 640));
          for (let i = 0; i < count; i++)
            this.image(
              "moss-root",
              (d * (i + 0.5)) / count,
              37,
              d / count + 2,
              121,
            );
          g.restore();
        }
      });
    }
    for (let path of ghost) this.stroke(path, "#c7ffff42", 4);
    for (let o of s.objects) {
      let { x, y, type, id } = o,
        lit = s.active.has(id);
      if (type === "burrow") {
        this.image("burrow", x + 20, y - 166, 324, 356);
        this.glow(x, y - 92, 126);
      }
      if (type === "bellows") {
        this.image("bellows", x - 24, y - 118, 240, 240);
        this.board(x, y, 170, 0);
      }
      if (type === "tube") {
        for (let [c, r] of [
          ["#ffc870", 88],
          ["#215c7c", 79],
          ["#72dedc", 71],
          ["#18415e", 62],
        ] as const)
          this.stroke(o.path!, c, r);
        let [u, v] = o.path![0];
        this.stroke(
          [
            [u - 82, v - 65],
            [u, v],
            [u + 82, v - 65],
          ],
          "#ffd99e",
          9,
        );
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
        this.glow(x, y, 137, "#ff69ad");
        this.image("jar", x, y, 101, 140);
      }
      if (type === "hook") {
        let gate = s.objects.find((a) => a.id === o.target);
        this.stroke(
          [
            [gate?.x ?? x, lit ? 100 : 510],
            [gate?.x ?? x, 154],
            [x, 154],
            [x, y],
            [x - 24, y + 17],
            [x - 38, y],
          ],
          "#ffd18a",
          7,
        );
        this.part({ part: "pulley", x, y: 154 }, 0);
      }
      if (type === "gate") {
        for (let i = -2; i <= 2; i++)
          this.board(
            x + i * 29,
            y - (o.height ?? 360) / 2 - (lit ? 540 : 0),
            o.height ?? 360,
            Math.PI / 2,
            30,
          );
      }
      if (type === "root_beast") {
        const dir = s.approaching
          ? Math.sign((s.objects.find((q) => q.id === o.target)?.x ?? x) - x)
          : s.move;
        this.actor(
          "root-beast",
          beastPose(s, o),
          tick / 26,
          this.motion.point(o, alpha).x,
          y - 268,
          748,
          544,
          dir,
        );

        if (s.owner === id) this.glow(x + 36, y - 200, 170);
        else if (!build && !s.lift && s.people.some((a) => a.waiting))
          this.text("↓", x, y - 422 + 15 * Math.sin(t * 0.006), 112);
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
        this.board(
          x + ((o.landing?.[0] ?? x) - x) * q,
          y +
            ((o.landing?.[1] ?? y) + 37 - y) * q -
            320 * Math.sin(q * Math.PI),
          o.width ?? 600,
          -0.57 * Math.sin(q * Math.PI),
          75,
        );
      }
      if (type === "seesaw")
        this.board(x, y + 10, o.width ?? 360, s.coord(o).angle);
      if (type === "light" || type === "bloom_switch") {
        this.glow(x, y, 125, "#ef75dc");
        this.text("✿", x, y + 20, 67);
      }
      if (type === "pressure_plate") this.board(x, y, 100, 0, lit ? 10 : 28);
      if (type === "dark_zone") {
        g.fillStyle = "#020211cc";
        g.fillRect(
          x - (o.width ?? 120) / 2,
          y - (o.height ?? 120),
          o.width ?? 120,
          o.height ?? 120,
        );
      }
      if (type === "thorns")
        for (let j = 0; j < (o.width ?? 120); j += 32)
          this.text("▲", x - (o.width ?? 120) / 2 + j + 16, y, 44, "#ef647b");
    }
    if (build && l.placement === "slots")
      for (let a of l.slots ?? []) {
        if (s.parts.some((p) => distance2(a, p) < 3)) continue;
        this.glow(a.x, a.y, 103, "#29ecde");
        g.setLineDash([12, 9]);
        g.strokeStyle = "#9bfff2";
        g.lineWidth = 5;
        g.strokeRect(a.x - 82, a.y - 62, 164, 92);
        g.setLineDash([]);
        this.text(a.part.split("_").at(-1)!, a.x, a.y - 5, 31);
      }
    for (let p of s.parts) {
      if (s.broken.has(p.id!)) continue;
      let q = s.coord(p);
      if (p.part === "rope" && s.ropes.has(p.id!)) {
        let pts: Point[] = [];
        for (let id of [p.from, p.via, p.to]) {
          let b = s.phy.bodies.get(id!);
          if (b) pts.push([b.getPosition().x * 120, b.getPosition().y * 120]);
        }
        this.stroke(pts, "#fed38b", 8);
      } else if (p.part === "plank") this.board(q.x, q.y, span(p), q.angle);
      else this.part({ ...p, ...q }, build ? 0 : t);
    }

    for (const p of s.people) {
      const m = this.motion.walker(
        p,
        tick,
        alpha,
        build,
        build ? t / 1000 : tick / 120,
      );
      if (m.hop >= 1) continue;
      const big = p.type === "bumble",
        height = big ? 126 : 91,
        width = big ? 138 : 102;
      let x = m.x,
        y = m.y + 3 - height / 2;
      if (s.tick < p.start) x -= p.dir * (p.index * 66 + 26);
      g.save();
      g.globalAlpha = s.tick < p.start ? 0.67 : Math.min(1, (1 - m.hop) * 3);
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
    let beast = s.objects.find((o) => o.id === s.owner),
      dest = beast ? { x: beast.x + 43, y: beast.y - 207 } : target;
    w.x += (dest.x - w.x) * lag(dt);
    w.y += (dest.y - w.y) * lag(dt);
    this.glow(w.x, w.y, 116);

    if (Math.hypot(w.x - dest.x, w.y - dest.y) > 6) this.lastMotion = now;
    const quiet = now - Math.max(this.lastMotion, this.lastTap);
    const pose = wickPose(
      !!beast,
      now - this.lastTap < 360,
      build && quiet % 8500 > 5100 && quiet % 8500 < 7400,
    );
    this.actor("wick", pose, 0, w.x, w.y + 6 * Math.sin(t * 0.005), 80, 124);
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
    for (let i of [-1, 1]) {
      g.save();
      g.translate(960 + i * 817 + (960 - w.x) * 0.05, 1020);
      g.scale(-i, 1);
      this.image("fern", 0, 0, 562, 241);
      g.restore();
    }
    if (preview) {
      this.glow(preview.x, preview.y, 140, ok ? "#4effa6" : "#ff2033");
      this.part(preview, 0);
    }
    g.restore();
  }
}
function distance2(a: XY, b: XY) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
