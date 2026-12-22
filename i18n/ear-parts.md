# Phase 4b, the Ear Lab: the parts

The English move of the Ear Lab (its stations, drills, bench, calibration
and the Mercury Index), split into parts of one pull request each. A part
holds no more than about 260 strings once the plan's 15 percent margin is
added, so no part here counts more than about 226. Parts named as running
beside each other share no source file.

Names: worktree `/home/user/wt/i18n-ear-<n>`, branch
`feat/native-v1-i18n-ear-<n>`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-<n>/`. Ports are the
lead's.

## What this split stands on

- **Base.** `origin/main` is now at `b0c80a476` (#1554, Sing part 5,
  merged). The counts were read at `f1f7e70a5`; no file under
  `src/features/ear-lab` or `src/lib/ear` changed between the two, so they
  stand. Part 5's `createFieldLines` (`src/components/room-kit/field-lines.ts`)
  and its English diff rule (a phrase of a word or two that a changed line
  holds whole now passes) are on main.
- **Nothing of 4b has moved.** There is no `*.messages.ts` under
  `src/features/ear-lab` or `src/lib/ear`.
- **Already moved, dropped from every part.**
  - The Ear rooms' way in: `src/features/premium-exercises/EarMercRow.tsx`,
    `ear-entry.ts`, `ear-rooms.cloud.messages.ts` (Sing part 1; outside the
    112 files).
  - `MicLatencyWizard.tsx` (Sing part 2).
  - The room kit, `room-kit.messages.ts`, `RoomControls.tsx` (`MicButton`,
    which `merc/skin.tsx` draws), `mic-state.ts`, `exerciseName(id)`.
- **4a part 4 is being built.** No part here touches `src/features/warm-up/`,
  `src/features/lip-roll/`, `src/features/ng-slides/` or the room kit's
  files, and none needs one changed. The Ear Lab imports from the kit only
  `MicState` (a type), `levelFromRms`, `reduced-motion`, `frame-loop`,
  `MercPresence` and `MicButton`, and it reads the kit's words
  (`ROOM_KIT.yourTurn`, `openSettings`, `close`, `done`, `again`,
  `micListening`) as any room may.
- **The survey.** 112 files, 1,316 strings, 6,751 words, 154 built with
  values (its 27 thrown errors left out). My own count adds 285 strings its
  scan missed: number words, ordinals, units, pieces glued into a line
  (", settling", sang/tapped), the no-Cloud side of a Cloud ternary and
  templates. Counted together: 1,601.
- **How the survey folded the switch.** It took `EAR_LAB_WITH_MERC` as on:
  it is on in every column of `apps/mercurypitch/store-contents.mjs` and on
  the web. So `EarReport.tsx` and `ReadingTrace.tsx` are not among the 112,
  and words in branches the switch folds away inside a live file
  (EarRoomShell's session bar and bridge, HomeDrill's web microphone line)
  are not counted. Under vitest the switch is off: a test draws the older
  bench unless it mocks the switch on, as the `.room.test.tsx` files do
  (CadenceDrill, HairlineDrill, HomeDrill, IdentificationDrillView,
  PulseDrill, SpanDrill, ThresholdDrillView, compare, lesson-set).
- **Two figures per part.** "Counted" is the survey's strings plus mine
  ("+n"). "To move, about" takes away what is not copy (`StageKey` ids
  "Space" and "Backspace", `playTierSfx` labels "Perfect" and "Missed", the
  controllers' sound labels) and the solfege syllables, if they stay data
  (a decision for the lead).

## The parts at a glance

| Part | Name | Files | Strings (survey, +mine) | To move, about | Built with values (survey) | Depends on | Can run beside |
| ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| 1 | The shell and the drill kit | 15 | 142 +35 = 177 | 163 | 13 | nothing | 2 |
| 2 | The catalogue and the stations | 6 | 192 +21 = 213 | 173 (213 if solfege moves) | 1 | nothing | 1 |
| 3 | Merc's lines and the day's close | 6 | 177 +39 = 216 | 216 | 31 | 1, 2 | 5, 6, 7, 8 |
| 4 | Merc's bench, drill room, plates and report | 16 | 172 +39 = 211 | 211 | 23 | 1, 2, 3 | 5, 6, 7, 8 |
| 5 | Time | 9 | 133 +47 = 180 | 170 | 14 | 1, 2 | 3, 4, 6, 7, 8 |
| 6 | Function and the Wild | 14 | 158 +33 = 191 | 168 (182 if solfege moves) | 23 | 1, 2 | 3, 4, 5, 7, 8 |
| 7 | Resolution and Shape | 11 | 126 +26 = 152 | 146 | 16 | 1, 2 | 3, 4, 5, 6, 8 |
| 8 | Color | 12 | 94 +24 = 118 | 117 | 13 | 1, 2 | 3, 4, 5, 6, 7 |
| 9 | The older bench (the lead decides first) | 23 + 2 | 122 +21 = 143, and about 28 outside the survey | about 171 | 20 | 1, 2, 4 | any, if it is built |

Totals: 112 files; 1,316 + 285 = 1,601 counted. Part 9 adds `EarReport.tsx`
(about 25) and `ReadingTrace.tsx` (about 3), which the survey left out.

Part 3 depends on 1 only for the number-word shape part 1 settles; part 4
reads words parts 1 to 3 move (the end plate, `ear-sound`, `RulersNote`,
the catalogue's names, Merc's lines), so it waits for all three.

## Recommended order

1. **Parts 1 and 2 first, side by side.** Everything else reads what they
   move: the drill shells most stations draw through, the number-word shape,
   the catalogue's drill, faculty and instrument names. They share no source
   file.
2. **Then 3 beside 6.** Part 3 is the largest and holds the Cloud lines and
   four of the five gated markers; part 6 holds the fifth (HomeDrill's) and
   the largest drill. Only part 3 edits `assert-bundle.mjs`.
3. **Then 4 beside 5.** Part 4 needs Merc's lines from 3.
4. **Then 7 beside 8.**
5. **Part 9 only if the lead decides to move the older bench.**

Once 1 and 2 are on main, any of 3, 5, 6, 7 and 8 can pair with any other,
and 4 can pair with any station once 3 is on main. The pairs above keep the
two gated parts (3 and 6) early and the largest parts apart.

## Shared files each part touches

| Shared file | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `apps/mercurypitch/scripts/assert-bundle.mjs` | | | edits: files the Cloud module's id; keeps four markers whole | checks: `merc-bench`, `data-merc-room`, `mercurypitch_ear_merc_today` | | checks the microphone marker; edits only if the lead asks to file the gated module's id | checks: `upright-loupe` | | |
| `apps/mercurypitch/scripts/bundle-languages.test.mjs` | | | +1 Cloud surface | | | | | | |
| `vite.config.ts` | | | | | | only if the gated module does not fold: its own commit, after telling the lead | | | |
| `src/tests/visible-copy-em-dash.test.ts` | widens `src/lib/ear/desk.ts` to `src/lib/ear` (own commit) | | | | | | | only if part 1 did not widen it: adds the desk module | |
| `docs/agent/CONVENTIONS.md` | yes | yes | yes | yes | yes | yes | yes | yes | yes |
| `docs/agent/MISTAKES.md` | yes | yes | yes | yes | yes | yes | yes | yes | yes |
| `docs/agent/INDEX.md` | regenerate | regenerate | regenerate | regenerate | regenerate | regenerate | regenerate | regenerate | regenerate |

- Each part adds its notes at the end of the section it extends, so two
  parts that run side by side meet only there. The second of a pair to merge
  rebases onto main and regenerates INDEX; it never merges INDEX by hand.
- `scripts/i18n-english-diff.mjs` and `src/lib/i18n` change only in a
  commit of their own, one part at a time, after telling the lead.
- `src/features/ear-lab/merc/fold.test.ts` reads ThresholdDrillView,
  IdentificationDrillView, HomeDrill, PulseDrill and ChartDrill for the line
  `StageRoom | undefined = EAR_LAB_WITH_MERC ?`. Parts 1, 5 and 6 keep that
  line's text as it is; the test is no one's to edit.

---

## Part 1: The shell and the drill kit

Worktree `/home/user/wt/i18n-ear-1`, branch `feat/native-v1-i18n-ear-1`,
folder `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-1/`.

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/features/ear-lab/ThresholdDrillView.tsx` | 43 | +10 | 6 are keycap ids, not copy; read by fold.test.ts |
| `src/features/ear-lab/EarRoomShell.tsx` | 34 | | folded session bar and bridge not counted |
| `src/features/ear-lab/IdentificationDrillView.tsx` | 17 | +9 | 4 are keycap ids; read by fold.test.ts |
| `src/lib/ear/subsets.ts` | 2 | +16 | `COUNT_WORDS`, `listWords`, `subsetLine` |
| `src/features/ear-lab/EarStage.tsx` | 15 | | the end plate |
| `src/features/ear-lab/ear-sound.ts` | 6 | | |
| `src/features/ear-lab/merc/lit/LitChain.tsx` | 6 | | the lit chain several stations draw |
| `src/features/ear-lab/ear-glass.ts` | 5 | | |
| `src/features/ear-lab/PhraseConsole.tsx` | 4 | | |
| `src/features/ear-lab/use-threshold-run.ts` | 2 | | not copy (`playTierSfx` labels) |
| `src/features/ear-lab/use-identification-controller.ts` | 2 | | not copy |
| `src/features/ear-lab/RulersNote.tsx` | 2 | | |
| `src/features/ear-lab/answer-mode.ts` | 2 | | |
| `src/features/ear-lab/key-hint.ts` | 1 | | |
| `src/features/ear-lab/TrackPendulums.tsx` | 1 | | |

