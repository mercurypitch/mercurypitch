## Why

The fourth part of the German: Karaoke with its studio and Mercury Pitch Cloud, the Piano and the Guitar.

Nobody sees it yet. No build offers German, and a build carries no words of a language it does not offer.

## What changes

- **36 catalogs, 1,201 texts**: the Karaoke stage, its room, its guide and its score, the studio with its playlists and the lyrics, song
  import and what Mercury Pitch Cloud says about it, the Piano with its sheet music, the Guitar with its modes, its tuner and its 3D view,
  and the song bar these rooms share. Each stands beside the English file it translates.
- **The words follow the German glossary** (`docs/i18n/glossary-de.md`).
- **They were read a second time** against their English before this went up, and the corrections to 36 of them are in. Every line about
  money, the server or deleting a song was read once more on its own.
- **A build without Mercury Pitch Cloud is held to its German too.** The check that keeps Cloud's words out of such a build knows
  seventeen more German phrases. Over the German of all five parts they find 114 of Cloud's 271 texts and none of the other 5,472.

In the English files only the German loader is new, and two length limits with their notes, each measured in its place: how many of a
riff's notes were found, and the line about an answer from LRCLIB.

## How it was checked

- The catalog tests hold every translation to its English: the same messages and placeholders, both plural forms, no text over its limit,
  none left in English, no word the glossary bans.
- `scripts/i18n-english-diff.mjs`: the static English held, 893 strings the same on both sides.

| Gate | Result |
| --- | --- |
| The catalog tests of the app and of the shared code | pass |
| "Validate changed files", both type checks, and the app's `pnpm check` | pass |

## Left for later

The rooms are walked in German once all five parts are in, since most of them show words of the others.
