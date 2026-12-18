import { dist, lerp, type P } from "./model";

export const canvas = document.createElement("canvas");
export const c = canvas.getContext("2d")!;
export const gold = "#ffda91",
  aqua = "#74fff1",
  rose = "#ff8f9e",
  ink = "#04101f";
export const colors = ["#ff9bb6", aqua, "#ceabff"];
const files = import.meta.glob<string>(
  [
    "/assets/backgrounds/01-dark-forest/*.png",
    "/assets/sprites/sleepwalker-*/{wait,cheer,idle,bump}_1.png",
    "/assets/sprites/{wick,moss-root,fern}.webp",
    "/assets/objects/{log,thorns,plank,glow_mushroom}.png",
    "/assets/canopy/{cog,lamp,sheave}.webp",
    "/assets/toybox/{things,blocks}.png",
  ],
  { eager: true, query: "?url", import: "default" },
);
const art: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) {
  const key = path.split("/").at(-1)!.split(".")[0];
  art[
    (path.includes("sleepwalker-")
      ? path.split("sleepwalker-")[1].split("/")[0]
      : "") + key
  ] = url;
}
const images = new Map<string, HTMLImageElement>();
const tiles: Record<string, number[]> = {
  seed: [0, 0],
  stone: [1, 0],
  acorn: [2, 0],
  crate: [1, 1],
  flower: [1, 3],
  ferry: [2, 1],
  perch: [2, 3],
};
export function pic(key: string, [x, y]: P, w: number, h = w, a = 0) {
  const tile = tiles[key],
    block = key === "ferry" || key === "perch";
  const id = tile ? (block ? "blocks" : "things") : key;
  let im = images.get(id);
  if (!im) {
    im = new Image();
    im.src = art[id];
    images.set(id, im);
  }
  if (!im.naturalWidth) return;
  const sw = im.naturalWidth / (tile ? (block ? 3 : 4) : 1),
    sh = im.naturalHeight / (tile ? 4 : 1);
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.drawImage(
    im,
    (tile?.[0] ?? 0) * sw,
    (tile?.[1] ?? 0) * sh,
    sw,
    sh,
    -w / 2,
    -h / 2,
    w,
    h,
  );
  c.restore();
}
export function line(
  a: P,
  b: P,
  color: string,
  width = 3,
  dash: number[] = [],
  offset = 0,
) {
  c.save();
  c.lineCap = "round";
  c.strokeStyle = color;
  c.lineWidth = width;
  c.setLineDash(dash);
  c.lineDashOffset = offset;
  c.beginPath();
  c.moveTo(a[0], a[1]);
  c.lineTo(b[0], b[1]);
  c.stroke();
  c.restore();
}
export function dot(
  [x, y]: P,
  r: number,
  fill: string,
  stroke = "",
  width = 2,
) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
export function glow(q: P, r: number, color: string) {
  const [x, y] = q,
    g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color + "b0");
  g.addColorStop(1, color + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function label(s: string, [x, y]: P, size = 23, color = gold) {
  c.font = "bold " + size + "px Georgia, serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  c.strokeStyle = "#051325e0";
  c.lineWidth = 5;
  c.strokeText(s, x, y);
  c.fillStyle = color;
  c.fillText(s, x, y);
}
export function arrow(a: P, b: P, color = gold, w = 4) {
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  line(a, b, color, w);
  for (const d of [-0.63, 0.63])
    line(
      b,
      [b[0] - 13 * Math.cos(angle + d), b[1] - 13 * Math.sin(angle + d)],
      color,
      w,
    );
}
export function pulse(q: P, r: number, t: number, color = gold) {
  dot(q, r, "#07192342", color, 2);
  dot(q, r + 3 + 5 * (1 + Math.sin(4 * t)), "transparent", color + "70", 2);
}
export function spray([x, y]: P, t: number, color = gold) {
  if (t < 0 || t > 1) return;
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4,
      r = (60 + 23 * (i % 4)) * t;
    dot(
      [x + r * Math.cos(a), y + r * Math.sin(a) + 75 * t * t],
      (1 - t) * (2 + (i % 4)),
      color,
    );
  }
}
export function friend(
  i: number,
  [x, y]: P,
  t: number,
  pose = "idle",
  size = 72,
) {
  const color = colors[i],
    active = pose === "cheer";
  const q = [
    x,
    y - (active ? Math.abs(Math.sin(t * 7)) * 14 : Math.sin(t * 3 + i) * 2),
  ];
  glow(q, size * 0.86, color);
  pic(["pink", "teal", "purple"][i] + pose + "_1", q, size, size);
  if (pose === "wait")
    label(
      "z",
      [x + size * 0.46, y - size * 0.48 - 4 * Math.sin(t * 3)],
      22,
      color,
    );
}
export function wick(q: P, t: number) {
  const [x, y] = q;
  glow(q, 82, "#ffa83e");
  pic("wick", [x, y + Math.sin(t * 3) * 4], 55, 84);
  for (let i = 0; i < 8; i++) {
    const k = (i * 0.123 + t * 0.4) % 1;
    dot([x - k * 79, y + 12 * Math.sin(i + t) - k * 20], 2.7 * (1 - k), gold);
  }
}
export function flow(a: P, b: P, t: number, color = aqua, width = 5) {
  line(a, b, ink, width + 4);
  line(a, b, color + "85", width);
  line(a, b, color, width * 0.7, [8, 18], -t * 90);
  if (dist(a, b) > 89) arrow(lerp(a, b, 0.42), lerp(a, b, 0.55), color, 3);
}

let sx = 1,
  sy = 1,
  offset = 0;
export function resize() {
  const d = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * d);
  canvas.height = Math.round(innerHeight * d);
  sx = Math.min(canvas.width / 960, canvas.height / 540);
  sy = canvas.height / 540;
  offset = (canvas.width - 960 * sx) / 2;
}
export function pointer(e: PointerEvent): P {
  return [
    ((e.clientX * canvas.width) / innerWidth - offset) / sx,
    (e.clientY * 540) / innerHeight,
  ];
}
export function forest(bg: string, t: number) {
  c.setTransform(sx, 0, 0, sy, offset, 0);
  const width = canvas.width / sx,
    edge = offset / sx;
  c.fillStyle = ink;
  c.fillRect(-edge, 0, width, 540);
  pic(bg, [480 + 5 * Math.sin(t * 0.3), 267], width + 16, 554);
  c.fillStyle = "#00102755";
  c.fillRect(-edge, 0, width, 540);
  const shade = c.createLinearGradient(0, 0, 0, 540);
  shade.addColorStop(0, "#020716ef");
  shade.addColorStop(0.24, "#03081944");
  shade.addColorStop(0.68, "#05071f30");
  shade.addColorStop(1, "#010618ee");
  c.fillStyle = shade;
  c.fillRect(-edge, 0, width, 540);
  for (let i = 0; i < 49; i++) {
    const q = [
      ((i * 227) % width) - edge + 12 * Math.sin(i + t * 0.53),
      460 - ((i * 73 + t * 7) % 400),
    ];
    const color = i % 3 ? gold : aqua;
    glow(q, 5, color);
    dot(q, 0.8 + 0.6 * Math.sin(i + t * 2), color);
  }
  for (const s of [-1, 1]) {
    c.save();
    c.translate(480 + (s * width) / 2, 517);
    c.scale(-s, 1);
    pic("fern", [55, 0], 270, 234, 0.05 * Math.cos(t * 0.55));
    c.restore();
  }
}
