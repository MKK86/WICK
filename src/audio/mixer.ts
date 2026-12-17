import { worlds } from "../game/content";
import type { Level } from "../engine/types";
import { seeded } from "../engine/physics";
import bank from "../../content/audio/sfx.json";
import special from "../../content/music/special_tracks.json";
const files = import.meta.glob<string>("/assets/**/*.ogg", {
  eager: true,
  query: "?url",
  import: "default",
});
export class Mixer {
  constructor(private readonly sources: Record<string, string> = files) {}
  music = 0.55;
  effects = 0.65;
  mute = false;
  enabled = false;
  random = seeded(14);
  current = "";
  tracks = new Map<
    HTMLAudioElement,
    {
      gain: number;
      ambient: boolean;
      path: string;
      timer?: number;
      retiring?: boolean;
    }
  >();
  resume() {
    if (this.enabled) return;
    this.enabled = true;
    for (const a of this.tracks.keys())
      a.play().catch(() => console.warn("Music unavailable", a.src));
  }
  adjust() {
    for (let [a, m] of this.tracks)
      a.volume = this.mute
        ? 0
        : m.gain * (m.ambient ? this.effects : this.music);
  }
  track(path: string, volume: number, duration: number, ambient = false) {
    const url = this.sources["/" + path];
    if (!url) console.warn("Missing audio", path);
    for (const [, track] of this.tracks)
      if (track.ambient === ambient && track.path === path && !track.retiring)
        return;
    let start = performance.now();
    const fade = (a: HTMLAudioElement, from: number, to: number) => {
      const m = this.tracks.get(a)!;
      clearInterval(m.timer);
      m.retiring = to === 0;
      const timer = (m.timer = window.setInterval(() => {
        let u = Math.min(
          1,
          (performance.now() - start) / Math.max(1, duration),
        );
        m.gain = from + (to - from) * u;
        this.adjust();
        if (u === 1) {
          clearInterval(timer);
          if (!to) {
            a.pause();
            this.tracks.delete(a);
          }
        }
      }, 40));
    };
    for (let [a, m] of this.tracks)
      if (m.ambient === ambient) fade(a, m.gain, 0);
    if (!url) return;
    const a = new Audio(url);
    a.volume = 0;
    a.loop = true;
    this.tracks.set(a, { gain: 0, ambient, path });
    fade(a, 0, volume);
    if (this.enabled) a.play().catch(() => console.warn(path));
  }
  screen(key: keyof typeof special) {
    this.track(special[key].track, 0.55, 1500);
  }
  enter(l: Level) {
    const w = worlds.find((x) => x.id === l.world);
    if (!w) return;
    const m = w.music,
      file = m.per_level_tracks.replace("<NN>", l.id.split("-").at(-1)!);
    this.track(
      l.music_override || (this.sources["/" + file] ? file : m.track),
      m.volume,
      this.current === l.world ? m.level_crossfade_ms : m.crossfade_ms,
    );
    if (this.current !== l.world)
      this.track(w.ambient.track, w.ambient.volume, m.crossfade_ms, true);
    this.current = l.world;
    this.random = seeded(14);
  }
  play(key: string, index = 0, pitch = 1, volume = 1) {
    if (this.mute || !this.enabled) return;
    let def = bank[key as keyof typeof bank];
    if (!def) return;
    let file = def.files[Math.floor(this.random() * def.files.length)],
      url = this.sources["/" + file];
    if (!url) return console.warn("Missing sound", file);
    let a = new Audio(url);
    a.volume = Math.min(1, def.volume * this.effects * volume);
    a.preservesPitch = false;
    a.playbackRate = Math.max(
      0.4,
      Math.min(
        3,
        pitch *
          [1, 1.12, 0.91][index % 3] *
          (def.pitch[0] + this.random() * (def.pitch[1] - def.pitch[0])),
      ),
    );
    a.play().catch(() => console.warn(file));
  }
  settings(parent: HTMLElement) {
    for (let key of ["music", "effects"] as const) {
      let label = document.createElement("label"),
        r = document.createElement("input");
      r.type = "range";
      r.min = "0";
      r.max = "1";
      r.step = ".05";
      r.value = String(this[key]);
      r.oninput = () => {
        this[key] = +r.value;
        this.adjust();
      };
      label.append(key + " ", r);
      parent.append(label);
    }
    let b = document.createElement("button");
    b.textContent = this.mute ? "Unmute" : "Mute";
    b.onclick = () => {
      this.mute = !this.mute;
      this.adjust();
      b.textContent = this.mute ? "Unmute" : "Mute";
    };
    parent.append(b, document.createElement("hr"));
  }
}
