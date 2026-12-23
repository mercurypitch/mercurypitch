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
@@PIXELS@@
- **It can fail.** @@MUTATIONS@@

No English text of this part depended on the device's region, so none changes on a phone set to another one.

## Proof

@@PROOF@@

**Spanish.** Each area has a test that draws its real screens in Spanish and finds no English mark on them. @@SPANISH@@

**Sizes.** @@SIZES@@

## Tests changed

Walks and fixtures of the pseudo-language, which expected plain digits and expect its marks now:

- `format.test.ts`, `pseudo.test.ts`, `plain-letters.test.ts`
- the exercises': `challenge-result-pseudo`, `lip-roll-pseudo`, `ng-slides-pseudo`, `warm-up-pseudo`, `long-note-pseudo`, `premium-exercises-pseudo`
- the Ear Lab's: `beat-rate`, `drill-shells-pseudo`, `lit-staircase-pseudo`, `merc-lines-pseudo`, `instruments-pseudo`, `stations-pseudo`, `phrase-drills-pseudo.room`, `function-wild-languages.room`, `plates.fixture.ts`, `time-drills.fixture.tsx`
- Progress's: `progress-moment-pseudo`, `progress-share-pseudo`

Both setup files read the list of walks that are not held to the guard yet.

## Left for later

- The Piano, the Guitar, Karaoke, Settings, the sync of two devices: part 2, by the list.
- The word "cents" after a number (`formatCents`, `formatCentsValue`) is written by code. English and Spanish write it the same. German and others will need it as a message.
- The website's own pages, with the website's phase.