Total: 15 files, 142 +35 = 177 counted, about 163 to move.

**Depends on:** nothing. **Runs beside:** 2.

**Shared files:** `src/tests/visible-copy-em-dash.test.ts` (one commit of
its own: widen the `src/lib/ear/desk.ts` entry to `src/lib/ear`, so every
Ear Lab messages module under it is swept with no later change; a rough
read of main finds no em dash in a string there; if the wider sweep finds
one, keep the file entry and say so). CONVENTIONS, MISTAKES, INDEX.

**Notes for the builder**

- Ids: every Ear Lab module's id starts `i18n:ear-`. Taken already:
  `i18n:echo`, `i18n:leap`, `i18n:home-note`, `i18n:echo-merc`,
  `i18n:leap-merc`, `i18n:home-note-merc`, `i18n:ear-rooms-cloud`. Write
  the prefix in CONVENTIONS for the parts after this one.
- The two drill shells (ThresholdDrillView, IdentificationDrillView) take
  most stations' words as props. Settle the shape a station passes: words
  it reads from its own module at render, never a string read at module
  scope. Where a shell glues a verdict to a station's answer ("Right. The
  ..."), the whole sentence is one message: the station's, or the kit's
  with a slot that takes a whole phrase. Never glue a translated word to a
  translated noun.
