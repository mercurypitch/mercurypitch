# Phase 4d, instruments part 2: Guitar, the page and its practice modes: hand-back

Branch `feat/native-v1-i18n-instruments-2`, worktree `/home/user/wt/i18n-instruments-2`, on origin/main
**db01a7400** (#1584). Head **bb31248b3**, 6 commits, aetheris007 author and committer of each, no trailers,
nothing pushed.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-instruments-2/`. In the logs, `before` is main at db01a7400 (the shared
builds) and `after` is this branch.

**Where it stands.** PENDING

**Things to know first**

1. **The Spanish has nothing to follow.** No key was added to, changed in or removed from a module that was on
   main. The two modules are new: `GUITAR_ROOM` (34 keys, 44 English strings) and `GUITAR_MODES` (52 keys, 98).
2. **Two rows of the practice modes have no room for Spanish at 390 px**: Melody's, and Transcribe's once a
   recording is loaded. The English fills both already (Melody's wraps, Transcribe's runs 12 px past its end), so
   their words have the English's length as their budget, and the glossary's own words do not fit ("Reproducir" has
   4 characters, "Omitir" 4, "Parar" 4, "Sin bucle" 7). I would let those two rows wrap before the Spanish is
   written, and then measure their budgets again. I changed no CSS, but I tried it in the built app
   (`tools/wrap-rows.mjs`, `logs/wrap-rows.log`, `shots/explore/wrap-*.png`): `flex-wrap: wrap` on
   `.gp-transcription-hud`, `.gp-transcription-right`, `.gp-tt-hud` and `.gp-tt-right`, and `white-space: nowrap` on
   the texts in them. In English both rows then draw every word whole, at 79 px of height where they have 78 and 60
   now. The glossary's own Spanish words fit whole too, with the last button alone on a third line (116 px).
3. **I found four defects on main while I drove the room**, and left them alone. The first is worth a fix of its
   own: **the Sing mode never hears a note** (under "Noticed and left alone", each with its line).

## Commits, oldest first

| Commit | What |
| --- | --- |
| a4eada393 | test(i18n): Pin the English of the Guitar page, its practice modes and its canvas |
| 4466bada3 | feat(i18n): Move the falling-tab canvas's words into the Guitar room's messages |
| 7948fdaab | feat(i18n): Move the Guitar page's words and its practice modes' into messages |
| 1d07facf7 | test(i18n): Walk the Guitar page, its practice modes and its canvas in the pseudo-language |
| c6ee7e4a7 | feat(i18n): Measure the tight slots of the Guitar room |
| bb31248b3 | docs(agent): Note a text button's own words, a typed refusal and a word no width draws |

## What moved, file by file

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/components/guitar/guitar-room.messages.ts` (`GUITAR_ROOM`, `i18n:guitar-room`) | 34 | 44 |
| `src/components/guitar/guitar-modes.messages.ts` (`GUITAR_MODES`, `i18n:guitar-modes`) | 52 | 98 |

(A plural's forms and a select's cases counted one by one: `tools/count-keys.mjs`.)

- **`GuitarPage.tsx`** (1,369 lines; 1,300 before): the song bar's controls, the phone's sheet of options, the
  line for a Guitar Pro file, the cover over the canvas, the notices and the two buttons under a run's score read
  `GUITAR_ROOM`. Everything the practice modes say over the neck reads `GUITAR_MODES`. The microphone's notice is
  `INSTRUMENT_BAR.micUnavailable` and the run's score `RUN_SCORE`, `runGrade` and `runFacts`, all part 1's: the
  page's own table of grades is gone.
  - The line for a Guitar Pro file was a signal that held a string. It holds what says it now, as part 1's picker
    does, so it follows the language.
  - "Loaded {song} (...)" was one template with two counts and an optional tail. It is a message with the drums and
    one without, round two plurals. A tab of drums alone is a plural of its own.
  - A label and its number ("Score: 340") were two texts side by side in JSX. Each is one message now, drawn with
    `withSlots`, so the screen keeps the same text nodes.
- **`GuitarFretboardCanvas.tsx`** (789 lines; 792 before): the line in the middle, the score under it and the four
  judgments. Each frame reads its messages. A judgment that flies up keeps its timing and not its word, so it
  changes language in the air.
- **`GuitarFretboardModeTabs.tsx`, `KeyScaleSelector.tsx`, `ChordSelector.tsx`**: labels and lists. Their tables
  of labels were not exported and are lists of ids now. A chord of the key ("II (D Minor)") is one message per
  quality, with the degree and the root as values, because in another language the quality agrees with the noun.
- **`src/lib/tab/gp-import.ts`**: the importer still refuses an empty tab in English, since Guitar Night, the Lab
  and Drum Night's worker draw or pass on that text. The error has a class now, `NoPlayableTracksError`, by which
  the page knows it and writes `GUITAR_ROOM.noTracks`. This file reads no language layer, so nothing of it reaches
  Drum Night's worker.
- **`src/lib/guitar/chord-utils.ts`**: a comment only. `CHORD_TYPES`' labels were drawn by the chord list alone, and
  no screen draws them now. I left them in the table and said so there.

### Left in English, on purpose

`tools/left-in-english.mjs` lists every literal of the seven files that reads as English
(`logs/left-in-english.log`). What is left:

- **Only the website draws it**, behind `IS_NATIVE_BUILD`, so it waits for phase 8: the doors to Guitar Night in
  `GuitarPage.tsx` (427, 428, 431, 497, 498, 503, 567, 571, 573).
- **No screen draws it**: "Options" (`GuitarPage.tsx:474`), the word in the phone's button. The button stands only
  up to 768 px, where the stylesheet hides a chip's label, and its accessible name is another word. I looked at
  eleven widths from 320 to 1,366 px (`tools/options-word.mjs`). And the eleven labels of `CHORD_TYPES`
  (`chord-utils.ts` 11 to 21), as above.
- **What an importer says itself**: alphaTab's own errors ("Unexpected end of data within reader") and the refusal
  in `gp-import.ts:29`, for its other readers.
- Names and signs: the keys, "Cmaj", "I-V-vi-IV", the strings and the keys on them, "--", `{combo}x` on the canvas.

## Pin tests (commit a4eada393, untouched since)

Four files, 63 tests. Run in a copy of the commit itself, before any English moved, and in a copy of the head:
4 files and 63 tests passed on both, exit 0 (`logs/final/pins-both.log`; the script first compares each copy's
`src` with its commit, blob for blob).

| File | Tests | Holds |
| --- | ---: | --- |
| `src/pages/guitar-page-english.test.tsx` | 29 | the song bar wide and on a phone, the sheet, the cover, the notices, each line for a Guitar Pro file, a run's score at each edge of each grade |
| `src/pages/guitar-modes-english.test.tsx` | 27 | the four lists over the neck, the row a phone folds a mode into, and every mode in every state it has |
| `src/components/guitar/guitar-fretboard-canvas-english.test.tsx` | 6 | every word the canvas is asked to write, with its font and place |
| `src/lib/tab/gp-import-english.test.ts` | 1 | the importer's own refusal, for the screens that draw it as it comes |

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` on the head: **exit 0, "the static English held"**, 126 static
strings the same on both sides (`logs/final/english-diff.log`). **It passed no phrase by the one or two word rule.**
It lists strings built with values, all of which read the same once drawn:

| Only at the fork (`GuitarPage.tsx`) | Only at the head | Pin |
| --- | --- | --- |
| `Loaded {} ({} pitched {}{})` and `; {} drum {} preserved` (316) | `Loaded {} ({})`, `Loaded {} ({}; {})`, `{} pitched part`, `{} pitched parts`, `{} drum part preserved`, `{} drum parts preserved` | `guitar-page-english`: the table under "the line for a Guitar Pro file in English" |
| `Imported {}: {} drum {} preserved; this pitch view cannot play them` (312) | the same line, once for one part and once for more | the same table, and "counts no drum part in a tab whose pitched parts hold no note" |
| `Find all{}{}{}on the neck` (628) | `Find all {} on the neck` | `guitar-modes-english`: "asks the note quiz for a note, and counts the time, the notes and the score" |
| none (numbers and words side by side in JSX) | `{}/{} found` | the same test |
| `Load Audio{}` (913) | `Load Audio`, a string without a value | `guitar-modes-english`: "asks for audio to transcribe, then plays it at the speed chosen" |
| none (`ChordSelector.tsx:47`, a template over `CHORD_TYPES`) | `{} ({} Major)`, `Minor`, `Diminished`, `Augmented` | `guitar-modes-english`: "names a chord of the key by its degree, its root and what it is" |

It also lists eight strings written another number of times, such as "Skip" (2 and 1). "No playable tracks found in
this tab." is there once more at the head, because the importer keeps its own.

## Pseudo-language walks (commit 1d07facf7)

Three files, 53 tests: the page (13), the modes (36) and the canvas (4). Each opens a state in English, changes to
the pseudo-language with the screen open, and reads it again for a plain letter.

**What holds a walk to its whole module** is `neverAsked`, which fails on a message no state came to. The modes'
walk is held to all of `GUITAR_MODES`, and the page's to all of `GUITAR_ROOM` but the eight strings the canvas
draws, which the canvas's walk names one by one.

**The walks can fail.** `tools/walk-mutants.mjs` puts one message at a time back into the code as plain English, at
each of the 110 places that read one, in a copy of the tree, and runs that file's walk. All 110 fail a walk
(`logs/walk-mutants.log`); the places I changed after that run fail too (`logs/walk-mutants-2.log`).

## Budgets, and how they were measured (commit c6ee7e4a7)

Characters as written, placeholders included, measured in a store-contents build at 390 by 844, and at 844 by 390
for what a phone held upright does not draw. A slot's width over the wider of an English and a Spanish sample's
average advance in its own font. The comment over each `BUDGETS` has the fonts, the widths and what the
placeholders add back. `npx vitest run src/lib/i18n` holds the English to them.

Then I drew the words at their budgets' full length in the slots themselves, a row's words all at once, in the final
build with the committed budgets (`logs/hold-huds-final.log`, `logs/hold-rest-final.log`, and `logs/hold-run.log` for
the canvas). Each row holds with an English sample and with a Spanish one. Three rows have no such check, because the
English overfills them already: Melody's, Transcribe's with a recording loaded, and Adaptive Jam's from the third
chord of its history on (`logs/jam-row.log`). A sample of the widest letters ("Hammering Mum among...") does break most
rows, so a word full of m's can go on two lines inside its budget.

To know about:

- **Melody's row and Transcribe's** (above, the second thing to know).
- **`finished` is 9**, "FINISHED" plus one letter: held sideways, the card with the run's score starts where the
  ninth letter ends, and covers what comes after.
- **`timing` is 10**: past that a judgment runs under the box with the score.
- **`loadedWithDrums` and `drumsOnly` are cut off upright in English too**, so they have the English's length. The
  drums come last on the line, where the cut falls first.
- **No budget**: what wraps (`time`, `pressPlay`), and names, tips and notices.

## Builds, chunk lists, sizes

I made the store contents and all contents, once each, on the head, and `assert-bundle.mjs` passed on both
(`logs/final/builds.log`, `bundles/store`, `bundles/all`). Main's side is `base/db01a7400/{store,all}`. **The other
four are the pull request's**: without Cloud, the two store binaries and the web's `build:e2e` with its seven asserts.
No Cloud word moved, no page of Drum Night's or Piano Night's loads a file of mine at first paint, and `vite.config.ts`,
`store-contents.mjs`, `assert-bundle.mjs` and `cloud-words.mjs` are untouched.

| | main db01a7400 | this branch | |
| --- | ---: | ---: | ---: |
| native main chunk, store contents | 4,593,343 | 4,597,747 | +4,404 bytes |
| the whole store bundle | 15,834,179 | 15,838,583 | +4,404 |
| native main chunk, all contents | 4,600,322 | 4,604,733 | +4,411 |

The same files on both sides (275 and 279), none new, none gone, and no other file changed size
(`logs/final/chunks-compared.log`; the lists are `store-chunks.txt` and `all-chunks.txt` beside it).

**No web page's first paint but the website's own app grows.** On main's web build of dfe33512e, my files are in the
main chunk of `index.html` and its five doors, and `gp-import.ts` is in a chunk those pages load with it
(`logs/web-pages-with.log`). Drum Night, Piano Night and Guitar Night load none of them at first paint. Drum Night's import worker
loads its own copy of the importer when a file is chosen, which grows by 86 bytes for the class. So I made no web
build and raised no ceiling.

## Screenshots

PENDING

## Gates

On the final tree, bb31248b3, each with its log in `logs/final/`:

| Gate | Exit | |
| --- | ---: | --- |
| root typecheck | 0 | `typecheck.log` |
| ESLint and prettier over the changed files | 0, 0 | |
| `vitest related` over the changed files | 0 | 29 files, 371 tests |
| my pins, on the commit before the move and on the head | 0, 0 | 4 files, 63 tests each |
| `src/lib/i18n` (the budgets of the root's modules) | 0 | 9 files, 151 tests |
| the tests that read sources as text | 0 | 63 files, 1,233 tests |
| `test:scripts` | 0 | 410 tests |
| the app's catalogs test | 0 | 4 tests |
| English diff | 0 | above |
| `gen-agent-index --check`, `git diff --check` | 0, 0 | |
| layers, over the 21 changed files; `scan-added` | 0, 0 | 0 new, 0 gone; nothing found |
| store contents and all contents, each with `assert-bundle.mjs` | 0, 0 | above |
| the metrics' cheap counts (`metrics-cheap.mjs`) | | the 11 counts it collects equal the baseline; it does not collect complexity and cycles |
| complexity and import cycles, over my files alone, on main and on the head (`tools/complexity-both.sh`) | 0, 0 | the same two functions over 15 on both sides (the canvas's 135 and 135, the page's 45 and 21); no cycle more, none less |

**Left to the pull request's own checks**: the root's whole lint and format, `metrics:check` as a whole, the app's
whole `pnpm check`, `pr:validate`, and the four other builds.

## An existing test I edited, and why

**`src/tests/guitar-mode-hud-dock.test.ts`**, one line. It reads `GuitarPage.tsx` as text and looked for
`noteQuiz: '`, `earTraining: '` and `transcriptionTrainer: '` in the page's table of names. It looks for
`GUITAR_MODES.hud('noteQuiz')` and the other two now: the same three names, where they are read. No other existing
test changed.

## Decisions where the brief left a choice

1. **Two modules, not one**: the room, and its practice modes. They are read by different screens, their rows are
   measured apart, and a translator needs a different note for each.
2. **A chord of the key is one message per quality** (`chordChoice`), where the plan had getters over `CHORD_TYPES`:
   the word and the root stand in one phrase, and the word has to agree in other languages.
3. **Transcribe's and Progressions' text buttons have words of their own** (`playAudio`, `pauseAudio`, `stopAudio`,
   `stop`), though the bar has Play, Pause and Stop. The bar's are names of symbols with room to spare. These are
   drawn in a full row and need another budget.
4. **The refusal of an empty tab is known by a class**, so that the page can say it in the app's language while Guitar
   Night, the Lab and the worker keep the text they pass on.
5. **The scales' names are written here again**, though Sing has four of them: `src/components` may not read a
   feature's module. The translator note says a scale has one name in both rooms.
6. **"Find {note}" and "Found!" moved**, though the app does not come to them today. The code draws them, and only the
   defect below keeps the mode from getting there.

## For part 3, and what else a later part reads from mine

- **Part 3's panels stand inside my page** (the tuner, riffs, drums, devices and the 3D view). My walks mock the
  first three and the 3D stage, and none opens the devices, so a word of theirs in English fails nothing of mine.
- **`GUITAR_ROOM.sound`, `.view` and `.views`** are the page's chips. "Fretboard" there is a view's name; part 3's
  "Neck" is a switch.
- **`GUITAR_MODES.modeName('tuner')` and `('riffTracker')`** are the names in the list of modes. The panels write
  "Tuner" and "Riff Tracker" over themselves again: say in the note that they are the same names.
- **`src/pages/guitar-page.fixture.ts`** makes a Guitar context for the page in any state
  (`guitarAt`, `practicing(mode, state)`, `tabOf`, `finishedRun`), and
  `src/components/guitar/guitar-fretboard-canvas.fixture.ts` a canvas whose words can be read frame by frame.
- **`NoPlayableTracksError`** is there for Guitar Night and the Lab when they move (phase 8).

## Findings for the Spanish glossary

`tools/glossary-check.mjs` holds 150 likely words against the budgets: the glossary's words where it has a row, Sing's
where that room says the same, and the sixth Spanish's own (`feat/native-v1-i18n-es-6`: Piano, the shared bar, the song
picker, a run's score). 129 fit (`logs/glossary-check.log`).

**The glossary's word, or the sixth Spanish's, does not fit:**

| Slot | Budget | Too long | What fits |
| --- | ---: | --- | --- |
| `GUITAR_MODES.score`, four modes | 14 | "Puntuación: {score}", 19 | "Puntos {score}", 14, as Piano's canvas has it |
| `skip`, one word for Melody's row and Call and response's, held to Melody's | 4 | "Omitir", 6 | nothing |
| `playAudio` | 4 | "Reproducir", 10 | "Oír", as the song picker has it |
| `pauseAudio` | 5 | "Pausar", 6 | "Pausa" |
| `stopAudio` | 4 | "Parar", 5 | "Fin" (my guess) |
| `loop` | 7 | "En bucle", 8 | "Bucle" |
| `noLoop` | 7 | "Sin bucle", 9 | "Una vez", as Piano's play mode has it |
| `found` | 17 | "{n}/{all} halladas", 18 | "{n} de {all}" |
| `newPhrase` | 10 | "Nueva frase", 11 | "Otra frase" |
| `echoDone` | 12 | "Eco terminado", 13 | "Eco hecho" |
| `GUITAR_ROOM.finished` | 9 | "COMPLETADA", 10 | "TERMINADA" |

`skip`, `playAudio`, `pauseAudio`, `stopAudio`, `loop`, `noLoop` and `newPhrase` stand in the two rows that wrapping
would free (the second thing to know, above): with it "Omitir", "Reproducir", "Pausar", "Parar", "Sin bucle", "Nueva
frase" and "Longitud" all fit whole.

**Guesses of mine that do not fit**, where there is no row: "Llamada y respuesta" in the list of modes (19 of 18),
"¡Tu turno! Repite la llamada" (28 of 25), "Posición de {shape}" (19 of 18), "Transcribir" as Transcribe's label (11 of
10), "Longitud" (8 of 6), "Encuentra cada {note} en el mástil" (34 of 30; "Busca cada {note} en el mástil" is 30).
`drumsOnly` has 75: "Importada: {song}. {n} partes de batería, que esta vista de tono no reproduce", in the song
picker's words, is 77.

