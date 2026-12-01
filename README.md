# Sunpatch Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dagedao/sunpatch-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dagedao/sunpatch-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sunpatch Garden — an original pocket gardening game: sixteen beds, five crops on
different schedules, a watering can in hand, and a season calendar that decides
what pays. Plant seeds, keep the soil wet, pick crops when they glow ripe, sell
the harvest, and reach 200 coins before the end of Autumn.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/` is plain static files (HTML + ES modules),
and the sound is synthesised live with WebAudio.

## How to play

| | |
|---|---|
| Plant / water / pick / clear | Click a bed with the chosen tool |
| Tools | 1 Seeds · 2 Watering Can · 3 Harvest · 4 Shovel |
| Seeds | Q W E R T pick a crop (click its packet to buy more) |
| End the day | Space or the End Day button |
| Sell the harvest | S or the Sell button |

- **Crops** — Dew Lettuce (1 day), Sunberry (2), Moon Carrot (3), Ember Tomato
  (4), Star Pumpkin (5). Each has its own look at every stage of growth.
- **Water** — a crop only grows on a watered day, and soil dries out overnight.
  Two dry days in a row wilts it; water brings it back. Rain soaks every bed.
- **Seasons** — Spring, Summer, Autumn, Winter, seven days each. The season's
  star crop yields one extra fruit and sells for half as much again, so what
  you plant now is a real choice against what the season rewards.
- **Goal** — hold 200 coins by the end of Autumn (Day 21).

## Screenshots

The four shots in `screenshots/` are real renders of the game in a desktop
browser, staged by the game's own deterministic `?shot=` scenes
(`shots.json`): a young Spring garden, a lush Summer garden, harvest time,
and the last day of Autumn with the goal almost won.

---

<sub>Entered on [make.fun](https://make.fun/?ref=hbm07qwe&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