- **The number-word shape, settled here for parts 3, 4 and 7.**
  `subsets.ts`' `COUNT_WORDS` ("one" to "fifteen") becomes a `select` keyed
  by digits plus a `plural` for counts past them, inside the sentence that
  holds it (the word agrees with its noun in many languages, so there is no
  shared number-word module). `subsetLine` holds two number words: one
  message with both. `listWords` glues "and" and "or": the list joined by
  code uses ", " and the last join is a whole message per conjunction.
  Write the shape in CONVENTIONS.
- EarRoomShell: the session bar and the bridge sit inside
  `EAR_LAB_WITH_MERC ? null : (...)` and fold away in every build; leave
  their words in place and list them in the hand-back. Of the rack, only
  the `room` panel is reachable (GridDrill's idle aside opens it with
  `room.openPanel('room')`); it draws `PremiumBackgroundPicker`, whose words
  are phase 6's: leave it.
- Keycaps: "Space" and "Backspace" are mostly `StageKey` ids. Only a keycap
  drawn on screen is copy; how its name reads is the lead's decision.
- Keep every export's name and call shape: parts 4 to 8 read the end plate,
  `ear-sound`, `RulersNote` and the shells without changing their calls.
- Sweep in the `.room.test.tsx` style with the switch mocked on.

## Part 2: The catalogue and the stations

Worktree `/home/user/wt/i18n-ear-2`, branch `feat/native-v1-i18n-ear-2`,
folder `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-2/`.

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/lib/ear/banks.ts` | 70 | +16 | about 14 are solfege phrase labels |
| `src/features/ear-lab/instruments.ts` | 57 | +1 | the INSTRUMENTS table: name, measures, answer |
| `src/lib/ear/drills.ts` | 27 | +4 | `FACULTY_LABEL`, drill names and units |
| `src/lib/ear/item-bank.ts` | 19 | | all solfege |
| `src/features/ear-lab/merc/stations.ts` | 12 | | station title, cast, reading |
| `src/lib/ear/phrase.ts` | 7 | | all solfege |

Total: 6 files, 192 +21 = 213 counted; about 173 to move if solfege stays
data, 213 if it moves.

**Depends on:** nothing. **Runs beside:** 1.

**Shared files:** CONVENTIONS, MISTAKES, INDEX.

**Notes for the builder**

- The six stations are translated (Resolution, Function, Shape, Color,
  Time, and "In The Wild", D3). Ear Lab, Mercury Index and Merc are kept
  names: still messages, named in the module's `sameAsEnglish` note.
- The coined drill and instrument names (Hairline, Beat Hunt, The Grid,
  The Pull, the Desk, Calibration and the rest): translated or kept is the
  lead's decision; either way each is one message, and only its translator
  note depends on the decision.
- The drill, faculty and instrument tables are built at module scope: they
  keep their shape, each word a getter. Never spread an object of getters.
- **One message per name.** `stations.ts`' "Hairline" and "The Grid"
  (`stationReading`), and later `report-data.ts`' "Home", "Leap", "Stack"
  and "Contour" (part 4), read the catalogue's names. `stationCast`
  ("Leap + 3") is one message with the count; `wildSongs` makes its plural
  by ternary: a `plural`. "lower is finer" is a message.
- Solfege (Do Re Mi, Ra Me Fi Le Te, Ti) in `item-bank.ts`, `phrase.ts` and
  `banks.ts`: the lead decides whether it stays data like note names (D2,
  phase N) or moves. Until then leave it where it is.
- `src/lib/ear/wild.ts` (part 6) spreads catalogue drills at module scope
  (`{...base, id, name, faculty}`); the spread reads each getter once and
  keeps its English. Do not touch it; say so in the hand-back, and part 6
  gives `WILD_DRILLS` getters of its own.
- List in the hand-back every reader of a name outside your files that
  reads it at module scope. `PathWeekGuide` (web) reads `drills.ts` at
  render and stays working.

## Part 3: Merc's lines and the day's close

Worktree `/home/user/wt/i18n-ear-3`, branch `feat/native-v1-i18n-ear-3`,
folder `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-3/`.

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/features/ear-lab/merc/merc-lines.ts` | 144 | +36 | 28 built with values; four markers; Cloud lines |
| `src/lib/ear/path.ts` | 13 | +1 | the Ear Path's milestones; one Cloud line |
| `src/features/ear-lab/merc/StationSheet.tsx` | 9 | +2 | draws `STATION_LINE` |
| `src/features/ear-lab/merc/TodayDone.tsx` | 9 | | the day's close |
| `src/features/ear-lab/merc/reminder.ts` | 1 | | the morning reminder |
| `src/features/ear-lab/merc/answer-choice.ts` | 1 | | "{x} {x} your voice." |