**Terms with no row**: fret, neck, fretboard, tab (a song written down), a pitched part and a drum part (the song picker
says "pista melódica" and "batería"), jam, riff, tuner, call and response, to improvise, a CAGED shape and its position,
difficulty, to transcribe, notes per second, and the four judgments PERFECT, GREAT, GOOD, MISS (the glossary keeps
`fallo` from Merc and from a drill's answers, and the sixth Spanish has "Fallos: {missed}" on Piano's canvas).

## For phase 6: numbers, dates and lists

- A number with its sign and no message: `{pct}%` in the run's score, the share of right answers in Ear training
  (`GuitarPage.tsx`), `{combo}x` on the canvas.
- Numbers written with `toFixed`, so with a point: `time` ("1.4s / 30.0s"), `speed` ("1.00x"), `density` ("2.7 n/s").
- A sign or a unit inside a message: `timeLeft` ("12s"), `time`, `speed`, `density`.
- Two numbers joined by a stroke: `found`, `noteOf`, `echoed`. Two counts joined by "; ": `loadedWithDrums`.
- Scores and counts are plain digits, with no mark for thousands.

## Notes for the next move

In CONVENTIONS section 9, each beside its topic: a word a stylesheet hides at every width where it stands; the words
on a text button apart from the bar's symbols; an error class for a text other screens still draw; what stays on a
canvas for some frames keeps its kind.

