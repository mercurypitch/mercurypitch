# Hand-back: Part 3, the pitch rooms, Long note and Echo (the English move, phase 4a)

Branch `feat/native-v1-i18n-sing-3` in `/home/user/wt/i18n-sing-3`, on
origin/main 358ae9891 (fetched again before the gates: it had not moved).
Head: 78a380b61. Nothing pushed, no pull request.
`git log --format='%an|%cn' origin/main..HEAD` shows `aetheris007|aetheris007`
on every commit. No trailers, no em or en dashes in anything written into
the repository: the one dash in the branch's diff is in `INDEX.md`'s
regenerated row for `long-note`, which quotes `long-note-machine.ts`'s
header as main has it (the row moved down the table as the folder grew).

## Commits, oldest first

| Commit | What |
| --- | --- |
| 00e961700 | test(i18n): Pin the English Long note and Echo build with values, before it moves |
| 26407471d | feat(i18n): Move the Long note and Echo English into messages |
| fee852df5 | test(i18n): Walk Long note and Echo in the pseudo-language |
| 1412218ab | feat(i18n): Give Long note's and Echo's tight slots character budgets |
| 78a380b61 | docs(i18n): Note lines whose words turn on a value, and a slot sized by its text |

No commit touches `scripts/i18n-english-diff.mjs`, its test, `src/lib/i18n/*`,
`vite.config.ts` or `assert-bundle.mjs`, so none needs a word of its own.

## What moved, file by file

Six new messages modules, 132 keys, 180 English strings (a plural's forms
and a select's cases counted one by one). Every string identical to the
English it replaced; numbers keep the formatting the code gave them.

### Long note (`src/features/long-note/`)

- **`merc-lines.messages.ts`** (`i18n:long-note-merc`, `LONG_NOTE_MERC`, 47
  keys): every line of Merc's, by moment, with a translator note (hold,
  sharp and flat as sung over and under, the light, the top, the brim,
  steady); the chip's section says its lines stay on one line (added with
  the budgets).
  `merc-lines.ts` keeps its table, its ids and its `LongNoteMoment`s; each
  entry is now `line(id, () => LONG_NOTE_MERC.key)`, a `MercLine` whose
  `text` is a getter, so a line is read in the app's language each time it
  is picked. The `{note}` lines are read with `{note}` left as written
  (`NOTE = { note: '{note}' }`) for the kit to fill as before
  (`fillLine`). `offMoment`, `fillNote`, `STEADY_CLAIMS` and the selector
  are unchanged.
