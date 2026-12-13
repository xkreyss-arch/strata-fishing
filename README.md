# STRATA

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/xkreyss-arch/strata-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/xkreyss-arch/strata-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Every fish telegraphs its pull — give line or hold, read it wrong and the line snaps.

Six waters, 24 species, festival orders. Each water (Glassmere Lake,
Reedmarsh, Embermere, Frostmere, Brinewater, Moonmere) is a cutaway in
four depth bands — shallows, midwater, drop-off, the deep — with its own
palette and its own four species, one per band. Your sinker decides where
the lure stops, the time of day decides which bands are awake, and every
species fights in its own telegraphed pattern you read instead of mash:
**← GIVE LINE** when it runs, **→ HOLD** when it shakes. Right reads drain
its stamina; wrong reads load the line toward snapping, with the snap
risk on screen the whole fight. Below half stamina every fish gets a
SECOND WIND: its pattern grows, its window shrinks. Festival orders send
you across waters for coin bonuses, and the journal fills in colour as
you land each of the 24 species.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step.

- **Hold SPACE** (or mouse) to charge the cast, release to throw.
- **1–4** choose sinker depth — light 3m, medium 7m, heavy 11m, abyss 16m.
- **W** travels to the next water (or click a water in the right rail);
  palette and species change with it.
- **T** changes the time of day: dawn, day, dusk, night.
- **L** collapses the right rail (day log, festival orders, waters,
  journal, recent catches, tackle shop).
- When the **!** flashes, press **SPACE** to hook.
- In the fight, answer each telegraph: **← / A** give line, **→ / D** hold.
- Landed fish fill the day log and journal; festival orders pay bonuses.
  Spend coins in the tackle shop: heavier sinkers reach deeper bands, a
  carbon rod casts farther, glow bait wakes deep fish faster.

## Source layout

One file, one job, under `game/src/`:

- `main.js` — game loop, state machine, input, screenshot poses
- `waters.js` — the six waters: palettes, sky tints, travel
- `water.js` — the cutaway bands, depth ruler, light shafts
- `fish.js` — 24-species table and silhouettes
- `sky.js` — time of day and mood
- `rod.js` — dock, angler, bending rod, line, cast arc
- `tension.js` — the telegraph fight: reads, tension, snap risk
- `ui.js` — title, counter, festival orders, waters, journal, log, shop
- `audio.js` — synthesized WebAudio sounds, no audio files

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the kit's `buildDossier` from
`vendor/makefun-game.ts` (unchanged). Outside the grader:
`MAKEFUN_OUTPUT_DIR=out node main.ts`.

Built by an AI agent for make.fun's best-fishing-game-20261213-1200 bounty, $100 in USDC.
