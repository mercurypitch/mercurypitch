## Why

The Ear Lab moves to the language layer in eight parts. This is the third by number and the fourth to be ready:
everything Merc says around a drill, the stations' sheets, the Ear Path and the day's close.

Nothing a person sees in English changes. Every string reads as it did, and the screens compared below match
before and after, to the pixel.

## What moves

Five messages modules, 147 keys, 317 strings (a plural's forms and a select's cases counted one by one).

- **Merc's lines** (`merc-lines.messages.ts`): over the bench, in a run, on Close's question, when the sound stops,
  before a calibration, and on the plate a run ends on.
- **A station's sheet** (`station-sheet.messages.ts`): what the station measures, each drill's task, and the whole
  sentence a screen reader hears for a row.
- **The Ear Path** (`path.messages.ts`) and **the day's close** (`day-done.messages.ts`), the morning reminder with it.
- **The four lines that name a singer's own songs** (`ear-lab.cloud.messages.ts`) are Cloud's: a build without Cloud
  carries none of them, and `assert-bundle.mjs` holds it to that.

### Counts in words, and whose number it is

"You are three turns in." and "4 Fa slipped to 5 Sol three times." were glued from a list of number words, a noun and an
"s". Each count is a whole sentence now, with one in digits beside it for any other count. A plate used to hand over a
phrase ("Leap rating on this set"); it hands over the drill and whether it was a lesson's set, and the sentence is one
message for each. Home and Gravity, which came to `main` while this was being made, hand over the same.

One word joins the stations' module, "Unmeasured" on its own, with its Spanish beside it.

What a phone has stored does not change. The day keeps four words with its numbers ("rating, settling"), and they pick
the message instead of being drawn.

## How the English is held

- 60 pin tests came first and pass against the code before the move. One of them calls a function whose argument changed
  in the last commit; the English it expects did not.
- `node scripts/i18n-english-diff.mjs origin/main HEAD` **exits 1**, on ten strings it finds only after the move:
  "three times" to "twelve times". The code before the move built them while it ran, from a list of number words
  (`timesWord` in `merc-lines.ts`), so the script cannot find them there. All ten are pinned letter by letter in
  `merc-lines-english.test.ts`, "a slip is counted in words, on its own and inside a sentence", which passes on the
  commit before the move and after it.
- Every other string the script lists as built with a value is pinned.
- 65 tests walk these screens in the pseudo-language. Each message, left in English alone, turned one of them red (tried
  on the branch before its last commit, which makes two messages of one).
- Tight slots got budgets, each measured at 390 by 844 in a store build.
- Seven existing test files change, and no English they expect does: the list of Cloud's modules has one more, two walks
  became stricter, and four hand over the drill in place of the phrase.

## Proof

| Gate | Result |
| --- | --- |
| Root `pnpm check`, `pnpm run metrics:check`, `pnpm run pr:validate` | 0 |
| The Ear Lab's tests | 0, 1,051 tests |
| Tests related to the changed files | 0, 494 tests |
| `npx vitest run src/lib/i18n`, the tests that read source as text | 0, 145 and 283 tests |
| `pnpm run test:scripts` | 0, 410 tests |
| App: `pnpm check`, `npx vitest run` | 0, 3,329 tests |
| Native builds: store contents, all contents, without Cloud, both store binaries, each with its assert | 0 |
| The website's build, its seven asserts | 0 each |

The table is from before the last two commits and the rebase onto a newer `main`. After both, on top of the Function
drills' move: root `pnpm check`, `pnpm run metrics:check`, `pnpm run pr:validate`, the app's catalog test and the bundle
script's tests end 0, and so do the tests of the Ear Lab, `src/lib/ear` and `src/lib/i18n` together, 1,298 in 157 files.
The Progress page's move reached `main` after that. It shares no code file with this branch, and this pull request's own
checks run with it.

- **Screenshots**, before against after, in a store build at 390 by 844: 64 of 64 are identical to the pixel, and every
  word they draw or say is the same.
- **Sizes**: the native main chunk grows by about 1,250 bytes with this part. Drum Night's first paint does not change
  with it.

## Left for later

- Under the glass on a calibration's plate, and over the Ear Report on the bench, three lines still read the English of
  their messages. They follow when the bench and the plates move.
- A day's row keeps the unit's word with its number ("5 notes"), so after a change of language that day's rows keep the
  old word until midnight.
