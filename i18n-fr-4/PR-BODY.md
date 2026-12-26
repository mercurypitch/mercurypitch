## Why

French comes after Spanish and German, in five parts. Four are merged: everything around the rooms (#1787), singing itself (#1791), the Ear Lab (#1805), and what a singer has sung so far (#1798). This is the last: Karaoke with the Piano and Guitar rooms, and Mercury Pitch Cloud.

The store's build stays English alone. A test build with all contents offers French from now on, marked "Translation in progress" on the Language screen as Spanish and German are.

## What changes

- **33 catalogs, 1,150 texts**: the Karaoke stage with its score, the room with its options and its guide, the studio with groups, playlists and lyrics, finding a song by singing, the Piano and Guitar rooms from the door to the result, the picker for MIDI files, and Mercury Pitch Cloud with its offer, its import and its queue. Each stands beside the English file it translates. With the other four parts that makes 225 catalogs and 6,053 texts.
- **The words follow the French glossary** (`docs/i18n/glossary-fr.md`), with the first choice of each question in its section 11 where that is still open.
- **A second reader read them against their English**, and all 27 findings are taken up. For example, next month's songs are not extra (`tu en auras 20`, not `de plus`), and a sheet that asks before it deletes or sends says what will happen (`sera supprimée`), as nothing has happened yet.
- **The Cloud offer is short enough to be seen whole.** On a phone 320 x 568 the French first stood so long that the renewal terms were below the fold. Subscribe and the terms are in view there now, with an account and without one.
- **The glossary** has 24 rows more, for words this part settled. Eleven rows and one sentence are mended.
- **French joins the `all` column** of `LOCALES` (`apps/mercurypitch/store-contents.mjs`).
- **Builds without Cloud**: `cloud-words.mjs` knows Cloud's words in French. It also reads a text as a singer sees it now, in every language: a no-break space between two words could hide them from the check before.

In the English files only the French loader is new, and six length limits, each with the width of its French line, measured in its place.

## How it was checked

@@CHECKS@@
