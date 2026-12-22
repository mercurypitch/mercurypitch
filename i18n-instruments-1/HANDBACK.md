# Phase 4d, instruments part 1: Piano, the two control bars, the sheet view and the MIDI status: hand-back

Branch `feat/native-v1-i18n-instruments-1`, worktree `/home/user/wt/i18n-instruments-1`, rebased onto
origin/main **dfe33512e** (#1577). Head **048c57699**, 8 commits, aetheris007 author and committer of each,
no trailers, nothing pushed.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-instruments-1/`. In the logs, `base` is main at dfe33512e (the
shared builds) and `mine` is this branch.

**Where it stands.** The move is finished: code, pins, walks, budgets, notes, two builds and the pictures. Five
checks did not run, or not to the end: the root's `pnpm check`, `metrics:check`, the app's `pnpm check`, the app's
whole test suite and `pr:validate`. They were waiting in the queue when you asked for the hand-back, and I stopped
them. Under Gates they are "left to the pull request", with what did run of the first.

**One paragraph is not as you read it**: what holds a walk to its whole module (under "Pseudo-language walks"). The
file said that `neverAsked` holds every walk. It holds five of the eight modules; the mutants alone prove the others.

**Three things to know first**

1. **The Spanish has nothing to follow.** No key was added to, changed in or removed from a module that was on
   main. All eight modules are new, with 110 keys and 128 English strings.
2. **The picker's status lines are not in `midi-picker.messages.ts`**, where the plan wanted them. A hook in
   `src/lib` writes them, and nothing under `src/lib` may import from `src/components` (the layering ratchet).
   A new key there would also have broken its Spanish catalog's typecheck. They are in
   `src/lib/midi-picker-status.messages.ts`, beside the hook.
3. **The app's Sing room draws none of my words.** The plan has the status line there too, but only the website's
   Sing page draws it, and its seek bar on a phone. The app's Sing room opens the same list and track picker,
   whose words were on main already.

## Commits, oldest first

| Commit | What |
| --- | --- |
| b1ddd7869 | test(i18n): Pin the English of the Piano room, the control bars and the sheet view |
| bb21f326b | feat(i18n): Move the Piano and Guitar control bars' English into one module |
| 21a82df9a | feat(i18n): Move the Piano room's English and a finished run's score |
| 7ffb402cc | feat(i18n): Move the song picker's status and why an import was not kept |
| 037da4241 | feat(i18n): Move the sheet view, the two views of a song and the seek bar |
| fecde4b4b | test(i18n): Walk the Piano room, the bars and the sheet view in the pseudo-language |
| abfa3c942 | feat(i18n): Measure the room each word has in the Piano room, the song bar and the sheet view |
| 048c57699 | docs(i18n): Say how two rooms share a bar's words, and how a standing line and a canvas are walked |

## What moved, file by file

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/components/shared/control-bar/instrument-bar.messages.ts` (`INSTRUMENT_BAR`, `i18n:instrument-bar`) | 24 | 24 |
| `src/components/shared/run-score.messages.ts` (`RUN_SCORE`, `i18n:run-score`) | 4 | 8 |
| `src/components/piano/piano-room.messages.ts` (`PIANO_ROOM`, `i18n:piano-room`) | 40 | 40 |
| `src/lib/midi-picker-status.messages.ts` (`MIDI_PICKER_STATUS`, `i18n:midi-picker-status`) | 12 | 12 |
| `src/features/piano-project/piano-project-import.messages.ts` (`PIANO_PROJECT_IMPORT`, `i18n:piano-project-import`) | 3 | 3 |
| `src/components/sheet-music.messages.ts` (`SHEET_MUSIC`, `i18n:sheet-music`) | 19 | 33 |
| `src/components/practice-view.messages.ts` (`PRACTICE_VIEW`, `i18n:practice-view`) | 7 | 7 |
| `src/components/mobile/scrubber.messages.ts` (`SCRUBBER`, `i18n:scrubber`) | 1 | 1 |

(A plural's forms and a select's cases counted one by one: `tools/count-keys.mjs`.)

- **`PianoControlBar.tsx`, `GuitarControlBar.tsx`**: every name and tip reads `INSTRUMENT_BAR`. The word of the
  button that opens the extra controls was written twice in each file, for its name and its tip: it is
  `moreName()` once.
- **`PianoPage.tsx`**: the notices, the drop zone, the name over the canvas and "Preparing notation…" read
  `PIANO_ROOM`, the microphone's notice `INSTRUMENT_BAR.micUnavailable`. The readout of a finished run reads
  `RUN_SCORE`, and its table of grades is gone: `runGrade(percent)` and `runFacts(notes, maxCombo)`
  (`src/components/shared/run-score-copy.ts`) pick the words, so part 2 has them too.
- **`PianoMobileStage.tsx`**: the chips, the buttons, the options sheet and the track picker's hint. The tempo
  chip and the option labels were a word and a number side by side in JSX or in a template: each is one message
  now ("{bpm} BPM · {zoom}%", "Tempo {bpm} BPM", "Cycles ({cycle}/{cycles})"). A word the bar has too (Play,
  Pause, Zoom in, "MIDI input device") is the bar's message.
- **`FallingNotesCanvas.tsx`**: what the canvas writes (score, combo, hits, the count-in, the pause, the bars, a
  song not chosen) and what it is to a screen reader. Each frame reads its messages, so the next frame follows
  a change of language.
- **`useFallingNotesController.ts`**: the notice for a choice of tracks that was not kept.
- **`use-midi-song-picker.ts`**: ten places wrote the status line, each with values of its own, into a signal
  that held a string, so the line would have kept the language it was said in. The signal holds what says it
  now: `say(() => MIDI_PICKER_STATUS.loaded(notes, { song, track }))`. `importStatus()` still gives a string, so
  no reader changed. "Loaded" with a backing and without are two whole messages.
- **`import-piano-project-for-legacy.ts`**: the three sentences a player can see, read as the error is built.
- **`SheetMusicView.tsx`**: the heading, the hints, the two modes and what stands where a score cannot. The
  scale in the heading was the id with its hyphens taken out: it is a `select` with a case for each scale of
  the app and for the two a library melody has besides, and a scale the singer built keeps its own name. Why
  there is no score was kept as a sentence: it is kept as the reason now, and read where it is drawn.
- **`SheetViewToggle.tsx`, `PracticeViewToolbar.tsx`, `Scrubber.tsx`**: their words, one for one.

### Left in English, on purpose

`tools/left-in-english.mjs` lists every literal of the twelve files that reads as English
(`logs/left-in-english.log`). What is left:

- **Only the website draws it** (behind `IS_NATIVE_BUILD ? null`), so it waits for phase 8: `PianoPage.tsx`
  267, 270, 275 and `PianoMobileStage.tsx` 151, 154, 157, 270, 271, 278, 280, 284 (the doors to Piano Night),
  and `PianoMobileStage.tsx` 463, the desktop hint.
- **No screen draws it** (your decision 4): "On-screen piano" (`useFallingNotesController.ts:44`), the name of an
  input source that no component reads; "Piano project import was cancelled."
  (`import-piano-project-for-legacy.ts:61`), whose `AbortError` the picker drops, since the import it belongs to
  is no longer the current one; "The imported Piano project has an invalid creation time." (76), since the importer
  writes that time itself and its project is validated before it gets there; "A Piano compatibility song needs a
  pitched score track." (118), since both callers hold a song that is loaded, with the track it scores.
- "[FallingNotes] Failed to persist backing-track selection:" (`useFallingNotesController.ts:92`) goes to the
  console.
- "Unknown MIDI input" (`web-midi-input-port.ts`), as the plan says: a fallback for a keyboard with no name, in a
  file on Piano Night's first paint.
- Signs and numbers with no word: "♪", "−", "+", "100%", "0.5×", "1/5".

## Pin tests (commit b1ddd7869, untouched since)

Nine files, 73 tests. Run in a copy of the commit itself, before any English moved, and in a copy of the head:
9 files and 73 tests passed on both, exit 0 (`logs/pins-before-after.log`; the script first compares each
copy's `src` with its commit, blob for blob).

| File | Tests | Holds |
| --- | ---: | --- |
| `src/components/shared/control-bar/instrument-bar-english.test.tsx` | 10 | every name and tip of both bars, at rest, playing, paused, on repeat, with a keyboard, open |
| `src/components/mobile/piano-mobile-stage-english.test.tsx` | 9 | the phone's chips, buttons, options and track picker, and the microphone's notice |
| `src/pages/piano-page-english.test.tsx` | 17 | the page round the canvas, a dropped file, and a run's readout at each edge of each grade |
| `src/components/falling-notes-canvas-english.test.tsx` | 9 | every text the canvas is asked to write, with where it stands, and its names |
| `src/features/falling-notes/falling-notes-notice-english.test.ts` | 1 | the notice for a choice not kept |
| `src/lib/use-midi-song-picker-english.test.ts` | 10 | each line of the status, and the song bar with no song |
| `src/features/piano-project/piano-project-import-english.test.ts` | 4 | the three sentences, for the song and for its tracks |
| `src/components/sheet-music-view-english.test.tsx` | 12 | the heading for every scale, the hints, the modes, and each line in the place of the staff |
| `src/components/practice-view-english.test.tsx` | 1 | the two views, their words and tips |

They share `src/tests/helpers/said-in.ts`, which lists what a screen says (texts, names, tips, descriptions and
spoken values). `readableCanvas()` in `src/components/falling-notes-canvas.fixture.ts` gives jsdom's canvases a
context that keeps each `fillText`.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` on the head: **exit 0, "the static English held"**, 108
static strings the same on both sides (`logs/english-diff-head.log`). It passed no phrase by the one or two word
rule. It lists nine strings built with values, all of which read the same once drawn:

| Only at the fork | Only at the head | Pin |
| --- | --- | --- |
| `{} notes · Max Combo:{}{}x` (`PianoPage.tsx:218`) | `{} notes · Max Combo: {}x` | `piano-page-english.test.tsx`: "names itself, then says the share, a grade, the notes and the longest combo", "writes one note and none as it writes any number of them" |
| `Loaded: {}, scoring "{}" ({} notes){}` and `+ {} backing notes` (`use-midi-song-picker.ts:189` and `190`) | `Loaded: {}, scoring "{}" ({} notes)`, `Loaded: {}, scoring "{}" ({}) + {}`, `{} backing notes` | `use-midi-song-picker-english.test.ts`: "names the song, the track it scores and its notes", "counts the notes of the tracks that play along" |
| none (a number, " BPM ·", a space and a number in JSX, `PianoMobileStage.tsx:113`) | `{} BPM · {}%` | `piano-mobile-stage-english.test.tsx`: "at rest, from the tempo chip to the options button" |
| none (the scale's id with its hyphens taken out, `SheetMusicView.tsx:94`) | `{} pentatonic` | `sheet-music-view-english.test.tsx`: "names a library melody's scale, and a scale the app does not know" |

It also lists 27 strings written several times at the fork and once at the head ("Play": 5 and 1). The table is
in the log.

## Pseudo-language walks (commit fecde4b4b)

Eight files, one beside each module's reader. Each opens its screen in English, changes to the pseudo-language
with the screen open, and sweeps texts, names, tips, descriptions and spoken values for a plain letter
(`plainIn`, new in `src/tests/helpers/plain-letters.ts`, with a test of its own).

**What holds a walk to its whole module.** For five modules it is `neverAsked`, which fails on a message no state
came to: `INSTRUMENT_BAR` (all but `micUnavailable`, which the page's and the stage's walks say), `RUN_SCORE`,
`MIDI_PICKER_STATUS`, `SHEET_MUSIC`, `PRACTICE_VIEW`. The other three have no such line in the tests: `PIANO_ROOM`
is read by four files, so no one walk sees all of it, and the import's three sentences and the seek bar's one are
rows of a table. For those the proof is the mutants below: each of their 44 keys, put back in English, fails a
walk. A key added to `PIANO_ROOM` later without a walk would not fail by itself.

**The walks can fail.** `tools/walk-mutants.mjs` puts one message at a time back into the code as plain English,
at each of the 162 places that read one, in a copy of the tree, and runs that file's walk. The first run missed
three. One was a type and not a read (`SheetMusicView.tsx:71`). The other two were real gaps, both in the
picker's walk, which has the two states now: "Select a song..." once the chosen song is gone, and "No notes
found in MIDI file" from the picker's own reader. Run again over the picker's 14 places: all 14 fail the walk
(`logs/walk-mutants-1.log`, `-2.log`).

## Budgets, and how they were measured (commit abfa3c942)

Characters as written, placeholders included, measured in a store-contents build: at 390 by 844, and at 844 by 390
between the insets of a phone with a notch for what a phone held upright does not draw. A slot's width over the
wider of an English and a Spanish sample's average advance in its own font. The comment over each `BUDGETS` has
the font, the width and what the placeholders add back. Numbers: `logs/measure-390.json`, `-844.json`,
`-more.json` (`tools/measure-piano.mjs`, `tools/measure-guitar-line.mjs`). `npx vitest run src/lib/i18n` holds
the English to them.

Four to know about:

- **The song bar's status line is 336 px on a phone held upright**, because the Guitar room draws the bar there
  too, and 728 px sideways. Upright, a song's name of thirty letters already cuts the English off, so `loaded`
  (45), `loadedWithBacking` (55) and `drumsOnly` (80) have the English's own length, no more.
- **The canvas's score has the English's own length (14)**: with four digits it comes within 12 px of a combo of
  two at 390 px.
- **A run's readout is 226 px a line in the Guitar room** and 230 in Piano's: the smaller counts, since one
  module serves both.
- **No budget**: Compose's four words in the sheet view (`clickToAdd`, `clickToScrub`, `edit`, `scrub`), which only
  the website draws, and names for a screen reader.

## Builds, chunk lists, sizes

I made the store contents and all contents, once each, on the head, and `assert-bundle.mjs` passed on both
(`logs/final/`, `bundles/store`, `bundles/all`). Main's side is `base/dfe33512e/{store,all}`. **The other four are
the pull request's**: without Cloud, the two store binaries and the web's `build:e2e` with its seven asserts. No
Cloud word moved, and none of the four files that change every build did.

| | main dfe33512e | this branch | |
| --- | ---: | ---: | ---: |
| native main chunk, store contents | 4,572,680 | 4,578,755 | +6,075 bytes |
| `SheetMusicView` (a lazy chunk) | 1,149,599 | 1,151,023 | +1,424 |
| `import-piano-project-for-legacy` (a lazy chunk) | 16,843 | 17,004 | +161 |
| the whole store bundle | 15,806,739 | 15,814,403 | +7,664 |
| native main chunk, all contents | 4,579,660 | 4,585,741 | +6,081 |

The same files on both sides (276 and 280), none new and none gone. Beside these, three chunks (store) and five (all)
changed by 5 or 6 bytes each: the short names they share with the main chunk (`logs/chunks-store.txt`,
`logs/chunks-all.txt`).

**No web page's first paint but the website's own app grows.** On main's web build of dfe33512e, nine of my
twelve files are in the main chunk of `index.html` and its five doors, `Scrubber.tsx` is in the mixer's chunk they
load with it, and the sheet view and the import are on no first paint (`tools/web-pages-with.mjs`,
`logs/web-pages-with.log`). Those six pages carry the layer already and are at 4,519 KB of 5,400. Piano Night, Drum
Night, the Karaoke pages, the lessons and the mirror load none of my files, so I made no web build and raised no
ceiling.

## Screenshots

`tools/shots-piano.mjs`: a phone held upright (390 by 844) and sideways (844 by 390), with the same clock, MIDI
keyboard, files and storage for each build, and every request to another host refused.

- **Before and after, native**: main's store-contents build of dfe33512e (`shots/base-native`) against mine
  (`shots/mine-native`). **56 shots, 0 pixels different** (`logs/compare-shots.log`), and in the same 56 no text,
  name, tip, description, spoken value or canvas text differs (`logs/compare-said.log`). They are 55 different
  pictures: `up-options-keyboard` came out the same as `up-options-repeat`.
- **What they reach**: Piano upright (at rest, options, songs, tracks, a song loaded, the count-in, a run playing,
  paused and finished, the microphone open and refused); Piano sideways (the bar at rest, open and on repeat, the
  sheet view with each line that stands for a staff, a run, all five grades, three minor scales, each reason an
  import was not kept, the drop zone, an import's tracks, loaded, drums only and failed); the Guitar bar and its
  status line both ways; and Sing's song list, tracks and loaded room.
- **Four lines of the sheet view are behind the app's dock** on a phone held sideways: "Preparing notation",
  "Notation unavailable" and the line under each. Two shots hide the dock to show them (`side-sheet-waits-font-bare`,
  `side-sheet-waits-none-bare`). The sweep's own two hid nothing, so I shot that step again in all three builds
  (`logs/shots-sheet-again.log`): the lines can be read in them now, and are the same before and after.
- **In no shot, neither drawn nor said: 29 of the 128 strings.** Component tests show them. (`logs/pseudo-exact.log`
  matches whole messages by their brackets; names and tips are in the shots' word logs, since no picture shows them.)
  - The app does not come to them here: `PIANO_ROOM.pickSong` and `.selectSong` and `MIDI_PICKER_STATUS.selectSong`
    (the room loads a melody as it opens), `.choosePitched` and `.drumsNotScored` (the picker's buttons are disabled
    there), `PIANO_PROJECT_IMPORT.invalid`, `SHEET_MUSIC.empty`, `.emptyHow` and `.notDrawn`; `.ownScale` and eleven
    scales of `.keyName` (Sing's options offer major and three minors); and Compose's seven words, which only the
    website draws.
  - The app comes to one, and I did not shoot it: `MIDI_PICKER_STATUS.loaded`, a song with nothing to play along.
    The shots' song has backings, so they show `loadedWithBacking`. It takes a file of one track.
- **Pseudo-language**, my all-contents build (`shots/mine-pseudo`): 55 of the same shots, all but the lowest grade's.
  **Nothing of mine is in plain English** (`logs/pseudo-mine.log`). Its seven matches are names of melodies ("C Major
  Scale"), the file's own track "Melody", and two strings of others: "Audio input/output devices"
  (`GuitarPage.tsx:472`, part 2) and Sing's notice `Loaded "canon" (8 notes)` (`App.tsx:2629`, in the shared parts'
  plan).
- **One thing to see there**: upright, the score runs into the combo (`up-run-playing`), because the pseudo-language
  is so much longer than the English. In a translation the budgets of the two (14 and 17) keep them apart.

## Gates

All on 048c57699. Exit codes: `logs/gates/exit-codes.txt`; each gate's output is beside it.

| Gate | Result |
| --- | --- |
| `gen-agent-index.mjs --check` | exit 0 |
| `i18n-english-diff.mjs origin/main HEAD` | exit 0 |
| `git diff --check origin/main...HEAD` | exit 0 |
| `vitest run src/lib/i18n` | exit 0: 9 files, 145 tests |
| the seven tests that read source text or the catalogs | exit 0: 50 tests |
| the app's `src/i18n-catalogs.test.ts` | exit 0: 4 tests |
| `pnpm run test:scripts` | exit 0: 410 tests |
| `vitest related` over every changed file | **exit 1, then exit 0** on the same tree: 63 files and 640 tests passed both times (below) |
| store contents: build, `assert-bundle.mjs` | exit 0, exit 0 |
| all contents: build, `assert-bundle.mjs` | exit 0, exit 0 |
| `prettier --check` over my 48 source files and the two notes | exit 0 |
| the root's `pnpm check` | **not finished: left to the pull request** (below) |
| `metrics:check` | **did not run: left to the pull request** |
| the app's `pnpm check` | **did not run: left to the pull request** |
| the app's whole Vitest suite | **did not run: left to the pull request** (it was to follow the app's check) |
| `pr:validate` | **did not run: left to the pull request** |

`pr-gate.yml` runs all five: a change under `src/` turns on the root's jobs and the app's.

- **What ran of the root's `pnpm check`** (`logs/gates/root-check-parts/`): the typecheck, exit 0, and ESLint over
  three of the four parts of `src`, exit 0 each, with 11 warnings, none in a file of mine. They hold 44 of my 48
  source files. The fourth part ran out of its 5 GB heap (134) and was waiting to go again with 8 GB. Of mine it
  holds `src/tests/helpers/plain-letters.ts` and its test, `src/tests/helpers/said-in.ts` and
  `src/tests/practice-selector-aria.test.tsx`: no final lint has read those four.
- **The first `vitest related`** counted three errors beside its tests (`root-vitest-related.first.log`), each
  `EnvironmentTeardownError: Closing rpc while "onUserConsoleLog" was pending`, in `StemMixer.causes.test.tsx`:
  Vitest closed the worker while the test's console lines were still on their way. None of the lines printed goes
  through a file of mine, and the test passes alone on the pins' commit and on the head. I did not look for it on
  main. If a shard of the pull request ends 1 that way, it is this.

## An existing test I edited, and why

**`src/tests/practice-selector-aria.test.tsx`** read `PianoControlBar.tsx` as text and wanted
`role="radiogroup" aria-label="Play mode"` in it, which the move ended. Its Piano half draws the bar now,
finds the group by its name, presses "Repeat loop" and checks which button is checked. That is more than it held
before. The half that reads `SingingControlBar.tsx`, a file of the website, still reads the source. No other
existing test changed.

## Decisions where the brief left a choice

1. **The status lines have a module of their own** (above, the second thing to know).
2. **The import's three sentences have a module of their own** in the lazy chunk that builds the error, and keep
   the language of the moment the error was built: they are a reason inside another sentence, and what failed
   does not change. The sentence round them follows the language.
3. **A run's grades are cases of one `select`** (`perfect`, `excellent`, `good`, `okay`, `practice`), picked by
   `runGrade(percent)`, so the edges (90, 80, 65, 50) stand in one place.
4. **Piano's options sheet has its own words**, though Sing's sheet says some of the same ("Speed", "Tempo"). The
   two rooms are separate, and a word measured in one sheet's row need not fit the other's. The translator note
   says to write them alike. The same holds for `SHEET_MUSIC.keyName` beside `SING_ROOM.keyName`.
5. **"Volume" is a name in the bar and "Volume {volume}%" a row in the options**: two messages, one of each room's.
6. **What a parser says after "Import failed:" stays English** (your answer 2), its class name included
   ("PianoProjectImportError: ...").

## For part 2 (Guitar), and what else a later part reads from mine

- **The run score** (`GuitarPage.tsx`, about 1251 to 1288): `RUN_SCORE.name`, `RUN_SCORE.complete`,
  `runGrade(percent)` and `runFacts(notes, maxCombo)`. The page keeps no grades of its own. "Play Again" and
  "Close" under it are Guitar's: Piano's readout has neither. My line budgets are the Guitar card's.
- **The microphone's notice** (`GuitarPage.tsx:115`): `INSTRUMENT_BAR.micUnavailable`.
- **The bar is done**: `GuitarControlBar.tsx` reads `INSTRUMENT_BAR`, "Toggle your played notes" included.
- **The status line** under the song bar is done for the MIDI side. `extraStatus` (the Guitar Pro lines) is part
  2's. It is a second line in the same 336 px, so its budget is 62 drawn (`midi-picker-status.messages.ts`).
- **`GuitarPage.tsx:1019`** "Drop MIDI or Guitar Pro to load" is its own sentence. Piano's is `PIANO_ROOM.dropMidi`.
- **For any part that walks a canvas**: `readableCanvas()` in `src/components/falling-notes-canvas.fixture.ts`,
  and `plainIn` in `src/tests/helpers/plain-letters.ts`.
- **Karaoke** draws `SheetMusicView` in the studio and `Scrubber` in the room: both are done. `src/stores/
  saved-midi-songs-store.ts` ("Browser storage is full…") is not mine and still English.
- **The website** (phase 8): "Preparing notation…", "Drop MIDI to load as melody" and "Drop a .mid or .midi file to
  load it as a melody." in `App.tsx`, "Microphone unavailable" in the mixer and the jam, and a second set of
  grades in `App.tsx:2865` and `practice-engine.ts:687`.

## Findings for the Spanish glossary

Measured in the slots themselves with the glossary's words (`tools/glossary-check.mjs`,
`logs/glossary-check.log`); a word with no row is my own guess.

**A word that does not fit:**

| Slot | Budget | The glossary's word | What fits |
| --- | ---: | --- | --- |
| the canvas's score, `score` | 14 | "Puntos: {score}" is 15 and 124.5 of 121 px, "Puntuación: {score}" 19 and 165.6 px | "{score} puntos": 14, 116.7 px |
| the canvas's combo, `combo` | 17 | no row. "¡Combo {combo}x!" is 16 but 121.1 of 121 px, "¡Combo de {combo}!" and "¡{combo} seguidas!" are 18 | "Combo {combo}x", without the signs |
| hits and misses, `hits` | 31 | "Sin acertar" makes 36 and up to 138.8 of 116 px, "Perdidas" 33 and 127.2 px | "Fallos" fits to the character (31, 110.6 px), but `fallo` is on the banned list. "Aciertos: {hit}/{total}" fits (23) and leaves the misses out |
| the status line, `loaded` | 45 | "Cargada: «{song}», se puntúa la pista «{track}» ({n} notas)" is 59 | "Cargada: {song}, puntúa «{track}» ({n} notas)": 45, as wide as the English |
| `loadedWithBacking` | 55 | the same, longer | "Cargada: {song}, puntúa «{track}» ({notes}) + {backing}": 55. "{n} de acompañamiento" (21) keeps `backingNotes` short |
| `drumsOnly` | 80 | "Las baterías se conservan, pero esta vista de tonos no puede tocarlas" makes 88 | "Importada: {song}. Solo trae batería, y esta vista de tonos no puede tocarla": 76 |

Everything else I tried fits.

**Terms with no row**: combo, MIDI keyboard, MIDI input, note labels and "Labels", notation, live score and
readable score, pitch lanes, playhead, staff, to scrub and to seek, cycles, play mode, once, zoom, Display,
Input, Complete, a run on an instrument, the five grades ("Pitch Perfect!" to "Keep Practicing!"), "Get
Ready...", "Drop MIDI to load".

**One more for whoever writes it**: the phone's button draws `PIANO_ROOM.labels` and its name is
`INSTRUMENT_BAR.toggleNoteLabels`. Voice control finds a button by the word it shows, so the name should hold that
word in Spanish too.

## For phase 6: numbers, dates and lists

- A number with its sign and no message: `{zoomPercent}%` in the bar, `{pct}%` in the readout, the speeds "0.5x"
  in the bar and "0.5×" in the options, the cycles "2/4" in the bar, the times "0:05".
- A percent sign or an "x" inside a message: `tempoChip`, `volume`, `zoom` (Spanish writes "100 %"), `combo` and
  `facts` ("12x").
- Two numbers joined by a stroke inside a message: `hits` ("37/40") and `cycles` ("2/4"). Two counts joined by
  "+": `loadedWithBacking`.

## Notes for the next move

In CONVENTIONS section 9, each beside its topic: how the two rooms share the bar's words and the run score; that a
module lives where its reader may import it; a status line many places write, kept as a function; a lazy module
that reads its messages once; `plainIn`; words drawn on a canvas. In MISTAKES: "Wait for a state's whole English
line before a walk changes the language".

Worth knowing beyond them:

- **A walk that waits for "not empty" can pass on the state before.** The picker's walk did, until it waited for
  the whole English line.
- **Playwright's `page.clock` makes a run repeatable**: the page's clock stands still between two steps, so a combo
  of four or a count-in is the same picture every time (`tools/shots-piano.mjs`).

## What is left for the next part

Nothing of this part's twelve files. What the parts after it take from here is under "For part 2".

## Noticed and left alone

- **"Parsing..." stands under the song bar while the track picker is open**, and after it is closed without a song.
  Main does the same: `use-midi-song-picker.ts` says it and opens the picker without a new line.
- **On a phone held sideways the sheet view takes no safe area.** `.practice-sheet-surface` (`src/styles/app.css:1149`)
  has none, so its heading's icon (17 to 47 px) lies under a notch. The dock covers the view's lower half there:
  "Preparing notation", "Notation unavailable" and the line under each are behind it.
- **The Guitar room's English status line is cut off** on a phone held upright ("Imported: drums. Drum parts are
  preserved, but this pitch view..." needs 414 of 336 px). Held sideways, with a song of several tracks loaded, the
  canvas covers the line.
- **A song imported in Piano is not in Piano's list of songs afterwards**: the list reads the older store, and Piano
  keeps a project.
- "1 notes", as the English has it on main.
- The phone's track picker says "the track you play against" and the wider screen's "the track you play against
  (falling notes)".
- The hint that the microphone is off runs past the right edge of a 390 px screen in Piano.
- `docs/agent/INDEX.md` lists `src/pages/piano-page.fixture.ts` among the pages, because its generator takes every
  file in `src/pages` that is no test.

## Housekeeping

- The worktree is clean at 048c57699. Nothing is pushed. All eight commits are signed.
- Stopped, each by its own task or PID: the four jobs in the queue (the app's test suite went with the app's
  check), and the preview servers on 5480, 5481 and 5482. The browsers ended with their scripts. No process of mine
  is left, and ports 5480 to 5484 are closed.
- Main is at 0ffdc6496 now (#1578, #1579), and I did not rebase. A trial merge has no conflict; both sides changed
  `CONVENTIONS.md` and `MISTAKES.md`. The gates above were on dfe33512e.
- `tmp/tree` and `tmp/tree-pins` are copies of the source for the pins and the mutants, and can go.
