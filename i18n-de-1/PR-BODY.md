## Why

German comes after Spanish, in five parts. This is the first: everything around the rooms, from the welcome on the street and the first
start to Settings and the account.

Nobody sees it yet. No build offers German, and a build carries no words of a language it does not offer.

## What changes

- **56 catalogs, 1,209 texts**: the welcome and the first start, the tab bar and More, Settings and all its screens, signing in and the
  account, deleting it, the servers' answers, the notices, the crash and update screens, song sync, the TV sheet and the TV's stage, and
  blocking and reporting a singer. Each stands beside the English file it translates.
- **The words follow the German glossary** (`docs/i18n/glossary-de.md`), the eight choices of its section 11 included: the Progress tab is
  `Fortschritt`, a take is a `Durchgang`, and a Karaoke take with sound is an `Aufnahme`.
- **They were read a second time** against their English before this went up, and the corrections to 27 of them are in.
- **A line never breaks inside `E-Mail`.** The hyphen has a word joiner behind it. The hyphen that does not break by itself is missing in the
  app's font, so another font would draw it.

In the English files only the German loader is new, and two length limits with their notes: `Fortschritt` has eleven letters, and the crash
screen's `Nicht kopiert` thirteen. Both were measured in their place.

## How it was checked

- The catalog tests hold every translation to its English: the same messages and placeholders, both plural forms, no text over its limit,
  none left in English, no word the glossary bans.
- `scripts/i18n-english-diff.mjs`: the static English held, 871 strings the same on both sides.
- The welcome and the first start were walked in a German build at 390 x 844, 360 x 640 and 320 x 568, and the tab bar was measured from
  430 to 320 px. No word is cut. On the two smaller screens the account sheet scrolls, and one line of it starts under its fade.

| Gate | Result |
| --- | --- |
| The catalog tests of the app and of the shared code | pass |
| Both type checks, and the app's `pnpm check` | pass |

## Left for later

The other screens of this part are walked in German once all five parts are in, since most of them show words of the others.
