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
        ["one hanging jar is cracked and empty, as if something escaped"], tutorial=True, slots=[s], solve=45, machine=20, nudges=0,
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
        ["the button is carved with a tiny seed"], tutorial=True, slots=[s], solve=45, machine=20, nudges=0,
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
        ["the drawbridge is carved with moth wings"], tutorial=True, slots=[s], solve=45, machine=20, nudges=0,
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
SOL7 = [S("High lob", [], [aim("flower", 60, "branch")]), S("Steep lob", [], [aim("flower", 65, "branch")]),
        S("Lob and free Pip", [], [aim("flower", 60, "branch"), JAR])] + [S("Hop the gate", [P("spring", 1180, F, tension=1.0, angle=5)])]
FAIL7 = [S("No parts"), S("Straight shot", [], [aim("flower", 20, 1.2)]), S("Too soft", [], [aim("flower", 60, 1.0)]), S("Spring too hard", [P("spring", 1250, F, tension=1.2, angle=0)])]

@lv(8)
def _():
    fixed = [fx("snip", "snip", 1080, 350, facing="left"),
             fx("hook", "hookT", 700, 160), fx("trapdoor", "trap", 720, F, width=240),
             fx("rope", "ropeT", 710, 450, **{"from": "hookT", "to": "trap"}),
             fx("hook", "hookD", 1250, 160), fx("drawbridge", "bridge", 1220, F, width=240),
             fx("rope", "ropeD", 1235, 450, **{"from": "hookD", "to": "bridge"}),
             jar(1600, 330), burrow()]
    terr = [g(0, 600), g(840, 1100), g(1340, 1920), blk(400, 1500, 350, 380)]
    tray = [{"part": "plank", "count": 2, "knobs": {"length": [1, 3], "rotation": [-90, 90]}},
            {"part": "fan", "count": 1, "knobs": {"strength": [0.6, 1.0]}},
            {"part": "seesaw", "count": 1}]
    return level(OUT, 8, "Not That One!", "Snip cuts every rope. Only one of them should go.", 4, ["snip", "trapdoor", "turn_critters"],
        terr, fixed, tray, SOL8, FAIL8, 1,
        "a long mossy branch over the path with two ropes hanging through it, one holding a trapdoor in the path, one holding up a drawbridge",
        ["one rope is tagged with a little skull drawing"], hints="Turn Snip around before it reaches the trapdoor rope.")
SOL8 = [S("Wall for Snip", [P("plank", 860, 220, length=1, rotation=90)]), S("Blow Snip right", [P("fan", 880, 350, strength=0.8)])]
FAIL8 = [S("No parts"), S("Plank over the trapdoor", [P("plank", 720, F, length=3)])]

