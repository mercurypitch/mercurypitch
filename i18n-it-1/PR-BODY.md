## Why

Italian comes after Spanish, German and French, in five parts. This is the first: everything around the rooms, from the welcome on the street and the first start to Settings and the account.

Nobody sees it yet. No build offers Italian, and a build carries no words of a language it does not offer.

## What changes

- **58 catalogs, 1,286 texts**: the welcome and the first start, the tab bar and More, Settings and all its screens, signing in and the account, deleting it, the servers' answers, the notices, the crash and update screens, song sync, the TV sheet and the TV's stage, blocking and reporting a singer, and the Legends' titles and lines. Each stands beside the English file it translates.
- **The words follow the Italian glossary** (`docs/i18n/glossary-it.md`), with the first choice of each question in its section 11 where that is still open: `Base` / `Normale` / `Pro`, `esecuzione`, `Prima nota`, `Nota tenuta`, `Trillo di labbra`, `Finezza`, `valutazione`. Another answer changes single lines.
- **A second reader read every text against its English** and found seven to mend; all seven are in. One was a fault of fact: the switch that lets the app read your songs said "when the Karaoke room is not in use", so a singer would have left the room, and leaving it is what stops the reading. It says "with the Karaoke room open and the music stopped" now.
- **Read on the phone's own screens, too.** The first walk on narrow phones showed lines that left one word alone at their end or parted a size from its words, and a few that read unclearly in their place: 30 texts are mended for that.
- The question before the crash screen's reset names everything a reset deletes, and `reset-question.test.tsx` holds the Italian words for each, as it does for the other languages.
- The glossary has 27 rows more, for words this part settled, and six are mended.
- **The check of all catalogs is faster.** With Italian as the fourth language in it, it ran past its five seconds here on a busy runner. Most of the work on the words a language never says was compiling some 900 patterns for words that stand in no text. `banned-words.ts` now builds a pattern when a text first holds the word's own letters: 1.3 seconds instead of 3.3. What is left is the loading of the catalogs themselves, about two hundred files a language, so that one case has a time limit of its own, with its reason beside it.

In the English files only the Italian loader is new, and one length limit with its note, measured in its place: `Già sull’altro dispositivo` in song sync, 138.5 of 144.4 px.

## How it was checked

- **Walked in a phone build with Italian in it, 360 and 320 px wide**: the street and its doors, the tab bar and More, Settings with each of its screens, signing in by code and by password, a new password, the account, its devices and its deletion, the servers' refusals, the notices, song sync between two linked browsers, the crash card and its question before a reset. The first start also at 390 px. No Italian word is cut or lies over another. What still stands in English there belongs to the other four parts.
- Three of the no-break spaces came after that walk, in running texts, where they keep a short word with its neighbor (`con te?`, `ce ne occupiamo`).
- Every text read by an Italian spell checker: no misspelling.
- The catalog tests (no missing key, no banned word, no length over its limit, curly apostrophes).
- The old and the new check of the banned words gave the same answer to every text of the app in every language, every line of the four glossaries, and each entry in made-up lines: 415,060 questions, 41,082 of them with a banned word in it. Three deliberate mistakes in the new lines each fail `banned-words.test.ts`.
- The 1,243 test files that reach the changed files: 16,139 tests passed, and one is skipped, as on main. After the change to `banned-words.ts`, the 144 files that reach it again: 2,014 tests passed. Both type checks, the app's lint and format, and the app's whole suite, 4,285 of 4,288. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- A store build holds none of 926 Italian texts searched in it (the build with Italian in it holds 925; the other one belongs to a build without the Piano and Guitar rooms).
- `scripts/i18n-english-diff.mjs`: "the static English held" (895 strings on both sides).

## Left for later

The other four parts: singing and Merc's exercises, the Ear Lab, Karaoke with the Piano and Guitar rooms, and Progress with the Leagues. The last of them puts Italian into the test builds.
