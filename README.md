[![make.fun](https://make.fun/badge/best-pirate-game-20261130-1000.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000)
[![rank](https://make.fun/badge/best-pirate-game-20261130-1000/kepalababi/pirate-game-01/rank.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000)
[![reward](https://make.fun/badge/best-pirate-game-20261130-1000/kepalababi/pirate-game-01/reward.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000)

# Gilded Tide — a pirate game

Sail the charted sea as captain of the sloop *Gilded Tide*. Raise sail with
the wind at your back, dig up the treasure marked X on the chart, and sink
the King's raiders, brigs and frigates before they sink you. Cargo slows the
hull and crew reloads the guns — every crate you take aboard is a bargain
with the wind. First to **600 gold** sails home rich.

An entry for [Make the best pirate game](https://make.fun/bounty/best-pirate-game-20261130-1000)
on [make.fun](https://make.fun/).

## Play

Open `game/index.html` in desktop Chrome, or serve the folder and visit
`http://localhost:8080` (`node serve.ts` is not included — any static server
works). No network request is made; every file the game loads sits under
`game/`.

| Key | Action |
| --- | --- |
| W / S or ↑ / ↓ | Raise / lower sail |
| A / D or ← / → | Helm (turn) |
| Space | Fire the cannons at the nearest foe in the arc |
| Click | Fire the cannons toward the mouse |
| Enter | Set sail / sail again |
| R | Restart |
| M | Mute |

## The game

- **Wind that matters** — a shifting wind with gusts; downwind is fast,
  beating into it is slow, and the compass rose shows where it blows from.
- **Cargo against speed** — rum and spice pay well but drag the hull; more
  crew reloads the cannons faster.
- **A sea worth crossing** — treasure X-marks, drifting loot from sunk ships,
  rocky islets and palm isles, and fresh enemy sails on the horizon.
- **A cannon arc on the water** — the gold wedge ahead of the bow is your
  firing arc; it burns bright when the guns are ready.
- **Screens** — title, victory at 600 gold, and a watery end when the hull
  gives out. Sounds are synthesised live with WebAudio; no audio files.

## Layout

- `game/index.html`, `game/style.css` — the page and its frame.
- `game/src/config.js` — every tunable number.
- `game/src/random.js` — seeded RNG, so a seed always deals the same sea.
- `game/src/input.js` — keyboard and mouse.
- `game/src/wind.js` — the wind model.
- `game/src/ship.js` — the player's sloop: helm, sails, cargo, guns.
- `game/src/enemy.js` — raider, brig and frigate AI.
- `game/src/cannon.js` — volleys, flight, splashes and hits.
- `game/src/sea.js` — the chart: rocks, isles, treasure, loot.
- `game/src/audio.js` — synthesised sound effects.
- `game/src/render.js` — every pixel: sea, ships, arc, panels, screens.
- `game/src/game.js` — the rules and the step that moves them.
- `game/src/shots.js` — the `?shot=` scenes behind the screenshots.
- `game/src/main.js` — bootstrap and the fixed-step loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code.
- `shots.json` — the `?shot=` query behind each screenshot.

## License

MIT — see [LICENSE](LICENSE).
