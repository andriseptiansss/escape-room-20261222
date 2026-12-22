# Spin Cycle at 3AM

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/andriseptiansss/escape-room-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/andriseptiansss/escape-room-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

You fell asleep waiting on a wash and the night guy locked up at 3 a.m. with you still in there. Rain outside, one shirt in washer 3, and the front door has a chain on it plus a keypad plus a big iron keyhole. Three locks, one room, everything you need is already in the room if you poke around enough.

I kept it to stuff you'd actually find in a laundromat. A token in the basket, a key in a shirt pocket, a screwdriver in the desk drawer, that sort of thing. The price board on the wall does more work than it looks like it does. Rudi left a sticky note about it and he is not happy about getting texts at 3 a.m.

## How to play

Click things. Basket, washers, dryer, desk, vent, keypad, door. Hovering shows you what you're about to click, and what you pick up shows in the inventory bar at the bottom.

Number keys type the keypad code if you'd rather not click the buttons. H gives you a hint, R starts over, Esc closes the keypad and dryer close-ups. Wrong code just buzzes at you, same with the wrong dryer heat, so guess away.

You win when all three locks are off and you click the door. It tells you your time and how many moves you took, which is a bit rude if you spent ten minutes clicking the mop bucket. I did, first test run.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step, no packages. `game/index.html` is plain static files and it makes no network requests, so any static server works too.

Handing it in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json`.

## What's in here

- `game/index.html` plus `game/src/` — the game. `state.js` is the puzzle logic on its own, `render.js` draws the room, `main.js` does mouse and keyboard, `audio.js` makes the little beeps.
- `main.ts` — copies the game and screenshots out and writes the dossier.
- `serve.ts` — tiny local server for playing it.
- `screenshots/` — four shots of the actual game running.
- `vendor/makefun-game.ts` — from the make.fun kit, unchanged.

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
