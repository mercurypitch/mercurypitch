# The store build without Cloud

**Status:** ready, not taken. The store build carries Cloud until the one pull request this page
describes turns it off, and until then every pull request builds and checks the build without Cloud
beside it.

The build without Cloud is one row of `apps/mercurypitch/store-contents.mjs` turned off in its store column:
`KARAOKE_IMPORT`, the Karaoke import and Mercury Pitch Cloud. The free taste's gate goes with it, because
`PREMIUM_GATE` is `PREMIUM_EXERCISES && KARAOKE_IMPORT` (`src/lib/native-build.ts`). Every other row keeps
its store value.

## Try it before the flip

- **A local build:** `MERCURYPITCH_OFF=KARAOKE_IMPORT pnpm build` in `apps/mercurypitch`. The line that
  names the build says `store contents less KARAOKE_IMPORT`, and `node scripts/assert-bundle.mjs dist` then
  holds the bundle to none of Cloud's words.
- **A phone:** run Mercury Pitch Mobile by hand with `off` set to `KARAOKE_IMPORT`, on the dev worker. A
  production dispatch that names a row fails before it builds.
- **Every pull request:** PR Gate's "Build the store contents without Cloud, the portraits, Piano, Guitar or the party" and "Assert the
  store contents without Cloud, the portraits, Piano, Guitar or the party", which turn the singers' portraits
  ([portraits-off-fallback.md](portraits-off-fallback.md)) off in the same build. After `cap sync android` they
  check that the Android project still lists RevenueCat's two plugins (`scripts/assert-native-plugins.mjs`).

## What the singer gets

- **The rooms.** All nine open, with no count of free runs, no padlock on the Warm-up and no offer. Runs
  are counted only while the gate is on, so a singer on this build counts none. Nothing marks an install
  as built without Cloud either, so a later version with Cloud starts every singer's free runs from the
  beginning.
- **The onboarding.** No Cloud offer after the sung line, no offer group drawn and no price asked.
- **Karaoke.** The three examples. No Import, no queue and no song count. The studio's Guide names the
  example songs and where they are ("The example songs", in place of "Add a song"), its Sing view has no
  "Upload audio instead", and its Mercury Sing step says nothing of separating a song.
- **First note.** The Songs sheet offers the examples and "Show the words". On a phone that holds songs of
  its own, all three choices and the song list, with no way to import more. A stored "Your songs" or
  "A mix" reads as the examples while the phone holds none.
- **The Ear Lab.** The Field Book lists the three examples from the first launch and reads them, so its
  station line and the Ear path's Field Book orb name them: "The example songs, read for the notes your
  voice lands on." and "A drill on one of the example songs." The Desk takes the newest song in the Field
  Book, so the colour station's line ends "The Desk uses one of the example songs."
- **Settings.** No Mercury Pitch Cloud group and no Restore purchase. On Android, no Play review access.
- **Songs a tester imported on an earlier build.** Still listed and playable. Each keeps "Remove from this
  phone", and Storage keeps their row and size. Nothing offers to separate them again. A song an earlier
  build left unfinished shows "Not finished" and "Delete this card." in the studio, with no button to
  process it again, whether or not the phone kept its original.
- **A subscription bought on an earlier build.** Sign-in works as before. Nothing reads the subscription or
  moves it to the account: it stays with the store.

## What it does not change