Total: 6 files, 177 +39 = 216 counted, about 216 to move.

**Depends on:** 1 (the number-word shape), 2 (the catalogue's names).
**Runs beside:** 5, 6, 7, 8.

**Shared files:** `assert-bundle.mjs` (edit), `bundle-languages.test.mjs`
(+1), CONVENTIONS, MISTAKES, INDEX.

**Notes for the builder**

- **Markers** (`carriedWith('EAR_LAB_WITH_MERC')`), each whole in one
  message's English, character for character:
  - "New here? Start with today's three." (merc-lines.ts:31)
  - "Nothing from this run is kept, and Today stays as it was." (line 254,
    inside `${where}Nothing from...`: make each `where` a whole sentence,
    and each holds the marker whole)
  - "Remind me tomorrow at 8:30" (line 555)
  - "Today's three are waiting in the Ear Lab." (line 557)
- **Cloud.** `STATION_LINE.colour` and `.wild` (getters), `fieldBookEmpty()`
  and `path.ts:129` (the first Wild milestone) choose
  `IS_NATIVE_BUILD && !KARAOKE_IMPORT ? noCloud : cloud`. The Cloud side
  holds Cloud words ("Your own songs", "a song of yours", "Import one"), so
  it goes in a `.cloud.messages.ts`; the no-Cloud side goes in the plain
  module. Layout is the lead's: one module outside `merc/` (for example
  `src/lib/ear/ear-lab.cloud.messages.ts`, id `i18n:ear-lab-cloud`) read by
  both, filed under `carriedWith('KARAOKE_IMPORT')` (the switch it needs
  with `EAR_LAB_WITH_MERC` on in every column), or two modules, merc-lines'
  under `carriedWith('EAR_LAB_WITH_MERC', 'KARAOKE_IMPORT')` and path.ts'
  under `carriedWith('KARAOKE_IMPORT')`. One is simpler. File the id as
  `i18n:ear-rooms-cloud` is filed. Keep the new Cloud file out of the tree
  until the base's asserts have run (MISTAKES).
- "Open the Karaoke room" (StationSheet) shows in every build: not gated.
- Merc's Ear Lab lines are plain functions and constants with no line ids
  and no recordings: text only, unlike a Sing room's Merc lines.
- `REMINDER` keeps `{ get title(), get body() }`:
  `merc/reminder-language.test.ts` mocks that shape, and
  `apps/mercurypitch/src/main.tsx` imports `merc/reminder` lazily.
- Plurals made by ternary: `roundsLine`, `staircaseStats`, `counted(noun)`
  (adds "s"). Each noun gets its own `plural`. `exitWords`' `${where}`:
  one plural per noun. `NUMBER_WORDS` follows part 1's shape.
- Case changed in code (`sentenceCase()`, `toLowerCase()`,
  `charAt(0).toUpperCase()`) is the language's: each case its own message.
- `answer-choice.ts` builds "{x} {x} your voice." from "sang"/"tapped" and
  a drill's name: one message per verb, with the name in a slot.
- Merc's modules live inside `merc/` (only `merc/` reads them); path.ts'
  module lives in `src/lib/ear`. Nothing outside `merc/` may import from
  `merc/` (fold.test.ts).
