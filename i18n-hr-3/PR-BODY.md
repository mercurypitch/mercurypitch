## Why

Croatian comes in five parts, like the languages before it. Singing itself (#1864) and everything around the rooms (#1865) are on main. This is the third: the Ear Lab.

Nobody sees it yet. No build offers Croatian, and a build carries no words of a language it does not offer.

## What changes

- **66 catalogs, 1,557 texts**: the bench and the day's three drills, the six stations and their drills, the calibration and its seal, the notebook and the drills made from songs, the Ear Path, the Ear Report, and Merc's lines through all of it. Each stands beside the English file it translates.
- **The words follow the Croatian glossary** (`docs/i18n/glossary-hr.md`), with the first choice of each question in its section 11 where that is still open. Another answer changes single lines.
- **A second reader read every text against its English** and found 25 to mend. The four that mattered most: the Ear Path's seals read as if the seal became something (`postaje` is "of the station", and also "becomes"); a phrase of five notes stood as `5 u nizu`, five in a row, as a streak is counted; a screen reader said the flattened sixth as "six flats", which is a key signature; and the app was spoken of as a man in one line. All 25 are in, one of them in other words than the reader's.
- **The names of drills and stations were read once inside every sentence that holds one.** `Gore ili dolje` (Contour) and `Nađi grešku` (Critique) are questions or orders of their own, so before a question mark a name now keeps its quotation marks.
- A sentence about a mix-up opens with its count, `Dvaput ti „kvarta” zvuči kao kvinta.`, since a drill's own labels may begin with a small letter.
- Five lines that are on main lose a comma before `pa` where it only means "then": two of the microphone's notices, two of Merc's in Long note, one in Harmony.
- The glossary has 7 rows more and 16 mended ones.

In the English files the Croatian loader is new, and four length limits grow, each with its measured width in the file's note: "Gravity" on the station card from 9 to 11 (`Gravitacija`, 82.5 of 87.4 px), the band's name from 13 to 14, and the two lines under a reading that say which way is better from 22 to 25 and 23.

## How it was checked

- **The Ear Lab walked in a build with this part**, on a phone 360 px wide and on one of 320 px: the bench in seven states, every station's sheet, the drills with right and missed answers and their results, the calibration, the notebook, the Ear Report, the question before a run is left and the sheet after the sound was cut off. Every picture was looked at. One word did not fit: at 320 px the pad `Usporava` (Slower) broke before its last letter, 83.1 px in 80.7. The three pads of the tempo drill now read `Drži se`, `Brže`, `Sporije`, the words its drawing already used. The lines the second reading changed came after that walk; they are walked again with the last part.
- Every text read by a Croatian spell checker: no misspelling. The 42 words it does not know, of 1,357, are musicians' own, such as `septakord`, `polutonova` and `mikseta`.
- The catalog tests (no missing key, no banned word, no length over its limit, the spaces before units).
- Both type checks, lint and format, and the 345 test files that reach the changed files (4,465 tests). The app's whole suite: 4,314 of 4,317; the other three are `store-upload-workflow.test.ts`, which needs a `HOME` the machine here does not set.
- A store build of this branch, unpacked: of 921 Croatian texts it holds three, and all three are the name `Mercury Index`.
- `node scripts/i18n-english-diff.mjs origin/main`: the static English held, 889 strings on both sides.

## Left for later

The other two parts: Karaoke with the Piano and Guitar rooms, written and being read a second time, and Progress with the Leagues, being written. A change of its own then puts Croatian into the builds.
