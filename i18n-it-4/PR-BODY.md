## Why

Italian comes after Spanish, German and French, in five parts. Four are merged: everything around the rooms (#1816), singing itself (#1818), the Ear Lab (#1821), and what a singer has sung so far (#1831). This is the last: Karaoke with the Piano and Guitar rooms, and Mercury Pitch Cloud.

Nobody sees it yet. No build offers Italian, and a build carries no words of a language it does not offer. Offering it is a change of its own, which comes after French.

## What changes

- **33 catalogs, 1,150 texts**: the Karaoke stage with its score, the room with its options and its guide, the studio with groups, playlists and lyrics, finding a song by singing, the Piano and Guitar rooms from the door to the result, the picker for MIDI files, and Mercury Pitch Cloud with its offer, its import and its queue. Each stands beside the English file it translates. With the other four parts that makes 225 catalogs and 6,054 texts.
- **The words follow the Italian glossary** (`docs/i18n/glossary-it.md`), with the owner's eight answers in its section 11.
- **A second reader read every text against its English**, and its 14 findings changed 22 texts, some in other words than it proposed. For example, songs that wait no longer wait for "next month", because a plan renews on any day of a month; and where songs can be added, the guide says that the app fetches no music for the singer, not that nothing is ever downloaded, because the same room has a download of its own.
- **The glossary** has 19 rows more, for words this part settled, and 12 are mended.
- **Builds without Cloud**: `cloud-words.mjs` knows Cloud's words in Italian, so the check that such a build says nothing of Cloud reads Italian too. Of the 293 texts of Cloud it finds 134, and none of the other 5,761.

In the English files only the Italian loader is new, and four length limits, each with the width of its Italian line, measured in its place.

## How it was checked

- **Walked in a phone build with Italian in it**: Karaoke's stage, room, studio and finder on phones 320 and 360 px wide; the Cloud offer, importing songs and the queue; the Piano and Guitar rooms at 320 x 568 and 360 x 740. At 360 px, with the offer and the import in their own sizes, 266 pictures, each looked at: every word whole. One find, mended: at 320 px a label of the options broke inside its word without a hyphen. At 320 px and in the Piano and Guitar rooms the first version was looked at whole; the corrected texts are being walked there now.
- The Cloud offer measured in its states on phones of 320 x 568, 360 x 640 and 390 x 844: on each, in both stores, with and without an account, Subscribe, the renewal terms and the links under them stand in view without a scroll.
- Every text read by an Italian spell checker: no misspelling. Every button or list a text names compared with the words that are really shown there.
- The catalog tests (no missing key, no banned word, no length over its limit, curly apostrophes).
- The 538 test files that reach the changed files: 7,849 tests passed. Both type checks, lint and format, and the app's whole suite, 4,306 of 4,309. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- A store build holds none of 798 Italian texts searched in it, and the build with Italian in it holds all 798. A build with all contents but Cloud says none of Cloud's words.
- `scripts/i18n-english-diff.mjs`: "the static English held" (822 strings on both sides).

## Left for later

Italian in the builds: a change of its own, after French.

A small wording fix in every language: the second readings found a few lines, in the English too, that are not quite true of the phone.
