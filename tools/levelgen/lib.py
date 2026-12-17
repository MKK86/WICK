import json, os
F = 780
def g(x0, x1, y=F, bottom=1080):
    return {"type": "ground", "points": [[x0, y], [x1, y], [x1, bottom], [x0, bottom]]}
def blk(x0, x1, top, bottom=F):
    return {"type": "ground", "points": [[x0, top], [x1, top], [x1, bottom], [x0, bottom]]}
SW = [{"type": "sleepwalker", "color": c} for c in ("pink", "teal", "purple")]
def spawn(x=195, interval=1.5, y=F, d="right"): return {"x": x, "y": y, "direction": d, "interval_s": interval}
def P(part, x, y, **kw):
    d = {"part": part, "x": x, "y": y}
    for k in ("facing", "id", "fragile"):
        if k in kw: d[k] = kw.pop(k)
    if kw: d["knobs"] = kw
    return d
def S(name, parts=(), taps=()): return {"name": name, "parts": list(parts), "taps": list(taps)}
def nudge(t, d=1): return {"at": "build", "action": "nudge", "target": t, "direction": d}
def aim(t, a, p): return {"at": "build", "action": "aim", "target": t, "angle": a, ("aimAt" if isinstance(p,str) else "power"): p}
JAR = {"target": "moth_jar", "at": "build"}
def tap(t, action=None, at="build", at_s=None):
    d = {"target": t, "at": at}
    if action: d["action"] = action
    if at_s is not None: d = {"target": t, "at_s": at_s, **({"action": action} if action else {})}
    return d
def fx(type, id, x=None, y=None, **kw):
    d = {"type": type, "id": id}
    if x is not None: d["x"] = x
    if y is not None: d["y"] = y
    d.update(kw); return d
burrow = lambda x=1790, y=F: fx("burrow", "burrow", x, y)
jar = lambda x, y, **kw: fx("moth_jar", "moth_jar", x, y, **kw)
def level(out, n, title, intro, diff, teaches, terrain, fixed, tray, sols, fails, par, scene,
          clues=(), creatures=SW, tutorial=False, slots=None, machine=25, solve=90, sp=None,
          hints=None, nudges=None, flavour=None, scenery=None):
    d = {"id": f"01-{n:02d}", "world": "01-dark-forest", "title": title, "intro_text": intro,
         "tutorial": tutorial, "difficulty": diff, "teaches": teaches, "terrain": terrain, "fixed": fixed,
         "creatures": creatures, "spawn": sp or spawn(), "tray": tray}
    if flavour is not None: d["flavour"] = flavour
    if hints: d["hints"] = hints
    if nudges is not None: d["nudges"] = nudges
    if slots: d["slots"] = slots
    d.update({"placement": "slots" if slots else "free", "par_parts": par,
              "target_times": {"solve_s": solve, "machine_s": machine},
              "solutions": sols, "must_fail": fails,
              "background": {"image": f"assets/backgrounds/01-dark-forest/{n:02d}.png", "scene": scene},
              "story_clues": list(clues), "music_override": None})
    os.makedirs(out, exist_ok=True)
    p = f"{out}/{n:02d}.json"; json.dump(d, open(p, "w"), indent=2); return p
