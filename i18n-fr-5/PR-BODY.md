## Why

French comes after Spanish and German, in five parts. The first two are merged: everything around the rooms (#1787) and singing itself (#1791). This is the last of the five, ready before the third and the fourth: what a singer has sung so far.

Nobody sees it yet. No build offers French, and a build carries no words of a language it does not offer.

## What changes

- **21 catalogs, 975 texts**: Progress with its records and what counts there, the moment to share with its sheet and its card, the Leagues, the Legend's card, room and result, 78 badges and achievements, the famous voices' nicknames, and the voice constellation. Each stands beside the English file it translates.
- **The words follow the French glossary** (`docs/i18n/glossary-fr.md`), with the first choice of each question in its section 11 where that is still open. The one that shows most here is the tab's name, `Progrès`. Another answer changes single lines.
- **A second reader read them against their English**, and all 28 findings are in. For example, a sung note is `juste` everywhere now, and only a note played on an instrument is `réussie`. And the Legend's chip counts `12/14 notes`: `12 sur 14` beside the word for the board sounded like twelfth place.
- **The glossary** has eight rows more, for words this part settled, and six are mended.

Two small fixes came with it, for every language:

- **A share card holds together the words a screen holds together.** The card is a picture, and it breaks its lines by itself: at every no-break space, unless a digit stood before it. In French that parted a quotation mark from its word.
- **The icon on the share sheet's button keeps its size** beside long words. At 320 px it was squeezed to 14.6 of its 16.8 px.

In the English files only the French loader is new, and one length limit with its note: `19 nouveaux badges, 59 succès` on the chip that counts both.

## How it was checked

- **Walked in a phone build with French in it, 360 and 320 px wide**: Progress with its history and what counts, the voice constellation with its portraits, the Leagues, the Legend's room with its takes and results, the share sheet with its cards, and the notices of new badges and achievements. Every picture looked at. One name is cut, on the Sing room's pill: `Voix échauffée` ends in dots beside the week's seven dots, as the English and the Spanish do there.
- Walked a second time, 320 px wide, in a build with the second reader's changes in it. Every picture that changed was looked at, and no other text is cut.
- Every text read by a French spell checker: no misspelling.
- The names of all 78 badges and achievements measured in the notice that announces them: none is wider than its place on a phone 320 px wide, and no two are the same.
- The share card: four new tests. Six mistakes made on purpose in its code were each caught.
- The catalog tests (no missing key, no banned word, no length over its limit, spaces and apostrophes as French writes them).
- The 1,239 test files that reach the changed files: 15,934 tests passed, 1 skipped. This was before the second reader's changes, which touch French texts and the glossary alone.
- With everything in, on the newest main: the type check, the catalog tests, lint and format, and the app's whole suite, 4,271 of 4,274. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- A store build holds none of the French: of 2,295 texts searched in it only `mezzo-soprano` is there, which is the English word too.
- `scripts/i18n-english-diff.mjs`: "the static English held" (645 strings on both sides).

## Left for later

The other two parts: the Ear Lab, and Karaoke with the Piano and Guitar rooms and Mercury Pitch Cloud. The last of them puts French into the test builds.
