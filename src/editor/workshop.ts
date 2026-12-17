import { check } from "../engine/schema";
import type { XY, Level, Point, Solution, Fixture } from "../engine/types";
import { distance } from "../engine/sim";
import schema from "../../schemas/level.json";
export class Workshop {
  bar = document.createElement("section");
  points: Point[] = [];
  kind = document.createElement("select");
  editing = false;
  history: Level[] = [];
  constructor(
    public level: Level,
    private mount: (level: Level) => void,
    private say: (t: string) => void,
  ) {
    this.level = structuredClone(level);
    this.bar.id = "editbar";
    document.body.append(this.bar);
    for (let name of [
      "terrain",
      "spawn",
      "erase",
      ...schema.properties.fixed.items.properties.type.enum,
      ...schema.properties.tray.items.properties.part.enum.map(
        (k) => "tray " + k,
      ),
    ]) {
      this.kind.add(new Option(name.replaceAll("_", " "), name));
    }
    this.kind.onchange = () => {
      this.points = [];
    };
    this.bar.append(this.kind);
    this.add("Finish shape", () => {
      if (this.points.length < 3) return say("Tap at least three corners.");
      this.before();
      this.level.terrain.push({ type: "ground", points: this.points });
      this.points = [];
      this.mount(this.level);
    });
    this.add("Undo", () => {
      if (this.points.length) this.points.pop();
      else if (this.history.length) {
        this.level = this.history.pop()!;
        this.mount(this.level);
      }
    });
    this.add("JSON", () => this.edit());
    this.add("Test", () => {
      try {
        check(this.level);
        this.toggle(false);
      } catch (e) {
        this.say(String(e));
      }
    });
    this.add("Save", () => this.save());
    this.toggle(true);
  }
  add(t: string, fn: () => void) {
    let b = document.createElement("button");
    b.textContent = t;
    b.onclick = fn;
    this.bar.append(b);
  }
  before() {
    this.history.push(structuredClone(this.level));
  }
  toggle(value: boolean) {
    this.editing = value;
    this.bar.style.display = value ? "flex" : "none";
    this.mount(this.level);
    if (value)
      this.say(
        "Choose a tool, then tap the scene. JSON edits links and ranges.",
      );
  }
  link(o: Fixture) {
    this.before();
    while (this.level.fixed.some((a) => a.id === o.id)) o.id += "_";
    this.level.fixed.push(o);
    this.mount(this.level);
  }
  place(p: XY) {
    const type = this.kind.value,
      l = this.level;
    if (type === "terrain" || type === "tube") {
      this.points.push([p.x, p.y]);
      if (type === "terrain" || this.points.length < 3) return;
    }
    this.before();
    if (type === "spawn") Object.assign(l.spawn, p);
    else if (type === "erase") {
      let i = l.fixed.findIndex(
        (a) =>
          distance(a.path ? { x: a.path[0][0], y: a.path[0][1] } : a, p) < 96,
      );
      if (i >= 0) l.fixed.splice(i, 1);
      else
        l.terrain = l.terrain.filter(
          (t) => !t.points.some(([x, y]) => distance(p, { x, y }) < 70),
        );
    } else if (type.startsWith("tray ")) {
      let part = type.slice(5),
        existing = l.tray.find((a) => a.part === part);
      if (existing) existing.count++;
      else l.tray.push({ part, count: 1 });
      if (l.placement === "slots") l.slots?.push({ ...p, part });
      this.say(part + " added to tray");
    } else {
      let id = type + 1,
        serial = 1;
      while (l.fixed.some((o) => o.id === id)) id = type + ++serial;
      let o: Fixture = { type, id, ...p };
      if (type === "tube") {
        o.path = this.points;
        this.points = [];
      }
      if (type === "slingshot_flower" || type === "hatch") o.load = "seed";
      if (type === "hatch") o.auto = "play";
      if (type === "bellows")
        o.target = l.fixed.find((a) => a.type === "tube")?.id;
      if (type === "hook")
        o.target = l.fixed.find((a) => a.type === "gate")?.id;
      if (type === "root_beast")
        o.target = l.fixed.find((a) => a.type === "log")?.id;
      if (type === "log") o.landing = [p.x + 540, p.y];
      l.fixed.push(o);
    }
    this.mount(l);
  }
  edit() {
    let d = document.createElement("dialog"),
      a = document.createElement("textarea");
    a.value = JSON.stringify(this.level, null, 2);
    d.append(a);
    for (let label of ["Apply", "Cancel"]) {
      let b = document.createElement("button");
      b.textContent = label;
      b.onclick = () => {
        if (label === "Apply")
          try {
            const next = check(JSON.parse(a.value));
            this.before();
            this.level = next;
            this.mount(next);
          } catch (e) {
            alert(String(e));
            return;
          }
        d.close();
        d.remove();
      };
      d.append(b);
    }
    document.body.append(d);
    d.showModal();
  }
  record(p: Solution, win: boolean) {
    const list = win ? this.level.solutions : this.level.must_fail;
    list.push({ ...structuredClone(p), name: "Workshop " + (list.length + 1) });
    this.toggle(true);
    this.say("Replay recorded. Save to export.");
  }
  save() {
    try {
      check(this.level);
      let a = document.createElement("a");
      a.download = this.level.id.split("-").at(-1) + ".json";
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(this.level, null, 2)], {
          type: "application/json",
        }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (e) {
      this.say(String(e));
    }
  }
}
