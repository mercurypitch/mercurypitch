# Phase 4a in parts: the Sing room and Merc's nine exercises

Read with the brief, `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md`. The lead
says which part is yours and gives your ports.

## What this split stands on

- The code as it is on `origin/main` at `4ce0edd6d` (18 Dec 2026, "Move the Account and sign-in
  English into messages (#1548)").
- **All 122 files the survey lists are where it found them, and none has moved yet.** None has a
  `*.messages.ts` beside it and none imports `src/lib/i18n`. Nothing is dropped for having moved.
  First note, the ninth exercise, moved in phase 1. The nine rooms' names moved in phase 2
  (`apps/mercurypitch/src/shell/screen-titles.messages.ts`): read them, never move them again.
- The survey is older than main (#1538 took the dashes out since), so a line may read a little
  differently from its row. Counts are the survey's, file by file.
- **"+n" is mine:** a line the survey's count skipped, nearly always a template string such as
  `` `Best ${n} of ${m}` `` or `` `Leap ${i} of ${n}` ``. I found about 45 of them in these folders,
  so the survey runs low here. A file marked **(new)** holds only such lines and is not in the
  survey's list.
- **"not copy"** marks a string the survey counted that a singer never reads: a name passed to a
  thrown error, a media query, a CSS transition, a log reason, or a dev-only fixture. Check it, then
  leave it.
- Each part is at most about 260 strings once the 15 percent the plan allows on the counts is added.

## The parts at a glance

| Part | Name | Files | Strings (survey, +mine) | To move, about | Depends on | Can run beside |
|---|---|---:|---:|---:|---|---|
| 1 | Room kit, demo words and the exercise menu | 23 | 70 +11 = 81 | 79 | nothing | 2, 6, 7 |
| 2 | The Sing room, its take card, the mic and the practice session | 23 | 184 +8 = 192 | 192 | nothing | any part |
| 3 | Pitch rooms: Long note and Echo | 15 | 137 +3 = 140 | 129 | 1 | 2, 4, 5, 6, 7 |
| 4 | Warm-ups: the Warm-up, Lip roll and Ng slides | 18 | 123 +5 = 128 | 111 | 1; best after 3 | 2, 3, 5, 6, 7 |
| 5 | Ear rooms: Home note, Leap and Harmony | 32 | 171 +20 = 191 | 178 | 1 | 2, 3, 4, 6, 7 |
| 6 | The web's drill library (check first) | 8 | 206 | 0 to 206 | a device check | any part |
| 7 | The Zen stage and its catalogue (check first) | 7 | 184 | 0 to 184 | a device check | any part |
| none | The tour coach: never shown natively | 5 | 17 | 0 | | |

Survey total: 70 + 184 + 137 + 123 + 171 + 206 + 184 + 17 = 1,092 strings in 122 files. Parts 1
to 5 are what a phone shows for certain: about 690 strings to move. Parts 6 and 7 are files the
static walk reaches but no native screen showed me (see their sections).

**What "depends on 1" means.** A room imports the kit: `RoomControls` (Again, Done, the
microphone's failures), `LevelControl` (the level sheet), `mic-state.ts` ("Listening. Tap to
stop"), the demo kit's words (the "?" card, "How it works") and the glide core. A room that moves
before the kit would sweep the kit's words as English, and would make its own messages for words
the kit owns ("Opening the microphone", "Your turn"). With part 1 on main, a room reads the kit's
messages and its sweep is clean.

## Recommended order

**Run parts 1 and 2 first, side by side.** They share no source file. Of the shared files only
part 1 touches `assert-bundle.mjs` and `bundle-languages.test.mjs` (one Cloud-only word), and both
add their notes at the end of CONVENTIONS section 9 and MISTAKES, so the second to merge rebases
cleanly.

Then, two at a time:

1. Parts 1 and 2 start.
2. Part 1 merges: part 3 starts beside part 2. Long note and Echo are the picker's first two rooms.
3. Part 2 merges: part 5 starts beside part 3.
4. Part 3 merges: part 4 starts beside part 5. The Warm-up's path shows the result each stop hands
   back, Long note's and Echo's among them, so its sweep is clean once part 3 is on main.
5. Parts 6 and 7: decide first (see their sections). If they move at all, either can run beside
   anything.

Ear Lab (phase 4b) imports part 1's `RoomControls.tsx` and `mic-state.ts`, and part 2's
`MicLatencyWizard.tsx`. Start 4b after parts 1 and 2 merge, or have 4b leave those three files
alone.

## Shared files each part touches

Every part touches these, at the end of a section or by regeneration:

- `docs/agent/CONVENTIONS.md` section 9 and `docs/agent/MISTAKES.md`: notes go **at the end** of
  the section.
- `docs/agent/INDEX.md`: regenerated with `pnpm docs:index` when modules are added. On a rebase,
  regenerate it; do not merge it by hand.

Only some parts touch these:

| Shared file | Part 1 | Part 2 | Part 3 | Part 4 | Part 5 | Parts 6, 7 |
|---|---|---|---|---|---|---|
| `apps/mercurypitch/scripts/assert-bundle.mjs` | yes: the Ear rooms row's "Premium" as a Cloud surface; STAGE 2 markers from the catalogue to recheck | no | check only (markers) | yes: the path's padlock as a Cloud surface, and its marker `'Warm up with Premium'` (about line 888) | check only | no |
| `apps/mercurypitch/scripts/bundle-languages.test.mjs` | yes: one more Cloud surface, and the count in the label | no | no | yes: the same, one more | no | no |
| `apps/mercurypitch/vite.config.ts` side-effect-free lists | only if a messages module rides a switch and does not fold (phase 2's `more-community.messages.ts`) | the same | no | no | no | no |
| `scripts/i18n-english-diff.mjs` and its test | only if the diff cannot read a pattern of yours | the same | the same | the same | the same | the same |
| `scripts/assert-drum-night-bundle.mjs` | not expected: a walk of Drum Night's static imports reaches none of these files | not expected | not expected | not expected | not expected | not expected |

Rules for the "only if" rows: change `scripts/i18n-english-diff.mjs`, `src/lib/i18n/*` or
`vite.config.ts` in a commit of its own, and tell the lead before you push. Two parts running at
once must not both change one of them. Add test helpers in a new file beside
`src/tests/helpers/pseudo-sweep.ts` and `pseudo-rich.ts`, never by changing their exports.
Cloud-only words go in a `<surface>.cloud.messages.ts`, filed under
`carriedWith('PREMIUM_EXERCISES', 'KARAOKE_IMPORT')` as First note's are (CONVENTIONS section 9).
Their switch is `PREMIUM_GATE`, which is `PREMIUM_EXERCISES && KARAOKE_IMPORT`
(`src/lib/native-build.ts`).

---

## Part 1: Room kit, demo words and the exercise menu

Worktree `/home/user/wt/i18n-sing-1`, branch `feat/native-v1-i18n-sing-1`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-1/`.

Every room imports these files, and so do the Sing screen's row and picker. It is small on purpose:
three room parts wait for it.

| File | Strings |
|---|---:|
| `src/components/room-kit/RoomControls.tsx` | 7 |
| `src/components/room-kit/LevelControl.tsx` | 5 +1 (the pill's "Level: {name}") |
| `src/components/room-kit/mic-state.ts` | 3 |
| `src/components/room-kit/routine-stop.ts` | 2 +1 ("Warm-up {n} of {count}") |
| `src/components/room-kit/glide/GlideRoomScreen.tsx` | 2 |
| `src/components/room-kit/glide/glide-run.ts` | 1 +2 ("Best {n}%", and `countNear`'s "3 breaks near G3", a plural made by adding "s") |
| `src/components/room-kit/useExerciseCapture.ts` | 1, not copy ("Exercise", a name in a thrown error) |
| `src/components/room-kit/RoomPainting.tsx` | 1, not copy (a media query) |
| `src/components/demo-kit/demo-words.ts` | 13 |
| `src/features/premium-exercises/catalogue.ts` | 21 +1 ("{best} on {note}"); 9 of the 21 are room names |
| `src/features/premium-exercises/ExercisePicker.tsx` | 5 |
| `src/features/premium-exercises/ExerciseRow.tsx` | 3 |
| `src/features/premium-exercises/EarRoomsRow.tsx` | 2, of which 1 Cloud-only ("Premium", under `PREMIUM_GATE`) |
| `src/features/premium-exercises/EarMercRow.tsx` | 1 |
| `src/features/premium-exercises/lip-entry.ts` | 1 |
| `src/features/premium-exercises/ng-entry.ts` | 1 |
| `src/features/premium-exercises/warm-entry.ts` | 1 |
| `src/features/premium-exercises/echo-entry.ts` (new) | +1 ("Best {landed} of {notes}") |
| `src/features/premium-exercises/harmony-entry.ts` (new) | +1 |
| `src/features/premium-exercises/home-entry.ts` (new) | +1 |
| `src/features/premium-exercises/leap-entry.ts` (new) | +1 |
| `src/features/premium-exercises/first-entry.ts` (new) | +1 (First note's card line, left by phase 1) |
| `src/features/long-note/long-note-entry.ts` (new) | +1 ("Best {seconds} s"). It is the menu's line and part 3 leaves it alone |

**Total: 23 files, 81 strings (survey 70, +11), about 79 to move.** Survey words: 287.

- **Depends on:** nothing.
- **Runs beside:** 2, 6, 7. Not beside 3, 4 or 5, which wait for it.
- **Shared files:** `assert-bundle.mjs` and `bundle-languages.test.mjs` for the "Premium" tag. The
  rest as in the table.

Notes for the builder:

- The catalogue's nine names, and any other place these files name a room, read
  `screen-titles.messages.ts`. They are not new messages.
- The catalogue's lines are STAGE 2 markers in `assert-bundle.mjs`, for example
  `'Hold one note and fill the lantern with light'`. After the move they must still be found in a
  build with the exercises and absent from one without them. Run STAGE 2 before and after.
- `countNear` in `glide-run.ts` glues a room's noun ("break", "jump") to a count and an "s". The
  room's own whole message belongs to part 4 (`lip-run.ts`, `ng-run.ts`). Keep `countNear`'s
  present signature working for them and add the whole-message form beside it; part 4 switches
  over. Do the same for anything else a room file reads from the kit.
- "Your turn" is written in five places: `DEMO_WORDS.endTitle`, and a `YOUR_TURN` in each of
  `echo-`, `harmony-`, `home-note-` and `leap-controller-contract.ts`. Give the kit one message the
  rooms can read. Change only the kit; the rooms adopt it in their own parts.
  "Opening the microphone" and "Listening ... Tap to stop" are in the same position (mic-state,
  `GlideRoomScreen`, and the rooms).
- The picker's free-taste line comes from `src/lib/free-taste.ts`, which is phase 5's: leave it. So
  are the level names (Learning, Singer, Professional), which `LevelControl` reads from
  `settings-store`'s `getAccuracyTierInfo`, which is phase 6's.
- Onboarding (phase 1), Legend's take view (4e) and Ear Lab's Merc skin (4b) import
  `RoomControls`. Their own pseudo sweeps will see these words move. Run them.
- The web: the catalogue and picker feed the web's `RoomsStrip` and `web-room-list.ts`, and the kit
  draws every web room.

## Part 2: The Sing room, its take card, the mic and the practice session

Worktree `/home/user/wt/i18n-sing-2`, branch `feat/native-v1-i18n-sing-2`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-2/`.

| File | Strings |
|---|---:|
| `src/features/sing-room/SingRoomOptions.tsx` | 38 |
| `src/features/sing-room/SingRoomStage.tsx` | 15 |
| `src/features/sing-room/take-summary.ts` | 12 +1 ("held within {cents}") |
| `src/features/sing-room/SingTakeSheet.tsx` | 11 +1 (the card's "Sing · {room} · {date}, {from} to {to}") |
| `src/features/sing-room/SingRoomPicker.tsx` | 7 |
| `src/features/sing-room/hud-signals.ts` | 6 |
| `src/features/sing-room/SingRoomHud.tsx` | 6 |
| `src/features/sing-room/sing-glass.ts` | 5 |
| `src/features/sing-room/SingSongSheet.tsx` | 4 |
| `src/features/sing-room/SingTakesSheet.tsx` | 4 +2 (a row's line and its Remove label) |
| `src/features/sing-room/SingTrace.tsx` | 3 |
| `src/features/sing-room/sing-room-settings.ts` | 2 |
| `src/features/sing-room/take-list.ts` (new) | +3 ("{low} to {high}", "{range} touched", the row as a screen reader hears it) |
| `src/features/mic-feedback/MicLatencyWizard.tsx` | 30 |
| `src/features/mic-feedback/latency-route-copy.ts` | 10 +1 |
| `src/features/mic-feedback/signal-quality-advisor.ts` | 4 |
| `src/features/mic-feedback/useMicInsights.ts` | 3 |
| `src/features/mic-feedback/auto-calibrate.ts` | 2 |
| `src/features/mic-feedback/usePlaybackMicNudge.ts` | 2 |
| `src/features/practice-timer/PracticeTimerPill.tsx` | 8 |
| `src/features/playback/usePlaybackController.ts` | 6 |
| `src/features/session/useSessionSequencer.ts` | 3 |
| `src/stores/practice-session-store.ts` | 3 |

**Total: 23 files, 192 strings (survey 184, +8).** Survey words: 1,107.

- **Depends on:** nothing.
- **Runs beside:** any part.
- **Shared files:** CONVENTIONS, MISTAKES, INDEX. No Cloud-only words here.

Notes for the builder:

- **The take card** is `take-summary.ts`, `SingTakeSheet.tsx`, `SingTakesSheet.tsx` and
  `take-list.ts`. Durations, cents, dates and clock times stay formatted in code, each in a
  placeholder (brief point 6). A range is two note names: never translate them.
- The Sing screen draws part 1's exercise row and picker. While part 1 is not on main, your sweep
  meets their English. Scope the sweep to the room's own nodes, or name those words as part 1's
  and drop the exception when you rebase onto it.
- The options' Exercises section ("Exercises", "All exercises", "Open") sits in a
  `PREMIUM_EXERCISES` ternary. A shared surface's messages stay in every build (CONVENTIONS 9), so
  it needs no Cloud module.
- `MicLatencyWizard` also opens from Settings, Microphone (phase 3's `MicrophoneScreen.tsx`: do
  not edit it) and from Ear Lab (4b). `auto-calibrate.ts`'s notices show from the Microphone
  screen.
- The four App-level files (timer pill, playback controller, session sequencer, session store)
  are reached through `App.tsx`, which native renders. Check that each line shows on a phone. List
  any that does not in your hand-back under "What is left for the next part"; do not move it.
  "Skipping {n} items whose melodies were deleted." is a plural made by a ternary.

## Part 3: Pitch rooms: Long note and Echo

Worktree `/home/user/wt/i18n-sing-3`, branch `feat/native-v1-i18n-sing-3`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-3/`.

| File | Strings |
|---|---:|
| `src/features/long-note/merc-lines.ts` | 48 |
| `src/features/long-note/demo/demo-cues.ts` | 11 |
| `src/features/long-note/LongNoteRoom.tsx` | 10 +1 ("Start: hold {note}") |
| `src/features/long-note/LongNoteLevel.tsx` | 3 |
| `src/features/long-note/demo/demo-script.ts` | 4, not copy (the room's name in thrown errors) |
| `src/features/long-note/useLongNoteCapture.ts` | 1, not copy (the same) |
| `src/features/echo/merc-lines.ts` | 37 |
| `src/features/echo/demo/demo-cues.ts` | 7 |
| `src/features/echo/EchoRoom.tsx` | 6 +2 ("In time {n} of {m}", the result as a screen reader hears it) |
| `src/features/echo/EchoLevel.tsx` | 3 |
| `src/features/echo/echo-controller-contract.ts` | 1 (`YOUR_TURN`) |
| `src/features/echo/merc-sampler.ts` | 2, not copy (log reasons) |
| `src/features/echo/demo/demo-script.ts` | 2, not copy (a name in thrown errors) |
| `src/features/echo/top-light.ts` | 1, not copy (a CSS transition) |
| `src/features/echo/useEchoCapture.ts` | 1, not copy (a name in thrown errors) |

**Total: 15 files, 140 strings (survey 137, +3), about 129 to move.** Survey words: 933.

- **Depends on:** part 1.
- **Runs beside:** 2, 4, 5, 6, 7.
- **Shared files:** CONVENTIONS, MISTAKES, INDEX. In `assert-bundle.mjs`, check only: the markers
  `long-note-level` and `echo-level` are test ids.

Notes for the builder:

- Each room is whole here: its screen, its `merc-lines.ts` table, its level sheet (its help, with
  the demo the "?" opens), and its demo's tooltips. The dev fixtures
  (`long-note/fixture/`, `echo/fixture/`) import the lines; touch them only if an import breaks.
- Long note's `next(moment, note)` and its `STEADY_CLAIMS` rules (`room-kit/room-lines.ts`
  header). Echo's fields are a note, a note's place in the phrase, counts and the level's name. A
  note in a sentence is a `select` (brief point 4).
- Echo's sung "ooh" calls are music and stay as they are (brief point 2). Every line keeps its id
  and its recording.
- Each room hands the Warm-up its stop result ("{n} on pitch", "{seconds} s") through
  `routine-stop.ts`. Those words are yours; the Warm-up's path, part 4, shows them.
- Read the kit's messages for the microphone states and "Your turn", rather than making your own.

## Part 4: Warm-ups: the Warm-up, Lip roll and Ng slides

Worktree `/home/user/wt/i18n-sing-4`, branch `feat/native-v1-i18n-sing-4`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-4/`.

| File | Strings |
|---|---:|
| `src/features/warm-up/path-view.ts` | 27 +1 ("Next: {name}"), of which 2 Cloud-only (the padlock, under `PREMIUM_GATE`) |
| `src/features/warm-up/PathColumn.tsx` | 2, not copy (CSS transitions) |
| `src/features/warm-up/fixture/fixture-runs.ts` | 4, dev only |
| `src/features/warm-up/fixture/WarmUpFixture.tsx` | 1, dev only |
| `src/features/lip-roll/merc-lines.ts` | 28 |
| `src/features/lip-roll/demo/demo-cues.ts` | 6 |
| `src/features/lip-roll/LipRollRoom.tsx` | 5 |
| `src/features/lip-roll/lip-run.ts` | 1 +1 ("Tops {n} of {count}") |
| `src/features/lip-roll/useLipController.ts` (new) | +1 ("Wave {n} of {count}") |
| `src/features/lip-roll/useLipCapture.ts` | 1, not copy (a name in thrown errors) |
| `src/features/lip-roll/fixture/fixture-scenes.ts` | 4, dev only |
| `src/features/ng-slides/merc-lines.ts` | 27 |
| `src/features/ng-slides/demo/demo-cues.ts` | 6 |
| `src/features/ng-slides/NgSlidesRoom.tsx` | 5 |
| `src/features/ng-slides/ng-run.ts` | 1 +1 ("Tops {n} of {count}") |
| `src/features/ng-slides/useNgController.ts` (new) | +1 ("Slide {n} of {count}") |
| `src/features/ng-slides/useNgCapture.ts` | 1, not copy |
| `src/features/ng-slides/fixture/fixture-scenes.ts` | 4, dev only |

**Total: 18 files, 128 strings (survey 123, +5), about 111 to move.** Survey words: 948.

- **Depends on:** part 1 (the glide core, `routine-stop.ts`, the level sheet). It is best started
  after part 3 merges, so the path's sweep sees Long note's and Echo's stop results moved.
- **Runs beside:** 2, 3, 5, 6, 7.
- **Shared files:** `assert-bundle.mjs` and `bundle-languages.test.mjs` for the padlock (part 1 will
  have added one Cloud surface before you: rebase over it), and CONVENTIONS, MISTAKES, INDEX.

Notes for the builder:

- **Cloud-only:** `PATH_WORDS.premium` ("Warm up with Premium") and `PATH_WORDS.freeUsed` ("You've
  used your free warm-up.") are getters under `PREMIUM_GATE`. They go in a
  `.cloud.messages.ts`, and STAGE 2's marker `'Warm up with Premium'` in `assert-bundle.mjs`
  (about line 888) must still pass.
- The path's room names (`ROOM_NAMES`: Lip roll, Ng slides, Long note, Echo, First note) read
  `screen-titles.messages.ts`.
- `WARM_UP_LEVEL_LINES` and the web's `LEVEL_LINES_WITHOUT_FIRST_NOTE` are both shown (the second
  on the web's plan). Lip roll's and Ng slides' level lines sit in their room files and are STAGE
  2 markers, for example Ng slides' `'Quick slides, close to the line, and no notes in the breaths'`.
- Switch `lip-run.ts` and `ng-run.ts` to the whole-message form of `countNear` that part 1 added
  ("{count} breaks near {note}" as one plural message per room).
- Lip roll and Ng slides share the glide core (`room-kit/glide/`, part 1's), so keep them in step:
  the same shape of messages for waves and slides.
- The fixtures are dev only (`import.meta.env.DEV` in `apps/mercurypitch/src/main.tsx`). Touch
  them only if an import breaks.

## Part 5: Ear rooms: Home note, Leap and Harmony

Worktree `/home/user/wt/i18n-sing-5`, branch `feat/native-v1-i18n-sing-5`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-5/`.

| File | Strings |
|---|---:|
| `src/features/harmony/merc-lines.ts` | 23 |
| `src/features/harmony/HarmonyRoom.tsx` | 13 +2 ("Line {n} of {m}. ...", the result as a screen reader hears it) |
| `src/features/harmony/HarmonyWays.tsx` | 13 +1 ("How to sing it: {way}") |
| `src/features/harmony/HarmonyResult.tsx` | 8 +2 (the task's label, a row as a screen reader hears it) |
| `src/features/harmony/demo/demo-cues.ts` | 5 |
| `src/features/harmony/HarmonyLevel.tsx` | 3 |
| `src/features/harmony/harmony-run.ts` | 2 +1 ("{n} of {m} notes {where}") |
| `src/features/harmony/useHarmonyController.ts` | 2 +3 ("Line {n} of {m}" twice, "It was {note}"); of the 2, "Harmony" is not copy |
| `src/features/harmony/harmony-rules.ts` | 2 |
| `src/features/harmony/harmony-controller-contract.ts` | 1 (`YOUR_TURN`) |
| `src/features/harmony/demo/demo-script.ts` | 1, not copy |
| `src/features/leap/merc-lines.ts` | 20 |
| `src/features/leap/leap-rules.ts` | 12, of which 6 are song titles that stay (see below) |
| `src/features/leap/LeapRoom.tsx` | 6 +2 ("Leap {n} of {m}. ...", the result as a screen reader hears it) |
| `src/features/leap/LeapResult.tsx` | 5 +1 ("The leap: {name}, {state}") |
| `src/features/leap/demo/demo-cues.ts` | 5 |
| `src/features/leap/LeapLevel.tsx` | 3 |
| `src/features/leap/leap-run.ts` | 1 |
| `src/features/leap/useLeapController.ts` | 1 +3 ("Leap {n} of {m}" twice, "It was {note}"); the 1 ("Leap") is not copy |
| `src/features/leap/leap-controller-contract.ts` | 1 (`YOUR_TURN`) |
| `src/features/leap/demo/demo-script.ts` | 1, not copy |
| `src/features/home-note/merc-lines.ts` | 16 |
| `src/features/home-note/HomeNoteRoom.tsx` | 8 +1 (the result as a screen reader hears it) |
| `src/features/home-note/home-note-lamps.ts` | 5 +1 ("The band's chords: {list}") |
| `src/features/home-note/demo/demo-cues.ts` | 5 |
| `src/features/home-note/HomeNoteLevel.tsx` | 3 |
| `src/features/home-note/HomeNoteLamps.tsx` | 1 |
| `src/features/home-note/home-note-run.ts` | 1 |
| `src/features/home-note/useHomeNoteController.ts` | 1 +3 ("Key {n} of {m}", "Home: {note}", "Home was {note}"); the 1 ("Home note") is not copy |
| `src/features/home-note/home-note-controller-contract.ts` | 1 (`YOUR_TURN`) |
| `src/features/home-note/harbour-layout.ts` | 1, not copy (a media query) |
| `src/features/home-note/demo/demo-script.ts` | 1, not copy |

**Total: 32 files, 191 strings (survey 171, +20), about 178 to move** (7 not copy, 6 song titles that stay). Survey words: 1,207.

- **Depends on:** part 1.
- **Runs beside:** 2, 3, 4, 6, 7.
- **Shared files:** CONVENTIONS, MISTAKES, INDEX. No Cloud-only words here.

Notes for the builder:

- The three rooms are built alike: rounds counted as "{n} of {m}" (a `plural` with `other` alone),
  a note in a sentence (a `select`), and a result whose rows a screen reader hears built from parts
  (`HarmonyResult`, `LeapResult`, `home-note-lamps.ts`). Settle the shape once and use it in all
  three.
- Interval names ("minor third", "A third above", "a third away") and chord degrees ("the one",
  "the four") end up inside sentences. Each sentence is a whole message.
- Leap's song titles in `leap-rules.ts` ("Here Comes the Bride", "Twinkle, Twinkle, Little Star",
  "My Bonnie Lies over the Ocean", and their short forms) are data, and stay as they are (plan
  section 3).
- Read the kit's "Your turn" and microphone messages; the three `YOUR_TURN` constants are yours to
  switch.

## Part 6: The web's drill library (check first)

Worktree `/home/user/wt/i18n-sing-6`, branch `feat/native-v1-i18n-sing-6`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-6/`.

| File | Strings |
|---|---:|
| `src/features/exercises/ExerciseMenu.tsx` | 103 |
| `src/features/exercises/warmup/warmup-exercises.ts` | 64 |
| `src/features/exercises/chord-stacker/chord-stacker-chords.ts` | 18 |
| `src/features/exercises/warmup/warmup-steps.ts` | 6 |
| `src/features/exercises/feedback.ts` | 6 |
| `src/features/routines/segment-labels.ts` | 6 |
| `src/features/routines/use-daily-routine.ts` | 2 |
| `src/features/exercises/exercise-comparability.ts` | 1 |

**Total: 8 files, 206 strings.** Survey words: 958.

- **Depends on:** a decision. **Runs beside:** any part. It shares no source file with parts 1 to
  5 or 7.

Why "check first": these are the web's Exercises tab and its drills. On native, `App.tsx` imports
only `exerciseTitle` from `ExerciseMenu.tsx`, for the web tour's detour, and tours never run
natively. The native rail (`shell-navigation.ts`) and the More sheet offer no Exercises tab. Ear
Lab imports `feedback.ts` only for its sounds and grade letters. `exercise-comparability.ts`,
`segment-labels.ts` and `use-daily-routine.ts` arrive through `exercise-history-store.ts`, where a
phone keeps a run. Confirm on a phone that none of their words shows. Progress (phase 4e) is the
likeliest place for one to appear. If none does, hand the part to phase 8, the web.

## Part 7: The Zen stage and its catalogue (check first)

Worktree `/home/user/wt/i18n-sing-7`, branch `feat/native-v1-i18n-sing-7`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-7/`.

| File | Strings |
|---|---:|
| `src/features/zen/ZenPitchStage.tsx` | 78 |
| `src/features/zen/exercise-catalog.ts` | 56 |
| `src/features/zen/validate-exercise.ts` | 41 |
| `src/features/zen/guided-exercise-service.ts` | 6 |
| `src/features/zen/ZenPitchCanvas.tsx` | 1 |
| `src/components/pitch-stage/PitchStageShell.tsx` | 1 |
| `src/components/PitchCanvas.tsx` | 1 |

**Total: 7 files, 184 strings.** Survey words: 955.

- **Depends on:** a decision. **Runs beside:** any part.

Why "check first": `ZenPitchStage` is a lazy import in `App.tsx`. It opens only through
`openSingingZen`, which is called from the web's branch of the Sing tab (`IS_NATIVE_BUILD` false),
the web's Exercises page, `ChallengeResultCard` and `PathWeekGuide`. The native Legend builds its
own exercise for `useZenPitchSession` and draws `LegendTakeView`, so the catalogue's names never
show. `validate-exercise.ts` and `guided-exercise-service.ts` are admin tools. Two lines may show
elsewhere: `PitchStageShell`'s "Pitch layer legend" if the Karaoke room's pitch studio is native
(4c), and `PitchCanvas`'s "Maj". Confirm on a phone; if they do not show, hand the part to phase 8.

## Left out of every part: the tour coach

| File | Strings |
|---|---:|
| `src/components/coach/CoachLayer.tsx` | 8 |
| `src/components/coach/TourChip.tsx` | 3 |
| `src/components/coach/ToneStop.tsx` | 2 |
| `src/components/coach/hold-tone.ts` | 2 |
| `src/components/coach/chip-room.ts` | 2 |

**17 strings, never shown natively.** The coach is the web's spotlight tours.
`TOURS_AVAILABLE = !IS_NATIVE_BUILD` (`src/stores/app-store.ts`), `coach/start.ts` is reached only
from `src/features/tours/` and Karaoke Night's tour, and plan section 1.4 already counts tours as
never shown. It belongs with the web, phase 8.

## For the lead

- Ports are yours to give.
- Parts 1 and 4 each add a Cloud surface. They never run side by side, because 4 waits for 1, so
  the count in `bundle-languages.test.mjs` moves by one at a time.
- Ear Lab (4b) imports `RoomControls.tsx`, `mic-state.ts` (part 1) and `MicLatencyWizard.tsx`
  (part 2). Legend (4e) imports `RoomControls.tsx`. A 4b or 4e part beside parts 1 or 2 would share
  those files.
- The survey's count misses most template strings that hold two or three short words. Expect each
  part's English diff to list a few more than this file does; that is the diff being exact.
