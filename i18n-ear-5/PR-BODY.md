## Why

The Ear Lab moves to the language layer in eight parts. This is the fifth: the Time station, with Pulse, The Chart,
The Grid, Drift and Subdivide, their instruments in Merc's room, and the staircases a plate draws.

Nothing a person sees in English changes. Every string reads as it did, and the screens compared below match before
and after, to the pixel.

## What moves

11 messages modules, 94 keys, 164 strings (a plural's forms and a select's cases counted one by one). No key of a
module that is on `main` was added, changed or removed, so its Spanish fits as it stands.

- **Whole sentences where the code glued pieces.** "It was the fifth, late by 34 ms. The offset widens." was an
  ordinal, a word and a number in a frame; it is one of eight sentences now. "Only eight of the fifteen charts this
  time, none with triplets or sixteenths." was two count words and a tail; it has a case for each size a lesson's set
  can have.
- **What Pulse and The Chart say alike is said once.** Both built the same verdict ("Not quite: 2 onsets missed, 1 extra
  tap.") and the same small print on the plate. Both read `rhythm-lines.ts` now.
- **No list of number words is left in these drills.** Which counts a sentence has in words is read off its own cases
  (`caseOf` in `src/lib/ear/subsets.ts`), so a new case is used without a second list to keep in step. Stack, Leap,
  Gravity and Subdivide read theirs the same way.
- **The pendulum's numbers are part of its sentences**, because its train always has eleven clicks. A test holds them to
  the timing the drill plays.

## How the English is held

- 42 pin tests came first and pass against the code before the move. One more came with the move, and no later commit
  changes a pin.
- `node scripts/i18n-english-diff.mjs origin/main HEAD` **exits 1**, on two words it finds only before the move:
  "Gained" and "Lost". The code before the move chose one of them inside a template (`LitPendulum.tsx:125`) and put the
  percentage after it, so the script sees two strings that are gone. The lines themselves, "Gained 10%" and "Lost 2.4%",
  are pinned in `lit-time-english.test.tsx`, by a test that passes on the commit before the move and after it.
- Every other string the script lists as built with a value is pinned, but for the two lines The Chart keeps for a count
  that no set has. The walk below names those two.
- 12 tests walk the five drills and the staircases in the pseudo-language: at rest, on a lesson's sets, each step of a
  bar, every verdict and the plate. 92 of the 94 messages, put back into English one at a time, were caught; the other
  two are The Chart's two lines above.
- Tight slots got budgets, each measured at 390 by 844 in a store build. A word inside a drawing neither wraps nor pushes,
  so those run to the next thing drawn, and `docs/agent/CONVENTIONS.md` says so.

Two existing tests change: `subsets.test.ts` loses three assertions on `countWord`, which is gone, and
`grid-pattern.test.ts` gains a test of `gridPlace`.

## Proof

| Gate | Result |
| --- | --- |
| Root typecheck; ESLint and prettier over the changed files | 0 |
| The Ear Lab's tests, `src/lib/ear` and `src/lib/i18n` | 0, 1,363 tests |
| The tests that read source as text | 0, 295 tests |
| `pnpm run test:scripts` | 0, 410 tests |
| The app's catalog check | 0 |
| Tests related to the changed files | 0, 996 tests |
| App: `npx vitest run` | 0, 3,403 tests |
| Native builds with the store contents and with all contents, each with its assert | 0 |

The Ear Lab's own tests and the English diff ran again after the last rebase. The builds, the related tests and the app's
suite ran before the branch met the newest `main`, which conflicted in the generated index alone. The rest is this pull
request's own checks: the whole lint and format, the metrics, the app's `pnpm check`, the other native builds and the
website's.

- **Screenshots**, before against after, in a store build: 39 states of the five drills at 390 by 844 and 29 at 1024 by
  1366 are identical to the pixel, and so is every word they draw or say. Subdivide's were shot a second time, because the
  first time the two builds had asked different questions.
- **Sizes**: the native main chunk grows by 5,499 bytes, and Merc's room by 1,842.

## Noticed, and left as it is

- The Chart's name to a screen reader says "every onset of the the chart met", as before.
- "80 ms late" over the sixth rod ends at the edge of a 390 px screen, as before. Longer words need another place there;
  that change comes with the Spanish.
- On a tablet or a desk the notes under a drill's pads are hidden since #1572. That is a fault of its own, and #1584 fixes
  it.

## Left for later

- Beside these drills the run's line still says "Call" and "Chart", and the plate "calls" and "charts", from ids that
  the bench's part turns into words.
