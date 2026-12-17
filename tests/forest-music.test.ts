import { expect, it, vi } from "vitest";
import { Mixer } from "../src/audio/mixer";
import { levels } from "../src/game/content";

it("keeps the fixed forest score playing through level changes, even during the first fade", () => {
  vi.useFakeTimers();
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal(
    "Audio",
    class {
      currentTime = 0;
      pause() {}
    },
  );
  try {
    const mixer = new Mixer();
    mixer.enter(levels[0]);
    const score = [...mixer.tracks.keys()][0];
    score.currentTime = 12;
    for (const level of levels.slice(1, 15)) mixer.enter(level);
    expect([...mixer.tracks.keys()]).toHaveLength(2);
    expect(mixer.tracks.get(score)?.path).toBe(
      "assets/music/01-dark-forest/world.ogg",
    );
    expect(score.currentTime).toBe(12);
  } finally {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
