## Why

The third part of the German: the whole Ear Lab. It is the room with the most words of its own.

Nobody sees it yet. No build offers German, and a build carries no words of a language it does not offer.

## What changes

- **66 catalogs, 1,456 texts**: the bench and its six stations, every drill with its verdicts and its help, the plates that light up, the
  report, the Field Book, the calibrations, the day's three drills, the songs, and the names of intervals, chords and scales. Each stands
  beside the English file it translates.
- **The words follow the German glossary** (`docs/i18n/glossary-de.md`): the stations are `Feingehör`, `Funktion`, `Melodie`,
  `Klangfarbe`, `Rhythmus` and `Songs`. The Ear Lab keeps its name.
- **They were read a second time** against their English before this went up, and the corrections to 57 of them are in.

In the English files only the German loader is new, and three length limits with their notes, each measured in its place: a sung drill's
second rating, the button `Vergleichen`, and `versiegelt`.

## How it was checked

- The catalog tests hold every translation to its English: the same messages and placeholders, both plural forms, no text over its limit,
  none left in English, no word the glossary bans.
- `scripts/i18n-english-diff.mjs`: the static English held, 883 strings the same on both sides.
- A new test holds Leap's verdict in German, `Ja. Gr. Terz.`, to the capital that a sentence needs. The pad beside it says `gr. Terz`.

| Gate | Result |
| --- | --- |
| The catalog tests of the app and of the shared code | pass |
| Both type checks, and the app's `pnpm check` | pass |

## Left for later

The rooms are walked in German once all five parts are in, since most of them show words of the others.
