# Phase 4b, part 7: Resolution and Shape: hand-back

Branch `feat/native-v1-i18n-ear-7`, worktree `/home/user/wt/i18n-ear-7`, on origin/main 87f9052f3 (#1598).
Head **b9ff83bb7**, 9 commits, aetheris007 author and committer of each, no trailers, nothing pushed.

Written on d4b8b3f17 (#1597) and rebased once, at 16:11 today, after #1598: it touches none of this part's files, and
`git range-diff` finds the nine commits the same (the old head was d14938888). Every gate, both builds and the screenshots
below are of the new head. The budgets' pictures and the mutation runs `can-fail-1` and `once-1` are of the old one.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-7/`.

**Four things to know first**

1. **The English diff exits 1, on five strings**, Leap's intervals as Compare names them ("minor second" and
   four more). The old code built them with string surgery when it ran. See "The English diff".
2. **One line of English changes on purpose**, in a commit of its own (432a9255a): Merc's line over the Ear
   Report, "Same slips to Up the most." is "Same slips to up the most.", as part 4 left it for this part and
   you asked. See "The report's line".
3. **No message of a module that was on main before this part was added, changed or removed**, so the Spanish
   of parts 1 to 6 fits it key for key. Three notes to translators changed.
4. **No web build was made.** No page that stands near its first-paint budget loads a file of this part
   (checked in main's web build, "Builds, chunk lists, sizes").

## Commits, oldest first

| Commit | What |
| --- | --- |
| b63382cdf | test(i18n): Pin the English of the Resolution and Shape drills |
| 2e6a8fa26 | feat(i18n): Move Leap and Contour and their instruments to messages |
| 5bf2a9791 | feat(i18n): Move Hairline and its loupe to messages |
| 1e6380ab6 | feat(i18n): Move Beat Hunt and its strings to messages |
| 6e5482753 | feat(i18n): Move Echo and Span to messages |
| 0de63e644 | test(i18n): Walk the Resolution and Shape drills in other languages |
| 432a9255a | fix(ear-lab): Say the answer given as a sentence has it in the report's line |
| d4095242e | feat(i18n): Hold the Resolution and Shape drills to their tight slots |
| b9ff83bb7 | docs(i18n): Note what the Ear Lab's Resolution and Shape move settled |

## What moved, file by file

Eleven new messages modules, 78 keys and 153 English strings (a plural's forms and a select's cases counted one
by one, `tools/count-keys.mjs`):

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/features/ear-lab/leap-drill.messages.ts` (`LEAP_DRILL`, `i18n:ear-leap-drill`) | 9 | 62 |
| `src/features/ear-lab/contour-drill.messages.ts` (`CONTOUR_DRILL`, `i18n:ear-contour-drill`) | 8 | 16 |
| `src/features/ear-lab/hairline-drill.messages.ts` (`HAIRLINE_DRILL`, `i18n:ear-hairline-drill`) | 9 | 12 |
| `src/features/ear-lab/beat-hunt-drill.messages.ts` (`BEAT_HUNT_DRILL`, `i18n:ear-beat-hunt-drill`) | 9 | 12 |
| `src/features/ear-lab/beat-rate.messages.ts` (`BEAT_RATE`, `i18n:ear-beat-rate`) | 3 | 4 |
| `src/features/ear-lab/echo-drill.messages.ts` (`ECHO_DRILL`, `i18n:ear-echo-drill`) | 4 | 4 |
| `src/features/ear-lab/span-drill.messages.ts` (`SPAN_DRILL`, `i18n:ear-span-drill`) | 9 | 9 |
| `src/features/ear-lab/merc/lit/lit-trace.messages.ts` (`LIT_TRACE`, `i18n:ear-lit-trace`) | 10 | 12 |
| `src/features/ear-lab/merc/lit/lit-strings.messages.ts` (`LIT_STRINGS`, `i18n:ear-lit-strings`) | 6 | 9 |
| `src/features/ear-lab/merc/lit/lit-dial.messages.ts` (`LIT_DIAL`, `i18n:ear-lit-dial`) | 7 | 8 |
| `src/features/ear-lab/merc/room-loupe.messages.ts` (`ROOM_LOUPE`, `i18n:ear-room-loupe`) | 4 | 5 |

- **`LeapDrill.tsx`**: `spokenInterval`, `ORDINALS` and `COUNTS` are gone. An interval inside a sentence (`inLine`),
  the two forms Compare has ("the fifth", "fifth") and how far two of the twelve lie apart ("Two semitones wider.",
  eleven sentences each way) are `select`s by the bank's id or by the count. The pads and the round's marks keep the
  bank's own name through `revealTitle`, so a language may write the name otherwise in a sentence. In English the two
  are the same word.
- **`ContourDrill.tsx`**: the pads read part 4's `CONTOUR_DIRECTIONS.name`. "The same" standing alone and "the same" in
  a sentence, and Compare's "the rise" and "rise", are the drill's.
- **`HairlineDrill.tsx`** and **`BeatHuntDrill.tsx`**: each verdict was glued from "Right. The", "first" and the rest. It
  is a whole sentence for each tone or pair now, right and missed.
- **`src/lib/ear/beat.ts`**: `beatWord` keeps its English for the website's lessons (`kit/drone-beats.ts:174`) and the
  older bench. Its arithmetic is `beatFigure` now ("5.6 a second", or "1.4 s from beat to beat"), and the new
  `beat-rate.ts` says the same figure in the app's language, for Beat Hunt's verdict and its two strings.
- **`EchoDrill.tsx`** and **`SpanDrill.tsx`**: what they share with Echo in the Wild reads `PHRASE_ANSWER`, none written
  twice. A phrase is written through `phraseWords`: "Do Mi Sol", or "1 3 5" in Spanish. `answerHint` is a function in
  each. `micError` held a sentence, and is a yes or no now. Span's slip was one template with an optional middle, and is
  three whole sentences: tapped, sung, and nothing heard.
- **Echo's record is untouched**: it saves a missed phrase in syllables, and "nothing the mic could hear", in every
  language, as before (pinned before the move). `nameOf` reads the saved text back (`degreesOfSaved` in `phrase.ts`,
  new, with its test) and writes it in the language.
- **`merc/lit/LitTrace.tsx`, `LitDial.tsx`, `LitStrings.tsx`, `merc/RoomLoupe.tsx`**: their names to a screen reader and
  the words they draw. The loupe's `upright-loupe` mark is as it was.
- **All six** read their name, their faculty and their units from `EAR_DRILLS`, so Merc's line over a plate ("56.1 cents. A
  first reading.") and "Leap rating" hold no plain English any more (part 3's note).

### The report's line (commit 432a9255a)

A drill the report maps can give the word as a sentence has it (`ConfusionSection.inLine`). Contour and Leap do, from
their own messages. "Same slips to up the most.", "Up slips to the same the most."; Leap's, Home's and Stack's lines
read as they did.

- **What it does to the Spanish of today**: the second word of that line comes from this part's modules, which have no
  Spanish yet. In a test build that is set to Spanish, "Sube" there reads "up" and "5.ª justa" reads "Perfect 5th" until
  this part's Spanish is written ("Lo que más se escapa: Igual te suena a up."). Main says both in Spanish.
- **To leave it out**, revert that commit: the code comes out cleanly, and `CONVENTIONS.md` conflicts in one place.

### Modules that were on main

No key added, changed or removed. Notes to translators changed in `src/lib/ear/drills.messages.ts` (which screens draw
the units in full), `contour-directions.messages.ts` and `merc/report.messages.ts` (the report's line).

Messages of theirs that this part reads now, with no second one written: `EAR_DRILLS.leap`, `.contour`, `.hairline`,
`.beatHunt`, `.echo`, `.span`, `.facultyShape`, `.facultyResolution`, `.unitCents`, `.unitCentsDetune`,
`.unitNotesHeld`, `.shortCents`, `.shortNotes`; `CONTOUR_DIRECTIONS.name`; `PHRASE_ANSWER.sing`, `.tap`, `.ladder`,
`.waiting`, `.waitingNote`, `.close`, `.closeNote`, `.judged`, `.judgedNote`, `.nothingHeard`, `.micRefused`.

### Left in English, on purpose

By your decision 1, words that only the older bench draws stay in place:

- Each `listenHint`: `LeapDrill.tsx:177`, `ContourDrill.tsx:153`, `HairlineDrill.tsx:172`, `BeatHuntDrill.tsx:178`,
  `EchoDrill.tsx:300`, `SpanDrill.tsx:288`. Merc's room says the prompt while a sound plays, or nothing.
- `EchoDrill.tsx`: the `slipNote` "first slip at note 2" (310) and the `runMode` "sung answers" or "rating run" (314).
- `answerToggle('Answer by', …)` in Echo and Span (74 in both).
- `BeatPendulums.tsx`, `IndexArc.tsx`, `StylusTrace.tsx` and `VernierLoupe.tsx`, whole, and `beatWord`.
- Keycap ids ('Backspace', 'Space'), and errors a developer reads ("leap drill missing from catalogue").

**Moved though no screen draws them today**, so that no table is half moved; their notes say so: `BEAT_RATE.none` ("no
beating": the pair in the question is always a little out) and `LIT_TRACE.toldWay` (Contour always says how far).

## Pin tests

Four new files, 62 tests. They passed on the code of d4b8b3f17 before any English moved (`logs/pins-on-main.log`), and
after the whole move (`logs/pins-move-1.log`), and in the gates on the head. Nothing in them changed after commit
b63382cdf.

- `src/features/ear-lab/shape-drills-english.room.test.tsx`: Leap and Contour in Merc's room: at rest, each step, right,
  missed, every one of the twelve both ways for Compare, the plate, a lesson's set, the pair practice.
- `src/features/ear-lab/resolution-drills-english.room.test.tsx`: Hairline and Beat Hunt: at rest, each step, each
  verdict both ways, a finer gap, a fast beat, a slow one, one beat a second, the plate's unit.
- `src/features/ear-lab/phrase-drills-english.room.test.tsx`: Echo and Span: at rest, tapped and sung, held and slipped,
  nothing heard, the microphone refused, and every key the record keeps.
- `src/features/ear-lab/merc/lit/lit-shape-english.test.tsx` (21): the four instruments, each name and each caption.

`sung-notes.fixture.ts` is theirs: the frames a microphone gives for a row of sung notes.

**Existing tests edited**, three files, and why:

- `merc/report-lines.test.ts`: the report's line, on purpose (above): "Same slips to Up the most." became "… to up the
  most.", and "Up slips to the same the most." joined it.
- `time-drills-pseudo.room.test.tsx`: no assertion changed. Its helpers `linesNow`, `inEnglish`, `withWords` and its walk
  through the scenes went to `merc/time-drills.fixture.tsx`, which three walks share now.
- `src/lib/ear/phrase.test.ts`: one test added, for `degreesOfSaved`.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD`: **exit 1**, for five strings. The whole output is
`logs/gates-head/english-diff.log`; its verdict:

```
Static English that changed. A move keeps each static string exactly as it was:
  only at the head: "minor second"  src/features/ear-lab/leap-drill.messages.ts:80
  only at the head: "major second"  src/features/ear-lab/leap-drill.messages.ts:81
  only at the head: "tritone"  src/features/ear-lab/leap-drill.messages.ts:85
  only at the head: "minor seventh"  src/features/ear-lab/leap-drill.messages.ts:89
  only at the head: "major seventh"  src/features/ear-lab/leap-drill.messages.ts:90

i18n-english-diff: the static English changed (0 strings only at the fork, 5 only at the head).
```

- **What built them, on the fork (d4b8b3f17):** `spokenInterval` (`src/features/ear-lab/LeapDrill.tsx:54` to 63), which
  took "Minor 2nd" from the bank, cut "Perfect ", read the ordinal out of `ORDINALS` (43) and lowered the case. Line 97
  hands the result to Compare as the interval picked. The other seven of the twelve ("fifth", "minor third") pass,
  because a string elsewhere on the fork has the same words.
- **What they are now:** `LEAP_DRILL.comparePick`, a `select` by the bank's id.
- **Their pin:** `shape-drills-english.room.test.tsx:250`, "compares an answer narrower than the pick, every one of the
  twelve", which reads all eleven picks above the first, and `:231`, its twin for wider answers, whose pick is "minor
  second". Both pass on the commit before the move.
- The script is not changed on this branch, in any commit, and no message was worded for it.

**Phrases that pass by the one or two word rule**: "No", "One", "Two" to "Eleven" (`LeapDrill.tsx:66` to 77 on the
fork), the words of `COUNTS`, which are the first words of whole sentences now. Pins: the same two tests, which read
"One semitone wider." to "Eleven semitones wider." and the same narrower. "No" could never be drawn: two equal intervals
have no such line (`semitonesApart` gave null for them).

Each other string the output lists, with its pin:

| Listed | Pin |
| --- | --- |
| "Resolution · cents", "Resolution · beats", "Shape · interval", "Shape · direction", "Shape · dictation", "Shape · span", now "{} · cents" and the like | "says what it asks at rest" of each drill: `resolution-drills` 87, 207; `shape-drills` 159, 369; `phrase-drills` 181, 316 |
| "Right. The {} was higher by {}.", "The {} was higher by {}. The gap widens.", "The second was higher by {}¢. The gap widens." | `resolution-drills` 144, 161, 180 (the verdicts), 126 (the line the console keeps room for) |
| "Right. The {} pair was beating, {} at {}.", "The {} pair was beating, {} at {}. The detune widens." | `resolution-drills` 253, 268, 282, 292, 300 |
| "{} beat a second", "{} beats a second", "a beat every {} s", "no beating" | `lit-shape-english` 173 to 181, eight rates; `resolution-drills` 282 to 302 |
| "Slipped at note {} of {}. It was {}{}. The phrase shortens.", now three | `phrase-drills` 378 and 386 (tapped), 407 (sang), 414 (nothing heard) |
| "the rise", "the fall", "the repeated note" | `shape-drills` 441 to 443 |
| "the minor second" and the other eleven with their article | `shape-drills` 231 (eleven of them, as the answer) and 250 ("the minor second") |
| "One semitone wider." to "Eleven semitones narrower." | `shape-drills` 245, 264 |
| "An upright scale under a loupe: two hairlines {} apart{}", ", magnified {} times, the {} tone higher" | `lit-shape-english` 213, 230, 241; `resolution-drills` 98, 147, 182 |
| "Two strings of light, the {} pair sounding", "Two strings of light: the {} pair was beating, {}" | `lit-shape-english` 164, 167, 183, 192; `resolution-drills` 228, 229, 257 |
| "A pen trace: the second tone went {}{}" and what it became | `lit-shape-english` 64, 67, 72, 73; `shape-drills` 412, 422 |
| Drills' names and units, "Up", "Down", "Same", counted once now | read from the catalogue and from `CONTOUR_DIRECTIONS`; "says what it asks at rest", and the plate's tests |
| "nothing the mic could hear": 2 at the fork, 1 at the head | `phrase-drills` 282 to 292 |
| "no beating", "a beat every {} s": 1 at the fork, 2 at the head | the lessons' `beatWord` keeps its own; `beat-rate.test.ts` holds the two to one English |

## Pseudo-language and Spanish walks (commit 0de63e644)

- `resolution-shape-pseudo.room.test.tsx`, 11 tests: Hairline, Beat Hunt, Leap and Contour through nine scenes in Merc's
  room, each opened in English and turned to the pseudo-language as it stands, with every line the station gives the
  shells, those included that no element holds yet. No plain letter is left. "Up · 400¢" has no letter of its own, so a
  test of its own holds that it is one message.
- `phrase-drills-pseudo.room.test.tsx`, 12 tests: Echo and Span the same way, and again in Spanish, where a degree is its
  number: no syllable is left, not even in a wrong answer, which the record keeps in syllables.
- Both are held to every message of the modules they draw (`neverAsked`). `LIT_TRACE.toldWay` is the one that no scene
  reaches.
- `beat-rate.test.ts`, 2 tests: a rate in English as the lessons say it, and in the app's language, in tune as well.

**They can fail.** `tools/walks/` puts each of the 78 messages back into English, one at a time: 76 turn a walk red
(`logs/can-fail-1.log`) and `BEAT_RATE.none` turns `beat-rate.test.ts` red (`logs/can-fail-2.log`), by an assertion each time.
The last, `LIT_TRACE.toldWay`, is read by no walk, as no screen draws it: its English is pinned, and no test would see it left
in English. `tools/once/` reads a word once and keeps it, in 20 places (`logs/once-1.log`): each turns its walk red.
`tools/once-children.mjs` finds no function child that returns a string in the ten component files.

## Budgets, and how they were measured (commit d4095242e)

At 390 by 844 in the store-contents build of the old head (the same source), each slot in its own font: a text of exactly the budget's length,
in English letters and in Spanish ones, put into the slot on the served page and looked at with what stands beside it
(`tools/budgets-hold.mjs`, which reads the budgets off the modules; pictures in `measure/hold/`). None breaks its slot.

| Messages | Budget | The room |
| --- | ---: | --- |
| `HAIRLINE_DRILL.pad`, `BEAT_HUNT_DRILL.pad` | 12 | one line of a pad: 136.1 px of Inter 600 23 px |
| `HAIRLINE_DRILL.caption`, `BEAT_HUNT_DRILL.caption`, `SPAN_DRILL.caption` | 16 | in the run's pill, beside a level of 8 |
| `CONTOUR_DRILL.alone` | 12 | over the pen's second line, with " · 400¢" after it: 128 px of Inter 600 13 px, 19 drawn |
| `LIT_TRACE.firstTone` | 22 | 128 px of Inter 500 11 px, before the dashes that climb to an "up" tone |
| `LIT_TRACE.secondTone` | 33 | 184 px of the same, centered under the dashed box |
| `LIT_TRACE.went` | 15 | the 19 drawn, as written |
| `LIT_DIAL.root`, `.octave` | 11 | under the arc's ends, 45 px from the screen's edges: "fundamental" stands whole, 12 px from the edge |
| `LIT_DIAL.semitones` | 59 | 358 px of Inter 500 12 px |
| `LIT_STRINGS.pair`, `.inTune` | 46, 53 | 312 and 322 px on a panel |
| `LIT_STRINGS.beating`, `BEAT_RATE.second`, `.every` | 24, 30, 35 | one line of 322 px of Inter 600 13 px: 48 drawn, 30 the rate's |
| `ROOM_LOUPE.higher` | 20 | 142 px of Inter 600 14 px in the round glass, at the widest gap (200¢), where it is narrowest |

The rest has none: Merc's bubble, the "?" sheet, the console's notes and the plate's lines wrap, the Compare names and the
instruments' names are said by a screen reader, and Contour's pads have the 6 of the report's map.

## Builds, chunk lists, sizes

Two builds of the head itself, each with `assert-bundle.mjs` on it (`builds/head2-store`, `builds/head2-all`;
`logs/build-head-2.log`), against main's of 87f9052f3 from `base/` (that commit had none yet, so `base-build` made them, for
everybody):

| Build | Build | Assert | Files |
| --- | --- | --- | ---: |
| store contents | exit 0 | exit 0 | 275, as main |
| all contents (`MERCURYPITCH_CONTENTS=all`) | exit 0 | exit 0 | 279, as main |

| Chunk | store contents | all contents |
| --- | ---: | ---: |
| native main chunk (`index.js`) | 4,614,366 to 4,618,965 (+4,599) | 4,621,354 to 4,625,952 (+4,598) |
| Merc's room (`entry.js`) | 214,546 to 216,217 (+1,671) | 215,088 to 216,759 (+1,671) |
| everything | 15,873,836 to 15,880,101 (+6,265) | 16,131,093 to 16,137,362 (+6,269) |

- No file came or went. The few other chunks that changed did so by 5 or 6 bytes. The language layer's chunk did not change.
- The seven drills' modules sit in the main chunk, and the instruments' four in the room's, as The Grid's and its rods' do.
- `tools/literals-diff.mjs` lists each string the two chunks lost or gained (`logs/literals-store.log`, on the builds before the
  rebase): every one lost is a piece of a sentence that is whole now, or a word the catalogue has.
- **The other four** (without Cloud, the two store binaries, the web's `build:e2e`) are the pull request's: this part adds
  no Cloud sentence, raises no ceiling, and changes none of `vite.config.ts`, `store-contents.mjs`, `assert-bundle.mjs` and
  `cloud-words.mjs`.
- **The web's first paint, read off main's web build** (536d45881, `tools/web-pages-with.mjs`): of this part's files only
  `src/lib/ear/beat.ts` is outside the app's main chunk. It is a chunk of its own, 634 bytes, 130 more now
  (`tools/beat-size.mjs`), and seven pages load it before they can run: the app's six (4,547 of 5,400 KB) and lesson 24
  (179 of 218 KB). Lessons 01 to 06, the mirror's four pages, Drum Night and Piano Night load none of this part.

## Screenshots

Main's store build of 87f9052f3 against the head's, state by state: the same clock, draws, answers and microphone on both sides,
every other host refused, and every word that a state shows or says to a screen reader logged beside its picture
(`tools/shots-shape.mjs`).

| Set | Pictures | Identical | Lines of words |
| --- | ---: | ---: | --- |
| 390 by 844 (`shots/base-final`, `shots/head-final`) | 62 | 59 | 115, of which the report's differs, on purpose |
| 1440 by 900 (`shots/base-wide`, `shots/head-wide`) | 50 | 44 | 87, all the same |

**The nine that differ, each looked at:**

- `report-contour`, on the phone: the report's line, "to up the most." This is the change made on purpose.
- Eight verdicts of Leap and Contour, two on the phone and six wide: letters of "1 semitone", "7 semitones", "12 semitones",
  "Up · 200¢" and "Down · 200¢" stand a fraction of a pixel over (43 to 328 pixels a picture). Main drew each of these captions
  from two or three text nodes, and a message is one. With the captions cut into main's nodes again and no letter changed
  (`SPLIT=1`), **all 26 pictures of the two drills are identical** (`shots/split-phone-final`, `shots/split-wide`).

The states: the two stations' sheets, by tap and by voice; every drill asked, right, and missed each way; the plate of all six,
and Leap's pair practice after it; Echo and Span tapped, sung, with nothing heard, with the microphone refused, and with the
phone's question up; the six "?" sheets; Hairline and Leap at rest, as the Path's fourth week opens them; the Ear Report with
Contour's mix-up on top and with Leap's.

Echo and Span at rest by voice are the pictures with the phone's question up. Their notes on singing a phrase back are drawn
in the wide ones alone: a phone draws no note under the pads (`EarStage.module.css`), on main as here.

**Shown by component tests, not by a shot**: Beat Hunt and Contour at rest, and Echo and Span at rest by tap (no store build
opens them so), a lesson's set of Leap, "1 beat a second" and "a beat every 1.4 s", and the intervals and counts of Compare
that the shots do not ask.

**In the pseudo-language** (the all-contents build of the head, 62 pictures in `shots/pseudo-final`):

- No string of this part stands in plain English (`logs/pseudo-mine-final.log`). 114 of its 153 were drawn or said in brackets.
  The other 39 are Leap's other intervals and counts, Contour's "repeated note" as the pick, "1 beat a second", "a beat every
  … s" and "no beating": the walks and the pins have them.
- Whatever is plain on these screens, whoever's it is (`tools/plain-left.mjs`): the syllables Do to Ti, the cadence's numerals,
  and "Ear Lab" on the Path, which has not moved yet. Nothing else.
- After a miss the run's pill is too long for the room there, as part 5 found with The Grid: Hairline's, Beat Hunt's and Span's
  push the room's right edge out. In English that edge stands where it did, and a caption inside its 16 keeps it there.

## Gates, on the final tree

All on b9ff83bb7, on 87f9052f3. Logs and `exit-codes.txt` in `logs/gates-head/` (those of the head before the rebase, the same
results, in `logs/gates-d14938888/`).

| Gate | Result |
| --- | --- |
| Typecheck, the root's and the app's | exit 0, exit 0 |
| ESLint over the 41 changed code files, `--max-warnings 0` | exit 0 |
| prettier over every changed file but `docs/agent/INDEX.md` | exit 0. That file is its generator's own form and fails on main too; the repository's format gate reads `src` |
| `vitest related` over every changed source | exit 0: 143 files, 1,365 tests |
| `src/features/ear-lab` and `src/lib/ear`, whole (the pins and the walks are in it) | exit 0: 170 files, 1,483 tests |
| `src/lib/i18n` | exit 0: 9 files, 151 tests |
| The app's `i18n-catalogs.test.ts` | exit 0: 4 tests |
| The bundle script's tests, `assert-bundle`, `bundle-languages` and `room-names-source` | exit 0: 3 files, 64 tests |
| `pnpm run test:scripts` | exit 0: 410 tests |
| The tests that read source as text (`src/styles`, the coach's imports, the room kit's surface and more) | exit 0: 12 files, 143 tests |
| `gen-agent-index.mjs --check`, `git diff --check` | exit 0, exit 0 |
| `layers.mjs` | exit 0: 0 new, 0 gone, over 43 changed files |
| `metrics-cheap.mjs --check` | exit 1, for the four counts it does not measure alone. By hand: no function of the 41 files is more complex than on the fork, none is over 15 (`tools/cognitive.mjs`, exit 0), and none of the 103 new imports leads back (`tools/new-cycles.mjs`, exit 0) |
| `scan-added.py` | exit 0. Its four hits here are the code names `practise` and `practising`, which main has |
| Two native builds, each with its assert | exit 0, four times (above) |
| **`i18n-english-diff.mjs`** | **exit 1**, five strings (above) |

Left to the pull request, as you said: the root's whole lint and format, `metrics:check`, `pr:validate`, both whole suites, and
the Android, iOS and web builds.

**main has moved since these ran**, to 5df460980: #1599 (the badges), #1600 (the Karaoke studio on a phone) and #1601 (the
Progress model out of the main chunk, so the sizes above shift by what it saves). None touches a file of this part, and the two
trees merge without a conflict (`git merge-tree`). I did not rebase again and run everything a third time.
`docs/agent/INDEX.md` wants its generator run after that rebase, as always.

## What became of each line earlier parts left for this part

| Their line | What became of it |
| --- | --- |
| Part 1: Echo's `slipNote` and its saved text | The note stays English (the older bench). The saved text is untouched, pinned before the move, and read back for the screen |
| Part 1: `COUNTS` and `ORDINALS` are counts in words, and Compare's names are two in-line forms | `wider` and `narrower` are a sentence for each count; `compareAnswer` and `comparePick` are a `select` each |
| Part 1: every station that asks a set joins `subsetLine` and `subsetRatingLine` with a space | Left as it is: two whole sentences |
| Part 2: `spokenInterval` is string surgery on the English name | Gone. Its words are messages by `itemId` |
| Part 2: the drills' own `title` and `unitShort`; some units carry a space in front | All six read the catalogue. Span's unit after a number is `` ` ${EAR_DRILLS.shortNotes}` ``, the space still the code's |
| Part 2 and the owner's answer: a syllable on its own | `phraseWords` in Echo and Span, for the bank's names, the strip's words come from part 6's `PhraseConsole` |
| Part 3: `title` and `unitLabel` go into Merc's lines in English | Both come from `EAR_DRILLS` |
| Part 3: what Leap hands `compare` ("the fifth", "fourth", "Two semitones wider.") | Messages, above |
| Part 4: Contour's pads read `CONTOUR_DIRECTIONS`, with the forms inside a sentence beside it | Done. The forms are in the drill's module, since the other one has its Spanish already |
| Part 4: `EAR_REPORT.slipsMost` can read the form inside a sentence | Done, commit 432a9255a |
| Part 4: `RoomLoupe.tsx` is this part's, and no walk opened it | Moved, pinned and walked |
| Part 4: "Gap 50.0¢" in the run's pill comes from the drills | `caption` in the three staircases |
| Part 5: `caseOf` for a line with two counts in words | Not needed: no line here has two |
| Part 6: `PHRASE_ANSWER`, `NOTHING_HEARD`, `answerHint` as a function, `phraseWords` | All read. The major scale's syllables read back, which part 6 said was not written yet, is `degreesOfSaved` |

## Decisions where the brief left a choice

1. **"2nd" to "7th" are not an `ordinal`**, as the plan suggested. The interval's name is one `select` by the bank's id for
   each place it stands in: a language needs "la quinta" whole, and Spanish says "justa" where English says nothing.
2. **No message was added to a module that has its Spanish**, since a move writes no translation and typecheck wants every
   key. So "The same" and "the same" are in `contour-drill.messages.ts`, and "The same" stands beside "Same" in two
   modules. Their notes name each other.
3. **`beatWord` was cut at the figure, not moved**: the lessons say it on the website in English and load no language layer.
   `beat-rate.test.ts` holds the English of the two together.
4. **`wider` and `narrower` are eleven sentences each**, not a plural with a number: the English writes the number as a
   word, and a word for a number belongs to its sentence.
5. **The pen's `toldUp` and `toldDown` and the loupe's two names are plurals with one English form**: "cents" and "times"
   follow their number in other languages.
6. **The report's line is a fix in a commit of its own**, because it changes English that is drawn.
7. **The ids are named for their files** (`i18n:ear-leap-drill`), as parts 5 and 6 name theirs, not `i18n:ear-leap`.

## For the Spanish glossary

Drawn in their real slots on the served page (`tools/budgets-hold.mjs`, the runs named `likely`; `logs/budgets-hold-2.log`,
pictures in `measure/hold-2/`), with the words that `docs/i18n/glossary-es.md` and the Spanish on main have (`sonido` for a
tone a drill plays, `más agudo`, `batimientos`, `Sube`, `fundamental`), and likely ones where they have none.

**Do not fit**

- **"El segundo, más agudo"** (21 characters, 157 px) crosses the rim of Hairline's glass by 2 px at a gap of 200¢, the widest,
  where the line stands near the top (`ROOM_LOUPE.higher`, 20). "El primero, más agudo" just stands inside it. "Segundo: más
  agudo" (18) and "El 2.º, más agudo" (17) fit.
- **"El primer sonido" and "El segundo sonido"** take two lines of Hairline's pads, and **"El segundo par"** of Beat Hunt's
  (`pad`, 12). "El primero" and "El segundo" fit, and so do "Primer par" and "Segundo par".

**Fit**: "Distancia", "Separación" and "Diferencia", "Desafinación", "Longitud" in the run's pill (16 beside a level of 8);
"primer sonido" and "el segundo sonido: tú decides" (29 of 33) by the pen; "Sube · 400¢" and "Hacia arriba · 400¢" over it, with
"Igual" or "Sigue igual"; "fundamental" under the dial's end, to the letter (11), with "octava" and "12 semitonos"; "Con
batimientos · 5.6 batimientos por segundo" (293 of 322 px), "Par 1", "Afinado" and "Sin batimientos" on the strings.

**No row in the glossary**

- The **gap** of two tones, as a caption and in "The gap widens." The glossary's `desfase` is a gap in time.
- The **detune** of a pair, the same two places. Main's Spanish has it only as a unit, `cents de desafinación`.
- A pair **beating**, and how fast: "The first pair was beating", "Beating", "5.6 beats a second", "a beat every 1.4 s". The
  glossary has the drill's name `Batimientos`; its two rows for "beat" (`pulso`, `tiempo`) are the music's and wrong here.
- **In tune**, of a pair of tones. The row it has, `afinada`, is a note's.
- Compare's three nouns, **the rise, the fall, the repeated note**. The pads have verbs (`Sube`, `Baja`, `Igual`).
- **Wider and narrower**, of an interval ("Two semitones wider.").
- Span's **"Held. All 3 notes"**. Main's Spanish says `recordar` for it (`notas recordadas`). Its slip is near the row "first
  slip at note 6", `se desvía en la nota 6`.
- The instruments, said by a screen reader: a **pen trace**, an **arc of twelve semitones**, **two strings of light**, an
  **upright scale under a loupe** with two **hairlines** (the drill Hairline is `Por un pelo`, which is no line). The glossary
  has such rows for the rod, the orb and the beam.

**For the translator of `leap-drill`**: `inLine` stands after "That was" and as the second name in two of Merc's lines (the
glossary's row for a slip has the pad's short form there, "6.ª menor te ha sonado a 5.ª justa", and now it can be another),
`compareAnswer` with its article ("la quinta justa"), and `comparePick` after "your" ("tu cuarta justa").

