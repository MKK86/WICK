# WICK · Replay and search
Seed 9128. Free placement search is bounded. Repeated setups share cached results.

## Test fixtures

| Level | Replay | Attempts / unique | Best / par | Tolerance (20 variations each) |
|---|---|---|---|---|
| fx-01 | pass | 2412 / 4 | 1 / 1 | Rescue Pip 100%, Simple bridge 100% |
| fx-02 | pass | 2441 / 52 | 1 / 1 | Spring 100%, Fan 100%, Spring and glow 100% |
| fx-03 | pass | 2420 / 15 | 1 / 2 | Lift and rescue 100%, Lift only 100% |

~~~
Review fx-02 {"parts":[{"part":"spring","x":946,"y":780,"knobs":{"tension":1.12,"angle":30}},{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72}}],"taps":[],"name":"subset"}
Review fx-02 {"parts":[{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72}},{"part":"glow_mushroom","x":1280,"y":348}],"taps":[],"name":"subset"}
Review fx-02 {"parts":[{"part":"spring","x":946,"y":780,"knobs":{"tension":1.12,"angle":30}},{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72}},{"part":"glow_mushroom","x":1280,"y":348}],"taps":[],"name":"subset"}
Review fx-02 {"parts":[{"part":"spring","x":946,"y":780,"knobs":{"tension":1.12,"angle":30},"facing":"right"},{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72},"facing":"right"},{"part":"glow_mushroom","x":1280,"y":348}],"taps":[],"name":"search"}
Review fx-02 {"parts":[{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72},"facing":"right"},{"part":"glow_mushroom","x":1280,"y":348}],"taps":[],"name":"search"}
Review fx-02 {"parts":[{"part":"glow_mushroom","x":1280,"y":348},{"part":"spring","x":946,"y":780,"knobs":{"tension":1.12,"angle":30},"facing":"right"},{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72},"facing":"right"}],"taps":[],"name":"search"}
Review fx-02 {"parts":[{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72},"facing":"right"},{"part":"spring","x":946,"y":780,"knobs":{"tension":1.12,"angle":30},"facing":"right"},{"part":"glow_mushroom","x":1280,"y":348}],"taps":[],"name":"search"}
Review fx-02 {"parts":[{"part":"glow_mushroom","x":1280,"y":348},{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72},"facing":"right"}],"taps":[],"name":"search"}
Review fx-02 {"parts":[{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72},"facing":"right"},{"part":"glow_mushroom","x":1280,"y":348},{"part":"spring","x":946,"y":780,"knobs":{"tension":1.12,"angle":30},"facing":"right"}],"taps":[],"name":"search"}
Review fx-02 {"parts":[{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72},"facing":"right"},{"part":"spring","x":946,"y":780,"knobs":{"tension":1.12,"angle":30},"facing":"right"}],"taps":[],"name":"search"}
Review fx-02 {"parts":[{"part":"spring","x":946,"y":780,"knobs":{"tension":1.12,"angle":30},"facing":"right"},{"part":"glow_mushroom","x":1280,"y":348},{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72},"facing":"right"}],"taps":[],"name":"search"}
Review fx-02 {"parts":[{"part":"glow_mushroom","x":1280,"y":348},{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72},"facing":"right"},{"part":"spring","x":946,"y":780,"knobs":{"tension":1.12,"angle":30},"facing":"right"}],"taps":[],"name":"search"}
Review fx-02 {"parts":[{"part":"spring","x":946,"y":780,"knobs":{"tension":1.12,"angle":30},"facing":"right"},{"part":"fan","x":1120,"y":780,"knobs":{"tilt":-30,"strength":0.72},"facing":"right"}],"taps":[],"name":"search"}
Review fx-03 {"name":"Lift only","parts":[{"part":"lantern_weight","x":753,"y":344}],"taps":[{"target":"root_beast","at_s":6.5,"action":"possess"},{"target":"root_beast","at_s":7,"action":"right"},{"target":"root_beast","at_s":8.35,"action":"stop"},{"target":"root_beast","at_s":8.5,"action":"action"}]}
Review fx-03 {"name":"Lift and rescue","parts":[{"part":"lantern_weight","x":753,"y":344}],"taps":[{"target":"moth_jar","at":"build"},{"target":"root_beast","at_s":6.5,"action":"possess"},{"target":"root_beast","at_s":7,"action":"right"},{"target":"root_beast","at_s":8.35,"action":"stop"},{"target":"root_beast","at_s":8.5,"action":"action"}]}
Below par on fx-03 — check optional rescue cost.
~~~

## 01-dark-forest

