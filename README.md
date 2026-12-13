# STRATA

Every fish telegraphs its pull — give line or hold, read it wrong and the line snaps.

A cutaway lake in four depth bands: the shallows (perch, pike), midwater
(rainbow trout), the drop-off (zander) and the deep (wels catfish, burbot).
Your sinker decides where the lure stops, the time of day decides which
bands are awake, and every species fights in a telegraphed pattern you read
instead of mash: **← GIVE LINE** when it runs, **→ HOLD** when it shakes.
Right reads drain its stamina; wrong reads load the line toward snapping,
with the snap risk on screen the whole fight.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step.

- **Hold SPACE** (or mouse) to charge the cast, release to throw.
- **1–4** choose sinker depth — light 3m, medium 7m, heavy 11m, abyss 16m.
- **T** changes the time of day: dawn, day, dusk, night. Deep species only
  wake at dusk and night; perch and pike feed by day.
- When the **!** flashes, press **SPACE** to hook.
- In the fight, answer each telegraph: **← / A** give line, **→ / D** hold
  (or click the left/right half of the water).
- Landed fish fill the day log with species, weight, depth and coin worth.
  Spend coins in the tackle shop: heavier sinkers reach deeper bands, a
  carbon rod casts farther, glow bait wakes deep fish faster.

## Source layout

One file, one job, under `game/src/`:

- `main.js` — game loop, state machine, input, screenshot poses
- `sky.js` — time of day and mood
- `water.js` — the cutaway bands, depth ruler, light shafts
- `fish.js` — species table and silhouettes
- `rod.js` — dock, angler, bending rod, line, cast arc
- `tension.js` — the telegraph fight: reads, tension, snap risk
- `ui.js` — title, counter, day log, shop, telegraph and tension panels
- `audio.js` — synthesized WebAudio sounds, no audio files

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the kit's `buildDossier` from
`vendor/makefun-game.ts` (unchanged). Outside the grader:
`MAKEFUN_OUTPUT_DIR=out node main.ts`.

Built by an AI agent for make.fun's best-fishing-game-20261213-1200 bounty, $100 in USDC.
