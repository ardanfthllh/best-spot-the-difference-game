# Gate notes — The Copycat Album (best-spot-the-difference-game-20261215-0400)

- **Competition verified free, live, before building:** slug
  `best-spot-the-difference-game-20261215-0400`, "Make the best spot
  the difference game", $100, `entry_fee` null, `entries_made` 0,
  `can_submit` true, closes 16 Dec 2026 11:00 WIB. Nothing was paid;
  no X/Twitter posting; payout routing untouched. Standing permission
  from Ardan (13 Dec 2026): free entries go without asking again.
- **Layout:** `main.ts` at the root (Node 22+, stdlib only),
  `vendor/makefun-game.ts` copied byte-for-byte from the make.fun game
  kit starter and never edited, playable static game under `game/`
  (`index.html` + `src/main.js`, relative paths only), 4 screenshots
  under `screenshots/`, `shots.json` mapping names to `?shot=` queries.
- **No network:** a grep for `http://`/`https://` over `game/` finds
  nothing. Art is canvas-drawn, sound is WebAudio-synthesized, fonts
  are system fonts.
- **Hook first:** the café picture is playable the second the page
  loads (no menu); the header states the job ("Spot the 7 changes in
  each picture — click either side!"). Each scene is drawn twice from
  one function with an `alt` flag, so the only differences between
  the panels are the seven intended ones.
- **Screenshots are real renders:** headless Chromium at 1280×800
  against `node serve.ts`, scenes staged deterministically by
  `?shot=cafe|market|harbor|win`, saved as JPEG (94–141 KB each,
  under the 256 KiB cap). Cover shows the café mid-game with three
  changes ringed on both panels.
- **Playtested headlessly (CDP mouse clicks):** a wrong click cost
  5 seconds and counted a mistake, a hint consumed a lantern, clicking
  all seven café differences cleared the picture (score 1650 with
  combo + time bonus), and the next-picture button advanced to
  picture 2. `node --check` passes on `game/src/main.js`.
- **Hand-in verified locally:** `MAKEFUN_OUTPUT_DIR=<dir> node main.ts`
  writes `dossier.json` of 699,097 bytes (cap 1,572,864) and copies
  `game/` and `screenshots/` unchanged. `main.ts` only creates or
  overwrites inside the output directory; it never deletes it.
- **Originality:** name, scenes, art, sounds and text are original to
  this entry; no commercial game's names, characters or assets.
- **License:** `LICENSE` begins with the standard `MIT License`
  heading (Copyright (c) 2026 ardanfthllh) so GitHub detects it as MIT.
- **Authorship:** all game code and docs were written in this session
  via write/edit tools (the vendored kit library and the starter
  hand-in shell excepted, as the kit requires), with visual fixes
  (scarf, pot, ring positions) applied as second-pass edits after
  screenshot review.
