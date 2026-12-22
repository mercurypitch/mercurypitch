# Phase 4b, part 4: Merc's bench, the drill room, the plates and the report: hand-back

Branch `feat/native-v1-i18n-ear-4`, worktree `/home/user/wt/i18n-ear-4`. Head **535fe78f4**, 10 commits, aetheris007 author and
committer of each, no trailers, nothing pushed. The working tree is clean. It stands on main's f93256501 (#1589), rebased for the
last time on 22 December, so #1585 to #1589 are in it. The rebase met two things: the generated `docs/agent/INDEX.md`, and a note
that #1589 and this branch had put at the same place in `docs/agent/MISTAKES.md`. Both notes stay.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-4/`.

**Five things to know first**

1. **The English diff exits 1, and no word on screen changed in the move.** It names 41 strings: the 39 captions that count the
   Ear Report's seals ("Three seals in twelve weeks."), which the old code built from a list of number words; "Your roots",
   which a stylesheet drew; and "· about 3 min", which is inside a whole message now. Each is pinned. See "The English diff".
2. **One commit changes drawn English, on purpose: 038cb437c**, the small fix the plan asked for after the move. Merc's line
   over a plate says "The second slipped to the first twice." and "Up slipped to down" where it had "to The first", "to Down".
3. **No message of a module that was on main was added, changed or removed**, so no Spanish has to follow. Four of those
   modules have a comment changed (`merc-lines`, `pull-drill`, `lit/lit-staircase`, `rhythm-drills`).
4. **All of what part 5 left for this part is wired** (your five items), and every line the other parts left: see "What became
   of each line".
5. **Two places are tight for the glossary's Spanish.** After a miss, "Otra vez", "Comparar" and "Siguiente" fit their row since #1588,
   and "Oír otra vez" does not; the budgets alone do not hold that row, and "Budgets" says why. Over a pad of The Grid, `tu respuesta`
   for "Your pick" does not fit. See "For the Spanish glossary".

## Commits, oldest first

| Commit | What |
| --- | --- |
| 390044e65 | test(i18n): Pin the English of Merc's bench, drill room, plates and report |
| 6be66facf | feat(i18n): Move the Ear Lab's headline and the report's names to messages |
| 0aad724a3 | feat(i18n): Move Merc's bench and its glass to messages |
| af0b39ccf | feat(i18n): Move the Ear Lab's plates to messages |
| 70213c99d | feat(i18n): Move the Ear Report to messages |
| dd2c67f8a | feat(i18n): Move the Ear Lab's drill room to messages |
| b4e40c77b | test(i18n): Hold the earlier Ear Lab walks to the words that have moved |
| 22866cc71 | test(i18n): Walk Merc's bench, room, plates and report in the pseudo-language |
| 038cb437c | fix(ear-lab): Say the answer given as a sentence has it in Merc's line |
| 535fe78f4 | docs(i18n): Say what the Ear Lab's bench and room taught the move |

56 files, 5,093 lines added and 533 removed; 3,439 of the lines added are tests and their fixtures.

## What moved, file by file

