# The Copycat Album — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ardanfthllh/best-spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ardanfthllh/best-spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Someone repainted your photo album overnight.** Every picture looks
almost right — the café sign flipped to CLOSED, the cat lost her bow,
the moon went full, a balloon popped. Spot the **7 quiet changes** in
each picture and click them before the candle burns down.

![The café: original vs copy, three changes already ringed](screenshots/1-cafe.jpg)

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no dependencies, no network: `game/index.html` and its
one ES module run offline in a desktop browser. All art is drawn on
canvas, all sound is synthesized with WebAudio, fonts are system fonts.
The first picture is playable the second the page loads — no menu.

## How to play

- **Click a difference on either picture.** It rings green on both,
  the checklist fills in, and the game names what changed ("the cat
  lost her bow").
- **Four pictures, seven changes each:** the Copycat Café, the Night
  Market, Harbor Morning, and the Greenhouse. Changes are colour
  flips, missing or extra objects, moved hands on a clock, a
  renumbered boat, a second bee…
- **The candle is ticking.** Each picture has a timer bar; finishing
  early banks a time bonus. A wrong click costs 5 seconds and breaks
  your combo (clicking an already-found ring is forgiven).
- **Chain finds for combo points.** Consecutive finds pay
  100, 125, 150… up to 250 a ring.
- **Hint lanterns (H):** three per album; one glows around a remaining
  change for a few seconds, at a cost of 8 seconds.
- **Stars per picture** for finishing with few mistakes, a final score
  and best combo at the end of the album, then play it again.

Controls: mouse or touch to click · **H** hint · **P** pause ·
**R** restart picture · **M** mute · arrow keys move a magnifier,
**Enter** picks.

## Structure

- `game/index.html` — the page shell
- `game/src/main.js` — everything: the four hand-drawn scenes (each
  drawn twice, original and copy, from one function with an `alt`
  flag so the only differences are the seven intended ones), HUD,
  combo/hint/timer rules, particles, synthesized sound, keyboard
  magnifier, and deterministic `?shot=cafe|market|harbor|greenhouse|win`
  scenes for screenshots
- `serve.ts` — local preview server (Node stdlib)
- `main.ts` — hand-in: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
