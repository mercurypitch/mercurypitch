# The store build without the Piano and Guitar rooms

**Status:** ready, not taken. The store build has left both rooms out once, from 24 Dec 2026 to 1 Jan 2027,
until they had a design of their own on the phone. Now every build ships them, and every pull request builds
and checks a build without them.

The two rooms are one row of `apps/mercurypitch/store-contents.mjs`: `PIANO_GUITAR`.

## Try it before the flip

- **A local build:** `MERCURYPITCH_OFF=PIANO_GUITAR pnpm build` in `apps/mercurypitch`, then
  `MERCURYPITCH_OFF=PIANO_GUITAR node scripts/assert-bundle.mjs dist`, which holds the bundle to neither page.
  The assert and the browser walk (`scripts/probe-bundle.mjs`) read the contents from their own environment, so
  each needs the variable as the build does.
- **A phone:** run Mercury Pitch Mobile by hand with `off` set to `PIANO_GUITAR`, on the dev worker. A
  production dispatch that names a row fails before it builds.
- **Every pull request:** PR Gate's "Build the store contents without Cloud, the portraits, Piano, Guitar or the party"
  and the assert after it, which turn Cloud and the portraits off in the same build.

## What the singer gets without them

- **Rooms.** Three doors: Ear Lab, Karaoke and Sing. The picture still paints the other two and the drum kit,
  and a tap on any of the three does nothing. The welcome says "Open tonight: Sing, Karaoke and Ear Lab."
- **More.** Karaoke alone under Rooms.
- **The second tab.** Always Sing. With the rooms, it follows the instrument the singer's account says they
  practice.
- **An address of either room** (a saved tab, a link) goes to Rooms.

Songs a singer brought to either room stay on the phone, and are there again in a build with the room.

## What it does not change

The web app. The row is the native build's alone. Both rooms' controllers stay in the bundle, because
`src/App.tsx` owns them on every tab; their pages do not.

## The pull request

1. **The cell.** In the `PIANO_GUITAR` row of `apps/mercurypitch/store-contents.mjs`, `store: true` becomes
   `store: false`. The long browser walk (`apps/mercurypitch/scripts/probe-bundle.mjs` and its parts) reads the
   row and expects three doors.
2. **PR Gate.** Take `PIANO_GUITAR` out of `MERCURYPITCH_OFF` in the two steps above, and out of their names and
   comment, in `.github/workflows/pr-gate.yml`. Left in, the build refuses the row as already off.
3. **The tests.** Two in `apps/mercurypitch/src/store-contents.test.ts` pin the column: "holds back Community alone
   from the store build" and "ships Cloud, every room, the onboarding, the Ear Lab, Progress, Leagues,
   the portraits and the party". One in `apps/mercurypitch/src/api-target-workflow.test.ts` pins step 2. PR Gate's
   short walk (`apps/mercurypitch/walk/first-screens.walk.ts`) opens both rooms: take "Piano and Guitar open from
   Rooms and from More" out, and the two doors out of the list in the test for a new phone.
4. **The store texts and pictures.** They have to say what the build has: the description, the promotional
   text, the review notes, and the picture of the rooms (`apps/mercurypitch/shots`, which draws the store
   contents).

## Where it is decided

`isTabAvailable` (`src/features/tabs/constants.ts`) answers no for both tabs in a build without them. The doors,
the second tab, the voice commands and the address guard ask it. `src/App.tsx` and
`apps/mercurypitch/src/shell/MoreSheet.tsx` read `PIANO_GUITAR` itself, because only the constant folds the
pages and the rows out of the bundle.