- Keep every export's name and call shape: part 4's files read Merc's lines.

## Part 4: Merc's bench, drill room, plates and report

Worktree `/home/user/wt/i18n-ear-4`, branch `feat/native-v1-i18n-ear-4`,
folder `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-4/`.

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/features/ear-lab/merc/MercReport.tsx` | 34 | +5 | has/have; the Mercury Index |
| `src/features/ear-lab/merc/MercPlate.tsx` | 32 | +2 | the seal; the Mercury Index |
| `src/features/ear-lab/merc/report-lines.ts` | 11 | +20 | number words, seals |
| `src/features/ear-lab/merc/MercBench.tsx` | 21 | +4 | test id `merc-bench` |
| `src/features/ear-lab/EarLabDashboard.tsx` | 12 | +3 | `headline()` is live; moves whole |
| `src/features/ear-lab/merc/Sheets.tsx` | 14 | | |
| `src/features/ear-lab/merc/skin.tsx` | 9 | | draws the kit's `MicButton` |
| `src/features/ear-lab/merc/MercDrillRoom.tsx` | 8 | | attribute `data-merc-room` |
| `src/features/ear-lab/merc/PinnedRow.tsx` | 8 | | |
| `src/features/ear-lab/merc/room-policy.ts` | 5 | +1 | "Done, back to ..." |
| `src/features/ear-lab/merc/Glass.tsx` | 4 | +2 | |
| `src/features/ear-lab/merc/HistoryChart.tsx` | 4 | +2 | |
| `src/features/ear-lab/merc/RunLine.tsx` | 4 | | |
| `src/features/ear-lab/report-data.ts` | 4 | | reads the catalogue's names |
| `src/features/ear-lab/merc/session.ts` | 1 | | storage key `mercurypitch_ear_merc_today` is not copy |
| `src/features/ear-lab/merc/lit/LitStaircase.tsx` | 1 | | |

Total: 16 files, 172 +39 = 211 counted, about 211 to move.

**Depends on:** 1, 2, 3. **Runs beside:** 5, 6, 7, 8.

**Shared files:** `assert-bundle.mjs` (check only), CONVENTIONS, MISTAKES,
INDEX.

**Notes for the builder**

- The Mercury Index's words live here (MercBench, MercPlate, MercReport,
  Glass, HistoryChart) and in one Merc line (part 3); no station imports
  them, so they need no earlier part. "Mercury Index" is a kept name, a
  message with a `sameAsEnglish` note.
- `report-lines.ts`: `NUMBER_WORDS`, `countWord`, `timesWord` and
  `sealsCaption` (which capitalises in code) follow part 1's number-word
  shape, each case a whole message. Seals and MercReport's has/have are
  `plural`s.
- `report-data.ts`' "Home", "Leap", "Stack" and "Contour" read the
  catalogue's names (part 2). The Ear Lab's Leap and Echo drills are not
  Sing's rooms: never `exerciseName`.
- `EarLabDashboard.tsx`: MercBench imports `headline()` (8 of its 12
  strings, read at render); the other 4 ("At the bench", "The instruments",
  "Unsealed", "Unmeasured") only the older bench draws. Move the file whole
  so it stays in one part, whatever the lead decides for part 9.
- Read the kit's words (`yourTurn`, `close`, `openSettings`, `done`,
  `again`); never edit the kit.
- The test ids and storage key in the marker list stay as they are.

**Added 22 Dec, from the Spanish walk of The Pull's plate.** Merc's line over a plate puts a pad's own
label in the middle of a sentence ("The second slipped to The first six times."; Spanish "La segunda te
ha sonado a La primera seis veces."), so the second one has a capital it should not have. When this part
moves `slipLine` and "Where it slipped", ask the drill for the name as a sentence has it (The Pull has
`PULL_DRILL.inLine` beside `alone`), and keep the pad's form in the plate's rows. In English that changes a
drawn line, so it goes in a small fix of its own after the move, not in the move.

## Part 5: Time

Worktree `/home/user/wt/i18n-ear-5`, branch `feat/native-v1-i18n-ear-5`,
folder `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-5/`.

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/features/ear-lab/ChartDrill.tsx` | 38 | +18 | 5 keycap ids; read by fold.test.ts |
| `src/features/ear-lab/PulseDrill.tsx` | 38 | +13 | 5 keycap ids; read by fold.test.ts |
| `src/features/ear-lab/GridDrill.tsx` | 16 | +5 | ordinals Third to Sixth |
| `src/features/ear-lab/DriftDrill.tsx` | 14 | +5 | |
| `src/features/ear-lab/merc/lit/LitRhythm.tsx` | 9 | +2 | |
| `src/features/ear-lab/SubdivideDrill.tsx` | 8 | | |
| `src/features/ear-lab/merc/lit/LitPendulum.tsx` | 5 | +1 | |
| `src/features/ear-lab/merc/lit/LitLanes.tsx` | 3 | +2 | |
| `src/features/ear-lab/merc/lit/LitRods.tsx` | 2 | +1 | |

