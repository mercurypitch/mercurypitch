# Spanish glossary (es-ES)

Every Spanish string in Mercury Pitch follows this page: which names stay English, which are
translated and to what, the key terms, the numbers, the punctuation and the voice. Each choice
carries its reason, so someone who does not speak Spanish can check it.

## 1. Scope

- **Language.** Spanish of Spain (`es-ES`), the app's `es`, served to every device set to any
  Spanish (`es-*`): Spain, Mexico, Argentina and the rest read one text. Where Spain and Latin
  America differ, the glossary takes a word that works in both when one exists at no cost
  (`teléfono`, `sin conexión`, `televisor`), and Spain's word when none does (`Ajustes`, and the
  present perfect: `has cantado`).
- **Address.** Informal `tú` everywhere: Merc, buttons, errors, the store listing. Never `usted`,
  and never `vosotros` or `ustedes`: the app speaks to one singer.
- **How it is used.** Every Spanish string follows this glossary: each `es` catalog held to a
  surface's English messages (`src/lib/i18n`), and the store listing. A string that needs a word
  the glossary does not have adds the word here first, in the same pull request. A change to this
  file is reviewed like code: it names the strings it changes, and they change with it.
- **What stays English.** The names in section 2; Merc's recorded voice; the legal pages (Privacy
  Notice, Terms of Use, license texts), each reached from a translated row that says the page is in
  English; emails; song titles, artists and singers' display names, which are data; the Developer
  screen, which only test builds show.
- **Merc's bubble is a subtitle.** His recorded voice stays English and his bubble shows the line in
  Spanish. The Spanish line keeps the English order and about its length, so it reads while he
  speaks, and every note name and number in it is the one he says (`C4` stays `C4`). His sung notes
  and "ooh" demonstrations are music and carry no words.

## 2. Names kept in English

- A name is never translated and never takes a Spanish ending, a plural or an accent.
- A Spanish head noun or article carries the grammar, so the name itself never changes:
  `la sala Ear Lab`, `tu Mercury Index`.
- Names keep their English spelling and capitals: `Mercury Pitch` (two words),
  `Mercury Pitch Cloud`, `Mercury Sing`.

| Name                                                                                                                                                                                                                   | What it is                                      | In a Spanish sentence                                                                                                                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mercury Pitch                                                                                                                                                                                                          | the app                                         | Bare, singular, no article: `Mercury Pitch es de código abierto.` Where a noun is needed: `la app`.                                                                                   |
| Merc                                                                                                                                                                                                                   | the guide, a character                          | A person's name: bare, with `él` and `su`. First mention in a text: `Merc, el guía`. `Canta una tercera por encima de él.`                                                            |
| Mercury Pitch Cloud, Cloud                                                                                                                                                                                             | the optional monthly subscription               | Bare: `con Cloud`, `sin Cloud`, `Cloud abre todas las salas de Merc.` The subscription as a thing: `la suscripción`.                                                                  |
| Mercury Sing                                                                                                                                                                                                           | finds a song from a bit you sing or hum         | Bare, singular verb: `Mercury Sing encuentra una canción en la lista de la sala.`                                                                                                     |
| Mercury Index                                                                                                                                                                                                          | the ear's one number, 0 to 1000                 | Masculine, as `el índice`: `tu Mercury Index`, `el Mercury Index`.                                                                                                                    |
| Ear Lab                                                                                                                                                                                                                | the room of ear drills                          | `la sala Ear Lab` in a sentence; bare on the tab bar and on its door.                                                                                                                 |
| Karaoke                                                                                                                                                                                                                | the room where you sing songs with their lyrics | `la sala Karaoke`. The activity is the ordinary Spanish noun, in lowercase: `cantar karaoke`.                                                                                         |
| Legend                                                                                                                                                                                                                 | one short melody everyone sings, on one board   | Bare, never with an article. Feminine where Spanish needs agreement, since it reads as `una melodía`: `Legend está abierta.` `Cántala para la clasificación.` Never called `semanal`. |
| Mercling, Sparkwing, Skyvox, Highnova, Starcrest, Mercapex                                                                                                                                                             | the rungs of the league ladder, lowest first    | After `liga` or `peldaño` (`la liga Skyvox`, `el peldaño Skyvox`), or bare after a verb (`Subes a Starcrest.`). Never a plural, never an article on the bare name.                    |
| Venue names: `Retro Analog Studio`, `Broadway Theater`, `Nocturne Studio`, `Alpine Lodge`, `Pocket Console`, `Workshop`, `Indie Loft`, and the Sing room's cover names (`Mercury Theatre`, `Vocal Booth` and the rest) | the place a room puts you                       | As written, bare: `Canto · Retro Analog Studio`. The Sing room is named for the cover it draws, so its cover names are venue names too.                                               |

Examples:

- `Abre la sala Ear Lab: el banco de trabajo te propone tres pruebas cortas al día.`
- `Termina una calibración y tu oído recibe un solo número de 0 a 1000: tu Mercury Index.`
- `Esta semana estás en la liga Skyvox. Con un buen puesto, subes a Highnova.`

## 3. Names translated

### 3.1 How each slot was measured

Widths are measured in Inter Variable, the face the native app bundles, drawn in headless Chromium
at each slot's CSS font and read with `getBoundingClientRect()`. Each budget is worked out from the
CSS on a screen 390 px wide. Characters are the budget divided by the average width of the Spanish
candidates in that font, so a word with wide letters (m, capitals) fits fewer. A phone draws text in
WebKit, which can differ by a fraction of a pixel: a name within a pixel or two of its budget is
checked on a phone before release.

| Slot                                                                   | Font                                        | Budget at 390 px                     | Worked out from the CSS                                                                                                                                                       | Fits about                    |
| ---------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Tab bar label (`shell.css`, `.mp-rail__label`)                         | Inter 500, 13 px, one line, ellipsis        | 71 px (56.5 px on a 320 px screen)   | 390 − 2 × 16 dock padding − 8 gap − 52 More circle = 298 px of pill; − 2 × 6 padding − 2 border = 284 px for four items                                                       | 10 characters (8 at 320 px)   |
| Room bar title, in Merc's rooms (`.mp-pushed__title`)                  | Inter 600, 17 px, one line, ellipsis        | 126 px beside the `Profesional` pill | 390 − 2 × 12 padding − 44 back − 3 × 8 gaps − 44 "?" = 254 px; the title's 12 px side padding, less its −6 px margin, leaves 236 px; the level pill takes 39 px plus its word | 14 characters                 |
| Warm-up path stop name (`PathColumn.tsx`)                              | Inter 500, 18 px, one line                  | 117.8 px at the tightest stop        | the path's own layout on a 390 × 844 screen: the room between each stop's dot and the screen edge (121.5, 120.8, 117.8, 126.3, 121.5 and 120.8 px for the six stops)          | 13 characters                 |
| Ear Lab station title (`bench.module.css`, `.stationTitle`)            | Inter 600, 15 px, wraps                     | 98 px                                | (390 − 2 × 16 − 10 gap) / 2 = 174 px a card; − 2 × 14 padding − 2 border − 36 icon − 10 gap                                                                                   | 11 characters before it wraps |
| More sheet row (`.mp-more-row__name`)                                  | Inter 500, 17 px, one line, ellipsis        | 240 px                               | 390 − 2 × 16 gutters = 358 px of card; − 16 and 12 padding − 30 chip − 12 gap − 8 dot − 12 gap − 16 chevron − 12 gap                                                          | 26 characters                 |
| Screen title (`.mp-pushed__title`, Settings and its screens)           | Inter 600, 17 px                            | 314 px                               | 390 − 2 × 12 padding − 44 back − 8 gap                                                                                                                                        | 35 characters                 |
| Key button caption (`KaraokeMobileStage.module.css`, `.keyBtnCaption`) | Inter 600, 12 px, capitals, 0.08 em spacing | under 44 px                          | the caption sits inside the 44 px circle of the button, over the key value                                                                                                    | 4 characters                  |