Seven new messages modules, 142 keys and 206 English strings (a plural's forms and a select's cases counted one by one,
`tools/count-keys.mjs`):

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/features/ear-lab/ear-headline.messages.ts` (`EAR_HEADLINE`, `i18n:ear-headline`) | 8 | 9 |
| `src/features/ear-lab/contour-directions.messages.ts` (`CONTOUR_DIRECTIONS`, `i18n:ear-contour-directions`) | 1 | 3 |
| `src/features/ear-lab/merc/mercury-index.messages.ts` (`MERCURY_INDEX`, `i18n:ear-mercury-index`) | 12 | 12 |
| `src/features/ear-lab/merc/bench.messages.ts` (`EAR_BENCH`, `i18n:ear-bench`) | 15 | 15 |
| `src/features/ear-lab/merc/plate.messages.ts` (`EAR_PLATE`, `i18n:ear-plate`) | 24 | 34 |
| `src/features/ear-lab/merc/report.messages.ts` (`EAR_REPORT`, `i18n:ear-report`) | 47 | 94 |
| `src/features/ear-lab/merc/drill-room.messages.ts` (`DRILL_ROOM`, `i18n:ear-drill-room`) | 35 | 39 |

| File | What its words read now |
| --- | --- |
| `EarLabDashboard.tsx` | `headline()`: `EAR_HEADLINE`, the month through `formatDate`. The older bench's own words stay (below) |
| `report-data.ts` | the four drills' names from `EAR_DRILLS`, a degree through `degreeWord` and `degreeInFull`, intervals and chords by the bank's names, Contour's directions from `CONTOUR_DIRECTIONS`. All read as they are drawn |
| `merc/report-lines.ts` | `EAR_REPORT`, `MERC_LINES.times`. `NUMBER_WORDS`, `countWord` and the code that made a capital are gone: a caption is a whole sentence for each count to twelve and a `plural` in digits beside it, picked by `countedLine` |
| `merc/MercReport.tsx`, `merc/HistoryChart.tsx` | `EAR_REPORT`, `MERCURY_INDEX`, `EAR_HEADLINE.sealed`, `MERC_LINES.earReport`; "Hairline, Leap and Stack" through `EAR_SUBSETS.listAnd`; has and have are cases |
| `merc/MercBench.tsx`, `merc/Glass.tsx` | `EAR_BENCH`, `MERCURY_INDEX`, `EAR_STATIONS`, `EAR_PATH`, `MERC_LINES`, `IDENTIFICATION_DRILL.rounds` |
| `merc/MercPlate.tsx`, `merc/room-policy.ts` | `EAR_PLATE`, `MERCURY_INDEX`, `MERC_LINES`, `ROOM_KIT.done` |
| `merc/MercDrillRoom.tsx`, `PinnedRow.tsx`, `RunLine.tsx`, `Sheets.tsx`, `skin.tsx`, `room-context.ts` | `DRILL_ROOM`, `MERC_LINES`, `EAR_ROOM`, `ROOM_KIT.yourTurn`, `LIT_STAIRCASE.answers`, `RHYTHM_DRILLS.roundTrip` |
| `merc/room.module.css` | the empty strip's word is `var(--strip-empty)`, which the room sets from `DRILL_ROOM.yourPhrase` or `yourRoots`; Bassline's own rule is gone |
| `merc/merc-lines.ts` | the constants `REPORT_LINE`, `INDEX_MEANING` and `SEALED_SMALL_PRINT` are gone. `plateLine(plate)` came here out of the room, which had grown past 800 lines |
| `stage-room.ts` | the run line's `noun` and `settlingNoun` are typed ids now ('Round', 'Call', 'Chart'; 'answers', 'calls', 'charts'), with a comment that none is drawn |
| `merc/session.ts`, `merc/lit/LitStaircase.tsx` | nothing left to move: the first holds stored ids (part 3 has their words), the second is part 5's work |

### Left in English, on purpose

- **The older bench** (your decision 1; the planner's note to move this file whole is older), in `EarLabDashboard.tsx`: the three
  `lede` lines of `headline()` (105, 124, 130), "At the bench" (184), "The instruments" (227), the row's name (243), "Unsealed" (255),
  "Unmeasured" (256), "· settling" (267).
- **Numbers, for the part that moves them**: "+31" and "−4" (`MercBench.tsx`, `MercReport.tsx`), a value and its unit joined by
  a space ("9.4 ¢": `MercBench.tsx`, `MercReport.tsx`, `MercPlate.tsx`, `session.ts`), the volume's percent
  (`formatEarVolume`), "ms", and `--` for no reading.
- **A unit that is a word**, Span's "notes", is still glued to its number by code on the plate and on its staircase.
- Ids: 'Round', 'Call', 'Chart', 'answers', 'calls', 'charts', 'rating, settling'; the test ids, `data-merc-room` and the
  storage key `mercurypitch_ear_merc_today`.

## Your list of words still in English

Every one has a message now, but for these: "Gap 50.0¢" is Hairline's caption through `THRESHOLD_DRILL.runLevel` (part 7's
words). READING, THE INSTRUMENT, SOUND and WHY NO PERCENT are the stylesheet's capitals of `EAR_PLATE.reading`,
`DRILL_ROOM.instrument`, `.sound` and `.whyNoPercent`. The rest, by where they are:

| Words | Message |
| --- | --- |
| Not sealed, Sealed (badge), Unmarked, Calibrate | `MERCURY_INDEX.notSealed`, `.sealed`, `.unmarked`, `.calibrate` |
| Sealed {date}., Run a calibration to mark the glass. | `EAR_HEADLINE.sealed`, `.unmarked` |
| Today, 0 of 3 · about 3 min, Stations, 19 instruments, All three done. See the day, Next milestone: | `EAR_BENCH.today`, `.ahead`, `.stations`, `.instruments`, `.seeTheDay`, `.nextMilestone` |
| 8 rounds, 4 turns | `IDENTIFICATION_DRILL.rounds`, `MERC_LINES.turns` (both on main) |
| The Ear Path, 6 of 11 lit | `EAR_PATH.title`, `.count` (on main) |
| Ear Report, Which sounds your ear mixes up, ... | `MERC_LINES.earReport`, `.reportLine` (on main) |
| Unmeasured, lower is finer, rated per song | `EAR_STATIONS.unmeasured`, `.lowerIsFiner`, `.ratedPerSong` (on main) |
| higher is surer, Rated run, Practice, Where it slipped, heard as, Run again, Next for today, What the Index counts | `EAR_PLATE.higherIsSurer`, `.run`, `.practice`, `.whereItSlipped`, `.heardAs`, `.runAgain`, `.nextForToday`, `.whatIndexCounts` |
| Done | `ROOM_KIT.done` (on main) |
| Round 1 of 12, Call 2 of 12, Chart 2 of 12, Track 2 of 3, about 20 left | `DRILL_ROOM.round`, `.call`, `.chart`, `.track`, `.left` |
| End the run | `MERC_LINES.endRun` (on main) |
| Resume, Compare, Hear it again, Hear it again · 1 left, Next, Next in a moment, Your call, Your pick, Your phrase, The answer, Closed | `DRILL_ROOM.resume`, `.compare`, `.again`, `.againLeft`, `.next`, `.nextSoon`, `.yourCall`, `.pick`, `.yourPhrase`, `.truth`, `.mic` |
| Your turn | `ROOM_KIT.yourTurn` (on main) |

## Pin tests

Six files, 78 tests, written first. They pass on 390044e65, the commit before the move, on main's f93256501
(`logs/pins-before-f93256501.log`, exit 0), and on the head.

| File | Tests | What it holds |
| --- | ---: | --- |
| `ear-headline-english.test.ts` | 5 | every headline: nothing read, one seal, two, cents alone, cents after a week |
| `report-data-english.test.ts` | 5 | the drills' names, and each answer as the map has it, short and in full |
| `merc/report-english.test.tsx` | 15 | the page before anything is measured, each card, every cell of a map, the captions for 0 to 14 seals over each range, the charts' names |
| `merc/bench-english.test.tsx` | 8 | the bench empty, with a day begun, done and on its way; every station's name; the glass |
| `merc/plates-english.test.tsx` | 15 | the four plates in each of their states, their names, badges and buttons |
| `merc/room-english.test.tsx` | 30 | the header, the run's line, the pads' names, the pinned row, the strip, the mic, every sheet, and what Merc says over each plate |

`ear-record.fixture.ts` writes a player's record through the store's own writers, `merc/plates.fixture.ts` a plate of each kind,
`merc/drill-room.fixture.tsx` opens the room on any beat.

**Existing tests I edited, and why**

- `merc/report-lines.test.ts`: the `countWord` test went with the function. The captions for 0 to 14 are in my pins.
- `merc/merc-lines-english.test.ts`: reads three messages where it read the three constants. No string changed.
- `merc/merc-lines-pseudo.test.tsx`, `merc/stations-pseudo.test.tsx`, `time-drills-pseudo.room.test.tsx`,
  `function-wild-languages.room.test.tsx`: the words they let pass by name are messages now, so the excuses are gone and the
  walks are strict. The last one keeps three words of the chord orbs (part 8's `LitOrbs.tsx`).
- `merc/time-drills.fixture.tsx`: the stand-in engine plays a tone and a chord too, for `slip-names.room.test.tsx`.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main`: **exit 1**. The whole output is `logs/gates-head/english-diff.log`; its verdict:

