## Why

Croatian is the last of the five languages planned for the app, after Spanish, German, French and Italian. It comes in five parts, like the others. This is the first of them: singing itself.

Nobody sees it yet. No build offers Croatian, and a build carries no words of a language it does not offer.

## What changes

- **47 catalogs, 1,085 texts**: Merc's nine exercises with his lines, their demonstrations, help and levels, First note's songs, the Sing room with its options and its takes, the rooms' pictures, the microphone's notices and the latency check, and the chips that count the free runs. Each stands beside the English file it translates.
- **The words follow the Croatian glossary** (`docs/i18n/glossary-hr.md`), with the first choice of each question in its section 11 where that is still open: `Upjevavanje`, `Vibracija usana`, `Domaći ton`, `Osnovno` / `Srednje` / `Pro`, `krug`. Another answer changes single lines.
- **A second reader read every text against its English.** Seventeen of the eighteen findings are in, 25 texts. The one that mattered most: after a missed note three rooms said `To je bio D4`, which a singer hears as the note just sung, not the one that was asked for. They say `Traženi ton: D4` now, and the glossary has the rule for the parts to come. The finding left out is a matter of taste: `Pjevuši. Ta linija si ti.` stays, the line that greets a singer in the Sing room.
- **No line speaks to a man or a woman.** Croatian verbs in the past tense and most adjectives would have to choose, so every sentence is built around the note, the phrase or the run.
- **Merc's bubble stays as small as in the other languages.** He speaks English while the Croatian stands there like a subtitle, and in no room does a Croatian line take more rows than the longest one of theirs.
- The glossary has 11 rows more, for words this part settled, and 11 are mended.

In the English files the Croatian loader is new, and three length limits grow: `notesAbove` and `notesAway` in Harmony from 35 to 37, `foundAt` in Home note from 35 to 36. Each has its measured width in the file's note.

## How it was checked

- **Walked in a phone build with Croatian in it, 360 and 320 px wide**: First note and the ways into the exercises, eight rooms with their demonstrations, help and levels, seven sung runs with their results, the Warm-up's path, the Sing room with its options, songs and takes, the microphone's settings and the latency check. Every picture looked at. No Croatian word is cut or lies over another. What still stands in English there belongs to the other parts.
- The lines the second reader changed after that walk were laid out with the app's own fonts at the widths their boxes have. They are walked again with the next part.
- Merc's lines laid out in the browser at 320, 360 and 390 px, beside those of the five other languages.
- Every text read by a Croatian spell checker: no misspelling.
- The catalog tests (no missing key, no banned word, no length over its limit, the spaces before units).
- The 731 test files that reach the changed files: 9,282 tests passed and 1 was skipped. Both type checks, lint and format, and the app's whole suite, 4,313 of 4,316. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- A store build holds none of 669 Croatian texts searched in it, and the build with Croatian in it holds all of them that the second reading left as they were.
- `scripts/i18n-english-diff.mjs`: "the static English held" (592 strings on both sides).

## Left for later

The other four parts: everything around the rooms (written, being read), the Ear Lab, Karaoke with the Piano and Guitar rooms, and Progress with the Leagues. A change of its own then puts Croatian into the builds.
