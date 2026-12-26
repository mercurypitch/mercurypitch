## Why

French comes after Spanish and German, in five parts. This is the first: everything around the rooms, from the welcome on the street and the first start to Settings and the account.

Nobody sees it yet. No build offers French, and a build carries no words of a language it does not offer.

## What changes

- **58 catalogs, 1,286 texts**: the welcome and the first start, the tab bar and More, Settings and all its screens, signing in and the account, deleting it, the servers' answers, the notices, the crash and update screens, song sync, the TV sheet and the TV's stage, blocking and reporting a singer, and the Legends' titles and lines. Each stands beside the English file it translates.
- **The words follow the French glossary** (`docs/i18n/glossary-fr.md`), with the first choice of each question in its section 11 where that is still open: `Note maison`, `Trille de lèvres`, `Initiation` / `Normal` / `Pro`, `prise`, `Progrès`, `Finesse`, `Réglages`. Another answer changes single lines.
- **A second reader read them against their English**, and the corrections to 45 of them are in. For example, a button's question now asks with the button's own verb, and only the device in the hand is `cet appareil`.
- **Words that belong together stay on one line.** On narrow phones, and in the app's questions on every phone, lines left one word alone at their end (`Recevoir un code par / e-mail`). 51 texts have a no-break space there now, and the longest word on the Storage screen may part at a syllable.
- The question before the crash screen's reset names everything a reset deletes, and `reset-question.test.tsx` holds the French words for each, as it does for the other languages.
- The glossary has 20 rows more, for words this part settled, and 14 are mended.

In the English files only the French loader is new, and four length limits with their notes, each measured in its place: the room name `Trille de lèvres`, `Repartir de zéro` on the Storage screen, `Heure` on the crash card, and `Déjà sur l’autre appareil` in song sync.

## How it was checked

- **Walked in a phone build with French in it, 360 and 320 px wide**: the street and its doors, the tab bar and More, Settings with each of its screens, signing in by code and by password, a new password, the account, its devices and its deletion, the servers' refusals, song sync between two linked browsers, the crash card and its question before a reset. The first start also at 390 px. No French word is cut or lies over another. What still stands in English there belongs to the other four parts.
- The 21 no-break spaces in the app's questions came after that build. Their lines are measured with the app's own font at the question's width.
- Every text read once more by a French spell checker: no misspelling.
- The catalog tests (no missing key, no banned word, no length over its limit, spaces and apostrophes as French writes them).
- The 1,242 test files that reach the changed files: 16,097 tests passed. After the move onto the newest main, once more: both type checks, the app's lint and format, the catalog tests, and the app's whole suite, 4,271 of 4,274. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- A store build holds none of 918 French texts searched in it (the build with French in it holds 917; the other one belongs to a build without the Piano and Guitar rooms).
- `scripts/i18n-english-diff.mjs`: "the static English held" (895 strings on both sides).

## Left for later

The other four parts: singing and Merc's exercises, the Ear Lab, Karaoke with the Piano and Guitar rooms, and Progress with the Leagues. The last of them puts French into the test builds.