- **`long-note.messages.ts`** (`i18n:long-note`, `LONG_NOTE`, 17 keys): the
  mic's three names (`startAny`, `startHold`, `holdListening`), the tag's
  and the picker's names and tooltips (`hear`, `hearAfterDemo`,
  `hearAfterTake`, `noteToHold`, `noteLower`, `noteHigher`), the picker's
  "Any easy note", the result's `steadiness` and `pickAnother`, what a
  screen reader hears at the result (`secondsSaid`, a plural on the
  seconds; `steadinessSaid`), and the three level lines.
  `LongNoteRoom.tsx` reads them where drawn (aria-labels and visible text),
  the kit's `ROOM_KIT.micOpening` for the mic while it opens, and builds
  the result's live line as `[LONG_NOTE.secondsSaid(held, { n:
  held.toFixed(1) }), LONG_NOTE.steadinessSaid(...)?, room.line()].join(' ')`,
  `held` floored to the tenth as `formatHoldSeconds` floors it (that file is
  part 1's and stays as it is). `LongNoteLevel.tsx`'s `LEVEL_LINES` are
  getters over the three level lines.
- **`demo/demo-cues.messages.ts`** (`i18n:long-note-demo`, `LONG_NOTE_DEMO`,
  11 keys): the seven tooltips (the line's two forms, stops, breath, fills,
  twelve, steady, score) and the room's own words beside the demo kit's
  (`fast` "4x", `fastLabel`, `micHint`). `demoCueText(id, note, own)`
  reads them; `DEMO_COPY` copies the kit's `DEMO_WORDS` and the room's own
  words with their getters (`Object.defineProperties` over
  `Object.getOwnPropertyDescriptors`), since a spread would read each word
  once, in English. `fastLabel` is read by nothing in the room today; it
  is kept because `DEMO_COPY` exported it and the pins read it.

### Echo (`src/features/echo/`)

- **`merc-lines.messages.ts`** (`i18n:echo-merc`, `ECHO_MERC`, 36 keys, 84
  strings): every line of Merc's. The four lines about one note of a
  phrase (`flatLift`, `flatUp`, `sharpEase`, `sharpDown`) are `select`s on
  the note's place, whole for each place the English names in words ('1'
  to '6': first to sixth) and `other` with `{nth}` ("The number 7 note
  ..."). The eight counted lines are `plural`s on the count (`allCount`,
  `someNext`, `someOn`, `resultAll`, `resultEvery`, `resultOn`,
  `resultStars`, `bestLevel`), with `{n}` the count.
- **`merc-lines.ts`**: `LineFields.nth` is now the place as a number from 1
  (was the English word); `nthNote` is gone. Each line is an `EchoLine`, a
  `MercLine` with `write(fields)`, which reads its message with the values
  it is said with: `placeOf(nth)` picks the place's case, `counted(n)` the
  count's form (`NaN`, so `other`, while there is none), `field(f, name)`
  the value or `{name}` as written. `text` is `write({})`, the line as
  written. `createEchoLines` still picks through the kit's
  `createRoomLines` (never the same line twice running) and then writes
  the picked line with its fields. `fillFields` stays, as `fillLine`.
  **This is the place to move onto part 5's `field-lines.ts`** (see
  "What is left").
- **`echo-run.ts`**: `phraseLine` passes `{ nth: best.index + 1 }`.
- **`echo.messages.ts`** (`i18n:echo`, `ECHO`, 15 keys): the mic's name at
  rest (`start`), the result (`landedOf`, a plural; `notesOnPitch`;
  `accuracy`, `inTime`, `accuracyInTime`), what a screen reader hears at
  the result (`landedSaid`, `accuracySaid`, `inTimeSaid`,
  `accuracyInTimeSaid`), the line handed to the Warm-up (`stopLine`,
  "8 of 9 on pitch"), the replay button's name (`hearAgain`) and the three
  level lines. `EchoRoom.tsx` reads them where drawn; `detailOf(summary,
  said)` picks the line under the label, and `resultDetail` keeps its
  export and signature. The mic reads the kit's `micOpening` and
  `micSettle`. `EchoLevel.tsx`'s `LEVEL_LINES` are getters.
- **`echo-controller-contract.ts`** and **`useEchoController.ts`**:
  `YOUR_TURN` is gone. The controller keeps the chip's one state
  (`yourTurn`, a boolean signal) and returns `chip: () => (yourTurn() ?
  ROOM_KIT.yourTurn : null)`, so the kit's "Your turn" is read where it is
  drawn, in the language in use.
- **`demo/demo-cues.messages.ts`** (`i18n:echo-demo`, `ECHO_DEMO`, 6 keys):
  the six tooltips. `demoCueText(id)` reads them; `DEMO_COPY` is the kit's
  `DEMO_WORDS` as before.

### Shared files

- `src/components/room-kit/room-lines.ts`: a comment only (its header
  named `nthNote`).
- `docs/agent/CONVENTIONS.md` section 9 (end): lines whose words turn on a
  value, and objects of getters. `docs/agent/MISTAKES.md` (end of
  "Tooling and environment", after part 2's entry): measuring a slot that
  sizes itself to its text. `docs/agent/INDEX.md` regenerated.
- `assert-bundle.mjs`: checked only. The markers `long-note-level` and
  `echo-level` are test ids, unchanged, and every build's assert passes.

### Left in English, on purpose

- Not copy (the split's survey): the room's name in thrown errors
  (`demo-script.ts`, `useLongNoteCapture.ts`, `useEchoCapture.ts`), the
  sampler's log reasons (`merc-sampler.ts`), a CSS transition
  (`top-light.ts`). Echo's sung "ooh" calls are music.
- `formatHoldSeconds` ("9.4 s", part 1's `long-note-entry.ts`): the timer,
  the result and the Warm-up's line for Long note. A unit's formatting is
  phase 6's.
- The levels' names ("Singer" in the pill, `{level}` in Echo's new-best
  line) are Settings' tier labels (`exerciseLevelName`, from
  `getAccuracyTierInfo`), which move with Settings' tiers.

## Pin tests (commit 00e961700)

Written first and passing on the base (358ae9891), then never touched
(`git diff 00e961700 HEAD` on both files is empty):

- `src/features/echo/echo-english.test.tsx`, 13 tests: every Merc line by
  moment; a note's place 1 to 8 (first to sixth, "number 7", "number 8"),
  flat and sharp, both variants, through `phraseLine` and the selector;
  `landedText` and `resultDetail` in every shape; what a screen reader
  hears at the result ("17 of 20 notes on pitch. Accuracy 80. 17 of 20 on
  pitch.", "... Accuracy 80 · In time 15 of 20. ...", "0 of 20 notes on
  pitch. In time 0 of 20. ...", "0 of 20 notes on pitch. 17 of 20 on
  pitch."); the result card; the Warm-up's line ("8 of 9 on pitch"); the
  mic's names and "Hear it again".
- `src/features/long-note/long-note-english.test.tsx`, 10 tests: all 26
  moments with A3; `DEMO_COPY`'s own words and every word equal to
  `DEMO_WORDS`'s; the picker's and the tag's names; the tag's tooltips;
  the mic's names; the result ("9.4 s", "Steadiness 80", "Pick another
  note"); what a screen reader hears ("9.4 seconds. Steadiness 80. Nice
  hold. Another?", "12.0 seconds. ...", "1.0 seconds. Nice hold.
  Another?", "0.5 seconds. Steadiness 0. ...").

## Existing tests edited

- `src/features/echo/EchoRoom.test.tsx` (in the pins commit, passing on the
  base): the chip's assertion read the contract's `YOUR_TURN`, which goes,
  so it asserts `'Your turn'`; the flat-place test read
  `texts('flatNote', { nth: 'second' })`, a field that becomes a number,
  so it asserts the two English sentences whole ("The second note sat
  flat. Lift it a little." or "The second note was a touch flat. Aim
  higher."). The English asserted is the same. One test added at the end
  (commit 3): the chip in en-XA, then in English after a switch.
- `src/features/echo/merc-lines.test.ts` (move commit): `nthNote` is gone,
  so "names a note by its place" asserts the whole sentences for places 1
  to 5 and "The number 8 note sat flat. Lift it a little." through
  `createEchoLines`, the same English words the helper returned; the
  `fillFields` test passes `nth: 3` and so reads "2 of 4. 3 {unknown}"
  (it tests the filler, not a line); the all-fields test passes `nth: 2`.
- `src/features/echo/echo-run.test.ts` and
  `src/features/echo/demo/demo-script.test.ts`: `{ nth: 'second' }`,
  `'third'` and `'fourth'` became `2`, `3` and `4`, the field's new type.

No other existing English assertion changed: `git diff origin/main --
'*.test.*'` shows these four files, the two pin files and the two pseudo
files, nothing else.

## English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` on the final tree
exits 0 (`logs/gates/english-diff.log`; the same listing as at the move
commit, `logs/english-diff-1.txt`, but for line numbers):

