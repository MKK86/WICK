# What does the player see before the machine runs?

## The failure to fix

In Marek's bucket recording (156910.mp4, Forge), a direct rope let the bucket swing out of the stream. At about 5.36 seconds only one seed was in it. A walker fell around 8.93, failure appeared around 10.71 and the player retried around 12.5. The visible penalty came seconds after the useful evidence. The player also had to ask where the pulley goes, what the mushrooms affect and why a beast sleeps. That is a problem even when the solution replays at 100%.

The next phone test should separate three questions. Can a player see what to touch? Can they predict which way something will move? Can they explain a loss while the relevant parts are still visible?

## Reference review

Evidence is limited to the TIM timeline preview, screenshot material, manuals, existing WICK research and the WICK playtest above. The tutorial stream stalled. There are no measured first-time player error rates for these other games here. The failure examples below are hypotheses to test in WICK.

| Reference | Detail worth trying | How to tell if it helps |
| --- | --- | --- |
| [The Incredible Machine tutorial](https://www.youtube.com/watch?v=ougLL79f85I), [screen](https://www.squakenet.com/game/the-incredible-machine/) and [87 puzzle notes](TIM1_PUZZLES.md) | Keep the goal separate from the machine. Give the player something already moving. | Ask which way the roller will turn before the first belt goes on. |
| [Crazy Machines experiments](https://www.mobygames.com/game/40265/crazy-machines-the-inventors-workshop/screenshots/windows/) | Use familiar physical outputs such as weight and motion. Distinguish preparation from testing. | A heavy side should actually drop while setting up. A wrong weight should be obvious without a failure panel. |
| [Angry Birds visual cue study, p. 159](https://scispace.com/pdf/a-visual-interaction-cue-framework-from-video-game-274g0zfdi7.pdf#page=159) | Keep the last flight visible when aiming again. | After hitting thorns, does the second shot go higher? |
| [Cut the Rope gesture example, p. 80](https://bigmedium.com/jhc/prez/touching-news.pdf#page=80) | Demonstrate a gesture at the object. | Can a thumb start a shot without opening help? |
| [Lemmings manual, p. 16](https://www.dosdays.co.uk/media/games/lemmings/Lemmings%20Amiga-ST-DOS_manual.pdf#page=16) and [design notes](OTHER_GAMES_NOTES.md) | Make the people and their fate readable throughout the run. Remove dexterity pressure from planning. | Can someone point out which nest will be flooded before the water rises? |

## Six briefs for the 0.7 phone test

These are independent demonstrations of mechanics from the [ten-world plan](../STORY.md). They reuse six forest paintings. The world column is a possible home for each idea after testing. No promotion to campaign content is implied.

| Puzzle | World | What the player sees before Play | Near miss and recovery |
| --- | --- | --- | --- |
| First Spark | Dark Forest | Wick already reaches one sleeper. Move a lantern and the lit network changes. | A disconnected lamp goes dark. Restore the upstream link, with the sleepers still in view. |
| Feather Freight | Floating Isles | Three passengers lower one side of a lift. Objects show their weight in dots. | Overload the pan and the tilt reverses. Take one item off. Accept different loads with equal mass. |
| Raincatchers | Sunken Gardens | Rain falls into both pools. Valves show through-flow or a cross. Forecast arrows start at the waterline. | Opening every valve still feeds too much water. The first flooded nest stays visible. |
| The Bottling Line | Lanternworks | Twin drive wheels rotate opposite ways. A moving conveyor leads into a glass press. | Connect the wrong drive and watch the press catch the first passenger. Change the drive in place. |
| Moon Thread | Crystal Caves | The beam starts at Wick and changes course as a mirror turns. | The beam can light two cocoons and leave the third untouched. Follow the last lit segment. |
| Crack the Crown | Floating Isles | A seed glows on a flower facing an amber latch. Pulling draws the flight prediction. | The low shot strikes thorns. The trace remains as the flower reloads. A successful impact breaks the cage open. |

## How to run a blind test

Start with sound off. Let the player choose levels in any order. Avoid a walkthrough. Record the first thing touched, what the player expects to move, the first visible mistake, what changes on the second attempt, any hint request and any unprompted replay. Ask for the two favourite puzzles only after the session.

- If people miss the control, increase its contrast, motion or touch area before adding explanatory text.
- If people make a thoughtful attempt and can explain why it failed, keep the puzzle even when they lose.
- If people win by tapping and can't explain it, change the machine before making a harder variant.
- For an advanced puzzle, combine two proven actions. A redirected conveyor can carry a counterweight, or a raised mirror can deflect a beam. Keep the two effects visible together.
- Keep the trio central. Alternate waking, lifting, protecting, diverting, illuminating and freeing them. Reserve the return home for a payoff. Keep the Root-Beast crossing as a special event.

These introductory experiments favour legibility. A random legal motor selection has a 1 in 2 chance of working. Applying a 2% random-win gate here would encourage extra decoys. Use the existing campaign search and shortcut checks again for compound machinery once a mechanic earns a place. This test answers whether players can read and enjoy each interaction in isolation.

## 0.7.1 validation record

The automated touch run deliberately lost, then won each puzzle at 640 × 360 and 844 × 390 in offline mobile Chromium. The same run passed at 800 × 360 using the assets extracted from the signed APK. A rapid drag followed immediately by Play sometimes produced touch events without a click in 0.7. Version 0.7.1 handles the button release directly and suppresses a second activation. Keep that short interval in the regression test.

These counts describe static configurations evaluated by the preview model. They do not measure first-time player win rates or the campaign random-player benchmark.

| Puzzle | Winning configurations | Sampling method |
| --- | ---: | --- |
| First Spark | 74 / 6,416 | Ordered lamp pairs on a grid, x from 70 through 850 by 60, y from 125 through 400 by 55. Require at least 88 units between centres. |
| Feather Freight | 2 / 8 | All cargo subsets |
| Raincatchers | 1 / 8 | All valve states |
| The Bottling Line | 1 / 2 | Both motor connections |
| Moon Thread | 1 / 16 | All mirror orientations |
| Crack the Crown | 173 / 4,717 | Pull down and left from horizontal at 1 through 89 degrees, every degree. Length from 15 through 119 by 2. |

Keep an eye on First Spark. An even grid rarely connects both lanterns, so the first blind test should check whether the live rings let a player move purposefully. The conveyor is easy to guess. Ask the player to predict its direction before considering a second moving part.
