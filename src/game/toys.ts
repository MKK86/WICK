import type { Paint } from "./paint";
import type { Sim } from "../engine/sim";
import type { Fixture, Point } from "../engine/types";
import { width, critters, isToy } from "../engine/toybox";
import { loose } from "../parts/loose";
import { arc } from "../parts/slingshot_flower";
import { wire } from "../engine/connect";
const tiles: Record<
  string,
  { key: string; i: number; cols: number; rows: number }
> = {};
function atlas(key: string, cols: number, rows: number, names: string) {
  names
    .split(" ")
    .forEach(
      (name, i) =>
        (tiles[name] = { key: "assets/toybox/" + key + ".png", i, cols, rows }),
    );
}
atlas("cast", 3, 2, "snip nutkin hoot shelly croak shell");
atlas(
  "things",
  4,
  4,
  "seed stone acorn puffball dewdrop crate bucket balloon windmill gear funnel music_box ember_lantern slingshot_flower bouncy_cap button",
);
atlas(
  "blocks",
  3,
  4,
  "seesaw conveyor trapdoor hollow_log leaf_glider leaf_ferry brittle_branch shadow_moss sticky_sap hatch drawbridge perch",
);
tiles.light_button = tiles.button;
export function partAsset(name: string) {
  const key: Record<string, string> = {
    pulley: "sheave",
    lantern_weight: "lamp",
    fan: "turbine",
  };
  return tiles[name]?.key ?? key[name] ?? name;
}
export function sprite(
  p: Paint,
  type: string,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const tile = tiles[type];
  if (!tile) return;
  const image = p.texture(tile.key);
  if (!image?.naturalWidth) return;
  const a = image.naturalWidth / tile.cols,
    b = image.naturalHeight / tile.rows;
  p.g.drawImage(
    image,
    (tile.i % tile.cols) * a,
    Math.floor(tile.i / tile.cols) * b,
    a,
    b,
    x - w / 2,
    y - h / 2,
    w,
    h,
  );
}
// A raised drawbridge rotates around its left edge. Keep its selectable
// rope fitting on the painted wood, independent of the inactive collider.
export function fitting(o: Fixture, raised: boolean) {
  if (o.eyelet && o.type === "gate")
    return { ...o, y: o.y - (o.height ?? 300) / 2 - (raised ? 0 : 280) };
  if (o.eyelet && o.type === "drawbridge" && raised)
    return { ...o, x: o.x - width(o) / 2, y: o.y - width(o) * 0.35 };
  return o;
}
export function drawToys(p: Paint, s: Sim, build: boolean, t: number) {
  const box = s.toys;
  if (!box) return;
  const g = p.g;
  const phase = build ? t * 0.1 : s.tick;
  for (const n of box.nodes) {
    if (!box.live(n) || !wire(n.type)) continue;
    const pts = [n.from, n.via, n.to].flatMap((id) => {
      const end = id && box.node(id);
      if (!end) return [];
      const a = fitting(
        end.type === "gate" ? end : { ...end, ...box.at(end) },
        !s.active.has(id),
      );
      return [[a.x, a.y] as Point];
    });
    p.stroke(pts, "#28180f", 12);
    p.stroke(pts, n.type === "rope" ? "#ebcd90" : "#59d9cc", 7);
    g.setLineDash([4, 8]);
    g.lineDashOffset =
      n.type === "drive_band" ? -phase * (box.power.get(n.from!) ?? 0) : 0;
    p.stroke(pts, "#ffe7b6", 3);
    g.lineDashOffset = 0;
    g.setLineDash([]);
  }
  for (const o of box.nodes) {
    const k = o.id,
      type = o.type;
    if (!box.live(o) || box.transit.has(k) || wire(type)) continue;
    const { x, y, angle } = box.at(o),
      fixed = s.objects.some((n) => n.id === k);
    if (fixed && type === "plank") {
      p.board(x, y, width(o), angle, 18);
      continue;
    }
    if (!isToy(type)) {
      if (
        fixed &&
        ["glow_mushroom", "spring", "fan", "lantern_weight", "pulley"].includes(
          type,
        )
      )
        p.part({ ...o, part: type, x, y }, t);
      continue;
    }
    g.save();
    g.translate(x, y);
    const a = o.knobs?.rotation ?? o.rotation ?? 0;
    g.rotate(angle || (a * Math.PI) / 180);
    if (type === "fuse_vine") {
      const d = width(o);
      p.stroke(
        [
          [0, 0],
          [d, 0],
        ],
        "#452728",
        15,
      );
      p.stroke(
        [
          [0, 0],
          [d, 0],
        ],
        box.wet.has(k) ? "#55baca" : "#cf8d3c",
        7,
      );
      const tip = box.fuse(o);
      if (tip) p.glow(Math.hypot(tip.x - x, tip.y - y), 0, 65);
    } else if (type === "wick_light") {
      p.glow(0, 0, 162);
    } else if (type === "raft") {
      const w = width(o);
      p.board(0, 0, w, 0, 36);
      for (const side of [-1, 1])
        for (let i = -1; i <= 1; i++)
          p.stroke(
            [
              [side * w * 0.36 + 12 * i, -17],
              [side * w * 0.36 + 12 * i, 18],
            ],
            "#ebc16b",
            7,
          );
    } else if (type === "slingshot_flower" && (build || o.manual)) {
      if (build && (!o.manual || box.armed.has(k)))
        for (const [u, v] of arc(o.knobs?.angle, o.knobs?.power)) {
          if (v > 1080 - y) break;
          g.fillStyle = "#fff0bd";
          g.beginPath();
          g.arc(u, v, 6, 0, Math.PI * 2);
          g.fill();
        }
      sprite(p, type, 0, 15, 140, 130);
      if (o.manual && !box.fired.has(k) && build === (o.manual === "build")) {
        p.glow(0, 0, 105 + 15 * Math.sin(t * 0.006), "#ffc05b");
        if (!box.armed.has(k)) {
          const d = 42 + 20 * Math.sin(t * 0.004);
          p.text("↙", -d - 45, d, 62, "#ffdf95");
        }
      }
      if (o.load && !box.fired.has(k)) {
        sprite(p, o.load, 0, -12, 56, 56);
        if (o.manual && loose[o.load])
          p.text("×" + loose[o.load].mass, 93, 15, 37);
      }
    } else {
      if (box.power.has(k) && ["gear", "windmill"].includes(type))
        g.rotate(t * 0.003 * box.power.get(k)!);
      if (type === "nutkin" || type === "hoot") g.translate(0, -54);
      if (critters.includes(type)) {
        if (o.facing === "left") g.scale(-1, 1);
        if ((box.frozen.get(k) ?? 0) > s.tick)
          p.text("♫", 0, -64, 48, "#79ffed");
        else if (!build && !box.hidden.has(k))
          g.translate(0, Math.sin(t * 0.009) * 3);
      }
      if ((type === "ember_lantern" && !box.wet.has(k)) || type === "balloon")
        p.glow(0, 0, 134);
      if (type === "drawbridge" && !box.body(o)?.isActive()) {
        g.translate(-width(o) / 2, 0);
        g.rotate(-Math.PI / 2);
        g.translate(width(o) / 2, 0);
      }
      if (
        (["trapdoor", "perch", "shadow_moss"].includes(type) &&
          !box.body(o)?.isActive()) ||
        box.wet.has(k)
      )
        g.globalAlpha = 0.25;
      if (type === "leaf_ferry" && o.landing && build) {
        p.stroke(
          [
            [0, 0],
            [o.landing[0] - x, 0],
          ],
          "#e1ba76aa",
          4,
        );
      }
      if (type === "nutkin" && box.power.has(k))
        p.text(
          box.power.get(k)! > 0 ? "↻" : "↺",
          91,
          -50 + Math.sin(t * 0.004) * 6,
          64,
          "#86ffe3",
        );
      if (type === "bucket") {
        const value = box.loads.get(k) ?? 0;
        if (o.eyelet) {
          const filled = value >= (o.threshold ?? 1);
          g.fillStyle = "#05182de8";
          g.beginPath();
          g.roundRect(56, -58, 83, 50, 21);
          g.fill();
          p.text(
            value + "/" + (o.threshold ?? 1),
            98,
            -22,
            35,
            filled ? "#84ffe4" : "#ffe6ad",
          );
        } else if (value) p.text(String(value), 0, -97);
      }
      const horizontal = [
        "conveyor",
        "trapdoor",
        "perch",
        "shadow_moss",
        "brittle_branch",
        "leaf_ferry",
        "sticky_sap",
        "hollow_log",
        "drawbridge",
        "leaf_glider",
      ].includes(type);
      const size = loose[type]
        ? loose[type].radius * 2.35
        : ["snip", "shelly", "croak"].includes(type)
          ? 98
          : 124;
      sprite(
        p,
        type === "shelly" && box.hidden.has(k) ? "shell" : type,
        0,
        type === "bucket"
          ? -36
          : type.includes("button")
            ? -32
            : horizontal
              ? 8
              : 0,
        horizontal ? width(o) * 1.1 : size,
        horizontal ? 82 : size,
      );
    }
    if (type === "conveyor") {
      const speed = (box.power.get(k) ?? 0) * (o.facing === "left" ? -1 : 1);
      const span = width(o) * 0.85;
      if (speed)
        for (let offset = 0; offset < span; offset += 80) {
          const dx = ((offset + phase * 2.2) % span) - span / 2;
          p.text(
            speed > 0 ? "›" : "‹",
            Math.sign(speed) * dx,
            20,
            47,
            "#95fff4",
          );
        }
    }
    g.restore();
    if (
      o.eyelet ||
      type === "conveyor" ||
      type === "gear" ||
      type === "windmill" ||
      type === "nutkin"
    ) {
      const q = fitting(
        o.type === "gate" ? o : { ...o, x, y },
        !s.active.has(k),
      );
      const lit = box.power.has(k) || s.active.has(k);
      g.fillStyle = lit ? "#83ffe8" : "#271909";
      g.strokeStyle = "#ffe0a2";
      g.lineWidth = 5;
      g.beginPath();
      g.arc(q.x, q.y, 14, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    if (build && s.level.flood && loose[type])
      p.text("×" + loose[type].mass, x + 55, y, 34);
    if (box.nudged.has(k) && build) p.text("➜", x, y - 58, 48, "#ffdf95");
  }
}
export function cableGuide(p: Paint, nodes: Fixture[], pts: Point[]) {
  for (const a of nodes) {
    p.glow(a.x, a.y, 86, a.type === "pulley" ? "#ffc661" : "#2affe7");
    p.g.strokeStyle = "#fff3ac";
    p.g.lineWidth = 5;
    p.g.beginPath();
    p.g.arc(a.x, a.y, 37, 0, Math.PI * 2);
    p.g.stroke();
  }
  p.stroke(pts, "#ffdc92", 9);
}