### 3.2 Tab bar and More sheet

The tab bar shows Rooms, the stage tab (Sing, Piano or Guitar, by the room you are in), Ear Lab and
Progress, then the More circle, which carries no word on screen.

| English                    | Spanish   | Characters | Width in its slot              | What it is                                                                   | Rejected, and why                                                                                                                                      |
| -------------------------- | --------- | ---------- | ------------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Rooms                      | Salas     | 5          | 33.5 of 71 px                  | the rooms you can enter                                                      | `Habitaciones` (a bedroom), `Cuartos` (a room in a house)                                                                                              |
| Sing (stage tab and door)  | Canto     | 5          | 36.9 of 71 px                  | the room where you sing freely or follow a melody and watch your pitch drawn | `Cantar` and `Canta` (a verb on a tab reads as a button, and `canta` is the instruction on every screen), `Voz` (`la voz original` is a song's vocals) |
| Piano                      | Piano     | 5          | 34.7 of 71 px                  | the Piano room                                                               |                                                                                                                                                        |
| Guitar                     | Guitarra  | 8          | 50.2 of 71 px                  | the Guitar room                                                              |                                                                                                                                                        |
| Progress                   | Progreso  | 8          | 56.3 of 71 px (of 56.5 at 320) | your practice by week, your range and your badges                            | `Avances` (also a film's trailers), `Progresos` (the plural, wider)                                                                                    |
| More                       | Más       | 3          | spoken only                    | the circle that opens the More sheet; the word is its spoken name            |                                                                                                                                                        |
| Rooms (More sheet heading) | Salas     | 5          | heading, 326 px                | heads Karaoke, Piano and Guitar                                              |                                                                                                                                                        |
| Together (heading)         | Juntos    | 6          | heading, 326 px                | heads Leagues, Legend and Community                                          | `En grupo` (the store listing's heading is already `Juntos`, the plural Spanish uses for a mixed group)                                                |
| You (heading)              | Tú        | 2          | heading, 326 px                | heads Account and Settings                                                   | the heading is set in capitals by CSS and keeps its accent: `TÚ`                                                                                       |
| Leagues                    | Ligas     | 5          | 43.3 of 240 px                 | the weekly ladder you climb by singing                                       | `Divisiones`                                                                                                                                           |
| Community                  | Comunidad | 9          | 93.3 of 240 px                 | other singers' shared results                                                |                                                                                                                                                        |
| Account                    | Cuenta    | 6          | 58.4 of 240 px                 | your sign-in and what it keeps                                               | `Perfil` (a profile is what others see)                                                                                                                |
| Settings                   | Ajustes   | 7          | 60.5 of 240 px                 | microphone, storage, appearance                                              | `Configuración` (the iPhone's word in Latin America; in Spain iOS and Android both say `Ajustes`), `Preferencias`                                      |

In a sentence the Sing room is `la sala de canto`, as the Piano room is `la sala de piano`. The
stage tab and the door say `Canto` beside `Piano` and `Guitarra`, as a music school lists its
classes, and the store listing already says `practicar canto`. The Developer row stays English: only
test builds show it.

`Progreso` fits a 320 px screen with 0.2 px to spare; at 360 px an item has 63.5 px and at 375 px
67.3 px. No tab label may be longer than `Progreso`.

### 3.3 Merc's nine exercises

The room bar budget is 126 px beside the widest level pill (`Profesional`) and 140 px beside the
other two. Five of the rooms are also stops on the Warm-up path; each stop's budget is in 3.1.

| English    | Spanish       | Characters | Room bar (126 px) | Warm-up path      | What it asks (the app's own line)                             | Rejected, and why                                                                                                                                                                                                     |
| ---------- | ------------- | ---------- | ----------------- | ----------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Long note  | Nota larga    | 10         | 84.4 px           | 88.5 of 117.8 px  | Hold one note and fill the lantern with light.                | `Nota sostenida` (`sostenido` is the sharp sign), `Nota mantenida` (130 px, over the bar)                                                                                                                             |
| Echo       | Eco           | 3          | 30.5 px           | 32.1 of 126.3 px  | Merc sings a phrase. Sing it back and light the stars.        | `Repetición` (rote repetition), `Imitación`                                                                                                                                                                           |
| Warm-up    | Calentamiento | 13         | 119.4 px          | not a stop        | Five stops, about four minutes, then a song.                  | `Vocalización` (in Spain also means speaking clearly), `Precalentamiento` (a sports word, 16 characters), `Calentar` (a verb as a name)                                                                               |
| Lip roll   | Trino labial  | 12         | 90.1 px           | 94.0 of 121.5 px  | Buzz your lips over three waves and light the bay.            | `Vibración de labios` (157.1 px on the bar and 164.4 px on the path: over both; it stays the instruction, `haz vibrar los labios`), `Trino de labios` (126.4 px on the path, over), `Pedorreta` (a raspberry, a joke) |
| Ng slides  | Sirenas ng    | 10         | 86.8 px           | 90.9 of 120.8 px  | Hum five slides up a fifth and back, and light the bridge.    | `Deslizamientos con ng` (185.9 px), `Glisandos en ng` (138 px on the path, over), `Sirenas en ng` (117.1 px: 3.7 px to spare at its stop, 0.7 px at the tightest). See question 1.                                    |
| Home note  | Nota casa     | 9          | 82.3 px           | not a stop        | The band plays an intro. Sing the note that feels like home.  | `Nota de casa` (reads as a note left at home), `Tónica` (the theory word, and in Spain a tonic water), `Nota tónica` (names the theory, not the feeling the room trains). See question 2.                             |
| First note | Primera nota  | 12         | 104.9 px          | 109.8 of 121.5 px | A song plays up to the singer. Come in on their first note.   | `Entrada` (the musician's word, but also a ticket, a starter and a doorway), `Nota inicial` (stiff)                                                                                                                   |
| Leap       | Salto         | 5          | 41.7 px           | not a stop        | Merc sings a note and names a leap. Sing his note, then leap. | `Intervalo` (names the theory, and the Ear Lab drill `Name the interval` uses it), `Brinco` (a child's hop)                                                                                                           |
| Harmony    | Armonía       | 7          | 69.6 px           | not a stop        | Merc sings a short line. Sing it a third above him.           | `Segunda voz` (what a choir calls the part, but `segunda` is also the interval, a second, in a room that asks for a third)                                                                                            |

`Nota casa` is two nouns side by side, as Spanish writes `nota pedal` or `palabra clave`; `casa` is
the store listing's word for the feeling (`la nota que suena a casa`) and Merc's word for the tonic
in that room's lines. `Trino labial` is what Spanish voice teachers call a lip trill, and `sirenas`
is their name for sliding the voice up and back on one sound.

### 3.4 The six Ear Lab stations

Each card's title has 98 px at Inter 600, 15 px before it wraps to a second line.

| English    | Spanish    | Characters | Width   | What it measures (the app's own line)                            | Rejected, and why                                                                                                       |
| ---------- | ---------- | ---------- | ------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Resolution | Resolución | 10         | 79.9 px | How small a difference your ear still hears.                     | `Precisión` (is accuracy on every other screen), `Agudeza` (sounds like `agudo`, a high note)                           |
| Function   | Función    | 7          | 57.7 px | Where a note sits in its key, and where it wants to go.          | `Tonalidad` (the key itself)                                                                                            |
| Shape      | Forma      | 5          | 45.7 px | The distance and the direction between notes.                    | `Contorno` (one of its drills), `Perfil` (an account's profile)                                                         |
| Color      | Color      | 5          | 39.2 px | What chords sound like, alone and in a row, and what a mix does. | `Timbre` (also a doorbell, and only part of what the station hears)                                                     |
| Time       | Ritmo      | 5          | 41.7 px | Where a beat lands, and how steadily.                            | `Tiempo` (also one counted beat, the tempo, the weather and the clock), `Pulso` (one of its drills), `Compás` (the bar) |
| Wild       | Canciones  | 9          | 76.9 px | The same hearing, on the songs you sing.                         | `Salvaje` (a wild animal), `Mundo real` (81.7 px, vaguer), `En canciones` (96.8 px, 1.2 px to spare). See question 3.   |

`Resolución` means the finest step an instrument can tell apart, as in English; in harmony it also
means a chord coming to rest, which the English word means too.

### 3.5 Other names

| English                        | Spanish               | Characters | Where it shows, and its width      | Why                                                                                                                          | Rejected                                                                   |
| ------------------------------ | --------------------- | ---------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Learning (level)               | Aprendiz              | 8          | level pill 57.0 px; card 51.8 px   | The three levels have one form for every singer: `el aprendiz`, `la aprendiz`.                                               | `Principiante` (75.0 px, and means a beginner, not a stage), `Aprendiendo` |
| Singer (level)                 | Cantante              | 8          | level pill 57.2 px; card 52.0 px   | One form for everyone.                                                                                                       |                                                                            |
| Professional (level)           | Profesional           | 11         | level pill 70.9 px; card 64.4 px   | One form for everyone.                                                                                                       | `Experto`, `Avanzado` (each has a feminine form)                           |
| Pitch (exercise picker group)  | Tono                  | 4          | heading, capitals: 39.0 px         | pitch is `tono`                                                                                                              |                                                                            |
| Warm-ups (picker group)        | Calentamientos        | 14         | heading, capitals: 124.8 px        |                                                                                                                              |                                                                            |
| Ear (picker group)             | Oído                  | 4          | heading, capitals: 34.3 px         | Capitals keep the accent: `OÍDO`.                                                                                            |                                                                            |
| Your song (last Warm-up stop)  | Tu canción            | 10         | path 94.3 of 120.8 px              |                                                                                                                              |                                                                            |
| Leagues (screen title)         | Ligas                 | 5          | title 43.8 of 314 px               |                                                                                                                              |                                                                            |
| Name                           | Nombre                | 6          | title 65.6 px                      |                                                                                                                              |                                                                            |
| Devices                        | Dispositivos          | 12         | title 100.6 px                     |                                                                                                                              |                                                                            |
| Blocked singers                | Cantantes bloqueados  | 20         | title 185.2 px                     | A group of people takes the plural Spanish uses for a mixed group.                                                           |                                                                            |
| Delete account                 | Eliminar cuenta       | 15         | title 126.8 px                     |                                                                                                                              | `Borrar cuenta`                                                            |
| Microphone                     | Micrófono             | 9          | title 84.1 px                      |                                                                                                                              | `Micro`                                                                    |
| Room noise                     | Ruido ambiente        | 14         | title 127.7 px                     | The noise where you are; `sala` is a room of the app.                                                                        | `Ruido de la sala`                                                         |
| Storage                        | Almacenamiento        | 14         | title 138.4 px                     | The iPhone's own word.                                                                                                       |                                                                            |
| Appearance                     | Aspecto               | 7          | title 68.3 px                      | The word iOS uses in Spain for light and dark.                                                                               | `Apariencia`                                                               |
| About                          | Acerca de             | 9          | title 83.2 px                      |                                                                                                                              |                                                                            |
| Licenses and credits           | Licencias y créditos  | 20         | title 163.4 px                     | The license texts keep their official English names.                                                                         |                                                                            |
| Karaoke studio                 | Estudio de Karaoke    | 18         | title 158.5 px                     | `Karaoke` keeps its capital: it is the room's name.                                                                          |                                                                            |
| Shared result                  | Resultado compartido  | 20         | title 181.0 px                     |                                                                                                                              |                                                                            |
| Voice constellation            | Constelación de voces | 21         | title 186.4 px                     | The map of famous voices beside yours.                                                                                       | `Constelación vocal`                                                       |
| The Field Book (Wild's source) | El cuaderno de campo  | 20         | card line `Cuaderno` 61.3 of 98 px | A station card's second line has 98 px at Inter 500, 13 px; `El cuaderno de campo` is 138.9 px, so the card says `Cuaderno`. |                                                                            |
| Ear Report                     | Informe del oído      | 16         | title 133.4 px                     |                                                                                                                              |                                                                            |

### 3.6 Ear Lab drills (proposed, see question 6)

Recommended if question 6 is answered "translate". Each name says what the drill asks.

| English     | Proposed      | What it asks                     | Note                                                            |
| ----------- | ------------- | -------------------------------- | --------------------------------------------------------------- |
| Hairline    | Por un pelo   | Which tone is higher             | `por un pelo`: by a hair's breadth                              |
| Beat Hunt   | Batidos       | Which pair is beating            | the piano tuner's word for beats; also a milkshake, so check it |
| Home        | Casa          | Name the degree                  | the same word as `Nota casa`                                    |
| Gravity     | Gravedad      | Any of the twelve over a key     |                                                                 |
| The Pull    | Atracción     | Which note leans harder          | `El tirón` reads as a muscle cramp                              |
| Cadence     | Cadencia      | Name the progression             |                                                                 |
| Bassline    | Línea de bajo | Tap the roots back in order      | `Bajo` alone is also a voice type and the word for low          |
| The Grid    | Cuadrícula    | Which click was off              | a music program's grid                                          |
| Drift       | Deriva        | Did the tempo hold, gain or lose |                                                                 |
| Pulse       | Pulso         | Tap the call back                |                                                                 |
| The Chart   | Partitura     | Tap a written bar at sight       |                                                                 |
| Subdivide   | Subdivisión   | Name the meter                   |                                                                 |
| Leap        | Salto         | Name the interval                | the same word as the exercise, as in English                    |
| Contour     | Contorno      | Up, down or level                |                                                                 |
| Echo        | Eco           | Tap the phrase back              | the same word as the exercise, as in English                    |
| Span        | Memoria       | How many notes hold              |                                                                 |
| Stack       | Acordes       | Name the chord's quality         |                                                                 |
| Color       | Color         | (Color station's own drill)      |                                                                 |
| The desk    | La mesa       | The mixing desk, on your songs   | `mesa de mezclas` is the mixing desk                            |
| Calibration | Calibración   | Three pooled tracks, sealed      |                                                                 |

## 4. Key terms

Each row: the English, the Spanish, a reason where the choice is not obvious, and the words to avoid.

### 4.1 Core terms

| English                 | Spanish                                           | Why                                                                                                                                                                                                        | Avoid                                                                                                         |
| ----------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| pitch                   | `tono`                                            | What music software calls pitch in Spanish. Key is `tonalidad`, so the two never meet. "Which tone is higher" asks with `sonido`: `¿Qué sonido es más agudo?`                                              | `afinación` (reads as how in tune you are), `altura` (a textbook word), `tono` for a whole tone (section 4.2) |
| key                     | `tonalidad`                                       | The musician's word.                                                                                                                                                                                       | `clave` (a clef), `tono` (Spanish karaoke machines often say it for key, but here it is pitch)                |
| take                    | `toma`                                            | The studio word for one go at singing. A take here is the pitch line and its numbers.                                                                                                                      | `grabación` (promises audio to play back), `intento` (a Legend attempt)                                       |
| take card               | `tarjeta de la toma`                              |                                                                                                                                                                                                            | `ficha`                                                                                                       |
| score                   | `puntuación`                                      | The store listing: `Es una toma, no una puntuación.`                                                                                                                                                       | `nota` (a school mark, and a musical note), `puntaje` (Latin America), `marcador` (a scoreboard)              |
| range                   | `rango`                                           | What people type (`rango vocal`) and read everywhere.                                                                                                                                                      | `tesitura` (a trained singer's comfortable range: jargon here), `extensión`                                   |
| room                    | `sala`                                            | `la sala Ear Lab`, `las salas de Merc`.                                                                                                                                                                    | `habitación`, `cuarto`                                                                                        |
| exercises (Merc's nine) | `ejercicios`                                      | Keeps them apart from the drills, as English does.                                                                                                                                                         | `pruebas`                                                                                                     |
| drills (Ear Lab's)      | `pruebas`                                         |                                                                                                                                                                                                            | `ejercicios`, `tests`, `exámenes`                                                                             |
| stops (the Warm-up's)   | `paradas`                                         |                                                                                                                                                                                                            | `etapas`                                                                                                      |
| stations (Ear Lab's)    | `estaciones`                                      |                                                                                                                                                                                                            | `secciones`                                                                                                   |
| the bench               | `el banco de trabajo`                             | Ear Lab's three short drills a day.                                                                                                                                                                        | `el banco` alone (the bank)                                                                                   |
| calibration             | `calibración`                                     |                                                                                                                                                                                                            | `calibrado`                                                                                                   |
| sealed                  | `sellado`, `sellada` (`calibración sellada`)      | A calibration's final result. On a badge, `Con sello` and `Sin sellar` need no agreement.                                                                                                                  | `bloqueado`                                                                                                   |
| voiceprint              | `huella vocal`                                    |                                                                                                                                                                                                            | `huella de voz`, `firma vocal`                                                                                |
| voice twin              | `gemelo vocal` (question 4 proposes `voz gemela`) | The store listing's word. The twin can be a woman, which needs `gemela`.                                                                                                                                   | `doble`                                                                                                       |
| league                  | `liga`, plural `ligas`                            |                                                                                                                                                                                                            | `división`                                                                                                    |
| ladder                  | `escalera`                                        | The six rungs, one above the other.                                                                                                                                                                        | `ranking`                                                                                                     |
| rung                    | `peldaño`                                         | One step of the ladder; each has a name (section 2).                                                                                                                                                       | `escalón` (the same thing: one word only), `nivel` (a room's level)                                           |
| board                   | `clasificación`                                   | A league's or Legend's standings.                                                                                                                                                                          | `tablero` (a game board), `ranking`, `tabla`                                                                  |
| badges                  | `insignias`                                       |                                                                                                                                                                                                            | `medallas` (trophies are `trofeos`), `chapas`                                                                 |
| cents                   | `cents`, singular `cent`                          | As Spanish musicians write it.                                                                                                                                                                             | `céntimos` (a euro's cents), `centésimas`                                                                     |
| guide (Merc)            | `guía`: `Merc, el guía`                           | Masculine because Merc is a he.                                                                                                                                                                            | `profesor`, `entrenador`, `coach`, `tutor`                                                                    |
| vocals (of a song)      | `la voz`, `la voz original`                       | `Deja la voz original como guía, a bajo volumen, o apágala.`                                                                                                                                               | `vocales` (vowels)                                                                                            |
| lyrics                  | `letra`, singular                                 | `La letra avanza al compás de la canción.`                                                                                                                                                                 | `letras` (letters of the alphabet), `lírica`                                                                  |
| phone                   | `teléfono`                                        | Reads right in Spain and in Latin America. `este teléfono`, `este iPad`, `esta tableta`: `este` agrees with the noun, so the whole phrase is translated together.                                          | `móvil` (Spain only), `celular` (Latin America only), `smartphone`                                            |
| Privacy Notice          | `Aviso de privacidad`                             | The page stays English and its row says so: `Aviso de privacidad` over `En inglés`, or `Aviso de privacidad (en inglés)` on a one-line row. The same for `Términos de uso` (Terms of Use) and `Licencias`. | `Política de privacidad` (another document's name)                                                            |

### 4.2 Singing and music

| English                              | Spanish                                                                                                                                                                                            | Why                                                                                                                          | Avoid                                                                       |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| song; example songs                  | `canción`; `canciones de ejemplo`                                                                                                                                                                  |                                                                                                                              | `tema` (fine in speech; one word only)                                      |
| sing                                 | `cantar`; to the singer, `canta`                                                                                                                                                                   |                                                                                                                              |                                                                             |
| singer (you, and others on a board)  | `cantante`                                                                                                                                                                                         | One form for everyone: `el cantante`, `la cantante`; leave the article out where the line allows.                            | `vocalista`                                                                 |
| the singer on a recording            | `la voz`                                                                                                                                                                                           | First note plays a song up to the voice: `Entra en su primera nota.` `cantante` is the person using the app.                 |                                                                             |
| microphone, mic                      | `micrófono`                                                                                                                                                                                        |                                                                                                                              | `micro` (informal in Spain, and a bus in parts of Latin America)            |
| headphones                           | `auriculares`                                                                                                                                                                                      |                                                                                                                              | `cascos` (also helmets), `audífonos` (hearing aids in Spain)                |
| speaker (the phone's)                | `altavoz`                                                                                                                                                                                          |                                                                                                                              | `parlante`, `bocina`                                                        |
| practice                             | `práctica` (noun), `practicar` (verb)                                                                                                                                                              | `La página de progreso muestra tu práctica semana a semana.`                                                                 | `entrenamiento` (kept for `entrenamiento auditivo`), `ensayo` (a rehearsal) |
| run (one go at an exercise or drill) | `ronda`                                                                                                                                                                                            | `Tu progreso empieza con una ronda.`                                                                                         | `intento` (a Legend word), `tanda`, `sesión`                                |
| round (one question of a drill)      | `pregunta`                                                                                                                                                                                         | Each round asks one thing.                                                                                                   | `ronda` (a run)                                                             |
| session (of practice)                | `sesión`                                                                                                                                                                                           | `Esta sesión` on the take card. `iniciar sesión` (sign in) is the other `sesión`; keep the two out of one line.              |                                                                             |
| streak                               | `racha`; `3 días seguidos`                                                                                                                                                                         |                                                                                                                              |                                                                             |
| warm up; warm-up                     | `calentar` (la voz); `calentamiento`                                                                                                                                                               | `Hoy ya has calentado.`                                                                                                      | `vocalizar`, `estar calentado` (has a gender)                               |
| ear training; the ear                | `entrenamiento auditivo`; `el oído`                                                                                                                                                                |                                                                                                                              |                                                                             |
| hum                                  | `tararear` (a tune)                                                                                                                                                                                | Spanish has no exact verb for humming with the lips closed; the store listing says `tararea`.                                | `zumbar` (a bee's buzz)                                                     |
| ng (the sound in Ng slides)          | `ng`, explained once as `la n de «tengo»`                                                                                                                                                          | The English line's example, the end of "sing", is an English word.                                                           |                                                                             |
| buzz (the lips)                      | `hacer vibrar los labios`                                                                                                                                                                          |                                                                                                                              |                                                                             |
| hold (a note)                        | `mantener`: `mantén una nota`                                                                                                                                                                      |                                                                                                                              | `sostener` (`sostenido` is the sharp sign)                                  |
| what each room lights                | `farol` (Long note's lantern), `estrellas` (Echo), `bahía` (Lip roll), `puente` (Ng slides)                                                                                                        | The store listing's words.                                                                                                   | `linterna` (a flashlight)                                                   |
| wave (Lip roll)                      | `ola`                                                                                                                                                                                              |                                                                                                                              | `onda` (a sound wave)                                                       |
| interval names                       | `segunda menor`, `segunda mayor`, `tercera menor`, `tercera mayor`, `cuarta justa`, `tritono`, `quinta justa`, `sexta menor`, `sexta mayor`, `séptima menor`, `séptima mayor`, `octava`, `unísono` | In a chip, number first: `2m`, `2M`, `3m`, `3M`, `4J`, `TT`, `5J`, `6m`, `6M`, `7m`, `7M`, `8J`.                             | `quinta perfecta`, `cuarta perfecta` (copies of the English "perfect")      |
| up a fifth, down an octave           | `una quinta arriba`, `una octava abajo`; as a verb, `sube una quinta`, `baja una octava`                                                                                                           |                                                                                                                              |                                                                             |
| semitone; whole tone                 | `semitono`; `dos semitonos`                                                                                                                                                                        | `tono` is pitch here.                                                                                                        | `un tono` for a whole tone                                                  |
| octave                               | `octava`                                                                                                                                                                                           |                                                                                                                              |                                                                             |
| tempo                                | `tempo`; in a plain line, `velocidad`                                                                                                                                                              | The key sheet: `La velocidad no cambia.`                                                                                     | `ritmo` (the Time station)                                                  |
| beat (the steady pulse)              | `pulso`                                                                                                                                                                                            |                                                                                                                              | `beat`                                                                      |
| beat (one counted beat of a bar)     | `tiempo`: `tiempo 3`                                                                                                                                                                               |                                                                                                                              | `golpe`                                                                     |
| bar; meter                           | `compás`, plural `compases`                                                                                                                                                                        | `compás` is both a bar and a time signature (`compás de 3/4`).                                                               | `barra` (a bar line)                                                        |
| count-in                             | `cuenta de entrada`                                                                                                                                                                                |                                                                                                                              | `claqueta`                                                                  |
| sharp ♯, flat ♭, natural ♮           | `sostenido`, `bemol`, `becuadro`                                                                                                                                                                   | The signs and their names only.                                                                                              |                                                                             |
| sung sharp, sung flat                | `por encima`, `por debajo` (of the note): `Un poco por encima. Baja un pelo.`                                                                                                                      | English says flat and sharp for the signs and for singing off the note; Spanish keeps `bemol` and `sostenido` for the signs. | `alto`, `bajo` (also loud and quiet), `calar` (a voice teacher's word)      |
| higher, lower (pitch)                | `más agudo`, `más grave`                                                                                                                                                                           | `¿Qué sonido es más agudo?`                                                                                                  | `más alto`, `más bajo` (louder, quieter)                                    |
| melody; a line to sing               | `melodía`; a short one, `frase`                                                                                                                                                                    | Legend is `una sola melodía corta`.                                                                                          |                                                                             |
| line (the pitch drawn on screen)     | `línea`                                                                                                                                                                                            | `Tu tono se dibuja como una línea mientras cantas.`                                                                          |                                                                             |
| harmony, chord, progression, scale   | `armonía`, `acorde`, `progresión`, `escala`                                                                                                                                                        |                                                                                                                              |                                                                             |
| degree, root, tonic, cadence         | `grado`, `fundamental`, `tónica`, `cadencia`                                                                                                                                                       |                                                                                                                              |                                                                             |
| voice types                          | `bajo`, `barítono`, `tenor`, `contralto`, `mezzosoprano`, `soprano`                                                                                                                                | Said of the voice: `Tu voz es de barítono.`                                                                                  | `alto` (Spanish says `contralto`), `Eres un barítono`                       |
| a legend (a famous singer)           | `una gran voz`                                                                                                                                                                                     | The voice twin card: `Una gran voz con un rango como el tuyo.` `leyenda` would read as Legend.                               | `leyenda`, `ídolo`                                                          |
| example (Merc sings it first)        | `ejemplo`; `Merc la canta primero`                                                                                                                                                                 |                                                                                                                              |                                                                             |

### 4.3 Results, leagues and Legend

| English                  | Spanish                                        | Why                                                                | Avoid                      |
| ------------------------ | ---------------------------------------------- | ------------------------------------------------------------------ | -------------------------- |
| level                    | `nivel`                                        |                                                                    |                            |
| accuracy                 | `precisión`                                    |                                                                    |                            |
| best; new best           | `mejor marca`; `nueva mejor marca`             | The sports word for a personal best.                               | `récord`                   |
| points; rank; cut        | `puntos`; `puesto` (`4.º de 23`); `corte`      |                                                                    | `posición`                 |
| move up; move down       | `subir`; `bajar`                               |                                                                    | `ascender`, `descender`    |
| trophy                   | `trofeo`                                       |                                                                    |                            |
| achievements; milestones | `logros`; `hitos`                              |                                                                    |                            |
| challenge                | `reto`                                         |                                                                    | `desafío`                  |
| attempt (Legend)         | `intento`                                      |                                                                    |                            |
| `Unlocked` (a label)     | `disponible` (a cover), `conseguida` (a badge) | `desbloquear` is banned in every form (section 9).                 | `desbloqueado`             |
| included (a cover)       | `incluido`                                     |                                                                    |                            |
| supporter                | `mecenas`                                      | Someone who pays to keep an artist working; one form for everyone. | `patrocinador` (a sponsor) |
| cover (the Sing room's)  | `fondo`                                        | The picture behind the room.                                       | `portada` (a book's cover) |

### 4.4 Account, settings and the phone

| English                     | Spanish                                                     | Why                                                | Avoid                                          |
| --------------------------- | ----------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------- |
| Settings                    | `Ajustes`                                                   | iOS and Android both say it in Spain.              | `Configuración`, `Preferencias`                |
| account                     | `cuenta`                                                    |                                                    |                                                |
| sign in; sign out           | `iniciar sesión`; `cerrar sesión`                           | `Has iniciado sesión como {nombre}` has no gender. | `loguearse`, `acceder`, `Conectado como`       |
| create an account           | `crear una cuenta`                                          |                                                    | `registrarse`                                  |
| email                       | `correo electrónico`; short, `correo`                       |                                                    | `email`, `e-mail`, `mail`                      |
| two-step sign-in            | `verificación en dos pasos`                                 |                                                    |                                                |
| delete (an account, a song) | `eliminar`                                                  |                                                    | `suprimir`                                     |
| erase, clear (data)         | `borrar`                                                    |                                                    |                                                |
| subscribe; subscription     | `suscribirse`; `suscripción`                                | `Ya tienes la suscripción.` has no gender.         | `Estás suscrito`                               |
| cancel (a subscription)     | `cancelar`                                                  | The verb both stores use.                          | `darse de baja`                                |
| restore purchase            | `Restaurar compras`                                         | The stores' own Spanish.                           |                                                |
| free (no cost)              | `gratis`                                                    | `son gratis, sin suscripción`                      | `libre` (kept for free singing: `canto libre`) |
| Premium                     | `Premium`                                                   | A tier's name, as Spanish apps write it.           | `prémium`                                      |
| offline                     | `sin conexión`                                              |                                                    | `offline`, `desconectado`                      |
| device; iPad; tablet        | `dispositivo`; `iPad` (`el iPad`); `tableta` (`la tableta`) |                                                    | `aparato`, `terminal`                          |
| TV                          | `televisor`                                                 |                                                    | `tele`                                         |
| Files (the iPhone app)      | `Archivos`                                                  | The app's name on a Spanish iPhone.                |                                                |
| import; download            | `importar`; `descargar`                                     |                                                    |                                                |
| track, stem                 | `pista`                                                     |                                                    | `stem`                                         |
| storage                     | `almacenamiento`                                            |                                                    |                                                |
| block; report (a singer)    | `bloquear`; `denunciar`                                     | What social apps say in Spain.                     | `reportar`                                     |

### 4.5 Buttons and actions

A button is an infinitive (`Guardar`); an instruction is the `tú` imperative (`Guarda la toma`).

| English               | Spanish                                      | Avoid                                                                  |
| --------------------- | -------------------------------------------- | ---------------------------------------------------------------------- |
| Start                 | `Empezar`                                    | `Iniciar` (kept for `iniciar sesión`), `Comenzar`                      |
| Stop                  | `Parar`                                      | `Detener`                                                              |
| Pause; Resume         | `Pausar`; `Reanudar`                         |                                                                        |
| Play (a sound)        | `Reproducir`                                 |                                                                        |
| Listen                | `Escuchar`                                   |                                                                        |
| Continue              | `Continuar`                                  |                                                                        |
| Keep going            | `Seguir`                                     |                                                                        |
| Keep (a take, a song) | `Guardar`                                    | `Mantener`                                                             |
| Save                  | `Guardar`                                    |                                                                        |
| Discard               | `Descartar`                                  |                                                                        |
| Delete                | `Eliminar`                                   |                                                                        |
| Share                 | `Compartir`                                  |                                                                        |
| Try again; Again      | `Reintentar`; `Otra vez`                     |                                                                        |
| Skip; Skip for now    | `Omitir`; `Omitir por ahora`                 | `Saltar` (Leap's verb)                                                 |
| Not now               | `Ahora no`                                   |                                                                        |
| Done                  | `Hecho`                                      | `Listo` (also "ready", which has a gender)                             |
| Next; Back            | `Siguiente`; `Atrás`                         |                                                                        |
| Close; Cancel         | `Cerrar`; `Cancelar`                         |                                                                        |
| Enter (a room)        | `Entrar`                                     |                                                                        |
| Allow                 | `Permitir`                                   |                                                                        |
| tap                   | `tocar`: `Toca para parar.`                  | `pulsar`, `presionar`, `hacer clic` (a `clic` is the sound in Ear Lab) |
| Lock controls         | `Bloquear controles` (one switch, on or off) | `Desbloquear`                                                          |

## 5. Note names and numbers

| Thing                | Write                                                                                                  | Why                                                                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Note names           | `C4`, `A3`, `G♯4`, `E♭3`, exactly as the app shows them                                                | Letters in every language, with the octave numbers the app shows (C4 is middle C). Merc says them in English, so the bubble matches.                                            |
| A note in a sentence | Masculine, like `el do`: `el C4`, `un A3`, `del G4`, `al E3`; `la nota C4` where the word `nota` helps | Spanish note names are masculine and the letter takes their gender. The English `a` or `an` before a note is always `un`.                                                       |
| A range              | `de E2 a G4` in a sentence; `E2-E4` with a hyphen in a compact label                                   |                                                                                                                                                                                 |
| Keys                 | `C mayor`, `A menor`, `en C mayor`                                                                     |                                                                                                                                                                                 |
| Scale degrees        | Numbers: `1`, `♭3`, `5`; in words, `el tercer grado`                                                   | In Spanish, Do Re Mi name fixed notes (`Mi` is E), so solfège syllables would name the wrong notes.                                                                             |
| Key shift            | `+2`, `−2` with the minus sign (U+2212), as the app writes it                                          |                                                                                                                                                                                 |
| Decimals             | A comma: `9,4`                                                                                         | `formatNumber` in `src/lib/i18n/format.ts`, which uses `Intl` for `es`.                                                                                                         |
| Thousands            | None in four digits (`1000`, `1240`); a full stop from five (`10.000`, `1.234.567`)                    | `formatNumber`, as Spain writes it. A count goes into a message as plain digits, so a value that can reach five digits is passed through `formatNumber`. Never written by hand. |
| Percent              | `86 %`, with a no-break space (U+00A0); in a sentence, with an article: `el 86 % del tiempo`           | The RAE writes a space before `%`, and `formatPercent` writes `86 %` with a no-break space, which keeps the two on one line.                                                    |
| Cents                | `12 cents`, `1 cent`; the sign only where the English has it: `+12 ¢`                                  |                                                                                                                                                                                 |
| Hz, BPM, ms, dB      | `440 Hz`, `120 BPM`, `18 ms`, `−12 dB`                                                                 | `BPM` is what Spanish musicians write; `ppm` is parts per million.                                                                                                              |
| Times                | 24 hours: `9:38`, `21:05`; a span, `de 9:38 a 9:41`                                                    | `formatDate`.                                                                                                                                                                   |
| Durations            | `3 min`, `12 s`, `1 h`; in words, `unos cuatro minutos`; ahead, `dentro de 3 días`; ago, `hace 2 días` | `formatUnit` writes the short forms; a duration inside a sentence is a plural message. Never `seg` or `hrs`.                                                                    |
| Dates                | `3 de marzo de 2025`; short, `15 dic`; months and weekdays in lowercase                                | `formatDate`.                                                                                                                                                                   |
| Ordinals             | `4.º de 23`; `3.ª` for a feminine noun; better still, no ordinal: `Día 3`, `Semana 2 de 12`            | The RAE writes a full stop before `º` and `ª`. The ordinal takes the noun's gender, not the number's.                                                                           |
| Lists                | `formatList`: `Resolución, Función y Forma`                                                            | It writes `e` for `y` before an i sound (`Forma e Intervalo`) and `u` for `o` before an o sound (`siete u ocho`).                                                               |

`formatUnit` puts a plain space between a number and a unit (`12 s`). A string that writes that
space itself, around a placeholder, uses a no-break space (U+00A0), so a number never ends one line
and its unit starts the next.

## 6. Plurals

`Intl.PluralRules('es')` in Node 22 (ICU 78.3, CLDR 48) reports these categories:

- cardinal: `["many", "one", "other"]`
- ordinal: `["other"]`

| Category | Takes                                                      | Example                                          |
| -------- | ---------------------------------------------------------- | ------------------------------------------------ |
| `one`    | exactly 1                                                  | `1 canción`, `1 cent`, `1 toma guardada`         |
| `many`   | whole millions: 1.000.000, 2.000.000                       | `1.000.000 de canciones`, `2 millones de puntos` |
| `other`  | everything else: 0, 2 to 999.999, 1.000.001, every decimal | `0 tomas`, `2 tomas guardadas`, `1,5 segundos`   |

- Every plural message writes all three forms, `plural({ one, many, other })` in
  `src/lib/i18n/copy.ts`, and the catalog check (`checkCatalogs`) asks for exactly the forms the
  language has. `many` puts `de` before the noun. An engine whose CLDR predates the `many` category
  answers `other` for a million, so the `other` form must read right on its own.
- Adjectives agree in number as well: `1 toma guardada`, `2 tomas guardadas`. Each form is written
  whole; no ending is added in code.
- Never make a plural by adding `s`: Spanish plurals change more than that (`compás`, `compases`;
  `canción`, `canciones`).
- Ordinals have one category, so an ordinal's form comes from its noun's gender: `el 4.º puesto`,
  `la 3.ª nota`.
- A kept name never takes a plural: `dos ligas`, `dos melodías de Legend`.

## 7. Typography and punctuation

| Rule                                      | Write                                                                                                                                                                                                                        | Not                                       |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Questions and exclamations open and close | `¿Empezamos?`, `¡Nueva mejor marca en C4!`                                                                                                                                                                                   | `Empezamos?`                              |
| Exclamations                              | Only where the English has one. Merc almost never exclaims (one line in Long note does).                                                                                                                                     | an exclamation added for warmth           |
| Quotation marks                           | `« »`, with no space inside: `Canta «ooo» y desliza la voz hacia abajo.` Inside those, `“ ”`.                                                                                                                                | `"ooo"`, `« ooo »`                        |
| Capitals                                  | Sentence case for titles, buttons, tabs, headings and names of things: `Nota larga`, `Eliminar cuenta`, `Licencias y créditos`. Kept names keep their capitals (`Ear Lab`, `Mercury Index`). Song titles take sentence case. | `Eliminar Cuenta`, `Licencias Y Créditos` |
| Capitals keep accents                     | `TÚ`, `OÍDO`, `MÁS`                                                                                                                                                                                                          | `TU`, `OIDO`                              |
| Dashes                                    | None. A range: `de 9:38 a 9:41`, `de E2 a G4`. An aside: commas or parentheses. A break between two thoughts: a colon or a full stop.                                                                                        | an em dash or an en dash                  |
| Minus                                     | The minus sign (U+2212): `−2`. It is not a dash.                                                                                                                                                                             |                                           |
| Caption separator                         | The app's middle dot, with a space each side: `Canto · Retro Analog Studio`                                                                                                                                                  |                                           |
| Ellipsis                                  | One character, `…` (U+2026), with no space before it: `Guardando…`                                                                                                                                                           | three full stops                          |
| How a label ends                          | No full stop on buttons, tabs, titles, headings, row names, chips and badges. A full stop ends every sentence in body text and in Merc's bubble. A title that is a question keeps `¿?`: `¿Eliminar tu cuenta?`               | `Guardar.`                                |
| After a colon                             | Lowercase, as the store listing does: `Nota larga: mantén una nota y llena de luz el farol.`                                                                                                                                 |                                           |
| Spaces                                    | None before `?`, `!`, `:` or `;`.                                                                                                                                                                                            | `¿Empezamos ?`                            |
| Numbers in words                          | As the English has them: a word stays a word (`tres pruebas`, `cinco paradas`), a digit stays a digit.                                                                                                                       |                                           |
| Apostrophes                               | Spanish has none; an English contraction becomes whole words.                                                                                                                                                                |                                           |

`« »` are the RAE's first choice for Spanish. They cost no width (one character each), Inter draws
them, and straight quotes are only a habit of typing, which a string written once does not need.

## 8. Voice and tone

- **Short, warm, direct.** The present tense, `tú`, the verb first: `Mantén una nota.` As short as
  the English, or shorter.
- **Merc is a guide who sings beside you, not a teacher grading.** He says what happened and what to
  try next, in a line or two. He never says wrong, bad or failed (`mal`, `incorrecto`, `fallo`,
  `suspenso`), and he does not pile on praise.
- **No gender for the singer.** Spanish puts a gender on adjectives and participles about a person
  (`listo`, `lista`). The singer's is unknown, and the app never needs it: use a verb (`¿Empezamos?`),
  the perfect tense (`has terminado` has one form), a noun with one form (`cantante`, `aprendiz`,
  `profesional`, `persona`), or make the voice the subject (`tu voz`, feminine for everyone).
- **No invented endings.** Never `@`, `x` or `-e` (`list@`, `listx`, `liste`): they are not standard
  Spanish, and screen readers spell them out.
- **Say where the voice stays**, never what does not happen to it:
  `Tu voz se queda en este teléfono.`

| Not this                                  | This                                      | Why                                     |
| ----------------------------------------- | ----------------------------------------- | --------------------------------------- |
| `¿Estás listo?` / `¿Estás lista?`         | `¿Empezamos?`                             | no gender                               |
| `Bienvenido a Mercury Pitch.`             | `Te damos la bienvenida a Mercury Pitch.` | no gender                               |
| `Estás suscrito a Cloud.`                 | `Ya tienes Cloud.`                        | no gender                               |
| `Conectado como {nombre}`                 | `Has iniciado sesión como {nombre}`       | the perfect tense has one form          |
| `¿Seguro que quieres eliminar tu cuenta?` | `¿Eliminar tu cuenta?`                    | `seguro` and `segura`                   |
| `Ya estás calentado.`                     | `Hoy ya has calentado.`                   | the perfect tense has one form          |
| `Eres un barítono.`                       | `Tu voz es de barítono.`                  | about the voice, not the person         |
| `Si estás cansado, descansa.`             | `Si notas la voz cansada, descansa.`      | the voice is the subject                |
| `Mal. Esa no era la nota.`                | `Casi. Escucha: era un D4.`               | Merc does not grade                     |
| `¡Increíble! ¡Lo has clavado!`            | `Justo en la nota.`                       | no filler, no added exclamation         |
| `Tu voz no sale nunca de tu teléfono.`    | `Tu voz se queda en este teléfono.`       | say where it stays                      |
| `Desbloquea todas las salas.`             | `Cloud abre todas las salas de Merc.`     | a banned word; the store listing's line |
| `Pulse aquí para continuar.`              | `Toca para continuar.`                    | `tú`, and `tocar`                       |

## 9. Banned words and rejected alternatives

A check matches each entry as a whole word or phrase, in any case, except `IA`, which it matches in
capitals only. An entry ending in `*` matches any ending.

**Banned in every string**

| Entries                                                                                                                                                                                                                                                                                                                                                                                                  | Why, and what to write instead                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `desbloque*` (`desbloquear`, `desbloquea`, `desbloqueado`, `desbloqueo` and the rest)                                                                                                                                                                                                                                                                                                                    | Say what opens: `Cloud abre todas las salas de Merc`; a cover is `disponible`, a badge `conseguida`.                                                                                             |
| `viaje`, `viajes`                                                                                                                                                                                                                                                                                                                                                                                        | Say what it is: `tu práctica`, `tu progreso`.                                                                                                                                                    |
| `IA`, `inteligencia artificial`, `aprendizaje automático`, `machine learning`, `red neuronal`, `redes neuronales`                                                                                                                                                                                                                                                                                        | Mercury Pitch never describes how it listens with these words. Say what it does: `la app escucha tu voz y la mide`.                                                                              |
| `calma*` (`calma`, `calmado`, `calmada`, `calmar`, `calmarse`, `calmante`), `calmo`, `calmos`, `cálmate`, `tranquil*` (`tranquilo`, `tranquila`, `tranquilidad`, `tranquilamente`, `tranquilizar`), `tranquilízate`, `sereno`, `serena`, `serenos`, `serenas`, `serenidad`, `sosiego`, `sosegad*`, `apacible`, `apacibles`                                                                               | The Spanish family of the mood word the English copy never uses. Say what happens: `a bajo volumen`, `despacio`, `sin prisa`. `Tranquilo, no pasa nada` also has a gender: write `No pasa nada.` |
| `sin fisuras`, `potente`, `potentes`, `crucial`, `cruciales`, `increíble`, `increíbles`, `revolucionari*`, `innovador*`, `de última generación`, `vanguardia`, `vanguardista`, `inmersiv*`, `sin esfuerzo`, `al siguiente nivel`, `a otro nivel`, `mágic*`, `magia`, `épic*`, `brutal`, `alucinante`, `espectacular`, `asombros*`, `fantástic*`, `impresionante`, `genial`, `intuitiv*`, `fácil de usar` | Filler. Say what the thing does.                                                                                                                                                                 |
| `usted`, `ustedes`, `vosotros`, `vosotras`                                                                                                                                                                                                                                                                                                                                                               | The app says `tú` to one singer.                                                                                                                                                                 |
| `estás listo`, `estás lista`, `estás seguro`, `estás segura`, `estás preparado`, `estás preparada`, `bienvenido`, `bienvenidos`, `suscrito`, `suscrita`, `conectado como`, `conectada como`                                                                                                                                                                                                              | A gender for the singer (section 8).                                                                                                                                                             |

**Rejected alternatives**

| Rejected                                                 | Write instead                                                | Why                                                                                                                                                         |
| -------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `afinación`                                              | `tono`                                                       | Reads as how in tune you are. Allowed only for a guitar's tuning (`afinación estándar`), in the Guitar room's strings, which the check lets through by key. |
| `clave`                                                  | `tonalidad`                                                  | A clef.                                                                                                                                                     |
| `tesitura`                                               | `rango`                                                      | Jargon.                                                                                                                                                     |
| `puntaje`                                                | `puntuación`                                                 | Latin America.                                                                                                                                              |
| `céntimos`, `centésimas`                                 | `cents`                                                      | Money; hundredths.                                                                                                                                          |
| `móvil`, `móviles`, `celular`, `celulares`, `smartphone` | `teléfono`                                                   | One region each.                                                                                                                                            |
| `micro`                                                  | `micrófono`                                                  | Informal, and a bus in parts of Latin America.                                                                                                              |
| `cascos`, `audífonos`                                    | `auriculares`                                                | Helmets; hearing aids in Spain.                                                                                                                             |
| `ranking`, `tablero`                                     | `clasificación`                                              |                                                                                                                                                             |
| `escalón`, `escalones`                                   | `peldaño`                                                    | One word for a rung.                                                                                                                                        |
| `configuración`                                          | `Ajustes`                                                    | The Settings name in Latin America.                                                                                                                         |
| `apariencia`                                             | `Aspecto`                                                    | iOS says `Aspecto` in Spain.                                                                                                                                |
| `quinta perfecta`, `cuarta perfecta`, `octava perfecta`  | `quinta justa`, `cuarta justa`, `octava`                     | Copies of the English "perfect".                                                                                                                            |
| `vocalización`, `vocalizar`                              | `calentamiento`, `calentar`                                  | In Spain also means speaking clearly.                                                                                                                       |
| `nota sostenida`, `nota mantenida`                       | `Nota larga`                                                 | `sostenido` is the sharp sign; the other is too long.                                                                                                       |
| `vibración de labios`                                    | `Trino labial`; the instruction says `haz vibrar los labios` | Over its slots.                                                                                                                                             |
| `segunda voz`                                            | `Armonía`                                                    | `segunda` is also the interval.                                                                                                                             |
| `nota de casa`                                           | `Nota casa`                                                  | A note left at home.                                                                                                                                        |
| `el banco` (not followed by `de trabajo`)                | `el banco de trabajo`                                        | The bank.                                                                                                                                                   |
| `grabación` for a take                                   | `toma`                                                       | Promises audio. A real recording elsewhere in the app keeps `grabación`, so the check runs this one only on take strings.                                   |
| `loguear*`, `reportar`                                   | `iniciar sesión`, `denunciar`                                |                                                                                                                                                             |
| `desconectado`, `desconectada`                           | `sin conexión`                                               | A gender; the store listing says `sin conexión`.                                                                                                            |

Words that are wrong in one sense but right in another stay out of the check and live in the Avoid
columns of section 4: `vocales` (vowels, right when a warm-up names them), `leyenda` (a chart's key),
`saltar` (Leap's verb, wrong only on the Skip button), `nota` (a note, wrong only for a score).

## 10. When Spanish ships

The Spanish store listing changes in the same release:

1. Delete `La app está en inglés.` and the empty line under it, at the top of every description: the
   App Store description, the Google Play full description, and both descriptions without Cloud.
2. Replace the English names, as they appear:

| Where                                                | Now                                                                                  | Becomes                                                                                  |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Promotional text                                     | `Tres salas: Sing, Ear Lab y Karaoke.`                                               | `Tres salas: Canto, Ear Lab y Karaoke.`                                                  |
| Every description, heading                           | `La sala Sing`                                                                       | `La sala de canto`                                                                       |
| The two descriptions with Cloud, the Cloud paragraph | `La sala Sing, las pruebas de la sala Ear Lab y las canciones de ejemplo son gratis` | `La sala de canto, las pruebas de la sala Ear Lab y las canciones de ejemplo son gratis` |
| Every description, `Las salas de Merc`               | `Long note: mantén una nota…`                                                        | `Nota larga: mantén una nota…`                                                           |
|                                                      | `Echo: Merc canta una frase…`                                                        | `Eco: Merc canta una frase…`                                                             |
|                                                      | `Warm-up: cinco paradas…`                                                            | `Calentamiento: cinco paradas…`                                                          |
|                                                      | `Lip roll: haz vibrar los labios…`                                                   | `Trino labial: haz vibrar los labios…`                                                   |
|                                                      | `Ng slides: tararea deslizando la voz…`                                              | `Sirenas ng: tararea deslizando la voz…`                                                 |
|                                                      | `Home note, First note, Leap y Harmony: entrenamiento auditivo…`                     | `Nota casa, Primera nota, Salto y Armonía: entrenamiento auditivo…`                      |
| Every description, `La sala Ear Lab`                 | `seis estaciones: Resolution, Function, Shape, Color, Time y Wild.`                  | `seis estaciones: Resolución, Función, Forma, Color, Ritmo y Canciones.`                 |

3. If question 4 picks `voz gemela`, every description's
   `tu huella vocal y tu gemelo vocal, un cantante con un rango como el tuyo` becomes
   `tu huella vocal y tu voz gemela: una gran voz con un rango como el tuyo` (one character
   shorter).
4. Nothing else changes: Ear Lab, Karaoke, Merc, Mercury Index, Mercury Sing, Legend, Cloud and
   Mercury Pitch Cloud stay; `Progreso`, `Juntos` and `liga` are already Spanish; the name,
   subtitle and keywords stay.
5. The counts after steps 1 and 2: promotional text 152 of 170; App Store description 3886 of 4000
   (3924 with each line break counted as two); Google Play full description 3769 (3807); without
   Cloud, 3198 (3233) and 3103 (3138).
6. Retake the screenshots in Spanish.

## 11. Open questions for the owner

Recommendation first.

1. **Ng slides.** (a) `Sirenas ng`: voice teachers' word for sliding up and back. (b) `Glisandos ng`:
   the musical term, which voice teachers rarely use for this. (c) `Sirenas en ng`: reads better,
   with 3.7 px to spare at its stop on the Warm-up path (0.7 px at the tightest stop).
2. **Home note.** (a) `Nota casa`: keeps the store listing's `suena a casa` and Merc's lines. (b)
   `Nota tónica`: the exact theory word, which names the theory rather than the feeling. (c)
   `Tónica`: short, and a tonic water in Spain.
3. **Wild.** (a) `Canciones`: says where the station listens, in your songs. (b) `Mundo real`: closer
   to "in the wild", vaguer. (c) `En canciones`: 1.2 px to spare.
4. **Voice twin.** (a) `voz gemela` everywhere: `voz` is feminine for every twin, and the listing's
   one sentence changes (section 10). (b) `gemelo vocal` or `gemela vocal` by the twin, which needs
   each famous voice's gender in the catalog. (c) `gemelo vocal` for every twin, as the listing has
   it, which reads wrong when the twin is a woman.
5. **The Karaoke key button.** Its caption sits inside a 44 px circle, and `TONALIDAD` is 79 px;
   the word for key overflows in German (`TONART`, 56 px) and French (`TONALITÉ`, 68 px) as well.
   (a) Move the caption out of the circle (a pill, or a caption under the button). (b) `TON.`
   (34 px), an abbreviation. (c) `TONO` (39 px), which breaks the rule that `tono` is pitch.
6. **Ear Lab drill names.** (a) Translate them all, with the names in section 3.6: a singer reading
   `Hairline` meets the same wall as one reading `Lip roll`, and `Leap` and `Echo` are already
   translated as exercises. (b) Keep them English, as coined names like the league rungs. (c)
   Translate only those that are plain words (`Leap`, `Echo`, `Pulse`, `Cadence`, `Contour`) and keep
   the rest.
7. **The Founder (Legend).** Spanish gives the word a gender. (a) `el fundador` or `la fundadora`,
   as the founder prefers, with the board row labeled on the phone (the server sends that row's name as
   `The Founder`). (b) Keep `Founder` as a name, bare, like Legend. (c) `la marca de partida`, which
   drops the person.
8. **Leap's songs.** Merc names a song that opens on each leap. (a) Use the title Spain knows where
   there is one (`Estrellita, ¿dónde estás?` for `Twinkle, Twinkle, Little Star`; `Coro nupcial` for
   `Here Comes the Bride`, to check) and keep `My Bonnie Lies over the Ocean` in English. (b) Keep all
   three English titles. (c) Choose songs Spanish singers know for each leap, which needs new
   reference melodies.
