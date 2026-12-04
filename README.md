# ⛵ Pinisi Antariksa — Peta Bintang Nusantara

[![make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/AfrizalSek/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/AfrizalSek/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

A space exploration game for the [make.fun bounty: best-space-exploration-game-20261204-1200](https://make.fun/bounty/best-space-exploration-game-20261204-1200) — $175, 50 places, free entry.

You sail a Bugis pinisi across a star sea where the planets are named for Indonesian islands. Chart 12 planets, bring home 8 artifacts before fuel or time runs out.

## The numbers (all real systems in the game)

- **12 planets / sites** — JAWA, SUMATERA, KALIMANTAN, SULAWESI, PAPUA, BALI, LOMBOK, SUMBAWA, FLORES, TIMOR, MALUKU + hidden BANDA — each with its own kind, fuel cost, ore and credit reward.
- **8 artifacts** to win; mission clock **10:00**; starting fuel **100**.
- **5 ship upgrades** — Tangki Besar (tank 100→140), Scan Jauh (range 260→380), Perisai, Mesin Hemat (−25% thrust fuel), Kargo Besar.
- **3 hazards** — asteroid belt, radiation ring around SUMBAWA, gravity well at KALIMANTAN.
- **1 twist** — only a gravity slingshot around KALIMANTAN makes far PAPUA (46 fuel) reachable; a slingshot halves fuel burn for 20 s.
- **Scan that answers** — pulse reveals kind, distance and reward; an anomaly unlocks hidden forge BANDA (+80 ore, +60 cr, artifact).
- **Discovery log** — what, when (T+ clock), where — always on screen, plus a star-map minimap and route line.

## How to play

- **Keyboard/mouse:** WASD / arrows thrust, Space boost, F scan, E land, U shop, R restock, 1–5 buy upgrade, P pause, M mute. Click a planet to autopilot there.
- **Touch (phone, landscape):** left virtual joystick to thrust, big SCAN / LAND / BOOST / SHOP buttons, tap a planet to sail there. Auto-pauses when the tab hides; tap to continue.
- Fuel burns on every thrust, boost burns ~3×. Landing refuels +8 and restocks +10 supplies. Supplies drain over time; empty supplies burn fuel faster. Hull breaks on asteroids and radiation.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Plain static files, no dependencies, no network, no audio files (all SFX + music synthesized with WebAudio). Screenshots are staged deterministically with `?shot=cover|scan|surface|log&seed=1`.

## Structure

```
game/index.html
game/src/config.js    — planets, upgrades, hazards, mission numbers
game/src/world.js     — deterministic state + seeded starfield
game/src/ship.js      — thrust, drift, boost, slingshot physics
game/src/planets.js   — landing, harvest, mission summary
game/src/scan.js      — scan pulse, reveal, anomaly unlock
game/src/resources.js — fuel/supplies/credits, upgrades, hazards
game/src/log.js       — discovery log
game/src/input.js     — keyboard, mouse, touch joystick
game/src/render.js    — star sea, planets, pinisi silhouette
game/src/hud.js       — resource bar, log, mission, shop, minimap
game/src/audio.js     — synthesized SFX + music loop
game/src/effects.js   — particles, floating numbers, shake
game/src/shots.js     — deterministic staged screenshot poses
game/src/main.js      — game loop (rAF + try/catch, never freezes)
main.ts               — hand-in program (Node 22)
```

## License

MIT — see [LICENSE](LICENSE).
