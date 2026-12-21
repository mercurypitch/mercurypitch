# Hand-back: phase 4b, part 1, the Ear Lab's shell and drill kit (the English move)

STATE (21 Dec, 22:50 UTC): the code, the docs and every gate are done. IN PROGRESS: the final
builds (`logs/final`), the screenshots of the branch, and the sections marked TODO below. This line
goes once they are in.

Branch `feat/native-v1-i18n-ear-1` in `/home/user/wt/i18n-ear-1`, rebased onto origin/main 76c7ceab0
(Sing part 4) as asked; main had not moved past it when the gates ran. Head: c831f36b6. Nothing
pushed, no pull request. `git log --format='%an|%cn' origin/main..HEAD` shows
`aetheris007|aetheris007` on every commit (seven), each with aetheris007's address on both sides. No
trailers. Of the 2,640 lines the branch adds, none has an em or en dash of its own (one regenerated
row of `docs/agent/INDEX.md` quotes the first line of `banks.ts`, which had its dash before), an
emoji, a British spelling outside the English copy it quotes ("metres"), "calm", a scratch path or a
name for Claude or a model (`logs/branch.diff`, scanned by script).

Everything named below as `logs/`, `tools/`, `bundles/` or `shots/` is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-1/`.

## Commits, oldest first

| Commit | What |
| --- | --- |
| 4dba666ea | test(ear-lab): Sweep the whole Ear Lab library for em dashes |
| f34c32134 | test(ear-lab): Pin the English of the drill shells, the kit and a lesson's set |
| 2baa05cbb | feat(i18n): Move a lesson's set's lines into messages, its counts in words inside them |
| b5cf01a10 | feat(i18n): Move the Ear Lab drill shells' and kit's English into messages |
| 0d9c84822 | test(ear-lab): Walk the drill shells, the kit and a lesson's set in the pseudo-language |
| dd42734cd | feat(i18n): Measure the Ear Lab's run line, phrase strip and slip caption at their fullest |
| c831f36b6 | docs(i18n): Settle what an Ear Lab station hands the drill shells, and how a count is said in words |

No commit touches `scripts/i18n-english-diff.mjs`, its test, `src/lib/i18n/*`,
`apps/mercurypitch/scripts/*` or `vite.config.ts`: this part has no Cloud words, and no module of its
own that a gate folds.

## What moved, file by file

Six messages modules, 69 keys, 112 English strings (a plural's forms and a select's cases counted
one by one). Every string is identical to the English it replaced. Numbers and units keep the
formatting the code gave them.

| Module | Object, id | Keys, strings |
| --- | --- | --- |
| `src/features/ear-lab/ear-stage.messages.ts` | `EAR_STAGE`, `i18n:ear-stage` | 11, 11 |
| `src/features/ear-lab/threshold-drill.messages.ts` | `THRESHOLD_DRILL`, `i18n:ear-threshold-drill` | 17, 17 |
| `src/features/ear-lab/identification-drill.messages.ts` | `IDENTIFICATION_DRILL`, `i18n:ear-identification-drill` | 8, 10 |
| `src/features/ear-lab/ear-room.messages.ts` | `EAR_ROOM`, `i18n:ear-room` | 20, 27 |
| `src/features/ear-lab/merc/lit/lit-chain.messages.ts` | `LIT_CHAIN`, `i18n:ear-lit-chain` | 6, 6 |
| `src/lib/ear/subsets.messages.ts` | `EAR_SUBSETS`, `i18n:ear-subsets` | 7, 41 |

### The drill shells

- **`ThresholdDrillView.tsx`** (the staircases: Hairline, Beat Hunt, The Grid, Drift, Span, and the
  Desk's Color and Weight): the calibration's name as the room's title and on its pad, what it is,
  and the line and note under Begin; the practice run's pad; where the level goes next, four whole
  messages (`levelHolds`, `levelMoves`, and each with its track) where the code glued a track, a
  caption, two values and a unit; the run line's level (`runLevel`); "Playing 1 of 2"; and why a
  stopped run read nothing, once where it was written twice (`stoppedNote()`).
- **`IdentificationDrillView.tsx`** (the naming drills: Leap, Contour, Echo, Stack, Cadence,
  Bassline, The Pull, Subdivide, Critique and the three in the Wild): the verdict as one whole
  sentence around the station's answer (`right`, `wrong`); what a pair practice's player answered
  (`answered`, a `select` on how: named, tapped, sang); Begin's rounds, with a lesson's set
  (`rounds`, `roundsAsking`); where the rating lives (`ratingSource`, `ratingSourceSet`); and a
  round's mark, the plate's tooltip, once where it was built twice (`outcomeTitle`, `missed`). Two
  props changed for the stations: `revealTitle?` is new (the answer standing alone), and
  `answerVerb` is `'named'`, `'tapped'` or `'sang'` where it was any string. No station file changed:
  the three that pass it (Echo, Bassline, Wild Echo) already passed "tapped" or "sang".
- **`TrackPendulums.tsx`**: the strip's label for a screen reader, each track a message joined by code
  with ", ".

### The kit

- **`EarStage.tsx`**: the auto-advance switch's name and its two tooltips.
- **`PhraseConsole.tsx`**: the phrase strip's two names, "2 of 4" (drawn with `withSlots`, so each
  count stays a text of its own as before), "Take one back" and the top rung's note.
- **`RulersNote.tsx`**: "Why no percent", both paragraphs.
- **`answer-mode.ts`** and **`ear-sound.ts`**: the lists `ANSWER_MODES` and `CLICK_VOICES` keep their
  shape; each label and note is a getter over a message, read where it is drawn. No importer changed.
- **`ear-glass.ts`**: the four stops are ids in code (`focused`, `soft`, `clear`, `open`) and names in
  a `select`; the slider's spoken value is one message (`glassValue`), its percent still written by
  code. The exported type `EarGlassLabel`, which was the four English words and which nothing
  imported, is gone.
- **`EarRoomShell.tsx`**: the rack's Room panel, all of it (its kicker and title, Close, the notes,
  the visibility, volume, pace and hold controls with their tooltips, the click section).
  `PANEL_TITLES.room` is two getters; the other four panels' titles stay in English with a comment
  that says why (below).
- **`merc/lit/LitChain.tsx`**: the ladder's four names for a screen reader (Span, Echo, Bassline and
  the Wild's two draw it), "I held under the line" and "first slip at note 2".

### A lesson's set

- **`src/lib/ear/subsets.ts`**: `subsetLine` ("Only P4, TT, P5 and P8 this time, four of the twelve.")
  reads one whole sentence for each pair of counts that can happen (`setLine`, `setLineMetres`), or a
  `plural` in digits for any other; `listWords` joins a list's last word by a whole message for each
  conjunction (`listAnd`, `listOr`); `subsetRatingLine` reads `ratingApart`. `noun` is now the type
  `'metres'` and the joiner `'and' | 'or'`, the only values any caller passed. `countWord` and its
  English words stay for The Chart (part 5) and Gravity (part 6), with a comment saying so.

### Shared files

- `src/tests/visible-copy-em-dash.test.ts`: the sweep widened (see "Existing tests edited").
- `docs/agent/CONVENTIONS.md`, the end of section 9: "The Ear Lab: what a station hands the two drill
  shells, and a count in words." `docs/agent/MISTAKES.md`, before "Process": "Read a slider's
  `aria-valuetext` by hand in a pseudo-language walk" and "Measure a slot beside everything that joins
  its row later in the run". `docs/agent/INDEX.md` regenerated by its script (`--check` exit 0).

### Left in English, on purpose

Only the older bench or a folded branch draws these (the lead's decision 1); `EAR_LAB_WITH_MERC` is on
in every build that ships:

- `EarRoomShell.tsx`: the session bar and the bridge; the Today, Rack ("Instruments"), Readiness and
  Rulers panels' kickers and titles; the "Instruments" name; "Unsealed", "Unmeasured"; the Today and
  Readiness panels' notes.
- `EarStage.tsx`: "Last call" and its label, "Back to the bench", "Auto", "Stop", "Stop the run", the
  swallowed-key note, "Right" and "Wrong", "Run again", "Round by round", the turns strip's name.
- `ThresholdDrillView.tsx`: the mode and progress words ("on the bench", "Trial 3"), "Your call",
  "Next" and "Listening" on the running pad, the parked Next, its own end plate, and the two notes a
  finished run hands the room's plate ("Etched on the glass...", "Practice run: the glass is not
  marked..."), which the room never draws (its plate shows a note only when there is no reading).
- `IdentificationDrillView.tsx`: the progress and mode words, "Round 3", "Rating 1240 → 1244", the
  running pads, its own end plate.
- `TrackPendulums.tsx`: "Three track pendulums in phase: sealed".
- `key-hint.ts`'s `formatKeyHint`, and the lead pads' keycap "Space": the room draws no keycap on a
  lead pad (`merc/skin.tsx`).

Not copy, or not this part's:

- Solfege and Roman numerals (the lead's decision 2), the tracks' letters A, B and C, units, and every
  `StageKey` id.
- The backgrounds' picker on the Room panel (`PremiumBackgroundPicker`) and the "1.5 s" of the hold
  (`formatRevealHold` in `src/features/ear-lab/reveal-pacing.ts`, in no part's list).
- `rightWord` in the plate's numbers (`props.answerVerb ?? 'named'`): the word reaches the reading's
  line in `merc/MercPlate.tsx`, part 4's. It is data here until then.

## Pin tests (commit f34c32134)

Written first and passing on the code before the move (`logs/pins-1.log`); no later commit touches
them (`git diff f34c32134 HEAD` on the three files is empty). 44 tests:

- `src/features/ear-lab/drill-shells-english.test.tsx`, 12 tests, both shells drawn with Merc's room
  switched on and a stand-in stage that keeps what the shell hands it: the pads at rest; the sealed
  protocol's name, status, prompt, line and note; the level's move and hold, in a practice and on
  track B; "Playing 1 of 2"; both stopped notes; the pendulums' name; Begin's rounds, with a set and
  without; the verdict right and wrong around The Pull's lower-case answer; the rating's source, on a
  set and not, and a round's mark right and missed; "You named / tapped / sang ..."; the slip after
  it.
- `src/features/ear-lab/ear-kit-english.test.tsx`, 10 tests: the phrase strip tapped and sung; the lit
  chain's four names, its slip caption and Bassline's held tonic; the pacing switch; the two ways to
  answer; the three clicks; the glass's stops and spoken values; the rulers' paragraphs; the rack's
  Room panel, every word and name in it.
- `src/lib/ear/subsets-english.test.ts`, 22 tests: every count a set can ask of the twelve, the six
  and the five metres; a count past fifteen, with its noun and without; four of the lessons' own sets;
  the lists; the rating's line.

## Existing tests edited

One: `src/tests/visible-copy-em-dash.test.ts` (commit 4dba666ea), as the lead asked (decision 7). Its
entry for the file `src/lib/ear/desk.ts` is now the folder `src/lib/ear`, so each messages module that
lands there is swept, and the comment over the list says so. The wider sweep found no em dash in any
string. No other test changed: `git diff --name-only origin/main...HEAD -- '*.test.*'` lists this
file, the three pins and the three walks.

## English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` on the final tree
(`logs/gates/english-diff.log`): **exit 0, "the static English held". Static English: the same on both
sides, 95 strings.**

**No phrase passes by the rule of one or two words**: a phrase that passes that way is listed under
"Static strings the other side builds with values", and the report has no such section for this
branch.

**Strings built with values that differ, each with its pin:**

| String | Where | Pin |
| --- | --- | --- |
| "{}{} holds at {}{}" (only at the fork) | `ThresholdDrillView.tsx:200` | the next two rows, which take it apart |
| "{} holds at {}" | `threshold-drill.messages.ts:51` | shells, "says where a practice run's level goes next, or that it holds" |
| "Track {} · {} holds at {}", "Track {} · {} {} → {}" | `threshold-drill.messages.ts:55`, `56` | shells, "names a calibration's track before its level's move" |
| "You named {}", "You tapped {}", "You sang {}" | `identification-drill.messages.ts:31` to `33` | shells, "says what a pair practice's player answered, in the station's verb" |
| "{} rounds", "{} rounds · {}" | `identification-drill.messages.ts:38`, `41` | shells, "offers Begin at rest, with the rounds and a set's answers" |
| "{} (answered {})" | `identification-drill.messages.ts:50` | shells, "names where the rating lives, and a lesson's set's apart" |
| "{} · {} room visibility" | `ear-room.messages.ts:50` | kit, "names the glass's four stops, and says each with its share", and "names the panel and every control in it" |
| "Only {} this time, {} of the {}{}." (only at the fork) | `subsets.ts:175` | the next four rows |
| "Only {} this time, two of the twelve." to "eleven of the twelve." | `subsets.messages.ts:46` to `55` | set, "says %i of the twelve in words" (2 to 11) |
| "Only {} this time, two of the six." to "five of the six." | `subsets.messages.ts:42` to `45` | set, "says %i of the six in words" (2 to 5) |
| "Only {} this time, two of the five metres." to "five of the five metres." | `subsets.messages.ts:60` to `63` | set, "says %i of the five metres in words" (2 to 5) |
| "Only {} this time, {} of the {}.", "... of the {} metres." | `subsets.messages.ts:57`, `66` | set, "writes a count past fifteen in digits, with or without its noun" |
| "{} or {}" | `subsets.messages.ts:37` | set, 'lists with "and", or with "or" where it is asked for' |

"shells" is `drill-shells-english.test.tsx`, "kit" `ear-kit-english.test.tsx`, "set"
`subsets-english.test.ts`.

**Strings written a different number of times**: "Room visibility", "Stage volume", "Auto-advance",
"Hold after the verdict", "Begin", "Calibration" and the two stopped notes, each 2 at the fork and 1 at
the head: one message read in both places.

## Pseudo-language walks (commit 0d9c84822)

21 tests, all passing on the final tree, and all 21 failing with the base's sources put back under
them, so none is vacuous.

- `src/features/ear-lab/drill-shells-pseudo.test.tsx`, 10 tests: both shells drawn in `en-XA` with a
  station whose own words come through `pseudoLocalize`, so whatever is left in plain English is the
  shell's. At rest, the sealed protocol, a level's move and hold on a track and off, the run line,
  the playing sound, both stopped notes, the pendulums; Begin with rounds and a set, the verdict both
  ways, the rating's source and each round's mark, and the three verbs. Left and named: the lead pads'
  keycap "Space".
- `src/features/ear-lab/ear-kit-pseudo.test.tsx`, 9 tests: the strip, the chain, the settings words, the
  rulers and the Room panel. Left and named: the rungs' solfege and Roman numerals, and "1.5 s". The
  panel is swept without the backgrounds' picker, and each slider's `aria-valuetext` is checked by
  hand (the new MISTAKES entry).
- `src/lib/ear/subsets-pseudo.test.ts`, 2 tests: every count's sentence, and the lists and the
  rating's line.

## Budgets, and how they were measured (commits b5cf01a10 and dd42734cd)

Each budget is the room a slot gives its words at 390 x 844 in a store-contents build (this part's
first base, b0c80a476, served on 127.0.0.1:5460 with every other host refused; the slots only the web
draws, in its web build), over the wider of the English and the Spanish pangrams' average advance in
the slot's own font (the English is the wider every time). `tools/measure-lab.mjs` and
`tools/measure-lab2.mjs` read the slots (`logs/measure-lab-base.json`, `measure-lab-echo.json`,
`measure-lab2.json`); how each was reached is written over each `BUDGETS`. `catalogs.test.ts` holds
every budget to its English.

| Key | Slot | Font (advance) | Room | Budget |
| --- | --- | --- | --- | --- |
| `begin` | the lead pad's name, beside its line | Inter 600 16 px (8.04) | 322 px less 14, shared | 7 |
| `ritualSub`, `rounds`, `roundsAsking` | the line beside Begin | Inter 500 14 px (6.97) | the rest: 251.7 px | 36 drawn; 36, 37, 21 |
| `practice`, `practiceSub` | the practice run's pad | as above | 322 px less 14, shared | 17 and 24 |
| `calibration`, `calibrationSub` | the outlined pad under it | Inter 600 15 px (7.53), 500 13 px (6.48) | 319 px less 13.4, shared | 14 and 30 |
| `runLevel` | the run line's pill, beside "about 88 left" and the trace | Inter 600 13 px (6.53) | 163.4 px | 25 drawn, 27 |
| `playing` | the row under the pads | Inter 500 13 px (6.48) | 167.8 px | 25 drawn, 32 |
| `phraseCount` | the end of the strip's first row, after six wide syllables | Inter 500 13 px (6.48) | 49.6 px | 7 drawn, 15 |
| `takeOneBack` | a row of the strip | Inter 600 13 px (6.53) | 310 px | 47 |
| `answerTap`, `answerSing` | a station's two "Answer by" buttons, beside their icons | Inter 600 15 px (7.53) | 120.9 and 111.8 px | 16 and 14 |
| `click` | one of three buttons on The Grid's "?" sheet | Inter 600 15 px (7.53) | 84.6 px | 11 |
| `heldUnder` | under Bassline's ladder, at its right end | Inter 500 11 px (5.48) | 292 px | 53 |
| `firstSlip` | under the bead that slipped | Inter 500 12 px (5.98) | 146.4 px | 24 drawn, 29 |

How the less plain ones were reached:

- **The run line** first measured 245.7 px, 37 characters, in the state it opens in. After the second
  answer the staircase's trace (72 px and its gap) joins the pill, and the count beside the level can
  take a second digit ("about 88 left", 78.6 px): 163.4 px are left. The screenshots show the trace in
  the pill from the second miss on (`shots/base2/hairline-miss-2.png`).
- **The pads at rest** are drawn only where a drill's room opens without starting its run: on the web,
  from the Path or a lesson's link. The ritual's Begin, which a store build draws, has the same pad,
  row and fonts, so it stood in for them; the web's Leap on a lesson's set was measured and is the
  same 358 px.
- **`firstSlip`** is centered under its bead. Echo's longest phrase has six beads; under the fifth
  there are 73.2 px to the 16 px margin on the near side. Under the last bead the English itself does
  not fit (see "Noticed and left alone").
- **`takeOneBack`** has a row to itself: with four wide syllables in the strip the English already
  wraps onto one.
- **Placeholders** are counted at their widest as drawn, and each budget gets back what they count
  over that as written: `{caption}` 6, `{level}` 8, `{n}` in rounds 2, `{asks}` 22 ("major and
  dominant 7th", Stack's).
- **No budget**: what only a screen reader hears; the tooltips; the paragraphs; the verdicts and the
  level's move (Merc's bubble wraps); the plate's source line (a paragraph); the set's sentences. The
  rack's Room panel has none because no build can open it (see "Noticed"), so it could not be
  measured: its slots take a budget once one does.

## Builds

TODO

## Screenshots

TODO

## Gates, on the final tree

Run once, on c831f36b6 on origin/main 76c7ceab0, by `tools/gates-final.sh`, each gate's log in
`logs/gates/` and its exit code in `logs/gates/exit-codes.txt`:

| Gate | Exit | What it said |
| --- | --- | --- |
| `pnpm check` (root: typecheck, `lint:fix`, `fmt:write`) | 0 | 0 errors; ESLint's 13 warnings, all in six files this part does not touch |
| The tree after `pnpm check` | 0 | clean: nothing to fix or format |
| `pnpm run metrics:check` | 0 | "No regressions against docs/agent/code-metrics.baseline.json." |
| `pnpm run test:scripts` | 0 | 398 tests, 398 pass |
| `npx vitest related --run` on the files the branch adds or changes | 0 | 51 files, 394 tests |
| The tests that read this part's files as text, by name (19, among them `fold`, `merc-lines`, `room-look`, `ear-rooms`, `room-surface`, `trap-key-handlers`, `visible-copy-em-dash`, `catalogs`) | 0 | 19 files, 477 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 | "docs/agent/INDEX.md is up to date." |
| `node scripts/i18n-english-diff.mjs origin/main HEAD` | 0 | the static English held (above) |
| `npx vitest run src/lib/i18n` (the catalogs and their budgets) | 0 | 8 files, 139 tests |
| `pnpm check` in `apps/mercurypitch` | 0 | `tsc`, ESLint and Prettier's check |
| `npx vitest run` in `apps/mercurypitch` (all) | 0 | 312 files, 3,247 tests |
| `npx vitest run src/i18n-catalogs.test.ts` in `apps/mercurypitch` | 0 | 4 tests |
| `pnpm pr:validate` | 0 | formatting of 27 changed files, lint of 25, no whitespace errors |
| The tree after the gates | 0 | clean |

`src/features/ear-lab/merc/fold.test.ts` passes unchanged: no line it reads was touched. No Node
harness (a Playwright spec, the store shots, a script) reaches any file of this part through its
value imports (`tools/node-graph.mjs`: 564 entry files, 762 files reached, none of the 25 this part
adds or changes), so nothing here is loaded without Vite.

## Decisions where the brief left a choice

- **The verdict is the shell's sentence, the answer the station's words** (the first shape). The
  shells had glued "Yes. " and "That was " to a name the station wrote for the middle of a sentence,
  and upper-cased its first letter in code to open one. The sentence is now one message with the
  answer in its placeholder, and a station can hand over the answer in both forms. `revealTitle` is
  optional, and without it the shell still upper-cases the first letter, so no station had to change
  here and the English is the same; the convention says which stations must give it when they move.
- **How the singer answered is a case, not a word** (`answered`): a language that conjugates the verb
  differently, or writes the sentence another way round, writes each whole. The same word also goes to
  the plate as `rightWord`, which is part 4's to settle, so it stays data there.
- **A count in words is a case of the sentence that holds it** (the second shape). `setLine`'s cases
  are named by both counts (`'4/12'`), since both words sit in one sentence and either may agree with
  something. A `plural` beside it writes any other pair in digits, which keeps a new bank from
  breaking the line. The base wrote such a pair in words up to fifteen ("one of the twelve"); no set
  can ask it (a set has two answers or more and never all of them, but for Subdivide's bars, whose
  five metres have their case), so the English a singer sees is the same.
- **A noun after the count gets sentences of its own** (`setLineMetres`), and `subsetLine`'s third
  argument is typed to the nouns that have them, so a new noun does not compile until its sentences
  exist.
- **One `calibration` message** serves the room's title and the pad: a coined name is one message (the
  lead's decision 3).
- **`withSlots` for "2 of 4" and "first slip at note 2"**: the page keeps the text nodes it had, and a
  language can put the two numbers in either order.
- **The line under a verdict keeps `' · '` in code** (`You tapped the second · first slip at note 2`):
  it joins two whole phrases, the shell's and the station's.
- **The Room panel moved though no build opens it today**: the parts plan has it here, and it opens
  again the day a drill's console is drawn at rest. It has no budgets for the same reason.

## For the Spanish glossary

The glossary's words (pull request 1542) and the widest natural Spanish for each slot, drawn in the
slot's font. **Three do not fit:**

- **`roundsAsking`**: "{n} preguntas · {asks}" is 22 characters as written, over its 21. *Pregunta*
  for a round is 3 characters longer than "round". It holds only beside the longest set ("major and
  dominant 7th"); the way out is a shorter `{asks}` in Stack's own words (part 8), or *pregs.*
- **`firstSlip`**: "primer fallo en la nota {note}" is 30, over its 29. "fallo en la nota {note}" (23)
  and "primer fallo: nota {note}" (25) fit.
- **`listAnd`**: "{list} y {last}" cannot follow the rule that *y* becomes *e* before a word that
  opens with an i sound. The lists are of interval names, degrees, chords and meters; none of the
  English ones opens so, but the Spanish names decide. If one does, the join wants the platform's own
  list formatting, in the layer.

Those that fit, as written against their budget: "Ronda de práctica" 17 of 17, "Empezar" 7 of 7,
"Cantar o tocar" 14 of 14, "unas 50 preguntas · marca el cristal" 36 of 36, "Calibración" 11 of 14,
"Quitar la última" 16 of 47, "{count} de {n}" 14 of 15, "Suena {step} de {n}" 19 of 32. "Empezar"
and "unas 50 preguntas · marca el cristal" share a row and take all of it.

The run line's level counts "about 88 left" beside it, as the English writes it (78.6 px). The natural
"quedan unas 28" is 99.9 px, 21 px more: `RunLine.tsx`'s own message (part 4) should be held to 12
characters, or it takes 3 of the level's.

## Noticed and left alone

- "first slip at note 6" under the last of Echo's six beads runs about 8 px past the screen's right
  edge at 390 px, in English, before and after this change. The caption is centered under its bead; an
  anchor at the end for the last two beads would hold it.
- In a pair practice the room says a miss to a screen reader as "That was Perfect 4th. Listen again.
  You named Minor 2nd Four semitones wider. ...": `MercDrillRoom.tsx:279` joins the three with a
  space, and the middle one has no full stop. Main's convention is whole messages joined with ". "
  (part 4's file).
- "metres" is the English copy's one British spelling (Subdivide). Kept, as every string is.
- `merc/room.module.css` writes "Your phrase" and "Your roots" in `content:`, the empty strip's words:
  no messages module reaches them there (part 4 has the file's words; the two need an element or an
  attribute the stylesheet reads).
- The rack's Room panel opens only from The Grid's idle line, and every way into The Grid's room
  starts its run, so no build draws the line or the panel. The pins and the walk hold its words.
- In Merc's room `ConsoleNote` is not displayed, so a set's sentences and the ritual's terms are in the
  page but unseen.
- `formatRevealHold` ("1.5 s", `reveal-pacing.ts`) is in no part's list. It is a number with its unit,
  so phase 6's.

## Notes for the next move

- **Measure a row with everything that joins it later in the run**, and read the component for what
  that is (MISTAKES). Two of my budgets were half again too large until the trace and the wide
  syllables were in.
- **`aria-valuetext` is invisible to every sweep** (MISTAKES). Part 4's meters and part 8's faders have
  them.
- **Walk a shell with a station whose words come through `pseudoLocalize`**: what the sweep then finds
  is the shell's own. A station's walk is the other way round, with the real shell.
- **`tools/shots-lab.mjs`** is deterministic: two runs of one build are pixel-identical in every state
  (its random numbers restart with each burst of calls, so each trial asks the same question). Rows on
  a station's sheet are picked by their English names, which part 2 moves: in the pseudo-language the
  names will be bracketed, and still hold the English letters only if the sweep's marks are stripped,
  so pick them by place there.
- **Room rules worth knowing before writing a shot:** a right answer moves on by itself after 1.5 s; a
  miss parks on `merc-next`, sometimes only after the room has played the two again, so wait for
  that button and not for the reveal. In a rated run the line under the verdict is not drawn; in a
  practice it is. A pair practice is offered on a rated plate (`merc-slip-practise`).

## What is left for the next part

Nothing of this part's words is left but those listed under "Left in English, on purpose". What the
parts after it need:

**The two shapes** (both in CONVENTIONS section 9, its last block):

1. **What a station hands the shells.** Words as props read from the station's own module where it
   draws the shell (`prompt={LEAP.prompt}`), functions that read when called, and lists built in a
   function or a memo. The answer as `revealName` (in line) and `revealTitle` (standing alone), two
   `select`s with the same cases. `answerVerb` as one of the shell's cases. `levelCaption` as a
   heading names a quantity, 16 characters at most.
2. **A count in words.** Inside the sentence that says it, as `select` cases (named by both counts
   where there are two) beside a `plural` in digits, the cases listed in code under the messages' own
   type. A noun after a count gets sentences of its own. No shared list of number words.

**Part 3 (Merc's lines and the day's close)**
- `merc-lines.ts:220` (`counted()`) is a count in words: the second shape.
- `untouchedLine(source, rating)` ("Nothing rated: Leap rating stays 1180") puts the shell's
  `ratingSource`, a message written to stand alone, inside a sentence. It wants the drill's name and
  whether it was a set, and a sentence for each.
- `compareLabel` and `compareHint` read what LeapDrill's `compare.names` and `difference` give them
  (part 7), in line.

**Part 4 (Merc's bench, drill room, plates and report)**
- `rightWord` on the plate: make it a case, as `answered` is. Its values: "named", "tapped", "sang"
  from this shell, "tapped back clean" from Pulse and "tapped clean" from The Chart. `settlingNoun`
  ("answers", "calls") is the same kind.
- `MercPlate.tsx:316` writes "{source} · higher is surer", two phrases joined.
- The live region's join (above), and the two `content:` words.
- `report-lines.ts:24`: `countWord`, `timesWord` and `sealsCaption`, the second shape.
- `RunLine.tsx`'s "about 28 left" has 12 characters (above).
- A unit that is a word: Span's `unitShort` is " notes", glued to a number by this shell, `merc-lines`,
  `MercPlate`, `LitStaircase`, `MercReport`, `stations` and the instruments. English and Spanish are
  safe (Span's least is 2), but a language whose noun changes with the number needs the level as a
  `plural`.

**Part 5 (Time)**
- `LitPendulum.tsx:43` writes a count in words: the second shape.
- The Chart glues `listWords(gridsOf(bank))` to " only", `listWords(none, 'or')` to ", none with ", and
  `chartSetLine` writes "Only two of the six charts this time" with `countWord` twice.
- The tap pad's keycap "Space" (Pulse, The Chart) is drawn by the kit's `TapPad`, which the room draws
  too: TODO-KEYCAP

**Part 6 (Function and the Wild)**
- Gravity glues `listWords(labels, 'or')` into its prompt and `countWord(labels.length)` into "Which of
  the two was that?". With The Chart's gone, `countWord` and `COUNT_WORDS` go too.
- The Pull's names open lower case: it must give `revealTitle`.
- Echo in the Wild repeats "first slip at note {n}" in its `slipNote`: read `LIT_CHAIN.firstSlip`.

**Part 7 (Resolution and Shape)**
- Echo's `slipNote`, the same. `LeapDrill`'s `COUNTS` and `ORDINALS` are counts in words, and its
  `names` give "the fifth" and "fifth", two in-line forms.

**Part 8 (Color)**
- Bassline's `slipNote`, the same. Stack lower-cases its chords' names in code for a set
  (`item.name.toLowerCase()`): it needs an in-line form of its own, and a short one (above).

**Every station that asks a set** joins `subsetLine` and `subsetRatingLine` with a space: two whole
sentences, which may stay as it is.
