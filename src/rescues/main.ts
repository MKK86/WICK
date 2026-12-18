import {
  puzzles,
  setup,
  outcome,
  dist,
  clamp,
  lift,
  cargo,
  stretch,
  shot,
  type Build,
  type P,
} from "./model";
import { canvas, pointer, resize } from "./paint";
import { render, type Drag } from "./scenes";
import "./style.css";
import musicUrl from "../../assets/music/01-dark-forest/world.ogg?url";
import clickUrl from "../../assets/sounds/click0.ogg?url";
import winUrl from "../../assets/sounds/win0.ogg?url";
import failUrl from "../../assets/sounds/fail0.ogg?url";

const main = document.querySelector("main")!;
main.innerHTML = `
<header><button id="list" aria-label="Choose puzzle">☰</button><div><h1></h1><h2></h2></div><button id="help" aria-label="Hint">?</button></header>
<footer><button id="undo" aria-label="Undo">↶</button><p aria-live="polite"></p><button id="play"></button></footer>
<dialog><div class="bar"><button id="audio">Sound off</button><b>W I C K</b><button id="close" aria-label="Close">✕</button></div><section></section></dialog>
<aside>Turn your phone sideways</aside>`;
main.prepend(canvas);
// Chromium can discard the synthetic click immediately following a drag.
// Handle a touch release once, only on the same button. Leave mouse,
// keyboard and accessibility clicks to the native button handlers.
main.addEventListener(
  "touchend",
  (event) => {
    const button = event.target;
    if (!(button instanceof HTMLButtonElement)) return;
    event.preventDefault();
    const touch = event.changedTouches[0];
    if (!touch || event.touches.length || button.disabled) return;
    if (document.elementFromPoint(touch.clientX, touch.clientY) === button)
      button.click();
  },
  { passive: false },
);
const el = (s: string) => document.querySelector<HTMLElement>(s)!;
const menu = document.querySelector("dialog")!;
const play = document.querySelector<HTMLButtonElement>("#play")!;
const undo = document.querySelector<HTMLButtonElement>("#undo")!;
const music = new Audio(musicUrl);
music.loop = true;
music.volume = 0.25;
let sound = false;
function fx(url = clickUrl) {
  if (sound) void new Audio(url).play().catch(() => {});
}
el("#audio").onclick = () => {
  sound = !sound;
  el("#audio").textContent = sound ? "Sound on" : "Sound off";
  if (sound) void music.play().catch(() => {});
  else music.pause();
};
let index = 0,
  p = puzzles[0],
  b = setup(p),
  previous: Build[] = [];
let phase: "edit" | "run" | "lost" | "won" = "edit";
let hint = false,
  elapsed = -1,
  drag: Drag | undefined,
  snapshot: Build | undefined,
  active: number | undefined,
  last: P[] = [];
