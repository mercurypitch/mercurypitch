## Why

Croatian comes in five parts, like the languages before it. Singing itself (#1864), everything around the rooms (#1865), the Ear Lab (#1867) and Karaoke with the Piano and Guitar rooms and Mercury Pitch Cloud (#1868) are on main. This is the last: Progress, the Leagues and the Legend.

Nobody sees it yet. No build offers Croatian, and a build carries no words of a language it does not offer.

## What changes

- **21 catalogs, 972 texts**: the Progress page with its history, bests and share card, the Leagues, the Legend with its board and its result, the names and lines of the badges and achievements, and the voice constellation. Each stands beside the English file it translates.
- **The words follow the Croatian glossary** (`docs/i18n/glossary-hr.md`), with the first choice of each question in its section 11 where that is still open. Another answer changes single lines.
- **A second reader read every text against its English**, every badge and achievement against what the app counts, and every counted text with the numbers that change a Croatian ending. It found 18 lines to mend, and all are in. The two that mattered most: a sheet promised that practice scores are for the singer's eyes alone, which the English does not say; and the label `Review` over the card's facts had become an order that looks like a button.
- The glossary has 4 rows more and 8 mended ones. Two short forms left it: the full words fit where they are drawn.

In the English files the Croatian loader is new. No length limit had to grow.

## How it was checked

- **These screens walked in a build with this part**, on a phone 360 px wide and on one of 320 px: Progress for a new singer, a guest, one who comes back and one with a full history, with every week, sheet and shelf of badges; the constellation with its portraits; the Leagues on every rung and without an account; the Legend from its page to each of its results; the notices of a new badge; and the share window with every moment it can show. Every different picture is looked at, and so are all 156 cards as they are drawn, in their three shapes. Nothing is cut, except two long words in a tile at 320 px (see below).
- Every text read by a Croatian spell checker: no misspelling. The 23 words it does not know, of 1,141, are such as `playlista`, `polutonova`, `miksetom` and the names in the constellation.
- The catalog tests (no missing key, no banned word, no length over its limit, the spaces before units).
- Both type checks, lint and format, and the 1,248 test files that reach the changed files (16,013 tests). The app's whole suite: 4,314 of 4,317; the other three are `store-upload-workflow.test.ts`, which needs a `HOME` the machine here does not set.
- A store build of this branch, unpacked, holds none of the 699 Croatian texts looked for.
- `node scripts/i18n-english-diff.mjs origin/main`: the static English held, 635 strings on both sides.

## Left for later

- On a phone 320 px wide a long word in one of Progress' tiles still breaks before its last letters, in English too (`Achievement`). A small change of the layout mends that for every language.
- A change of its own now puts Croatian into the builds.
