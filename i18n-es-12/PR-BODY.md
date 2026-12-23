## Why

The twelfth part of the Spanish, and the last of the app's rooms: the notices the engines and stores raise over whatever is
open, the crash screen and the log it opens, and the small names many screens read. Their words moved to messages before;
this is their translation.

With it every screen the app offers has its Spanish. Nobody sees it yet: the Language row stays hidden in the store build,
and the store build and the website carry no Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **Ten catalogs, 94 messages**, each beside the English file it translates.
- **12 rows in the glossary** for words these lines use for the first time: `descansar la voz` for the voice rest,
  `registro` for the log, `Vaciar` for clearing a list, the appearances' names, and how a scale is called.
- **Names the app saves stay as they are saved.** A library's scales, the group "Examples" and a song without a name are
  found and synced by their English text. Only what a screen draws is Spanish: `Escala de C mayor`, `Ejemplos`, `Sin título`.
- **A note keeps its letter** in a scale's name too (`Escala de A menor`), as everywhere in the app.

## The lines on deletion

These are the ones to read first in every language.

| English | Spanish |
| --- | --- |
| Reset App Data | Borrar los datos |
| This clears your settings, melodies and practice history on this device. Karaoke songs and your sign-in stay. | Se borran tus ajustes, melodías e historial de práctica en este dispositivo. Tus canciones de karaoke y tu sesión se quedan. |

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- **Drawn in the built app**, 35 screens at 390 px wide and the same at 320: Appearance and Room noise in Settings, the
  pictures of the Sing room and of Karaoke, the crash screen with its log closed, open and empty, the voice rest while the
  voice is in use and while it rests, the lists of melodies in the Sing room, the Piano and the Guitar, the notices (a song
  loaded, the microphone refused in three rooms, four answers of the lyrics server), and the studio's groups, playlists and
  songs on other devices. The crash screen's question was looked at too, and at 360 px and held sideways the whole card.
  Every line is Spanish, and none is cut that the English does not cut as well (a room noise between two settings, in its row).
- What the pictures changed: "Avisar del error" and "Borrar los datos" are short enough to stand on one line from 360 px up,
  and two notices close the song's name properly ("LRCLIB marca como instrumental «Goodbye to Spring», de Josh Woodward: no
  tiene letra.").

| Gate | Result |
| --- | --- |
| The layer's tests and every test that reads one of the ten surfaces | 1,534 tests in 82 files pass |
| The app's catalogs, `bundle-languages` and `assert-bundle` tests | 61 pass |
| The app's build with all contents, with `assert-bundle` | passes |
| `pnpm pr:validate` (format, lint and whitespace of the changed files), the agent index | clean |

The typecheck, the lint, both test suites and the other builds run on this pull request.

## Left for later

- Numbers that code writes still use the English form: "12:34" stays, for it is a clock, but "30.0 MB" does not. They have
  a part of their own.
- What only the website draws comes with the website's own turn.