```
i18n-english-diff: the static English changed (1 string only at the fork, 40 only at the head).
```

| The script's line | Built on the fork (f93256501) from | Pin, which passes before the move |
| --- | --- | --- |
| only at the head: "No seals in the last four weeks.", "One seal in four weeks.", ... "Twelve seals so far.": 39 lines, `report.messages.ts:79` to `123` | `merc/report-lines.ts`: `NUMBER_WORDS` (24 to 38), `countWord` (41), `RANGE_SAID` (46), and the template of `sealsCaption` (57 to 68), which made the capital, the plural and the range | `report-english.test.tsx:268` to 301, every count from 0 to 14 over each of the three ranges, whole; on the page itself 115, 133, 438 to 444 |
| only at the head: "Your roots", `drill-room.messages.ts:81` | the stylesheet `merc/room.module.css:631`, `content: 'Your roots'`. The script reads no stylesheet | `room-english.test.tsx:359` to 363, which reads the rule the element gets, before and after |
| only at the fork: "· about 3 min", `merc/MercBench.tsx:358` | the end of the row "0 of 3 · about 3 min", whole now in `EAR_BENCH.ahead` | `bench-english.test.tsx:106` |

The script is not changed on this branch, in any commit, and no message was worded for it.

**Phrases of one or two words that pass by its rule**, each with its pin:

| Phrase | The script's reason | Pin |
| --- | --- | --- |
| "Your phrase" (head) | "the fork built it: `{} phrase`", which is chance: that is #1586's count of the Field Book's phrases. Its real source is the stylesheet, `room.module.css:621` | `room-english` 360, 361 |
| "four weeks", "twelve weeks", "so far" (fork) | whole in the captions above | `report-english` 268 to 301 |

**Every other string it lists, with its pin** (`tools/mine/diff-pins.mjs`; the files are the six above, by their short names):

| Listed | Pin |
| --- | --- |
| "sealed index {}{}" and its two messages | bench 172, 351, 354; plates 281, 300 |
| "{}: from {} on {} to {} on {}{}; {}." and its eight messages; "{} sealed"; "drawn so rising means finer" | report 109, 127, 149, 347 to 385 |
| "{} of {}{}lit" | bench 148, 227, 308 |
| "{}heard as{}{}{}", "{} heard as {}" | plates 177 to 179; room 118 to 166 |
| "{} · higher is surer", "higher is surer" | plates 166, 217; room 129 |
| "Provisional: settling for {} more answers / calls / charts" | plates 196 to 204 |
| "You answer {} as {}" | report 204, 206, 259 |
| "The staircase so far: {} answers, {} turn{}" | room 242, 245, 248 |
| "in the last {}", "{} {}. Only a calibration moves it.", "Only a calibration moves it.", "{} seals in ..." | report 268 to 301; 115, 133 |
| "Nothing sealed yet. {}", "{} No mix-ups so far." | report 77; `report-lines.test.ts` 114 to 142, which was there before |
| "{} cent.", "{} cents." | headline 76, 87 |
| "{} of {} · about 3 min", "{} of {} done" | bench 106; 179, 244, 262 |
| "Round / Call / Chart {} of {}" | room 96, 266, 268, 272 |
| "flat {}", "sharp {}" | room 297 to 299 |
| "{}, sealed: {}", "Tracks {}" | plates 279, 280 |
| "{}: right / skipped / missed" | plates 169 to 172, 234 to 237 |
| "{} has / have no readings yet. ...", "{} has / have no mix-ups yet. ..." | report 405, 89; 413, 401, 422 |
| "{} answered as {}: never" | report 188 to 194 |

The last list, strings written a different number of times, is mostly words that stood in several files and are one message now. Five
stand once more at the head: "Up", "Down" and "Same", which the report reads as a message while Contour's pads keep their own until
part 7; "Next", which is also the name of Home's microphone after a verdict (the script reads every messages module at the head, and
only the changed files at the fork); and "Provisional: settling for {} more answers", which the older bench writes for itself.

## The pseudo-language walks (commit 22866cc71)

