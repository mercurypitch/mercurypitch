# The store build without the Piano and Guitar rooms

**Status:** ready, not taken. Every build has both rooms until the pull request this page describes turns them
off, and until then every pull request builds and checks a build without them.

The build without the two rooms is one row of `apps/mercurypitch/store-contents.mjs` turned off in its store
column: `PIANO_GUITAR`. The rooms are the web app's own pages in the phone's shell, so this is the row to turn
off if a phone shows that they are not good enough there yet.

## Try it before the flip

- **A local build:** `MERCURYPITCH_OFF=PIANO_GUITAR pnpm build` in `apps/mercurypitch`. The line that names the
  build says `store contents less PIANO_GUITAR`, and `node scripts/assert-bundle.mjs dist` then holds the bundle
  to neither page.
- **A phone:** run Mercury Pitch Mobile by hand with `off` set to `PIANO_GUITAR`, on the dev worker. A
  production dispatch that names a row fails before it builds.
- **Every pull request:** PR Gate's "Build the store contents without Cloud, Piano and Guitar" and "Assert the
  store contents without Cloud, Piano and Guitar", which turn Cloud off in the same build
  ([cloud-off-fallback.md](cloud-off-fallback.md)).

## What the singer gets

- **Rooms.** Three doors: Ear Lab, Karaoke and Sing. The picture still paints the other two and the drum kit,
  and a tap on any of the three does nothing. The welcome says "Open tonight: Sing, Karaoke and Ear Lab."
- **More.** Karaoke alone under Rooms.
- **The second tab.** Always Sing. With the rooms, it follows the instrument the singer's account says they
  practice.
- **An address of either room** (a saved tab, a link) goes to Rooms.

Songs a singer brought to the Guitar room stay on the phone, and are there again in a build with the room.

## What it does not change

The web app. The row is the native build's alone. Both rooms' controllers stay in the bundle, because
`src/App.tsx` owns them on every tab; their pages do not.

## The pull request

1. **The cell.** In the `PIANO_GUITAR` row of `apps/mercurypitch/store-contents.mjs`, `store: true` becomes
   `store: false`. For no rooms in a test build either, `all` too.
2. **PR Gate.** Take `PIANO_GUITAR` out of `MERCURYPITCH_OFF` in the two steps above, and out of their names and
   comment, in `.github/workflows/pr-gate.yml`. Left in, the build refuses the row as already off.
3. **The tests.** Two in `apps/mercurypitch/src/store-contents.test.ts` pin the column: "holds back Community
   alone from the store build" and "ships Cloud, the rooms, the onboarding, the Ear Lab, Progress, Piano and
   Guitar, and Leagues". One in `apps/mercurypitch/src/api-target-workflow.test.ts` pins step 2: "builds the
   store contents without Cloud, Piano and Guitar on the dev worker, asserts them, and syncs Android with its
   plugins kept".
4. **The browser walk.** `apps/mercurypitch/scripts/probe-bundle.mjs` expects five doors (`ALLEY_DOORS`) and the
   welcome's line that names them.
5. **The store texts and pictures.** Whatever names five rooms or shows them: the description, the promotional
   text, the review notes, and the picture of the rooms (`apps/mercurypitch/shots`).

## Where it is decided

`isTabAvailable` (`src/features/tabs/constants.ts`) answers no for both tabs in a build without them. The doors,
the second tab, the voice commands and the address guard ask it. `src/App.tsx` and
`apps/mercurypitch/src/shell/MoreSheet.tsx` read `PIANO_GUITAR` itself, because only the constant folds the
pages and the rows out of the bundle.