- **The native projects.** RevenueCat's plugins come from `apps/mercurypitch/package.json`, so `cap sync`
  still lists them for Android (`capacitor.plugins.json`), and iOS still names them in
  `ios/App/CapApp-SPM/Package.swift`. Their JavaScript is not in the bundle (the module list of the build
  without Cloud, read from its sourcemaps, has none of RevenueCat's modules), so nothing configures them.
- **The worker.** No change. The switch for sandbox purchases in a store review
  ([store-review-purchases.md](store-review-purchases.md)) has no purchase to serve, so it stays off.
- **The `all` contents.** Cloud stays on there, and so in a tag's TestFlight build, which carries all but
  Community. A test build without Cloud is then a dispatch on the tag with the inputs left as they are.

## The pull request

Measured on 11 Dec 2026: the cell flipped in a working tree, the app's tests and the root's table tests
run, then PR Gate's two steps for the build without Cloud deleted and the workflow test run again.

1. **The cell.** In the `KARAOKE_IMPORT` row of `apps/mercurypitch/store-contents.mjs`, `store: true`
   becomes `store: false`.
2. **PR Gate.** Take `KARAOKE_IMPORT` out of `MERCURYPITCH_OFF` in "Build the store contents without Cloud, the portraits,
   Piano, Guitar or the party" and "Assert the store contents without Cloud, the portraits, Piano, Guitar or the party", and out of their names and comment, in `.github/workflows/pr-gate.yml`. The other rows stay. Left
   in, the build refuses the row:
   "MERCURYPITCH_OFF names KARAOKE_IMPORT, which the store contents already have off." The plugin check
   can go: by then every pull request has shown that the row changes no native file.
3. **The tests.** 11 tests in 6 files change: 9 fail on the flipped cell, and 2 more in the workflow test once
   step 2 is done.
   - `apps/mercurypitch/src/store-contents.test.ts`: "holds back Community alone from the store build" and
     "ships Cloud, every room, the onboarding, the Ear Lab, Progress, Leagues, the portraits and the party" pin the column. Three of
     the lever's tests, "turns the named row off in the store contents, and nothing else", "refuses a row
     the table does not have, and names the rows it has" and "refuses an empty item and a row named
     twice", turn `KARAOKE_IMPORT` off, which the build then refuses as already off. They need a row the
     store column still has on;
   - `apps/mercurypitch/src/store-contents-build.test.ts`: "compile a row the build turned off as off, and
     say so on the line" turns `KARAOKE_IMPORT` off too;
   - `apps/mercurypitch/scripts/assert-bundle.test.mjs`: "names a build with a row turned off, and calls it
     \"this build\" in every check", the same;
   - `apps/mercurypitch/src/define-parity.test.ts`: "is on in the store binary and in a dev-target build,
     each separating on its own host" expects `__KARAOKE_IMPORT__` true in the store binary;
   - `apps/mercurypitch/src/premium-images-build.test.ts`: "are all kept in the store binary and in a dev
     build, which carry every switch they ride" expects the paywall's art (`paywall-two-lights.webp`) in
     the store binary, which now folds it;
   - `apps/mercurypitch/src/api-target-workflow.test.ts`, once step 2 is done: "builds the store contents
     without Cloud, the portraits, Piano, Guitar or the party on the dev worker, asserts them, and syncs Android with its
     plugins kept" expects the other rows alone in `off`.

   The root suite's table tests (`src/lib/native-build.test.ts`, `src/lib/native-build-fold.test.ts` and
   the Ear Lab's and the premium exercises' fold tests) pass on the flipped table.

4. **Words that stop being true.**
   - `src/stores/free-taste-store.ts` and `src/features/warm-up/path-view.ts` say the gate is on in the
     store build;
   - "The free taste" in [ear-rooms.md](../ear-rooms.md) says the same; it should say that the store build
     has no gate;
   - in `.github/workflows/mercurypitch-mobile.yml`, the comment above `testflight-purchase-mode` says a
     TestFlight build sells Mercury Pitch Cloud: after the flip one with the store contents does not.
5. **What it builds.** On the flipped table a build with nothing set (the dev worker) names itself
   `store contents` with `KARAOKE_IMPORT=off`, and assert-bundle passes it on every check, the word scan
   included ("says none of Cloud's words (25 words, 126248 strings read)", as for the build without Cloud
   today). The store screenshots (`apps/mercurypitch/shots`) take the store column too, and so does their
   caption, so the next set shows no Cloud.

## Version 1.1

The same cell goes back to `store: true`, and the flip's test edits go back with it. `MERCURYPITCH_OFF`
stays, for the next row a build needs to try without.