Worth knowing beyond them:

- **`src/lib/i18n/catalogs.test.ts` holds the root's modules to their budgets, the app's catalogs test only the
  app's.** A budget too small for its English passes the second.
- **Drive every mode to every state in the built app, not only in a test.** The fixtures of a component test reach
  states the app cannot, which is how the first defect below came to light.
- PENDING-NOTES

## What is left for the next part

Nothing of this part's seven files. Part 3 has the rest of the room: `Tab3DHud`, `GuitarRiffTracker`,
`DrumMachinePanel`, `GuitarTuner`, `AudioDeviceSettings`, `NavGizmo`, `GuitarSignalFlow`, `Tab3DInputMonitor`,
`GuitarTab3DView` and `Canvas2dTabRenderer`. `InteractiveGuitarFretboardCanvas.tsx` draws only names of notes.

## Noticed and left alone

**Defects on main** (none is in `BUGS.md`):

- **The Sing mode never hears a note.** It waits for `result.midi` (`SingToFretboardState.ts:56`), and the detector's
  `detect` gives none (`packages/pitch-engine/src/pitch-detector.ts:269`). On a steady A3 it answers
  `{"frequency":220.0,"clarity":0.9999,"noteName":"A","octave":3,"cents":0}`. In the built app, with a microphone that
  plays that note, the row said "Sing a note..." for 400 frames with the microphone open.
