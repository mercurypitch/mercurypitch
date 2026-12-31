## Why

Croatian comes in five parts, like the languages before it. Singing itself (#1864), everything around the rooms (#1865) and the Ear Lab (#1867) are on main. This is the fourth: Karaoke, the Piano and Guitar rooms, and Mercury Pitch Cloud.

Nobody sees it yet. No build offers Croatian, and a build carries no words of a language it does not offer.

## What changes

- **33 catalogs, 1,150 texts**: the Karaoke room, its stage and its score, finding a song by singing, the studio with its playlists and guide, the Piano and Guitar rooms with the song picker and the controls they share, and Cloud: the offer, the songs of the month, the import and its queue. Each stands beside the English file it translates.
- **The words follow the Croatian glossary** (`docs/i18n/glossary-hr.md`), with the first choice of each question in its section 11 where that is still open. Another answer changes single lines.
- **A second reader read every text against its English** and found 23 to mend. The four that mattered most: the terms under Subscribe began with "Renews" and never said what renews; the option that plays the next song by itself had the name of the stage's button that skips to it (now `Automatska reprodukcija`); the guide promised that nothing is downloaded and left out that nothing is streamed; and a failed purchase was "not confirmed", the words for one that is still on its way. 22 of the 23 are in.
- **Every line about money, about deleting and about what leaves the phone** was read once more on its own, with a verdict each.
- **The check of a build without Cloud knows Cloud's words in Croatian** (`apps/mercurypitch/scripts/cloud-words.mjs`): 130 of Cloud's 293 Croatian texts hold one of them, and none of the 4,787 others written so far.
- The glossary has 16 rows more and 14 mended ones.

In the English files the Croatian loader is new, and two length limits grow, each with its measured width in the file's note: the line that says where a run is kept from 32 to 33 (240.6 of 255.8 px), and what the 3D guitar listens to from 9 to 10 (`tipkovnica`, 62.3 px).

## How it was checked

- **These screens walked in a build with this part**, on a phone 360 px wide and on one of 320 px: the Karaoke room with its lists, options and key picker, the stage while it plays and when a song is missing or too big, the studio with its groups and playlists, the offer in both stores with and without an account, every state of a purchase, the import from the first question to the finished song, and the Piano and Guitar rooms, those sideways too. 520 pictures, each one looked at. On the 320 px phone Karaoke's offer shows the price, Subscribe and the terms without a scroll. One word did not fit: in Karaoke's options `dodirom` broke before its last letter at 320 px, because a space there was not allowed to break. It may now.
- Every text read by a Croatian spell checker: no misspelling. The 25 words it does not know, of 1,255, are such as `tabulatura`, `kapodaster`, `lokrijski` and `playlista`.
- The catalog tests (no missing key, no banned word, no length over its limit, the spaces before units).
- Both type checks, lint and format, and the 541 test files that reach the changed files (7,861 tests). The app's whole suite: 4,314 of 4,317; the other three are `store-upload-workflow.test.ts`, which needs a `HOME` the machine here does not set.
- A store build of this branch, unpacked, holds none of the 771 Croatian texts looked for.
- `node scripts/i18n-english-diff.mjs origin/main`: the static English held, 822 strings on both sides.

## Left for later

- The one finding that is not in: beside a bent string the 3D guitar draws a bend of three semitones as `3.0`, in every language, where tablature writes `1½`. That is a change of code, and a small one of its own.
- The last part, Progress with the Leagues and the Legend, is written and being read a second time. A change of its own then puts Croatian into the builds.
