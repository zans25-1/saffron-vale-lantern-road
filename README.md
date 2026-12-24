# Saffron Vale — The Lantern Road

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/zans25-1/saffron-vale-lantern-road/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/zans25-1/saffron-vale-lantern-road/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

An original open-world courier game in the browser: ride a lantern-cart (or
run on foot) across the whole of Saffron Vale, following the dotted route on
the map to deliver dawn-lanterns to six landmarks — Sunwheel Mill, the Harbor
of Lanterns, Mistfall Observatory, Glasswater Falls, the Clocktower of Pell
and Emberwood Shrine — before dusk falls.

## Play

Serve `game/` with any static HTTP server and open `index.html`:

```sh
python3 -m http.server --directory game
# then open http://localhost:8000
```

No network, no build step, no downloads — art and sound are generated in code.

## Controls

- **WASD / arrows** — move (on foot or driving the cart)
- **E** — ride / hop off the lantern-cart, ring vista bells
- **Shift** — sprint / gallop (stamina)
- **M** — parchment big map (click it to set a waypoint)
- **Mouse** — click the minimap to set a waypoint
- **P** pause · **R** restart · touch joystick + buttons on mobile

## What's in the vale

- A 6120×4420 world: market village, clock town, harbor and coast, river with
  bridges, waterfall lake, pine forests, wheat fields and snow-capped peaks
- A six-delivery quest loop that tours the whole map, with a dotted route,
  beacon, minimap and big map that all match the world
- 16 glowshards and 5 vista bells to discover off the road, folk to talk to,
  fireworks at every delivery, and a dusk clock that warms the light
- Synthesized WebAudio music and effects; fixed-step simulation

## Hand-in

`main.ts` (Node 22) mirrors `game/` and `screenshots/` to `/output`
(`MAKEFUN_OUTPUT_DIR` locally) and writes `dossier.json` with the vendored
make.fun library. `node verify.mjs` runs the balance bot (weak / average /
greedy couriers over the real quest route).

Entered in the make.fun bounty
[best-open-world-game-20261224-0000](https://make.fun/c/best-open-world-game-20261224-0000).
MIT licensed.
