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

@@WALK@@
- Every text read by a Croatian spell checker: @@SPELL@@
- The catalog tests (no missing key, no banned word, no length over its limit, the spaces before units).
- @@RELATED@@
- @@BUNDLE@@
- @@ENGLISH@@

## Left for later

- The one finding that is not in: beside a bent string the 3D guitar draws a bend of three semitones as `3.0`, in every language, where tablature writes `1½`. That is a change of code, and a small one of its own.
- The last part: Progress with the Leagues, being written. A change of its own then puts Croatian into the builds.