- **"Load Audio" does nothing until the app has made a sound.** `loadAudio` returns when there is no audio context yet
  (`TranscriptionTrainerState.ts:112`), without a word, so a recording chosen first is dropped.
- **A round of the Note quiz cannot be finished as its row says.** The row counts places ("2/8 found",
  `GuitarPage.tsx:702`), the round counts different pitches (`NoteLocatorQuiz.tsx:36`) and ends at three or four of
  them. The next round starts inside the end of the last one (`GuitarContext.tsx:233`), so the bonus of 100 for a
  whole round is never given.
- **The neck marks its open strings upside down** (`InteractiveGuitarFretboardCanvas.tsx:307`, `up-neck.png`). The top
  string, the high e, is marked "E2", the B string "A2", and the lowest "E4". The names on the frets are right.

**The layout at 390 px, in English, the same on main:**

- **Melody's row is over-full** (`shots/after/up-melody-turn.png`). "Your turn! Play the melody" stands on three
  lines, "Score: 0" on two, and the list of lengths is squeezed to a sliver with no word in it. While the app plays it
  reads "3 note".
- **Transcribe's row with a recording loaded** runs 12 px past its end: "No Loop" is cut by the edge, and "Notes: 0"
  stands on two lines (`up-transcribe-loaded.png`).