| Level | Replay | Attempts / unique | Best / par | Tolerance (20 variations each) |
|---|---|---|---|---|
| 01-01 | pass | 2412 / 4 | 1 / 1 | Bridge and free Pip 100%, Bridge only 100% |
| 01-02 | pass | 2411 / 8 | 1 / 1 | Bounce 100%, Bounce and free Pip 100% |
| 01-03 | pass | 2411 / 8 | 1 / 1 | Blow across 100%, Blow across and free Pip 100% |
| 01-04 | pass | 2412 / 4 | 1 / 1 | Hang the lantern 100%, Hang the lantern and free Pip 100% |
| 01-05 | pass | 2409 / 4 | 1 / 1 | Light the way 100% |
| 01-06 | pass | 2410 / 1372 | 1 / 1 | Long plank 100%, Spring hop 100%, Gentle breeze 100%, Plank and Pip 100% |
| 01-07 | pass | 2408 / 821 | 1 / 1 | Angled spring 95%, Rising wind 100%, Spring and Pip 95% |
| 01-08 | pass | 2408 / 1180 | 1 / 1 | Spring over 100%, Wind over 100%, Spring over and Pip 100% |
| 01-09 | pass | 2409 / 846 | 1 / 1 | One big glow 100%, Two small glows 100%, Big glow and Pip 100% |
| 01-10 | pass | 2411 / 1351 | 2 / 2 | Plank then fan 85%, Plank then spring 100%, Spring then fan 80% |
| 01-11 | pass | 2408 / 1302 | 1 / 1 | Sturdy bridge 80%, Long bridge 100%, Long bridge and Pip 100% |
| 01-12 | pass | 2408 / 1343 | 1 / 1 | Weigh the plate 100%, Hang the hook 100%, Plate and Pip 100% |
| 01-13 | pass | 2412 / 1016 | 2 / 2 | Plate and glow 100%, Hook and glow 100%, Hook, glow and Pip 100% |
| 01-14 | pass | 2410 / 1024 | 1 / 1 | Hang the hook 100%, Trail of light 95%, Hook and Pip home 100% |
| 01-15 | pass | 2414 / 1285 | 1 / 1 | Wake the beast 100%, Wake the beast and free Pip 100%, Gate and spring 100%, Gate and fan 85% |