```
i18n-english-diff: origin/main (forked at 358ae9891) to HEAD (78a380b61)
Read 12 changed files at the fork and 18 at the head, and the English of 60 messages modules besides at the head.

Static English: the same on both sides (84 strings), but for the strings one side builds with values, listed below.

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: "{} on pitch"  src/features/echo/EchoRoom.tsx:159
  only at the fork: "{} notes on pitch.{} {}"  src/features/echo/EchoRoom.tsx:293
  only at the fork: "The {} note sat flat. Lift it a little."  src/features/echo/merc-lines.ts:76
  only at the fork: "The {} note was a touch flat. Aim higher."  src/features/echo/merc-lines.ts:77
  only at the fork: "The {} note went sharp. Ease it down."  src/features/echo/merc-lines.ts:80
  only at the fork: "The {} note was a touch sharp. Come down a little."  src/features/echo/merc-lines.ts:83
  only at the head: "Accuracy {} · In time {} of {}"  src/features/echo/echo.messages.ts:38
  only at the head: "{} of {} notes on pitch."  src/features/echo/echo.messages.ts:43
  only at the head: "Accuracy {}."  src/features/echo/echo.messages.ts:44
  only at the head: "In time {} of {}."  src/features/echo/echo.messages.ts:45
  only at the head: "Accuracy {} · In time {} of {}."  src/features/echo/echo.messages.ts:47
  only at the head: "{} of {} on pitch"  src/features/echo/echo.messages.ts:53
  only at the head: "The number {} note sat flat. Lift it a little."  src/features/echo/merc-lines.messages.ts:59
  only at the head: "The number {} note was a touch flat. Aim higher."  src/features/echo/merc-lines.messages.ts:68
  only at the head: "The number {} note went sharp. Ease it down."  src/features/echo/merc-lines.messages.ts:78
  only at the head: "The number {} note was a touch sharp. Come down a little."  src/features/echo/merc-lines.messages.ts:87
  only at the head: "{} seconds."  src/features/long-note/long-note.messages.ts:54

Static strings the other side builds with values. Name the pin test that covers each one in the pull request:
  only at the head: "The first note sat flat. Lift it a little."  src/features/echo/merc-lines.messages.ts:53  (the fork built it: "The {} note sat flat. Lift it a little.")
  ... the same for second to sixth, and for each of the other three lines (24 in all)

Strings written a different number of times (one message read in several places is one string):
  "I sing it first. Then you sing it back.": 2 at the fork, 1 at the head
  "Breathe in, then hold your note.": 2 at the fork, 1 at the head

i18n-english-diff: the static English held.
```

Each listed string and the pin that holds it (pins in
`src/features/echo/echo-english.test.tsx` and
`src/features/long-note/long-note-english.test.tsx`):

