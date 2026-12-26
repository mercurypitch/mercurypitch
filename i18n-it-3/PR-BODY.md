## Why

Italian comes after Spanish, German and French, in five parts. Two are merged: everything around the rooms (#1816) and singing itself (#1818). This is the third: the Ear Lab.

Nobody sees it yet. No build offers Italian, and a build carries no words of a language it does not offer.

## What changes

- **66 catalogs, 1,558 texts**: the bench with the day's three short exercises, the six stations and their sheets, every drill with its rounds, its result and its help, Merc's lines, the Mercury Index and its glass, the Field Book, the Ear Path and the report. Each stands beside the English file it translates.
- **The words follow the Italian glossary** (`docs/i18n/glossary-it.md`), with the first choice of each question in its section 11 where that is still open. The one that shows most here is `valutazione`, for a rating that rises and falls with the answers. Another answer changes single lines.
- **A second reader read every text against its English**, and all but one of the 25 findings are in. For example, the help for Leap called it a drill `di appoggio`, which is a singer's breath support: it is `complementare` now. And "One run is weather" was said with the weather, which Italian does not do: it is `Una sessione sola dice poco: conta l’andamento.`
- **The glossary** has 12 rows more, for words this part settled, and 15 are mended.

In the English files only the Italian loader is new, and four length limits, each with the width of its Italian line, measured in its place.

## How it was checked

- **Walked in a phone build with Italian in it, 360 and 320 px wide**: the bench from a first visit to a full day, the six stations and their sheets, every drill with a right and a missed answer, its result and its help, the calibration, the mixing desk, the songs, the report and the Ear Path. 332 pictures at each width, every one looked at. Two sets of pads had words too wide for a small phone, and both are short now: Leap's `6ª maggiore` is `6ª magg.`, and the Grid's `Quarto`, which broke in two under its check mark, is `4º`, as the other languages have the number there. A few short sentences that broke between two rows are held together. The pads were looked at again in a build that has the change, and the lines were laid out in the app's own font. No Italian word is cut or lies over another, and nothing on these screens stands in English that should not.
- Every text read by an Italian spell checker: no misspelling.
- The catalog tests (no missing key, no banned word, no length over its limit, curly apostrophes).
- The 202 test files that reach the changed files: 2,146 tests passed. Both type checks, lint and format, and the app's whole suite, 4,285 of 4,288 tests in 380 files. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- A store build holds none of 972 Italian texts searched in it, and the build with Italian in it holds all 972.
- `scripts/i18n-english-diff.mjs`: "the static English held" (889 strings on both sides).

## Left for later

The last two parts: Karaoke with the Piano and Guitar rooms and Mercury Pitch Cloud, then Progress with the Leagues. The last of them puts Italian into the test builds.

Two small things in the code wait for one change of their own: a space before the percent sign on the bench, where Italian writes none, and a gap before the colon in the list of slips.