## Noticed and left alone

- **English wording kept to the letter**: a screen reader hears "An arc of twelve semitones: Minor 2nd, 1 semitones" (the
  words drawn say "1 semitone") and "magnified 1 times" at a gap of 50¢ and more. Each is a `plural` with `other` alone
  (`LIT_DIAL.told`, `ROOM_LOUPE.firstHigher`, `.secondHigher`): a `one` mends it when the English may change, with the pins
  that hold it (`lit-shape-english` 131, 230, 241; `resolution-drills` 147; `shape-drills` 226).
- **The refused microphone of Echo and Span is said to nobody** (`PHRASE_ANSWER.micRefused`), as part 6 found in Echo in the
  Wild: the run starts at once on the pads.
- `drills.messages.ts` has no message for the unit "dB shelf" (`WeightDrill.tsx:130`), only "dB boost". Part 8's.

## Notes for the next move

In the repository: CONVENTIONS section 9, beside its topics: a figure said in words by a surface that stays in English, a
move and a module that has its translation, a name that code cut out of another, the drills' form inside a sentence in the
report's line, `walksThrough` and `linesNow`, and the round glass. Nothing for MISTAKES.

- **One value for every draw of a round** (`window.__r` in `tools/shape-lib.mjs`) makes a served drill ask the same question
  in every bundle, where a seeded run of numbers drifts with the load.
