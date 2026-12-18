import { seatPlank } from "./parts/plank";
import { partAsset } from "./game/toys";
import { followTilt } from "./game/forest";
import { lineDistance } from "./engine/toybox";
import { snap } from "./engine/drop";
import {
  anchors,
  wire,
  nearestAnchor,
  cablePiece,
  directHoists,
  pulleyRoute,
  threadPulley,
} from "./engine/connect";
import { loose } from "./parts/loose";
import { cableGuide, fitting } from "./game/toys";
import type { Fixture } from "./engine/types";
import { viewport, toWorld, fullScreenControl } from "./game/viewport";
import { Workshop } from "./editor/workshop";
let editor: Workshop | undefined;
import { Mixer } from "./audio/mixer";
const sound = new Mixer();
window.addEventListener("pointerdown", () => sound.resume(), { once: true });
window.addEventListener("keydown", () => sound.resume(), { once: true });
import {
  Wallet,
  nudge,
  prices,
  settings,
  preview,
  type Tier,
} from "./game/hints";
const wallet = new Wallet();
let demo: Sim | undefined,
  example: Piece | undefined,
  demoTime = 0;
import { result, save } from "./game/results";
let solve = 0,
  locked = 0,
  hinted = false,
  relaxed = false;
import Phaser from "phaser";
import "./ui/theme.css";
import { Sim, empty, distance, position, clamp } from "./engine/sim";
import { cheerTicks } from "./game/animation";
import { Paint, textures } from "./game/paint";
import { levels } from "./game/content";
import type { Piece, Point, XY, Solution, Level, Tap } from "./engine/types";
const el = (id: string) => document.getElementById(id)!;
document.body.insertAdjacentHTML(
  "beforeend",
  '<section id="clock"></section><div id="rescued" role="status"></div><div id="title"></div><div id="veil"></div><div id="toast"></div><div id="tools"></div><div id="move"></div><div id="rack"><div id="tray"></div></div><button id="menu" aria-label="Menu">☰</button><div id="knobs"></div><dialog></dialog><div id="rotate">Turn to landscape to play WICK</div>',
);
const dialog = document.querySelector("dialog")!;
let level: Level,
  scene: Sim,
  plan: Solution = empty(),
  paint: Paint,
  build = true,
  paused = false,
  speed = 1,
  acc = 0,
  ended = false,
  victoryTicks = 0,
  furthest = 0,
  history: Solution[] = [],
  ghost: Point[][] = [],
  paths: Point[][] = [],
  fails = 0,
  target = { x: 415, y: 488 },
  drag: Piece | undefined,
  origin: XY | undefined,
  selected = -1,
  ok = false,
  idx = 0,
  uid = 0;
let trayPan: { x: number; y: number; left: number } | undefined;
let cable = "",
  startAnchor: Fixture | undefined,
  via: Fixture | undefined,
  aiming: Fixture | undefined;
let aimPointer: number | undefined, aimOrigin: XY | undefined;
let missed: Piece | undefined,
  failMs = 0;
let previousAim: Fixture["knobs"];
function dropTool() {
  document.querySelector("#tray .connecting")?.classList.remove("connecting");
  if (aiming?.manual) aiming.knobs = previousAim;
  aimOrigin = aimPointer = undefined;
  cable = "";
  startAnchor = via = aiming = undefined;
}
function available() {
  return anchors(level.fixed, plan.parts, cable).map((o) => fitting(o, true));
}
function chooseAnchor(pt: XY) {
  const radius = Math.max(
    84,
    (28 * view.w) /
      document.querySelector("#main canvas")!.getBoundingClientRect().width,
  );
  return nearestAnchor(available(), pt, radius);
}
function sheave(o: Fixture) {
  return (
    cable === "rope" && o.type === "pulley" && level.fixed.some((f) => f.eyelet)
  );
}
function hoistTip(rope: Piece) {
  const wheels = [...level.fixed, ...plan.parts];
  if (
    wheels.some((w) => pulleyRoute(level.fixed, plan.parts, w)?.rope === rope)
  )
    return "Tap the pulley above the bucket to route the rope.";
  if (level.tray.some((t) => t.part === "pulley"))
    return "Drag the pulley above the bucket to route the rope.";
  return "Route the rope over a pulley to steady it.";
}
function thread(wheel: Fixture | Piece) {
  if (!pulleyRoute(level.fixed, plan.parts, wheel)) return false;
  remember();
  threadPulley(level.fixed, plan.parts, wheel);
  paint.burst(wheel.x, wheel.y);
  sound.play("drop");
  say("Rope routed over the pulley.", true);
  refresh();
  return true;
}
let timeout = 0,
  lastIdle = -1,
  lastBreath = -1;