Total: 9 files, 133 +47 = 180 counted, about 170 to move.

**Depends on:** 1, 2. **Runs beside:** 3, 4, 6, 7, 8.

**Shared files:** CONVENTIONS, MISTAKES, INDEX.

**Notes for the builder**

- Plurals made by ternary: Chart's and Pulse's "extra tap(s)" and
  "onset(s)".
- Grid's "Third" to "Sixth" and its first/second pairs: an `ordinal` or a
  `select`, whole in the sentence.
- Numbers (milliseconds, BPM) keep their `toFixed`.
- Keep the `StageRoom | undefined = EAR_LAB_WITH_MERC ?` line in Pulse and
  Chart as it is (fold.test.ts).
- DriftDrill reads only logic from `beat.ts` (part 7). GridDrill's idle
  aside opens EarRoomShell's room panel (part 1): read only.
- The lit instruments' modules live inside `merc/`.

## Part 6: Function and the Wild

Worktree `/home/user/wt/i18n-ear-6`, branch `feat/native-v1-i18n-ear-6`,
folder `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-6/`.

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/features/ear-lab/HomeDrill.tsx` | 49 | +14 | the microphone marker; 4 keycap ids; read by fold.test.ts |
| `src/features/ear-lab/WildEchoDrill.tsx` | 23 | +4 | 3 keycap ids |
| `src/features/ear-lab/FieldBookView.tsx` | 18 | +7 | |
| `src/lib/ear/wild.ts` | 17 | +2 | 14 solfege; `WILD_DRILLS` spread |
| `src/features/ear-lab/PullDrill.tsx` | 10 | | |
| `src/features/ear-lab/merc/lit/LitFieldBook.tsx` | 9 | +1 | |
| `src/features/ear-lab/GravityDrill.tsx` | 8 | | |
| `src/features/ear-lab/WildBasslineDrill.tsx` | 6 | +1 | |
| `src/features/ear-lab/WildHomeDrill.tsx` | 6 | +1 | |
| `src/features/ear-lab/merc/lit/LitBeam.tsx` | 4 | +1 | |
| `src/features/ear-lab/merc/lit/LitProbe.tsx` | 4 | | |
| `src/features/ear-lab/use-home-controller.ts` | 2 | | not copy |
| `src/features/ear-lab/wild-store.ts` | 1 | +1 | read by DeskView (8) and stations.ts (2) |
| `src/lib/ear/tendency.ts` | 1 | +1 | |

Total: 14 files, 158 +33 = 191 counted; about 168 to move (182 if
solfege moves).

**Depends on:** 1, 2. **Runs beside:** 3, 4, 5, 7, 8.

**Shared files:** `assert-bundle.mjs` (check), maybe `vite.config.ts`,
CONVENTIONS, MISTAKES, INDEX.

**Notes for the builder**

- **The microphone marker.** HomeDrill.tsx:107 reads, at module scope,
  `MIC_REFUSED = EAR_LAB_WITH_MERC ? 'The microphone is off for Mercury
  Pitch, so nothing started.' : 'The microphone is not available...'`. The
  first is a STAGE 2 marker under `carriedWith('EAR_LAB_WITH_MERC')`: it
  must stay whole and ride the switch. Read it at use, not at module scope.
  Put the Merc sentence in a small module of its own outside `merc/`, read
  only in the `EAR_LAB_WITH_MERC ?` branch. If a build with the switch off
  still carries it, that module needs `vite.config.ts`'s side-effect-free
  list (precedent: `more-community.messages.ts`): its own commit, after
  telling the lead. The other sentence is dead in every build (the switch
  is on on the web too): leave it in place and list it in the hand-back.
- `WILD_DRILLS` (`wild.ts`) is built with `{...base, id, name, faculty}`,
  and a spread reads each getter of part 2's drills once. Give it name
  getters of its own ("Home in the Wild" and the rest) and never spread a
  catalogue drill's words. `answer-choice.ts` (part 3) reads `.name`.
- Solfege in `wild.ts` (14) follows the lead's decision for part 2.
- Keep the `StageRoom` line in HomeDrill as it is (fold.test.ts).
- Reads only, keep the exports: `LitOrbs` (8) and `ProgressionTrain` (9)
  from WildBassline; `wild-store` is read by DeskView (8) and stations.ts
  (2).

## Part 7: Resolution and Shape

