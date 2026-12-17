from lib import *
import sys
OUT = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/lv2/out"
L = {}
def lv(n):
    def deco(f): L[n] = f; return f
    return deco

@lv(1)
def _():
    s = P("plank", 960, F, length=2)
    return level(OUT, 1, "First Light", "Bridge the gap. Tap the chain to free the moth.", 1, ["plank", "moth_jar"],
        [g(0, 875), g(1045, 1920)], [jar(620, 377), burrow()], [{"part": "plank", "count": 1}],
        [S("Bridge and free Pip", [s], [JAR]), S("Bridge only", [s])], [S("No parts"), S("Jar only", [], [JAR])], 1,
        "a mossy forest trail broken by a small dark gap, empty glass jars hanging from twisted branches, giant teal mushrooms behind",
        ["one hanging jar is cracked and empty, as if something escaped"], tutorial=True, slots=[s], solve=45, machine=20,
        hints="Drag the plank into the glowing slot over the gap.", flavour="contraption")

@lv(2)
def _():
    s = P("plank", 820, 420, length=2)
    fixed = [fx("seed", "seed", 440, 309), fx("button", "button", 1090, 420, target="gate"),
             fx("gate", "gate", 1450, F, height=330), jar(1650, 300), burrow()]
    terr = [g(0, 1920), {"type": "ground", "points": [[400, 330], [490, 330], [700, 420], [700, 460], [400, 460]]}, blk(940, 1240, 420, 460), blk(700, 716, 438, 460), blk(924, 940, 438, 460)]
    return level(OUT, 2, "Roll Along", "Tap the seed to give it a push.", 1, ["seed", "nudge", "button"],
        terr, fixed, [{"part": "plank", "count": 1}],
        [S("Roll to the button", [s], [nudge("seed")]), S("Roll and free Pip", [s], [nudge("seed"), JAR])],
        [S("No parts"), S("Plank but no push", [s]), S("Push but no plank", [], [nudge("seed")])], 1,
        "two mossy shelves floating above the forest path, a brass button on the right shelf, a round wooden gate on the path below",
        ["the button is carved with a tiny seed"], tutorial=True, slots=[s], solve=45, machine=20,
        hints="Place the plank between the shelves, then tap the seed.")

@lv(3)
def _():
    s = P("seesaw", 500, F)
    fixed = [fx("seed", "seed", 640, 700), fx("drawbridge", "bridge", 1120, F), fx("pulley", "wheel", 1080, 300),
             fx("bucket", "pail", 1080, 860), fx("rope", "line", 1100, 500, **{"from": "pail", "via": "wheel", "to": "bridge"}),
             jar(1450, 330), burrow()]
    return level(OUT, 3, "Flip", "The first walker can help the others.", 2, ["seesaw", "bucket", "drawbridge"],
        [g(0, 1000), g(1240, 1920)], fixed, [{"part": "seesaw", "count": 1}],
        [S("Fling into the bucket", [s]), S("Fling and free Pip", [s], [JAR])], [S("No parts")], 1,
        "a deep ravine with a raised wooden drawbridge, a rope running over an old pulley to an empty bucket, fireflies over the drop",
        ["the drawbridge is carved with moth wings"], tutorial=True, slots=[s], solve=45, machine=20,
        hints="Put the seesaw where the first walker will step on it.")


