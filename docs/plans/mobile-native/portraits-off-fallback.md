# The store build without the singers' portraits

**Status:** ready, not taken. Every build ships the portraits until the pull request this page describes
turns them off, and until then every pull request builds and checks a build without them.

The build without the portraits is one row of `apps/mercurypitch/store-contents.mjs` turned off in its store
column: `LEGEND_PORTRAITS`. Each of the 31 singers is then drawn as a constellation, and the 93 picture files
(three sizes each, 6 MB) are not in the app.

## Try it before the flip

- **A local build:** `MERCURYPITCH_OFF=LEGEND_PORTRAITS pnpm build` in `apps/mercurypitch`. The line that names
  the build says `store contents less LEGEND_PORTRAITS`, and `node scripts/assert-bundle.mjs dist` then holds
  the bundle to no file of the three folders.
- **A phone:** run Mercury Pitch Mobile by hand with `off` set to `LEGEND_PORTRAITS`, on the dev worker. A
  production dispatch that names a row fails before it builds.
- **Every pull request:** PR Gate's "Build the store contents without Cloud, the portraits, Piano, Guitar or the party" and "Assert the
  store contents without Cloud, the portraits, Piano, Guitar or the party", which turn Cloud off in the same build
  ([cloud-off-fallback.md](cloud-off-fallback.md)).

## What the singer gets

- **The onboarding.** The voice twin's card, with the twin drawn as a constellation in the portrait's place.
- **The Voice Constellation.** A matched singer opens as before, drawn, on the card and in the details. The
  others stay a mystery. The card that leads to the gallery of portraits on the website is not there.
- **Progress.** The Voice Constellation row shows its spark, as it does for a singer with no match.
- **A singer's page in Community** (test builds). The first letter of the name, as for a singer with no voice
  twin.
- **The names, the lines under them and the matching** are the same.

21 of the singers have a constellation of their own. The other ten share one, until theirs are drawn: Édith
Piaf, Umm Kulthum, Nusrat Fateh Ali Khan, Miriam Makeba, Billie Holiday, Paul Robeson, Dolly Parton, PJ
Harvey, Patti Smith and Lady Gaga (`stars: []` in `src/features/mirror/LegendCaricature.tsx`).

## What it does not change

The web app, the website's Voice Legends pages and the picture in the welcome mail
(`workers/db-worker/src/email-welcome.ts`). The row is the native build's alone.

## The pull request

1. **The cell.** In the `LEGEND_PORTRAITS` row of `apps/mercurypitch/store-contents.mjs`, `store: true`
   becomes `store: false`. For no portraits in a test build either, `all` too.
2. **PR Gate.** Take `LEGEND_PORTRAITS` out of `MERCURYPITCH_OFF` in the two steps above, and out of their
   names and comment, in `.github/workflows/pr-gate.yml`. Left in, the build refuses the row as already off.
3. **The tests.** Two in `apps/mercurypitch/src/store-contents.test.ts` pin the column: "holds back Community alone from the store build" and "ships Cloud, every room, the onboarding, the Ear Lab, Progress, Leagues, the portraits and the party". One in `apps/mercurypitch/src/api-target-workflow.test.ts` pins step 2: "builds the store
   contents without Cloud, the portraits, Piano, Guitar or the party on the dev worker, asserts them, and syncs Android with its plugins
   kept".
4. **The store screenshots** (`apps/mercurypitch/shots`) take the store column, so the next set shows the
   constellations.

## Where it is decided

`legendTierSrc` (`src/features/mirror/LegendCaricature.tsx`) is the one way from a singer's name to a picture,
and it answers nothing in a build without the portraits. `legendArt` hands out a singer's art without the
picture's path, so a screen that reads the path directly does not compile. The files belong to the row in
`apps/mercurypitch/native-assets.mjs`.
