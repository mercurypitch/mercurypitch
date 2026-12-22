## Why

The seventh part of the Spanish: the Ear Lab's bench, its drill room, its plates and the Ear Report; the moments and the
share card of Progress; and the Guitar page with its practice modes. The first six parts are merged.

Nobody sees it yet. The Language row stays hidden in the store build, and the store build and the website carry no
Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **13 catalogs, 326 texts**, each beside the English file it translates.
- **23 rows in the glossary**, with the reason where a word could have gone two ways. A timing on the Guitar is
  `PERFECTO`, `MUY BIEN`, `BIEN` or `FALLO`. A mix-up is a `confusión`, never an `error`, and what slips is said of the
  sound, not of the singer. Over a pad stand `La tuya` and `La correcta`, which are short enough to stay on one line.
- **The Guitar's practice rows may take a second line on a phone.** In English two of them did not fit at 390 px:
  Melody's broke its score in two and left its list of lengths a sliver with no word in it, and Transcribe's ran 12 px
  past its end once a recording was loaded, so "No Loop" was cut. At 320 px the quiz's counts broke as well, and in
  Spanish a chord stood against the buttons. The second half of a row takes a line of its own there now, and every label
  stands whole. The budgets of eleven messages are measured again for it, each with its measurement in the file.
- **Two words on main are corrected**: "Natural Minor" is `Menor natural` in the Sing room as in the Guitar's list, and
  Merc's note beside the waiting "Hear it again" is shorter, since it broke into four lines on the narrowest phone.

Nothing else in the English files changes but the lines that load the Spanish and two translator notes.

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- Every screen was walked in the app at 390 px and at 320 px, the narrowest phone, in Spanish beside the English: 64
  states of the Ear Lab, 110 of the Guitar (75 at 320 px), and the share sheet with its 40 cards. All of them were
  looked at. The walk found the two rows above, which English had as well.
- The rows were shot again in both languages and at both widths with the new rules. At 390 px each half stays on one
  line except in Melody and Transcribe, and at 320 px no label breaks.

| Gate | Result |
| --- | --- |
| The catalog tests and the practice rows', 165 tests | 0 |
| Every test related to the changed files, 137 files, 1,545 tests | 0 |
| The app's catalog test | 0 |
| `pnpm run typecheck` | TSC |
| ESLint and Prettier over the changed files | LINT |
| The native build with every content, and the store build, each with its assert | BUILDS |
| `gen-agent-index.mjs --check` | 0 |

The whole lint, the metrics, both test suites and the other native builds run on this pull request.

## Left for later

- These screens still mix the two languages: the questions and the pads of the Shape and Color drills are the Ear Lab's
  next parts, and the drum machine, the tuner, the riffs, the 3D neck and the audio devices are the Guitar's next.
- Percents, speeds and seconds that code writes still use the English form.
- Badge names, and names saved with a record ("5 notes", "C Major Scale (C4)"), stay in English.