@lv(4)
def _():
    fixed = [fx("seed", "seed", 700, 759), fx("drawbridge", "bridge", 1200, F, width=400), fx("pulley", "wheel", 1140, 300),
             fx("bucket", "pail", 1140, 860), fx("rope", "line", 1160, 500, **{"from": "pail", "via": "wheel", "to": "bridge"}),
             jar(1600, 320), burrow()]
    tray = [{"part": "seesaw", "count": 1}, {"part": "plank", "count": 1, "knobs": {"length": [1, 3]}},
            {"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.3], "angle": [0, 40]}},
            {"part": "glow_mushroom", "count": 1}]
    return level(OUT, 4, "The Drawbridge", "The bridge needs a little weight on the other end.", 3, ["seesaw", "bucket", "free_placement"],
        [g(0, 1000), g(1400, 1920)], fixed, tray,
        [S("Seed into the bucket", [P("seesaw", 560, F)]),
         S("Jump the ravine", [P("spring", 900, F, tension=1.2, angle=35)]),
         S("Seed in and Pip", [P("seesaw", 560, F)], [JAR])],
        [S("No parts"), S("Plank too short", [P("plank", 1200, F, length=3)]), S("Seesaw too far", [P("seesaw", 300, F)])], 1,
        "a wide ravine with a raised drawbridge, an empty bucket hanging over the drop from an old pulley, a single seed lying on the path",
        ["the pulley wheel is stamped with the Lanternworks crest"], hints="The seed is the weight. Something has to throw it.")


@lv(4)
def _():
    fixed = [fx("seed", "seed", 700, 759), fx("drawbridge", "bridge", 1200, F, width=400), fx("pulley", "wheel", 1140, 300),
             fx("bucket", "pail", 1140, 860), fx("rope", "line", 1160, 500, **{"from": "pail", "via": "wheel", "to": "bridge"}),
             jar(1600, 320), burrow()]
    tray = [{"part": "seesaw", "count": 1}, {"part": "plank", "count": 1, "knobs": {"length": [1, 3]}},
            {"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.3], "angle": [0, 40]}},
            {"part": "glow_mushroom", "count": 1}]
    return level(OUT, 4, "The Drawbridge", "The bridge needs a little weight on the other end.", 3, ["seesaw", "bucket", "free_placement"],
        [g(0, 1000), g(1400, 1920)], fixed, tray,
        [S("Seed into the bucket", [P("seesaw", 560, F)]),
         S("Jump the ravine", [P("spring", 900, F, tension=1.2, angle=35)]),
         S("Seed in and Pip", [P("seesaw", 560, F)], [JAR])],
        [S("No parts"), S("Plank too short", [P("plank", 1200, F, length=3)]), S("Seesaw too far", [P("seesaw", 300, F)])], 1,
        "a wide ravine with a raised drawbridge, an empty bucket hanging over the drop from an old pulley, a single seed lying on the path",
        ["the pulley wheel is stamped with the Lanternworks crest"], hints="The seed is the weight. Something has to throw it.")


if __name__ == "__main__":
    for n in (sys.argv[2:] or L):
        print(L[int(n)]())

@lv(5)
def _():
    fixed = [fx("snip", "snip", 600, 350), fx("hook", "hook", 1000, 180), fx("lantern_weight", "weight", 1000, 520),
             fx("rope", "line", 1000, 350, **{"from": "hook", "to": "weight"}),
             fx("pressure_plate", "plate", 1000, F, target="gate"), fx("gate", "gate", 1300, F, height=330),
             jar(1550, 330), burrow()]
    terr = [g(0, 1920), blk(480, 840, 350, 380), blk(960, 1320, 350, 380), blk(840, 852, 368, 380), blk(948, 960, 368, 380)]
    tray = [{"part": "plank", "count": 2, "knobs": {"length": [1, 3]}}, {"part": "fan", "count": 1, "knobs": {"strength": [0.6, 1.0]}}]
    return level(OUT, 5, "Snip!", "Snip cuts every rope it walks into.", 3, ["snip", "rope"],
        terr, fixed, tray,
        [S("Bridge for Snip", [P("plank", 900, 350, length=1)]),
         S("Blow Snip across", [P("fan", 760, 350, strength=0.8)]),
         S("Bridge and Pip", [P("plank", 900, 350, length=1)], [JAR])],
        [S("No parts"), S("Snip falls", [P("plank", 600, F, length=2)])], 1,
        "a high mossy branch with a broken middle section, a heavy lantern hanging from a rope over a stone plate, a round gate on the path",
        ["the rope is braided from Baron velvet"], hints="Snip needs a way across the broken branch.")

@lv(6)
def _():
    fixed = [fx("hatch", "hatch", 560, 200, auto="play", count=3, load="seed"),
             fx("drawbridge", "bridge", 1180, F, width=360), fx("pulley", "wheel", 1060, 300),
             fx("bucket", "pail", 1060, 760, threshold=3),
             fx("rope", "line", 1120, 500, **{"from": "pail", "via": "wheel", "to": "bridge"}),
             jar(1600, 320), burrow()]
    terr = [g(0, 1000), g(1360, 1920), {"type": "ground", "points": [[480, 420], [1000, 560], [1000, 600], [480, 460]]}]
    tray = [{"part": "funnel", "count": 1}, {"part": "bouncy_cap", "count": 1, "knobs": {"rotation": [-90, 90]}},
            {"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.2], "angle": [0, 30]}}]
    return level(OUT, 6, "Counting Seeds", "The bucket needs all three seeds.", 4, ["funnel", "weight_adds_up"],
        terr, fixed, tray,
        [S("Funnel them in", [P("funnel", 1060, 580)]), S("Bounce them back", [P("bouncy_cap", 1120, 630, rotation=-55)])],
        [S("No parts"), S("Spring can't clear it", [P("spring", 880, F, tension=1.2, angle=30)]), S("Flat cap", [P("bouncy_cap", 1125, 620, rotation=0)])], 1,
        "a mossy slide high above the path ending at a ravine, a hatch full of seeds at the top, a bucket on a pulley rope hanging over the drop",
        ["the hatch is marked with three seed shapes"], hints="Catch the seeds where they leave the slide.")

@lv(7)
def _():
    fixed = [fx("slingshot_flower", "flower", 300, 700, load="seed"),
             fx("brittle_branch", "branch", 1100, 400, target="gate"),
             fx("gate", "gate", 1350, F, height=330), jar(1600, 300), burrow()]
    terr = [g(0, 1920), blk(600, 820, 430, 560)]
    tray = [{"part": "bouncy_cap", "count": 1, "knobs": {"rotation": [-90, 90]}},
            {"part": "plank", "count": 1, "knobs": {"length": [1, 3], "rotation": [-90, 90]}},
            {"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.2], "angle": [0, 30]}}]
    return level(OUT, 7, "Knock It Loose", "Aim the flower. The rock is in the way.", 4, ["slingshot_flower", "brittle_branch"],
        terr, fixed, tray, SOL7, FAIL7, 0,
        "a forest glade with a cracked branch holding a gate shut, a big mossy boulder floating between roots, a slingshot flower near the path",
        ["the cracked branch has old claw marks"], hints="A high lob clears the rock.", nudges=0)
SOL7 = [S("High lob", [], [aim("flower", 60, 1.35)]), S("Steep lob", [], [aim("flower", 65, 1.4)]),
        S("Lob and free Pip", [], [aim("flower", 60, 1.35), JAR])] + [S("Hop the gate", [P("spring", 1180, F, tension=1.0, angle=5)])]
FAIL7 = [S("No parts"), S("Straight shot", [], [aim("flower", 20, 1.2)]), S("Too soft", [], [aim("flower", 60, 1.0)]), S("Spring too hard", [P("spring", 1250, F, tension=1.2, angle=0)])]
