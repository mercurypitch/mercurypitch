# Phase 4a, part 5: the ear rooms (Home note, Leap, Harmony): hand-back

Branch `feat/native-v1-i18n-sing-5`, worktree `/home/user/wt/i18n-sing-5`,
rebased onto origin/main f1f7e70a5 (part 3, Long note and Echo, merged).
Head **70c2ef8d3**. Not pushed. `git log --format='%an|%cn' origin/main..HEAD`
shows aetheris007 on both sides of all nine commits. No trailers.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-5/`. `bundles/base-*`,
`shots/base` and `logs/base` are the first base (358ae9891); `base2` is
the new base (f1f7e70a5); `final2` is the head. `logs/final` and
`logs/gates` before this run were the pre-rebase tree's and are
superseded (`logs/gates` now holds this run).

## Commits, oldest first

| Commit | What |
| --- | --- |
| 4158c7953 | chore(i18n): Let the English diff pass a short phrase a line now holds whole. `scripts/i18n-english-diff.mjs` and its test, a commit of its own (shared file) |
| f14e7d429 | test(i18n): Pin the English Home note, Leap and Harmony build with values, before it moves. Three new pin files, nothing else |
| f56e47f85 | feat(i18n): Let a room's Merc lines pick their words by a field. `src/components/room-kit/field-lines.ts`, new kit file |
| 0685fc21a | feat(i18n): Move Harmony's English into messages |
| e01ad124f | feat(i18n): Move Leap's English into messages |
| 3b9287662 | feat(i18n): Move Home note's English into messages |
| ae7fd3535 | test(i18n): Walk Home note, Leap and Harmony in the pseudo-language |
| ff7dbf854 | feat(i18n): Give Home note's, Leap's and Harmony's tight slots character budgets |
| 70c2ef8d3 | docs(i18n): Note a run's rounds, a phrase in a sentence, a line picked by a field, and a value beside words |

The rebase conflicted only in the docs commit, as expected: CONVENTIONS
section 9 and MISTAKES keep part 3's notes first and this part's after;
INDEX.md was regenerated, not hand-merged (`gen-agent-index.mjs --check`
passes). `git range-diff` shows commits 1 to 8 unchanged by the rebase.

## What moved, file by file

Nine new messages modules, 162 keys and 207 English strings (a plural's
forms and a select's cases counted one by one):

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/features/harmony/harmony.messages.ts` (`HARMONY`) | 43 | 48 |
| `src/features/harmony/merc-lines.messages.ts` (`HARMONY_MERC`) | 23 | 27 |
| `src/features/harmony/demo/demo-cues.messages.ts` (`HARMONY_DEMO`) | 4 | 4 |
| `src/features/leap/leap.messages.ts` (`LEAP`) | 25 | 52 |
| `src/features/leap/merc-lines.messages.ts` (`LEAP_MERC`) | 20 | 24 |
| `src/features/leap/demo/demo-cues.messages.ts` (`LEAP_DEMO`) | 4 | 4 |
| `src/features/home-note/home-note.messages.ts` (`HOME_NOTE`) | 23 | 28 |
| `src/features/home-note/merc-lines.messages.ts` (`HOME_NOTE_MERC`) | 16 | 16 |
| `src/features/home-note/demo/demo-cues.messages.ts` (`HOME_NOTE_DEMO`) | 4 | 4 |

Of the part's 32 files, 28 changed; the four left are not copy
(`harmony/demo/demo-script.ts`, `leap/demo/demo-script.ts`,
`home-note/demo/demo-script.ts`, `home-note/harbour-layout.ts`, a media
query). Leap's song titles in `leap-rules.ts` stay as data.

**The shape the three rooms share** (settled once, used in all three):

- A run's round is a `plural` with `other` alone: `lineOf` "Line {index} of
  {n}", `leapOf`, `keyOf`, as the kit's `stopOf`.
