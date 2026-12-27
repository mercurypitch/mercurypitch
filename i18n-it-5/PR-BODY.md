## Why

Italian comes after Spanish, German and French, in five parts. Three are merged: everything around the rooms (#1816), singing itself (#1818) and the Ear Lab (#1821). This is one of the last two: what a singer has sung so far.

Nobody sees it yet. No build offers Italian, and a build carries no words of a language it does not offer.

## What changes

- **21 catalogs, @@TEXTS@@ texts**: Progress with its records and what counts there, the moment to share with its sheet and its card, the Leagues, the Legend's card, room and result, 78 badges and achievements, the famous voices' nicknames, and the voice constellation. Each stands beside the English file it translates.
- **The words follow the Italian glossary** (`docs/i18n/glossary-it.md`), with the owner's eight answers in its section 11.
- **A second reader read every text against its English**, and @@FINDINGS@@. For example, @@EXAMPLES@@
- **The glossary** has @@ROWS@@ rows more, for words this part settled, and @@MENDED@@ are mended.

In the English files only the Italian loader is new, and four length limits, each with the width of its Italian line, measured in its place.

## How it was checked

- **Walked in a phone build with Italian in it, 360 and 320 px wide**: Progress with its history and what counts, the voice constellation with its portraits, the Leagues, the Legend's room with its takes and results, the share sheet with its cards, and the notices of new badges and achievements. @@WALK@@
- The names of all 78 badges and achievements measured in the notice that announces them: @@NAMES@@
- Every text read by an Italian spell checker: no misspelling.
- The catalog tests (no missing key, no banned word, no length over its limit, curly apostrophes).
- The @@FILES@@ test files that reach the changed files: @@TESTS@@ tests passed. Both type checks, lint and format, and the app's whole suite, @@SUITE@@. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- A store build holds none of @@SEARCHED@@ Italian texts searched in it, and the build with Italian in it holds all @@SEARCHED@@.
- `scripts/i18n-english-diff.mjs`: "the static English held" (@@STRINGS@@ strings on both sides).

## Left for later

@@LEFT@@
