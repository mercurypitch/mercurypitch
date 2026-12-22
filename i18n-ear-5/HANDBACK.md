# Phase 4b, part 5: the Time station: hand-back

Branch `feat/native-v1-i18n-ear-5`, worktree `/home/user/wt/i18n-ear-5`. Head **e84dff41d**, 9 commits, aetheris007 author and
committer of each, no trailers, nothing pushed. The working tree is clean.

**Main moved while I finished, so the branch is rebased onto it: 3e7991b45 (#1581).** You had written that no rebase was
needed, as main stood at 0ffdc6496 then. Only the generated `docs/agent/INDEX.md` conflicted, and `bin/rebase-main` wrote it
again; `git range-diff` shows the nine commits unchanged but for that file. The builds and the pictures are of the tree
before the rebase. "Gates" says what ran where.

Main moved once more as I wrote this, to 7b0c79f9a (#1583, the Karaoke stage). I have not rebased again. It shares only
`docs/agent/CONVENTIONS.md` and `docs/agent/INDEX.md` with this branch, and a trial merge has no conflict; `bin/rebase-main` writes
the index again. No gate below ran with it.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-5/`.

**Four things to know first**

1. **The English diff exits 1, on two one-word pieces of one line: "Gained" and "Lost".** Its own rule names them
   (a phrase beside a slot is a line that took a value). The words on screen are the same to the letter, and pinned.
   See "The English diff".
2. **No message of a module that was on main before this part was added, changed or removed.** `keySpace` is
   therefore in my shared module, `rhythm-drills.messages.ts`, and not in the stage's.
3. **`countWord` and `COUNT_WORDS` are gone**, with two typed lists beside them, and `docs/agent/CONVENTIONS.md`
   says how a count is read now.
4. **Not this part's, and on main since #1572: Merc's room hides every note under its pads on a wide screen too**, a
   lesson's "Only eight of the fifteen charts this time" among them. See "Noticed and left alone".

## Commits, oldest first

| Commit | What |
| --- | --- |
| b51485ddb | test(i18n): Pin the English of the Time drills and their lit instruments |
| 73283d265 | feat(i18n): Move Pulse's and The Chart's words into messages |
| 20dfb4223 | feat(i18n): Move The Grid's words into messages |
| fd0abf39f | feat(i18n): Move Drift's words into messages |
| f038ec936 | feat(i18n): Move Subdivide's words into messages |
| ab08ab96c | test(i18n): Walk the Time drills in the pseudo-language |
| cf2cb8e49 | feat(i18n): Move the plate's staircases into messages |
| a3de035af | feat(i18n): Measure the tight slots of the Time drills |
| e84dff41d | docs(i18n): Say how a count is read, and what a drawn word has for room |

35 files, 3,104 lines added and 349 removed.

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
  draws no keycap on them. The tap pad's is a message (`keySpace`), as part 1 asked.
- Ids, by your word: 'Call', 'Chart', 'calls', 'charts', 'tapped back clean', 'tapped clean', and the key 'Space' of
  a `StageKey`.
- Errors a developer reads: "… missing from catalogue", "no pattern for …".
- The meters' names (3/4 to 7/8) and a track's letter, which are data.

**Moved though nobody can see them today**, so that no screen is half moved:

- `PULSE_DRILL.calls`, `RHYTHM_DRILLS.roundTrip` and `GRID_DRILL.clickNow` stand only in a room at rest, and every way into
  Pulse and The Grid starts the run.
- `CHART_DRILL.setLineMany` and `.setLineWithoutMany`: no set has such a count.
- `RHYTHM_DRILLS.keySpace` and `.anchorNote`, `CHART_DRILL.setLine` and `.setLineWithout`, and a set's line in Subdivide are in the
  page, but hidden at every width since #1572 (thing 4). Before it a room wider than 860 px drew them.

The Chart and Subdivide at rest are drawn on the web alone, from a lesson's link.

## Pin tests

Two new files on the code before any English moved, and one test more on the head
(`logs/pins-before-after.log`, run by `tools/pins-before-after.sh`):

| Where | Result |
| --- | --- |
| b51485ddb, where only the tests and their stand-in room differ from main | 42 of 42, exit 0 |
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

- **What it was, on the fork (3e7991b45):** two words picked inside a template,
  `` `${reveal.way === 'faster' ? 'Gained' : 'Lost'} ${reveal.percent}%` `` (`LitPendulum.tsx:125`), the word at the end of
  the tempo line at a verdict.
- **What it is now:** `went: select({ …, faster: 'Gained {percent}', slower: 'Lost {percent}' })` in
  `lit-pendulum.messages.ts:26`, one line for a translator. The script lets a phrase of a word or two pass when a message
  holds it whole, but not beside a slot, and here the slot is the point. The drill's own verdict had the same two
  words in small letters ("gained", "lost"), which the script does not read as copy.
- **Their pin:** `lit-time-english.test.tsx:188` ('Gained 10%') and `:190` ('Lost 2.4%'), "names the two runs of clicks, and
  how far the tempo went". It passes on b51485ddb and on the head.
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

## The pseudo-language walk (commit ab08ab96c)

`src/features/ear-lab/time-drills-pseudo.room.test.tsx`, 11 tests. Ten scenes take the five drills through Merc's room,
opened in English and turned to the pseudo-language as they stand: at rest, on a lesson's sets, each step of a bar,
every verdict, and the plate. Every text, name, title and caption is read in both.

- **"leaves no word in English of …"**, ten times: no plain letter is left, inside the brackets either, so a word handed
  to a message as a value is caught too. What it lets pass is named in the file with its owner: "Your pick" and "The
  answer" of `merc/skin.tsx` (part 4).
- **"comes to every message of the drills and their instruments"**: held to every message and case of the ten modules it
  draws, by `src/tests/helpers/messages-asked.ts`. The two that nothing reaches are named there.
- `src/features/ear-lab/merc/lit/lit-staircase-pseudo.test.tsx` (1 test) does the same for the two staircases.

**They can fail**, all twelve tests, each on an assertion (run on 7f4eeba17, the same sources before the rebase):

- `tools/walks/` put one message at a time back into English: 92 of 94 turned a walk red, and the other two are the two that no scene reaches (`logs/can-fail-3.log`).
- `tools/once/` read one word once, as a screen opens, instead of where it is drawn, 15 ways: all 15 turned one red (`logs/once-2.log`).
- `tools/unread/` left one message or one case unread, three ways: each turned only the last test red, by the name of what was not read (`logs/unread.log`).

In a built app: 39 pictures in the pseudo-language, see "Screenshots".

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

## Builds, chunk lists, sizes

Two builds, each with `assert-bundle.mjs` on it (`tools/builds-final.sh`, `logs/final/`, copies in `bundles/`). They were made on
5e471abc2, on main's 0ffdc6496. The head's own app code is the same: after it came one line of a test, and the rebase.

| Build | Build | Assert |
| --- | --- | --- |
| store contents | exit 0 | exit 0 |
| all contents (`MERCURYPITCH_CONTENTS=all`) | exit 0 | exit 0 |

**The other four are the pull request's** (without Cloud, the two store binaries, the web's `build:e2e` with its seven asserts).
This part can change the outcome of none: it moves no Cloud sentence, raises no ceiling, and touches none of
`vite.config.ts`, `store-contents.mjs`, `assert-bundle.mjs` and `cloud-words.mjs`. On the web its words are in the app's main
chunk alone (4,519 KB of the 5,400 allowed, in main's web build at dfe33512e). `tools/pages-with.mjs` looked for them page by
page there: Drum Night, Piano Night, Guitar Night, the mirror and the learn pages load no file that has one.

**Chunks, against `base/0ffdc6496`** (`tools/compare-chunks.py`):

| | store contents | all contents |
| --- | ---: | ---: |
| native main chunk (`index.js`) | 4,573,125 to 4,578,624 (+5,499) | 4,580,105 to 4,585,606 (+5,501) |
| Merc's room (`entry.js`) | 202,806 to 204,648 (+1,842) | 203,036 to 204,878 (+1,842) |
| files | 276 to 276 | 280 to 280 |

- The growth is this part's own (`tools/own-bytes.cjs`, file by file, `logs/final/own-bytes.txt`): the whole sentences, their
  cases, and eleven module ids. The Chart's 23 lines for a set take the most, 1.6 KB.
- Three or four other files differ by 1 to 6 bytes, and no string in them does.
- `tools/literals-diff.mjs` lists each string the two chunks lost or gained (`logs/final/store-literals.txt`). Every one lost is
  a piece of a sentence that is whole now, an entry of a list of numbers or cases that is gone, or a word read once now that
  stood twice.

## Screenshots

`tools/shots-time.mjs` plays the five drills in a served bundle, state by state, with one clock and one run of random numbers;
each tap has a time stamp of its own on the beat, so where it lands is the same in every run. It logs every word drawn, said
and titled beside each shot, every line the room and the instrument had while a bar or a question went by, and each verdict
with the taps behind it. Main's side is `base/0ffdc6496/store`, mine the store build of 5e471abc2. Requests to another host were
refused (`api-dev.mercurypitch.com`, nothing else asked for).

| Shots | Result |
| --- | --- |
| Phone, 390 by 844: main (`shots/base-store`) against this branch (`shots/mine-store`) | 37 of 39 identical, pixel for pixel, and their words. The other two are Subdivide's |
| Subdivide's six again (`shots/base-site`, `shots/mine-site`) | 6 of 6 identical to the byte, and every word, line and verdict |
| 1024 by 1366 (`shots/base-wide`, `shots/mine-wide`) | 28 of 29 identical, and their words. The other one is Subdivide's |
| Subdivide's five again at that size (`shots/base-wide-site`, `shots/mine-wide-site`) | 5 of 5 identical to the byte, and every word, line and verdict |
| The pseudo-language, all contents, 390 by 844 (`shots/pseudo`) | 39 shots, each looked at. The 112 of this part's 164 strings that they reach are all in brackets (`logs/pseudo-mine.log`) |

- **Why Subdivide was shot twice.** The two runs had been asked different questions. My script began its run of random numbers
  again whenever two calls were more than 4 ms apart, so a pause of this loaded machine inside a draw changed the question. With
  `DRAWS=site` a number depends on the place in the code that asks and not on time, and both sides were asked the same.
- In the first runs three lists of levels differ by one: The Grid's and Drift's on the way to a plate, which the script reads off
  the sounds' start times in whole milliseconds (43 or 42). The plates themselves are identical.
- The states: the Time sheet; each drill's "?" sheet; Pulse and The Chart with a bar tapped back clean, short, over, both, and not
  at all; The Grid, Drift and Subdivide asked, right twice and missed twice; the five plates; The Grid's calibration before it
  starts and its plate.
- **In the pseudo-language**, eight of this part's words also match something in plain English, and none of it is this part's:
  "Chart 1 of 12", "Call 1 of 12", "Reading", "Listening", "missed", "What next", "The staircase so far: 2 answers".
- **There The Grid's pill is too long for the room**: with its staircase in it, 30 characters at 80 ms and 31 at 160 ms, where 25
  fit (`runLevel`, part 1). It pushes the room's right edge out by 7 and 13 px. In English that edge stands where it should, on main
  and here, and a catalog inside the budget keeps it there.

**Shown by component tests, not by a shot**, as no store build made here reaches them (the brief's rule for such a state): The
Chart and Subdivide at rest, with and without a lesson's set (the web's, from a lesson's link), and Pulse and The Grid at rest
(no build's).

## Gates

By your message of this morning some of the brief's gates are the pull request's. `logs/gates/` has a log for each that ran, and
`exit-codes.txt` every run with the commit it ran on. The head was 5e471abc2 when your message came, and moved twice:

1. **The typecheck you had me keep found an error: exit 2.** In the walk, one line read a field that a calibration's run line does
   not have (`time-drills-pseudo.room.test.tsx:349`, TS2339). The walk passed all the same, as Vitest checks no types. Fixed in the
   walk's own commit: 7f4eeba17, two lines of a test, no app code.
2. The rebase onto 3e7991b45: e84dff41d, the head now.

**On the head, e84dff41d:**

| Gate | Exit | |
| --- | ---: | --- |
| root `pnpm run typecheck` | 0 | |
| ESLint over this branch's 33 changed source files | 0 | no warning either; not the root's whole lint |
| `prettier --check` over the 34 changed files, `INDEX.md` left out | 0 | |
| `bin/layers.mjs` | 0 | "0 new, 0 gone, over 35 changed files" |
| `node scripts/i18n-english-diff.mjs origin/main HEAD` | **1** | "Gained" and "Lost", see "The English diff" |
| `node scripts/gen-agent-index.mjs --check` | 0 | |
| `git diff --check origin/main...HEAD` | 0 | |
| `npx vitest run src/features/ear-lab src/lib/ear` | 0 | 152 files, 1,212 tests |
| `npx vitest run src/lib/i18n` | 0 | 9 files, 151 tests |
| the tests that read sources as text (`fold.test.ts` and `catalogs.test.ts` among them) | 0 | 17 files, 295 tests |
| the app's catalogs test, `apps/mercurypitch/src/i18n-catalogs.test.ts` alone | 0 | 4 tests |
| `pnpm run test:scripts` | 0 | 410 tests |

**Before the rebase:** `npx vitest related --run` over the changed files, exit 0 on 7f4eeba17 (114 files, 996 tests). The app's whole suite,
exit 0 on 5e471abc2 (325 files, 3,403 tests): it had ended before your message came. The two builds and their asserts, exit 0 on
5e471abc2.

**Not run here, and the pull request's:** the root's whole lint and format (`pnpm check` but for its typecheck),
`pnpm run metrics:check`, the app's `pnpm check`, `pnpm pr:validate`, and the four builds named above. I stopped the four ESLint
parts by PID while they waited for a slot, so none of them wrote anything.

## What became of each line the earlier parts left for this one

| Their line | What became of it |
| --- | --- |
| Part 1: `LitPendulum.tsx` writes a count in words | Done, a third way beside the two shapes: the train's length never changes, so its numbers stand in plain sentences, with a test that ties them to `DRIFT_TIMING`. The file's list of number words is gone |
| Part 1: The Chart glues `listWords(...)` to " only" and to ", none with ", and writes `countWord` twice in one line | Done: `asks`, `setLine`, `setLineWithout` and their `...Many`, by both counts, as `subsets.messages.ts` does it |
| Part 1: the tap pad's "Space" is one `keySpace` for the two drills, in `ear-stage.messages.ts` | Done, but in `rhythm-drills.messages.ts`: only these two drills draw it, and `ear-stage.messages.ts` is on main with its Spanish |
| Part 1: a station that asks a set joins two whole sentences with a space | Left as it is |
| Part 1: a room at rest on the web, and one wider than 860 px, draw more (the console's notes, the tap pad's keycap) | Every line of both moved, and is pinned and walked. Since #1572 no width shows the notes and the key; see "Noticed and left alone" |
| Part 1 and part 6: `countWord` and `COUNT_WORDS` go with The Chart | Gone, with their test and the sentence in CONVENTIONS |
| Part 2: both rhythm drills glue a raw id into "Clears eighths" | They read `EAR_INSTRUMENTS.clearedValue`, through `rhythmPlateLines` |
| Part 2: each drill's part takes the drill's name and unit from the catalogue | Done for all five: names, `shortMilliseconds`, `shortTempo`, `unitTempo` |
| Part 3: "no reading" in `LitStaircase` is `MERC_LINES.trackNoReading` | Read, and so is `MERC_LINES.turns` |
| Part 3: 'Call', 'Chart', 'tapped back clean' and 'tapped clean' are ids | Left as they are. `RunLine.tsx` still draws the first two (below) |
| Part 6: `measures` as `'{faculty} · …'` | That shape in all five |
| The split's own notes: plurals made with a ternary, "Third" to "Sixth", `toFixed`, the `StageRoom` line | `plural`s; `select`s, whole in the sentence; untouched; untouched (`fold.test.ts` passes) |

`SIZES_IN_WORDS` in `GravityDrill.tsx` is a typed list of the kind this part removed from `subsets.ts`. It is part 6's, and
nothing is wrong with it: a case it lacks does not compile.

## Decisions where the brief left a choice

- **One module for what the two rhythm drills share**, and one for each drill's own words, rather than two modules with
  ten lines twice. The lines both put together are in `rhythm-lines.ts`, so a verdict is worded once.
- **The counts of a set's line are read off the English** (`caseOf(EN.setLine, 8, 15)`), as Merc's guide has done since
  part 3. A new case is then used without a second list to remember. I changed Stack, Leap, Gravity and Subdivide to
  the same function rather than leave two ways.
- **A click is known by an id** ("third" to "sixth", `gridPlace`), beside the positions it names, so the verdict, the pad and
  the rods cannot number them differently.
- **"Third" on a pad and "third" in a verdict are two messages** of different shape, as a language may write them
  differently. The same holds for "Count-in" on the lane and "count-in" on the pad, "The call" and "the call".
- **"Tap" on the pad is its own message**, not `EAR_STAGE.answerTap`: here it is an order, there the name of a way to answer.
- **"Drift" is two messages**: the drill's coined name, whose translation is the owner's, and the quantity its staircase moves.
- **`RHYTHM_DRILLS.roundTrip` is drawn with `withSlots`** because the drill draws the number as a text of its own, and the
  screen should not change by a node.
- **The pull request's four other builds** I did not make (see "Builds").

## For the Spanish glossary (`docs/i18n/glossary-es.md`)

Held against main's glossary with #1581 in it.

**Terms with no row:** onset; the round trip; raw taps; not quite (a take); to clear a note value; an extra tap; the kit's three
lanes (hat, snare, kick); early and late (a click); gained and lost (a tempo: the station's sheet has `subió` and `bajó`); a train
of clicks; the lattice; The Grid's offset (`desfase` is taken by "gap", `compensación` by the latency offset).

**Rows that answer this part's words since #1581**, and they fit (`logs/glossary-check-2.log`): a call is `ritmo` ("Ritmo" on the
lane 30 of 57 px, "Ritmo 12 de 12" 89 of 150), clean is `sin fallos` ("Sin fallos" on the pad 116 of 311).

**Measured with Spanish words as a trial**, main's where it has them, in each slot's font (`logs/glossary-check.log`), and the
pads', the lanes' and the rods' drawn where they stand (`logs/pads-es.log`, `shots/slots/`). None of it is in the branch:

| Slot | What fits | What does not |
| --- | --- | --- |
| A kit lane, 31 px | "caja" 21.7, "plato" 26.1 | **"bombo" 36.7**, "charles" 38.8, "hi-hat" 31.1 |
| Over the sixth rod, 66 px | "80 ms early" is on the other side | **"80 ms tarde" 75**: its end is cut off at the screen's edge |
| The tempo's word, 90 px | "Subió un 10 %" 89, "Bajó un 2,4 %" 87, "Se mantuvo" 74 | "Perdió un 10 %" 93, legible over the line |
| The Grid's pads, 85 px wide with 70.9 of text | "Cuarto", "Quinto", "Sexto" | "Tercero" 72.7: over the budget, still on one line |
| Drift's pads | "Estable", "Rápido", "Lento", "Más lento" 92.5 | "Más rápido" takes two lines, close to the lower edge |
| The lane's rows, 57 px | "Partitura" 45, "Ritmo" 30, "Tuyo" 26 | "Tu compás" 57.8 |
| Beside Begin, 251 px | "12 partituras · solo negras y corcheas" 250 | |

**Two words need a small change of layout before Spanish**: "bombo" on the kick's lane and "tarde" over the sixth rod. English
is already at the edge there ("Noticed").

**For whoever moves number formatting:** Drift's "2.4%" is written by code (`toFixed` and `EAR_DRILLS.shortTempo`), as every
level of the Ear Lab is, so the decimal comma and the space before % come with that change, not with a catalog.

## Noticed and left alone

- **On a wide screen Merc's room hides every note under its pads, and the tap pad's key: since #1572, on main.** That commit made
  the whole console a container (`merc-console`, `merc/room.module.css:362`), 600 px wide at most. The rules of
  `EarStage.module.css:1031` ask the nearest container for "860 px or less" and mean the stage, so they now hold in the console at
  every width: `.consoleNote` and `.padKey` are `display: none` on a phone and at 2560 px alike (`tools/pad-key.mjs`). With the
  container taken away in the running page, the key is back at 44.7 by 22 px, the size part 1 measured (`tools/pad-key-why.mjs`, main's
  build and mine). What the web and a tablet lose is every `ConsoleNote` in the room, 13 places in 9 files: what a lesson's set
  asks and how it is rated (The Chart, Subdivide and the other naming drills), the calibration's terms, the rhythm drills' own
  notes, Home's, the sung drills' and the Desk's. Not this part's to change. Naming the container the rules mean (`ear-shell`)
  should bring them back; I have not tried it.
- **"every onset of the the chart met"**: the lane's name to a screen reader has its article twice in The Chart. It is on
  main, kept, pinned, and the translator is told to write it once.
- **"80 ms late" over the sixth rod ends at the screen's edge**, and "160 ms late", the staircase's next level up, leaves it by
  2 to 3 px at 390 px wide.
- The lane's word ("Count-in", "The call") is drawn over the last lamp where a rhythm has eight beats, and the verdict's line over
  the third and fourth lamps.
- "two bars of 5 beats" touches the tip of a bar line in 5/4, and so does 6/8's line.
- The staircase on a plate keeps its last level ("12 cents") in the language it was made in, until the next run.
- British spelling the English keeps: "metre".

## Notes for the next move

- **A walk that plays a scene once.** The last test of `time-drills-pseudo.room.test.tsx`, which asks that every message was
  reached, plays only the scenes the tests before it have not. Played twice, it took 3.5 s, and passed Vitest's 5 s
  on the loaded machine.
- **A budget inside a drawing** is a place, not a box: measure to the next thing drawn (CONVENTIONS section 9).
- **`tools/shots-time.mjs`** plays the five drills in a built bundle with one clock and one run of random numbers, taps
  included, and `tools/shots-all.sh` runs it a step at a time. The five rooms can be shot without a microphone. Run it with
  `DRAWS=site`: then a loaded machine cannot change the questions (see "Screenshots").
- **A walk's last test**, "comes to every message", stays green when a message is only put back into English. Prove it apart, with
  a message or a case that nothing reads (`tools/unread/`).

## What is left for the next part

Nothing of this part's words is left but those under "Left in English, on purpose".

**Part 4 (Merc's bench, drill room, plates and report)**

- `RunLine.tsx:116` draws `line().noun`, the ids 'Call' and 'Chart', and `MercPlate.tsx:345` draws `settlingNoun`, 'calls' and
  'charts'. Both show in English inside this part's translated rooms until they are cases, as `answered` is. The ids
  themselves must not change (part 3).
- The round's line there ("Chart 12 of 12") has about 150 px, 23 characters, beside its dots and `RHYTHM_DRILLS.tempo`, whose
  budget of 9 is the rest of the pill.
- `RunLine.tsx:43` writes "The staircase so far: 6 answers, 2 turns": `LIT_STAIRCASE.answers` and `MERC_LINES.turns` have both
  counts.
- `Sheets.tsx:193` writes "Round trip 120 ms comes off every tap.": `RHYTHM_DRILLS.roundTrip`, to the letter.
- `skin.tsx:117, 119, 128, 130` ("Your pick", "The answer" and the two names built on them) are what this part's walk
  lets pass, by name. When they move, `NOT_THEIRS` in `time-drills-pseudo.room.test.tsx` goes with them: nothing fails
  while it stands, so it would hide the same words left in English.

**Parts 7 and 8**: `caseOf` in `src/lib/ear/subsets.ts` picks the case of any line with two counts in words;
`merc/time-drills.fixture.tsx` is a stand-in stage that hands a room test what the drill gives it, for any drill.

## Housekeeping

- Nothing of mine is running: the preview servers on 5500, 5501 and 5502 are stopped by their PIDs, and no job is in the queue.
- Stopped at your word, by PID, while they waited: my gate script, its `root-check`, and the four ESLint parts. The folder they left
  in `locks/` is deleted.
- `apps/mercurypitch/dist` in the worktree holds the all-contents build of 5e471abc2. Build again before you serve it; the store's
  and the all-contents bundle are in `bundles/`.
- The working tree is clean. No stylesheet was touched.