Four files, 84 tests: `merc/bench-pseudo` (16), `merc/plates-pseudo` (19), `merc/room-pseudo` (30), `merc/report-pseudo` (19). Each
state is opened in English and turned to the pseudo-language as it stands, and every text, name, title, spoken value and drawn
caption is read: no plain letter is left, inside the brackets either. Each file ends by holding its walk to every message and case
of the modules it draws. The report is also opened in Spanish, where a degree is a number and no syllable is left.

**They can fail:**

- `walks/` put one message at a time back into English, 144 ways: 140 turned a walk red, two did not and the walks were mended
  for them (`EAR_BENCH.about` stands in a `Portal`, `EAR_BENCH.station` has no letter of its own), and two have no reader
  (`EAR_REPORT.chartNothing`, `DRILL_ROOM.staircaseStill`) (`logs/can-fail.log`, `logs/can-fail-2.log`).
- `tools/once-4/` read one word once, as a screen opens, instead of where it is drawn, 18 ways: all 18 turned a walk red
  (`logs/once-4.log`).
- `slip-names.room.test.tsx` (4 tests) follows a miss from the drill to Merc's line; all 4 fail when the line ignores the name a
  sentence has.

**No screen draws these three today**, and their comments say so: `EAR_REPORT.chartNothing` (the card says "Nothing in this
range." in its place), `DRILL_ROOM.staircaseStill` (the line is drawn from the second answer on), `MERCURY_INDEX.sealedAt` (the
day of a seal is always known).

## Budgets, and how they were measured

At 390 by 844 in main's store build, each slot in its own font, with the widest thing that stands beside it in place
(`tools/mine/measure-ear4.mjs`; `measure/one.json` to `four.json`; pictures in `measure/shots/`). The row after a miss was measured again
once #1588 had changed it, on twelve phones from 320 to 430 px (`measure/rows.json`). Over each table stands what
its slot is and what its placeholders draw.

| Messages | Budget | The room |
| --- | ---: | --- |
| `EAR_BENCH.today` / `.ahead`, `.doneOf` | 5 / 28 | the head of today's card, 324 px, less two gaps and the days at the bench (137.3 px) |
| `EAR_BENCH.seeTheDay` | 42 | the button: 321 px of Inter 600 15 px |
| `EAR_BENCH.stations` / `.instruments` | 16 / 33 | one row of 358 px less a gap of 10 |
| `MERCURY_INDEX.notSealed`, `.sealed` | 24 | the badge on the report's card, the narrowest: 156.1 px of Inter 500 13 px |
| `MERCURY_INDEX.calibrate` | 11 | beside the glass, 83 px of Inter 600 15 px; on a plate 109.7 px |
| `MERCURY_INDEX.unmarked` | 11 | the tag in the glass: 84 px of Inter 600 13 px, spaced out |
| `EAR_PLATE.reading`, `.stopped`, `.practice` / `.run` | 12 / 29 | the plate's head, one row: 117.2 px in capitals and 188.8 px for the badge |
| `EAR_PLATE.ofRounds` / `.whereItSlipped` | 16 / 16 | beside the large number, 245.8 px of 32 px type; the start of the slips' pill, the English's own length |
| `EAR_PLATE.nextForToday`, `.seeTheDay` / `.runAgain` / `.whatIndexCounts` | 33, 40 / 13 / 44 | the large button, 322 px of Inter 600 16 px; one of three side by side, 109.7 px; a row of its own, 355 px |
| `EAR_REPORT.subtitle` / `.rangeOf` / `.best` | 46 / 13 / 26 | 302 px; three buttons of 98 px; 162.6 px beside the longest name |
| `CONTOUR_DIRECTIONS.name` | 6 | the head of a map's row: 40 px of Inter 500 13 px |
| `DRILL_ROOM.sealed` | 38 | under the drill's name, 248 px |
| `DRILL_ROOM.left` / `.track` / `.round`, `.call`, `.chart` | 14 / 45 / 29 | the run's pill, 330 px: beside the level, 78.7 px (the English's own length); 243.3 px; 151 px beside the dots and the tempo |
| `DRILL_ROOM.pick`, `.truth` | 11 | over a pad: 81 px at 390, 73.5 on a phone 360 px wide |
| `DRILL_ROOM.yourPhrase`, `.yourRoots` / `.mic` | 42 / 55 | the strip before its count, 278.4 px; a line of its own, 358 px |
| `DRILL_ROOM.again`, `.compare`, `.next` | 13, 8, 9 | the row under the pads after a miss: 200 px for the three together, 195 on the tightest phone. **Here the test does not hold the row**, see under the table |
| `DRILL_ROOM.againLeft` / `.listening`, `.yourCall` / `.nextSoon` | 33 / 12 / 32 | the same row before the answer: 222.2 px and 77.8; beside Hear it again, 208.6 |
| `DRILL_ROOM.resume` | 17 | one of two buttons side by side, 137 px |

The headline has none: every line of it wraps. `src/lib/i18n/catalogs.test.ts` holds the English to them.

**One exception to CONVENTIONS, on purpose.** Its rule is that messages which share a row split the row between their budgets. "Hear it
again" alone needs 13 characters, so the split would be 13, 8 and 6, and 6 refuses «Siguiente», which the Spanish on main already calls
this button. I gave `next` 9, so three words can each pass their budget and still wrap together, as "Oír otra vez", "Comparar",
"Siguiente" do. The comment over `BUDGETS` says what the three may take in all, and that no test adds them up. If you would rather have
the test refuse it, the split is one number: `next: 6`.

**The three slots the brief names**, measured in Spanish with the drills' Spanish names, in main's all-contents build (`measure/es.json`):

