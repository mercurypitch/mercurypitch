## Why

The app's words are in messages, and the numbers between them were still written the way English writes them, by the code: "9.4 s", "88%", "10000 / 10000". Spanish writes "9,4 s", "88 %" and "10.000 / 10.000". This is the first of two parts. It sets the rule, adds a guard that finds a number written by hand, and moves the numbers of the Ear Lab, Merc's exercises, Progress with its share card, Leagues and Legend. The English does not change by a character.

## What changes

**The rule**, in `src/lib/i18n/format.ts`. Five helpers take the digits the code wrote and change the marks alone: the decimal mark, the grouping, the percent sign with its space.

| Helper | English, as before | Spanish |
| --- | --- | --- |
| `formatFixed(9.4, 1)` | 9.4 | 9,4 |
| `formatPlain(12000)` | 12000 | 12.000 |
| `formatHundredths(88)` | 88% | 88 % |
| `percentSign()`, for a sign drawn apart from its figure | % | % with its space |
| `localizeFigures('12.0 ¢')`, for a text that was stored | 12.0 ¢ | 12,0 ¢ |

The rounding stays the code's own `toFixed` or `Math.round`. `Intl` rounds some halves the other way (0.35 is "0.3" by `toFixed` and "0.4" by `Intl`), so it never gets a number that is still to be rounded.

**The guard.** In the pseudo-language a number now has marks nobody types: "9٫4", "88٪", "10٬000". A plain one on such a page was written by code, and all the walks in the repository report it. The screens of the next part are listed by file, each with its reason, in `src/tests/helpers/numbers-by-hand.ts`. That list only gets shorter.

**The places.**

- The Ear Lab: each drill's reading, the plates, the staircase's axis, the report, the field book, the volume.
- The exercises: seconds, percentages, the Sing room's speeds and the length of a take ("42 sec" is "42 s" in Spanish).
- Progress: percentages, differences, counts, the cabinet's counters, the share card. A line of the card no longer breaks between a figure and its sign.
- Leagues and Legend: points, scores, how many sang.

What was stored stays as it was. One place keeps a finished text with a number, a day's moves in the Ear Lab ("12.0 ¢"), and it is changed as it is drawn.

These stay plain in every language: clock times, versions, note names, a bar with its beat, ratings and the Mercury Index, prices from the store, and whatever is stored, compared or copied for support.

The rule is in `CONVENTIONS.md`, section 9, and the list for moving a screen has a new question: does it draw a number?

## How the English is held

- **The same by construction.** In English the helpers return what `toFixed` and `String` wrote. A grid compares them with the old expressions over 200,000 values, the halves and `-0` among them.
- **The pins** of the English sentences are untouched. The tests that changed are walks in the pseudo-language and their fixtures, listed below.
- **The pictures.** Main's build beside this one, in English at 390 px, state by state: 886 pictures of the Ear Lab, the exercises, Progress with its share card, Leagues and Legend. 876 are the same to the pixel. The other ten differ by what the walk's microphone sang (a held note of 16.3 or 16.5 s), by a meter the drill draws at random, or by a few pixels of an edge. The rooms that are sung in real time were compared by the form of each number they show: the same on both sides.
- **It can fail.** 42 of the changed places were put back to the old way, one at a time, and each turned at least one test red.

No English text of this part depended on the device's region, so none changes on a phone set to another one.

## Proof

| Gate | Result |
| --- | --- |
| Typecheck, root and app | clean |
| All 155 test files that walk a screen in the pseudo-language, root and app | 2,214 tests pass |
| The Ear Lab, the exercises, Progress, Leagues, Legend, root and app | 5,638 tests in 498 files pass |
| `src/lib/i18n`, the walks' helpers, the app's catalogs | pass |
| On top of #1632: the tests that one changed or brought, again | 479 tests pass in the root, and the app's |
| `i18n-english-diff` | the English strings are the same on both sides |
| ESLint and prettier on the changed files | clean |
| Layering and import cycles | nothing new |
| Builds and their asserts | the store's contents and all contents pass; the website's seven asserts pass |

**Spanish.** Each area has a test that draws its real screens in Spanish and finds no English mark on them. The same walks ran in Spanish at 390 and at 320 px, 2,132 pictures: of 16,748 texts with a digit the only one with an English mark is a license's version ("CC BY 4.0"), and none is cut.

**Sizes.** The store build grows by 1,445 bytes (706 gzipped), the main page of the website by 607, its Karaoke and Guitar pages by 566, all far under their ceilings. Drum Night, Piano Night, the mirror and every lesson stay the same to the byte.

## Tests changed

Walks and fixtures of the pseudo-language, which expected plain digits and expect its marks now:

- `format.test.ts`, `pseudo.test.ts`, `plain-letters.test.ts`
- `testing.test.ts` and `pseudo-sweep.test.ts`: the new check itself
- the exercises': `challenge-result-pseudo`, `lip-roll-pseudo`, `ng-slides-pseudo`, `warm-up-pseudo`, `long-note-pseudo`, `premium-exercises-pseudo`
- the Ear Lab's: `beat-rate`, `drill-shells-pseudo`, `lit-staircase-pseudo`, `merc-lines-pseudo`, `instruments-pseudo`, `stations-pseudo`, `phrase-drills-pseudo.room`, `function-wild-languages.room`, `plates.fixture.ts`, `time-drills.fixture.tsx`, and one scene more in `report-pseudo`: a trace whose axis ends at a tenth
- Progress's: `progress-moment-pseudo`, `progress-share-pseudo`

Both setup files read the list of walks that are not held to the guard yet.

## Noticed, and left as it is

A difference between two scores with decimals is written unrounded in a moment's line and on the share card ("4.400000000000006 points over your previous best"), as before. The rooms, Legend and the voiceprint save whole numbers, so nobody sees it today. A fix changes the English and is not in here.

## Left for later

- The Piano, the Guitar, Karaoke, Settings, the sync of two devices: part 2, by the list.
- The word "cents" after a number (`formatCents`, `formatCentsValue`) is written by code. English and Spanish write it the same. German and others will need it as a message.
- The website's own pages, with the website's phase.
