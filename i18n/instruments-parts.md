# Phase 4d, Piano and Guitar: the parts

The English move of the native Piano and Guitar rooms (the app's Piano and Guitar tabs), split into three
parts of one pull request each. Builders follow
`/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md` in full; this file adds each part's
files and notes. Where this file and the code differ, the code is the truth.

Names: worktree `/home/user/wt/i18n-instruments-<n>`, branch `feat/native-v1-i18n-instruments-<n>`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-instruments-<n>/`. Ports are the lead's.

## What this split stands on

- **Base.** `origin/main` at `76c7ceab0` (#1557). I ran the survey's counter again on that tree and walked
  every string literal, template and JSX text of each file. I read the sources; I ran no build and no test.
- **The survey's 758 strings are mostly not copy.** About 218 are General MIDI names (data), about 120 are a
  MIDI parser's and a validator's error details, 13 belong to a door only the web opens, and 21 belong to
  Karaoke. About 480 are left, and three parts hold them.
- **Read, not moved again**: the song bar, its list and its track picker (`midi-picker.messages.ts`), the
  loop buttons, grip and steppers (`control-bar.messages.ts`), `loop-rail.messages.ts`, the microphone hints
  (`src/features/mic-feedback/`), the screens' titles (`screen-titles.messages.ts`).
- **`DesktopHint.tsx` dropped out of the native count**: Sing and Piano now draw it under
  `IS_NATIVE_BUILD ? null`, or in a branch the native app does not reach.
- **No part touches** `src/features/ear-lab/` or `src/lib/ear/`, and none needs one changed.

**Which screens draw what, natively**

- Both rooms open in place as tabs. The Night rooms are web pages: every "Piano Night", "Guitar Night" and
  "Piano Room" link sits under `IS_NATIVE_BUILD ? null`. Those words (11 in Piano, 9 in Guitar) stay where
  they are.
- **Piano upright** (width up to 768 px) draws `PianoMobileStage`. **Piano on a phone held sideways, or on a
  tablet,** draws the desktop tree: the song bar, `PianoControlBar`, the sheet music view. The iPhone may
  turn (`ios-orientations.test.ts`), and at 844 px it is past the breakpoint, so those words need shots at
  844 x 390 too.
- **Guitar** draws one tree at every width; narrow screens put its bar's controls in an options sheet. Every
  mode, the 3D view, the tuner and the device panel can be reached on a phone.
- MIDI keyboard controls are drawn only where the web view offers Web MIDI (Android).

## The parts at a glance

| Part | Name | Files | Counted (survey +mine) | To move, about | Built with values | Depends on | Can run beside |
| ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| 1 | Piano, the two control bars, the sheet view, the MIDI status | 12 | 149 +17 = 166 | 164 | about 14 | nothing | 3 |
| 2 | Guitar: the page and its practice modes | 7 | 130 +33 = 163 | 163 | about 25 | 1 | 3 |
| 3 | Guitar: the 3D view, the tuner, riffs, drums and devices | 10 | 123 +27 = 150 | 150 | about 10 | nothing | 1, 2 |

Totals: 29 files, 479 counted. With the plan's 15 percent on top, no part passes 191.

## Recommended order

1. **Parts 1 and 3 first, side by side.** They share no file.
2. **Then 2**, which reads part 1's run score and microphone sentence. It may run beside 3.

## Shared files each part touches

| Shared file | 1 | 2 | 3 |
| --- | --- | --- | --- |
| `apps/mercurypitch/scripts/assert-bundle.mjs` | | | |
| `apps/mercurypitch/scripts/bundle-languages.test.mjs` | | | |
| `apps/mercurypitch/vite.config.ts` | | | |
| `src/components/shared/midi-picker.messages.ts` | adds the picker's status lines | reads | |
| `src/tests/practice-selector-aria.test.tsx` | reads `PianoControlBar.tsx` as text: point it at the messages | | |
| `src/tests/piano-night-link.test.ts`, `src/tests/room-door-chips.test.ts` | read the web's Night links: must pass unchanged | the second reads `GuitarPage.tsx` too | |
| `src/tests/guitar-mode-hud-dock.test.ts` | | reads the mode labels in `GuitarPage.tsx` | |
| `docs/agent/CONVENTIONS.md`, `MISTAKES.md` | yes | yes | yes |
| `docs/agent/INDEX.md` | regenerate | regenerate | regenerate |

Piano and Guitar are behind no build switch, `assert-bundle.mjs` names no word of theirs, and they hold **no
Cloud word**.

**Message ids** (none taken on main): part 1 `i18n:instrument-bar`, `i18n:run-score`, `i18n:piano-room`,
`i18n:sheet-music`; part 2 `i18n:guitar-room`, `i18n:guitar-modes`; part 3 `i18n:guitar-3d`,
`i18n:guitar-tools`.

---

## Part 1: Piano, the two control bars, the sheet view, the MIDI status

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/components/mobile/PianoMobileStage.tsx` | 39 | +4 | the upright phone; 8 web-only words stay |
| `src/pages/PianoPage.tsx` | 13 | +1 | 3 web-only words stay |
| `src/components/piano/PianoControlBar.tsx` | 32 | +2 | sideways and tablet only |
| `src/components/guitar/GuitarControlBar.tsx` | 21 | +1 | the same words as Piano's bar |
| `src/components/FallingNotesCanvas.tsx` | 5 | +4 | canvas text; 1,361 lines |
| `src/features/falling-notes/useFallingNotesController.ts` | 2 | | one of the two is never drawn |
| `src/lib/use-midi-song-picker.ts` | 8 | +5 | Sing draws it too |
| `src/features/piano-project/import-piano-project-for-legacy.ts` | 4 | | three sentences a singer can see |
| `src/components/SheetMusicView.tsx` | 17 | | from the survey's phase 6 |
| `src/components/SheetViewToggle.tsx` | 5 | | from the survey's phase 6 |
| `src/components/PracticeViewToolbar.tsx` | 2 | | from the survey's phase 6 |
| `src/components/mobile/Scrubber.tsx` | 1 | | Sing and Karaoke draw it too |

**Depends on:** nothing. **Runs beside:** 3.

**Notes for the builder**

- **One module for both bars.** `PianoControlBar` and `GuitarControlBar` say the same twenty or so words
  ("Play", "Pause", "Resume", "Stop", "Toggle MIDI keyboard", "BPM slider", "More controls"). Put them in
  `instrument-bar.messages.ts` once. Read `CONTROL_BAR` for a word only where the English is the same.
- **The run score** ("Pitch Perfect!" to "Keep Practicing!", "Complete", "Run score", "{n} notes · Max
  Combo: {combo}x") is written twice, in `PianoPage` and `GuitarPage`. It goes in `run-score.messages.ts`
  here; part 2 reads it. The 3D view's own grades differ in case ("Pitch perfect!"): they are part 3's.
- "Microphone unavailable. Check permissions or the selected input device." appears in `PianoPage`,
  `PianoMobileStage` and `GuitarPage`: one message, in `instrument-bar.messages.ts`.
- **The picker's status lines** belong in `midi-picker.messages.ts`, whose note already explains "to score"
  and "backing". "Loaded: {song}, scoring "{track}" ({n} notes)" with and without " + {n} backing notes" is
  two whole messages. "Select a song..." is not the list's "Select a Song": two messages. Sing draws these
  lines too, so take one Sing shot.
- **"Import failed: {reason}" and "Track choice not saved: {reason}"** show an error object as text, class
  name included ("PianoProjectImportError: ..."). Move the sentence round it. The three plain sentences in
  `persistenceFailureMessage` ("The Piano project was not saved because device storage is full.") are
  messages read when the error is built. The parser's own details stay in English (see "Left out").
- **Canvas text** in `FallingNotesCanvas`: "Score: {n}" at the left, "{n}x Combo!" in the center, "{hit}/{n}
  Miss: {n}" and "Get Ready..." or "Paused" at the right, all on one 48 px band with nothing measured. At
  390 px each has about a third of the width: write that budget down. "Select a song to start practicing" is
  one line of 18 px centered on the canvas, with no wrap. "Bar {n}" labels a bar line.
- "Tempo {n} BPM", "Volume {n}%", "Zoom {n}%", "Cycles ({n}/{m})" are option row labels: whole messages, the
  number formatted in code.
- "On-screen piano" (`sourceName` in the controller) and "Unknown MIDI input" (`web-midi-input-port.ts`)
  stay. The first is drawn nowhere. The second is a fallback for a MIDI device with no name, and its file is
  on the first paint of `piano-night.html` (375 KB ceiling), which does not carry the language layer.
- `SheetMusicView.tsx` is a lazy chunk that Piano (sideways and tablet), the Karaoke room's melody notes and
  the web's Compose draw. Its hints ("Click a bar to jump · drag to scrub") speak of a mouse; leave the
  English. Compose's hints are not drawn natively but are in the file: move them with it.
- `src/tests/practice-selector-aria.test.tsx` reads `PianoControlBar.tsx` for `role="radiogroup"
  aria-label="Play mode"`. Point it at the messages module, or test the drawn control.
- `src/tests/zen-ear-clock.test.ts` reads the web's stage, not `Scrubber.tsx`: nothing to do.
- Short strings such as `'fn'`, `'once'`, `'repeat'` and `'info'` in these files are ids.

## Part 2: Guitar: the page and its practice modes

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/pages/GuitarPage.tsx` | 95 | +24 | 1,300 lines; 9 web-only words stay |
| `src/components/guitar/KeyScaleSelector.tsx` | 15 | | thirteen scales |
| `src/components/guitar/GuitarFretboardModeTabs.tsx` | 13 | +1 | thirteen modes |
| `src/lib/guitar/chord-utils.ts` | 4 | | from the survey's phase 6 |
| `src/components/guitar/ChordSelector.tsx` | 2 | | |
| `src/components/guitar/GuitarFretboardCanvas.tsx` | 1 | +7 | canvas text; **792 lines** |
| `src/lib/tab/gp-import.ts` | 0 | +1 | the sentence a tab with no notes shows |

**Depends on:** 1 (the run score, the microphone sentence). **Runs beside:** 3.

**Notes for the builder**

- **A mode has two names**: the select's ("Melody", "Sing", "CAGED") and the collapsed row's on a phone
  ("Melody transcription", "Sing to fretboard", "CAGED shapes"). Write them as two `select`s by mode, side by
  side, and say where each stands.
- **`guitar-mode-hud-dock.test.ts`** wants `GUITAR_MODE_HUD_LABELS` in `GuitarPage.tsx` with lines that start
  `noteQuiz: '`, `earTraining: '` and `transcriptionTrainer: '`. After the move those quotes are gone: point
  the three checks at the messages module and keep the constant's name.
- Sentences broken by an element: "Find all **{note}** on the neck" (`withSlots`), "{found}/{all} found",
  "Note {n}/{m}", "Echo: {n}/{m}". "Find {note}", "Score: {n}", "Streak: {n}", "Found: {n}", "Notes: {n}",
  "Chord: {chord}", "{shape} Position" and "Speed: {rate}x" are whole messages, not a label and a number.
- **The Guitar Pro status line** glues "part" or "parts" and an optional "; 2 drum parts preserved": a
  `plural` for the pitched parts and one for the drum parts, and two whole sentences round them. Pin 0, 1 and
  2 of each.
- `setGpStatus(err.message)` draws whatever was thrown. "No playable tracks found in this tab." is plain copy
  thrown by `gp-import.ts`, which Drum Night's import worker also loads: do not bring the language layer into
  that worker. Give the error a class or a code there and draw the message on the page. AlphaTab's own errors
  and `GpSongProjectionLimitError` (Drum Night alone sets the limit) stay.
- `ChordSelector` draws "II (D Minor)": roman numeral, note name and quality. The numeral and the note stay;
  the quality is a `select` by chord type. `CHORD_TYPES` is a module-scope table read for its intervals too:
  make the four labels getters, and leave the symbols ("Maj7", "Sus4").
- `KeyScaleSelector`'s names overlap with Sing's (`sing-options.messages.ts`), which says "Minor (Natural)".
  Read Sing's for "Major", "Harmonic Minor" and "Melodic Minor" only if the import does not pull Sing's
  module into the Guitar chunk; otherwise write the thirteen here as one `select` with a note that they must
  match Sing's.
- The chord progressions ("I-V-vi-IV") and the CAGED shape letters are data.
- **`GuitarFretboardCanvas.tsx` sits eight lines under the 800-line ratchet.** An import and a table of
  getters fit if you count them; do not reformat anything else.
- Canvas text there: "PERFECT", "GREAT", "GOOD", "MISS" fly up from the play line in 16 px monospace bold;
  "GET READY", "PAUSED", "FINISHED" are one centered line, 32 px monospace on a phone, unmeasured (about 18
  characters at 390 px); "Score: {n}" under it. Budget each and note that capitals are the design.
- "0.8 n/s" (notes per second) and "3.2s / 10.0s" are a number and a unit: a message each, digits from code.

## Part 3: Guitar: the 3D view, the tuner, riffs, drums and devices

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/features/guitar-tab-3d/ui/Tab3DHud.tsx` | 40 | +6 | |
| `src/components/guitar/GuitarRiffTracker.tsx` | 20 | +6 | |
| `src/components/guitar/DrumMachinePanel.tsx` | 16 | +8 | |
| `src/components/guitar/GuitarTuner.tsx` | 13 | +5 | |
| `src/components/guitar/AudioDeviceSettings.tsx` | 10 | | |
| `src/features/guitar-tab-3d/ui/NavGizmo.tsx` | 7 | | |
| `src/components/guitar/GuitarSignalFlow.tsx` | 6 | +1 | |
| `src/features/guitar-tab-3d/ui/Tab3DInputMonitor.tsx` | 6 | | |
| `src/features/guitar-tab-3d/GuitarTab3DView.tsx` | 5 | | 701 lines |
| `src/features/guitar-tab-3d/renderer/canvas2d/Canvas2dTabRenderer.ts` | 0 | +1 | "NOW" on the play line |

**Depends on:** nothing. **Runs beside:** 1, 2.

**Notes for the builder**

- **The web's Guitar Night draws the 3D view too** (`GuitarNightStage.tsx`, lazily, through
  `Guitar3DStage`). That page already carries the language layer. Run its tests and look at it once.
- The HUD's chips are tight: "Names", "Neck", "Axes", "Loop", "Mic", "Signal", "Ramp", "Speed", "Shift" at a
  phone's width, in a bar that wraps. Measure the row at 390 px. The note must say what each switches: "Neck"
  is the flat fretboard under the view, "Ramp" the practice loop that speeds up each pass, "Shift" the
  transposition in semitones.
- "A" and "B" on the loop buttons and on the canvas are the loop's ends. `CONTROL_BAR`'s note keeps the
  letters: keep them here and add no message for them.
- **Drum lane names** ("Kick", "HH C", "Tom M") sit in a narrow column in `DrumMachinePanel`: measure it and
  give each a budget. `Test {drum}` and `{drum} step {n}` are accessible names built from them: a `select`
  by drum for the whole phrase would triple the work, so use a value and say in the note that the name
  stands alone, as a label does.
- Tuner: "In Tune", "Close", "Sharp", "Flat" sit beside an icon. "Close" means nearly in tune, not the verb:
  say so. The presets "Standard" and "½ Step Down" are copy, "Drop D", "Open G" and "DADGAD" are names of
  tunings kept as they are. `Standard` is also the option's value, which
  the code compares: keep the value, translate the label.
- `GuitarSignalFlow`: `MODE_LABEL` is a module-scope table ("Audio in", "MIDI", "Keys").
- Riff Tracker: "Recorded ({n} notes)" and "{n} pts" are messages with numbers (`plural` with `other` alone,
  since the English has one form). The placeholder "e.g. E4, G4, A4 or 64, 67, 69" is what the parser takes:
  only "e.g." and "or" are words. `src/tests/riff-tracker.test.ts` reads the state, not these words.
- `GuitarTab3DView`'s five strings are its accessible names and instructions; the keys in "Use the arrow
  keys to orbit the view, Shift plus the arrow keys to pan..." are words in a sentence here.
- `recording-history-rail.ts` ("NOW · You played", "History") is drawn only for Guitar Night's recorder:
  leave it.
- No test covers `NavGizmo`, `AudioDeviceSettings`, `GuitarTuner` or `Tab3DInputMonitor`: pin their words in
  a new test before you move them.

---

## Left out of every part

- **General MIDI names: data** (question 1): `src/lib/midi-song.ts` (128), `src/lib/percussion.ts` (47),
  `src/lib/tab/gp-percussion.ts` (47). With them the names a song is saved with when its file has none:
  "Drums", "General MIDI Drum Kit", "Unknown Instrument", "Track {n}", "Imported MIDI", in
  `midi-song-from-project.ts` (4), `gp-to-midi-song.ts` (4) and `project-to-midi-song.ts` (3).
- **Error details**: `parse-midi-project.ts` (73) and `piano-project.ts` (35 and about 50 field paths),
  `piano-project-import-client.ts` (1). A phone can show one of them after "Import failed:", and only for a
  damaged file opened in Piano; Guitar and Sing answer such a file with "No notes found in MIDI file"
  (question 2).
- **Web only**: `InstrumentRoomDoor.tsx` (11) and `room-preference.ts` (2), since the native app never asks
  which room to open; every Night link; `recording-history-rail.ts` (2); `DesktopHint.tsx`.
- **Moved to phase 4c**: `src/components/mobile/KaraokeMoreSheet.tsx` (21).
- **Never drawn**: "On-screen piano" (`useFallingNotesController.ts`).

## For the lead

1. **General MIDI names.** A player sees an instrument's name in one place natively: the track picker's
   second line ("Acoustic Grand Piano · 312 notes") and, for a track with no name of its own, as the track's
   name in the song bar. The **percussion** names are never drawn natively; Drum Night, Guitar Night and the
   Studio draw them. The instrument names are also **stored** with every imported song and **matched in
   English** by `midi-program-family.ts` (guitar, bass) for older songs. I recommend they stay data in this
   move. If the owner wants them translated, phase 6 can translate at the picker, by the track's
   `sourceProgram` number, and leave what is stored alone.
2. **The MIDI parser's sentences** ("MIDI PPQ must be greater than zero.") as the reason after "Import
   failed:". I recommend they stay English: a technical detail for a damaged file. A later change could map
   the few codes a person can act on (file too large, no notes, timed out) to messages.
3. **`SheetMusicView`, `SheetViewToggle`, `PracticeViewToolbar` and `guitar/chord-utils.ts`** come from the
   survey's phase 6 because a phone draws them in these rooms. Take them off phase 6's list.

## The lead's answers (21 Dec)

1. General MIDI and percussion names stay data in this move.
2. The parser's own details stay English; the sentence round one moves.
3. The four files are part 1's and part 2's here, off phase 6's list.

The shared rules are in `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-4cde.md`.