| Slot | "Por un pelo", "Línea de bajo" | Budget |
| --- | --- | --- |
| The button that starts today's three | "Empezar con Por un pelo" 192.1 px and "Empezar con Línea de bajo" 207.4 hold on one line of 262. "· cerca de un minuto" goes under it, and starts that second line with its "· " (the button is 53.8 px tall, 52 in English). "Empezar Por un pelo · ronda corta" is one row; "Empezar Línea de bajo · ronda corta" two | None of mine: its messages are parts 2 and 3's |
| The row that says how far the day is | "Hoy" 32.7, "0 de 3 · unos 3 min" 118.3, "Día 3 de práctica" 104.9 and the gaps: 271.9 of 324 px. It fits | `today`, `ahead`, `doneOf` |
| A row of a station's sheet | a rating over "en ajuste" leaves the drill 163.7 px, so the longer tasks take two lines (a row of 76.7 px where English has 64). "2000 · semicorcheas" is 163.4 px and leaves "Partitura" 56.6. Until #1584 such a row ran 10 px past the sheet's edge; its column cannot now | None of mine: part 2's |

## Builds, chunk lists, sizes

Two builds of the head, each with `assert-bundle.mjs` on it (`tools/mine/build-head.sh`, `logs/builds-final.log`; `builds/head-store/`,
`builds/head-all/`):

| Build | Build | Assert |
| --- | --- | --- |
| store contents | exit 0 | exit 0 |
| all contents (`MERCURYPITCH_CONTENTS=all`) | exit 0 | exit 0 |

**The other four are the pull request's** (without Cloud, the two store binaries, and the web's `build:e2e` with its seven
asserts). This part can change the outcome of none: it moves no Cloud sentence, raises no ceiling, and touches none of
`vite.config.ts`, `store-contents.mjs`, `assert-bundle.mjs` and `cloud-words.mjs`. In a web build of an older
main (`base/dfe33512e/web`) the chunks with this part's words are loaded by the app's own pages alone, and not by Drum Night's or Piano
Night's (`tools/pages-with.mjs`).

**Chunks, against `base/f93256501`** (`tools/mine/compare-chunks.py`):

| Chunk | Store: main | mine | | All contents: main | mine | |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `index.js`, the native main chunk | 4,596,582 | 4,597,213 | +631 | 4,603,575 | 4,604,200 | +625 |
| `entry.js`, Merc's room | 205,641 | 214,096 | +8,455 | 206,063 | 214,518 | +8,455 |
| `reminder.js`, where Merc's lines are | 21,092 | 21,437 | +345 | 21,389 | 21,739 | +350 |
| `entry.css` | 73,419 | 73,294 | -125 | 73,419 | 73,294 | -125 |
| the rest (five and seven files, 1 to 6 bytes each) | | | +1 | | | 0 |
| all files | 15,844,205 | 15,853,512 | +9,307 | 16,080,531 | 16,089,836 | +9,305 |

The same 275 and 279 files are on both sides. Merc's room, where most of these words are, loads when the Ear Lab opens. The report's module is
4.3 KB of it: the 39 captions that were built from a list of words are written out. The reminder's chunk has `plateLine` now. The main chunk
has the headline and Contour's three directions, which were in it before as plain strings.

## Screenshots

`tools/mine/shots-mine.mjs <url> <folder> <native|pseudo>`: 105 pictures of every screen this part's words are on, at 390 by 844 and
four of them at 1024 by 768, with every word each one shows or says written beside it. The same script, seeds, clock and fake
microphone for both sides.

| Side | Bundle | Folder |
| --- | --- | --- |
| Before | main's store build, `base/db01a7400/store` | `shots/base/` |
| After | my store build on that main, `builds/store/` | `shots/mine/` |
| Pseudo-language | my all-contents build on that main, `builds/all/` | `shots/pseudo/` |
| Before, second round | `base/f93256501/store` | `shots/base-2/` |
| After, second round | the head's store build, `builds/head-store/` | `shots/mine-2/` |

**Why there is a second round.** The first was taken before the last rebase. Since then the branch itself has changed by one comment and
the digit of `next`'s budget, but #1588 changed the room's stylesheet. So I shot the room, its sheets and the plates again on both
sides, 41 of the 105 pictures and the four of the small fix:

- **Words**, 46 steps: the two lines of the small fix differ, and nothing else.
- **Pixels**, 45 pictures: 40 are identical. Two are the small fix's. `next-today` and `next-last` differ by the rounding and `wide-report`
  by the clock, both explained below.
- **My side, first round against second**: only `room-compare` changed, which is the row #1588 reworked, and `wide-report` by the clock.
  So the rest of the first round holds for the head.

What follows is the first round.

**The words**: 106 steps compared, 0 different (`tools/mine/compare-said.py shots/base shots/mine`): text, names, titles, spoken values,
drawn captions and the strip's word from the stylesheet.

**The pixels** (`tools/mine/compare-shots.py`): 93 pictures are identical. The other 12 differ for reasons that are not in the words, and
each became identical once its reason was taken away:

| Pictures | Pixels | Reason | Shown by |
| --- | ---: | --- | --- |
| seven of the report with seals | 2 to 9 | the chart's right end is now, and the clock runs while the page opens. Main differs from itself there, by up to 35 pixels (`shots/base-again/`) | with the clock held still, all 27 of the report and the wide screens are identical (`shots/still-base/`, `shots/still-mine/`) |
| `exit-call`, `exit-chart`, `next-today`, `next-last` | 49 to 1,496 | a line of a message is cut into other text nodes than the old JSX was, and a width is rounded to 1/64 px a node: a digit or the dots after it stand a fraction of a pixel over | with those lines cut as the old code had them, and no letter changed, identical (`shots/split-mine/`, `shots/split-next/`) |
| `mic-listen` | 9,776 | taken one chord later in the cadence | three more of each side are all the same picture as mine (`shots/mic-base-1/` to `shots/mic-mine-3/`) |

