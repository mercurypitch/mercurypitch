# The store build without the Piano and Guitar rooms

**Status:** taken on 24 Dec 2026. The store build leaves both rooms out until they have a design of their own on
the phone. A build with `MERCURYPITCH_CONTENTS=all` carries them.

The two rooms are one row of `apps/mercurypitch/store-contents.mjs`, `PIANO_GUITAR`, off in its store column.
Until then they were the web app's own pages in the phone's shell.

## A build with both rooms

- **A local build:** `MERCURYPITCH_CONTENTS=all pnpm build` in `apps/mercurypitch`, then
  `MERCURYPITCH_CONTENTS=all node scripts/assert-bundle.mjs dist`, which holds the bundle to both pages. The
  assert and the browser walk (`scripts/probe-bundle.mjs`) read the contents from their own environment, so each
  needs the variable as the build does. That build carries Community too.
- **A phone:** every `mp-v` tag's TestFlight build has them. For a branch, run Mercury Pitch Mobile by hand with
  `contents` set to `all`, on the dev worker.
- **Every pull request:** PR Gate builds and asserts both columns: "all" with the rooms, the store contents
  without them.

## What the singer gets without them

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

## Bringing them back

1. **The cell.** In the `PIANO_GUITAR` row of `apps/mercurypitch/store-contents.mjs`, `store: false` becomes
   `store: true`. The browser walk (`apps/mercurypitch/scripts/probe-bundle.mjs` and its parts) reads the
   row: it expects five doors and the welcome's longer line again, and opens both rooms from More.
2. **The tests.** Two in `apps/mercurypitch/src/store-contents.test.ts` pin the column: "holds back Community
   and the Piano and Guitar rooms from the store build" and "ships Cloud, the rooms, the onboarding, the Ear
   Lab, Progress, Leagues and the portraits".
3. **The store texts and pictures.** They have to say what the build has: the description, the promotional
   text, the review notes, and the picture of the rooms (`apps/mercurypitch/shots`, which draws the store
   contents).

## Where it is decided

`isTabAvailable` (`src/features/tabs/constants.ts`) answers no for both tabs in a build without them. The doors,
the second tab, the voice commands and the address guard ask it. `src/App.tsx` and
`apps/mercurypitch/src/shell/MoreSheet.tsx` read `PIANO_GUITAR` itself, because only the constant folds the
pages and the rows out of the bundle.