let result = outcome(p, b);
const cleared = new Set<number>();
try {
  for (const n of JSON.parse(localStorage.getItem("rescue-stars") ?? "[]"))
    cleared.add(n);
} catch {
  /* Storage is optional in a WebView. */
}
function hud(note?: string) {
  el("h1").textContent = "0" + (index + 1) + "   ·   " + p.name;
  el("h2").textContent = p.goal;
  el("p").textContent =
    note ??
    (phase === "edit"
      ? hint
        ? p.hint
        : p.gesture
      : phase === "run"
        ? ""
        : result.message);
  el("p").dataset.phase = phase;
  play.textContent =
    phase === "won"
      ? index + 1 === puzzles.length
        ? "Levels"
        : "Next ›"
      : phase === "lost"
        ? "Retry"
        : phase === "run"
          ? "Stop"
          : p.kind === "launch"
            ? "Aim"
            : "▶︎ Play";
  undo.disabled = phase === "run" || (!previous.length && phase === "edit");
  el("#help").setAttribute("aria-pressed", String(hint));
}
function cancel() {
  if (snapshot) b = snapshot;
  snapshot = undefined;
  drag = undefined;
  active = undefined;
}
function edit() {
  cancel();
  phase = "edit";
  elapsed = -1;
  hint = false;
  hud();
}
function load(i: number) {
  cancel();
  index = i;
  p = puzzles[i];
  b = setup(p);
  last = [];
  previous = [];
  menu.close();
  edit();
}
function choose() {
  cancel();
  const section = el("section");
  section.replaceChildren();
  puzzles.forEach((v, i) => {
    const btn = document.createElement("button");
    btn.textContent = (cleared.has(i) ? "★ " : "0" + (i + 1) + "  ") + v.name;
    btn.onclick = () => load(i);
    section.append(btn);
  });
  menu.showModal();
}
el("#list").onclick = choose;
el("#close").onclick = () => menu.close();
el("#help").onclick = () => {
  cancel();
  if (phase !== "edit") edit();
  hint = !hint;
  hud();
  fx();
};
undo.onclick = () => {
  cancel();
  if (phase === "edit") b = previous.pop() ?? b;
  edit();
  fx();
};
function start() {
  phase = "run";
  elapsed = 0;
  result = outcome(p, b);
  hint = false;
  hud();
  fx();
}
play.onclick = () => {
  cancel();
  if (phase === "won") {
    if (index + 1 === puzzles.length) choose();
    else load(index + 1);
  } else if (phase !== "edit") edit();
  else if (p.kind === "launch") {
    hint = true;
    hud("Hold the glowing seed, pull back and let go.");
  } else start();
};
const pick = (pts: P[], q: P, r = 48) => {
  let i = -1;
  pts.forEach((a, j) => {
    if (dist(a, q) <= r) {
      r = dist(a, q);
      i = j;
    }
  });
  return i;
};
function save() {
  if (snapshot) {
    previous.push(snapshot);
    if (previous.length > 40) previous.shift();
  }
  snapshot = undefined;
  hint = false;
  hud();
  fx();
}
canvas.onpointerdown = (e) => {
  if (
    active !== undefined ||
    menu.open ||
    phase === "run" ||
    phase === "won" ||
    e.button !== 0
  )
    return;
  if (phase === "lost") edit();
  const q = pointer(e);
  let i = -1;
  switch (p.kind) {
    case "relay":
      i = pick(b.lamps, q, 54);
      break;
    case "scale":
      i = pick(
        b.loaded.map((_, j) => cargo(p, b, j)),
        q,
      );
      break;
    case "tide":
      i = pick(p.wheels!, q, 57);
      break;
    case "drive":
      i = pick([...p.motors!, p.roller!], q, 59);
      break;
    case "prism":
      i = pick(p.mirrors!, q, 54);
      break;
    case "launch":
      i = pick([p.sling!], q, 68);
      break;
  }
  if (i < 0) {
    hud(p.gesture);
    return;
  }
  canvas.setPointerCapture(e.pointerId);
  active = e.pointerId;
  snapshot = JSON.parse(JSON.stringify(b)) as Build;
  drag = { i, start: q, q };
};
function move(e: PointerEvent) {
  if (!drag || active !== e.pointerId) return;
  const q = pointer(e);
  drag.q = q;
  if (p.kind === "relay") {
    const candidate = [clamp(q[0], 53, 907), clamp(q[1], 116, 409)];
    // Keep the grab handles accessible if the lamps are dragged over each other.
    if (!b.lamps.some((a, i) => i !== drag!.i && dist(a, candidate) < 88))
      b.lamps[drag.i] = candidate;
  }
  if (p.kind === "launch") b.pull = stretch(p, q);
}
canvas.onpointermove = move;
canvas.onpointercancel = (e) => {
  if (active === e.pointerId) cancel();
};
canvas.onpointerup = (e) => {
  if (!drag || active !== e.pointerId) return;
  move(e);
  const { i, q, start: from } = drag;
  const tap = dist(q, from) < 18;
  drag = undefined;
  active = undefined;
  switch (p.kind) {
    case "scale": {
      const [x, y] = lift(p, b).right;
      b.loaded[i] = tap
        ? !b.loaded[i]
        : Math.abs(q[0] - x) < 145 && Math.abs(q[1] - y + 28) < 100;
      break;
    }
    case "tide":
      b.open[i] = !b.open[i];
      break;
    case "drive": {
      const j = p.motors!.length;
      if (i === j) b.motor = tap ? -1 : pick(p.motors!, q, 85);
      else if (tap || dist(q, p.roller!) < 99) b.motor = i;
      else {
        cancel();
        hud("Pull the belt to the large wheel on the line.");
        return;
      }
      break;
    }
    case "prism":
      b.slope[i] *= -1;
      break;
    case "launch":
      if (dist(b.pull, p.sling!) < 15) {
        cancel();
        hud(p.gesture);
        return;
      }
      snapshot = undefined;
      last = shot(p, b).path;
      start();
      return;
  }
  save();
};
window.addEventListener("keydown", (e) => {
  if (menu.open || e.repeat) return;
  if (e.key === "Escape") choose();
  if (e.code === "Space") {
    e.preventDefault();
    play.click();
  }
  if (e.code === "KeyZ") undo.click();
  if (e.code === "KeyR") edit();
});
let prev = 0;
function frame(now: number) {
  const dt = clamp((now - prev) / 1000, 0, 0.1);
  prev = now;
  if (!menu.open && phase === "run") {
    elapsed += dt;
    if (elapsed >= result.seconds) {
      phase = result.win ? "won" : "lost";
      if (result.win) {
        cleared.add(index);
        try {
          localStorage.setItem("rescue-stars", JSON.stringify([...cleared]));
        } catch {
          /* In-memory progress still works. */
        }
      }
      hud();
      fx(result.win ? winUrl : failUrl);
    }
  }
  render({ p, b, t: now / 1000, elapsed, drag, last, win: phase === "won" });
  requestAnimationFrame(frame);
}
window.addEventListener("resize", resize);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancel();
    music.pause();
  } else if (sound) void music.play().catch(() => {});
});
resize();
load(0);
requestAnimationFrame(frame);
