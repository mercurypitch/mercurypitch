## Why

The ninth part of the Spanish: the Ear Lab's Resolution and Shape stations (Hairline, Beat Hunt, Leap, Contour, Echo and
Span), the Guitar's 3D view with its tuner, riff tracker, drum machine and devices, and the Karaoke room with its options,
its song list, finding a song by singing, and the guide. The first eight parts are merged.

Nobody sees it yet. The Language row stays hidden in the store build, and the store build and the website carry no
Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **19 catalogs, 335 messages**, each beside the English file it translates.
- **28 rows in the glossary**, and one reworded. An interval stands in a sentence with its article (`Era una 5.ª justa`) and
  drops `justa` in words (`la quinta`), as musicians say it. A string in the tuner is `Afinada`, `Casi`, `Alta` or `Baja`,
  because `aguda` and `grave` already tell the two E strings apart. The marks of tablature (`full`, `pre`, `rel`, `hold`)
  stay as they are, as Spanish tablature prints them.
- **Merc's line about a slip sets the pad's word apart**: `«Igual» te ha sonado a una subida dos veces.` Without the marks a
  line that opens with `Igual` reads as "maybe". The report's line does the same.
- **`afinación` passes the list of banned words in the tuner alone**, where it is a guitar's tuning. A singer's pitch is
  still never called so.

One fix of the layout comes with it, because only Spanish showed it: on a phone 320 px wide, after a miss in Hairline or
Beat Hunt, the drill's room grew wider than the screen and cut the pads, Merc's bubble and Next at the right. The room is
as wide as the screen now, whatever stands in it, and the small trace beside the pill gives way first. No English line was
ever long enough to do it.

Nothing else in the English files changes but the lines that load the Spanish.

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- Every screen was walked in the app at 390 px and at 320 px, the narrowest phone, in Spanish beside the English, and every
  picture was looked at: 62 states of the six drills at each width, 32 of the Karaoke room (35 at 320 px), and 219 of the
  Guitar (97 at 320 px, upright only; at 390 px also on its side and on a tablet).
- At 320 px three texts are cut or broken, and are left so: `Teclas` in the devices' panel, `Seguir con la siguiente` in the
  closed list beside the gear (the open list says it whole), and `Parar y buscar`, `Plato C` and `Plato A`, which take two
  lines.

| Gate | Result |
| --- | --- |
| The module map, `gen-agent-index.mjs --check` | up to date |
| `pnpm typecheck` | pass |
| ESLint on every changed file, no warning allowed | pass |
| The tests of the messages, the Ear Lab, the Guitar and the Karaoke rooms | 325 files, 3,521 tests pass |
| The app's catalog tests and its bundle scripts' tests | 3 files, 61 tests pass |
| Native build with all contents, and its asserts | pass |
| The same without Cloud | pass |

The whole lint, the metrics, both test suites and the other native builds run on this pull request.

## Left for later

- "Import a song", the sheet that asks before a song is used, and the import's queue stand between these screens in
  English still. They are Cloud's second part.
- The pictures of the Karaoke room keep their English names and lines, and the group that holds the example songs is saved
  as "Examples". Both come with the shared names.
- Numbers that code writes still use the English form: "5.6 batimientos por segundo", "2.6s", "92%".
