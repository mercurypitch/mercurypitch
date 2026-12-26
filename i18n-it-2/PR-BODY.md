## Why

Italian comes after Spanish, German and French, in five parts. The first, everything around the rooms, is merged (#1816). This is the second: singing itself.

Nobody sees it yet. No build offers Italian, and a build carries no words of a language it does not offer.

## What changes

- **47 catalogs, 1,084 texts**: Merc's nine exercises with his lines, their demonstrations, help and levels, First note's songs, the Sing room with its options and its takes, the rooms' pictures, the microphone's notices and the latency check, and the chips that count the free runs. Each stands beside the English file it translates.
- **The words follow the Italian glossary** (`docs/i18n/glossary-it.md`), with the first choice of each question in its section 11 where that is still open: `Prima nota`, `Nota tenuta`, `Trillo di labbra`, `Base` / `Normale` / `Pro`, `esecuzione`. Another answer changes single lines.
- **A second reader read every text against its English**, and all twelve findings (23 texts) are in. For example, the line under a result that counts the jumps read "2 jumps toward F4" and reads "around F4" now, and the exercises' sheet no longer has Merc singing "it" where the word before it is the lantern.
- **Merc's bubble stays as small as in the other languages.** He speaks English while the Italian stands there like a subtitle, and in no room does an Italian line take more rows than the longest one of theirs.
- The glossary has 19 rows more, for words and rules this part settled, and ten are mended. One rule is new: a number is held to its word with a no-break space only where the held piece still fits its box. Lip roll's result ran past its narrow bubble at 320 px that way, and is mended.

In the English files only the Italian loader is new. No length limit had to grow.

## How it was checked

- **Walked in a phone build with Italian in it, 360 and 320 px wide**: First note and the ways into the exercises, eight rooms with their demonstrations, help and levels, seven sung runs with their results, the Warm-up's path, the Sing room with its options, songs and takes, the microphone's settings and the latency check. Every picture looked at. What the second reader and that walk changed was walked again in a build that had it. No Italian word is cut or lies over another. What still stands in English there belongs to the other three parts.
- Merc's lines, the chips and the captions laid out with the app's own font at the widths their boxes have on phones 320, 360 and 390 px wide.
- Every text read by an Italian spell checker: no misspelling.
- The catalog tests (no missing key, no banned word, no length over its limit, curly apostrophes).
- The 729 test files that reach the changed files: 9,260 tests passed, and one is skipped, as on main. Both type checks, lint and format, and the app's whole suite, 4,285 of 4,288 tests in 380 files. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- A store build holds none of 692 Italian texts searched in it, and the build with Italian in it holds all 692.
- `scripts/i18n-english-diff.mjs`: "the static English held" (591 strings on both sides).

## Left for later

The other three parts: the Ear Lab, Karaoke with the Piano and Guitar rooms, and Progress with the Leagues. The last of them puts Italian into the test builds.

Small finds of this walk that are true in every language wait for one change of their own: after the last round of an exercise Merc could still promise a next one, one picture's caption named the wrong thing, and two lines in Settings and More said less than they should.
