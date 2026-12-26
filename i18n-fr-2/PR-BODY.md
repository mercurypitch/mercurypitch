## Why

French comes after Spanish and German, in five parts. The first, everything around the rooms, is merged (#1787). This is the second: singing itself.

Nobody sees it yet. No build offers French, and a build carries no words of a language it does not offer.

## What changes

- **47 catalogs, 1,081 texts**: Merc's nine exercises with his lines, their demonstrations, help and levels, First note's songs, the Sing room with its options and its takes, the rooms' pictures, the microphone's notices and the latency check, and the chips that count the free runs. Each stands beside the English file it translates.
- **The words follow the French glossary** (`docs/i18n/glossary-fr.md`), with the first choice of each question in its section 11 where that is still open: `Note maison`, `Trille de lèvres`, `Initiation` / `Normal` / `Pro`, `prise`, the French titles of Leap's songs. Another answer changes single lines.
- **A second reader read them against their English**, and all 23 findings are in. For example, First note now sends the singer to the first note of the voice, not of the song, and the chip for used-up free runs says that they were free.
- **Merc's bubble stays as small as in Spanish and German.** He speaks English while the French stands there like a subtitle, and in no room does a French line take more rows than the longest one of those two.
- **Rows break where one would pause.** Where a box evens out its rows by itself, no space is held only to keep a last word company: held pairs ran past the narrow bubbles of the demonstrations. No row of Merc's ends on the hyphen of an order any more (`Chante-` / `la`).
- **The check for banned words reads a word through soft hyphens and word joiners**, which take no room. Before, a soft hyphen inside a banned word hid it, and a song's title with a joiner in it was refused. No text on main was hiding one.
- The glossary has 12 rows more, for words and rules this part settled, and nine are mended.

In the English files only the French loader is new, and two length limits with their notes, each measured in its place: `tierce mineure` on Leap's lamp, and `Justes : 25 sur 25` after a stopped run of Echo. One test, `voice-rest-name.test.tsx`, now reads a button's name up to the space before its colon.

## How it was checked

- **Walked in a phone build with French in it, 360 and 320 px wide**: First note and the ways into the exercises, eight rooms with their demonstrations, help and levels, seven sung runs with their results, the Sing room with its options, songs and takes, the microphone's settings and the latency check. Every picture looked at: no French word is cut or lies over another. What still stands in English there belongs to the other three parts.
- What the second reader and that walk changed was walked again at 320 px, in a build that had it. Two texts came later: Long note's first tip, seen in its bubble at both widths, and Home note's chip, laid out with the app's own font at the chip's width.
- Merc's lines laid out in a browser in Spanish, German and French, at the widths his bubble has on phones 320, 360 and 390 px wide.
- Every text read by a French spell checker: no misspelling.
- The catalog tests (no missing key, no banned word, no length over its limit, spaces and apostrophes as French writes them).
- The 778 test files that reach the changed files: 10,014 tests passed and one failed. It holds the voice rest's button to the word on it and kept the space that French sets before a colon. It is mended here and passes.
- Both type checks, lint and format, and the app's whole suite, 4,271 of 4,274. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI. After the move onto the newest main, once more: the type check, the catalog tests and a store build.
- A store build holds none of the French: of 1,593 texts searched in it only `mezzo-soprano` is there, which is the English word too.
- `scripts/i18n-english-diff.mjs`: "the static English held" (601 strings on both sides).

## Left for later

The other three parts: the Ear Lab, Karaoke with the Piano and Guitar rooms, and Progress with the Leagues. The last of them puts French into the test builds.

Small finds of this walk that are not about French wait for one change of their own: a result's caption that needs two rows stands to the left under its centered number, the crash card's clock follows the phone's language, not the app's, and First note reads the Warm-up's short line to a screen reader.