**In the pseudo-language**, 105 pictures of the all-contents build, no string of this part is left in plain English
(`tools/mine/pseudo-mine.mjs shots/pseudo/said.txt`, `logs/pseudo-mine.log`). 138 of the 206 were drawn, in brackets. The other 68 are
counts and states these seeds do not reach, and the walks open those. What stays plain is data (dates in their English form, the
syllables, numerals, songs), or another part's:

| Plain | Whose |
| --- | --- |
| "Leap", "Hairline", "Echo", with their questions, pads and pictures ("Which interval was that?", "The first", "root", "octave", "An arc of twelve semitones, ..."), Hairline's paragraph in the "?" sheet, "cents" and "notes" | part 7 |
| "Bassline" with its question and its hint | part 8 |
| "3 free runs" on the singing rows of the Ear Path | Cloud part 1 (`src/lib/free-taste.ts`) |

## Gates

All on the head, 535fe78f4 (`tools/mine/final-gates.sh`; the logs are in `logs/gates-head/`).

| Gate | Result | Exit |
| --- | --- | ---: |
| `pnpm run typecheck` | | 0 |
| The pins on 390044e65, before the move | 6 files, 78 tests | 0 |
| `vitest run src/lib/i18n` | 9 files, 151 tests | 0 |
| `vitest run src/features/ear-lab src/lib/ear`, with every pin and walk | 163 files, 1,395 tests | 0 |
| `vitest related` over every source file I changed | 93 files, 869 tests | 0 |
| The tests that read these files as text (stylesheets, imports, rooms) | 12 files, 143 tests | 0 |
| The app's `src/i18n-catalogs.test.ts` | 4 tests | 0 |
| `pnpm run test:scripts` | 410 tests | 0 |
| ESLint, `--max-warnings=0`, on the 52 code files I changed | no warning | 0 |
| `prettier --check` on the 56 files | 55 pass. The 56th is the generated `INDEX.md`, which main's own fails too and `pnpm run fmt` does not read | **1** |
| `gen-agent-index.mjs --check` | up to date | 0 |
| `git diff --check` | | 0 |
| `bin/layers.mjs` | 0 new, 0 gone, over 56 files | 0 |
| `bin/metrics-cheap.mjs --check` | nothing got worse. It ends 1 for the four metrics it never measures (cognitive complexity and cycles) | **1** |
| `scripts/i18n-english-diff.mjs origin/main` | see its section | **1** |
| The two builds and their asserts | see their section | 0 |

**Not run, and left to the pull request**: the root's whole lint, the whole `metrics:check` (so cognitive complexity and import cycles are
not measured here), the root's whole test suite, the app's `pnpm check` and its whole suite, `pr:validate`, and the four other builds.

## What became of each line the other parts left for this one

