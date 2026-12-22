## Why

The fifth part of the Spanish: what the last four moves of words made translatable in the Ear Lab and in Progress. The
first four parts are merged.

Nobody sees it yet. The Language row stays hidden in the store build, and the store build and the website carry no
Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **23 catalogs, 711 texts**, each beside the English file it translates:
  - Merc's lines in the Ear Lab, the station sheets, the day's three runs and their close, and the Ear Path;
  - the drills of Function (Home, Gravity, The Pull), the Field Book, and Home, Echo and Bassline in the Wild;
  - the Progress page with its empty states and week, What counts and where, and Voice Constellation with its portraits
    and nicknames.
- **32 rows in the glossary**, with the reason where a word could have gone two ways: a tendency `tira hacia`, a note a
  song rests on is a `nota larga`, a slip `te ha sonado a`, and a famous singer's nickname is the one Spain uses.
- The generated map of the code (`docs/agent/INDEX.md`) no longer names a translated words file as a folder's way in.
  Three folders pointed at one, and two more would have.

Nothing in the English files changes but the line that loads the Spanish.

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- Every screen was walked in a native build with every content, in Spanish and in English, at 390 px and at 320 px: 192
  and 216 pictures in Spanish, looked at one by one, and every text on them measured for anything cut off or covered.
  At 390 px nothing is cut that the English does not cut too.
- At 320 px, the narrowest phone, five things run out of room: Merc's line on the bench ends under the Index, a
  station's row with two ratings passes the sheet's edge, a day's number parts from its unit, the label on a portrait is
  cut, and the kind of a moment takes two lines in its pill. Three of them happen in English too. They are fixed for
  every language in a small pull request beside this one.

| Gate | Result |
| --- | --- |
| `npx vitest run src/lib/i18n`, with the catalog tests | 0 |
| The app's catalog test | 0 |
| `pnpm run test:scripts` | 0 |
| ESLint and Prettier over the changed files | 0 |
| The native build with every content, and its assert | 0 |
| `gen-agent-index.mjs --check` | 0 |

The typecheck, the whole lint, the metrics, both test suites and the other native builds run on this pull request.

## Left for later

- These screens still mix the two languages. The bench's own labels, the drill room's plates and the report are the Ear
  Lab's next part, and the badges' names and the foot of the Progress page come after it.
- Decimals and percents that code writes still use the English form.