Worktree `/home/user/wt/i18n-ear-7`, branch `feat/native-v1-i18n-ear-7`,
folder `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-7/`.

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/features/ear-lab/LeapDrill.tsx` | 19 | +13 | "No" to "Eleven", 2nd to 7th |
| `src/features/ear-lab/SpanDrill.tsx` | 24 | +4 | 3 keycap ids |
| `src/features/ear-lab/EchoDrill.tsx` | 23 | +3 | 3 keycap ids |
| `src/features/ear-lab/HairlineDrill.tsx` | 13 | +1 | |
| `src/features/ear-lab/BeatHuntDrill.tsx` | 13 | | |
| `src/features/ear-lab/ContourDrill.tsx` | 11 | +2 | |
| `src/features/ear-lab/merc/lit/LitTrace.tsx` | 10 | +1 | |
| `src/features/ear-lab/merc/lit/LitStrings.tsx` | 3 | +2 | |
| `src/features/ear-lab/merc/lit/LitDial.tsx` | 4 | | |
| `src/lib/ear/beat.ts` | 3 | | `beatWord`, also read by the lessons kit |
| `src/features/ear-lab/merc/RoomLoupe.tsx` | 3 | | test id `upright-loupe` |

Total: 11 files, 126 +26 = 152 counted, about 146 to move.

**Depends on:** 1, 2. **Runs beside:** 3, 4, 5, 6, 8.

**Shared files:** `assert-bundle.mjs` (check), CONVENTIONS, MISTAKES,
INDEX.

**Notes for the builder**

- These are the Ear Lab's Leap and Echo drills, not Sing's Leap and Echo
  rooms: never `exerciseName`, and ids `i18n:ear-leap`, `i18n:ear-echo`
  (`i18n:leap` and `i18n:echo` are taken).
- LeapDrill's "No" to "Eleven" follow part 1's number-word shape; "2nd" to
  "7th" are an `ordinal`.
- `beat.ts`' `beatWord` is also read by the web lessons kit
  (`src/features/lessons/kit/drone-beats.ts`), which stays English. Keep
  what it gives the kit, and give the drills their own message (or ask the
  lead). DriftDrill (part 5) reads only logic from it.
- `upright-loupe` stays as it is.

## Part 8: Color

Worktree `/home/user/wt/i18n-ear-8`, branch `feat/native-v1-i18n-ear-8`,
folder `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-8/`.

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/lib/ear/desk.ts` | 15 | +8 | ids read by path.ts (3); in the em dash sweep |
| `src/features/ear-lab/WeightDrill.tsx` | 17 | +2 | |
| `src/features/ear-lab/DeskView.tsx` | 13 | +5 | reads wild-store (6) |
| `src/features/ear-lab/ColourDrill.tsx` | 12 | +3 | |
| `src/features/ear-lab/BasslineDrill.tsx` | 8 | +2 | 1 keycap id |
| `src/features/ear-lab/StackDrill.tsx` | 7 | +2 | |
| `src/features/ear-lab/CadenceDrill.tsx` | 7 | | reads ProgressionTrain (9) |
| `src/features/ear-lab/CritiqueDrill.tsx` | 7 | | |
| `src/features/ear-lab/merc/lit/LitDesk.tsx` | 3 | | |
| `src/features/ear-lab/merc/lit/LitDiscs.tsx` | 2 | +1 | |
| `src/features/ear-lab/merc/lit/LitOrbs.tsx` | 2 | +1 | used by WildBassline (6) |
| `src/features/ear-lab/desk-store.ts` | 1 | | |

Total: 12 files, 94 +24 = 118 counted, about 117 to move.

**Depends on:** 1, 2. **Runs beside:** 3, 4, 5, 6, 7.

**Shared files:** `visible-copy-em-dash.test.ts` only if part 1 did not
widen its entry; CONVENTIONS, MISTAKES, INDEX.

**Notes for the builder**

- Keep `desk.ts`' ids (path.ts reads them) and `LitOrbs`' export.
- The station shows "Color"; the code spells `colour` (ColourDrill,
  `STATION_LINE.colour`). Only the shown word is copy.
- The smallest part: if the lead wants fewer pull requests, 8 can join 7
  (270 counted, past the ceiling) only if solfege and keycaps fall out;
  better kept apart.

---

## Part 9: The older bench (the lead decides first)

Worktree `/home/user/wt/i18n-ear-9`, branch `feat/native-v1-i18n-ear-9`,
folder `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-9/`, if built.

No shipped build draws these. They show only in a hand-made build with
`MERCURYPITCH_OFF=EAR_LAB_WITH_MERC`, and under vitest unless a test mocks
the switch on. Merc's room draws `merc/lit/*` through `LIT_INSTRUMENTS`
instead of the instruments wrapped in `skinnable(name, drawn)`, and
RoomLoupe instead of VernierLoupe through `StageSkinContext`. With
EarLabDashboard's and EarReport's older JSX cut, FieldBookCard, Regulator
and IndexDials are reached by nothing.