- A phrase that stands alone and sits inside a sentence is two `select`s
  with the same cases: Harmony's `task` / `taskInLine` (above, below),
  Leap's `leap` / `leapInLine` (`up-a`, `up-an`, `down-a`, `down-an`, the
  article "an" for the octave alone). State keeps the case, not the words
  (`HarmonySide`; Leap's lamp keeps `kind` and `precise`), and the words
  are read where they are drawn.
- What the room's one live region says is whole messages joined by code
  with ". " in the order they are said, exactly as the fork joined them.
- A result row a screen reader hears is one message: Harmony's `rowSaid`,
  Leap's `rowSaid` and `rowSaidSong`, Home note's `keySaid` (a select,
  found and missed).
- A line of Merc's whose words turn on which way the note went is a
  `select` picked by the line's field as it is drawn, through the kit's
  new `createFieldLines`.

**Harmony**

- `merc-lines.ts`: its 23 lines (each with its id, so its English
  recording) read `HARMONY_MERC`; the four missed lines are a `select` by
  the side, "then {note} above it" / "below it", where the fork glued
  "above" or "below" into the line. Built on `createFieldLines`.
- `HarmonyRoom.tsx`: the mic's names (`startTurns`, `startTogether`,
  `listen`, `singTurn`, `singingTogether`, `nextLine`), the live region
  (`taskSaid`, `singSaid`, `togetherSaid`, `inHarmonyLine` with the result
  joined), the together tag and its name, "Hear Merc again".
