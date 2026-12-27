## Why

Italian comes after Spanish, German and French, in five parts. Four are merged: everything around the rooms (#1816), singing itself (#1818), the Ear Lab (#1821), and what a singer has sung so far (@@PART5@@). This is the last: Karaoke with the Piano and Guitar rooms, and Mercury Pitch Cloud.

Nobody sees it yet. No build offers Italian, and a build carries no words of a language it does not offer. Offering it is a change of its own, which comes after French.

## What changes

- **33 catalogs, @@TEXTS@@ texts**: the Karaoke stage with its score, the room with its options and its guide, the studio with groups, playlists and lyrics, finding a song by singing, the Piano and Guitar rooms from the door to the result, the picker for MIDI files, and Mercury Pitch Cloud with its offer, its import and its queue. Each stands beside the English file it translates. With the other four parts that makes @@ALLFILES@@ catalogs and @@ALLTEXTS@@ texts.
- **The words follow the Italian glossary** (`docs/i18n/glossary-it.md`), with the owner's eight answers in its section 11.
- **A second reader read every text against its English**, and @@FINDINGS@@. For example, @@EXAMPLES@@
- **The glossary** has @@ROWS@@ rows more, for words this part settled, and @@MENDED@@ are mended.
- **Builds without Cloud**: `cloud-words.mjs` knows Cloud's words in Italian, so the check that such a build says nothing of Cloud reads Italian too. Of the @@CLOUD@@ texts of Cloud it finds @@CLOUDFOUND@@, and none of the other @@CLOUDOTHERS@@.

In the English files only the Italian loader is new, and four length limits, each with the width of its Italian line, measured in its place.

## How it was checked

- **Walked in a phone build with Italian in it**: Karaoke's stage, room, studio and finder on phones 320 and 360 px wide; the Cloud offer, importing songs and the queue; the Piano and Guitar rooms at 320 x 568 and 360 x 740. @@WALK@@
- The Cloud offer measured in its states on phones of 320 x 568, 360 x 640 and 390 x 844: @@OFFER@@
- Every text read by an Italian spell checker: no misspelling. Every button or list a text names compared with the words that are really shown there.
- The catalog tests (no missing key, no banned word, no length over its limit, curly apostrophes).
- The @@FILES@@ test files that reach the changed files: @@TESTS@@ tests passed. Both type checks, lint and format, and the app's whole suite, @@SUITE@@. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- A store build holds none of @@SEARCHED@@ Italian texts searched in it, and the build with Italian in it holds all @@SEARCHED@@. A build with all contents but Cloud says none of Cloud's words.
- `scripts/i18n-english-diff.mjs`: "the static English held" (@@STRINGS@@ strings on both sides).

## Left for later

Italian in the builds: a change of its own, after French.
@@LEFT@@