- **Adaptive Jam's** name and its notes per second go on two lines from the third chord of its history on, or the
  second when the chords' names are long (`logs/jam-row.log`).
- **The rows of CAGED, Progressions and Sing lose their top border** under the dock's scrolling body
  (`up-caged.png`).
- **In Explore and Jam four lists share the row**, so the scale's list cuts "Harmonic Minor" to "Harmonic Mi"
  (`up-neck-minor.png`), and the other long names with it.
- **A judgment on the first string flies up behind the control bar** (`up-run-missed.png`).
- **The hint that the microphone is off** runs past its own pill and the right edge as a run starts, as part 1 saw in
  Piano.

**Others:**

- The stylesheet writes a progression's name in capitals ("I-V-VI-IV" for "I-V-vi-IV", `guitar-practice.css:1121`),
  and in these numerals a small letter means a minor chord.
- **The chord list has two faults** (`ChordSelector.tsx`). It builds its triads over a scale whose table ends with the
  octave as an eighth note (`scale-data.ts:82`), so the last chords can be wrong: C major's VII reads "B Major", and A
  harmonic minor's VI "F Diminished". And its options have only the chord's quality as their value, so several share
  one: I picked "III (E Minor)" and the list showed "II (D Minor)" (`up-neck-chord.png`).
- The lists over the neck, Difficulty, Length and the speed slider have no accessible name: their labels are not tied
  to them.
- English slips on main, kept word for word: "1 drum part preserved; this pitch view cannot play them", and "0 drum
  parts preserved" for a tab whose parts hold no note. None of my messages says "1 notes".

## Housekeeping

PENDING
