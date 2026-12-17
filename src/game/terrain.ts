import type { viewport } from "./viewport";
import type { Level } from "../engine/types";

// Bake only the static silhouettes. The top edges use the same increasing-x
// convention as the floor sampler. Cut the bark at the exact polygon boundary.
export class Terrain {
  private cache?: HTMLCanvasElement;
  private tile?: HTMLImageElement;
  private geometry = "";
  draw(
    g: CanvasRenderingContext2D,
    level: Level,
    root: HTMLImageElement,
    view: ReturnType<typeof viewport>,
  ) {
    // A PNG can have dimensions before its pixels are ready. Never cache that
    // incomplete draw, especially when arriving from another level on mobile.
    const tile = root?.complete && root.naturalWidth ? root : undefined;
    const geometry =
      JSON.stringify(level.terrain) +
      ":" +
      view.w +
      ":" +
      view.h +
      ":" +
      g.canvas.width;
    if (!this.cache || geometry !== this.geometry || this.tile !== tile) {
      this.geometry = geometry;
      this.tile = tile;
      const canvas = (this.cache = document.createElement("canvas"));
      canvas.width = g.canvas.width;
      canvas.height = g.canvas.height;
      const ctx = canvas.getContext("2d")!;
      const { w, h, padX, padY } = view;
      ctx.scale(canvas.width / w, canvas.height / h);
      ctx.translate(padX, padY);
      for (const polygon of level.terrain) {
        // Extend the outermost roots into the shaded frame, leaving actual pits intact.
        const points = polygon.points.map(([x, y]) => [
          x === 0 ? -padX : x === 1920 ? 1920 + padX : x,
          y === 1080 ? 1080 + padY : y,
        ]);
        const body = new Path2D();
        for (const [x, y] of points) body.lineTo(x, y);
        body.closePath();
        ctx.save();
        ctx.clip(body);
        const cliff = ctx.createLinearGradient(0, 760, 0, 1090);
        cliff.addColorStop(0, "#080917");
        cliff.addColorStop(0.55, "#060918dc");
        cliff.addColorStop(1, "#08112666");
        ctx.fillStyle = cliff;
        ctx.fill(body);
        // Pit sides and walls have inward-facing strands of dark wood.
        points.forEach(([x, y], i) => {
          const [u, v] = points[(i + 1) % points.length];
          if (x !== u) return;
          const sign = Math.sign(v - y);
          const length = Math.abs(v - y);
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(sign, sign);
          let shade = ctx.createLinearGradient(-112, 0, 0, 0);
          shade.addColorStop(0, "#090b1a");
          shade.addColorStop(0.85, "#34273d");
          shade.addColorStop(1, "#735464");
          ctx.fillStyle = shade;
          ctx.fillRect(-112, 0, 112, length);
          for (let j = 0; j < 7; j++) {
            const offset = -6 - j * 13;
            ctx.beginPath();
            ctx.moveTo(offset, 0);
            for (let d = 0; d < length; d += 150)
              ctx.bezierCurveTo(
                offset - 35,
                d + 80,
                offset + 20,
                d + 80,
                offset,
                d + 150,
              );
            ctx.strokeStyle = j % 2 ? "#120e22" : "#090919a6";
            ctx.lineWidth = 7 + j;
            ctx.stroke();
            ctx.strokeStyle = "#b177622e";
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          ctx.restore();
        });
        ctx.restore();
        points.forEach(([x, y], i) => {
          const [u, v] = points[(i + 1) % points.length];
          if (u <= x) return;
          const d = Math.hypot(u - x, v - y);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.atan2(v - y, u - x));
          ctx.beginPath();
          ctx.rect(0, -16, d, 162);
          ctx.clip();
          const count = Math.max(1, Math.round(d / 850)),
            w = d / count;
          ctx.fillStyle = "#403024";
          ctx.fillRect(0, 0, d, 48);
          if (tile)
            for (let j = 0; j < count; j++) {
              ctx.save();
              ctx.translate(j * w, 0);
              if (j % 2) {
                ctx.translate(w, 0);
                ctx.scale(-1, 1);
              }
              ctx.drawImage(
                tile,
                -6,
                -12,
                w + 12,
                Math.min(156, Math.max(92, w * 0.21)),
              );
              ctx.restore();
            }
          // A continuous fine moss rim remains readable in the darkest scenes.
          for (let j = 0; j < d; j += 4) {
            const h = 3 + Math.sin(j * 0.14) + Math.sin(j * 0.47);
            ctx.fillStyle = ["#baca58", "#e5d877", "#828c32", "#a3ae4c"][
              (j / 4) % 4
            ];
            ctx.fillRect(j, -h, 4, h + 1);
          }
          ctx.fillStyle = "#ffea8d55";
          ctx.fillRect(0, -1, d, 2);
          const shade = ctx.createLinearGradient(0, 15, 0, 130);
          shade.addColorStop(0, "#05091900");
          shade.addColorStop(0.8, "#0509198c");
          shade.addColorStop(1, "#05091911");
          ctx.fillStyle = shade;
          ctx.fillRect(0, 15, d, 115);
          ctx.restore();
        });
      }
    }
    const { w, h, padX, padY } = view;
    g.drawImage(this.cache, -padX, -padY, w, h);
    if (padX > 0)
      for (const side of [-1, 1]) {
        g.save();
        g.translate(side === 1 ? 1920 : 0, 0);
        g.scale(side, 1);
        const shade = g.createLinearGradient(-24, 0, padX, 0);
        shade.addColorStop(0, "#03071d00");
        shade.addColorStop(1, "#03071dd6");
        g.fillStyle = shade;
        g.fillRect(-24, -padY, padX + 24, h);
        g.restore();
      }
  }
}
