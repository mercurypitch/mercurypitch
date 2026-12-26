## Why

French comes after Spanish and German, in five parts. Three are merged: everything around the rooms (#1787), singing itself (#1791), and what a singer has sung so far (#1798). This is the Ear Lab.

Nobody sees it yet. No build offers French, and a build carries no words of a language it does not offer.

## What changes

- **66 catalogs, 1,558 texts**: the bench with the day's three short exercises, the six stations and their sheets, every drill with its rounds, its result and its help, Merc's lines, the Mercury Index and its glass, the Field Book, the Ear Path and the report. Each stands beside the English file it translates.
- **The words follow the French glossary** (`docs/i18n/glossary-fr.md`), with the first choice of each question in its section 11 where that is still open. The one that shows most here is `cote`, for a rating that rises and falls with the answers. Another answer changes single lines.
- **A second reader read them against their English**, and all 35 findings are in. For example, `Encore deux. Ensuite : Maison ?` sounded as if Maison came after the two that are left: it is `D’abord` now. And the line over the Time station's drills said that all but one are tapped, which is true of two of them.
- **The glossary** has 17 rows more, for words this part settled, and nine lines are mended.

In the English files only the French loader is new, and ten length limits, each with the width of its French line, measured in its place.

## How it was checked

- **Walked in a phone build with French in it, 320 and 360 px wide**: the bench, every station's sheet, every drill from its first round to its result, the glass, the Field Book, the Ear Path and the report. Every picture looked at, 332 at each width. What broke in the middle of a word or left one alone on a line is mended here, or in #1803 where it was so in every language.
- The lines the second reader changed laid out in the app's own fonts, at the widths their boxes have on phones 320, 360 and 390 px wide.
- Every text read by a French spell checker: no misspelling.
- The catalog tests (no missing key, no banned word, no length over its limit, spaces and apostrophes as French writes them).
- The Ear Lab's own tests, 1,421 in 150 files, and the 202 test files that reach the changed files: 2,135 tests passed.
- The type check, lint and format, and the app's whole suite, 4,271 of 4,274. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- A store build holds none of the French: of 966 texts searched in it only `Accentuation` is there, which is an English word too.
- `scripts/i18n-english-diff.mjs`: "the static English held" (889 strings on both sides).

## Left for later

The last part: Karaoke with the Piano and Guitar rooms and Mercury Pitch Cloud. It puts French into the test builds.