function say(text: string, routing = false) {
  el("toast").classList.toggle("routing", routing);
  clearTimeout(timeout);
  el("toast").textContent = text;
  timeout = window.setTimeout(() => (el("toast").textContent = ""), 4000);
}
function button(
  parent: HTMLElement,
  label: string,
  fn: () => void,
  primary = false,
) {
  let b = document.createElement("button");
  const mark: Record<string, string> = {
    Ⅱ: "M5 3h5v18H5zm9 0h5v18h-5z",
    "▶": "M5 3l16 9-16 9z",
    "◀": "M19 3L3 12l16 9z",
  };
  if (mark[label]) {
    b.ariaLabel = label === "Ⅱ" ? "Pause" : label === "▶" ? "Right" : "Left";
    b.innerHTML =
      '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="' +
      mark[label] +
      '"/></svg>';
  } else b.textContent = label;
  b.onclick = fn;
  if (primary) b.className = "primary";
  parent.append(b);
  return b;
}
function menu(title: string) {
  dialog.replaceChildren();
  let h = document.createElement("h2");
  h.textContent = title;
  dialog.append(h);
  dialog.showModal();
}
function choose() {
  if (dialog.open) return;
  if (editor) {
    editor.toggle(!editor.editing);
    return;
  }
  menu("W I C K   ·   The Last Ember");
  sound.settings(dialog);

  levels.forEach((l, i) => button(dialog, l.title, () => openLevel(l, i)));
  dialog.append(document.createElement("hr"));
  button(dialog, relaxed ? "Show clocks" : "Relaxed mode", () => {
    relaxed = !relaxed;
    dialog.close();
  });
  button(dialog, "Workshop", () =>
    location.assign(location.protocol === "file:" ? "?workshop=1" : "/editor"),
  );
  button(dialog, "Resume", () => dialog.close(), true);
}
el("menu").onclick = choose;
function transition(id: string) {
  const node = el(id);
  node.classList.remove("show");
  void node.offsetWidth;
  node.classList.add("show");
}
function updateDots() {
  const row = el("rescued");
  if (row.childElementCount !== scene.people.length)
    row.replaceChildren(...scene.people.map(() => document.createElement("i")));
  if (row.dataset.home !== String(scene.home)) {
    row.dataset.home = String(scene.home);
    row.ariaLabel = scene.home + " of " + scene.people.length + " home";
    Array.from(row.children).forEach((dot, i) =>
      dot.classList.toggle("lit", i < scene.home),
    );
  }
}
window.addEventListener(
  "pointerdown",
  (e) => {
    const b = (e.target as Element).closest("button");
    if (!b || b.disabled) return;
    sound.play("click", 1, 1.3, 0.52);
    if (!b.classList.contains("playback")) return;
    const r = b.getBoundingClientRect(),
      ring = document.createElement("span");
    ring.className = "ripple";
    ring.style.left = r.x + r.width / 2 + "px";
    ring.style.top = r.y + r.height / 2 + "px";
    document.body.append(ring);
    setTimeout(() => ring.remove(), 550);
  },
  true,
);
function openLevel(l: Level, index = 0) {
  el("title").textContent = l.title;
  if (!capture) {
    transition("title");
    transition("veil");
  }
  el("rescued").removeAttribute("data-home");
  // Start over empty space so Wick never hides a chain or its pulley.
  target = [
    { x: 430, y: 532 },
    { x: 965, y: 356 },
    { x: 1160, y: 500 },
    { x: 720, y: 440 },
  ].find((point) =>
    l.fixed.every(
      (o) =>
        !(o.path ?? []).some(
          ([x, y]) => Math.hypot(x - point.x, y - point.y) < 165,
        ) &&
        (!Number.isFinite(o.x) ||
          Math.abs(o.x - point.x) > (o.type === "root_beast" ? 350 : 136)),
    ),
  ) ?? { x: 960, y: 330 };

  build = true;
  example = undefined;
  demo = undefined;
  level = l;
  el("clock").classList.toggle("sap", !!level.flood);
  missed = undefined;
  sound.enter(l);
  idx = index;
  fails = 0;
  solve = 0;
  locked = 0;
  hinted = false;
  history = [];
  plan = empty();
  ghost = [];
  reset();
  say(l.intro_text, !!l.flood);
}
function remember() {
  history.push(structuredClone(plan));
}
function undo() {
  if (build && history.length) {
    dropTool();
    plan = history.pop()!;
    say("");
    refresh();
  }
}
function reset() {
  if (!build) {
    sound.play("reset");
    // A gate or dark zone can stall forever, so abandoning a live attempt counts too.
    if (!editor && !ended && scene.tick > 0 && scene.status === "run") {
      fails++;
      wallet.award(scene);
    }
  }
  dialog.close();
  dropTool();
  failMs = 0;
  build = true;
  paused = ended = false;
  victoryTicks = 0;
  drag = undefined;
  speed = 1;
  furthest = 0;
  acc = 0;
  plan.taps = plan.taps.filter((a) => a.at === "build");
  refresh();
}
function refresh() {
  scene = new Sim(level, plan);
  if (build) scene.toys?.motors(true);
  controls();
}
function play() {
  if (!build) return reset();
  const emptySling = scene.objects.find(
    (o) => o.manual === "build" && !scene.toys?.armed.has(o.id),
  );
  if (emptySling) return say("Pull the flower back to aim first.", true);
  sound.play("play");
  say("");
  if (plan.parts.some((q) => q.part === "fan")) sound.play("fan");
  dropTool();
  missed = undefined;
  example = undefined;
  locked = solve;
  build = false;
  paths = level.creatures.map(() => []);
  refresh();
}
function input(t: Tap) {
  if (scene.status !== "run") return;
  paint.tap();
  sound.play("tap");
  if (build) {
    remember();
    if (t.action === "aim")
      plan.taps = plan.taps.filter(
        (a) => a.action !== "aim" || a.target !== t.target,
      );
    plan.taps.push({ ...t, at: "build" });
    refresh();
    return;
  }
  if (paused) return;
  if (furthest > scene.tick) {
    plan.taps = plan.taps.filter(
      (a) => a.at === "build" || a.at_s! < scene.tick / 120,
    );
    furthest = scene.tick;
    scene = new Sim(level, plan);
    while (scene.tick < furthest && scene.status === "run") scene.step();
    scene.events = [];
  }
  plan.taps.push({ ...t, at_s: scene.tick / 120 });
  const previous = scene.owner;
  scene.input(t);
  if (previous !== scene.owner) controls();
  if (!previous && scene.owner) say("Tap the log or press ACTION to lift it.");
  if (previous && !scene.owner) say("");
}
function action(action: string) {
  if (scene.owner) {
    let b = scene.objects.find((o) => o.id === scene.owner)!;
    input({ target: b.id, action });
    if (action === "action") {
      if (scene.approaching) say("Walking to the log…");
      else if (scene.lift) say("Lifting the log…");
      else say("The log is out of reach.");
    }
  }
}
function seek(t: number) {
  paused = true;
  scene = new Sim(level, plan);
  while (scene.tick < t && scene.status === "run") scene.step();
  scene.events = [];
  paths = paths.map((p) => p.slice(0, Math.floor(t / 15)));
  controls();
}
let timeline: HTMLInputElement;
function offerHints(parent: HTMLElement) {
  if (editor || fails < 3 || !level.solutions.length) return;
  button(parent, "Hints ✦ " + wallet.balance, () => {
    if (!build) reset();
    menu("Hints · " + wallet.balance + " glimmers");
    const detail = document.createElement("p");
    detail.textContent =
      "Earn one per creature, star and rescued moth. Hinted wins keep stars and skip rankings.";
    dialog.append(detail);
    function tier(id: Tier, label: string) {
      const cost = prices[id];
      button(dialog, label + "  ✦ " + cost, () => {
        if (!wallet.spend(id)) return;
        hinted = true;
        dialog.close();
        example = undefined;
        if (id === "nudge") say(nudge(level));
        if (id === "part") {
          example = level.solutions[0].parts[0];
          target = { x: example.x, y: example.y };
          say(settings(example));
        }
        if (id === "ghost") {
          demo = preview(level);
          demoTime = -1250;
          say(level.solutions[0].parts.map(settings).join(" • "));
        }
        controls();
      }).disabled = wallet.balance < cost;
    }
    tier("nudge", "Nudge");
    if (level.solutions[0].parts.length) tier("part", "Show a part");
    tier("ghost", "Full solution");
    button(dialog, "Back", () => dialog.close());
  }).className = "hints";
}
function stopDemo() {
  demo = undefined;
  say("");
  controls();
}
function drawDemo(t: number, delta: number) {
  const s = demo!;
  demoTime += Math.min(delta, 100);
  const last = s.tick;
  const until = Math.max(0, Math.floor(demoTime * 0.12));
  while (s.tick < until && s.status === "run") {
    paint.motion.capture(s);
    s.step();
  }
  s.events = [];
  const tap = level.solutions[0].taps
    .filter((a) =>
      a.at === "build" ? demoTime < 0 : (a.at_s ?? 0) * 120 <= s.tick,
    )
    .at(-1);
  const obj = s.objects.find((o) => o.id === tap?.target);
  if (obj && (last === 0 || (tap?.at_s ?? 0) * 120 >= last)) paint.tap();
  const aim = obj
    ? { x: obj.x, y: obj.y - (obj.type === "root_beast" ? 210 : 0) }
    : (s.parts[0] ?? target);
  paint.draw(
    s,
    t,
    false,
    aim,
    [],
    undefined,
    true,
    Math.max(0, until - s.tick),
  );
  const g = paint.g;
  g.fillStyle = "#77faf922";
  g.fillRect(-view.padX, -view.padY, view.w, view.h);
  paint.text(
    "Solution ghost  ·  " + (s.tick / 120).toFixed(1) + "s",
    960,
    85,
    48,
    "#abfff1",
  );
  if (obj && tap && (tap.at === "build" || s.tick - (tap.at_s ?? 0) * 120 < 90))
    paint.text(tap.action ?? "Tap", aim.x, aim.y - 100, 48, "#abfff1");
  if ((s.status !== "run" && until - s.tick > 145) || demoTime > 180000)
    stopDemo();
}
function controls() {
  let tools = el("tools"),
    tray = el("tray"),
    move = el("move");
  document.body.classList.toggle("running", !build);
  document.body.classList.toggle("paused", paused);
  tray.inert = !build;
  el("rack").hidden = !level.tray.length;
  updateDots();
  for (let h of [tools, move, el("knobs")]) h.replaceChildren();
  if (build) tray.replaceChildren();
  el("menu").hidden = !!demo;
  if (demo) {
    button(tools, "End preview", stopDemo, true);
    el("clock").textContent = "";
    return;
  }
  if (build) {
    button(move, "↶", undo).ariaLabel = "Undo";
    offerHints(move);
    for (let row of level.tray) {
      let count =
        row.count - plan.parts.filter((p) => p.part === row.part).length;
      const b = button(tray, "", () => {});
      b.title = row.part.replaceAll("_", " ") + " ×" + count;
      b.ariaLabel = b.title;
      b.dataset.part = row.part;
      if (level.tray.some((t) => wire(t.part))) {
        const caption = document.createElement("small");
        caption.textContent =
          (
            {
              drive_band: "Belt",
              glow_mushroom: "Glow",
              rope: "Rope",
              gear: "Gear",
              seesaw: "Seesaw",
              pulley: "Pulley",
            } as Record<string, string>
          )[row.part] ?? row.part;
        b.append(caption);
      }
      b.style.setProperty(
        "--delay",
        String(tray.childElementCount * -0.41) + "s",
      );
      const badge = document.createElement("b");
      badge.textContent = String(count);
      b.append(badge);
      const icon = document.createElement("canvas");
      icon.width = 176;
      icon.height = 176;
      const ctx = icon.getContext("2d")!;
      ctx.scale(1.16, 1.16);
      if (wire(row.part)) {
        ctx.strokeStyle = row.part === "rope" ? "#ffda91" : "#59d9cc";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(76, 76, 58, 39, -0.6, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const renderPart = () =>
          new Paint(ctx).part(
            {
              part: row.part,
              x: 76,
              y: ["plank", "pulley", "lantern_weight"].includes(row.part)
                ? 76
                : 126,
            },
            0,
            true,
          );
        const sprite = textures[partAsset(row.part)];
        if (sprite && !sprite.complete)
          sprite.addEventListener("load", renderPart, { once: true });
        else renderPart();
      }
      b.prepend(icon);
      b.disabled = count < 1;
      b.style.opacity = count ? "1" : ".45";
      b.onpointerdown = (e) => {
        if (!count) return;
        dropTool();
        if (wire(row.part)) {
          cable = row.part;
          b.classList.add("connecting");
          say(
            cable === "rope"
              ? "Tap one ring, then a pulley, then the other ring."
              : "Tap two glowing shafts to join them.",
          );
          el("knobs").replaceChildren();
          return;
        }
        if (tray.scrollWidth > tray.clientWidth)
          trayPan = { x: e.clientX, y: e.clientY, left: tray.scrollLeft };
        sound.play("pick");
        b.classList.add("held");
        selected = -1;
        drag = { part: row.part, id: "p" + ++uid, ...world(e) };
        origin = undefined;
        ok = false;
        el("knobs").replaceChildren();
      };
    }
    const start = button(tools, "", play, true);
    start.classList.add("playback", "start");
    start.ariaLabel = "Play";
    start.title = "Play";
  } else {
    if (scene.owner && !paused) {
      button(move, "Ⅱ", () => {
        paused = true;
        controls();
      });
      for (let dir of ["left", "right"]) {
        let b = button(move, dir === "left" ? "◀" : "▶", () => {});
        b.onpointerdown = (e) => {
          b.setPointerCapture(e.pointerId);
          action(dir);
        };
      }
      button(tools, "Exit", () => action("exit"));
      const lift = button(tools, "ACTION", () => action("action"), true);
      const label = document.createElement("small");
      label.textContent = "Lift log";
      label.style.display = "block";
      lift.append(label);
    } else {
      button(move, paused ? "▶" : "Ⅱ", () => {
        paused = !paused;
        controls();
      });
      if (paused) {
        button(move, speed + "×", () => {
          speed = speed === 1 ? 2 : speed === 2 ? 0.25 : 1;
          controls();
        });
        timeline = document.createElement("input");
        timeline.type = "range";
        timeline.min = "0";
        timeline.max = String(furthest);
        timeline.value = String(scene.tick);
        timeline.ariaLabel = "Rewind";
        timeline.oninput = () => {
          paused = true;
        };
        timeline.onchange = () => seek(+timeline.value);
        tools.append(timeline);
      }
    }
    const retry = button(tools, "", reset, true);
    retry.classList.add("playback", "retry");
    retry.ariaLabel = "Reset";
    retry.title = "Reset";
    if (move.firstElementChild)
      move.firstElementChild.ariaLabel = paused ? "Resume" : "Pause";
  }
}
function removePart(index: number) {
  const id = plan.parts[index].id;
  plan.parts = plan.parts.filter(
    (q) => ![q.id, q.from, q.to, q.via].includes(id),
  );
  plan.taps = plan.taps.filter((t) => t.target !== id);
}
function knobs(i: number) {
  let p = plan.parts[i],
    k = el("knobs");
  k.replaceChildren();
  const r = document.querySelector("#main canvas")!.getBoundingClientRect();
  k.style.left =
    clamp(
      r.left + (r.width * (p.x + view.padX)) / view.w,
      120,
      innerWidth - 120,
    ) + "px";
  k.style.top = "50%";
  let spec = level.tray.find((a) => a.part === p.part)!;
  for (let [key, [a, b]] of Object.entries(spec.knobs ?? {})) {
    let tag = document.createElement("label");
    k.append(tag);
    let update = (v: number) => {
      sound.play("tick");
      p.knobs ??= {};
      const oldReach =
        p.part === "plank"
          ? Math.abs(
              Math.sin(((p.knobs.rotation ?? p.rotation ?? 0) * Math.PI) / 180),
            ) *
            (p.knobs.length ?? 1) *
            60
          : 0;
      p.knobs[key] = v;
      if (p.part === "plank") seatPlank(level, p, Math.max(60, oldReach + 9));
      tag.textContent = key + " " + p.knobs[key];
      scene = new Sim(level, plan);
    };
    tag.textContent = key;
    if (key === "rotation" || key === "angle" || key === "tilt") {
      let ring = document.createElement("div");
      ring.id = "dial";
      ring.textContent = "↻";
      k.append(ring);
      ring.onpointerdown = (e) => {
        remember();
        ring.setPointerCapture(e.pointerId);
      };
      ring.onpointermove = (e) => {
        if (!ring.hasPointerCapture(e.pointerId)) return;
        let rect = ring.getBoundingClientRect();
        let deg =
          (Math.atan2(e.clientY - rect.top - 60, e.clientX - rect.left - 60) *
            180) /
          Math.PI;
        update(clamp(Math.round(deg), a, b));
      };
    } else {
      let range = document.createElement("input");
      range.type = "range";
      range.min = "" + a;
      range.max = "" + b;
      range.step = "0.05";
      range.value = "" + (p.knobs?.[key] ?? 1);
      range.onpointerdown = remember;
      range.oninput = () => update(+range.value);
      k.append(range);
    }
  }
  if (["fan", "spring", "conveyor", "bellows"].includes(p.part))
    button(k, "Flip", () => {
      remember();
      p.facing = p.facing === "left" ? "right" : "left";
      refresh();
    });
  button(k, "Remove", () => {
    remember();
    removePart(i);
    refresh();
  });
  button(k, "Done", () => k.replaceChildren());
}
function world(e: PointerEvent) {
  const r = document.querySelector("#main canvas")!.getBoundingClientRect();
  return toWorld(
    view,
    (e.clientX - r.left) / r.width,
    (e.clientY - r.top) / r.height,
  );
}
const fingers = new Set<number>();
window.addEventListener("pointerdown", (e) => {
  if (!level || dialog.open || demo) return;
  fingers.add(e.pointerId);
  if (aimPointer !== undefined) return;
  if (fingers.size === 2 && build) {
    dropTool();
    drag = undefined;
    undo();
    return;
  }
  if (!(e.target instanceof HTMLCanvasElement)) return;
  el("knobs").replaceChildren();
  target = world(e);
  if (target.x < 0 || target.x > 1920 || target.y < 0 || target.y > 1080)
    return;
  paint.tap();
  if (editor?.editing && wire(editor.kind.value)) cable = editor.kind.value;
  if (build && cable) {
    const node = chooseAnchor(target);
    if (!node) {
      dropTool();
      say("Connection cancelled.");
    } else if (!startAnchor) {
      if (sheave(node)) say("Start at a brass ring, then go over the pulley.");
      else startAnchor = node;
    }
    return;
  }
  if (editor?.editing) {
    dropTool();
    editor.place(target);
    return;
  }
  let radius = Math.max(
    63,
    (28 * view.w) / e.target.getBoundingClientRect().width,
  );
  const sling = scene.toys?.nodes.find(
    (a) => a.manual && distance(a, target) < radius + 20,
  );
  if (sling && !paused && !ended && !scene.toys!.fired.has(sling.id)) {
    if (build !== (sling.manual === "build"))
      return say("Pull this flower during the ride.", true);
    aimPointer = e.pointerId;
    aimOrigin = target;
    previousAim = sling.knobs;
    target = { x: sling.x + 100, y: sling.y - 135 };
    aiming = sling;
    e.target.setPointerCapture(e.pointerId);
    say("");
    return;
  }
  if (build) {
    const fixedWheel = nearestAnchor(
      level.fixed.filter((o) => o.type === "pulley"),
      target,
      radius,
    );
    if (fixedWheel && thread(fixedWheel)) return;
    const picked = scene.toys?.nodes.find(
      (a) =>
        distance(a, target) < radius &&
        (loose[a.type] || a.type === "slingshot_flower"),
    );
    if (picked?.type === "slingshot_flower") {
      aiming = picked;
      return;
    }
    if (
      picked &&
      level.nudges !== 0 &&
      level.fixed.some((q) => q.id === picked.id)
    ) {
      markNudge(picked.id);
      return;
    }
    selected = plan.parts.findIndex(
      (p) => !wire(p.part) && distance(p, target) < radius,
    );
    if (selected < 0)
      selected = plan.parts.findIndex((p) => {
        if (!wire(p.part)) return false;
        const path = [p.from, p.via, p.to].flatMap((id) => {
          const node = id && scene.toys?.node(id);
          return node ? [fitting(node, true)] : [];
        });
        return lineDistance(path, target) < radius / 2;
      });
    if (selected >= 0 && wire(plan.parts[selected].part)) {
      knobs(selected);
      return;
    }
    if (selected >= 0) {
      origin = target;
      drag = structuredClone(plan.parts[selected]);
      return;
    }
  }
  let obj = scene.objects.find(
    (o) =>
      o.type === "moth_jar" &&
      Math.abs(target.x - o.x) < radius &&
      target.y <= o.y + radius &&
      target.y >= o.y - (o.chain_length ?? o.y) - radius,
  );
  if (obj) {
    if (obj.auto)
      return say(
        scene.objects.some((o) => o.id === obj.auto && o.manual)
          ? "Break the glass with a shot."
          : "The tube will shake this jar loose.",
        true,
      );
    if (obj.requires && !plan.parts.some((p) => p.part === obj.requires))
      return say("Plant the glow-mushroom first.");
    input({ target: obj.id });
    return;
  }
  if (!build) {
    if (scene.owner) {
      const log = scene.objects.find(
        (o) =>
          o.type === "log" &&
          o.id === scene.objects.find((q) => q.id === scene.owner)?.target,
      );
      if (
        log &&
        Math.abs(target.x - log.x) < (log.width ?? 600) / 2 + radius &&
        Math.abs(target.y - log.y) < radius
      ) {
        action("action");
        return;
      }
    }
    let beast = scene.objects.find(
      (o) =>
        o.type === "root_beast" &&
        Math.abs(target.x - o.x) < 340 &&
        target.y > o.y - 540 &&
        target.y < o.y + 50,
    );
    if (beast?.fragileSleep) return say("Keep the giant asleep.", true);
    if (beast) {
      input({ target: beast.id, action: "possess" });
      if (!scene.owner) say("Try the weight on the hook.");
      return;
    }
    const rope = scene.toys?.nodes.find(
      (a) =>
        a.type === "rope" &&
        a.cuttable &&
        scene.toys!.live(a) &&
        lineDistance(scene.toys!.cable(a), target) < radius,
    );
    if (rope) input({ target: rope.id, action: "cut" });
  }
});
function markNudge(id: string) {
  const taps = plan.taps.filter((a) => a.action === "nudge");
  const prior = taps.find((t) => t.target === id);
  if (!prior && taps.length >= (level.nudges ?? 1))
    return say("Nudge limit reached. Tap the marked object to clear it.");
  remember();
  if (prior) plan.taps = plan.taps.filter((t) => t !== prior);
  else plan.taps.push({ at: "build", target: id, action: "nudge" });
  refresh();
}
function updateDrag(e: PointerEvent) {
  let q = world(e);
  if (!drag) return;
  Object.assign(drag, q);
  snap(level, drag);
  ok = position(
    level,
    plan.parts.filter((_, i) => i !== selected),
    drag,
  );
}
window.addEventListener("pointermove", (e) => {
  if (!level || dialog.open || demo) return;
  if (trayPan) {
    if (
      Math.abs(e.clientY - trayPan.y) > 22 &&
      !el("tray").classList.contains("scrolling")
    )
      trayPan = undefined;
    else if (
      Math.abs(e.clientX - trayPan.x) > 12 ||
      el("tray").classList.contains("scrolling")
    ) {
      el("tray").classList.add("scrolling");
      el("tray").scrollLeft = trayPan.left + trayPan.x - e.clientX;
      drag = undefined;
      return;
    }
  }
  if (aiming) {
    if (aimPointer !== undefined && e.pointerId !== aimPointer) return;
    const q = world(e);
    const anchor = aimOrigin ?? aiming;
    aiming.knobs = {
      ...aiming.knobs,
      power: clamp(distance(anchor, q) / 240, 0.25, 1.5),
      angle: clamp(
        (Math.atan2(Math.max(0, q.y - anchor.y), anchor.x - q.x) * 180) /
          Math.PI,
        0,
        180,
      ),
    };
    return;
  }
  if (cable && startAnchor)
    via =
      nearestAnchor(
        available().filter((o) => o.type === "pulley"),
        world(e),
      ) ?? via;
  if (!drag) target = world(e);
  else updateDrag(e);
});
function settle() {
  trayPan = undefined;
  el("tray").classList.remove("scrolling");
  const b = document.querySelector<HTMLElement>("#tray .held");
  if (!b) return;
  b.classList.remove("held");
  b.animate(
    [
      { translate: "0 -11px" },
      { translate: "0 3px", offset: 0.64 },
      { translate: "0 0" },
    ],
    250,
  );
}
window.addEventListener("pointerup", settle, true);
window.addEventListener("pointercancel", () => {
  settle();
  fingers.clear();
  dropTool();
  drag = undefined;
  if (scene?.move) action("stop");
});
window.addEventListener("pointerup", (e) => {
  fingers.delete(e.pointerId);
  if (scene?.move) action("stop");
  if (aiming) {
    if (aimPointer !== undefined && e.pointerId !== aimPointer) return;
    const aim = { ...aiming };
    if (
      aimOrigin &&
      (distance(aimOrigin, world(e)) < 34 || aim.knobs === previousAim)
    ) {
      dropTool();
      return say(
        build
          ? "Pull back and down. Release to set the arc."
          : "Pull back and down. Release to fire.",
        true,
      );
    }
    dropTool();
    input({
      target: aim.id,
      action: aim.manual === "live" ? "fire" : "aim",
      angle: aim.knobs?.angle ?? 45,
      power: aim.knobs?.power ?? 1,
    });
    return;
  }
  if (cable && startAnchor) {
    const end = chooseAnchor(world(e));
    if (end && end.id === startAnchor.id) {
      say(
        cable === "rope"
          ? "Tap a pulley to route, or the other ring for a direct line."
          : "Tap the second shaft.",
      );
      return;
    }
    if (end && sheave(end)) {
      via = end;
      say("Now tap the other ring.");
      return;
    }
    const link =
      end && cablePiece(available(), cable, startAnchor, end, via?.id);
    dropTool();
    if (!link) return say("Drag to a different anchor.");
    const id = "p" + ++uid;
    if (editor?.editing) {
      editor.link({ ...link, id, type: link.part });
      return;
    }
    if (!position(level, plan.parts, link)) return say("Check the anchors.");
    remember();
    const placed = { ...link, id };
    plan.parts.push(placed);
    sound.play("drop");
    const direct = directHoists(level.fixed, plan.parts).find(
      (h) => h.rope === placed,
    );
    say(direct ? "A straight rope lets the bucket swing." : "", true);
    refresh();
    return;
  }
  if (!drag) return;
  updateDrag(e);
  let p = drag;
  drag = undefined;
  if (origin && distance(origin, world(e)) < 34) {
    if (thread(plan.parts[selected])) return;
    if (loose[p.part] && p.id) markNudge(p.id);
    else knobs(selected);
    return;
  }
  if (selected >= 0 && e.clientY >= el("tray").getBoundingClientRect().top) {
    remember();
    removePart(selected);
    refresh();
    return;
  }
  if (!ok) return say("Choose a matching slot or a clear surface.");
  remember();
  if (selected >= 0) plan.parts[selected] = p;
  else plan.parts.push(p);
  if (threadPulley(level.fixed, plan.parts, p))
    say("Rope routed over the pulley.", true);
  paint.burst(p.x, p.y);
  sound.play(p.part);
  sound.play("drop");
  paint.tap();
  refresh();
});
window.onkeydown = (e) => {
  if (demo) {
    if (e.code === "Escape") stopDemo();
    return;
  }
  if (editor?.editing) return;
  if (!level || e.repeat || dialog.open || e.target instanceof HTMLInputElement)
    return;
  let key = e.code;
  if (key === "Escape") return choose();
  if (key === "KeyR") return reset();
  if (key === "KeyZ") return undo();
  if (key === "Space") {
    e.preventDefault();
    if (scene.owner) action("action");
    else play();
  }
  if (["ArrowRight", "KeyD"].includes(key)) action("right");
  if (["ArrowLeft", "KeyA"].includes(key)) action("left");
  if (key === "KeyE") action("exit");
};
window.onkeyup = (e) => {
  if (["ArrowRight", "KeyD", "ArrowLeft", "KeyA"].includes(e.code))
    action("stop");
};
function finish() {
  ended = true;
  let win = scene.status === "win";
  sound.play(win ? "win" : "fail");
  if (win) setTimeout(() => sound.play("star"), 470);
  menu(
    win
      ? "All lights home"
      : scene.home + " of " + scene.people.length + " home!",
  );
  let starsWon = 0;
  if (win) {
    let r = result(
      locked,
      scene.tick / 120,
      plan.parts.length,
      level.par_parts,
      !!scene.pip?.home,
    );
    starsWon = r.stars;
    save(level.id, r, plan, !relaxed && !hinted);
    let stars = document.createElement("div");
    stars.id = "stars";
    stars.textContent = "★".repeat(r.stars) + "☆".repeat(3 - r.stars);
    dialog.append(stars);
    let score = document.createElement("p");
    score.textContent =
      Math.floor(r.score) +
      " points • " +
      r.count +
      " parts / par " +
      level.par_parts +
      (relaxed
        ? ""
        : " • Solve " +
          r.solve.toFixed(1) +
          "s • Machine " +
          r.machine.toFixed(1) +
          "s");
    dialog.append(score);
  }
  if (!editor) {
    const earned = wallet.award(scene, starsWon);
    const line = document.createElement("p");
    line.textContent =
      "✦ +" +
      earned +
      "  ·  " +
      wallet.balance +
      " glimmers" +
      (win && hinted ? "  ·  Hinted win" : "");
    dialog.append(line);
  }
  if (!win && level.flood && scene.failure) {
    const reason = document.createElement("p");
    reason.textContent = scene.failure.reason + ".";
    const pail = scene.objects.find((o) => o.type === "bucket");
    if (pail && scene.failure.reason.includes("sap")) {
      const load = scene.toys?.loads.get(pail.id) ?? 0;
      reason.textContent +=
        load < (pail.threshold ?? 1)
          ? " Bucket load " + load + " / " + (pail.threshold ?? 1) + "."
          : " The bucket filled. Check the gate rope.";
    }
    if (
      !scene.pip &&
      scene.objects.some((o) => o.type === "moth_jar" && o.auto)
    )
      reason.textContent += " Pip is still trapped.";
    dialog.append(reason);
    ghost = paths;
    fails++;
    offerHints(dialog);
  } else if (!win) {
    missed = level.tray.some((t) => wire(t.part))
      ? undefined
      : scene.failure?.closest;
    if (level.tray.some((t) => wire(t.part))) {
      const clue = document.createElement("p");
      const buckets = scene.objects.filter((o) => o.type === "bucket");
      const loaded = buckets.filter(
        (o) => (scene.toys?.loads.get(o.id) ?? 0) >= (o.threshold ?? 1),
      );
      const open = scene.objects.filter(
        (o) => o.type === "drawbridge" && scene.active.has(o.id),
      );
      const swinging = directHoists(level.fixed, plan.parts).find(
        ({ bucket }) =>
          !loaded.some((o) => o.id === bucket.id) &&
          scene.coord(bucket).y > bucket.y + 120,
      );
      clue.textContent = swinging
        ? "The bucket swung away. " + hoistTip(swinging.rope)
        : open.length
          ? "Watch the crossing where the first walker fell."
          : loaded.length
            ? "The bucket filled. Check its link to the bridge."
            : buckets.some((o) => scene.coord(o).y > o.y + 120)
              ? "The bucket fell before it could catch the load."
              : buckets.length
                ? "Watch where the seeds land. The bucket needs its full load."
                : scene.objects.some((o) => o.type === "brittle_branch")
                  ? "Watch which way the seed rolls. Did the branch break?"
                  : "Trace the moving parts back to their power source.";
      dialog.append(clue);
    }
    if (missed) {
      const clue = document.createElement("p");
      clue.textContent =
        "Try adjusting the highlighted " +
        missed.part.replaceAll("_", " ") +
        ".";
      dialog.append(clue);
    }
    ghost = paths;
    fails++;
    offerHints(dialog);
  }
  if (editor)
    button(dialog, "Record " + (win ? "solution" : "failure"), () =>
      editor?.record(plan, win),
    );
  button(dialog, "Retry", reset);
  if (win && !editor)
    button(
      dialog,
      "Next →",
      () =>
        openLevel(levels[(idx + 1) % levels.length], (idx + 1) % levels.length),
      true,
    );
}
dialog.oncancel = (e) => {
  if (ended) e.preventDefault();
};
const capture = import.meta.env.DEV
  ? (
      window as Window & {
        __wickShot?: {
          level: Level;
          plan: Solution;
          seconds?: number;
          placed: boolean;
        };
      }
    ).__wickShot
  : undefined;
function draw(t: number, delta: number) {
  if (capture) {
    delta = 0;
    t = 1200 + (capture.seconds ?? 0) * 1000;
  }
  if (!level || dialog.open || document.hidden) return;
  if (demo) return drawDemo(t, delta);
  if (build && Math.floor(t / 11000) !== lastIdle) {
    if (lastIdle >= 0) sound.play("idle");
    lastIdle = Math.floor(t / 11000);
  }
  if (build && Math.floor(t / 2350) !== lastBreath) {
    lastBreath = Math.floor(t / 2350);
    sound.play("breath", lastBreath % scene.people.length, 1, 0.55);
  }
  solve += delta / 1000;
  const left = level.flood ? level.flood.delay_s - scene.tick / 120 : 0;
  el("clock").textContent = level.flood
    ? scene.drainAt !== undefined
      ? "Draining"
      : left > 0
        ? "Sap in " + Math.ceil(left) + "s"
        : "Sap rising"
    : relaxed
      ? ""
      : (build
          ? "Solve " + solve.toFixed(1)
          : "Run " + (scene.tick / 120).toFixed(1)) + "s";
  if (!build && !paused && !ended) {
    acc +=
      Math.min(delta, 150) *
      0.12 *
      speed *
      (aiming?.manual === "live" ? 0.22 : 1);
    const priorOwner = scene.owner;
    while (acc >= 1 && scene.status === "run") {
      paint.motion.capture(scene);
      scene.step();
      acc--;
      if (scene.tick % 15 === 0)
        scene.people.forEach((p, i) => {
          if (!p.home) paths[i].push([p.x, p.y - 33]);
        });
    }
    if (priorOwner !== scene.owner) {
      controls();
      say(scene.lift ? "Lifting the log…" : "");
    }
    furthest = Math.max(furthest, scene.tick);
    if (timeline) {
      timeline.max = "" + furthest;
      timeline.value = "" + scene.tick;
    }
  }
  for (let event of scene.events) {
    let [key, i] = event.split(":");
    sound.play(
      key,
      Number(i) || 0,
      key === "spring"
        ? plan.parts.find((p) => p.part === "spring")?.knobs?.tension
        : 1,
      key === "fan"
        ? plan.parts.find((p) => p.part === "fan")?.knobs?.strength
        : 1,
    );
    let p = scene.people[+i];
    if (p?.mass === 3 && (key === "land" || key === "bumble_press"))
      paint.impact();
    if (key === "home" || key === "bumble_home")
      sound.play("star", 0, [1, 1.25, 1.5][(scene.home - 1) % 3]);
    if (p && ["home", "bumble_home", "spring", "bellows", "lost"].includes(key))
      paint.burst(p.x, p.y - 42);
    if (key === "possess" || key === "jar") paint.burst(target.x, target.y);
  }
  scene.events = [];
  if (scene.status !== "win") victoryTicks = 0;
  else if (!paused) victoryTicks += Math.min(delta, 100) * 0.12;
  paint.draw(
    scene,
    t,
    build,
    target,
    ghost,
    drag,
    ok,
    victoryTicks,
    build || paused || scene.status !== "run" ? 1 : acc,
  );
  if (aiming?.manual && aiming.knobs !== previousAim) paint.pull(aiming);
  if (build && example) {
    paint.g.save();
    paint.g.globalAlpha = 0.54 + 0.21 * Math.sin(t * 0.004);
    paint.glow(example.x, example.y, 120, "#84fff5");
    paint.part(example, t);
    paint.g.restore();
  }
  if (editor?.editing) {
    paint.stroke(editor.points, "#76ffce", 6);
    for (let [x, y] of editor.points) paint.text("●", x, y, 34);
    paint.text("⚑", level.spawn.x, level.spawn.y - 97, 54);
  }
  updateDots();
  if (build && missed) {
    paint.glow(missed.x, missed.y, 125, "#ffab40");
    paint.text("↓", missed.x, missed.y - 82, 72);
  }
  if (build && ok && drag?.part === "pulley") {
    const route = pulleyRoute(level.fixed, plan.parts, drag);
    if (route) {
      const ring = fitting(route.bridge, true);
      paint.glow(drag.x, drag.y, 100, "#80ffeb");
      paint.stroke(
        [
          [route.bucket.x, route.bucket.y],
          [drag.x, drag.y],
          [ring.x, ring.y],
        ],
        "#80ffeb",
        7,
      );
    }
  }
  if (cable && build)
    cableGuide(
      paint,
      available(),
      [startAnchor, via, startAnchor && target].flatMap((a) =>
        a ? [[a.x, a.y] as Point] : [],
      ),
    );
  if (scene.status === "fail") failMs += delta;
  if (!capture && !ended && (failMs >= 750 || victoryTicks >= cheerTicks))
    finish();
}
if (!capture) {
  fullScreenControl();
  followTilt();
}
const touch = matchMedia("(pointer: coarse)").matches;
const main = el("main");
const measure = () =>
  viewport(main.clientWidth, main.clientHeight, touch && !capture);
let view = measure();
let pixelScale = 1;
new Phaser.Game({
  type: Phaser.CANVAS,
  width: view.pixelsX,
  height: view.pixelsY,
  parent: "main",
  scale: { mode: Phaser.Scale.NONE },
  scene: {
    create() {
      const tex = this.textures.createCanvas(
        "world",
        view.pixelsX,
        view.pixelsY,
      )!;
      const image = this.add.image(0, 0, "world").setOrigin(0);
      paint = new Paint(tex.context);
      const resize = () => {
        view = measure();
        view.pixelsX = Math.round(view.pixelsX * pixelScale);
        view.pixelsY = Math.round(view.pixelsY * pixelScale);
        if (tex.width !== view.pixelsX || tex.height !== view.pixelsY) {
          this.scale.resize(view.pixelsX, view.pixelsY);
          tex.setSize(view.pixelsX, view.pixelsY);
          image.setSizeToFrame();
        }
        const sx = tex.width / view.w,
          sy = tex.height / view.h;
        tex.context.setTransform(sx, 0, 0, sy, view.padX * sx, view.padY * sy);
        paint.view = view;
      };
      resize();
      if (touch && !capture)
        paint.onSlow = () => {
          pixelScale = 0.76;
          resize();
        };
      const observer = new ResizeObserver(resize);
      observer.observe(main);
      this.events.once("shutdown", () => observer.disconnect());
      if (capture) {
        openLevel(capture.level);
        if (capture.placed) plan = capture.plan;
        refresh();
        el("toast").textContent = "";
        if (capture.seconds !== undefined) {
          build = false;
          const until = Math.round(capture.seconds * 120);
          while (scene.tick < until && scene.status === "run") {
            paint.motion.capture(scene);
            scene.step();
            scene.events = [];
          }
          controls();
        }
        const owner = scene.objects.find((o) => o.id === scene.owner);
        paint.wick = owner
          ? { x: owner.x + 43, y: owner.y - 207 }
          : { ...target };
        draw(1200, 0);
        Promise.allSettled(
          [...new Set(Object.values(textures))].map((i) => i.decode()),
        ).then(() => {
          requestAnimationFrame(() =>
            requestAnimationFrame(
              () => (document.body.dataset.captured = "yes"),
            ),
          );
        });
      } else if (
        levels.length &&
        (location.pathname.startsWith("/editor") ||
          new URLSearchParams(location.search).has("workshop"))
      ) {
        editor = new Workshop(
          levels[
            Number(new URLSearchParams(location.search).get("level")) || 0
          ] ?? levels[0],
          (l) => {
            document.body.classList.toggle(
              "editing",
              el("editbar").style.display !== "none",
            );
            openLevel(l);
          },
          say,
        );
      } else if (levels.length) {
        const id = location.pathname.match(/^\/play\/([^/]+)\/?$/)?.[1];
        const start = Math.max(
          0,
          levels.findIndex((l) => l.id === id),
        );
        openLevel(levels[start], start);
      } else say("Add a level to begin.");
    },
    update: draw,
  },
});
