import { expect, it, vi } from "vitest";
import { Mixer } from "../src/audio/mixer";
import one from "../content/_fixtures/v1/01.json";
import two from "../content/_fixtures/v1/02.json";
import { check } from "../src/engine/schema";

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
    // Ambient audio is generated during build and absent on a clean checkout.
    const mixer = new Mixer({
      "/assets/music/01-dark-forest/world.ogg": "score.ogg",
      "/assets/sounds/ambient/01-dark-forest.ogg": "night.ogg",
    });
    mixer.enter(check(one));
    const score = [...mixer.tracks.keys()][0];
    score.currentTime = 12;
    for (let i = 0; i < 14; i++) mixer.enter(check(i % 2 ? one : two));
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