@lv(9)
def _():
    fixed = [fx("bloom_switch", "bloom", 200, 150, target="hatch"),
             fx("hatch", "hatch", 600, 180, count=1, load="stone"),
             fx("seesaw", "saw", 700, 600, width=360), fx("seed", "seed", 840, 560),
             fx("button", "button", 1730, 300, target="gate"), fx("gate", "gate", 1500, F, height=330),
             jar(1300, 250), burrow()]
    terr = [g(0, 1920), blk(1640, 1830, 300, 330), blk(500, 900, 610, 640), blk(886, 900, 597, 610)]
    tray = [{"part": "glow_mushroom", "count": 2}, {"part": "lantern_weight", "count": 1},
            {"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.2], "angle": [0, 30]}}]
    return level(OUT, 9, "Pip's Errand", "Pip flies to the nearest light. Show it the sleeping flower.", 5, ["moth_lure", "bloom_switch", "hatch"],
        terr, fixed, tray, SOL9, FAIL9, 1,
        "a tall mossy wall with a sleeping flower bud high in the top-left corner, a seed hatch above an old seesaw, a button on a shelf, a gate on the path",
        ["the flower bud glows faintly in the shape of a lantern"], hints="Pip visits the nearest light first. Lead it left, one light at a time.")
SOL9 = [S("Trail of light", [P("glow_mushroom", 900, F), P("glow_mushroom", 450, F)], [JAR]),
        S("Drop the lantern", [P("lantern_weight", 600, 440)])]
FAIL9 = [S("No parts"), S("Pip flies home", [], [JAR]), S("Trail too short", [P("glow_mushroom", 900, F)], [JAR])]

@lv(10)
def _():
    fixed = [fx("nutkin", "nutkin", 470, 520), fx("gear", "wheel", 470, 300, target="bridge"),
             fx("drive_band", "band", 470, 410, **{"from": "nutkin", "to": "wheel"}),
             fx("drawbridge", "bridge", 1200, F, width=400),
             fx("acorn", "acorn", 1100, 278), jar(1700, 300), burrow()]
    terr = [g(0, 1000), g(1400, 1920), blk(1040, 1300, 300, 330), blk(380, 900, 520, 550), blk(380, 392, 500, 520), blk(880, 900, 500, 520)]
    tray = [{"part": "plank", "count": 1, "knobs": {"length": [1, 3], "rotation": [-90, 90]}},
            {"part": "fan", "count": 1, "knobs": {"strength": [0.6, 1.2], "tilt": [-30, 30]}},
            {"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.2], "angle": [0, 40]}}]
    return level(OUT, 10, "Nutkin's Wheel", "Nutkin will run for an acorn. Any acorn. If he can see it.", 5, ["nutkin", "drive_band", "acorn"],
        terr, fixed, tray, SOL10, FAIL10, 1,
        "a chasm in the forest floor, a squirrel in a wooden treadwheel on the near side banded to a cog, an acorn on a high branch over the chasm",
        ["tiny teeth marks on the treadwheel rim"], hints="Nutkin only runs for an acorn he can see, and not too far away.", nudges=0, flavour="critters")
SOL10 = [S("Blow it off", [P("fan", 1260, 300, strength=0.6, facing="left")]),
         S("Spring it", [P("spring", 1100, 300, tension=1.0, angle=30, facing="left")])]
FAIL10 = [S("No parts"), S("Fan the wrong way", [P("fan", 1260, 300, strength=1.0)]), S("Fan too strong", [P("fan", 1260, 300, strength=1.2, facing="left")]), S("Plank bridge", [P("plank", 1200, F, length=3)])]

@lv(11)
def _():
    fixed = [fx("hook", "lhook", 560, 420), fx("ember_lantern", "ember", 560, 680),
             fx("rope", "lrope", 560, 550, **{"from": "lhook", "to": "ember"}),
             fx("fuse_vine", "fuse", 580, 700, width=900, rotation=-40, target="brope"),
             fx("hook", "bhook", 1150, 120), fx("drawbridge", "bridge", 1150, F, width=300),
             fx("rope", "brope", 1160, 450, **{"from": "bhook", "to": "bridge"}),
             fx("seed", "seed", 400, 429), jar(1700, 300), burrow()]
    terr = [g(0, 1000), g(1300, 1920), blk(300, 480, 450, 470)]
    tray = [{"part": "plank", "count": 1, "knobs": {"length": [1, 3], "rotation": [-90, 90]}},
            {"part": "fan", "count": 1, "knobs": {"strength": [0.6, 1.2], "tilt": [-30, 30]}},
            {"part": "glow_mushroom", "count": 1}]
    return level(OUT, 11, "Slow Fuse", "The fuse is long and the sleepwalkers are not.", 5, ["ember_lantern", "fuse_vine", "timing"],
        terr, fixed, tray, SOL11, FAIL11, 0,
        "an ember lantern hanging low over the path, a dry vine climbing from it up to the rope of a raised drawbridge over a chasm",
        ["scorch marks on the bridge rope's knot"], hints="The walkers light it themselves, but too late. Light it sooner, or slow them down.", flavour="timing")
SOL11 = [S("Drop the seed", [], [nudge("seed", 1)]), S("Blow them across", [P("fan", 420, F, strength=1.0, tilt=-20)])]
FAIL11 = [S("No parts"), S("Fan too gentle", [P("fan", 420, F, strength=0.6, tilt=-20)]), S("Plank wall", [P("plank", 900, 660, length=1, rotation=90)])]

@lv(12)
def _():
    fixed = [fx("hoot", "hoot", 640, 300), fx("seed", "seed", 880, 278),
             fx("pressure_plate", "button", 1200, 560, target="gate", threshold=1), fx("gate", "gate", 1450, F),
             jar(300, 640), burrow()]
    terr = [g(0, 1920), blk(610, 670, 300, 330), blk(800, 960, 300, 330), blk(1000, 1300, 560, 590), blk(1280, 1300, 120, 560), blk(1100, 1112, 542, 560)]
    tray = [{"part": "glow_mushroom", "count": 1},
            {"part": "fan", "count": 1, "knobs": {"strength": [0.6, 1.2], "tilt": [-30, 30]}},
            {"part": "plank", "count": 1, "knobs": {"length": [1, 3], "rotation": [-90, 90]}}]
    return level(OUT, 12, "Wake Hoot", "Hoot sleeps in the dark. Light up his face and he flaps.", 5, ["hoot", "light_button"],
        terr, fixed, tray, SOL12, FAIL12, 1,
        "an old owl asleep on a stub of branch high in the dark, a seed on the next branch, a button on a ledge beyond, a gate across the path",
        ["owl feathers on the button ledge"], hints="Light needs to reach Hoot's face. The floor is too far away.", flavour="light")
SOL12 = [S("Wake Hoot", [P("glow_mushroom", 830, 300)]), S("Skip the owl", [P("fan", 830, 300, strength=0.6)])]
FAIL12 = [S("No parts"), S("Light from the floor", [P("glow_mushroom", 640, F)]), S("Pip flies home", [], [JAR])]

@lv(13)
def _():
    fixed = [fx("shelly", "shelly", 360, 310), fx("seed", "seed", 200, 279),
             fx("brittle_branch", "branch", 1000, 560, width=200, target="gate"), fx("gate", "gate", 1450, F),
             jar(1650, 300), burrow()]
    terr = [g(0, 1920), {"type": "ground", "points": [[120, 300], [300, 300], [760, 380], [760, 410], [120, 410]]}]
    tray = [{"part": "plank", "count": 2, "knobs": {"length": [1, 3], "rotation": [-60, 60]}},
            {"part": "fan", "count": 1, "knobs": {"strength": [0.6, 1.2], "tilt": [-30, 30]}},
            {"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.2], "angle": [0, 40]}}]
    return level(OUT, 13, "Shelly", "Shelly is slow. Startle her and she becomes a very heavy ball.", 5, ["shelly", "brittle_branch"],
        terr, fixed, tray, SOL13, FAIL13, 0,
        "a snail crawling along a high mossy shelf, a cracked branch sticking out of a trunk lower down, a gate on the path",
        ["a silver trail across the cracked branch"], hints="A startled Shelly weighs three. The cracked branch can't take three.", flavour="critters")
SOL13 = [S("Startle her", [], [nudge("seed", 1)]), S("Blow her off", [P("fan", 460, 328, strength=0.8)])]
FAIL13 = [S("No parts"), S("Blow too hard", [P("fan", 540, 342, strength=1.2)])]

@lv(15)
def _():
    fixed = [fx("croak", "croak", 600, 560), fx("seed", "seed", 360, 379),
             fx("pressure_plate", "plate", 880, 420, target="gate", threshold=2), fx("gate", "gate", 1450, F),
             jar(1650, 300), burrow()]
    terr = [g(0, 1920), blk(300, 440, 400, 420), blk(500, 760, 560, 590), blk(556, 566, 548, 560), blk(780, 1000, 420, 450)]
    tray = [{"part": "plank", "count": 1, "knobs": {"length": [1, 3], "rotation": [-60, 60]}},
            {"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.2], "angle": [0, 40]}},
            {"part": "glow_mushroom", "count": 1}]
    return level(OUT, 15, "Croak", "Croak jumps when something lands nearby. He always jumps the way he faces.", 5, ["croak", "pressure_plate"],
        terr, fixed, tray, SOL14, FAIL14, 0,
        "a fat frog dozing on a mossy shelf, a stone plate on a higher shelf beside him, a gate on the path below",
        ["a frog-shaped dent in the plate's moss"], hints="Croak weighs two. Make something land beside him.", flavour="critters")
SOL14 = [S("Drop the seed", [], [nudge("seed", 1)]), S("Hop the gate", [P("spring", 1280, F, tension=1.0, angle=5)])]
FAIL14 = [S("No parts"), S("Spring too hard", [P("spring", 1280, F, tension=1.1, angle=5)])]

@lv(14)
def _():
    fixed = [fx("snip", "snip", 250, 350),
             fx("hook", "hookA", 650, 160), fx("drawbridge", "bridge", 1150, F, width=300),
             fx("rope", "ropeA", 900, 470, **{"from": "hookA", "to": "bridge"}),
             fx("hook", "hookB", 1300, 160), fx("trapdoor", "trap", 1450, F, width=200),
             fx("rope", "ropeB", 1375, 470, **{"from": "hookB", "to": "trap"}),
             jar(1750, 320), burrow(1800)]
    terr = [g(0, 1000), g(1300, 1350), g(1550, 1920), blk(150, 1600, 350, 380)]
    tray = [{"part": "music_box", "count": 1},
            {"part": "plank", "count": 1, "knobs": {"length": [1, 3], "rotation": [-90, 90]}},
            {"part": "fan", "count": 1, "knobs": {"strength": [0.6, 1.2], "tilt": [-30, 30]}}]
    return level(OUT, 14, "Hold Still", "Snip must cut the first rope, and never the second. Music makes him stop and listen.", 6, ["music_box", "snip"],
        terr, fixed, tray, SOL15, FAIL15, 1,
        "a long branch with a scissor beetle on it, two ropes hanging through it, one holding up a drawbridge, one holding a trapdoor shut",
        ["a tiny wind-up key lying in the moss"], hints="Each sleepwalker that bumps the music box restarts the tune.", flavour="timing")
SOL15 = [S("Music on the path", [P("music_box", 900, F)]), S("Wall after the first rope", [P("plank", 1050, 230, length=1, rotation=90)])]
FAIL15 = [S("No parts"), S("Music too early", [P("music_box", 500, F)]), S("Wall too early", [P("plank", 650, 230, length=1, rotation=90)])]

@lv(16)
def _():
    fixed = [fx("hollow_log", "log", 420, 420, width=300, landing=[1500, F]),
             jar(1650, 300), burrow()]
    terr = [g(0, 1920), blk(1080, 1130, 60), blk(300, 760, 420, 450)]
    tray = [{"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.3], "angle": [0, 40]}},
            {"part": "fan", "count": 1, "knobs": {"strength": [0.6, 1.2], "tilt": [-40, 40]}},
            {"part": "plank", "count": 2, "knobs": {"length": [1, 3], "rotation": [-90, 90]}}]
    return level(OUT, 16, "The Long Way Round", "The wall goes all the way up. The old hollow log goes all the way through.", 6, ["hollow_log", "detour"],
        terr, fixed, tray, SOL16, FAIL16, 1,
        "a sheer rock wall across the forest floor, a hollow log lying on a high shelf behind the sleepwalkers, its far end poking out beyond the wall",
        ["fresh scratch marks inside the hollow log"], hints="Let them bump the wall. On the way back, send them up to the log.", flavour="detour")
SOL16 = [S("Spring up", [P("spring", 880, F, tension=1.2, angle=15, facing="left")]), S("Blow them up", [P("fan", 1020, F, strength=0.9, tilt=-40, facing="left")])]
FAIL16 = [S("No parts"), S("Spring too soft", [P("spring", 880, F, tension=1.0, angle=15, facing="left")]), S("Spring facing the wall", [P("spring", 880, F, tension=1.2, angle=15)])]

@lv(17)
def _():
    fixed = [fx("button", "button", 330, F, target="fuse"),
             fx("fuse_vine", "fuse", 200, 330, width=1300, target="trope"),
             fx("hook", "thook", 1020, 420), fx("trapdoor", "trap", 1020, F, width=240),
             fx("rope", "trope", 1020, 600, **{"from": "thook", "to": "trap"}),
             fx("dewdrop", "dew", 660, 209), jar(1650, 300), burrow()]
    terr = [g(0, 900), g(1140, 1920), blk(150, 1520, 330, 350), blk(600, 760, 230, 250)]
    tray = [{"part": "plank", "count": 1, "knobs": {"length": [1, 3], "rotation": [-90, 90]}},
            {"part": "fan", "count": 1, "knobs": {"strength": [0.6, 1.2], "tilt": [-30, 30]}},
            {"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.2], "angle": [0, 40]}}]
    return level(OUT, 17, "Burning Bridge", "Step on the button and the fuse is lit. The trapdoor won't wait for the slow ones.", 6, ["fuse_vine", "dewdrop", "escape"],
        terr, fixed, tray, SOL17, FAIL17, 0,
        "a long dry vine running along a branch above the path toward the rope that holds a trapdoor shut, a fat dewdrop on a leaf above the vine",
        ["a soot line along the branch from an older fire"], hints="Water beats fire. So does a floor that isn't the trapdoor.", flavour="escape")
SOL17 = [S("Drip the dew", [], [nudge("dew", 1)]), S("Plank over the trap", [P("plank", 1020, F, length=3)])]
FAIL17 = [S("No parts"), S("Fan too gentle", [P("fan", 700, F, strength=0.6)])]

@lv(18)
def _():
    fixed = [fx("croak", "croak", 600, 560), fx("seed", "seed", 360, 379),
             fx("seesaw", "saw", 940, 420, width=300), fx("seed", "ball", 1060, 380),
             fx("pressure_plate", "plate", 1680, 120, target="gate", threshold=1),
             fx("gate", "gate", 1500, F), jar(300, 200), burrow()]
    terr = [g(0, 1920), blk(300, 440, 400, 420), blk(500, 760, 560, 590), blk(556, 566, 548, 560), blk(780, 1100, 430, 460),
            blk(1590, 1780, 120, 150), blk(1590, 1604, 104, 120), blk(1760, 1780, 0, 120)]
    tray = [{"part": "lantern_weight", "count": 1}, {"part": "plank", "count": 1, "knobs": {"length": [1, 3], "rotation": [-90, 90]}},
            {"part": "glow_mushroom", "count": 1}]
    return level(OUT, 18, "Tipping Point", "Somebody heavy has to land on that seesaw. Not too hard.", 6, ["croak", "seesaw", "weight"],
        terr, fixed, tray, SOL18, FAIL18, 0,
        "a frog on a mossy shelf, a seesaw on a higher shelf with a seed on its far end, a stone plate on a cliff top far to the right, a gate on the path",
        ["the seesaw's left end is worn smooth by a frog's belly"], hints="The seed must land on the cliff plate: too hard a thump and it sails right over.", flavour="balance")
SOL18 = [S("Croak tips it", [], [nudge("seed", 1)]), S("Drop the lantern", [P("lantern_weight", 820, 360)])]
FAIL18 = [S("No parts"), S("Lantern dropped from too high", [P("lantern_weight", 820, 160)])]

@lv(19)
def _():
    fixed = [fx("nutkin", "nutkin", 900, 420), fx("acorn", "acorn", 1100, 398),
             fx("conveyor", "belt", 1000, F, width=360),
             fx("drive_band", "band", 950, 600, **{"from": "nutkin", "to": "belt"}),
             fx("hollow_log", "log", 1500, F, width=300, landing=[1780, F]),
             jar(700, 250), burrow(1800)]
    terr = [g(0, 600), g(800, 1200), g(1400, 1920), blk(820, 1180, 420, 450)]
    tray = [{"part": "plank", "count": 2, "knobs": {"length": [1, 3]}},
            {"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.2], "angle": [0, 40]}},
            {"part": "fan", "count": 1, "knobs": {"strength": [0.6, 1.2], "tilt": [-30, 30]}}]
    return level(OUT, 19, "Hollow Run", "Nutkin has his acorn. The belt is running. Just mind the gaps.", 3, ["conveyor", "hollow_log", "breather"],
        terr, fixed, tray, SOL19, FAIL19, 2,
        "a fast ride through the forest: a squirrel wheel driving a belt across a mossy log, two gaps, a hollow log that whooshes to the burrow",
        ["fireflies wake up all along the hollow log"], hints="Two gaps, two boards. Or jump one.", machine=12, flavour="contraption")
SOL19 = [S("Two planks", [P("plank", 700, F, length=3), P("plank", 1300, F, length=3)]),
         S("Plank and spring", [P("plank", 700, F, length=3), P("spring", 1160, F, tension=1.0, angle=20)])]
FAIL19 = [S("No parts"), S("Planks too short", [P("plank", 700, F, length=1), P("plank", 1300, F, length=1)])]

def beast(t0):
    return [{"target": "root_beast", "at_s": t0, "action": "possess"}, {"target": "root_beast", "at_s": t0 + 0.1, "action": "right"},
            {"target": "root_beast", "at_s": t0 + 0.8, "action": "stop"}, {"target": "root_beast", "at_s": t0 + 0.9, "action": "action"}]
BEAST_TAPS = [{"target": "root_beast", "at_s": 0.5, "action": "possess"}, {"target": "root_beast", "at_s": 0.6, "action": "right"},
              {"target": "root_beast", "at_s": 1.3, "action": "stop"}, {"target": "root_beast", "at_s": 1.4, "action": "action"}]

@lv(20)
def _():
    fixed = [{"type": "root_beast", "id": "root_beast", "x": 298, "y": F, "target": "log", "requires": "gate", "range": [296, 700]},
             fx("gate", "gate", 595, F, height=446), fx("hook", "hook", 753, 344, target="gate"),
             {"type": "log", "id": "log", "x": 579, "y": 710, "landing": [1150, F], "width": 606},
             fx("hoot", "hoot", 300, 250), fx("seed", "seed", 575, 228),
             fx("pressure_plate", "plate", 860, 510, target="gate", threshold=1),
             fx("moth_jar", "moth_jar", 1513, 316), burrow(1755)]
    terr = [g(0, 886), g(1415, 1920), blk(270, 330, 250, 280), blk(400, 610, 250, 280),
            blk(660, 960, 510, 540), blk(940, 960, 80, 510), blk(780, 792, 440, 510)]
    tray = [{"part": "lantern_weight", "count": 1}, {"part": "glow_mushroom", "count": 2},
            {"part": "spring", "count": 1, "knobs": {"tension": [0.8, 1.3], "angle": [0, 40]}},
            {"part": "fan", "count": 1, "knobs": {"strength": [0.6, 1.0]}}]
    return level(OUT, 20, "The Root-Beast", "The old beast sleeps behind its gate. Open the gate, wake it, and borrow its strength.", 7, ["root_beast", "possession", "finale"],
        terr, fixed, tray, SOL20, FAIL20, 1,
        "the great Root-Beast asleep behind a tall gate, a fallen log beside it, an owl high above, a deep chasm and the burrow beyond",
        ["claw marks on the log that match the beast's roots", "the owl and the beast sleep facing each other"],
        hints="Hoot can open the gate for you. Then tap the beast to wake it and carry the log.", sp=spawn(interval=1.1), flavour="contraption")
SOL20 = [S("Owl, then beast", [P("glow_mushroom", 460, 250)], beast(2.0)),
         S("Lantern, then beast", [P("lantern_weight", 753, 344)], BEAST_TAPS),
         S("Owl, beast and Pip", [P("glow_mushroom", 460, 250), P("glow_mushroom", 1492, F)], [JAR] + beast(2.0)),
         S("Gate and fan", [P("lantern_weight", 753, 344), P("fan", 840, F, strength=1.0)])]
FAIL20 = [S("No parts"), S("Beast still asleep", [P("glow_mushroom", 460, 250)]),
          S("Gate stays shut", [], BEAST_TAPS)]
