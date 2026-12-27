## Why

Italian comes after Spanish, German and French, in five parts. Three are merged: everything around the rooms (#1816), singing itself (#1818) and the Ear Lab (#1821). This is one of the last two: what a singer has sung so far.

Nobody sees it yet. No build offers Italian, and a build carries no words of a language it does not offer.

## What changes

- **21 catalogs, 975 texts**: Progress with its records and what counts there, the moment to share with its sheet and its card, the Leagues, the Legend's card, room and result, 78 badges and achievements, the famous voices' nicknames, and the voice constellation. Each stands beside the English file it translates.
- **The words follow the Italian glossary** (`docs/i18n/glossary-it.md`), with the owner's eight answers in its section 11.
- **A second reader read every text against its English**, and 31 of the 32 findings are taken up; the last would have put a second row into a pill that has one. For example, `Nuovo obiettivo: Diecimila note` sounded like a goal that has just been set, so a reached one is `Raggiunto: Diecimila note` now; and the rules of a league say who moves (`Chi chiude nei primi 5 posti sale in Skyvox, se ha almeno un punto.`), where places "made go up" before.
- **The glossary** has nine rows more, for words this part settled, and ten rows and one sentence are mended.

In the English files only the Italian loader is new, and four length limits, each with the width of its Italian line, measured in its place.

## How it was checked

- **Walked in a phone build with Italian in it, 360 and 320 px wide**: Progress with its history and what counts, the voice constellation with its portraits, the Leagues, the Legend's room with its takes and results, the share sheet with its cards, and the notices of new badges and achievements. 533 pictures at 360 px, every word whole. One find, mended: under two badges the word `di` stood alone on a row. At 320 px both versions were walked, 619 pictures each: the first looked at whole, of the second every kind of picture that had changed. Every word is whole there too.
- The names of all 78 badges and achievements measured in the notice that announces them: the widest takes 226 of 265 px.
- Every text read by an Italian spell checker: no misspelling.
- The catalog tests (no missing key, no banned word, no length over its limit, curly apostrophes).
- The 1,241 test files that reach the changed files: 15,984 tests passed. Both type checks, lint and format, and the app's whole suite, 4,306 of 4,309. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- Of 717 Italian texts searched in it, a store build holds one, a song's English title that a nickname quotes. The build with Italian in it holds all 717.
- `scripts/i18n-english-diff.mjs`: "the static English held" (636 strings on both sides).

## Left for later

Karaoke with the Piano and Guitar rooms, and Mercury Pitch Cloud: the other of the last two parts.