- **`tools/budgets-hold.mjs`** reads each budget off its module and draws a text of exactly that length in the served page,
  in English and Spanish letters, with the likely words beside it. It found two budgets of mine too wide, and one too tight.
- **A count written out in the old JSX is several text nodes**, a message is one: a letter can stand a quarter of a pixel over
  ("Screenshots").
- **Start one preview at a time**: they share the folder `.native-public`, and three started together lost one.

## What is left for the next part

Nothing of this part's words is left but those listed under "Left in English, on purpose".

**Part 8 (Color)**

- `ConfusionSection.inLine` in `report-data.ts` is there for Stack: give it the chord's name as a sentence has it, if your
  part writes one. Without it the line reads the pad's name, as today.
- `EAR_DRILLS.unitBoost` has "dB boost" for `ColourDrill.tsx:126`. Once a plate draws it, the note over the units in full in
  `drills.messages.ts` ("No screen draws the milliseconds or the boost in full today.") has to say so. "dB shelf"
  (`WeightDrill.tsx:130`) has no message yet.
- `walksThrough(SCENES, languages)` in `merc/time-drills.fixture.tsx` takes a drill through its scenes in any languages, and
  `linesNow` reads every line it gives the shells. `spokenChord` in `StackDrill.tsx` is what `spokenInterval` was:
  `compareAnswer` and `comparePick` in `leap-drill.messages.ts` are the shape.
- `tools/shots-shape.mjs`, `tools/budgets-hold.mjs` and `tools/shape-lib.mjs` open any drill of any station by its id.

## Housekeeping

- Ports 5510 to 5513 were mine, and every preview and browser I started is stopped.
- `builds/`, `shots/` and `measure/` can go when the pull request is merged. The current ones are `builds/head2-*` and the shot
  folders named above; `builds/head-*` and the others in `shots/` are of the head before the rebase.
- `PR-BODY.md` in the folder is not mine: it came at 16:11 today, while I worked, and I left it as it is. Three things in it to
  look at: 77 of the 78 messages make a test fail when they are left in English (the other is `LIT_TRACE.toldWay`, above); the
  store build's main chunk grows by 4,599 bytes on the new base; and the English diff's base is 87f9052f3.
- `apps/mercurypitch/dist` in the worktree holds the all-contents build of the head.
- The working tree is clean, no stylesheet was touched, and no agent was started.
