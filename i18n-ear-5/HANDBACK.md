# Phase 4b, part 5: the Time station: hand-back

Branch `feat/native-v1-i18n-ear-5`, worktree `/home/user/wt/i18n-ear-5`, on origin/main 0ffdc6496 (#1579). Head
**@HEAD@**, 9 commits, aetheris007 author and committer of each, no trailers, nothing pushed. The working tree
is clean.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-5/`.

**Three things to know first**

1. **The English diff exits 1, on two one-word pieces of one line: "Gained" and "Lost".** Its own rule names them
   (a phrase beside a slot is a line that took a value). The words on screen are the same to the letter, and pinned.
   See "The English diff".
2. **No message of a module that was on main before this part was added, changed or removed.** `keySpace` is
   therefore in my shared module, `rhythm-drills.messages.ts`, and not in the stage's.
3. **`countWord` and `COUNT_WORDS` are gone**, with two typed lists beside them, and `docs/agent/CONVENTIONS.md`
   says how a count is read now.

## Commits, oldest first

@COMMITS@

## What moved, file by file

Eleven new messages modules, 94 keys and 164 English strings (a plural's forms and a select's cases counted one by
one, `tools/count-keys.mjs`):

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/features/ear-lab/rhythm-drills.messages.ts` (`RHYTHM_DRILLS`, `i18n:ear-rhythm-drills`) | 21 | 25 |
| `src/features/ear-lab/pulse-drill.messages.ts` (`PULSE_DRILL`, `i18n:ear-pulse-drill`) | 7 | 7 |
| `src/features/ear-lab/chart-drill.messages.ts` (`CHART_DRILL`, `i18n:ear-chart-drill`) | 13 | 34 |
| `src/features/ear-lab/grid-drill.messages.ts` (`GRID_DRILL`, `i18n:ear-grid-drill`) | 10 | 27 |
| `src/features/ear-lab/drift-drill.messages.ts` (`DRIFT_DRILL`, `i18n:ear-drift-drill`) | 9 | 15 |
| `src/features/ear-lab/subdivide-drill.messages.ts` (`SUBDIVIDE_DRILL`, `i18n:ear-subdivide-drill`) | 4 | 4 |
| `src/features/ear-lab/merc/lit/lit-rhythm.messages.ts` (`LIT_RHYTHM`, `i18n:ear-lit-rhythm`) | 9 | 16 |
| `src/features/ear-lab/merc/lit/lit-rods.messages.ts` (`LIT_RODS`, `i18n:ear-lit-rods`) | 4 | 12 |
| `src/features/ear-lab/merc/lit/lit-pendulum.messages.ts` (`LIT_PENDULUM`, `i18n:ear-lit-pendulum`) | 7 | 11 |
| `src/features/ear-lab/merc/lit/lit-lanes.messages.ts` (`LIT_LANES`, `i18n:ear-lit-lanes`) | 6 | 8 |
| `src/features/ear-lab/merc/lit/lit-staircase.messages.ts` (`LIT_STAIRCASE`, `i18n:ear-lit-staircase`) | 4 | 5 |

- **`PulseDrill.tsx`, `ChartDrill.tsx`**: what the two say alike is in `RHYTHM_DRILLS`, once. The verdict ("Not
  quite: 2 onsets missed, 1 extra tap.") and the plate's small print were written out in both files; both read the
  new `rhythm-lines.ts` (`takeVerdict`, `rhythmPlateLines`). A verdict with one fault is a `plural`, one with two
  takes two counted nouns whole. Prompt and description were read at module scope; they are read when drawn.
- **`ChartDrill.tsx`, a lesson's set**: "Only eight of the fifteen charts this time, none with triplets or
  sixteenths." was a count word, another, and a tail. It is a `select` over 2 to 12 of fifteen (`setLineWithout`),
  one over 3 to 14 with no tail (`setLine`), and a `plural` in digits beside each for any other pair. The names
  of the notes are `EAR_INSTRUMENTS.clearedValue`, joined by `listWords`.
- **`GridDrill.tsx`**: "third" was glued into two verdicts. Both are a `select` of eight whole sentences, by the
  click and the way. The click's id is `gridPlace(position)` in `src/lib/ear/grid-pattern.ts`, beside the
  positions; the rods read it too. The link to the room's sound reads `EAR_ROOM.click` for the voice.
- **`DriftDrill.tsx`**: "Right. It gained 10%." is a case of a sentence, by the way the tempo went. The table of
  pads keeps its shape without the label, which is read where the pad is drawn.
- **`SubdivideDrill.tsx`**: its card, prompt and question. Its lesson's set reads part 1's lines.
- **`merc/lit/LitRhythm.tsx`**: the row's name was cut out of a prop (`upperWord`: "the chart" to "Chart"), and the
  name's "count-in" was the caption lowercased. Each is a case of a message now.
- **`merc/lit/LitPendulum.tsx`**: its own list of number words is gone. The train is always five clicks and six
  more, so "five steady", "then six more" and "A pendulum over eleven beads" are plain sentences, and a test holds
  them to `DRIFT_TIMING`.
- **`merc/lit/LitRods.tsx`, `LitLanes.tsx`, `LitStaircase.tsx`**: their names to a screen reader and their captions.
  The rods had a branch for a click with no offset; nothing asks for one, so it has no message.
- **`src/lib/ear/subsets.ts`**: `caseOf` reads which counts a set's line has in words off the English itself, for
  Stack, Leap, Gravity and Subdivide, and is exported for The Chart. The two lists it was given are gone.

### Modules that were on main

**No key added, changed or removed in any of them**, so the Spanish that is on main fits them key for key. Two were
touched:

- `src/lib/ear/subsets.messages.ts` exports its English (`EAR_SUBSETS_ENGLISH`), for `caseOf`.
- `src/lib/ear/drills.messages.ts`: one comment. It said no screen draws the units in full; Drift's plate draws
  `unitTempo`.

Messages of theirs that this part reads, with no second one written: `EAR_DRILLS.pulse`, `.theChart`, `.theGrid`,
`.drift`, `.subdivide`, `.facultyTime`, `.shortMilliseconds`, `.shortTempo`, `.unitTempo`;
`EAR_INSTRUMENTS.clearedValue`; `EAR_ROOM.click`; `EAR_STAGE.begin`; `IDENTIFICATION_DRILL.ratingSource`,
`.ratingSourceSet`; `MERC_LINES.turns`, `.trackNoReading`; `EAR_SUBSETS`, through `subsets.ts`.

### Left in English, on purpose

By your decision 1, words only the older bench draws stay in place. Merc's room says the prompt while a first
question plays and nothing while a later one does, so no listening line is drawn there:

- `PulseDrill.tsx`: the rating line and the round (297 to 303), 'Count-in…' and 'Listen to the call…' (309), the last
  call's label and what it did to the rating (421, 424), the mode words (433), "Next" (526), the end plate (538 to 556).
- `ChartDrill.tsx`: the same (379 to 385, 391, 501, 504, 513, 598, 610 to 628), and `upperWord="the chart"` (543),
  which the older drum draws.
- `GridDrill.tsx:151`, `DriftDrill.tsx:150`, `SubdivideDrill.tsx:178`: each `listenHint`.
- `keycap="Space"` on the pads that begin and go on (`PulseDrill.tsx` 473, 527; `ChartDrill.tsx` 555, 599): the room
  draws no keycap on them. The tap pad's is drawn, on a wide screen, and is a message (`keySpace`).
- Ids, by your word: 'Call', 'Chart', 'calls', 'charts', 'tapped back clean', 'tapped clean', and the key 'Space' of
  a `StageKey`.
- Errors a developer reads: "… missing from catalogue", "no pattern for …".
- The meters' names (3/4 to 7/8) and a track's letter, which are data.

**Moved though no build draws them today**, so that no screen is half moved: `PULSE_DRILL.calls`, `RHYTHM_DRILLS.roundTrip`
and `GRID_DRILL.clickNow` (each only at rest, and every way into Pulse and The Grid starts the run), and
`CHART_DRILL.setLineMany` and `.setLineWithoutMany` (no set has such a count). The Chart at rest, its sets among that, and
Subdivide at rest are drawn on the web alone, from a lesson's link.

## Pin tests

Two new files on the code before any English moved, and one test more on the head
(`logs/pins-before-after.log`, run by `tools/pins-before-after.sh`):

| Where | Result |
| --- | --- |
| @FIRST@, where only the tests and their stand-in room differ from main | 42 of 42, exit 0 |
| the head | 43 of 43, exit 0 |

- `src/features/ear-lab/time-drills-english.room.test.tsx` (29): the five drills through Merc's room, at rest, each
  step's pad and lines, every verdict, both sides of the round trip, the plate with each note a rating can clear, and
  a lesson's set of The Chart in every size, 2 to 14.
- `src/features/ear-lab/merc/lit/lit-time-english.test.tsx` (14): the drum, the pendulum, the rods, the kit's lanes and
  the two staircases, each name and each caption. The fourteenth came with the move: "says the train's own length,
  which its words have written in".
- `src/features/ear-lab/merc/time-drills.fixture.tsx` is the stand-in stage both room tests share. It stands inside
  `merc/` because `fold.test.ts` lets only a test import from there.

**Existing tests edited: two.** `src/lib/ear/subsets.test.ts` lost its three assertions on `countWord`, which is gone (the
test is now "lists in words"). `src/lib/ear/grid-pattern.test.ts` gained one test, of `gridPlace`.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD`: **exit 1**. The whole output is `logs/gates/english-diff.log`; its
verdict:

```
Static English that changed. A move keeps each static string exactly as it was:
  only at the fork: "Gained"  src/features/ear-lab/merc/lit/LitPendulum.tsx:125
  only at the fork: "Lost"  src/features/ear-lab/merc/lit/LitPendulum.tsx:125

i18n-english-diff: the static English changed (2 strings only at the fork, 0 only at the head).
```

- **What it was, on the fork (0ffdc6496):** two words picked inside a template,
  `` `${reveal.way === 'faster' ? 'Gained' : 'Lost'} ${reveal.percent}%` `` (`LitPendulum.tsx:125`), the word at the end of
  the tempo line at a verdict.
- **What it is now:** `went: select({ …, faster: 'Gained {percent}', slower: 'Lost {percent}' })` in
  `lit-pendulum.messages.ts:26`, one line for a translator. The script lets a phrase of a word or two pass when a message
  holds it whole, but not beside a slot, and here the slot is the point. The drill's own verdict had the same two
  words in small letters ("gained", "lost"), which the script does not read as copy.
- **Their pin:** `lit-time-english.test.tsx:188` ('Gained 10%') and `:190` ('Lost 2.4%'), "names the two runs of clicks, and
  how far the tempo went". It passes on @FIRST@ and on the head.
- The script is not changed on this branch, in any commit, and no message was worded for it.

**Phrases of one or two words that pass by its rule**, each with its pin:

| Phrase, at the fork | What the head has | Pin |
| --- | --- | --- |
| "held steady" | whole in "Right. It held steady." | `time-drills-english` 566, 598; the pendulum's name, 569 |
| "Chart rating" | `IDENTIFICATION_DRILL.ratingSource` with `CHART_DRILL.ratingName` (the script names another template, "Chart {}") | `time-drills-english` 323, 351 |

**Every other string the output lists, with its pin** (`tools/diff-pins.mjs` found each line; `room` is
`time-drills-english.room.test.tsx`, `lit` is `lit-time-english.test.tsx`):

| Listed | Pin |
| --- | --- |
| "Time · rhythm / reading / milliseconds / tempo / metre", "{} · …" | room 114, 256, 438, 541, 636 |
| "{} charts", "{} charts · {}" | room 264; 356, 360, 364 and on to 380 |
| "Only two … twelve of the fifteen charts this time, none with {}." | room 357 to 399, a line each |
| "Only three … fourteen of the fifteen charts this time." | room 415 to 426, a line each |
| "Only {} of the {} charts this time.", "Only {} of the {} charts this time, none with {}." | none: no set of The Chart has a count without a case, and the walk names the two |
| "Chart rating on this set" | room 339 |
| "Not quite: {} onset(s) missed.", "Not quite: {} extra tap(s).", "Not quite: {}, {}." and the counted nouns | room 191 to 207, 302 to 308 |
| "Right. The third … sixth click was early / late by {}." | room 502 to 516 |
| "It was the third … sixth, early / late by {}. The offset widens." | room 467, 503 to 517 |
| "Right. It held steady / gained {} / lost {}.", "It held steady / gained {} / lost {}. The drift widens." | room 578 to 598, 566, 588, 583 |
| "A pendulum over eleven beads …" (at rest, click by click, and each way it went) | lit 150 to 164; room 569 |
| "five steady", "then six more" | lit 178 to 183 |
| "Your bar against the chart" | lit 139; room 299 |
| "A bar of rhythm, count-in / the call / yours, beat {}" | lit 68 to 87 |
| "A bar of rhythm: every onset of the call / the the chart met", "A bar of rhythm: {}, {}" | lit 96 to 110; room 187 |
| "{} early", "{} late", "Six rods on a lattice: the third … sixth click was {} early / late" | lit 204 to 226; room 471 |
| "The staircase: {}, {}, {}", "{} answers", "{} miss(es)" | lit 334 to 340 |

The last list, strings written a different number of times, is words that stood in both rhythm drills, or in a drill and its
older bench, and are one message now.

## The pseudo-language walk (@WALK@)

`src/features/ear-lab/time-drills-pseudo.room.test.tsx`, 11 tests. Ten scenes take the five drills through Merc's room,
opened in English and turned to the pseudo-language as they stand: at rest, on a lesson's sets, each step of a bar,
every verdict, and the plate. Every text, name, title and caption is read in both.

- **"leaves no word in English of …"**, ten times: no plain letter is left, inside the brackets either, so a word handed
  to a message as a value is caught too. What it lets pass is named in the file with its owner: "Your pick" and "The
  answer" of `merc/skin.tsx` (part 4).
- **"comes to every message of the drills and their instruments"**: held to every message and case of the ten modules it
  draws, by `src/tests/helpers/messages-asked.ts`. The two that nothing reaches are named there.
- `src/features/ear-lab/merc/lit/lit-staircase-pseudo.test.tsx` (1 test) does the same for the two staircases.

**They can fail.** `tools/walks/` put one message at a time back into English: @MUT@. `tools/once/` read one word once, as
a screen opens, instead of where it is drawn, 15 ways: @ONCE@.

@PSEUDOSHOTS@

## Budgets, and how they were measured

At 390 by 844 in a store-contents build, each slot in its own font, the widest thing that joins it included
(`tools/measure-time.mjs`, `tools/measure-time-2.mjs`; `measure/time.json`, `measure/time-2.json`; words drawn in place in
`shots/slots/`). Over each table stands what its slot is and what its placeholders draw.

| Messages | Budget | The room |
| --- | ---: | --- |
| `RHYTHM_DRILLS.padTap`, `.padClean`, `.padNotQuite`, `PULSE_DRILL.padListen`, `CHART_DRILL.padRead` | 23 | the pad's word on one line: 311.1 px of Inter 700 26 px |
| `RHYTHM_DRILLS.padCountIn`, `.padFirstTap`, `PULSE_DRILL.padTheCall`, `.padNextCall`, `CHART_DRILL.padNextChart` | 48 | the line under it: 317.3 px of Inter 500 13 px |
| `RHYTHM_DRILLS.beatOf` | 40 | the pinned row beside "Hear it again": 214.5 px of Inter 500 13 px, 33 drawn |
| `RHYTHM_DRILLS.tempo` | 9 | the end of the run's pill: 58 of the 209 px it shares with the round (see part 4 below) |
| `PULSE_DRILL.calls`, `CHART_DRILL.charts` | 37 | beside Begin: 251 px of Inter 500 14 px, 36 drawn |
| `CHART_DRILL.chartsAsking`, `.asks` | 19, 13 | the same line: "12 charts · quarters and eighths only" takes 243 px of it |
| `CHART_DRILL.ratingName` | 14 | as long as a drill's name may be |
| `GRID_DRILL.pad`, `DRIFT_DRILL.pad` | 7, 9 | one of four pads, 70.9 px, and one of three, 93.5 px, of Inter 600 20 px |
| `GRID_DRILL.caption`, `DRIFT_DRILL.caption` | 16 | the run's pill, before the level |
| `LIT_RHYTHM.row`, `.rowYours` | 10 | 57 px of Inter 500 11 px, up to the 3 over a triplet; 36 px are free of every line |
| `LIT_RHYTHM.now`, `.told` | 11, 54 | the same row as the lamps: 67 px after the fourth, 328 px in all, Inter 500 12 px |
| `LIT_RODS.oneIsOff`, `.howFar` | 35, 14 | 215 px of Inter 500 12 px; over the sixth rod 66 px of Inter 600 13 px |
| `LIT_PENDULUM.fiveSteady`, `.thenSix`, `.went` | 24, 30, 18 | 147 and 180 px of Inter 500 12 px; 90 px of Inter 600 13 px, 13 drawn |
| `LIT_LANES.lane` | 5 | 31 px of Inter 500 11 px |

Subdivide's own words and the staircases have none: Merc's bubble, the "?" sheet and a note wrap, and a staircase's name
is only said by a screen reader. **A word inside a drawing neither wraps nor pushes**, so those budgets run to the next
thing drawn, or to the screen's edge, at the narrowest place the word can stand; CONVENTIONS section 9 says it now.
