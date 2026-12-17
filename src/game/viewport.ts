// The puzzle stays at 1920 × 1080. The camera reveals more forest outside it.
// Limit the *total* number of pixels drawn on both canvases on wide phones.
export function viewport(width: number, height: number, touch: boolean) {
  const ratio = Math.max(1, width / Math.max(1, height));
  const wide = ratio >= 16 / 9;
  const w = wide ? 1080 * ratio : 1920;
  const h = wide ? 1080 : 1920 / ratio;
  const padX = (w - 1920) / 2,
    padY = (h - 1080) / 2;
  const scale = Math.sqrt((touch ? 1280 * 720 : 1920 * 1080) / (w * h));
  return {
    w,
    h,
    padX,
    padY,
    pixelsX: Math.round(w * scale),
    pixelsY: Math.round(h * scale),
  };
}

export function toWorld(v: ReturnType<typeof viewport>, x: number, y: number) {
  return { x: Math.round(x * v.w - v.padX), y: Math.round(y * v.h - v.padY) };
}

export function fullScreenControl() {
  // The Android package and installed standalone apps already own the screen.
  if (
    location.protocol === "file:" ||
    matchMedia("(display-mode: standalone)").matches
  )
    return;
  const enter = document.createElement("button");
  enter.id = "fullscreen";
  enter.textContent = "⛶";
  enter.ariaLabel = "Full screen";
  enter.title = "Full screen";
  document.body.append(enter);
  function sync() {
    enter.hidden = !!document.fullscreenElement;
  }
  document.addEventListener("fullscreenchange", sync);
  sync();
  enter.onclick = async () => {
    try {
      await document.documentElement.requestFullscreen({
        navigationUI: "hide",
      });
    } catch {
      const help = document.createElement("dialog");
      help.textContent =
        "This browser won’t go full screen. Open WICK in Chrome from the browser menu, or use the Android app.";
      const close = document.createElement("button");
      close.textContent = "OK";
      close.onclick = () => help.close();
      help.onclose = () => help.remove();
      help.append(document.createElement("br"), close);
      document.body.append(help);
      help.showModal();
      return;
    }
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (mode: string) => Promise<void>;
    };
    try {
      await orientation?.lock?.("landscape");
    } catch {
      /* Rotation is optional. */
    }
  };
}
