## Why

The tenth part of the Spanish: importing a song into the Karaoke room (the button, the sheet that asks, the queue, the
refusals, a reviewer's access), and the Ear Lab's Color station (the mixing desk with Color, Weight and Critique, then
Stack, Cadence and Bassline). The first nine parts are merged.

Nobody sees it yet. The Language row stays hidden in the store build, and the store build and the website carry no
Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **12 catalogs, 148 messages**, each beside the English file it translates.
- **15 rows in the glossary**, with the reason where a word could have gone two ways. A mix's faults are nouns, as engineers
  name them: `Barro`, `Caja`, `Aspereza`, `Sibilancia`, `Bombeo`, `Estrechez`. The Ear Lab's desk is `la mesa`, since `el
  mezclador` is Karaoke's. A chord in a sentence takes its article when it is an ordinal: `Era una 7.ª de dominante.`
- **"Keep Mercury Pitch open" is `Deja Mercury Pitch en pantalla`**: the name has no gender that `abierta` could agree with.
- **The guard that keeps Cloud's words out of a build without Cloud knows seven new Spanish phrases**, such as `suscríbete`,
  `canciones que has importado` and `usa una canción`, with a case for each.

Nothing else in the English files changes but the lines that load the Spanish.

## The lines on money

13 messages say whether a song of the month was used, and what stays the singer's. They are the ones to read first in
every language; the ones that differ only by the device are written once here.

| English | Spanish |
| --- | --- |
| The songs you imported stay on this phone and still play. | Las canciones que has importado se quedan en este teléfono y puedes seguir cantándolas. |
| Choose {title} again from Files. Nothing was used. | Elige {title} otra vez en Archivos. No se ha usado ninguna canción. |
| Songs can be MP3, M4A, WAV or FLAC. {title} is not one of them. Nothing was used. | Las canciones pueden ser MP3, M4A, WAV o FLAC, y {title} no lo es. No se ha usado ninguna canción. |
| Songs up to 50 MB can be separated. {title} is {mb} MB. Nothing was used. | Se pueden separar canciones de hasta 50 MB, y {title} ocupa {mb} MB. No se ha usado ninguna canción. |
| Songs up to 12 minutes can be separated. {title} is {length}. Nothing was used. | Se pueden separar canciones de hasta 12 minutos, y {title} dura {length}. No se ha usado ninguna canción. |
| Free up about {mb} MB and try again. Nothing was used. | Libera unos {mb} MB y vuelve a intentarlo. No se ha usado ninguna canción. |
| Free up some space and try again. Nothing was used. | Libera algo de espacio y vuelve a intentarlo. No se ha usado ninguna canción. |
| It is in your songs as soon as it is ready. Nothing was used. | Aparece entre tus canciones en cuanto se puede cantar. No se ha usado ninguna canción. |
| Nothing was used. | No se ha usado ninguna canción. |
| Up to 15 songs can wait at once. Import this one when some are ready. Nothing was used. | Como máximo esperan 15 canciones a la vez. Importa esta cuando termine alguna. No se ha usado ninguna canción. |
| This song could not be separated. It was given back. | No se ha podido separar esta canción. No se te descuenta. |
| This song could not be sent. Nothing was used. | No se ha podido enviar esta canción. No se ha usado ninguna canción. |
| Separating it again uses a song. | Separarla otra vez usa una canción. |

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- Every screen was walked in the app in Spanish and every picture was looked at: 89 states of the import (at 390 and 320 px,
  on an iPad, an Android phone and a tablet), and 69 of the Color station at 390 px and the same 69 at 320 px, the narrowest
  phone, with the English beside them.
- Three things do not fit there, in English today as well: the line Critique writes over its desk runs off a phone's screen
  for four of the six faults (three in English), at 320 px three of its names break in two on their pads (two in English), and
  the sheet that asks before a song is separated ends under the fold of a small phone. The next pull request mends all three.

| Gate | Result |
| --- | --- |
| The module map, `gen-agent-index.mjs --check` | up to date |
| `pnpm typecheck` | pass |
| ESLint on every changed file of the root, no warning allowed | pass |
| The app's `pnpm check` | pass |
| The tests of the messages, the Ear Lab and the Karaoke room | 231 files, 2,579 tests pass |
| The app's catalog tests and its bundle scripts' tests | 3 files, 61 tests pass |
| Native build with all contents, and its asserts | pass |
| The same without Cloud | pass |

The whole lint, the metrics, both test suites and the other native builds run on this pull request.

## Left for later

- The notice that Mercury Pitch's servers cannot be reached, and the names of the Karaoke room's pictures, stand on these
  screens in English still. They come with the shared words.
- A song's saved error on the studio's card is the English sentence the queue wrote when it failed.
- Numbers that code writes still use the English form: "+6.0 dB", "24%", "14:05".