- `HarmonyWays.tsx`: the ways sheet (`ways`, `waysKept`, `waysGroup`, each
  way's chip, name and line) and the pill's name `waysSaid`, a select by
  the way ("How to sing it: taking turns").
- `HarmonyResult.tsx`: the task under the chip and its name, the result's
  count (`inHarmonyOf`), the level note (`linesAt`), the card's heading and
  hint, a row's name and count and what it says. The level note and a
  row's count draw their values with `withSlots`, as their own text, as
  the fork did (see Screenshots).
- `HarmonyLevel.tsx`: the three level lines, as getters.
- `harmony-run.ts`: the notes line, one plural for "a third above" and one
  for "a third away"; a row's name.
- `useHarmonyController.ts`: the chip (`lineOf`, `inHarmony`, `itWas`, the
  kit's `yourTurn`); the task is kept as its side.
- `harmony-rules.ts`: `taskName` (English) became `taskSide` (a case).
- `harmony-controller-contract.ts`: `YOUR_TURN` gone (the kit's word); the
  task is typed `HarmonySide`.
- `demo/demo-cues.ts`: reads `HARMONY_DEMO`.

**Leap**

- `merc-lines.ts`: 20 lines read `LEAP_MERC`; the missed lines are a
  select by the way, "up to {note}" / "down to {note}". Built on
  `createFieldLines`.
- `leap-rules.ts`: a size's name is `size` (a select, the sixth "major
  sixth" where the level asks for the minor one), a leap's name `leap` and
  `leapInLine`. The songs stay as data.
- `LeapRoom.tsx`: the mic's names, the live region (`leapOf` joined,
  `singSaid` with the leap inside it, `landedLine` with the result),
  "Hear Merc again".
- `LeapResult.tsx`: the lamp's name read as it is drawn and what the lamp
  says (`lampSaid`, `lampState`), the result's count, the level note, the
  card's heading and hint, a row's count and what it says. The level note
  and a row's count draw their values with `withSlots`, as the fork did.
- `LeapLevel.tsx`: the level lines, as getters.
- `leap-run.ts`: `detail`, the seconds still written by `toFixed(1)`.
- `useLeapController.ts`: the chip (`leapOf`, `landedOn`, `itWas`, the
  kit's `yourTurn`); the lamp keeps the leap's kind.
- `leap-controller-contract.ts`: `YOUR_TURN` gone; the lamp's view is
  `{ kind, precise, state }`.
- `demo/demo-cues.ts`: reads `LEAP_DEMO`.

**Home note**

- `merc-lines.ts`: 16 lines read `HOME_NOTE_MERC`.
- `HomeNoteRoom.tsx`: the mic's names, the live region (`bandSaid`,
  `singSaid`, `foundLine` with the result), "Hear the band again", the
  result's count, the level note (`withSlots`, as the fork drew it).
- `home-note-lamps.ts`: the chords' lamps (`chordsSaid`, `chordLamp`, the
  chord and its state as selects), joined with ", " in code as before,
  which its translator note says, as the Storage screen's does; a sharp
  note said as `sharpNote` ("C sharp 4"); a key's lamp `keySaid`.
- `HomeNoteLamps.tsx`: the keys' list name.
- `HomeNoteLevel.tsx`: the level lines, as getters.
- `home-note-run.ts`: `detail`, the seconds still written by `toFixed(1)`.
- `useHomeNoteController.ts`: the chip (`keyOf`, `home`, `homeWas`, the
  kit's `yourTurn`).
- `home-note-controller-contract.ts`: `YOUR_TURN` gone.
- `demo/demo-cues.ts`: reads `HOME_NOTE_DEMO`.

**Kit and tools**

- `src/components/room-kit/field-lines.ts` (new): `createFieldLines`, a
  room's table of lines over the fields of the line being drawn; ids,
  picking and filling stay the kit's (`createRoomLines`).
- `scripts/i18n-english-diff.mjs` (shared, own commit, 40 lines added, 3
  removed, and 73 lines of test): a static phrase of a word or two (words
  of two letters or more) that a changed string on the other side holds
  whole, not beside a slot, passes and is listed with that string. Part 3
  did not need it, so it lands with this PR alone.

## The pin tests

Written at the fork, run green there, then committed alone (f14e7d429):
expected values are literal constants captured from the fork, no
snapshots. Each walks a room with fake timers, a frame queue and a
seeded `Math.random`.

- `src/features/harmony/harmony-english.test.tsx` (seed 7): Merc's lines
  above and below (`ABOVE_LINES`, `BELOW_LINES`); the result's notes line
  above and away; a run in turns (`TURNS_RUN`: the ways pill, every state
  and live-region line, the result, its rows and a row playing); a line
  sung together (`TOGETHER_LINE`); a run at Professional, above and below,
  missed to its result (`PROFESSIONAL_RUN`).
- `src/features/leap/leap-english.test.tsx` (seed 11; 26 at
  Professional): every leap and size name (`LEAP_NAMES`, `SIZE_NAMES`, the
  sixth "major" at Professional); Merc's lines up and down with songs
  (`UP_LINES`, `DOWN_LINES`); the time on average to a tenth, half-way
  values included (`DETAILS`: 0.35 says "0.3", 1.25 says "1.3"); a run at
  Learning with songs (`LEARNING_RUN`); a run at Professional
  (`PROFESSIONAL_RUN`).
- `src/features/home-note/home-note-english.test.tsx` (seed 5, Singer):
  Merc's lines (`LINES`); the chords' lamps at every level's length
  (`CHORDS`); note names, sharp or not, and a key's lamp found and missed
  (`NOTES`); the time on average (`DETAILS`); a run key by key (`RUN`).

Runs: at the pins commit on the new base (the base's code, the pins alone)
15 of 15 (`logs/pins-at-rebased-pins-commit.log`); at the head, unchanged
by any later commit, inside the rooms' run (82 files, 862 tests,
`logs/narrow-after-rebase.log`) and the gates below.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` (`logs/english-diff-rebased.txt`), exit 0:
"the static English held". 28 changed files at the fork, 38 at the head;
113 static strings the same on both sides. Every listed string with its pin:

| Listed | Pin |
| --- | --- |
| fork `{}, {}, {} of {} in harmony. {}` (HarmonyResult.tsx:74); head `Line {}, {}, {} of {} in harmony. {}` (`rowSaid`) | harmony `TURNS_RUN.sung`, `.playing`; `PROFESSIONAL_RUN.sung` |
| fork `Line {} of {}. {}. {}` (HarmonyRoom.tsx:306) | harmony `TURNS_RUN.seen`, `TOGETHER_LINE.seen`, `PROFESSIONAL_RUN.seen` (each call) |
| fork `{} of {} lines in harmony. {}. {}` (HarmonyRoom.tsx:314); head `{} of {} lines in harmony` | harmony `TURNS_RUN.seen`, `PROFESSIONAL_RUN.seen` (result) |
| fork `How to sing it: {}` (HarmonyWays.tsx:63); head `How to sing it: taking turns`, `How to sing it: singing together`; fork statics `taking turns`, `singing together` | harmony `TURNS_RUN.ways`, `TOGETHER_LINE.ways` |
| fork `{} of {} notes {}` (harmony-run.ts:54), static `a third away`; head `{} of {} notes a third above`, `{} of {} notes a third away` | harmony "says the result's notes in harmony, a third above, or away"; `TURNS_RUN.sung`, `PROFESSIONAL_RUN.sung` |
| fork Merc's four missed lines `... then {} {} it.` (merc-lines.ts:109 to 124); head eight, `above it` and `below it` | harmony `ABOVE_LINES`, `BELOW_LINES` |
| head static `a third below` (`taskInLine`, held whole in the fork's Professional level line) | harmony `PROFESSIONAL_RUN.seen` ("Sing a third below Merc's line") |
| fork `{} of {} found.{} {}` (HomeNoteRoom.tsx:196) | home-note `RUN` (result) |
| fork `Key {}, home {}, {}. Hear it again` (home-note-lamps.ts:67); head `... found. Hear it again`, `... missed. Hear it again`, `{} sharp {}` | home-note `NOTES`, `RUN` |
| fork `{}{}, {} of {} landed. Hear it again` (LeapResult.tsx:76); head `{}, {} of {} landed. ...`, `{}, {}, {} of {} landed. ...` | leap `LEARNING_RUN` (rows with songs), `PROFESSIONAL_RUN` (rows without) |
| fork `Leap {} of {}. {}. {}` (LeapRoom.tsx:215) | leap `LEARNING_RUN.seen`, `PROFESSIONAL_RUN.seen` |
| fork `{} of {} landed.{} {}` (LeapRoom.tsx:224); head `{} of {} landed` | leap `LEARNING_RUN`, `PROFESSIONAL_RUN` (result) |
| fork Merc's four missed lines `Listen: {}, {} to {}.` (merc-lines.ts:93 to 105); head eight, `up to` and `down to` | leap `UP_LINES`, `DOWN_LINES` |
| head `Up a {}`, `Up an {}`, `Down a {}`, `Down an {}`, and `up a {}` to `down an {}`; fork statics `Up`, `Down` (leap-rules.ts:128) | leap `LEAP_NAMES`; the inside forms in the runs' "then leap up a fifth" |

Strings written a different number of times: "A third above" 2 to 1,
"How to sing it" 2 to 1, "Line {} of {}" 2 to 1, "Leap {} of {}" 2 to 1
(one message read in two places); "Together" 2 to 3 (the tag, the way's
chip and the way's name are three messages, three slots).

Already pinned by existing tests too: `harmony-run.test.ts`,
`home-note-lamps.test.ts`, `leap-run.test.ts`, `leap-round.test.ts`.

## Budgets, and how they were measured

Each tight slot was measured at 390 by 844 in a store-contents native
build of the base (`tools/measure-ear.mjs`, adapted from part 3's
`measure-rooms.mjs`; results in `measure/budgets.json` and
`measure/budgets-2.json`): the slot's room in px over the wider of the
English and the Spanish pangram's average advance in the slot's font,
then each placeholder's written length given back over its longest drawn
value (`{level}` 12, `{note}` 3, `{index}` and counts 1 or 2, `{seconds}`
4), or given up where a value draws longer than its name. The notes over
each module's `BUDGETS` say the room, the font and the drawn length of
every slot. Part 3 did not change any slot these rooms draw (only a
comment in `room-lines.ts`), so the base measured is the base still.

| Module | Budgets |
| --- | --- |
| `HARMONY` | lineOf 39, inHarmony 31, itWas 34 (chip 224.5 px, Inter 600 14 px); task 31, togetherTag 31 (210.3 px); hearAgain 38 (292.3 px); turnsChip 12, togetherChip 12 (78.5 px at Professional, beside the level's pill); ways 33 (299.8 px); turnsName 38, togetherName 38; inHarmonyOf 21 (261.3 px of Inter 700 56 px, 9 drawn); notesAbove 35, notesAway 35 (260.4 px, 28 drawn); linesAt 31 (256.7 px, 36 drawn); byLine 10, tapForBoth 31 (one row of 294.9 px); lineName 29 (177.9 px, 23 drawn); rowCount 15 (6 drawn) |
| `LEAP` | leapOf 39, landedOn 34, itWas 34 (the chip); size 13, leap 14 (a row's name at Learning, 164.4 px beside three tries' marks and the count, 21 drawn); hearAgain 38; landedOf 18; detail 33; landedAt 31; byLeap 10, tapToHear 31; rowCount 15 |
| `HOME_NOTE` | keyOf 39, home 34, homeWas 34 (the chip); hearAgain 38; foundOf 17; detail 33; foundAt 31 |

English is held to the same budgets (`englishProblems` in
`src/lib/i18n/catalogs.test.ts` and `apps/mercurypitch/src/i18n-catalogs.test.ts`,
both in the gates). One budget is assumed, not measured: Home note's
`detail` takes the 260.4 px of the kit's result card line that Leap's
measured, the same component and font, because the measuring run's fake
microphone (A3) found no key at Singer, so Home note's line never drew.

## Gates, once on the final tree

`tools/gates-final.sh` after the rebase, head 70c2ef8d3 on origin/main
f1f7e70a5, exit codes in `logs/gates/exit-codes.txt`, a log per gate
beside it:

| Gate | Exit | What it ran |
| --- | ---: | --- |
| root `pnpm check` | 0 | typecheck, `eslint --fix`, `prettier --write`; 13 lint warnings, all in files on main this part does not touch |
| tree clean after it | 0 | nothing rewritten |
| `pnpm run metrics:check` | 0 | no regressions against the baseline |
| `pnpm run test:scripts` | 0 | 398 of 398, the English diff's new tests among them |
| `vitest related` on every changed file | 0 | 32 files, 479 tests |
| the 15 tests that read source as text | 0 | 289 tests (listed in `tools/gates-final.sh`) |
| `node scripts/gen-agent-index.mjs --check` | 0 | the index is current |
| `node scripts/i18n-english-diff.mjs origin/main HEAD` | 0 | the static English held |
| `vitest run src/lib/i18n` | 0 | 8 files, 139 tests: budgets, English held to them |
| app `pnpm check` | 0 | tsc, eslint, prettier |
| app `vitest run` | 0 | 312 files, 3,247 tests |
| app `i18n-catalogs.test.ts` | 0 | 4 tests |
| `pnpm pr:validate` | 0 | 48 changed files formatted, 44 linted, no whitespace errors |
| tree clean after the gates | 0 | |

Before them, on the rebased tree: the rooms' and the kit's tests, 82
files and 862 tests (`logs/narrow-after-rebase.log`), and the pins at the
pins commit, 15 of 15.

**Existing tests edited:** additions only. `HarmonyRoom.test.tsx` (+117),
`LeapRoom.test.tsx` (+102) and `HomeNoteRoom.test.tsx` (+87) each gain a
nested `describe('in the pseudo-language')` and its imports; no line of
them was changed or removed. `scripts/i18n-english-diff.test.mjs` (+73)
gains the new rule's cases, in the tool's own commit.

## Builds

All native builds the PR Gate runs, once each on the final tree
(`tools/build-final2.sh`, logs in `logs/final2/`, bundles in
`bundles/final2-*`), head 70c2ef8d3, tree clean before and after:

| Build | Exit codes |
| --- | --- |
| store contents | build 0, assert-bundle 0 |
| all contents | build 0, assert-bundle 0 |
| without Cloud (`MERCURYPITCH_OFF=KARAOKE_IMPORT`) | build 0, cap sync android 0, assert-bundle 0, assert-native-plugins 0 |
| Android store binary | build 0, cap sync android 0, assert-bundle 0, no-portable-console dist 0, android assets 0 |
| iOS store binary | build 0, assert-bundle 0, no-portable-console dist 0 |

The store build's assert output is line for line the base's
(`logs/base2/base2-store-assert.log`).

**Native chunks, store contents, base f1f7e70a5 to head**
(`logs/base2/base2-store-chunks.txt`, `logs/final2/final2-store-chunks.txt`):

| Chunk | Base | Head | Change |
| --- | ---: | ---: | ---: |
| main `index-*.js` | 4,557,581 | 4,557,581 | 0 (new hash: it names the renamed chunk) |
| `HarmonyScreen` | 51,488 | 54,715 | +3,227 |
| `LeapScreen` | 46,784 | 49,495 | +2,711 |
| `HomeNoteScreen` | 39,924 | 41,530 | +1,606 |
| shared `sung-window` becomes `field-lines` | 1,348 | 1,562 | +214 (its CSS, 359 bytes, same hash) |
| total (276 files both sides) | 15,733,892 | 15,741,650 | +7,758 |

No `format` chunk: an earlier try that wrote the seconds through
`formatNumber` and the chords through `formatList` put `format.ts` in a
chunk of its own (394 bytes) and 55 bytes on the main chunk; both are
gone with it (Decisions).

**Web** (`tools/web-build.sh`, base in `logs/base2/`, head in
`logs/final2/`): `build:e2e` exits 1 on both sides at the same step, the
Glassworks asset that is a Git LFS pointer in this container
(`glass3d/merc-v2-meshopt.glb`); its seven asserts then run one by one on
the bundle Vite wrote, all exit 0 on both sides (piano-night, drum-night,
first-paint budgets, no-portable-console, glassworks-listing --listed,
draft-lessons --shown, experimental-features --on). The first-paint report
exits 0.

First paint (`tools/first-paint-bytes.mjs bundles/base2-web bundles/final2-web`,
`logs/final2/first-paint-compare.txt`): every one of the 52 pages weighs
the same before and after, delta 0. **Drum Night 527,424 bytes of its
528,000 ceiling, 576 left, the same as the base**: 35 static chunks, 107
mapped sources on both sides. The `i18n` chunk is byte for byte the
base's (`i18n-B77Xagtx.js`, 2,103 bytes). Web lazy chunks: HarmonyRoom
+3,227, LeapRoom +2,711, HomeNoteRoom +1,601, the shared `merc-singer`
chunk becomes `field-lines` (2,035 to 2,249, +214, same CSS); total
+7,753 bytes over 719 files.

## Screenshots

`tools/shots-ear.mjs` drives each room at 390 by 844 from a served store
bundle (vite preview on 127.0.0.1, ports 5460 to 5462 only, every request
to another host refused: 37 to the dev API, none to production), with the
same seed, clock and fake microphone (A3) for every bundle: each demo's
first tooltip, the room at rest, the level sheet (and Harmony's ways
sheet and together at rest), the chip at the first call, and the result
of a run at Learning, Singer and Professional, 21 PNGs and a log of every
state the room showed on the way.

- Head (`shots/final2`) against the new base (`shots/base2`) and against
  the old base (`shots/base`), pixel for pixel (`tools/compare-shots.py`,
  `logs/compare-shots-base2-final2.txt`): **20 of 21 identical**,
  including the three results that a first pass had moved (see Decisions).
- The 21st, `home-note-demo-tip.png`, differs only above the tooltip's
  arrow (box 177,0 to 423,17 in device pixels), the glow of the band's
  lamps behind it; the tooltip's box and words are identical. The shot is
  taken 900 ms after the tooltip's words appear, polled every 200 ms, while
  the band plays, so it lands on one of two lamp states. Shot again twice
  on each bundle (`shots/{base2,final2}-tip-{a,b}`): both bundles give both
  pictures, and the head's first re-shot is the base's picture exactly
  (sha256 of pixels abecf7da6a779162 on base, base2 and final2-tip-a).
- The old and new base shots are identical to each other (21 of 21), so
  part 3's merge moved nothing in these rooms.
- The logged states read the same: sorted, the head's states are the
  base's but for one transient state sampled at one key and not another
  (the band's lamps all "to come", at the instant a key starts), which the
  two base runs also differ by (`logs/shots-log-diff-base2-final2.txt`).

**Pseudo-language** (`shots/final2-pseudo`, the all-contents bundle, the
pseudo-language picked on the Developer screen, the same flows): what the
pages still show in plain English, field by field
(`tools/pseudo-left2.py`, `logs/pseudo-left2-final2.txt`): the level's
name on the kit's pill and the level sheet's three options (Learning,
Singer, Professional: Settings' words), the chords' numerals on the band's
lamps (I, IV, V: notation), and Leap's song titles on its rows (names,
data). Nothing else. Note names pass as names. No step failed.

## Decisions

1. **Numbers and lists keep the formatting code gives them.** The seconds
   on the result are written by `toFixed(1)` and the message takes the
   string; the chords' lamps are joined with ", " in code, as the
   Storage screen's bar is, and the translator notes say so. A first
   pass wrote them through `formatNumber` and `formatList`: the pins
   caught 0.35 s turning from "0.3" into "0.4" (Intl rounds the shortest
   decimal, "0.35", up; `toFixed` rounds the stored double down), and it
   put `format.ts` into the web `i18n` chunk that Drum Night loads first,
   336 bytes of its 576 left. The phase 3 brief says numbers keep their
   formatting until phase 6, so the pass was taken back rather than the
   ceiling moved. The lesson is in MISTAKES for phase 6.
2. **A value the base drew beside its words stays text of its own.** The
   fork drew `Lines in harmony at {props.level}` as two text nodes and
   `{row.landed} of {row.notes.length}` as three. Reading each as one
   message drew one text node and moved a glyph by a subpixel step in
   three result shots (the level note in all three rooms, Harmony's
   counts). The level notes and the row counts now draw their values with
   `withSlots` (`src/lib/i18n/rich-text.ts`, already in the web `i18n`
   chunk, so no bytes move), and their walks read each line whole with
   `plainEnglishAcross`. The shots are identical again. In MISTAKES and
   CONVENTIONS.
3. **A line picked by a field: a kit helper.** Merc's missed lines in
   Harmony and Leap turn on which way the note went. `createFieldLines`
   (`src/components/room-kit/field-lines.ts`) builds the room's table over
   the fields of the line being drawn, and the kit keeps the ids, the
   picking and the filling. Part 3's Echo does the same in the room with
   `write(fields)`; its move onto the kit helper is part 3's follow-up, and
   Echo is left alone here, as the lead said.
4. **State keeps a case, never words.** Harmony's task is kept as its
   side, Leap's lamp as the leap's kind, each read in words where it is
   drawn. The chip's text is set as a string when its moment comes, as
   First note and Long note set theirs on main.
5. **One message for each slot**, even where the English is the same
   word: "Together" is the tag, the way's chip and the way's name, three
   slots with three budgets.
6. **The English diff's new rule** (4158c7953) lands with this PR alone.

## Notes for the next move

- Three phrases are written alike in more than one room and are
  candidates for the kit: "Listen to Merc. Tap to stop" (Harmony and Leap `listen`), "Hear
  Merc again" (Harmony and Leap `hearAgain`), and "It was {note}"
  (Harmony, Leap and First note `itWas`). Each is its own message now, so
  moving one to `ROOM_KIT` is a one-line switch per room.
- A test that walks a line drawn around values reads it with
  `plainEnglishAcross(root, selector)`; the rooms' walks name the level
  note and a row's count by test id and class.
- The pin tests for a room are cheap to write from a seeded walk: fake
  timers, a frame queue and `vi.spyOn(Math, 'random')`; capture at the
  fork into literal constants.

## Noticed and left alone

- In the pseudo-language at Professional, Harmony's top bar cuts the
  room's title to its first bracket: the ways chip and the level's pill
  take the bar first. The title is the screen titles' word, not this
  part's; in Spanish "Armonía" draws 9.6 px wider than "Harmony" and
  "Profesional" about 7 px narrower than "Professional".
- The import of `RoomShell`'s parts in `HomeNoteRoom.tsx` is on one line
  with a trailing comma on main; it was not touched.
- `docs/agent/INDEX.md` fails Prettier on main too; Prettier covers only
  `src` in the gates.

## What is left for the next part

- Nothing of these three rooms' English is left in code: their demo
  scripts and `harbour-layout.ts` hold no copy. The level names on the
  pill and sheet move with Settings.
- Echo onto `createFieldLines` (part 3's follow-up).
- The kit candidates above.
- Phase 6: the seconds through `formatNumber` (round with `toFixed`
  first, pin 0.35 and 1.25, measure Drum Night), and the chords' list
  through `formatList`.

## Findings for the Spanish glossary

Measured in each slot's own font at 390 px, against the room the budget
was drawn from:

1. **Harmony's notes line** (`notesAbove`, 28 drawn in 260.4 px): "18 de
   18 notas una tercera arriba" draws 33 characters, 281.8 px, over. "30
   de 30 notas a una tercera" (28, 249.1 px) fits. If "una tercera
   arriba" is the glossary's word for "a third above", this line needs a
   shorter form.
2. **Leap's row name at Learning** (`leap` 14 with `{size}`, 164.4 px
   beside three tries' marks): "Una cuarta justa arriba" (23 characters,
   165.1 px) and "Una tercera menor arriba" (24, 168 px) are over; the
   glossary's order "una quinta arriba" needs 17 written with `{size}`
   against 14. The verb form "Sube una cuarta justa" (21 drawn) fits, and
   the glossary already offers 4J and 5J for chips.
3. **Home note's level note** (`foundAt`, 256.7 px): "Tonalidades
   encontradas en Profesional" draws 38, 270.8 px, over; "Tonalidades
   halladas en Profesional" (242.3 px) fits.

Everything else measured fits: Harmony's task "Una tercera por encima"
(147.7 of 210.3 px), "Escuchar a Merc otra vez" (183 of 292.3 px), the
way's chip "Por turnos" (65.5 of 78.5 px), "Cómo cantarla", "Toca una
para oír las dos voces" (31, 196 px), "Frases en armonía en Profesional"
(224.3 px); the chips "Frase 6 de 6", "Tonalidad 6 de 6", "La nota casa
era C#4" (142.7 of 224.5 px); Leap's "Aterrizado en 0,6 s de media"
(248.8 of 260.4 px).
