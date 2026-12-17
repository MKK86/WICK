import type { Paint } from "./paint";
import type { Sim } from "../engine/sim";
import type { Scenery, Level, XY } from "../engine/types";
import { worlds } from "./content";
import { sprite } from "./toys";
import { surface } from "../engine/terrain";
import { loose } from "../parts/loose";
import { clamp } from "../engine/sim";
import { wire } from "../engine/connect";

type WorldStyle = { palette?: string[]; scenery?: Scenery };
export function scenery(
  level: Pick<Level, "scenery" | "world">,
  world: WorldStyle | undefined = worlds.find((a) => a.id === level.world),
): Required<Scenery> {
  return {
    foreground: "canopy",
    density: 1,
    effects: ["fireflies", "spores", "mist", "light_shafts"],
    grade: world?.palette?.[1] ?? "#3286ad",
    ...world?.scenery,
    ...level.scenery,
  };
}
const sin = Math.sin;
const tilt = { x: 0, y: 0 };
// Tilt is a camera input only. Never include it in the level, plan or replay.
export function followTilt() {
  let base: XY | undefined;
  screen.orientation?.addEventListener("change", () => (base = undefined));
  window.addEventListener("deviceorientation", (e) => {
    if (e.beta === null || e.gamma === null) return;
    const x = e.beta,
      y = e.gamma;
    base ??= { x, y };
    tilt.x = clamp(x - base.x, -14, 14);
    tilt.y = clamp(y - base.y, -9, 9);
  });
}
export class Forest {
  private level?: Level;
  private style!: Required<Scenery>;
  private dx = 0;
  private dy = 0;
  private mid?: HTMLCanvasElement;
  private time = 0;
  private p!: Paint;
  private motes(layer: number) {
    const p = this.p,
      g = p.g,
      { w, h, padX, padY } = p.view,
      t = this.time;
    const { effects, density } = this.style;
    const count = Math.floor(((p.reduced ? 10 : 29) * density) / (layer + 1));
    g.save();
    const rains = effects.includes("rain");
    if (rains) {
      g.beginPath();
      for (let i = 0; i < count * 3; i++) {
        const x = ((i * 167.3 + w - ((t * 0.12) % w)) % w) - padX,
          y = ((i * 319.7 + t * (0.58 + 0.21 * layer)) % h) - padY;
        g.moveTo(x, y);
        g.lineTo(x - 6, y + 26 + layer * 7);
      }
      g.strokeStyle = "#a3ecff38";
      g.lineWidth = 1 + layer;
      g.stroke();
    }
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < count; i++) {
      const gold = i % 2 === 0;
      if (!effects.includes(gold ? "fireflies" : "spores")) continue;
      const a = 53 * i + layer * 23,
        f = t * (0.0007 + (i % 5) * 0.00018) + a;
      const x =
        ((a * 137 + 0.008 * t) % w) -
        padX +
        25 * sin(f * 0.52) +
        this.dx * (1 + layer);
      const y = gold
        ? 160 + ((a * 49) % 600) + 26 * sin(f * 0.41)
        : h - ((a * 38 + 0.025 * t) % h) - padY;
      const r = (gold ? 2 : 1.6) + layer * 0.7 + sin(f);
      g.globalAlpha = (gold ? 0.55 : 0.35) + 0.3 * sin(f);
      if (gold) p.glow(x, y, r * 6, "#ffa031");
      g.fillStyle = gold ? "#ffcd68" : "#b0e8ff";
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  // Mask the original forest cutout once. Only the distant root silhouettes show.
  private undergrowth() {
    const p = this.p,
      im = p.texture("forest");
    if (!im?.complete || !im.naturalWidth) return;
    if (!this.mid) {
      const c = (this.mid = document.createElement("canvas"));
      c.width = 1350;
      c.height = 340;
      const g = c.getContext("2d")!;
      g.drawImage(im, 0, -328, 1350, 670);
      g.globalCompositeOperation = "destination-in";
      const mask = g.createLinearGradient(0, 0, 0, 340);
      mask.addColorStop(0, "#0000");
      mask.addColorStop(0.62, "#000");
      mask.addColorStop(1, "#0000");
      g.fillStyle = mask;
      g.fillRect(0, 0, 1350, 340);
    }
    const { w, padX } = p.view;
    p.g.save();
    p.g.globalAlpha = 0.72;
    p.g.drawImage(
      this.mid,
      -padX - 75 + this.dx * 1.6,
      390 + this.dy,
      w + 150,
      540,
    );
    p.g.restore();
  }
  back(p: Paint, s: Sim, key: string, t: number) {
    if (this.level !== s.level) {
      this.level = s.level;
      this.style = scenery(s.level);
    }
    this.p = p;
    this.time = t;
    const g = p.g,
      { w, h, padX, padY } = p.view,
      { effects, density } = this.style;
    this.dx +=
      0.1 * (tilt.x + clamp((960 - p.wick.x) * 0.02, -18, 18) - this.dx);
    this.dy +=
      0.1 * (tilt.y + clamp((540 - p.wick.y) * 0.012, -7, 7) - this.dy);
    const width = Math.max(w + 110, ((h + 54) * 16) / 9);
    p.image(
      key,
      960 + this.dx * 0.6,
      (width * 9) / 32 - padY - 24 + this.dy * 0.5,
      width,
      (width * 9) / 16,
    );
    g.save();
    g.fillStyle = "rgba(4,8,36," + Math.max(0, 0.14 - 0.04 * s.home) + ")";
    g.fillRect(-padX, -padY, w, h);
    this.undergrowth();
    g.globalCompositeOperation = "lighter";
    if (effects.includes("light_shafts")) {
      g.save();
      g.globalAlpha = Math.min(1, density * 0.7);
      g.transform(1, 0, -0.48, 1, this.dx + 42 * sin(t * 0.00012), 0);
      for (const [x, r] of [
        [1040, 165],
        [1227, 43],
        [1720, 125],
      ]) {
        const shaft = g.createLinearGradient(x - r, 0, x + r, 0);
        shaft.addColorStop(0, "#5fdbff00");
        shaft.addColorStop(0.45, "#70ddff14");
        shaft.addColorStop(1, "#4daaff00");
        g.fillStyle = shaft;
        g.fillRect(x - r, -padY, r * 2, h);
      }
      g.restore();
    }
    g.globalAlpha = 0.22 + 0.08 * sin(t * 0.0016);
    p.glow(365 + this.dx, 240 + this.dy, 470, "#18e6d4");
    g.restore();
    this.motes(0);
    g.save();
    g.globalAlpha = 0.36;
    const owl = 1310 + this.dx * 1.6;
    sprite(p, "hoot", owl, 112 + this.dy, 68, 68);
    if (t % 6200 > 150)
      for (const d of [-9, 9]) p.glow(owl + d, 104 + this.dy, 7, "#ffb442");
    const mx = ((t * 0.058) % (w + 300)) - padX - 150,
      my = 370 + 74 * sin(t * 0.001) + this.dy;
    p.image("moth", mx, my, 32, 8 + 20 * Math.abs(sin(t * 0.013)));
    p.glow(mx, my, 35, "#f993ce");
    g.restore();
    const pit = g.createLinearGradient(0, 735, 0, 1110);
    pit.addColorStop(0, "#06102900");
    pit.addColorStop(0.42, "#010a23a8");
    pit.addColorStop(1, "#040618f1");
    g.fillStyle = pit;
    g.fillRect(-padX, 735, w, 375 + padY);
    p.glow(1090, 1180, 340, "#2268a4");
  }
  shade(x: number, y: number, r: number, a = 0.7) {
    const g = this.p.g;
    g.save();
    g.translate(x, y);
    g.scale(r, Math.max(9, r * 0.15));
    g.globalAlpha *= a;
    const shadow = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, "#080316");
    shadow.addColorStop(1, "#08031600");
    g.fillStyle = shadow;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  floor(s: Sim) {
    const p = this.p,
      g = p.g,
      t = this.time;
    for (const block of s.level.terrain)
      block.points.forEach(([x, y], i) => {
        const [u, v] = block.points[(i + 1) % block.points.length];
        if (u - x < 280) return;
        for (const pos of [0.107, 0.86]) {
          const z = x + (u - x) * pos,
            b = y + (v - y) * pos;
          const size = pos < 0.5 ? 78 : 54;
          if (
            Math.abs(z - s.level.spawn.x) < 175 ||
            [...s.objects, ...(s.level.slots ?? []), ...s.parts].some(
              (a) => Math.abs(a.x - z) < 125 && Math.abs(a.y - b) < 125,
            )
          )
            continue;
          g.save();
          g.translate(z, b);
          g.rotate(0.025 * sin(t * 0.002 + z));
          p.image("cluster", 0, -size * 0.34, size * 1.3, size * 0.82);
          g.globalCompositeOperation = "lighter";
          g.globalAlpha = 0.38 + 0.1 * sin(t * 0.002 + z);
          p.glow(0, -size * 0.48, 110, "#ff6fb7");
          g.restore();
        }
      });
    const nodes = s.toys?.nodes ?? [
      ...s.objects,
      ...s.parts.map((a) => ({ ...a, id: a.id!, type: a.part })),
    ];
    for (const n of nodes) {
      if (
        !Number.isFinite(n.x) ||
        wire(n.type) ||
        s.broken.has(n.id) ||
        s.toys?.transit.has(n.id) ||
        (["dark_zone", "tube", "moth_jar"].includes(n.type) &&
          s.active.has(n.id))
      )
        continue;
      const { x, y } = n.type === "gate" ? n : s.coord(n);
      const r =
        (
          {
            burrow: 184,
            root_beast: 320,
            log: 255,
            gate: 90,
            plank: 110,
            bellows: 146,
          } as Record<string, number>
        )[n.type] ??
        loose[n.type]?.radius ??
        65;
      if (
        n.type === "dark_zone" ||
        n.type === "tube" ||
        (n.type === "gate" && s.active.has(n.id))
      )
        continue;
      this.shade(x, y + (loose[n.type]?.radius ?? 0), r);
      if (
        [
          "lantern_weight",
          "light",
          "glow_mushroom",
          "burrow",
          "moth_jar",
          "ember_lantern",
          "balloon",
        ].includes(n.type)
      ) {
        const color =
          n.type === "moth_jar"
            ? "#ff74b1"
            : n.type === "glow_mushroom"
              ? "#42ffda"
              : "#ffb348";
        this.lightAt(s.level, { x, y }, color);
      }
    }
  }
  lightAt(level: Level, q: XY, color: string) {
    let floor = Infinity;
    for (const b of level.terrain)
      b.points.forEach((v, i) => {
        const y = surface(v, b.points[(i + 1) % b.points.length], q.x);
        if (y >= q.y - 46) floor = Math.min(floor, y);
      });
    if (floor - q.y > 560) return;
    const g = this.p.g;
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = clamp(0.85 - (floor - q.y) / 820, 0.14, 0.82);
    g.translate(q.x, floor);
    g.scale(1, 0.32);
    this.p.glow(0, 0, 250, color);
    g.restore();
  }
  front(s: Sim) {
    const p = this.p,
      g = p.g,
      t = this.time,
      { w, h, padX, padY } = p.view;
    const { grade, foreground, effects, density } = this.style;
    this.lightAt(s.level, p.wick, "#ffae46");
    if (s.pip && !s.pip.home) this.lightAt(s.level, s.pip, "#ff9ace");
    g.save();
    if (effects.includes("mist")) {
      g.globalAlpha = Math.min(0.32, 0.22 * density);
      g.save();
      g.translate(0, 702 + 18 * sin(t * 0.00065));
      g.scale(1, 0.23);
      p.glow(960 + sin(t * 0.00023) * 860, 0, 1040, "#73bcde");
      g.restore();
    }
    this.motes(1);
    g.globalAlpha = 1;
    const shift = sin(t * 0.001) * 6 - this.dx * 0.8;
    if (foreground === "canopy" || foreground === "roots") {
      g.save();
      g.translate(960 + shift, 540 - this.dy * 0.66);
      g.transform(1, 0, 0.009 * sin(t * 0.0014), 1, 0, 0);
      if (foreground === "roots") g.scale(-1, 1);
      p.image("canopy", 0, 0, w + 216, h + 66);
      g.restore();
    }
    if (foreground === "canopy" || foreground === "ferns")
      for (const i of [-1, 1]) {
        g.save();
        g.translate(960 + i * (792 + padX) + shift, 1072 + padY);
        g.rotate(i * 0.048 * sin(t * 0.0013 + i));
        g.scale(-i, 1);
        p.image("fern", 0, 0, 610, 246);
        g.restore();
      }
    g.globalAlpha = 0.034;
    g.fillStyle = grade;
    g.fillRect(-padX, -padY, w, h);
    g.restore();
  }
}
