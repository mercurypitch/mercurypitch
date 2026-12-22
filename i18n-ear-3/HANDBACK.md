# Phase 4b, part 3: Merc's lines and the day's close: hand-back

Branch `feat/native-v1-i18n-ear-3`, worktree `/home/user/wt/i18n-ear-3`,
eight commits on origin/main 6083f038b (#1570). Head **730e4f649**. Not
pushed. aetheris007 is author and committer of all eight; no trailers. Main
has moved on to 049a029a4 (#1572) since; I stayed on my base, as you wrote.
`git merge-tree` of the two finds one conflict, `docs/agent/INDEX.md`, and
nothing #1572 restyles is a slot my budgets were measured in.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-3/`.

I rebased twice, not once: onto 29757bbe9 (#1569) as you wrote, and again
when #1570 landed a minute after my gates had started. I stopped those
gates and started them again on the new base. `git range-diff` showed all
eight commits unchanged by the second rebase, and nothing conflicted in
either.

Two things changed after the gates' first run on a7ecb9cdf, each folded into
the commit it belongs to: the metrics gate counted five of my walks as tests
without an assertion, because they asserted inside a helper, and each block
asserts now; and the notification's title, "Merc", is a message, as the plan
for this part asks and I had missed. "Gates" and "Builds" say which head
each result is from.

**One gate stays red, as agreed: the English diff, exit 1 with ten
lines.** The section "The English diff" has what the pull request's text
needs: the script's own line, the cause, the pin's exact name and its
result on the fork.

## Commits, oldest first

| Commit | What |
| --- | --- |
| ae2ec3ce2 | test(i18n): Pin the English of Merc's lines and the day's close. Five new test files, 60 tests, nothing else |
| 1d59f6b1f | feat(i18n): Move the Ear Path's milestones into messages |
| 49da5c062 | feat(i18n): Move Merc's lines into messages |
| 0707dc157 | feat(i18n): Move the station's sheet into messages |
| 3cfcdb3ea | feat(i18n): Move the day's close into messages |
| c5126d088 | test(i18n): Walk Merc's lines and the day's close in the pseudo-language |
| 6294c6b41 | feat(i18n): Measure the tight slots of Merc's lines and the day's close |
| 730e4f649 | docs(i18n): Note how Merc's lines count, and what a stored word becomes |

## Messages of other parts that I changed (their Spanish waits for main)

| Key | Was | Is now | Budget |
| --- | --- | --- | --- |
| `IDENTIFICATION_DRILL.rounds`, in `src/features/ear-lab/identification-drill.messages.ts` (`i18n:ear-identification-drill`) | `plural({ other: '{n} rounds' })` | `plural({ one: '{n} round', other: '{n} rounds' })`: **a `one` form added** | 37, unchanged |
| `EAR_STATIONS.unmeasured`, in `src/features/ear-lab/merc/stations.messages.ts` (`i18n:ear-stations`) | not there | **new:** `'Unmeasured'` | 16, new |

**No other key was added, renamed or removed** in a module that was on main,
no other message in one changed, and no other budget. In `stations.messages.ts` two translator
notes say more, because their words are now also drawn on a station's
sheet: `fieldBook` (under each song's name) and `settling` (under a row's
number).

## What moved, file by file

Five new messages modules, 146 keys and 316 English strings (a plural's
forms and a select's cases counted one by one):

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/features/ear-lab/merc/merc-lines.messages.ts` (`MERC_LINES`, `i18n:ear-merc-lines`) | 94 | 211 |
| `src/features/ear-lab/merc/station-sheet.messages.ts` (`STATION_SHEET`, `i18n:ear-station-sheet`) | 14 | 46 |
| `src/features/ear-lab/merc/day-done.messages.ts` (`DAY_DONE`, `i18n:ear-day-done`) | 16 | 29 |
| `src/lib/ear/path.messages.ts` (`EAR_PATH`, `i18n:ear-path`) | 18 | 26 |
| `src/lib/ear/ear-lab.cloud.messages.ts` (`EAR_LAB_CLOUD`, `i18n:ear-lab-cloud`) | 4 | 4 |

- **`merc-lines.ts`** keeps every export and signature; only
  `untouchedLine` takes one more shape (below). Its functions choose the
  message and hand it numbers. `counted()` and its `NUMBER_WORDS` list are
  gone: each count is a `select` case inside its own sentence with a
  `plural` in digits beside it, part 1's shape. Which counts have words is
  read off the English (`countedLine`), so it is listed once. The tables by
  id (`TASK`, `SUNG_TASK`, `STATION_MEASURES`, `MEANING`) are objects with
  a getter for each case (`wordsByCase`), so `TASK[id] ?? answer` still
  falls through.
- **`untouchedLine`** used to glue "Leap rating" and "Leap rating on this
  set" into its sentence. A plate now carries `owner: { drill, set }`
  beside `source` (`RatingOwner` in `stage-room.ts`, given by
  `IdentificationDrillView.tsx`, read by `MercPlate.tsx`), and the sentence
  is one message for a drill and one for a lesson's set. Home gives no
  `owner` yet: a third message, `untouchedSource`, takes its phrase whole.
- **`path.ts`**: the milestones, with a `select` by faculty for "Function
  sealed" and for "A seal carrying a Function reading.". `earPath()` reads
  its words as it lays the path out, so callers keep calling it in a memo.
- **`StationSheet.tsx`**: a row's name to a screen reader is one message
  for a tapped row and one for a sung one; its reading is a `select`
  (`rowSays`) by what the number is. 'Close' reads `EAR_ROOM.close`,
  'settling' and 'The Field Book' read `EAR_STATIONS`.
- **`REMINDER`** in `merc-lines.ts` keeps its shape, `title` and `body` both
  getters. The title is "Merc": a kept name, so a message
  (`DAY_DONE.reminderTitle`) that its module's note names for the catalog's
  `sameAsEnglish` list. It is the only one in my modules.
- **`TodayDone.tsx`**: "11.2 ¢ to 9.4 ¢" is one message drawn with
  `withSlots`; its words go to a screen reader's span, as before. 'Done'
  reads `ROOM_KIT.done`, the Ear Report's button and line `MERC_LINES`.
- **`answer-choice.ts`**: "Echo and Span take your voice. Leap and Contour
  stay tapped." is two `select`s, for one drill and for more. Its own
  `joinNames` is gone; it joins with `listWords` of `subsets.ts`, the
  same words on both sides.
- **`session.ts`**: the four captions a day keeps in storage
  (`mercurypitch_ear_merc_today`: 'practice', 'provisional', 'rating',
  'rating, settling') were a `string`; a type lists them now
  (`MoveCaption`), and `DAY_DONE.moveKind` draws each by its stored word.
  Nothing stored changes. The file's history shows no other word was ever
  written there.
- **No change: `reminder.ts`, `ReminderRow.tsx`, `PathOrbs.tsx`.** The one
  string the split counted in `reminder.ts`, 'to do' or 'done' in
  `layoutOf`, is a key that says when the notifications must be laid out
  again; nobody is shown it. The other two draw what they are given.

**The Cloud side.** `ear-lab.cloud.messages.ts` holds the four lines that
name a singer's own songs: Color's and Wild's, the empty Field Book's, and
the path's `firstWildNote`. Each is read behind `IS_NATIVE_BUILD &&
!KARAOKE_IMPORT ? … : …`, as before, and the other side is in the plain
module. `assert-bundle.mjs` files the id under `KARAOKE_STAGE_2`;
`bundle-languages.test.mjs` counts seven surfaces.

**The four markers of `assert-bundle.mjs`** stand whole, each inside one
message: "New here? Start with today's three." (`MERC_LINES.newHere`),
"Nothing from this run is kept, and Today stays as it was."
(`nothingKept`), "Remind me tomorrow at 8:30" (`DAY_DONE.remind`) and
"Today's three are waiting in the Ear Lab." (`DAY_DONE.reminder`).

**Left in English on purpose**

- `REPORT_LINE`, `INDEX_MEANING` and `SEALED_SMALL_PRINT` are still plain
  constants, because their readers (`MercBench.tsx`, `MercPlate.tsx`) are
  part 4's and read them at module scope or as constants. They read the
  English of the messages that will take their place, so no word is
  written twice.
- The letters A, B and C of a calibration's tracks; numbers, units and
  " · ", which code writes.

## Pin tests (commit ae2ec3ce2, untouched since)

`git diff ae2ec3ce2 HEAD -- '*-english*.test.ts*'` is empty. 60 tests in
five files, **green on the unmoved code** (that commit is main 6083f038b
plus these five files; `logs/pins-on-fork.txt`, exit 0, 60 of 60) and on
the head:

- `src/lib/ear/path-english.test.ts` (4): every orb and what lights it, on
  the web and in a native build with and without Cloud.
- `src/features/ear-lab/merc/merc-lines-english.test.ts` (35): every line
  of `merc-lines.ts`, each way it can come out; a count in words at every
  count a run can reach and once past the last word.
- `src/features/ear-lab/merc/station-sheet-english.test.tsx` (12): each
  sheet as drawn, each kind of row to a screen reader, what a voice can
  answer, the Field Book full and empty in each build.
- `src/features/ear-lab/merc/day-done-english.test.tsx` (7): the day's
  close as drawn, each caption, each orb, the reminder.
- `src/features/ear-lab/merc/practice-plate-english.room.test.tsx` (2): a
  pair practice run through the real drill to its plate, "Nothing rated:
  Leap rating stays 1200" and the same on a lesson's set.

**Existing tests edited: three, and no English assertion in any.**

- `apps/mercurypitch/scripts/bundle-languages.test.mjs`: one Cloud surface
  more in its list, and 7 for 6 in the count.
- `src/features/ear-lab/drill-shells-pseudo.test.tsx` (part 1's walk): two
  assertions added, that a plate says whose rating it is.
- `src/features/ear-lab/merc/stations-pseudo.test.tsx` (part 2's walk):
  stricter. It excused the sheet's words by name until this part moved
  them; the list is gone, and a row now leaves nothing in English.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD`, **exit 1**, as you
and I agreed it would stay (whole output: `logs/english-diff-final.txt`):

```
i18n-english-diff: origin/main (forked at 6083f038b) to HEAD (730e4f649)
Read 11 changed files at the fork and 16 at the head, and the English of 100 messages modules besides at the head.

Static English that changed. A move keeps each static string exactly as it was:
  only at the head: "three times"  src/features/ear-lab/merc/merc-lines.messages.ts:347
  only at the head: "four times"  src/features/ear-lab/merc/merc-lines.messages.ts:348
  only at the head: "five times"  src/features/ear-lab/merc/merc-lines.messages.ts:349
  only at the head: "six times"  src/features/ear-lab/merc/merc-lines.messages.ts:350
  only at the head: "seven times"  src/features/ear-lab/merc/merc-lines.messages.ts:351
  only at the head: "eight times"  src/features/ear-lab/merc/merc-lines.messages.ts:352
  only at the head: "nine times"  src/features/ear-lab/merc/merc-lines.messages.ts:353
  only at the head: "ten times"  src/features/ear-lab/merc/merc-lines.messages.ts:354
  only at the head: "eleven times"  src/features/ear-lab/merc/merc-lines.messages.ts:355
  only at the head: "twelve times"  src/features/ear-lab/merc/merc-lines.messages.ts:356
[...]
i18n-english-diff: the static English changed (0 strings only at the fork, 10 only at the head).
```

### The ten lines, for the pull request's text

- **The script's own line:** "the static English changed (0 strings only
  at the fork, 10 only at the head)". No string of the fork is missing.
- **Why:** the fork built these words as it ran. `timesWord` in
  `merc-lines.ts` said `counted(count, 'time')`: the word came out of a
  list, `NUMBER_WORDS`, and " times" was glued on after it. No file of the
  fork holds "three times", so the script cannot find it there. The head
  writes each one whole, as a `select` case.
- **The pin that holds all ten:**
  `src/features/ear-lab/merc/merc-lines-english.test.ts` > "on a plate" >
  **"a slip is counted in words, on its own and inside a sentence"**. It
  spells "three times" to "twelve times" out letter for letter and asserts
  each three ways: `timesWord(count)`, and inside "1252, up 12. 4 Fa
  slipped to 5 Sol three times." and "6 of 8. 4 Fa slipped to 5 Sol three
  times.".
- **On the fork:** it passes at ae2ec3ce2, the commit before anything
  moved (main 6083f038b and the five pin files). Its line there:
  `✓ |jsdom| src/features/ear-lab/merc/merc-lines-english.test.ts > on a
  plate > a slip is counted in words, on its own and inside a sentence`
  (`logs/pins-on-fork.txt`: 5 files, 60 tests, all passed, exit 0). The
  same file, unchanged, passes on the head.

I had asked to teach the script about such a helper, and the change to the
script was refused, rightly: it checks my own work. Nothing in it changed.
What I had in mind, for the owner to decide: `pluralAddsS` and
`countedNoun` would read a helper named `counted` as they read one named
`plural`, with two tests.

### Everything else it lists, and its pin

In `merc-lines-english.test.ts` unless another file is named.

| Listed | Pin |
| --- | --- |
| "{} · practice estimate {}, not marked", "practice estimate {}, not marked" | "the glass says what marks it, a seal and a practice estimate" |
| "{}{} day at the bench", and with st, nd, rd, th | "days are counted by their place" |
| "You are {} in.", "You are {} turns in." and the four like it, "You are one turn in." to "You are twelve charts in.", "{}Nothing from this run is kept, …" | "Close asks how far in a run of 'turn' is, and says nothing is kept", and the same of 'question', 'round', 'call' and 'chart' |
| "{} · the run is paused", "the run is paused", "I'll wait. This {} plays again from the start.", with pair and one, "Your answers so far are kept.{}" | "the sound stopping says why, what plays again and what is kept" |
| "Find a quiet spot. Each {} plays once.", "After you answer, you can hear the {} again.", each with pair and question | "a calibration says its terms before it starts" |
| "Up {} from {}, sealed {}", "Down …", "Same as before, {}, sealed {}" | "a rating's move, and a seal's with the day it was sealed" |
| "{} round", "{} named", "{} tapped", "{} sang", "{} tapped back clean", "{} tapped clean", "{} replay", "{} replays" | "a run's rounds, by how the drill is answered, and its replays" |
| "{} question{} · {} turn{} · {}", "{} question", "{} questions", "{} turn", "{} turns" | "a staircase's questions, turns and replays" |
| "{} misses, none {} {}", "{} misses, none above {}", "… below {}" | "a staircase's slips, in its own direction" |
| "{} {} slipped to {} {}.", "{} slipped to {} once." to "… twelve times.", "{} slipped to {} {} times.", "{} times" | "a slip is counted in words, on its own and inside a sentence" |
| "{} A first reading.", "{}. A first reading.", "{}. Steady.", "… Finer than last time.", "… More than last time.", "… One run is weather; …" | "Merc says a reading: a first one, steady, better or not" |
| "{} of {}. Clean." | "a slip is offered as practice, and tallied without a rating" |
| "{} orb lit: {}.", "First orb lit: {}." to "Eleventh orb lit: {}.", "Orb {} orb lit: {}." | "an orb is lit by its place on the path" |
| "A seal carrying a {} reading.", the five "… sealed" and the five "A seal carrying a … reading." | `path-english.test.ts`, "names its orbs and what lights each, on the web" |
| "{} {} your voice.", "{} takes your voice.", "{} take …", "{} stays tapped.", "{} stay …" | `station-sheet-english.test.tsx`, "what a voice can answer" > "is said for each station that has one" |
| "Start {}: {}. {}.", "Start {}, sung: {}. {}.", "Rating {}", "Rating {}, settling", "{}, settling" | `station-sheet-english.test.tsx`, "a row, to a screen reader", its six tests |
| "Nothing rated: {} rating stays {}", "Nothing rated: {} rating on this set stays {}" | `practice-plate-english.room.test.tsx`, "leaves the drill's own rating alone" and "leaves a lesson's set's rating alone" |
| "Ear Report{}" (the button's text beside its arrow) | `day-done-english.test.tsx`, "says the day is done, whole" |

- **By the one or two word rule: eleven strings of the fork**, "First",
  "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth",
  "Ninth", "Tenth" and "Eleventh", each held whole by "First orb lit: {}."
  and its fellows. Their pin: `merc-lines-english.test.ts` > "at the day's
  close" > "an orb is lit by its place on the path", all eleven places and
  a twelfth.
- Read a different number of times: "Rating", "Done", "Unmeasured", "The
  Field Book", "The Ear Path", "lower is finer" and "Nothing kept. Start
  again when you like." are one message now; "rating, settling" and
  "practice" are twice at the head (the stored word's type and the
  message).

## Pseudo-language walks (commit c5126d088)

65 tests in four new files, and part 2's walk of the sheet's rows made
stricter:

- `merc-lines-pseudo.test.tsx` (42): every export of `merc-lines.ts`, each
  way it can come out, holds nothing outside its messages but numbers,
  signs and " · ", and no plain letter anywhere; the three plain constants
  are named, and a new export that is in neither list fails. Then the three
  sheets over the drill room and the pair practice's plate. What is left
  there is named: 'End the run' and 'Resume' under the sound's sheet, and
  the names 'Close' and 'How calibration works' on the calibration's, all
  part 4's.
- `station-sheet-pseudo.test.tsx` (13): all six sheets with no number, with
  each number they can have, settling, and answered by singing; the Cloud
  lines in each of the three builds.
- `day-done-pseudo.test.tsx` (7): the close with no move, with each caption
  and a first reading, at each of the twelve states of the path, and the
  reminder in its four outcomes.
- `src/lib/ear/path-pseudo.test.ts` (3): each orb and what lights it, in
  each build. The bench draws those lines inside its own English, so this
  is the walk they have.

**Each screen opens in English and is turned to the pseudo-language while
it is open**, and the walk counts its pieces of text before and after, so a
word read once at the mount fails, and so does a screen that drew nothing.
Every block asserts by itself (`expect(leftInEnglish(...)).toEqual([])`),
which the metrics gate counts.

**Proof that they can fail**, on the final walks, neither run touching the
worktree:

- each of the 146 messages, left in English by itself, turns at least one
  walk red, and always by an assertion; none stays green
  (`tools/walks/can-fail-vitest.mjs`, `logs/walks-can-fail-3.txt` for 145,
  `logs/walks-can-fail-title.txt` for the title). All 65 tests failed at
  least once;
- one word frozen at its mount turns a walk red in all six places tried,
  and the same files as committed pass (`tools/once/run.sh`,
  `logs/read-once-2.txt`).

**On screen** (all contents, the pseudo-language picked on the Developer
screen, `shots/pseudo`, 64 pictures, no failed step): 165 of my strings are
drawn in brackets. On the 27 steps I also ran on main's bundle
(`shots/pseudo-base`: the sheets and the day's close), 64 of these strings
read in plain English on main and none does now. What is still English:

- on the stations' sheets only the songs' names; on the day's close only
  the word "notes" inside a stored reading ("Noticed and left alone");
- on the calibration's sheet and the sound's sheet, the four words of
  part 4's named above;
- on the bench, the seal's plate and the room's close button, fifteen of my
  strings that part 4's files still write out themselves or read as
  constants ("The Ear Path", "{lit} of {n} lit", the Ear Report's line, the
  Index's meaning, "practice estimate" and so on). The messages for them
  are ready;
- "Leap" and "cents" inside a plate's line: the drills hand them over
  ("What is left for the next part").

Nothing moves out of place, except that Function's and Time's sheet rows
are wider than the screen in the pseudo-language, on main too
(`shots/pseudo-base-and-mine.png`).

## Budgets, and how they were measured (commit 6294c6b41)

At 390 by 844 on main's store-contents build, each slot in its own font
with an English and a Spanish sample (`tools/measure-mine*.mjs`,
`tools/measure-bubble.mjs`; numbers in `logs/measure-*.json`, pictures in
`shots/measure/`). The comment over each `BUDGETS` gives the font and the
width.

| Messages | Budget | The room |
| --- | ---: | --- |
| `MERC_LINES.newHere`, `drillsLeft`, `doneForToday` | 58, 51, 58 | Merc's bubble over the bench: five lines of 115.9 px, Inter 500 15 px. A sixth covers the row under the scene |
| `startWith`, `start` | 25 | the bench's filled button: 262 px of Inter 600 16 px |
| `shortRun` | 40 | under the name there: 280 px of Inter 500 14 px |
| `benchDays` | 22 | the end of the "Today" row: 137.3 px of Inter 500 13 px |
| `earReport` | 36 | the day's close's filled button: 296 px of Inter 600 16 px |
| `mode` | 21 | under the drill's name: 248 px, less Home's " · tapped answers" |
| `playsOnce`, `replaysAfter` | 33 | one line each beside "Hear it again": 214.8 px of Inter 500 13 px |
| `endRun`, `keepGoing` | 19, 14 | two buttons side by side: 149 px and 116 px |
| `notNow`, `beginCalibration` | 22, 17 | the same, wider: 170 px and 137 px |
| `practise` | 56 | a button of two lines, 530 px together |
| `STATION_SHEET.answerBy`, `openKaraoke` | 36, 47 | 358 px of spaced capitals; a button of 355 px |
| `DAY_DONE.firstReading`, `moveKind` | 23, 17 | after the faculty on a day's row, beside the number or the two numbers |
| `done`, `remind` | 23, 34 | in the number's place, 176 px; the switch's label, 261 px |
| `EAR_PATH.title`, `count` | 20, 26 | one row of 324 px, split 170.8 and 145.2 between the two |
| `EAR_STATIONS.unmeasured` | 16 | a sheet's row beside a name of 14 characters: 107 px of Inter 500 13 px |

A placeholder counts as written, so a budget gets back what its
placeholders count over what they draw. **Without a budget:** paragraphs;
a station row's `task` (it wraps, and the row grows, but see "Findings"
for its longest word); a slip's `times`
(it goes to the next line where two names fill the row); the slip pill's
count (its English wraps too, at "30 misses, none above 200.0 ¢"); the
Cloud module (four paragraphs).

`src/lib/i18n/catalogs.test.ts` holds the English to them, and will hold
the Spanish.

## Builds, chunk lists, sizes

All six are mine, because this part changes `assert-bundle.mjs`. Each native
one is built as the PR Gate builds it, then `assert-bundle.mjs`: every build
and every assert exit 0 (`logs/final/`). Cap sync, the native plugin list
and the store console checks: 0 too.

| Build | Built from | Files | Main chunk on main 49638d6d6 | Now |
| --- | --- | ---: | ---: | ---: |
| Store contents | **730e4f649** | 276, as before | 4,572,870 | 4,576,139 |
| All contents | a7ecb9cdf | 280, as before | 4,579,794 | 4,583,125 |
| Without Cloud | a7ecb9cdf | 272 | not built | 4,506,015 |
| Android store binary | a7ecb9cdf | 249 | not built | 4,560,180 |
| iOS store binary | e4be979c1 | 249 | not built | 4,557,584 |
| Web | **730e4f649** | 720, as before | 2,712,604 | 2,714,408 |

**One bundle stands for the others.** The store contents were built twice,
at a7ecb9cdf and at the head. With the minifier's short names taken out, the
two differ in the commit they name and in `reminder.js`, by the title's
message and its getter, 44 bytes, and in nothing else
(`tools/same-code.py`). I expect the same 44 bytes in the four builds I did
not make again (e4be979c1 has a7ecb9cdf's product code); the pull request's
checks build all of them.

- **The native main chunk grows by 3,269 bytes** in the store contents. Of
  these, 1,968 are the loaders of #1569's Spanish catalogs, which came with
  the rebase, and about 1,250 are this part's: the path's messages, and the
  four Cloud lines. `path.ts` reads one of those and is in the main chunk,
  so the module is too; the other three stood in `reminder.js` before.
- **`reminder.js`** goes from 10,794 to 20,780 bytes. It has always held
  `merc-lines.ts`, because `main.tsx` imports `merc/reminder` lazily; now it
  holds the messages of Merc's lines, of the station's sheet, of the day's
  close and of the stations (those moved over from the bench's own chunk,
  which is 264 bytes smaller). It is still loaded lazily.
- No chunk is new or gone in the store contents or in all contents.
- Neither store binary carries the pseudo-language's words
  (`assert-bundle.mjs` says so for both).

**The web**, against main 49638d6d6 (`logs/first-paint-before-after.txt`):

- **Drum Night: 527,589 bytes of its 528,000**, 527,476 before. The 113
  bytes are the loader of one of #1569's Spanish catalogs in
  `LoopRangeRail.js`; nothing of this part is on that page. Piano Night:
  307,686 before and after.
- **First paint:** `index.html`, `ear-lab.html`, `jam.html`,
  `jam-rooms.html`, `pitch-training.html` and `studio-night.html` grow by
  2,140 bytes, to 4,509 KB of their 5,400. 1,804 of them are the main
  chunk's (455 are seven loaders of #1569, about 1,230 this part's), and
  336 are three more of #1569's loaders. `guitar-night.html` grows by the
  same 113 bytes as Drum Night. Every other page is byte for byte the size
  it was, and no ceiling moved.
- The bench's own chunk, loaded when the Ear Lab opens, goes from 215,236
  to 224,987 bytes: the messages of Merc's lines, the sheet and the day's
  close.
- The pseudo-language is in no web chunk (no file holds `i18n:pseudo`).
- `pnpm run build:e2e` stops with exit 1 at the Glassworks step (its files
  are Git LFS pointers here), as it does on main. Its seven asserts, run
  one by one on what Vite wrote: exit 0 each.

## Gates

Logs: `logs/gates/` (the last run of each), `logs/gates/before-fold/` (the
first run, on a7ecb9cdf). Every code is in `exit-codes.txt` there.

**On the head, 730e4f649:**

| Gate | Exit | |
| --- | ---: | --- |
| root `pnpm check` (in parts) | 0 | nothing rewritten: the tree was clean after. 13 warnings, none in a file of this branch |
| `pnpm run metrics:check` | 0 | "No regressions against docs/agent/code-metrics.baseline.json." |
| `npx vitest run src/features/ear-lab src/lib/ear` | 0 | 142 files, 1,051 tests, the 60 pins and the 65 walks among them |
| `npx vitest run src/lib/i18n` | 0 | 9 files, 145 tests: every module held to its budgets |
| 17 suites that read source as text | 0 | 283 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 | |
| **the English diff** | **1** | the ten lines above and nothing else, as agreed |
| `git diff --check origin/main...HEAD` | 0 | |
| `pnpm pr:validate` | 0 | 31 changed files |

**On a7ecb9cdf** (the app's `pnpm check` on e4be979c1), not run again. What
changed after it is two test files and the notification's title (three
files, 11 lines each way):

| Gate | Exit | |
| --- | ---: | --- |
| `npx vitest related --run` on the changed root files | 0 | 58 files, 494 tests |
| `pnpm run test:scripts` | 0 | 410 tests |
| the app's whole `npx vitest run` | 0 | 322 files, 3,329 tests |
| the app's `src/i18n-catalogs.test.ts` | 0 | 4 tests |
| `bundle-languages.test.mjs` and `assert-bundle.test.mjs` | 0 | 57 tests |
| `node --test scripts/playwright-list.test.mjs` | 0 | 2 tests |
| the app's `pnpm check` | 0 | |

**What failed on the way, and why it does not now:**

- `metrics:check`, exit 1 on a7ecb9cdf: `tests.blocksWithoutAssertion: 50 ->
  55 (+5)`. All five were walks of mine that asserted inside a helper. Each
  block asserts now, the baseline is untouched, and the fix is inside the
  walks' commit.
- `bundle-languages.test.mjs` and `assert-bundle.test.mjs`, exit 1 the first
  time: my own script had handed two vitest files to `node --test`. The
  same files under vitest pass.
- One lint part ran out of memory on the head's `pnpm check`; the script
  ran it again by itself with a larger heap, and it passed.

## Screenshots

`tools/shots-mine.mjs` drives a store-contents bundle at 390 by 844 from a
local preview, with the same seed, clock, random numbers and stored
readings for both bundles: the bench in seven states and its path in six of
them, the six sheets with nothing measured and with every kind of number,
tapped and sung, a drill room's header and pinned row in each kind of run,
Close's question for each noun, the sound stopping, the calibration's
sheet, Compare after a miss, every plate a run ends on, a pair practice's,
and the day's close with each kind of move and the reminder.

- `shots/final` against `shots/base` (main 49638d6d6): **64 of 64
  identical, pixel for pixel** (`logs/compare-shots-final.txt`), and **65
  of 65 steps say the same words**, every text and accessible name
  (`tools/compare-said.py`).
- They were made from the store build of a7ecb9cdf. The head's store
  build differs from it only in the phone's notification ("Builds"), so I
  did not take them again.
- What the phone's own notification says cannot be drawn there. Two tests
  hold it: `merc-lines-english.test.ts`, "the reminder: its switch, what the
  phone shows, and what went wrong", and `reminder.test.ts`, what is handed
  to the phone.
- The only host asked for was the dev API, and every request was refused.

## Decisions

1. **One sentence, one message, wherever a screen reader hears a row.**
   'Unmeasured' inside "Start Hairline: Which tone is higher. Unmeasured."
   is the same word the row draws, so the row's name takes it as
   `{reading}` and `EAR_STATIONS.unmeasured` is read in both places.
2. **`DAY_DONE.firstReading` keeps its dot** ("· first reading"), because
   the fork's string had it. The dot before the four stored captions was
   glued by code and still is.
3. **`MERC_LINES.trackNoReading` is "no reading" alone.** The letter before
   it is code's, as it is before a number.
4. **"You are … in." is five messages by what is counted**, each with its
   counts in words, and never a noun handed to one sentence: the number
   and the noun agree in Spanish.
5. **The arrow between the two numbers of a move points from the first**, so
   the translator note says `{before}` stays first.
6. **Number words stop where the fork's did**: turns at eight (a staircase
   stops at its eighth turn), the rest at twelve, then digits.

## What became of each line parts 1 and 2 left for part 3

From part 1's hand-back:

- `counted()` in `merc-lines.ts`: gone; the shape part 1 settled.
- `untouchedLine`: one sentence for a drill, one for a set (above).
- `calibrationBefore`'s title reads `THRESHOLD_DRILL.calibration`, and
  `startLabel`'s "about a minute" reads `THRESHOLD_DRILL.practiceSub`.
- "Close" on the sheet reads `EAR_ROOM.close`.
- `compareLabel` and `compareHint` are messages; what Leap hands them
  ("the fifth", "fourth", "Two semitones wider.") is part 7's.
- A unit that is a word (Span's " notes") is still glued to its number by
  `merc-lines.ts`, and the messages take the two as one `{reading}` or
  `{level}`. English and Spanish are safe, as part 1 wrote; a language whose
  noun changes with the number needs more.

From part 2's hand-back:

- `path.ts`'s two glued faculties: a `select` each.
- `StationSheet.tsx`'s words: all moved. The unreachable `??
  instrument.answer` stays as it was; it reads a message already.
- `merc-lines.ts`: `Start with {drill}`, `Start {drill}`, `TASK`,
  `SUNG_TASK` and 'Calibration', done.
- The walk of the sheet's rows that excused this part's words by name no
  longer does.

## Lines of mine that draw a degree or a syllable

Each takes it as a value the code hands over, so **nothing in my messages
has to change when `degree-words.ts` arrives**; what is handed over does.
For the change after both are merged:

- `practiseLabel` (`MERC_LINES.practise`: "Practise 4 Fa against 5 Sol") and
  `practiceLine` (`onlyThese`: "Only 4 Fa and 5 Sol this time."),
- the slip sentence in `ratingPlateLine` and `practicePlateLine`
  (`slipped`, `slippedMany`: "4 Fa slipped to 5 Sol twice."),
- `compareLabel` (`compare`: "Compare: {answer}, then your {pick}").

## Readers outside this part's files

- **`MercBench.tsx`** (part 4) reads `benchLine`, `FIRST_RUN_HEADLINE`,
  `glassCaption`, `startLabel`, `benchDays` and `TASK` as it draws, so they
  follow a change of language. `REPORT_LINE` is still a constant in
  English.
- **`MercDrillRoom.tsx`, `Sheets.tsx`, `MercPlate.tsx`** read the room's and
  the plates' lines as they are drawn. `INDEX_MEANING` and
  `SEALED_SMALL_PRINT` are constants in English until part 4.
- **`earPath()`** has one caller, `currentEarPath()` in
  `src/features/ear-lab/EarPath.tsx`, which the bench (and through it the
  day's close) and the older bench's card call in a memo.
- **`reminder.ts`** reads `REMINDER.title` and `body` as it lays the
  notifications out, and `main.tsx` has it lay them out again after a change of language
  (`relayReminders`), so what the phone shows follows from this part on.
- `apps/mercurypitch/src/main.tsx` imports `merc/reminder` lazily, which
  has always brought `merc-lines.ts` with it; its messages come too now
  (see "Builds").

## Findings for the Spanish glossary

- **No row, and worth one** (checked on 1c241e1b7, whose rows for the
  glass, a reading, a rating and settling fit my lines): the Ear Path; an
  orb; "regulation" and a "finished sprint" (the day's three); the Column;
  a staircase's turn; unmeasured; a replay; practice estimate; a slip; the
  three kinds of run as they stand under a drill's name (practice run,
  rated run, today's short run).
- **A round and a question are the same word.** The glossary has `ronda`
  for a run and `pregunta` for a round, so `roundsIn` and `questionsIn`
  come out as one sentence, and "12 rounds · 9 named" and "14 questions · 4
  turns" both count `preguntas`. That is right if it is meant.
- **Do not fit, measured:** "Empezar la calibración" is 174.8 px in the 137
  of `beginCalibration`; "Las rondas puntuadas suenan una vez." 242 px and
  "Después de responder, puedes repetir." 241 px in the 214.8 of
  `playsOnce` and `replaysAfter`.
- **One word of a row's `task` may have eleven characters.** The task wraps,
  but a word does not, and beside a tapped and a sung rating ("2000 · voice
  2000", 142.3 px) it has 77 px: "inclinación" stands, "instrumentos" and
  "reconocimiento" make every row of the sheet wider than the screen and cut
  its play button (measured on Home's, Echo's and Pulse's rows,
  `tools/measure-task-word.mjs`). In the pseudo-language, whose words are
  longer, Function's and Time's sheets show it; on main too.
- **Fit:** "Terminar la ronda" (126.9 of 149), "Recuérdamelo mañana a las
  8:30" (240.3 of 261).
- "Otra vez" for 'Hear it again' fits the 135 px that the pinned row
  leaves it beside `playsOnce`.

## Notes for the next move

In CONVENTIONS section 9 ("The Ear Lab's guide: counts read off the
English, a word kept in storage, and a number between two values.", before
"A table a whole room reads") and in MISTAKES ("Hold the draw in a test
that presses a fixed answer", before "Give a fake canvas a `measureText`").
Neither is at the end of its file or section, as you asked.

Worth knowing beyond them: the walks first mounted each screen in the
pseudo-language. Main's rule since the Legend's part (open in English, turn
with the screen open) finds more: `tools/once/run.sh` freezes one word at
its mount in `StationSheet`, `TodayDone`, `ReminderRow` and `Sheets`, six
ways, and all six make a walk fail now (`logs/read-once-2.txt`). It changes
the modules only as vitest loads them, so it can run while a build reads
the worktree.

## What is left for the next part

**Part 4 (the bench, the report, the plates):**

- `MercBench.tsx`'s `Next milestone: ${next().label}. ${next().note}` is a
  frame around `EAR_PATH`'s names and `...Note` lines; its literal "Every
  orb on the path is lit." is `EAR_PATH.allLit`, its 'The Ear Path' and "6
  of 11 lit" are `EAR_PATH.title` and `count`.
- `MERC_LINES.earReport`, `reportLine`, `indexMeaning` and
  `sealedSmallPrint` are there for it. The last two have no reader until
  the plates move; then `REPORT_LINE`, `INDEX_MEANING` and
  `SEALED_SMALL_PRINT` can go.
- The card's literal 'Unmeasured' is `EAR_STATIONS.unmeasured`.
- "47 questions" on a seal's plate and "8 rounds" on Today's rows:
  `MERC_LINES.questions`, `IDENTIFICATION_DRILL.rounds`.
- `Sheets.tsx`: 'End the run', 'Resume', 'Close' and 'How calibration
  works' are its own literals, and `MercDrillRoom.tsx:584` names the room's
  close button 'End the run' or 'Close'. `MERC_LINES.endRun` and
  `EAR_ROOM.close` are there.
- **Rows it shares with my budgets:** "Today" and its count keep to 50 px
  and 120 px beside `benchDays`; `PinnedRow.tsx:28`'s 'Hear it again' keeps
  to 135 px (its English's 13 characters) beside `playsOnce`.
- `rightWord` on a plate ("named", "tapped", "sang", "tapped back clean",
  "tapped clean"), which part 1 left to part 4 to make a case, is one now:
  `roundsLine` picks a message by it and never draws it, so the shells'
  words for it must stay in English. `settlingNoun` is still part 4's.
- The four stored captions are the cases of `DAY_DONE.moveKind`: they are
  keys now and must stay as they are. `report-lines.ts` has its own
  `timesWord`, `countWord` and `NUMBER_WORDS`.

**Part 5:** `LitStaircase.tsx:198`'s 'no reading' is
`MERC_LINES.trackNoReading`; `LitPendulum.tsx:43` counts in words. The nouns
'Call' and 'Chart' and the right words 'tapped back clean' and 'tapped
clean' that Pulse and The Chart give the room are ids: `merc-lines.ts`
chooses the sentence by them, and they must not be translated.

**Part 6:** once `HomeDrill` gives its plates an `owner`, no reader of
`MERC_LINES.untouchedSource` is left and the message goes. Home's `modeNote`
(`HomeDrill.tsx:421`) shares the header's line with `mode` and has 14
characters. `WILD_DRILLS['wild-echo'].name` is still English inside
"… takes your voice." on Wild's sheet; `withoutWildName` in
`station-sheet-pseudo.test.tsx` goes when it moves.

**The parts that move each drill** hand two words in English into my
messages until they move: `title="Leap"` and its like, into `owner.drill`
and the plate's name ("⟦Leap rating⟧" with a plain "Leap"), and a
staircase's `unitLabel` ("cents", "cents detune", "% tempo", "notes held",
"ms"), into Merc's line on its plate ("⟦39.7 cents. …⟧"). The words are
there: `EAR_DRILLS` has the names and `unitCents` and its fellows.

## Noticed and left alone

- `todayMoveOf` (`session.ts`) stores a day's `before` and `after` with the
  unit's word in them ("5 notes"), so after a change of language that day's
  rows keep the old word until midnight.
- On the day's close a row with two three-digit readings and a long caption
  breaks the numbers before their unit, in English, on main too.
- British spellings the English keeps: 'Practise', 'metre'.
- `INSTRUMENTS[].answer` behind `TASK[...] ?? instrument.answer` in
  `StationSheet.tsx` cannot be reached.

## Housekeeping

- The tree is clean at 730e4f649, nothing is stashed, and nothing is
  pushed.
- My previews (5455, 5456, 5457) are stopped, each by its PID; 5458 and
  5459 were never used. All five ports are closed.
- When #1570 landed I stopped three background tasks of my own by their
  ids, before the rebase. I stopped nothing else.
- Twice I rewrote commits of this branch after the gates' first run (the
  five blocks, the title). Both times the trees were built with an index of
  their own (`tools/fold-tests.sh`, `tools/fold-title.py`), so no older
  commit was checked out while a build read the worktree. The title's three
  files were edited while the iOS build ran: its bundle holds them as they
  were before the edit (`title:"Merc"` in `reminder.js`, no
  `reminderTitle`).
- One edit of mine was refused and I left it at that: the change to
  `scripts/i18n-english-diff.mjs` ("The English diff").
- The other worktrees and their ports: untouched. No `pnpm` was run in the
  main checkout, and no `.env*` or `.dev.vars` was opened.
- Left in the scratch folder for your review: `bundles/`, `shots/`,
  `logs/`, `tools/`. Nothing in the repository refers to them.