| File | Survey | Mine |
| --- | ---: | ---: |
| `src/features/ear-lab/EarPath.tsx` | 16 | +1 |
| `src/features/ear-lab/TapCheck.tsx` | 12 | +1 |
| `src/features/ear-lab/RhythmDrum.tsx` | 11 | +2 |
| `src/features/ear-lab/FieldBookCard.tsx` | 11 | +2 |
| `src/features/ear-lab/Regulator.tsx` | 11 | |
| `src/features/ear-lab/IndexDials.tsx` | 7 | +2 |
| `src/features/ear-lab/SprintCard.tsx` | 8 | |
| `src/features/ear-lab/MetronomeColumn.tsx` | 5 | +3 |
| `src/features/ear-lab/FieldBookPage.tsx` | 5 | |
| `src/features/ear-lab/BeatPendulums.tsx` | 4 | +1 |
| `src/features/ear-lab/StylusTrace.tsx` | 4 | +1 |
| `src/features/ear-lab/PullBeam.tsx` | 4 | +1 |
| `src/features/ear-lab/BeadChain.tsx` | 4 | |
| `src/features/ear-lab/TuningFork.tsx` | 3 | +1 |
| `src/features/ear-lab/InstrumentCard.tsx` | 2 | +2 |
| `src/lib/ear/sprint.ts` | 3 | |
| `src/features/ear-lab/ProgressionTrain.tsx` | 2 | +1 |
| `src/features/ear-lab/IndexArc.tsx` | 2 | +1 |
| `src/features/ear-lab/MetreLattice.tsx` | 2 | +1 |
| `src/features/ear-lab/MixingDesk.tsx` | 2 | |
| `src/features/ear-lab/EscapementLattice.tsx` | 2 | |
| `src/features/ear-lab/GearTrain.tsx` | 1 | +1 |
| `src/features/ear-lab/VernierLoupe.tsx` | 1 | |
| `src/features/ear-lab/EarReport.tsx` (not in the survey) | about 25 | |
| `src/features/ear-lab/ReadingTrace.tsx` (not in the survey) | about 3 | |

Total: 25 files, 122 +21 = 143 counted in the survey's files, about 171
with the two it left out.

**Depends on:** 1, 2, 4 (EarReport shares the report's shapes). **Runs
beside:** any part, if built.

Notes: `EarPath.tsx` and `sprint.ts` are imported by live files for their
functions only (MercBench takes `attemptedIds` and `currentEarPath`); their
words (`GO_WORD`, `SPRINT_REASON_LABEL`) only the older bench draws.
`ProgressionTrain` is read by WildBassline (6) and Cadence (8): keep its
exports. TapCheck sits in the readiness panel no build reaches.

## Left out of every part

- **The older bench** (part 9), until the lead decides.
- **Words the switch folds away inside a live file**: EarRoomShell's session
  bar and bridge (part 1), HomeDrill's web microphone line (part 6). Their
  builders list them in the hand-back.
- **Not copy**: `StageKey` ids ("Space", "Backspace"; 34 across the
  drills), `playTierSfx` labels ("Perfect", "Missed"; only the class name
  is used), the controllers' sound labels, test ids, storage keys.
- **Thrown errors and log lines**: the survey's 27.
- **`src/pages/EarLabPage.tsx`** (not among the 112): `viewName` makes a
  view's name from its id ("the-pull" to "The Pull") for the tour's
  question, which the web asks. If a phone tour turns out to ask it, it
  should read the catalogue's names (part 2), not a capitalised id.
- **`PremiumBackgroundPicker`** in EarRoomShell's room panel: phase 6.

## For the lead

1. **D-old: the older bench.** Leave it English (part 9 stays out; my
   recommendation, since no shipped build draws it) or move it as part 9
   (about 171 strings, after part 4).
2. **Solfege syllables** (about 54: item-bank 19, phrase 7, banks about 14,
   wild 14): keep as data like note names (D2, phase N), or move as
   messages. It changes parts 2 and 6 only.
3. **Coined names** (Hairline, Beat Hunt, The Grid, The Pull, the Desk,
   Calibration and the rest): translate, or keep as coined names like Ear
   Lab and Merc. Either way each is a message; only translator notes
   change.
4. **Keycap names** drawn on screen ("Space", "Backspace"): translate or
   keep as the key's printed name.
5. **The Cloud layout for part 3**: one `.cloud.messages.ts` outside
   `merc/` under `carriedWith('KARAOKE_IMPORT')` (recommended), or two.
6. **HomeDrill's gated module**: allow `vite.config.ts`'s side-effect-free
   list if it does not fold (part 6 asks first).
7. **The em dash sweep**: part 1 widens `src/lib/ear/desk.ts` to
   `src/lib/ear` (recommended), or each part adds its module.
