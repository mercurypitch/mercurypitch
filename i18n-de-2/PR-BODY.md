## Why

The second part of the German: the rooms where a singer sings. With the first part, which is merged, a singer can go from the welcome
through every singing room to their account in German.

Nobody sees it yet. No build offers German, and a build carries no words of a language it does not offer.

## What changes

- **47 catalogs, 983 texts**: the Sing room with its takes, its key and its scales, the microphone and its check, First note, the Warm-up,
  Merc's other exercises (long note, Echo, the lip trill, Ng slides, Home note, Leap, Harmony), the parts all these rooms share, and the
  voice rest. Each stands beside the English file it translates.
- **The words follow the German glossary** (`docs/i18n/glossary-de.md`). Merc speaks English, and his bubble shows the German like a
  subtitle: every line of his keeps the order and about the length of what he says.
- **They were read a second time** against their English before this went up, and the corrections to 38 of them are in.
- **A line never breaks inside a key's name.** The hyphen in `C-Dur` has a word joiner behind it.

In the English files only the German loader is new, and four length limits with their notes, each measured in its place: the button
`Einstellungen öffnen`, `Einstieg` in a level's line, and Harmony's counts.

## How it was checked

- The catalog tests hold every translation to its English: the same messages and placeholders, both plural forms, no text over its limit,
  none left in English, no word the glossary bans.
- `scripts/i18n-english-diff.mjs`: the static English held, 576 strings the same on both sides.

| Gate | Result |
| --- | --- |
| The catalog tests of the app and of the shared code | pass |
| Both type checks, and the app's `pnpm check` | pass |

## Left for later

The rooms are walked in German once all five parts are in, since most of them show words of the others.
