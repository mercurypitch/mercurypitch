## What this is

`docs/i18n/glossary-es.md`: the words every Spanish string in the app will follow, settled before any
screen is translated. Spanish of Spain for every Spanish device, informal `tú` throughout. Each choice
carries a one-line reason, so it can be checked without speaking Spanish.

This pull request waits for the owner's review. Nothing in the app changes: it adds one document.

## What it settles

- **Names kept in English** and the Spanish word that carries their grammar in a sentence
  (`la sala Ear Lab`, `tu Mercury Index`, `la liga Skyvox`). Voice Mirror, the website's page, is
  among them; it was not on the first list of names.
- **Names translated**, each measured in Inter against its slot at 390 px, with the budget worked out
  from the CSS:

| English | Spanish |
| --- | --- |
| Rooms, Sing, Piano, Guitar, Progress, More | Salas, Canto, Piano, Guitarra, Progreso, Más |
| Leagues, Community, Account, Settings | Ligas, Comunidad, Cuenta, Ajustes |
| Long note, Echo, Warm-up, Lip roll, Ng slides | Nota larga, Eco, Calentamiento, Trino labial, Sirenas ng |
| Home note, First note, Leap, Harmony | Nota casa, Primera nota, Salto, Armonía |
| Resolution, Function, Shape, Color, Time, Wild | Resolución, Función, Forma, Color, Ritmo, Canciones |

  The tightest fit is `Progreso` on a 320 px screen, so no tab label may be longer.
- **About 150 key terms**: singing and music, results and leagues, account and settings, buttons.
- **Seventeen lines that need a shorter form** (section 4.6). Moving the English of the Sing rooms and
  of Settings into messages measured every tight slot; where the first choice was too wide, the row
  says what to write instead and how wide it is. "Next: First note" becomes `Ir a Primera nota`, since
  `Siguiente: Primera nota` is 34 px over its button.
- **Note names** stay letters with octave numbers (`el C4`, `C mayor`), scale degrees are numbers,
  and numbers, percent, dates and durations go through the formatters in `src/lib/i18n`.
- **Plurals**: Spanish has `one`, `many` and `other`, and every plural message writes all three.
- **Typography**: `¿ ?` and `¡ !`, `« »`, sentence case, no em or en dashes, the ellipsis character.
- **Voice**: short and direct, Merc never grades, and no gender for the singer (`¿Empezamos?`, never
  `¿Estás listo?`).
- **Banned words** a check can match, and the rejected alternatives with their reasons.
  `desbloquear` is allowed in one place, for a blocked singer, where social apps in Spain say it.
- **What the Spanish store listing changes** once Spanish ships.

## Open questions

Section 11 asks ten questions, each with a recommendation first:

1. Ng slides
2. Home note
3. Wild
4. The voice twin
5. The Karaoke key button's caption
6. The Ear Lab drill names
7. The Founder row on the Legend board
8. The songs Leap names
9. Do Re Mi in the Ear Lab: in Spanish these are the notes themselves, so the recommendation is to
   show the degree's number alone
10. What the app writes for support: English in every language, or the singer's own

## Checks

- `prettier --check` on the file: 0
- `pnpm pr:validate`: 0
- `node scripts/gen-agent-index.mjs --check`: 0
- `node scripts/plan-cites.mjs check docs/i18n/glossary-es.md`: 0
