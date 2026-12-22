## Why

The second part of the Spanish: the other singing exercises and the Warm-up. With the welcome and First note, which
are merged, everything Merc sings with you is now in Spanish.

Nobody sees it yet. The Language row stays hidden in the store build, and the store build and the website carry no
Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **25 catalogs, 577 texts**: Long note, Echo, Lip roll, Ng slides, Home note, Leap, Harmony and the Warm-up. Each has
  its room, its demo and Merc's lines, beside the English file they translate.
- **The titles of Leap's songs are messages now**, in a commit of their own. Spanish singers know two of the three by
  another name, "Estrellita, ¿dónde estás?" and "Coro nupcial"; "My Bonnie Lies over the Ocean" keeps its own. The
  English titles are pinned by a test that came first.
- **35 lines corrected after a second reading** of the welcome, First note and these rooms, each text against its
  English. A few said something else on a second look ("para" and "salta" are two words each), two used a word the
  glossary avoids, and the rest is how Spanish says it.
- **Two lines shortened where a narrow place squeezed them**: Long note's last tooltip, between the lantern and the
  skip button, and Harmony's pill at 320 px.
- The glossary gains the rows these rest on.

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- All eight rooms walked on a phone in both languages, at 390 and 320 px wide: the demo, the room at rest, its level
  sheet, its help and a run. Every text was compared with the English for being cut, covered or pushed off the screen.
  The only text still cut is Harmony's name on a 320 px phone, where its bar holds two pills: "Ar..." in Spanish,
  "Harmo..." in English. Every other name fits since the last fix to the bar.
- Seven rooms sung through to their result in both languages, with a recorded voice. The Warm-up has no microphone of
  its own.

| Gate | Result |
| --- | --- |
| Typecheck, `pnpm run pr:validate` | 0 |
| Tests of these rooms, the shared room parts, the stores and the language layer | 0, 2,688 tests |
| App tests, `pnpm run test:scripts` | 0 |
| Native build with all contents, and its assert | 0 |

## Left for later

- Seconds and some percentages that code writes into a sentence still use the English form ("24.3 s", "21%"). Numbers
  move for every language in one change.
- A notice the app writes itself, "Can't reach Mercury Pitch's servers", and the cards' "3 free runs" are still
  English: they belong to later parts.
