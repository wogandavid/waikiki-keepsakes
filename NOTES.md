# Working on Waikīkī Keepsakes

Three.js r170 (vendored), WebGL2, plain ES modules, no build step.

- `docs/`: the game. GitHub Pages serves this folder from `main`, so a change there goes live by itself a minute or two later.
- `tools/`: scripts that made the data files. `tools/game/` has the Playwright scenarios and `tools/pages/` their test pages. Run everything from the top folder; pictures go to `out/`. The data scripts also need downloaded source files that are not here.

## Where things are
- `js/main.js` start-up and loop; `js/play.js` controls, camera, goals; `js/site.js` map positions
- Activities: `finds.js` beachcombing, `reef.js` snorkeling, `cruise.js` catamaran, `shop.js` Hibiscus Mart, `canoe.js` outrigger, `cafe.js` garlic shrimp, `evening.js` the evening (with `hula.js` poses, `stars.js` star pictures, `fireworks.js`)
- Extras: `outfits.js` hats, sunglasses and dresses; `studio.js` photo frames, stickers and postcards; `weather.js` the passing shower and rainbow
- Star picture names follow the Polynesian Voyaging Society's Hawaiian star lines: https://worldwidevoyage.hokulea.com/education-at-sea/polynesian-navigation/polynesian-non-instrument-wayfinding/hawaiian-star-lines/
- A new field on a player must also be added to the list in `move.js`, or moving a player drops it
- `js/book.js` scrapbook; `js/bag.js` bag; `js/saves.js` and `js/who.js` players and saving; `js/move.js` copies of a player

## Saving
- Progress stays in the player's browser (IndexedDB `waikiki`, and localStorage keys starting `waikiki.`). Every site on the same address shares that storage, so other games there need names of their own. Don't rename these: existing players would lose their progress.
- The same code also runs inside Claude, where `window.claude` adds account saves.
- **Before moving to another address**, ask players to open Players, Edit, Save a copy, and bring it in at the new one. Once a custom domain is on, GitHub sends the old address to it, so copies must be saved first. Change `HOME` in `who.js` and the `og:` addresses in `index.html` too.

## Playing offline
- `docs/sw.js` keeps every file on the player's device. **After any change in `docs/`, run `node tools/offline.mjs` and commit the new `sw.js` too.** Without it, people who have already played keep the old version.
- An update downloads in the background and is used the next time the game starts. It doesn't touch saved players.
- It covers only this game's folder, not other sites on the same address.

## Checks
- `node tools/offline.mjs --check`: is `sw.js` up to date?
- `node tools/game/offline.mjs`: offline start, updates, saved players
- `node tools/game/saves.mjs`: players, merging, account saves
- `node tools/game/move.mjs web` and `node tools/game/move.mjs claude`: copies, and the game in a subfolder
- `node tools/game/who.mjs 390 780 fresh`: title to beach

Not tested: a real iPhone, and saving to a real Claude account.

## Running
- The Run button (R) sets `inp.dash`; Shift, or pushing past the ring, runs while held. `RUN` in `play.js` is the speed, and she weaves round people and chairs. Inside the shop and cafe it's slower, and there's none on boats.
- Check: `node tools/game/play.mjs run 390 780 'm=140'`. `scn_duck.mjs` is out of date and fails; use `swim`.

## Evening
- `S.evening.skip()` goes straight to the banyan after dark, or on to the next afternoon. It's in the menu, the to-do card and the scrapbook's evening page, but not while on a boat or under water. Check: `node tools/game/play.mjs skip 390 780 'm=140'`.

## David
- `docs/js/pal.js`: a second character on the player's skeleton and poses (`Pal extends Hero`, look `PAL` in `folk.js`). Body: `tools/game/pal_bake.py` -> `docs/data/pal.json` (needs scipy, scikit-image, bpy).
- He waits at the catamaran, the canoe or the cafe bench, whichever you're walking toward (`WAIT`), and only changes place out of sight or far off. "Ask David along" sets `with`, and then he follows, takes seat 3 in the canoe, sits at the cafe, dances, and lies down for the stars. He always comes on the sail.
- `ph_pal` (a selfie with David) is an `extra`, so finished pages stay finished. Nothing about him is saved.
- Check: `PART=a..f node tools/game/play.mjs pal 390 780 'm=140'`.

## Diamond Head

- `hike.js` is a day trip: the sunrise hike up Diamond Head. It stands at the crater's real position in the world (x 2080 to 2360), so the view from the top is the same city and beach. The trail is a compressed version of the real one; the 99 steps and the tunnel are nods to it, not a survey.
- Nothing is built until the first trip, and it is hidden on the beach, so it costs nothing there. `WAY` is the trail: points with heights, with the tunnel (`T`) and the stairs (`S`) as single straight pieces. The hillside is cut to fit it.
- While `S.hike.on`, `W.floor`, `W.blocked`, `site.bed` and `site.dist` answer for the crater when x > 1000. `play.away` is true, so beach signs, showers and the evening wait.
- `hike.rel` is minutes after sunrise. It follows how far up the trail you are, stops just short, and `sunrise()` carries it over. The clock is worked out from it.
- Ways in: the menu, the list, scrapbook page 9, and the sign by the Moana's steps. Dogs are not allowed on the real trail, so a ranger makes Moon an assistant ranger.
- Test: `PART=a|b|c|d node tools/game/play.mjs hike 390 780 m=140`, and `hold` for players from before the page existed. `hview` looks at it from the air.
- On the trail David and Moon keep to one side of the path (`hike.lane`, `pal.trail`): the other side from the player, changing over behind her when she wants theirs. David is only solid while he stands waiting, and turns see-through (`Body.thin`) whenever he is between the camera and the player. `scn_clear.mjs` walks the trail weaving from side to side and counts anything in the way.
