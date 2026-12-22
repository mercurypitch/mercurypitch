## Why

The sixth part of the Spanish: the Ear Lab's Time station, the Piano room, and the Karaoke stage with its score, its
lyrics and its key. The first five parts are merged.

Nobody sees it yet. The Language row stays hidden in the store build, and the store build and the website carry no
Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **23 catalogs, 475 texts**, each beside the English file it translates:
  - the five drills of Time (The Grid, Drift, Pulse, The Chart, Subdivide) with their drawings;
  - the Piano room, the control bar it shares with Guitar, the sheet view, what came of an import, and a finished run;
  - the Karaoke stage from the curtain to the score, adding lyrics, and finding a key for the singer's voice.
- **25 rows in the glossary**, with the reason where a word could have gone two ways: an onset is a `golpe` and what a
  hand does a `toque`, a chart is a `partitura`, the stems are `pistas`, and Hear Yourself is `Escúchate`. The Grid's
  pads show `3.º` to `6.º`, the number over each rod, since `Tercero` is wider than its pad on a phone 375 px wide.
- **Three drawings make room for longer words.** The names beside Subdivide's three lanes have 43 px before the first
  bar line where they had 33, the reading over a late sixth rod of The Grid ends inside the screen, and a phrase written
  in numbers ("1 3 5") is never cut in two by the end of a line.
- **A score's key keeps its own capitals in Spanish.** The stylesheet raised every word of the heading, which is right
  for "B Natural Minor" and wrong for "B♭ menor". It does so in English alone now.
- Three budgets in the English files go up, each with the measurement that allows it: the three charts a round asks for,
  The Grid's readout, and a lane's name.

One fix is for every language. **In Piano a combo is written clear of the score.** On a phone 320 px wide the end of
"Score: 385" lay under the start of "4x Combo!", and a score of five digits reached a combo on wider phones too. Both
now share one size: 20 px, or as much of it as keeps them 8 px apart. A phone 390 px wide keeps 20 px up to a score of
four digits, and the score holds still when a combo comes or goes.

Nothing else in the English files changes but the line that loads the Spanish and three translator notes.

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- Every screen of the three rooms was walked in the app at 390 px, in Spanish beside the English, and looked at: 38
  pictures of Time, 53 of Piano with the Guitar and Sing rooms that share its song list, 29 of Karaoke. Then again in
  Spanish at 320 px, the narrowest phone, 90 pictures. The walk found The Grid's broken pad names, the capitals in a
  score's key, and the combo over the score, which English had as well.
- The Piano fix was shot in both languages at 320 and 375 px from a new build. Its test fails on the old canvas in five
  of its seven cases, one of them a 390 px phone.

| Gate | Result |
| --- | --- |
| The catalog tests and the tests of every part touched, 198 files, 1,692 tests | 0 |
| The falling notes, 22 tests, after the Piano fix | 0 |
| The app's catalog test | 0 |
| `pnpm run typecheck` | 0 |
| ESLint and Prettier over the changed files | 0 |
| The native build with every content, and its assert | 0 |
| `gen-agent-index.mjs --check` | 0 |

The first row ran before the last rebase and before the Piano fix. The whole lint, the metrics, both test suites and the
other native builds run on this pull request.

## Left for later

- These screens still mix the two languages: the drill room's own labels and plates are the Ear Lab's next part, the
  Karaoke options and the song finder come after them, and so does the Guitar room.
- Percents, speeds and seconds that code writes still use the English form.
- A built-in melody keeps its English name ("C Major Scale (C4)"), which is saved with the melody.