~~~
Review 01-06 {"parts":[{"part":"fan","x":753,"y":780,"facing":"right","knobs":{"strength":0.91}},{"part":"plank","x":1148,"y":780,"knobs":{"length":2.37}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"spring","x":840,"y":780,"facing":"right","knobs":{"tension":0.87,"angle":8.78}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":1918,"y":1080,"knobs":{"length":2.86}},{"part":"fan","x":849,"y":780,"facing":"right","knobs":{"strength":0.79}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-06 {"parts":[{"part":"spring","x":856,"y":780,"facing":"right","knobs":{"tension":0.86,"angle":9.74}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"fan","x":811,"y":780,"facing":"right","knobs":{"strength":0.72}},{"part":"plank","x":94,"y":1080,"knobs":{"length":2.91}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"fan","x":787,"y":780,"facing":"right","knobs":{"strength":0.61}},{"part":"plank","x":1920,"y":780,"knobs":{"length":1.62}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":800,"y":1080,"knobs":{"length":2.3}},{"part":"spring","x":1920,"y":780,"facing":"left","knobs":{"tension":0.89,"angle":28.77}},{"part":"fan","x":811,"y":780,"facing":"right","knobs":{"strength":0.68}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":1856,"y":780,"knobs":{"length":1.72}},{"part":"fan","x":835,"y":780,"facing":"right","knobs":{"strength":1}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":459,"y":367,"knobs":{"length":2.16}},{"part":"fan","x":564,"y":768,"facing":"right","knobs":{"strength":0.88}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"fan","x":856,"y":780,"facing":"right","knobs":{"strength":0.68}},{"part":"plank","x":5,"y":1080,"knobs":{"length":1.32}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":1122,"y":1080,"knobs":{"length":2.18}},{"part":"fan","x":795,"y":780,"facing":"right","knobs":{"strength":0.67}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"fan","x":741,"y":780,"facing":"right","knobs":{"strength":0.64}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":105,"y":1080,"knobs":{"length":1.8}},{"part":"fan","x":784,"y":780,"facing":"right","knobs":{"strength":0.89}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":1014,"y":679,"knobs":{"length":2.92}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"fan","x":771,"y":780,"facing":"right","knobs":{"strength":0.8}},{"part":"plank","x":1134,"y":1080,"knobs":{"length":2.22}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":952,"y":780,"knobs":{"length":2.81}},{"part":"spring","x":1893,"y":780,"facing":"left","knobs":{"tension":1.1,"angle":22.87}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":1020,"y":1080,"knobs":{"length":2.65}},{"part":"fan","x":742,"y":780,"facing":"right","knobs":{"strength":0.82}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":28,"y":1080,"knobs":{"length":2.59}},{"part":"fan","x":770,"y":780,"facing":"right","knobs":{"strength":0.71}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"fan","x":815,"y":780,"facing":"right","knobs":{"strength":0.71}},{"part":"plank","x":1071,"y":780,"knobs":{"length":1.4}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"spring","x":768,"y":780,"facing":"right","knobs":{"tension":0.99,"angle":11.52}},{"part":"plank","x":0,"y":1080,"knobs":{"length":2.12}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"fan","x":776,"y":780,"facing":"right","knobs":{"strength":0.6}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":1005,"y":400,"knobs":{"length":2.8}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"spring","x":82,"y":780,"facing":"left","knobs":{"tension":0.97,"angle":22.37}},{"part":"fan","x":791,"y":780,"facing":"right","knobs":{"strength":0.82}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"fan","x":794,"y":780,"facing":"right","knobs":{"strength":0.87}},{"part":"plank","x":1807,"y":780,"knobs":{"length":1.54}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":975,"y":780,"knobs":{"length":2.63}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-06 {"parts":[{"part":"spring","x":858,"y":780,"facing":"right","knobs":{"tension":1.07,"angle":21.46}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"spring","x":811,"y":780,"facing":"right","knobs":{"tension":0.85,"angle":22.8}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":966,"y":370,"knobs":{"length":2.96}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"fan","x":756,"y":780,"facing":"right","knobs":{"strength":0.61}},{"part":"plank","x":21,"y":780,"knobs":{"length":1.3}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-06 {"parts":[{"part":"fan","x":725,"y":788,"facing":"right","knobs":{"strength":0.87}},{"part":"plank","x":1356,"y":441,"knobs":{"length":2.39}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"plank","x":868,"y":1080,"knobs":{"length":1.21}},{"part":"fan","x":785,"y":780,"facing":"right","knobs":{"strength":0.9}}],"taps":[],"name":"search"}
Review 01-06 {"parts":[{"part":"spring","x":784,"y":780,"facing":"right","knobs":{"tension":0.84,"angle":8.93}},{"part":"plank","x":1179,"y":780,"knobs":{"length":2.6}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-07 {"parts":[{"part":"fan","x":885,"y":780,"facing":"right","knobs":{"strength":0.82,"tilt":-26.83}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":891,"y":780,"facing":"right","knobs":{"tension":1.3,"angle":11.36}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":996,"y":780,"facing":"right","knobs":{"tension":0.87,"angle":12.98}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-07 {"parts":[{"part":"fan","x":935,"y":780,"facing":"right","knobs":{"strength":0.94,"tilt":-24.59}},{"part":"spring","x":1818,"y":540,"facing":"right","knobs":{"tension":1.08,"angle":25.85}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":964,"y":780,"facing":"right","knobs":{"tension":1.02,"angle":18.62}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"fan","x":918,"y":780,"facing":"right","knobs":{"strength":1.13,"tilt":-27.4}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"fan","x":921,"y":780,"facing":"right","knobs":{"strength":1.13,"tilt":-29.06}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-07 {"parts":[{"part":"fan","x":942,"y":780,"facing":"right","knobs":{"strength":1.1,"tilt":-24.83}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":926,"y":780,"facing":"right","knobs":{"tension":1.16,"angle":26.15}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":967,"y":780,"facing":"right","knobs":{"tension":1.09,"angle":39.77}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"fan","x":929,"y":780,"facing":"right","knobs":{"strength":1.16,"tilt":-26.94}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":988,"y":780,"facing":"right","knobs":{"tension":1.11,"angle":17.37}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":955,"y":780,"facing":"right","knobs":{"tension":1.18,"angle":34.66}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":999,"y":780,"facing":"right","knobs":{"tension":1.21,"angle":24.1}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":935,"y":780,"facing":"right","knobs":{"tension":1.16,"angle":18.56}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":973,"y":780,"facing":"right","knobs":{"tension":1.19,"angle":32.13}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"fan","x":927,"y":780,"facing":"right","knobs":{"strength":1.02,"tilt":-27.37}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":985,"y":780,"facing":"right","knobs":{"tension":0.94,"angle":0.24}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":989,"y":780,"facing":"right","knobs":{"tension":1.29,"angle":26.16}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"fan","x":935,"y":780,"facing":"right","knobs":{"strength":0.78,"tilt":-29.93}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"fan","x":916,"y":780,"facing":"right","knobs":{"strength":0.6,"tilt":-20.86}},{"part":"spring","x":1182,"y":540,"facing":"left","knobs":{"tension":1.25,"angle":31.29}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-07 {"parts":[{"part":"fan","x":906,"y":780,"facing":"right","knobs":{"strength":0.88,"tilt":-22.58}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"fan","x":1208,"y":540,"facing":"right","knobs":{"strength":0.76,"tilt":-19.63}},{"part":"spring","x":934,"y":780,"facing":"right","knobs":{"tension":1.01,"angle":34.45}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":967,"y":780,"facing":"right","knobs":{"tension":0.91,"angle":16.32}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":988,"y":780,"facing":"right","knobs":{"tension":1.26,"angle":29.08}}],"taps":[],"name":"search"}
Review 01-07 {"parts":[{"part":"spring","x":930,"y":780,"facing":"right","knobs":{"tension":1.18,"angle":4.68}}],"taps":[],"name":"search"}
Review 01-08 {"parts":[{"part":"spring","x":953,"y":780,"facing":"right","knobs":{"tension":0.85,"angle":9.68}}],"taps":[],"name":"search"}
Review 01-08 {"parts":[{"part":"spring","x":930,"y":780,"facing":"right","knobs":{"tension":1,"angle":21.28}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-08 {"parts":[{"part":"spring","x":885,"y":780,"facing":"right","knobs":{"tension":1.11,"angle":30.44}}],"taps":[],"name":"search"}
Review 01-08 {"parts":[{"part":"spring","x":905,"y":780,"facing":"right","knobs":{"tension":1.04,"angle":22.33}}],"taps":[],"name":"search"}
Review 01-08 {"parts":[{"part":"spring","x":911,"y":780,"facing":"right","knobs":{"tension":1.05,"angle":27.9}}],"taps":[],"name":"search"}
Review 01-08 {"parts":[{"part":"fan","x":1014,"y":780,"facing":"right","knobs":{"strength":0.93,"tilt":-12.88}},{"part":"spring","x":931,"y":780,"facing":"right","knobs":{"tension":1.02,"angle":22.45}}],"taps":[],"name":"search"}
Review 01-11 {"parts":[{"part":"plank","x":904,"y":780,"knobs":{"length":2.74}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-11 {"parts":[{"part":"plank","x":931,"y":780,"knobs":{"length":2.42}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-11 {"parts":[{"part":"spring","x":46,"y":780,"facing":"right","knobs":{"tension":0.99,"angle":8.51}},{"part":"plank","x":940,"y":780,"knobs":{"length":2.57}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-11 {"parts":[{"part":"plank","x":909,"y":780,"knobs":{"length":2.35}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-11 {"parts":[{"part":"plank","x":931,"y":780,"knobs":{"length":2.66}}],"taps":[],"name":"search"}
Review 01-11 {"parts":[{"part":"spring","x":1920,"y":780,"facing":"left","knobs":{"tension":0.99,"angle":1.34}},{"part":"plank","x":904,"y":780,"knobs":{"length":2.89}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-11 {"parts":[{"part":"plank","x":935,"y":780,"knobs":{"length":2.56}}],"taps":[],"name":"search"}
Review 01-11 {"parts":[{"part":"plank","x":915,"y":780,"knobs":{"length":2.49}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-11 {"parts":[{"part":"plank","x":914,"y":780,"knobs":{"length":2.1}},{"part":"spring","x":0,"y":780,"facing":"left","knobs":{"tension":1.19,"angle":0.77}}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-11 {"parts":[{"part":"plank","x":878,"y":780,"knobs":{"length":2.72}}],"taps":[],"name":"search"}
Review 01-11 {"parts":[{"part":"plank","x":948,"y":780,"knobs":{"length":2.67}}],"taps":[],"name":"search"}
Review 01-11 {"parts":[{"part":"spring","x":1090,"y":780,"facing":"right","knobs":{"tension":0.86,"angle":28.66}},{"part":"plank","x":888,"y":780,"knobs":{"length":2.96}}],"taps":[],"name":"search"}
Review 01-14 {"parts":[{"part":"lantern_weight","x":643,"y":253}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-14 {"parts":[{"part":"lantern_weight","x":1080,"y":0}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-14 {"parts":[{"part":"lantern_weight","x":872,"y":263},{"part":"glow_mushroom","x":823,"y":770}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-14 {"parts":[{"part":"glow_mushroom","x":686,"y":804},{"part":"lantern_weight","x":1096,"y":665}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
Review 01-14 {"parts":[{"part":"lantern_weight","x":736,"y":498}],"taps":[{"target":"moth_jar","at":"build"}],"name":"search"}
~~~
