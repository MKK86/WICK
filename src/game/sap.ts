import type { Sim } from "../engine/sim";
import type { Paint } from "./paint";
import { width } from "../engine/toybox";

export function paintRail(p: Paint, s: Sim, t: number) {
  for (const n of s.objects) {
    if (n.type !== "raft" || !n.landing) continue;
    const top = n.landing[1],
      x = n.x + width(n) / 2 - 18;
    const caught = s.toys?.times.has(n.id);
    p.stroke(
      [
        [x, top + 90],
        [x, top],
      ],
      "#271c19",
      26,
    );
    p.stroke(
      [
        [x, top + 90],
        [x, top],
      ],
      caught ? "#5afee3" : "#e7b46b",
      13,
    );
    for (let i = 0; i < 3; i++)
      p.text("⌃", x, top + i * 32 + 22, 40, "#faf7cb");
    p.glow(
      x,
      top + 82,
      72 + 15 * Math.sin(t * 0.005),
      caught ? "#4dffe0" : "#ffa43a",
    );
    if (caught) p.text("✓", x - 40, top - 28, 60, "#85ffe0");
  }
}

export function paintSap(p: Paint, s: Sim, t: number) {
  const g = p.g,
    y = s.sap;
  const left = -p.view.padX,
    right = 1920 - left,
    bottom = 1080 + p.view.padY;
  const ripple = (x: number) =>
    y + 3 * Math.sin(t * 0.003 + x / 38) + 2 * Math.cos(t * 0.0037 - x / 19);
  const gradient = g.createLinearGradient(0, y, 0, y + 260);
  gradient.addColorStop(0, "#ffdf87ed");
  gradient.addColorStop(0.07, "#ffae28d6");
  gradient.addColorStop(0.42, "#b24a0dec");
  gradient.addColorStop(1, "#401310");
  g.save();
  g.beginPath();
  g.moveTo(left, y);
  for (let x = left; x < right + 20; x += 16) g.lineTo(x, ripple(x));
  g.lineTo(right + 20, bottom);
  g.lineTo(left, bottom);
  g.closePath();
  g.fillStyle = gradient;
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = "#ffe19c";
  g.shadowColor = "#ff9200";
  g.shadowBlur = 14;
  g.stroke();
  g.shadowBlur = 0;
  for (let i = 0; i < 56; i++) {
    const x = left + ((i * 179) % (right - left)),
      z = (t * 0.00034 + i * 0.29) % 1;
    g.fillStyle = "rgba(255,235,148," + 0.55 * Math.sin(z * Math.PI) + ")";
    g.beginPath();
    g.arc(
      x + 5 * Math.sin(i + z * 6),
      y + 126 - 146 * z,
      2 + (i % 6),
      0,
      Math.PI * 2,
    );
    g.fill();
  }
  g.restore();
}
