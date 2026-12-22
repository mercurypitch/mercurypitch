## Why

Progress, Leagues and the Legend move to the language layer in four parts. This is the last of them to land: the moment
at the top of Progress, the share card made from it, the sheet that makes the card, and the lines that say how much of
the record could be read.

Nothing a person sees in English changes. Every string reads as it did, and the card is the same to the pixel.

## What moves

Four messages modules in `src/features/progress/`, 98 keys, 115 strings (a select's cases counted one by one). No key of
a module that is on `main` was added, changed or removed, so its Spanish fits as it stands.

| Module | Keys | Strings | Holds |
| --- | ---: | ---: | --- |
| `share-card.messages.ts` | 8 | 11 | what the card and its export say of themselves |
| `progress-share.messages.ts` | 56 | 69 | the sheet, and the words under the card's figures |
| `progress-moment.messages.ts` | 24 | 25 | what is claimed of a moment, and the line under it |
| `progress-coverage.messages.ts` | 10 | 10 | how much of the record could be read |

- **A moment follows the language.** The Progress model is built once and kept, so a moment holds its words in getters,
  and the ranking that takes a key off a moment copies them as getters. The spread it used before would have kept the
  language the page was opened in.
- **The card's words have a file of their own.** `share-card.ts` was two lines under the 800-line ratchet. Its payload
  types, its description for a screen reader and what is said after an export are in `share-card-content.ts` now, moved
  in a commit of their own. `share-card.ts` goes from 798 lines to 683.
- **The card's day stays "Aug 9, 2026" in English on every phone**, as it was. Every other language writes it its own way.
- "Practice", "Legend Attempt", "Badge" and "Week of ..." are read from the messages the Progress record already has.

## How the English is held

- 110 pin tests came first: the claim, the figures, the caption and the period for 31 made-up records, each shape of the
  card on a canvas that records what it draws, and the sheet in each of its states. They pass on the code before the move
  and after it, on an American and on a British machine, and no later commit changes one.
- `node scripts/i18n-english-diff.mjs origin/main HEAD` **exits 1**, on four words it finds only after the move: "Bronze",
  "Silver", "Gold" and "Platinum". The code before the move made each from a badge's tier with a capital put on
  (`progress-share-model.ts:136`), so the script never saw them whole. `progress-share-english.test.ts` pins one badge of
  each tier, by a test that passes on the commit before the move and after it. Seven strings it lists as built with
  values, and five it counts a different number of times, are pinned as well.
- 81 tests walk the moment and the sheet in the pseudo-language, opened in English and turned while they are open. They
  are held to all four modules whole: every message, and each case of a select, was asked for. 25 faults put in on
  purpose, among them words put back into the code and a copy that lost a getter, were all caught.
- Tight slots got budgets. The card wraps its own lines and cuts the last, so its room was drawn, not worked out: the
  app's own renderer drew natural runs of words until one was cut.

Five existing tests change. Three no longer excuse the coverage labels as plain English, `challenge-period-neutral` reads
two of the new modules too, and `progress-share-model.test.ts` gains two tests of the day.

## Proof

| Gate | Result |
| --- | --- |
| Root typecheck, and the app's | 0 |
| ESLint and Prettier over the changed files | 0 |
| The pins and the walks | 0, 191 tests |
| `src/lib/i18n`; the app's catalog check | 0, 151 tests; 0, 4 tests |
| Tests related to the changed files | 0, 486 tests |
| The app's Progress tests | 0, 163 tests |
| `pnpm run test:scripts` | 0, 410 tests |
| Native builds with the store contents and with all contents, each with its assert | 0 |

The builds and the pictures are of the branch before its last rebase; since then three comments and the generated index
changed on it, and `main` touched none of its files. Everything else in the table ran on the head. The rest is this pull
request's own checks: the whole lint, the metrics, both test suites, the other native builds and the website's.

- **Screenshots**, before against after, in a store build at 390 by 844: 338 pictures, none different by a pixel, and 280
  lists of the words they show and say, the same line for line. They are the whole page for each record, the sheet in
  every state, and the card itself at 1080 px in its three shapes.
- **In the pseudo-language** 305 more leave nothing of these files in plain English, and cut no text of the sheet.
- **Sizes**: the native main chunk grows by 2,057 bytes and the Progress screen by 2,362. No page of the website loads
  these files before its first paint.

## Noticed, and left as it is

- The Progress model is in the phone's main chunk for one number: `account-fill.ts` imports `PROGRESS_SESSION_LIMIT` from
  it. A file of its own for that constant would take the model out of every start.
- The card's description has a double full stop: "Your latest challenge attempt.. 82% challenge score".
- "+1 semitones of range" and "1 attempts in last 7 days" count wrongly at one, as before.

## Left for later

- The Spanish of these four modules, all at once: the card reads two modules that have theirs already.
- Percents, signed changes and decimals are still written by code.
