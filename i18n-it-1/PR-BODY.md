## Why

Italian comes after Spanish, German and French, in five parts. This is the first: everything around the rooms, from the welcome on the street and the first start to Settings and the account.

Nobody sees it yet. No build offers Italian, and a build carries no words of a language it does not offer.

## What changes

- **58 catalogs, 1,286 texts**: the welcome and the first start, the tab bar and More, Settings and all its screens, signing in and the account, deleting it, the servers' answers, the notices, the crash and update screens, song sync, the TV sheet and the TV's stage, blocking and reporting a singer, and the Legends' titles and lines. Each stands beside the English file it translates.
- **The words follow the Italian glossary** (`docs/i18n/glossary-it.md`), with the first choice of each question in its section 11 where that is still open: `Base` / `Normale` / `Pro`, `esecuzione`, `Prima nota`, `Nota tenuta`, `Trillo di labbra`, `Finezza`, `valutazione`. Another answer changes single lines.
- **A second reader read every text against its English** and found seven to mend; all seven are in. One was a fault of fact: the switch that lets the app read your songs said "when the Karaoke room is not in use", so a singer would have left the room, and leaving it is what stops the reading. It says "with the Karaoke room open and the music stopped" now.
- **Read on the phone's own screens, too.** The first walk on narrow phones showed lines that left one word alone at their end or parted a size from its words, and a few that read unclearly in their place: 27 texts are mended for that.
- The question before the crash screen's reset names everything a reset deletes, and `reset-question.test.tsx` holds the Italian words for each, as it does for the other languages.
- The glossary has 27 rows more, for words this part settled, and six are mended.

In the English files only the Italian loader is new, and one length limit with its note, measured in its place: `Già sull’altro dispositivo` in song sync, 138.5 of 144.4 px.

## How it was checked

@@CHECKS@@

## Left for later

The other four parts: singing and Merc's exercises, the Ear Lab, Karaoke with the Piano and Guitar rooms, and Progress with the Leagues. The last of them puts Italian into the test builds.