| Listed | Pin |
| --- | --- |
| "{} on pitch" (fork), "{} of {} on pitch" (head) | Echo, "the line Echo hands the Warm-up > counts the notes on pitch" ("8 of 9 on pitch") |
| "{} notes on pitch.{} {}" (fork); "{} of {} notes on pitch.", "Accuracy {}.", "In time {} of {}.", "Accuracy {} · In time {} of {}." (head) | Echo, "what a screen reader hears at the result > the count, then the accuracy and the timing where there are any, then Merc" (four shapes) |
| "Accuracy {} · In time {} of {}" (head) | Echo, "the result's count and the line under it > gives the accuracy, and the timing where a level judges it" |
| the four "The {} note ..." (fork), the four "The number {} note ..." and the 24 place sentences (head) | Echo, "Merc's line about a note held flat or sharp > names a flat note by its place, and past the sixth by its number", and the same for sharp (places 1 to 8, both variants) |
| "{} seconds." (head) | Long note, "the result > is heard as the seconds, the steadiness where there is one, and Merc" ("9.4", "12.0", "1.0", "0.5 seconds.") |
| "I sing it first. Then you sing it back.", 2 to 1 | Echo, "Merc's lines > say every line of every moment that names no count, word for word" (the intro and the Warm-up's cue read one message) |
| "Breathe in, then hold your note.", 2 to 1 | Long note, "Merc's lines > fill the note into every line that names it, and say the rest word for word" (the same) |

**No one- or two-word phrase failed the diff**, so the lead's note on the
diff script does not apply: nothing to list, and the script and its test
are untouched.

## Pseudo-language walks (commit fee852df5)

- `src/features/long-note/long-note-pseudo.test.tsx`, 7 tests: the room in
  intro, any-note, hold and result shows nothing in plain English but
  "9.4 s" (`formatHoldSeconds`, the unit's formatting is phase 6's); every
  Merc line and level line is bracketed whole; `demoCueText` and every
  `DEMO_COPY` value are bracketed.
- `src/features/echo/echo-pseudo.test.tsx`, 8 tests: the mic's names, the
  replay, the result in its four shapes, the Warm-up's line
  (`/^⟦8 .+ 9 .+⟧$/`), every line with every field, places 1 to 8, the
  level sheet and the demo. The level pill's "Singer" is named
  (`names: LEVEL_NAMES`): Settings' word, as part 1 named it.
- `EchoRoom.test.tsx`: the chip in en-XA is bracketed, and reads "Your
  turn" after `setAppLocale('en')`, in the same run.
- **Run in English** (`tools/negative-walk.mjs`, copies deleted by literal
  path), each sweep found English, so none is vacuous: Long note's intro
  ("Breathe in, then hold your note.", "Hear A3", "The note to hold", "A
  note lower", "A note higher", "Start: hold A3"), any-note ("Any easy
  note", "Start: sing any easy note"), hold ("On A3. Hold it there.",
  "Listening. Tap to finish"); Echo's rest ("Level: Singer", "Start: Merc
  sings, you sing it back"), the mic ("Opening the microphone", "Listening
  for your note. Tap to stop", "Wait for your turn. Tap to stop") and the
  replay ("Hear it again"). Logs: `logs/negative-long-note.jsonl`,
  `logs/negative-echo.jsonl`.

## Budgets, and how they were measured (commit 1412218ab)

Each budget is the room a slot gives its words at 390 x 844 in a
store-contents build (the base's, served on 127.0.0.1:5455, every other
host refused), over the wider of the English and the Spanish pangrams'
average advance in the slot's own font (the English is always the wider).
`tools/measure-rooms.mjs` lengthens the slot's own text until it wraps,
leaves its box or the screen, or squeezes a neighbor (part 1's
`measure()`); samples are measured in the slot's font. Logs:
`logs/budgets.json`, `logs/budgets-2.json`, `logs/breath-room.json`.

| Key(s) | Slot | Font (advance) | Room | Budget |
| --- | --- | --- | --- | --- |
| Long note's 21 chip lines (`lockHold` to `brimGo`) | the chip under the timer while the note is held | Inter 600 14 px (7.03) | 323.7 px | 46 |
| `anyEasy` | the picker's middle | Inter 600 17 px (8.54) | 201.7 px | 23 |
| `steadiness` | the result's line | Inter 600 18 px (9.04) | 350.8 px | 38 |
| `pickAnother` | its button, alone on its row | Inter 500 15 px (7.47) | 352.9 px | 47 |
| demo `breath` | one line under the timer | Inter 600 14 px (7.03) | 214 px | 30 |
| demo `fast` | the pill beside the timer | Inter 700 15 px, 0.3 px spacing (7.90) | 67.3 px | 8 |
| Echo `landedOf` | the count over the stage | Inter 700 56 px, -1.12 px spacing (27.57) | 261.3 px | 9 drawn, 16 |
| `notesOnPitch` | the label under it | Inter 600 18 px (9.04) | 260.4 px | 28 |
| `accuracy`, `inTime`, `accuracyInTime` | the line under that | Inter 600 15 px (7.58) | 260.2 px | 34 drawn; 41, 41, 48 |
| `stopLine` | Echo's line on the Warm-up path | Inter 400 13 px (6.42) | 110.3 px | 17 drawn, 24 |

How the less plain ones were reached:

- **The chip**: the chip's words wrap at 323.7 px; the English's longest is
  "12 seconds, half full. Keep going for the top." (46, 296.3 px). Merc's
  other lines are in his bubble, which wraps, and take none. Which moments
  reach the chip is `chip-follower.ts` (lock, found, steady, drift sharp
  and flat, break, full, the three top moments, brim). `{note}` counted as
  written.
- **The breath tooltip**: `DemoLayer.tsx` sizes a tooltip from a hidden
  copy and sets its width inline to that copy's, so the first measure read
  153.5 px (a budget of 21 under the English's own 23). `tools/
  measure-breath.mjs` lengthened the copy and the card together and laid
  them out again: one line holds up to the tooltip's cap, 240 px less its
  24 px padding and 2 px edge (210.5 px of text on one line, 216.1 px
  wraps). One line is the rule: a second reaches the lantern's handle
  (its comment). MISTAKES has the entry.
- **The fast pill** grows to the right from the timer's edge: beside the
  widest time ("10.0 s", 163.3 px) its left edge is at 286.7 px, the
  screen's content edge at 374 px, less its 20 px of padding and edge.
- **Echo's placeholders**: a run has at most 25 notes (five phrases of
  five, `ECHO_RUN_PHRASES` and Professional's motifs), so `{landed}`, `{n}`
  and `{inTime}` draw at most 2 characters and `{accuracy}` 3. Each Echo
  budget gets back what its placeholders count over that as written, and
  says so over `BUDGETS` (part 2's rule): the count 9 drawn ("25 of 25",
  222.6 px), 16 as written; the line 34 drawn, 41, 41 and 48 as written
  ("Accuracy 100 · In time 25 of 25", 229.9 px); the stop line 17 drawn
  ("25 of 25 on pitch", 104.3 px), 24 as written.
- **The stop line** sits under Echo's name on the Warm-up's path, never
  wraps, and grows to the left from its right end at 126.3 px. Echo is the
  fourth stop on both routines (`warm-up-plan.ts`), its name on the left
  (`path-layout.ts`: names alternate from the bottom). A stop with its name
  on the right would leave about 102 px (the right side's names start at
  268.5 and 272.2 px): if a planner ever puts Echo there, its budget is 22
  as written, and "25 of 25 on pitch" (104.3 px) no longer fits. The
  Warm-up's card line ("Echo: 1 of 12 on pitch") wraps in its row and takes
  nothing.
- `{steadiness}` and `{note}` are counted as written, longer than any
  value, with no give-back.

## Builds

Every native build the PR Gate runs, on the base (358ae9891: `logs/base`,
`bundles/base-*`) and on the branch (78a380b61: `logs/final`,
`bundles/head-*`, by `tools/build-all.sh`), one after another, each
asserted before the next overwrote `dist`:

| Build | Base: build, assert | Branch: build, assert | Also |
| --- | --- | --- | --- |
| Store contents | 0, 0 | 0, 0 | 84 checks "ok" on both, "every check passed" |
| All contents | 0, 0 | 0, 0 | |
| Without Cloud (`MERCURYPITCH_OFF=KARAOKE_IMPORT`), synced to Android | 0, 0 | 0, 0 | cap sync 0, native plugins 0 |
| Android store binary (production target), synced | 0, 0 | 0, 0 | cap sync 0; no portable console in dist and in the assets: 0, 0 |
| iOS store binary (production target) | 0, 0 | 0, 0 | no portable console: 0 |
| Store contents again, for the screenshots | 0, 0 | 0, 0 | |

The production target only names the binary's server; nothing was called.

**Chunk lists before and after** (`logs/base/base-*-chunks.txt`,
`logs/final/head-*-chunks.txt`, compared by `tools/compare-chunks.py` in
`logs/final/compare-chunks-*.txt`; literals by `tools/literals-diff.mjs` in
`logs/final/literals-store.txt`):

- Every build has the same files before and after (276, 280, 272, 249, 249,
  276): no chunk added or removed.
- **The native main chunk (`index.js`) is 4,557,581 bytes before and
  after**, in every build: only the hashed names of the chunks it imports
  differ. Both rooms are lazy chunks, and their words moved with them.
- Three chunks change, the same in every build: `EchoScreen.js` +4,038
  bytes (81,057 to 85,095; Android and iOS 81,025 to 85,063),
  `LongNoteScreen.js` +2,644 (45,984 to 48,628; 45,951 to 48,595), and
  `echo-controller-contract.js` -21 (127 to 106, "Your turn" gone, read
  from the kit). +6,661 bytes in all. The growth is the five modules' ids,
  keys and budgets, and the selects writing each place's sentence out
  whole (24 sentences for the fork's 4 templates and its 7 place words).
  The kit's "Opening the microphone" and "Listening for your note. Tap to
  stop" leave EchoScreen (read from `ROOM_KIT` in the main chunk), and
  each room's Warm-up cue is one string where it was two.

**The web** (`pnpm run build:e2e`, then its seven asserts one by one on the
bundle Vite wrote, as its Glassworks staging step needs Git LFS assets this
container does not have: "Glassworks source asset is a Git LFS pointer:
glass3d/merc-v2-meshopt.glb", on the base and the branch alike):

| Assert | Base | Branch |
| --- | --- | --- |
| `build:e2e` | 1 (Glassworks LFS) | 1 (Glassworks LFS) |
| `assert-piano-night-bundle.mjs` | 0 | 0 |
| `assert-drum-night-bundle.mjs` | 0 | 0 |
| `assert-first-paint-budgets.mjs` | 0 | 0 |
| `assert-no-portable-console.mjs` | 0 | 0 |
| `assert-glassworks-listing.mjs --listed` | 0 | 0 |
| `assert-draft-lessons.mjs --shown` | 0 | 0 |
| `assert-experimental-features.mjs --on` | 0 | 0 |

- **First paint** (`tools/first-paint-bytes.mjs`,
  `logs/final/first-paint-bytes.txt`): every page is the same before and
  after, to the byte. Index (and ear-lab, jam, jam-rooms, pitch-training,
  studio-night) 4,597,092 bytes of its 5,529,600 budget.
- **Drum Night: 527,424 bytes before and after** (35 static chunks), under
  its 528,000 ceiling with the 576 bytes still left. Piano Night 307,686
  before and after (29 static chunks).
- **Web chunks** (`logs/final/compare-chunks-web.txt`): 719 files before
  and after; `EchoRoom.js` +4,040 and `LongNoteRoom.js` +2,645, both lazy,
  and `PlateImage.js` -23 (the contract's "Your turn",
  `logs/final/literals-web-plate.txt`).

## Screenshots

`tools/shots-rooms.mjs`, 390 x 844 at scale 2 in Chromium, every request
to a host other than 127.0.0.1 aborted and every WebSocket refused (only
`api-dev.mercurypitch.com` was asked for, 23 times a run, and refused), the
clock fixed at 18 December 2026. It walks each room at rest, its level
sheet, Long note's take with four chips, its result and its picker with a
note, Echo's run with its chip, six of Merc's lines and its result, each
room with the microphone refused, each demo's tooltips one by one (with
Long note's fast-forward pill and each end card), and Echo as a stop of
the Warm-up with its card. Moving things (a tooltip, a chip) are shot
alone, clipped to their box. Normalized: canvases hidden, and a take's
seconds, steadiness and counts written as fixed numbers, so a run of the
base and one of the branch compare their words' pixels. Each shot's text
and every element's name are written beside it.

**Base against the branch** (`bundles/base-store` on 5455,
`bundles/head-store` on 5456; `shots/base`, `shots/head`,
`shots/base-vs-head.txt`):

- 46 shots, 45 pixel-identical. `ln-result.png` differs in the lantern's
  box (154, 543, 456, 1123 at scale 2): its animated light, as two runs of
  the base differ there too (`shots/base-vs-base2.txt`: the same shot, box
  181, 544, 424, 1123, 43,065 pixels). The result's card and line, shot
  alone, are identical.
- The words: 48 text files, 47 identical. `ln-result.txt` differs in what
  a screen reader hears, "Steadiness 100." where the base's two runs heard
  "Steadiness 99.": the take's own measure. A second run of the take on
  the branch (`shots/head-check`) heard "Steadiness 99.", with every text
  identical to the base's and every shot identical but the lantern's box.

**Pseudo-language** (`bundles/head-all` on 5457, the Developer screen's
"Language preview" set to the pseudo-language; `shots/pseudo`, 46 shots):
every word of Long note and Echo is bracketed: titles, Merc's lines and
chips, the picker, the tag's tooltips, the result, the level sheets, the
demos' tooltips and end cards, the mic's names, and Echo's line on the
Warm-up card. Plain English left on those screens: "Skip to main content"
(the shell), "Show the portable console" (the dev console's handle), the
level names "Learning", "Singer", "Professional" (Settings'), the times
("16.3 s", phase 6), and in the Warm-up's card the room's name and
"Again" (part 4's). Echo's count over the stage wraps to two lines in the
pseudo-language ("3 of 20" grows to 16 characters drawn, its slot holds
9): what its budget says; "25 de 25" fits.

## Gates, on the final tree

`tools/gates.sh` on 78a380b61, on origin/main 358ae9891, once
(`logs/gates/exit-codes.txt`, a log per gate beside it). The builds and
their asserts ran once on this same tree (Builds, above), so the script
does not build again.

| Gate | Exit |
| --- | --- |
| root `pnpm check` (typecheck, lint with its fixes, format with its writes) | 0; tree clean after (0). Lint's 13 warnings are all in files this part does not touch |
| root `pnpm run metrics:check` | 0 ("No regressions against docs/agent/code-metrics.baseline.json") |
| root `pnpm run test:scripts` | 0 (396 of 396) |
| root `npx vitest related --run` on every added or changed source and test | 0 (53 files, 718 tests) |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| `node scripts/i18n-english-diff.mjs origin/main HEAD` | 0 ("the static English held") |
| `npx vitest run src/lib/i18n` (the web's catalogs, budgets against their English) | 0 (8 files, 139 tests) |
| apps/mercurypitch `pnpm check` | 0 |
| apps/mercurypitch `npx vitest run` | 0 (312 files, 3,247 tests) |
| apps/mercurypitch `npx vitest run src/i18n-catalogs.test.ts` | 0 (4 tests) |
| `pnpm pr:validate` | 0 |
| tree after every gate | clean (0) |
| the source-reading tests by name: `room-kit/room-surface.test.ts`, `styles/dark-stage.test.ts`, `stores/exercise-level.test.ts`, `exercises/rooms/web-rooms-fold.test.ts`, `premium-exercises/premium-exercises-copy.test.tsx`, `premium-exercises/ExerciseRow.test.tsx`, `tests/field-book-examples.test.ts`, `tests/premium-rooms-screen-fit.test.ts` | 0 (8 files, 85 tests) |
| apps/mercurypitch `src/premium-images-build.test.ts` | 0 (11 tests) |

The builds: every native build and assert 0, the web's seven asserts 0
(`build:e2e` 1 at the Glassworks LFS step, as on the base).

Tests that read source as text (`readFileSync`, `readdirSync`, `?raw`) and
name these rooms are exactly the nine above. None reads a moved English
string from the rooms' source: they read CSS, imports, test ids, file
lists and, in `exercise-level.test.ts`, that no non-test file under
`features/long-note` names the tier (none of the new modules does).
`premium-exercises-copy.test.tsx` reads both rooms' `DEMO_COPY.cardLine`,
which still starts "Merc sings it first".

## Glossary findings (`logs/glossary-es.md`)

Checked against the budgets where the glossary has the word, with samples
measured in each slot's font (`logs/budgets.json`). None is fixed here.

1. **"on pitch" has no row, and the glossary's `tono` does not fit Echo's
   Warm-up line.** Pitch is `tono`, and the avoid column turns `afinación`
   down because it "reads as how in tune you are", which is what "on pitch"
   says. With `tono`, "25 de 25 en el tono" is 118.5 px of the 110.3 px the
   Warm-up's path gives Echo's line (`stopLine`, 24 as written:
   "{landed} de {n} en el tono" is 26). "25 de 25 afinadas" is 110.2 px, in
   by 0.1 px. The result's label fits either way ("notas en el tono" 138.4
   px, "notas afinadas" 128.1 px, of 260.4). The glossary needs an "on
   pitch" row, short enough for the path.
2. **"the top" (the lantern's upper half) has no row**, and the long way
   round does not fit Long note's chip: "12 segundos, medio lleno. Sigue
   para llenar la parte de arriba." is 63 characters, 415.1 px of the
   chip's 323.7 px (budget 46). "Sigue en la nota. Se llena la parte de
   arriba." is 46 and 291.5 px: in. Nine of the 21 chip lines name the
   top.
3. **accuracy = `precisión`** fits: "Precisión 100 · A tiempo 25 de 25" is
   247.5 px of 260.2 (47 as written of 48). "in time" has no row;
   `a tiempo` was the sample.
4. **Decimals and the said seconds.** The glossary writes `9,4` and `1,5
   segundos` (`formatNumber`), and makes every decimal `other`. What a
   screen reader hears at Long note's result keeps the code's format,
   `toFixed(1)` ("9.4"), for phase 6. A whole second is said "1.0", which
   CLDR puts in Spanish `one` (`n = 1`, 1.0 included), so the plural picks
   the `one` form (`segundo`) there however the number is formatted,
   against the glossary's rule: the glossary should say which it wants for
   `1,0`. See Decisions for German and Italian.
5. **`mantener` (hold), the level names, `farol`, `micrófono`**: none is
   in a budgeted slot of this part (the mic's names are a screen reader's;
   the level pill and its names are the kit's and Settings').
6. Slots with no glossary word, samples only: "Cualquier nota cómoda" 190.9
   of 201.7 px (`anyEasy`); "Estabilidad 100" 131.6 of 350.8 (`steadiness`);
   "Elige otra nota" 117.8 of 352.9 (`pickAnother`); the breath tooltip,
   "Al respirar, la nota termina." 181.9 of 214 px in, "Una respiración
   termina la nota." 215.0 px over by 1 (it would wrap); "4×" 20.9 of 67.3
   px.

## Decisions

- **A count or a place picks the words, in Echo's own messages.** Per the
  lead's note, no kit helper: Echo's lines carry `write(fields)`, and the
  selects and plurals are in `src/features/echo/merc-lines.messages.ts`.
  The place is passed as a number from 1, never an English word.
- **A place's sentence is written whole for 1 to 6**, as the fork named
  first to sixth in words, and `other` ("The number {nth} note ...") for
  any later place, as the fork's "number 7". A phrase has at most five
  notes today, so "sixth" and `other` are never said; both are kept so the
  English is the fork's, and the pins hold places 1 to 8.
- **The said seconds are a plural on the floored tenth**, written with
  `toFixed(1)` as the card writes them (`formatHoldSeconds` floors and
  fixes the same way; the said line used to be the card's text with " s"
  replaced by " seconds"). `copy.ts`'s plural is given the number, so it
  cannot see the shown ".0": for "1.0" it picks `one` in German or
  Italian, whose `one` wants no visible decimals (`i = 1 and v = 0`), where
  "1.0" is `other`. The English has `other` only, so nothing changes in
  English. When phase 6 formats the number, the plural should take the
  shown fraction digits (`Intl.PluralRules` with `minimumFractionDigits:
  1`).
- **The chip's words are read where drawn.** The controller keeps whether
  it is the singer's turn and returns the kit's word from a getter (part
  2's rule: a string in a signal stays in the language it was read in).
  `YOUR_TURN` leaves the contract; nothing else read it.
- **`DEMO_COPY` copies getters as getters** (Long note's merges the kit's
  `DEMO_WORDS` with its own three words); a spread would have read the
  kit's words once, at import, in English.
- **Merc's lines are read when picked**, as First note's on main: a line
  on screen stays in the language it was picked in until the next.
- **`fastLabel` is kept**, though nothing in the room reads it: it was an
  export of `DEMO_COPY`'s, and the pins read it.
- **Budgets give back placeholders only in Echo**, where its slots need it
  and a run caps every value (25 notes); `{note}` and `{steadiness}` are
  counted as written, as part 2 did for `{key}`.

## Notes for the next move

- **Pin through the line's public path, not its helper.** Echo's places
  were built by `nthNote`, which the move removes; the pins asserted the
  whole sentences through `phraseLine` and the selector, so they held
  across the move untouched.
- **Measure a self-sized slot at its layout's limit** (MISTAKES, new
  entry): a demo tooltip's width is set from its own text, so lengthening
  the text in place wraps it at the English's width. `tools/
  measure-breath.mjs` lengthens the hidden copy and the card together and
  lays them out again. Part 4's and part 5's rooms have demos too.
- **Budget a value-filled slot from the values the code can give.** Echo's
  counts are capped by the run (`ECHO_RUN_PHRASES` and the motifs), so the
  give-back is exact; read the caps before guessing.
- **A routine stop's line is placed by the plan.** The Warm-up's path puts
  names left and right by index; measure a room's line at the index its
  plan gives it, and say what the other side would leave.
- **`useEchoController.ts` is 796 lines**, 4 under the 800-line ratchet.
- **The pseudo walk names Settings' level words** (`LEVEL_NAMES`), as part
  1 did, until the tiers move.

## Noticed and left alone

- **A demo tooltip can wrap when its width rounds down** (`DemoLayer.tsx`,
  the demo kit). The card's width is the hidden copy's `offsetWidth`, a
  whole number. Measuring the breath tooltip, 22- and 23-character texts
  of 153.5 and 166.1 px were drawn 179 and 192 px wide (153 and 166 px
  inside) and wrapped to two lines, while longer ones up to 210.5 px stayed
  on one. Every English tooltip draws on its lines today (the screenshots);
  a translation can land on a fraction and wrap. A fix would size from
  `getBoundingClientRect()` and round up. Not this part's file.
- **Long note's dev fixture reads Merc's lines at import**
  (`fixture/fixture-scenes.ts`, `FIXTURE_SCENES` through `mercLine`), so
  the fixture shows them in English in every language. Dev only; the split
  says to touch the fixtures only if an import breaks. Echo's fixture reads
  them at render.
- **The Warm-up keeps a stop's line as a string** (`routine.ts` stores
  `result.line` in the stop's mark; `path-view.ts` builds `${name}:
  ${mark.line}` for the card). A stop sung in one language shows its line
  in that language after a switch, and "Echo: 8 of 9 on pitch" is built
  with a colon in code. Part 4's.
- **The levels' names are English** in Echo's new-best line ("New best at
  Singer: ...") and the level pill: `exerciseLevelName` returns
  `getAccuracyTierInfo(level).label` from `settings-store.ts`, not yet
  moved.
- ESLint's 13 warnings in `pnpm check` are all in files this part does
  not touch (Drum Night, Ear Lab, Guitar tab 3D, the studio, a Warm-up
  caption test).

## What is left for the next part

- **Echo's field-chosen lines, to move onto part 5's `field-lines.ts`**
  once it is on main: `src/features/echo/merc-lines.ts` (`EchoLine.write`,
  `field`, `counted`, `PLACES`, `placeOf`, `line`, and `createEchoLines`
  writing the picked line with its fields) and the selects and plurals in
  `src/features/echo/merc-lines.messages.ts` (`flatLift`, `flatUp`,
  `sharpEase`, `sharpDown`; `allCount`, `someNext`, `someOn`, `resultAll`,
  `resultEvery`, `resultOn`, `resultStars`, `bestLevel`). The messages
  stay where they are; only the reading moves.
- **Part 4 (the Warm-up)**: the stop line is stored as a string and
  composed with the room's name in code (above). Echo hands
  `ECHO.stopLine(notes, { landed })`, budget 24 at Echo's place on the
  path; Long note hands `formatHoldSeconds(...)` ("9.4 s").
- **Settings' tiers**: once `getAccuracyTierInfo`'s labels move, Echo's
  new-best line and the pill follow with no change here, since the line
  reads `{level}` when it is picked; the pseudo walks' `LEVEL_NAMES` can
  go then.
- **Phase 6 (numbers)**: "9.4 s" (`formatHoldSeconds`), the said seconds
  (`toFixed(1)`, and the plural's fraction digits), and Echo's counts and
  accuracy, written as plain integers.
- **The glossary**: rows for "on pitch" and "the top" (findings 1 and 2),
  and the decimal plural (finding 4).
- **The demo kit**: the tooltip's rounding (noticed above).

## Housekeeping

- Preview servers stopped by PID: 5455 (21851, the base), 5456 (6664, the
  branch's store build), 5457 (6670, the branch's all-contents build).
  Ports 5458 and 5459 were not used.
- Scratch: logs in `logs/base`, `logs/final`, `logs/gates`; bundles in
  `bundles/base-*` and `bundles/head-*`; shots in `shots/base`,
  `shots/base2`, `shots/head`, `shots/head-check`, `shots/pseudo`; tools
  in `tools/` (among them `measure-rooms.mjs`, `measure-breath.mjs`,
  `shots-rooms.mjs`, `negative-walk.mjs`).
- The worktree is clean, on `feat/native-v1-i18n-sing-3` at 78a380b61. The
  other builder's worktree and ports were not touched.