| Their line | What became of it |
| --- | --- |
| **Part 1:** `rightWord` on the rating plate | A case since part 3, of five ids ('named', 'tapped', 'sang', 'tapped back clean', 'tapped clean'). `HomeDrill.tsx` gives none and gets 'named', as before |
| `settlingNoun` | Ids with a type, and three `plural`s of `EAR_PLATE` |
| "{source} · higher is surer" | `EAR_PLATE.higherIsSurer`, joined by code with " · " |
| The live region joins two lines with a space | **Left as it is**: "That was Perfect 4th. Listen again. You named Minor 2nd Four semitones wider." The middle piece has no full stop. It is on main, a line of its own could give it one |
| "Your phrase" and "Your roots" in the stylesheet | `DRILL_ROOM.yourPhrase`, `.yourRoots`, handed over as `--strip-empty` |
| "Stage volume", "Close" (three places) | `EAR_ROOM.volumeName`, `EAR_ROOM.close` |
| `timesWord`, `countWord`, `sealsCaption` | `MERC_LINES.times`; gone; whole sentences in the count shape |
| "about {n} left" and a budget for it | `DRILL_ROOM.left`, 14 |
| A unit that is a word (Span's "notes") is glued to its number | **Left as it is**, for the part that moves numbers |
| **Part 2:** a card's accessible name | `EAR_BENCH.station`, `.stationUnmeasured`, `.stationWild` |
| "Unmeasured" and the directions on a card | `EAR_STATIONS` |
| 'Resolution' in `MercDrillRoom.tsx` | `FACULTY_LABEL` |
| The titles in `report-data.ts`; `RunDots`' names | `EAR_DRILLS`; `EAR_PLATE.dot` |
| `MercReport.tsx` reads a drill's unit and name once | Read where they are drawn |
| **Part 3:** "Next milestone: ..." | `EAR_BENCH.nextMilestone` |
| `EAR_PATH.title`, `.count`, `.allLit`; `EAR_STATIONS.unmeasured`; `MERC_LINES.earReport`, `.reportLine`, `.indexMeaning`, `.sealedSmallPrint`, `.questions`, `.endRun`; `EAR_ROOM.close`; `IDENTIFICATION_DRILL.rounds` | All read |
| `REPORT_LINE`, `INDEX_MEANING`, `SEALED_SMALL_PRINT` can go | Gone |
| `Sheets.tsx`, `MercDrillRoom.tsx`, `PinnedRow.tsx`, the close button's names | Moved |
| `report-lines.ts`' own `timesWord`, `countWord`, `NUMBER_WORDS` | The first reads messages, the other two are gone |
| `report-data.ts` 83, 85, 86 need `degreeInFull` or `degreeWord` | They read them |
| Two walks excuse this part's words | Strict now |
| The captions stored on the day | Ids, left as they are |
| **Part 5** (your five items): `noun`, `settlingNoun` | Cases; the ids are unchanged, and typed |
| "The staircase so far: 6 answers, 2 turns" | `DRILL_ROOM.staircase` around `LIT_STAIRCASE.answers` and `MERC_LINES.turns` |
| "Round trip 120 ms comes off every tap." | `RHYTHM_DRILLS.roundTrip` |
| `skin.tsx`'s words, and `NOT_THEIRS` in `time-drills-pseudo.room.test.tsx` | Messages; the list is gone |
| `merc/time-drills.fixture.tsx` for any drill's room test | Used by `slip-names.room.test.tsx` |
| **Part 6:** the drills' names in `report-data.ts`; `NOT_THEIRS` in `function-wild-languages.room.test.tsx` | Done; the list keeps the chord orbs' three words (part 8) |
| `HomeDrill.tsx`' plate | Checked: nothing left |
| "Wild: the Field Book. {songs}." | `EAR_BENCH.stationWild` |
| **The plan, added 22 Dec:** a pad's label in the middle of Merc's sentence | 038cb437c, below |

**The small fix (038cb437c).** A drill's choice may give its name as a sentence has it (`inLine`), and Merc's line over the plate
reads that; the plate's rows keep the pad's. The Pull gives `PULL_DRILL.inLine`, Contour the lower-case names it had for "That was
...". In Spanish the line is "La primera te ha sonado a la segunda una vez." now. `ContourDrill.tsx` is part 7's file; I changed one
line and a comment there. In the running app, twelve wrong answers each (`shots/slip-before/`, `shots/slip-after/`): The Pull's plate goes
from "The second slipped to The first twelve times." to "The second slipped to the first twelve times.", Contour's from "Down slipped to Up"
to "Down slipped to up". Nothing else on the two plates changes, and with no miss the pictures are identical.

## Decisions where the brief left a choice

- **The Mercury Index has a module of its own**, since the bench, the plate and the report draw its name, badge and button alike.
- **Contour's three directions are a module of their own**, so that part 7 can read them on the pads and no drill loads the report.
- **A caption that counts seals is 13 whole sentences for each range**, with a `plural` in digits beside them, as part 1 settled it:
  39 sentences for a translator, and no word built by code.
- **Has and have, its and their are two cases of one message** (`one`, `more`), not a `plural`: the names stand in the sentence, and no
  number does.
- **"Sealed" is two messages**: the badge beside the Index, and the word under a drill's name, which is said of a run. A language may
  give them different endings.
- **"What the plate's badge says" is one `select`** of seven cases, so a translator sees them side by side.
- **A sentence with two counts takes each with its noun**, `DRILL_ROOM.staircase` around two messages that were there.
- **`plateLine` moved from the room to `merc-lines.ts`**, because the room had passed 800 lines and the metrics count that. It is where
  the lines it chooses from are.
- **`FACULTY_LABEL` for a calibration without a faculty**: the fallback 'Resolution' is that table's entry now, not a second word.

## For the Spanish glossary (`docs/i18n/glossary-es.md`)

Widths were measured in main's running room with these words put in their places.

**After a miss, three buttons share one row.** Since #1588 it gives the three words 200 px at 390 and no less than 195 on any of the twelve
phones I tried, 320 to 430 px wide (`measure/rows.json`):

| Hear it again, Compare, Next | px | |
| --- | ---: | --- |
| "Hear it again" 85.2, "Compare" 61.9, "Next" 34.0 | 181.1 | one row on all twelve |
| "Otra vez" 56.6, "Comparar" 67.4, "Siguiente" 68.3 | 192.3 | one row on all twelve |
| "Repetir" 48.4, "Comparar", "Siguiente" | 184.1 | one row on all twelve |
| "Oír otra vez" 77.9, "Comparar", "Siguiente" | 213.6 | Next drops to a second row on eight of them, 390 px among them, and the pads move up as the verdict comes |

Catalogs on main already name two of the buttons («Siguiente» in `ear-room.messages.es.ts:43` and `ear-stage.messages.es.ts:20`,
«Comparar» in `merc/merc-lines.messages.es.ts:64`), so the first has to be short: "Otra vez".

**"Your pick" and "The answer" over a pad** (`DRILL_ROOM.pick`, `.truth`) have the least room on The Grid's four pads: 81 px on one line at
390, and 73.5 at 360. The glossary's word for what the singer tapped is `tu respuesta`: "Tu respuesta" is 81.6 px and "La respuesta"
80.8. Both have 12 characters, and the budget of 11 refuses them. These fit on both phones: "La correcta" 71.1, "Tu opción" 61.7,
"Correcta" 55.0, "La tuya" 45.7 (`measure/captions.json`).

| Slot | Spanish tried | |
| --- | --- | --- |
| A slip on a plate, 304 px (`EAR_PLATE.heardAs`) | "6.ª menor te ha sonado a 5.ª justa dos veces" | one line. After "La segunda te ha sonado a La primera" and "Semidisminuido te ha sonado a Disminuido" the count goes to a second line, and nothing runs over (`measure/slips.json`, `measure/shots-rows/slips-es.png`) |
| The glass's tag, 84 px | "Sin marcar" 77.9 | fits |
| Beside a level, 78.7 px | "unas 88 más" 79.3; "quedan unas 88" 100.1 | the second takes its room from the level |
| A map's row, 40 px | up to 6 characters: "Sube", "Baja", "Igual" | |
| The plate's badge, 29 characters | "Provisional · ronda corta" 25 | fits |
| `EAR_INSTRUMENTS.clearedValue` (part 2's) | "semicorcheas" | the budget says 12 characters and its own comment gives 84.8 px, about 10 |

**Rows that already serve this part**: `Con sello` and `Sin sellar` for the badges, `en ajuste`, `te ha sonado a`, `ronda con índice` and its
two neighbors for the plate's badge, `pregunta` for "Round 1 of 12", `ritmo` and `partitura` for "Call 2 of 12" and "Chart 2 of 12",
`pista`, `estimación de la práctica`, `Reanudar`, `hito`, `ida y vuelta`.

**Terms with no row** that I met:

- A mix-up as a noun, and "What your ear mixes up", the report's second half. The row on a slip has the verb alone, and avoids `has confundido`.
- "Where it slipped", the heading over a plate's slips. Where it starts a pill it has 16 characters.
- A seal as a noun, which one can count (39 captions of it). The Ear Path already says `Primer sello`.
- The mark on the glass as a noun, and "Unmarked". Merc's lines already say `La primera marca del cristal`.
- A trace (a line of the report's charts), and a map (which sound was taken for which).
- "higher is surer", beside a rating. A station's card says `más alto, mejor oído` for "higher is stronger", and a chart `más alto, mejor`.
- "Provisional" on a badge. The day's sheet says `provisional`, and the row on settling avoids it, for its width alone.
- "Level with Oct 21", of an Index that has not moved, and "Why no percent".

## Noticed and left alone

- **The report's line has the same capital in its middle**: "Up slips to Down the most.", "Same slips to Up the most.". Contour's
  names inside a sentence are in the drill's file, which is part 7's. Once they are a message, `EAR_REPORT.slipsMost` can read them.
- **"Provisional: settling for 1 more answers"** is on main and kept, since the English had to stay: #1586 gave other counts a form
  for one. `EAR_PLATE.settling`, `.settlingCalls` and `.settlingCharts` need a `one` (with its pin in `plates-english`).
- **The function child of a `<Show>` that returns a string is read once** (the note in MISTAKES). `tools/once-children.mjs` lists six
  more on main, none of this part: `EarPath.tsx:151`, `apps/mercurypitch/src/shell/settings/MicrophoneScreen.tsx:80`,
  `PromoCodeCard.tsx:235`, `DroneIntonationExercise.tsx:217`, `IntervalTrainerExercise.tsx:160`, `GuitarNightScoreSheet.tsx:268`.
  Each keeps its words in the old language when the language is changed under it.
- "Fa♯" is said "Fasharp" by a screen reader: the sign has no space before its word when it stands after a name. Pinned as it is.
- `ThresholdDrillView.tsx:555` and `593` ('Calibrate again', 'Run again') belong to the older bench.

## Notes for the next move

- **A sheet in a `Portal`** is outside the test's container: sweep `document.body`. **A message of marks only** looks moved when it is
  not: hold it with `outsideMessages`. **A word in a stylesheet** goes over as a custom property. All three are in CONVENTIONS section
  9, beside their topics, and the `<Show>` note is in MISTAKES.
- **Two things make a picture differ where no word does.** A chart drawn up to now moves with the clock: shoot it with the clock held
  still (`STILL=1`). And a line that is one message is cut into other text nodes than the JSX it replaces, each rounded to 1/64 px, so a
  digit can stand a fraction of a pixel over: cut it as it was (`SPLIT=1`) to see that this is all.
- **Before you split a row between budgets, look in the Spanish on main for the words it already uses.** A split that follows the
  English's lengths can refuse one of them, as it would «Siguiente» here. Measure the row with those words and say what they need in all.
- `ear-record.fixture.ts` gives a test any player's record in the Ear Lab, days back in time.
- `tools/once-children.mjs <tsx files>` finds the function children that return a string.

## What is left for the next part

**Part 7 (Resolution and Shape)**

- `CONTOUR_DIRECTIONS.name` has "Up", "Down" and "Same": Contour's pads have the same three words. Read it, and add the drill's names
  inside a sentence ("up", "down", "the same") as a message: `inLine: d.name` in `ContourDrill.tsx` is ready for it.
- The report's `slipsMost` then can read that form (see "Noticed").
- `RoomLoupe.tsx` is in `merc/` and yours; no walk of mine opens it.
- "Gap 50.0¢" and the other levels in the run's pill come from the drills.

**Part 8 (Color)**

- `inLine` is there for Critique's pads ("Mud", "Box", "Harsh"), which stand in Merc's line over the plate with their capital: yours to
  judge.
- `NOT_THEIRS` in `function-wild-languages.room.test.tsx` keeps three words of `LitOrbs.tsx`. When they move, it goes.

**The part that moves numbers**: the list under "Left in English, on purpose".

## Housekeeping

- My ports were 5505, 5506 and 5507. The preview servers are stopped.
- `tools/mine/` has what this part used: `shots-mine.mjs` (with `STILL=1` for a still clock and `SPLIT=1` for the old text nodes), the two
  comparers, `same-but-names.py` (two builds compared with the chunks' hashes out), `measure-ear4.mjs` and `measure-es.mjs`,
  `diff-pins.mjs`, `pseudo-mine.mjs`, `build-head.sh`, and `final-gates.sh light|heavy`, which runs every gate above but the builds.
- `builds/`, `shots/` and `walks/` can go when the pull request is merged.
- Nothing is running, and no agent was started.
