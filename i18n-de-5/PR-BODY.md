## Why

The last part of the German: Progress, the Leagues, the Legend, the badges and the voice constellation. With it, all of the app has its
German.

Nobody sees it yet. The store build and the website offer no German, and a build carries no words of a language it does not offer.

## What changes

- **21 catalogs, 903 texts**: Progress with its weeks, its records and its share card, the Leagues, the Legend with its board and its
  results, the badges and achievements with their notices, and the voice constellation. Each stands beside the English file it translates.
- **The words follow the German glossary** (`docs/i18n/glossary-de.md`). A text about the Legend names no day, week or month, as in English.
- **They were read a second time** against their English before this went up, and the corrections to 42 of them are in.
OFFER
In the English files only the German loader is new, and one length limit with its note, measured in its place: `Deine Stimme`, the heading
over a voiceprint.

## How it was checked

- The catalog tests hold every translation to its English: the same messages and placeholders, both plural forms, no text over its limit,
  none left in English, no word the glossary bans.
- `scripts/i18n-english-diff.mjs`: the static English held, 636 strings the same on both sides.

| Gate | Result |
| --- | --- |
| The catalog tests of the app and of the shared code | pass |
| Both type checks, and the app's `pnpm check` | pass |

## Left for later

The rooms are walked in German next, on small and normal phones.
