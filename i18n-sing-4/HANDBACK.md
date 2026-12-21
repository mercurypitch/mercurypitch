# Hand-back: Part 4, the Warm-up path, Lip roll and Ng slides (the English move, phase 4a)

Branch `feat/native-v1-i18n-sing-4` in `/home/user/wt/i18n-sing-4`, rebased
onto origin/main b0c80a476 (part 5, Home note, Leap and Harmony) as asked.
Head: 84b48870e. Nothing pushed, no pull request.
`git log --format='%an|%cn' origin/main..HEAD` shows `aetheris007|aetheris007`
on every commit (seven), each with aetheris007's address on both sides. No
trailers. Of the 2,380 lines the branch adds, none has an em or en dash, an emoji,
a British spelling, "calm" or a name for Claude or a model
(`logs/branch-rebased.diff`, scanned by script).

## Commits, oldest first

| Commit | What |
| --- | --- |
| 82bc1efd3 | test(i18n): Pin the Warm-up, Lip roll and Ng slides English before it moves |
| d7faf4162 | feat(i18n): Move Lip roll's and Ng slides' English into messages |
| 3f2f06e4a | feat(i18n): Move the Warm-up path's English into messages |
| 660fa2d08 | test(i18n): Walk the Warm-up, Lip roll and Ng slides in the pseudo-language |
| 317d97b8b | feat(i18n): Budget the Warm-up's, Lip roll's and Ng slides' tight slots |
| ffc385136 | docs(agent): Note the Warm-up move's lessons in the conventions |
| 84b48870e | refactor(i18n): Join what the glide rooms' live region says in code, as sentences |

No commit touches `scripts/i18n-english-diff.mjs`, its test, `src/lib/i18n/*`
or `vite.config.ts`, so none needs a commit of its own. The Cloud padlock's
two lines in `apps/mercurypitch/scripts/assert-bundle.mjs` and
`bundle-languages.test.mjs` are in the Warm-up's move commit (3f2f06e4a),
with the file they file.

### The rebase

`git -c user.name=aetheris007 -c user.email=<aetheris007's address> rebase
origin/main`, and the same identity on `--continue`. The first five commits
applied cleanly: besides its own three rooms, part 5 added only
`src/components/room-kit/field-lines.ts` and changed the English diff's
script and test and three docs. The docs commit stopped on the three files
expected:

- `docs/agent/CONVENTIONS.md` section 9 and `docs/agent/MISTAKES.md`: both
  kept, part 5's notes first as main has them, this part's after (the
  paragraph "A name joined to a value, labels that grow from where they
  hang, and another surface's word in a placeholder"; the entry "Measure
  the box that must fit, not its text, and a centered line to the
  margins", before "Process").
- `docs/agent/INDEX.md`: not merged by hand; regenerated with `node
  scripts/gen-agent-index.mjs`, then `--check` exit 0.

**One commit after the rebase (84b48870e).** Main's CONVENTIONS now say
(part 5): "What a room's live region says is whole messages, each a
sentence, joined by code with ". " in the order they are said
(`HarmonyRoom.tsx`)." The glide rooms' region did the same work another
way: each piece ended its own sentence in its message (`chipSaid:
'{chip}.'` in the kit's module, `litSaid: '{pct}% of the waves lit.'`) and
the room joined them with a space. Rather than leave two rules, the commit
follows main's: `litSaid` is the sentence without its end, the chips are
read as the room draws them, and `GlideRoomScreen.tsx` joins the share,
each chip and Merc's line with ". ", as Harmony does; `chipSaid` is gone.
What a screen reader hears in English is the same, which the pins assert
unchanged; the walks' `heard` pattern now checks the ". " join. The
commit was built, shot and gated with the rest.

**`createFieldLines` is not used**: no line of Merc's in Lip roll or Ng
slides turns on a field. Their `merc-lines.messages.ts` import only
`defineCopy` (no `select`, no `plural`), and their fields, `{note}`,
`{top}` and `{pct}`, are only filled (`fillLine`), never picked.

## What moved, file by file

Eight new messages modules, 119 keys, 128 English strings (a plural's forms
and a select's cases counted one by one), and one budget added to the glide
rooms' shared module. Every string is identical to the English it
replaced; numbers keep the formatting the code gave them.

### The glide rooms' page (`src/components/room-kit/glide/`)

Lip roll and Ng slides are one room under two worlds, so their messages
were settled once, in the same shape, and used in both (the lead's note):
the same keys in each room's module (`start`, `chip`, `lit`, the counted
chips, `topsOf`, `litSaid`, the three level lines), each in the room's own
nouns (waves, slides, the bay, the bridge), and the kit's module for what
the two say alike.

- **`glide.messages.ts`** (`i18n:glide`, `GLIDE`): adds the budget
  `litLine: 18` (a stop's line on the Warm-up's path), with how it was
  measured over `BUDGETS`; its English is unchanged.
- **`GlideRoomScreen.tsx`**: `GlideScreenWords` gains `litSaid(pct)`, the
  room's own sentence for the share. What a screen reader hears at the
  result is `[words.litSaid(pct), ...words.chips(summary),
  room.line()].join('. ')`, and during a run `[chip,
  room.line()].join('. ').trim()`, whole sentences joined as main's rule
  says (above), where the fork glued `${lit} ${words.lit}.
  ${chips.join('. ')}. ${line}` in code: the share's number and its words
  are one message now. The same English.
- **`glide-run.ts`**: `countNear` (the count and an "s" glued to the room's
  noun) is removed, its last two readers moved to part 1's `countNearText`
  (the lead's note); its header says so.

### Lip roll (`src/features/lip-roll/`)

- **`lip-roll.messages.ts`** (`i18n:lip-roll`, `LIP_ROLL`, 13 keys, 17
  strings): the mic's name at rest (`start`); the run's chip (`chip`, a
  plural on the waves, `{index}` from 1); the label under the share
  (`lit`); the result's chips (`noBreaks`; `breaks`, `breaksNear`, `jumps`,
  `jumpsNear`, each a plural on `{n}`, the near forms with `{note}`;
  `topsOf`, a plural on the run's waves with `{tops}`); what a screen
  reader hears of the share (`litSaid`); and the three level lines. A
  translator note names a wave, the dots, the top, a break, a jump, a
  breath and the mic.
- **`merc-lines.messages.ts`** (`i18n:lip-roll-merc`, `LIP_ROLL_MERC`, 28
  keys): every line of Merc's, by moment, with a translator note (he speaks
  English only: where a line is said aloud, his recording plays while the
  bubble shows the translation, like a subtitle). `merc-lines.ts` keeps its
  table, ids and moments; each entry is `line(id, () => LIP_ROLL_MERC.key)`,
  a `MercLine` whose `text` is a getter, read in the app's language each
  time a line is picked (part 3's way). The `{note}`, `{top}` and `{pct}`
  lines are read with the field left as written, for the kit to fill as
  before (`fillLine`).
- **`demo/demo-cues.messages.ts`** (`i18n:lip-roll-demo`, `LIP_ROLL_DEMO`, 5
  keys): the five tooltips, with a note to keep each about as long as its
  English, as each stays up only a few seconds. `demoCueText(id)` reads
  them.
- **`LipRollRoom.tsx`**: `LIP_WORDS` is getters over `LIP_ROLL` (its
  `levels` too), plus `litSaid`.
- **`lip-run.ts`**: `breaksText` and `jumpsText` read `countNearText` with
  the room's own plurals (`BREAKS`, `JUMPS`, each a `CountNearWords`);
  `topsText` reads `LIP_ROLL.topsOf(waveCount, { tops })`.
- **`useLipController.ts`**: the chip is `LIP_ROLL.chip(waves, { index:
  wave + 1 })`.

### Ng slides (`src/features/ng-slides/`)

The same shape as Lip roll's: **`ng-slides.messages.ts`** (`i18n:ng-slides`,
`NG_SLIDES`, 11 keys, 13 strings: no breaks; `noJumps`, `jumps`,
`jumpsNear`, `topsOf` over slides), **`merc-lines.messages.ts`**
(`i18n:ng-slides-merc`, `NG_SLIDES_MERC`, 27 keys) and
**`demo/demo-cues.messages.ts`** (`i18n:ng-slides-demo`, `NG_SLIDES_DEMO`, 5
keys), read by `NgSlidesRoom.tsx`, `merc-lines.ts`, `ng-run.ts`,
`useNgController.ts` and `demo/demo-cues.ts` as Lip roll's are.

### The Warm-up path (`src/features/warm-up/`)

- **`warm-up.messages.ts`** (`i18n:warm-up`, `WARM_UP`, 28 keys, 31
  strings): the chip (`minutes`, a plural; `today`, a plural on the day's
  rooms with `{done}`; `warmedUpToday`); the list's name (`stops`); the
  song's stop (`song`); the line under a skipped stop (`skipped`); each stop
  as a screen reader hears it (`stopSaid`, a `select` on where it stands,
  `waiting`, `next`, `done` and `skipped`, `{name}` in every case;
  `stopSaidLine`, a sung stop with its result); the buttons (`start`,
  `next`, `skip`, `skipStop`, `stay`, `again`, `done`, `sing`,
  `warmUpAgain`); the countdown as heard (`countdown`, a plural on the
  seconds with `{name}` and `{stay}`); the card back from a stop (`card`,
  `cardSkipped`); the end (`warmedUp`, and `endSaid`, a plural: "Warmed up,
  4 of 4 today"); and the six level lines (with and without First note).
  A translator note says the rooms' names are their screens' titles,
  translated there, and the level lines name Echo as its title is written.
- **`warm-up.cloud.messages.ts`** (`i18n:warm-up-cloud`, `WARM_UP_CLOUD`, 2
  keys): the padlock, `premium` "Warm up with Premium" and `freeUsed`
  "You've used your free warm-up.", read only where `PREMIUM_GATE` is on
  (the lead's note), so a build without Cloud carries neither, in any
  language. Its translator note says Premium is the subscription's name as
  the store sells it.
- **`path-view.ts`**: `ROOM_NAMES` is gone; `stopName` reads
  `exerciseName(stop.id)`, the shell's title on the phone (the lead's note:
  never a second message for a room's name). `PATH_WORDS` is an object of
  getters over `WARM_UP` (the padlock's two over `WARM_UP_CLOUD`, folded
  away without the gate as before). `WARM_UP_LEVEL_LINES` and the lines
  without First note are getter objects (same identity, so
  `warmUpLevelLines` still returns them by reference). `nextLabel`,
  `todayLabel`, `minutesLabel` and `countdownSaid` read their messages;
  a stop's `said` is `stopSaid` or `stopSaidLine`; the card is
  `WARM_UP.card({ name, line })` or `cardSkipped({ name })`; `PathView`
  gains `endSaid`.
- **`PathActions.tsx`**: Skip's name is `WARM_UP.skipStop({ name })`.
- **`WarmUpPath.tsx`**: at the end, the live region says `view.endSaid`.

### Shared files

- `apps/mercurypitch/scripts/assert-bundle.mjs`: `i18n:warm-up-cloud` filed
  in `KARAOKE_STAGE_2` under `carriedWith('PREMIUM_EXERCISES',
  'KARAOKE_IMPORT')`, after the Ear rooms' tag; the `CLOUD_OFF_PIECES`
  marker 'Warm up with Premium' kept, its label now naming
  `warm-up.cloud.messages.ts`.
- `apps/mercurypitch/scripts/bundle-languages.test.mjs`: the sixth Cloud
  surface (see "Existing tests edited").
- `docs/agent/CONVENTIONS.md` section 9: the `countNear` bullet now says to
  remove the old export once its last room moves; a new paragraph after
  part 5's, "A name joined to a value, labels that grow from where they
  hang, and another surface's word in a placeholder".
  `docs/agent/MISTAKES.md`, after part 5's two entries and before
  "Process": "Measure the box that must fit, not its text, and a centered
  line to the margins". `docs/agent/INDEX.md` regenerated (`--check` 0).

### Left in English, on purpose

- Not copy: the rooms' names in thrown errors (`planGlideDemo('Lip roll',
  ...)` names the room in the demo planner's error, `useLipCapture.ts` in a
  `CaptureError`; Ng slides' the same). The English diff's "Lip roll" and
  "Ng slides", 2 at the fork and 1 at the head, are `ROOM_NAMES` gone and
  the demo planner's name left.
- Numbers, phase 6's: the result's share "88%" (`litText`, the kit's), and
  the `{pct}` Merc's lines are filled with, written `${litPct}%` in
  `lip-run.ts` and `ng-run.ts`; a stop's line as its room wrote it ("86%
  lit", "12.6 s").
- The levels' names ("Singer" on the pill, the sheet's three names):
  Settings' tier labels (`exerciseLevelName`), which move with Settings.
- The week's dots, named for a screen reader as "Warmed up this week:
  today" by `src/lib/warm-up-days.ts`, not this part's file.
- On the web, a stop's name: `exerciseName` falls back to the web's English
  names (`WEB_NAMES` in `src/stores/exercise-names.ts`), as the picker's
  cards do, until the web's pages move (that file's header says so).

## Pin tests (commit 82bc1efd3)

Written first and run on the base before the move: 10, 9 and 3 tests
passing on the first base (f1f7e70a5), and again at 82bc1efd3, the pins on
the new main before the move (22 tests in the 3 files passing, `logs/pins-on-new-main.log`). Never touched since (`git diff
82bc1efd3 HEAD` on the three files is empty):

- `src/features/lip-roll/lip-roll-english.test.tsx`, 10 tests: every Merc
  line by id with `{note}`, `{top}` and `{pct}` filled, and a sharp note
  as written; the chips in every form ("No breaks", "1 break near G3", "2
  breaks near C#4", "1 break", "3 breaks"; "1 jump near E4", "4 jumps near
  E4", "1 jump", "2 jumps", none; "Tops 2 of 3", "Tops 0 of 3", none) and
  their order; the mic's name and the level sheet; what a screen reader
  hears during a run ("Wave 1 of 3.", "Wave 2 of 3. Breathe. The next wave
  starts on D3.") and at the result ("41% of the waves lit. 2 breaks near
  G3. 1 jump near E4. Tops 2 of 3. On the wave 88% of the time.", with no
  line "88% of the waves lit. No breaks. "); the result's label and chips.
- `src/features/ng-slides/ng-slides-english.test.tsx`, 9 tests: the same
  for Ng slides (no breaks; "No jumps", the jumps' forms, "Tops 3 of 5",
  "of the bridge lit").
- `src/features/warm-up/warm-up-english.test.tsx`, 3 tests: what a screen
  reader hears at the end ("Warmed up, 5 of 5 today", "Warmed up, 1 of 5
  today", the web's "Warmed up, 3 of 4 today") and each stop as heard once
  the run has ended ("Lip roll, done, 86% lit", "Ng slides, skipped",
  "Your song, done"). `path-view.test.ts` and `WarmUpPath.test.tsx`
  already held the chip, the cards, Next, Skip's name and the countdown,
  word for word, and pass unchanged.

The demos' tooltips and the chip during a run were already pinned by
`demo/demo-script.test.ts` and `LipRollRoom.test.tsx` (and Ng slides'),
unchanged.

## Existing tests edited

- `src/components/room-kit/glide/glide-run.test.ts` (commit d7faf4162): the
  test "says what countNear says of the room's noun, in English" compared
  `countNearText` with `countNear`, which the lead's note retires once both
  rooms read `countNearText`; with `countNear` gone, the test and its
  import went, and the header now points to the rooms' pins. The English
  it compared ("1 break", "2 breaks", "1 break near E3", "3 breaks near
  G3") is held by the rooms' pins above and by the test beside it, which
  is unchanged.
- `apps/mercurypitch/scripts/bundle-languages.test.mjs` (commit 3f2f06e4a):
  the Cloud surfaces' list gains `warm-up.cloud.messages.ts`, sorted by
  root as `cloudSurfaces` sorts them, and the label reads "6 surfaces in
  *.cloud.messages.ts" for 5, as the lead expected. It runs under the
  app's vitest (it imports `@/lib`), not `node --test`.

No other existing test changed: `git diff --name-only origin/main...HEAD
-- '*.test.*'` (from the fork, b0c80a476) lists these two, the three pins
and the three walks. The seventh commit changed only the walks' `heard`
pattern and two comments in each, in this part's own new files.

## English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD`, after the rebase,
with part 5's rule on phrases (the gates' run, `logs/gates/english-diff.log`):
exit 0, "the static English held". Static English: the same on both sides,
79 strings.

**Part 5's rule lists no phrase here.** A static phrase of a word or two
held whole by a string on the other side would be listed under "Static
strings the other side builds with values", with that string; the report
has no such section for this branch, so there is no phrase to name a pin
for. Every string the move joined or took apart is a built string, below.

**Strings built with values that differ, each with its pin:**

| String | Where | Pin |
| --- | --- | --- |
| "{} in {} seconds. Choose {} to wait." (only at the fork) | `path-view.ts:157`, the countdown after `nextLabel` | as the next row: the head's whole sentence |
| "Next: {} in {} seconds. Choose {} to wait." | `warm-up.messages.ts:69` | `path-view.test.ts`, "names the stop, the seconds and the way to wait"; `WarmUpPath.test.tsx`, "shows Again, Skip and Next at 2.5 s, then opens Ng slides after five seconds" ("Next: Ng slides in 5 seconds. Choose Stay here to wait.") |
| "{} break", "{} breaks", "{} break near {}", "{} breaks near {}" | `lip-roll.messages.ts:41` to `44` | `lip-roll-english.test.tsx`, "count the breaks in each form, near the note they happened near most" ("1 break", "3 breaks", "1 break near G3", "2 breaks near C#4") |
| "{} jump", "{} jumps", "{} jump near {}", "{} jumps near {}" | `lip-roll.messages.ts:47` to `50`; Ng slides' are the same strings | `lip-roll-english.test.tsx`, "count the jumps in each form, and none for a run without them"; `ng-slides-english.test.tsx`, "count the jumps in each form, near the note the voice jumped at" |
| "{}% of the waves lit" | `lip-roll.messages.ts:58` | `lip-roll-english.test.tsx`, "is heard at the result as the share, each chip, then Merc" |
| "{}% of the bridge lit" | `ng-slides.messages.ts:51` | `ng-slides-english.test.tsx`, "is heard at the result as the share, each chip, then Merc" |
| "{}, waiting", "{}, next" | `warm-up.messages.ts:47`, `48` | `path-view.test.ts`, "names the five rooms and the song, bottom up, with their glyphs"; `WarmUpPath.test.tsx`, "reads the path as an ordered list, bottom stop first" |
| "{}, done", "{}, skipped", "{}, done, {}" | `warm-up.messages.ts:49`, `50`, `53` | `warm-up-english.test.tsx`, 'is heard as "Warmed up" and the rooms done today' and "counts only the rooms sung, and says each skipped one"; `path-view.test.ts`, "shows the stop's card with Again, the next stop lit, Merc beside it" and 'a skipped stop: its card has no Again, and "Skipped" sits under it' |
| "Skip {}" | `warm-up.messages.ts:63` | `WarmUpPath.test.tsx`, "shows Again, Skip and Next at 2.5 s, then opens Ng slides after five seconds" ("Skip Ng slides") |
| "Warmed up, {} of {} today" | `warm-up.messages.ts:81` | `warm-up-english.test.tsx`, all three tests ("5 of 5", "1 of 5", the web's "3 of 4") |

**Strings written a different number of times**: "Lip roll" and "Ng
slides", 2 at the fork and 1 at the head: `ROOM_NAMES` is gone (the path
reads `exerciseName(id)`, the shell's titles), and the demo planner's name
in its error is left (not copy). The names as the path shows them:
`path-view.test.ts`, "names the five rooms and the song, bottom up, with
their glyphs".

## Pseudo-language walks (commit 660fa2d08, their `heard` pattern in 84b48870e)

Each walk sets `en-XA`, renders the screen, asserts each word bracketed
(nested messages double-bracketed), and sweeps the page with
`plainEnglish` for anything still in plain English, naming what is left
where it is asserted. 22 tests, all passing.

- `src/features/lip-roll/lip-roll-pseudo.test.tsx`, 7 tests: the room at
  rest (the mic's name, Merc's bubble, the live region; nothing in plain
  English but the level pill's "Singer"); a run (the chip, and what is
  heard: `⟦…2…3…⟧. ⟦…D3.…⟧`, the chip, then Merc, joined with ". ";
  nothing in plain English); the result (the label, three chips, the best,
  and what is heard in order, joined with ". ": the share, each chip,
  Merc); every form of the breaks, the jumps and the tops; every Merc line
  of every moment, its fields filled, no `{…}` left; the level sheet but
  the levels' names; the five tooltips.
- `src/features/ng-slides/ng-slides-pseudo.test.tsx`, 7 tests: the same for
  Ng slides (its jumps near E3, tops 3 of 5).
- `src/features/warm-up/warm-up-pseudo.test.tsx`, 8 tests, with a shell
  registered whose titles are a copy object, as the app's are
  (`screen-titles.messages.ts`), and stop lines written by `GLIDE.litLine`
  in the language in use: the start (the chip, Start, the list's name, each
  stop heard as `⟦⟦name⟧, …⟧`); the card back from a stop (`⟦⟦name⟧: ⟦86%
  …⟧…⟧`, the name and the line each a message inside `card`), Again, Skip
  and its name, Next, and the stop heard with its line; the countdown (fake
  timers: heard once, bracketed, naming the next room by its title and
  the pause as its button says it); a skipped stop and the rooms so far
  (`⟦1 … 5…⟧`); the end (the title, what is heard, `⟦… 2 … 5…⟧`, the song's
  stop: nothing in plain English); the day warmed up (only the week's dots
  and the pill); the padlock (both words bracketed, nothing in plain
  English); the level sheets on the owner's and the web's routines, but the
  levels' names.
- Left in plain English, each named where it is asserted: "Singer" on the
  level pill and the levels' names on the sheets (`LEVEL_PILL`,
  `LEVEL_NAMES`, Settings' words), and "Warmed up this week: today"
  (`WEEK_SAID`, the week's dots, `src/lib/warm-up-days.ts`).
- **Run in English, every sweep finds English**, so none is vacuous
  (`tools/negative-walk-p4.mjs`: a copy of each walk with `setAppLocale('en')`,
  each sweep logged instead of asserted and every other expectation made
  soft; the copies were deleted by literal path, the tree clean after). 99
  sweeps, 0 empty (`logs/negative-lip-roll.jsonl`,
  `logs/negative-ng-slides.jsonl`, `logs/negative-warm-up.jsonl`): Lip
  roll's 47 (the rest: "Start: buzz your lips over the waves", Merc's
  opening line; the run: "Wave 2 of 3. Breathe. The next wave starts on
  D3."; the result: "of the waves lit", "2 breaks near G3", "1 jump near
  E4", "Tops 2 of 3"; the ten chip forms; the 28 lines; the level sheet;
  the five tooltips), Ng slides' 43 (the same, with its 27 lines and 7
  chip forms), and the Warm-up's 9 ("4 min", "Start warm-up", "Lip roll,
  next"; "Lip roll, done, 86% lit", "Again", "Skip Ng slides", "Next: Ng
  slides"; "Next: Ng slides in 5 seconds. Choose Stay here to wait.";
  "Skipped", "1 of 5 today"; "Warmed up", "Warmed up, 2 of 5 today",
  "Done", "Sing a song"; "Warmed up today", "Warm up again"; "You've used
  your free warm-up.", "Warm up with Premium"; both routines' level
  lines).

## Budgets, and how they were measured (commit 317d97b8b)

Each budget is the room a slot gives its words at 390 x 844 in a
store-contents build (the first base's, f1f7e70a5, served on
127.0.0.1:5455, every other host refused, before the rebase; part 5
changed no file these screens draw, and main and the branch draw them the
same to the pixel after it), over the wider of the
English and the Spanish pangrams' average advance in the slot's own font
(the English is always the wider). `tools/measure-p4.mjs` walks each
slot's box and its ancestors and reads each slot at its tightest place
(`logs/measure-p4.json`); drawn widths of single strings by
`tools/widths-p4.mjs`; the padlock's line against the top stop by
`tools/locked-gap-p4.mjs`. `catalogs.test.ts` holds every budget to its
English (checked by lowering `skip` to 3: it failed, "i18n:warm-up skip: 4
characters, over its budget of 3", and was put back).

| Key(s) | Slot | Font (advance) | Room | Budget |
| --- | --- | --- | --- | --- |
| Lip roll's and Ng slides' `chip` | the chip under the bar during a run (the kit's `stopOf`) | Inter 600 14 px (7.03) | 224.5 px | 31 drawn, 39 |
| `lit` (both rooms) | the label under the share | Inter 600 18 px (9.04) | 260.4 px | 28 |
| the result's chips: `noBreaks`, `breaks`, `breaksNear`, `jumps`, `jumpsNear`, `topsOf` (Ng slides: `noJumps`, `jumps`, `jumpsNear`, `topsOf`) | one pill to a row at most | Inter 600 14 px (7.03) | 240 px | 34 drawn; 34, 35, 38, 35, 38, 41 |
| glide `litLine` | a glide room's line under its name on the Warm-up's path | Inter 400 13 px (6.42) | 104.8 px (Ng slides' stop; Lip roll's 105.5) | 16 drawn, 18 |
| `minutes`, `today`, `warmedUpToday` | the chip under the path's bar | Inter 600 14 px (7.03) | 328 px | 46 drawn; 47, 46, 46 |
| `today` | also the end's line under its title | Inter 500 18 px (8.97) | 358 px | 39 drawn, 46 |
| `warmedUp` | the end's title | Inter 700 30 px (15.19) | 358 px | 23 |
| `song` | the top stop's name | Inter 500 18 px (8.97) | 104.8 px | 11 |
| `skipped` | the line under a skipped stop's name | Inter 400 13 px (6.42) | 101.8 px | 15 |
| `start` | alone under the path | Inter 600 17 px (8.54) | 321.3 px | 37 |
| `skip` | beside Next and the countdown's 52 px pause | Inter 600 17 px (8.54) | 88.8 px | 10 |
| `next` | beside Skip and the pause | Inter 600 17 px (8.54) | 157.9 px | 18 drawn, 14 |
| `again` | at the card's right end | Inter 600 16 px (8.04) | 139.3 px | 17 |
| `done`, `sing`, `warmUpAgain` | two buttons sharing a row | Inter 600 17 px (8.54) | 137.1 px each | 16 |
| Cloud `premium` | alone under the path, after its 18 px padlock and an 8 px gap | Inter 600 17 px (8.54) | 293.2 px | 34 |
| Cloud `freeUsed` | under the chip, one line | Inter 400 15 px (7.41) | 350.1 px | 47 |

How the less plain ones were reached:

- **Measure the box, not its text** (MISTAKES, new entry). The script
  first read 256.7 px for a result pill in a head 262 px wide, and 356.5
  px for the path's chip: it checked the text against each ancestor's inner
  box, and a pill's 10 px padding and 1 px border lie outside its text, so
  the pill stood past the head while its text fitted. The pills get the
  head less 22 px (240 px). The path's top zone spans the whole screen
  with no padding, so the chip, centered on it, is held to the screen's 16
  px margins: 358 px less its 14 px padding and 1 px border a side, 328 px.
- **A stop's labels** never wrap and grow away from their stop, on the side
  `path-layout.ts` gives each index (alternating from the bottom). Measured
  from the label's edge to the 16 px margin at every index: 105.5 (0,
  right), 104.8 (1, left), 101.8 (2, right), 110.3 (3, left), 105.5 (4,
  right), 104.8 (5, left). Lip roll and Ng slides are stops 0 and 1 on both
  routines (`warm-up-plan.ts`), so `litLine` takes Ng slides' 104.8;
  `skipped` can be under any room stop, so it takes the narrowest, Long
  note's 101.8; the song is the top stop, 104.8 on the owner's routine and
  105.5 on the web's.
- **Rows shared by two buttons** (part 2's rule): each slot gets the row
  less the other's widest English. As the countdown runs, Skip, Next and
  the 52 px pause share 358 px with 10 px gaps; beside "Next: Long note"
  (130.2 px, the widest English Next draws) Skip has 88.8 px, and beside
  Skip Next has 157.9 px. The end's Done and Sing a song, and the day's
  Warm up again and Sing a song, split their row evenly: 137.1 px each.
- **Again** sits at the card's right end, beside the card's line, which
  wraps: 139.3 px before "Lip roll: 88% lit" beside it wraps.
- **The padlock's line** stays on one line: a second would reach the top
  stop's orb, whose rim starts 14.7 px under the first line's bottom
  (`tools/locked-gap-p4.mjs`: the line's bottom at 124.3 px with one line
  and 144.5 px with two, the ring's top at 139).
- **Placeholders** (part 2's rule, said over each `BUDGETS`): a day has at
  most five rooms, so `{done}` and `{n}` draw one digit and the minutes two;
  a Lip roll run has three waves and an Ng slides run five slides, so the
  chip's and `topsOf`'s `{index}`, `{tops}` and `{n}` draw one digit; a
  count of breaks or jumps two at most; `{note}` three ("C#4"); `{pct}`
  three ("100"). `{name}` in `next` is a room's title, counted at "First
  note" (10), the longest English Next shows: 18 drawn is 14 as written. A
  longer title is cut with "…" (`.buttonText` has `text-overflow:
  ellipsis`).
- **No budget**: what only a screen reader hears; Merc's lines (his bubble
  wraps); the level lines and the card's line (they wrap in their boxes);
  the demos' tooltips (they wrap at the demo kit's cap: the English score
  tooltip already takes two lines, `shots/final2/lip-tip-5.png`).

## Builds

Run once after the rebase: every native build the PR Gate runs, on the new
main (b0c80a476, detached in the worktree: `logs/base2`, `bundles/base2-*`)
and on the branch (84b48870e: `logs/final2`, `bundles/final2-*`), by
`tools/rebased-builds.sh` through `tools/build-all.sh`, one after another,
each asserted before the next overwrote `dist`; the tree was clean before
and after each (0 changed):

| Build | Main: build, assert | Branch: build, assert | Also |
| --- | --- | --- | --- |
| Store contents | 0, 0 | 0, 0 | 84 checks "ok" on both, "every check passed" |
| All contents | 0, 0 | 0, 0 | 85 "ok" on both |
| Without Cloud (`MERCURYPITCH_OFF=KARAOKE_IMPORT`), synced to Android | 0, 0 | 0, 0 | cap sync 0, native plugins 0; 167 "ok" on both |
| Android store binary (production target), synced | 0, 0 | 0, 0 | cap sync 0, 167 "ok"; no portable console in `dist` or the Android assets: 0, 0 |
| iOS store binary (production target) | 0, 0 | 0, 0 | 84 "ok"; no portable console in `dist`: 0 |
| Store contents again, for the screenshots | 0, 0 | 0, 0 | 84 "ok" on both |

The production target only names the binary's server; nothing was called.
The asserts' Cloud lines on the branch: "Cloud's messages are filed under
KARAOKE_IMPORT in KARAOKE_STAGE_2 (6 surfaces in *.cloud.messages.ts)" (5
on main); the store build carries the stage's Warm-up pieces with Cloud, 3
where main has 2 (`i18n:warm-up-cloud`); the build without Cloud "says
none of Cloud's words" on `dist` and in the Android assets, and carries
none of the stage's pieces, so the marker 'Warm up with Premium' holds.

**Chunk lists before and after** (`logs/base2/base2-*-chunks.txt`,
`logs/final2/final2-*-chunks.txt`, compared by `tools/compare-chunks.py`
in `logs/final2/compare-chunks-*.txt`; the main chunk's literals by
`tools/literals-diff.mjs` in `logs/final2/literals-store.txt`):

- **The native main chunk (`index.js`) is 4,557,581 bytes on main and
  4,557,507 on the branch** in the store build (-74), and 73 or 74 bytes
  smaller in every other build (all contents 4,564,317 to 4,564,243;
  without Cloud 4,488,027 to 4,487,954; Android 4,541,637 to 4,541,564;
  iOS 4,539,041 to 4,538,968). Its literals change in two places only: the
  build's commit (b0c80a476 to 84b48870e, the same length) and one chunk
  name gone from its preload lists ("assets/exercise-level.js"). No word
  moved into it.
- **One chunk fewer in every build** (276 to 275, 280 to 279, 272 to 271,
  249 to 248, 249 to 248): the Warm-up now reads room names from
  `exercise-names.ts`, so Rollup merged the small shared chunk
  `exercise-level.js` into `exercise-names.js` (+241 bytes, the level
  module's code, nothing new), and the chunks that named both now name
  one (-37 bytes each: Echo, First note, Harmony, Home note, Leap, Long
  note, `ear-entry`, `sing-entry`; -42 for `premium-exercises.module` and
  `room-lines`).
- **The part's own chunks, all lazy**, the same in every build:
  `WarmUpScreen.js` +1,445 bytes (35,774 to 37,219; +1,323 without Cloud,
  where the padlock's module is folded away), `lip-run.js` +1,004 (Lip
  roll's room messages, shared by the room and the Warm-up), `ng-run.js`
  +814, `LipRollScreen.js` +498 (Merc's lines and the tooltips, the same
  strings under ids), `NgSlidesScreen.js` +482, `useGlideRoom.js` -10 and
  `glide-run.js` -14 (`countNear` out, and the live region's join). In
  all, +3,723 bytes in the store build (+3,729 all contents, +3,602
  without Cloud, +3,724 Android and iOS): the modules' ids, keys and
  budgets, and the countdown, the said lines and the end written as whole
  sentences.

**The web** (`pnpm run build:e2e` in the worktree, then its seven asserts
one by one on the bundle Vite wrote, as its Glassworks staging step needs
Git LFS assets this container does not have: "Glassworks source asset is a
Git LFS pointer: glass3d/merc-v2-meshopt.glb", on main and the branch
alike):

| Assert | Main | Branch |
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
  `logs/final2/first-paint-bytes.txt`): every one of the 52 pages is the
  same on main and the branch, to the byte. Index (and ear-lab, jam,
  jam-rooms, pitch-training, studio-night) 4,597,092 bytes of its
  5,529,600 budget.
- **Drum Night: 527,424 bytes on main and on the branch** (35 static
  chunks), under its 528,000 ceiling with the 576 bytes still left. Piano
  Night 307,686 on both (29 static chunks).
- **Web chunks** (`logs/final2/compare-chunks-web.txt`): 719 files on both,
  7 changed, all lazy: `WarmUpPath.js` +1,447, `lip-run.js` +1,029,
  `ng-run.js` +839, `LipRollRoom.js` +540, `NgSlidesRoom.js` +524,
  `useGlideRoom.js` -10, `glide-run.js` -14; +4,355 bytes in all.

## Screenshots

`tools/shots-p4.mjs`, 390 x 844 at scale 2 in Chromium, every request to a
host other than 127.0.0.1 aborted and every WebSocket refused (only
`api-dev.mercurypitch.com` was asked for, 21 times a run, and refused), the
clock fixed at 18 December 2026, a fake microphone singing A3. It walks
each glide room at rest, its level sheet, a run (the chip at each wave or
slide, Merc's lines between arches, what is heard), its result (the share,
the chips, the best, Merc's line) and its demo (each tooltip as it comes,
the end card); then the Warm-up's path in each state: start (its chip and
level sheet), back from Lip roll sung in the path (the card, the countdown
as heard, Skip and Next), a skipped stop's card, resume, end, done, and
locked. Moving things (a chip, a line, a tooltip) are shot alone, clipped
to their box. Normalized: canvases hidden, and the share and the best
written as fixed numbers on screen, so a run of main and one of the branch
compare their words' pixels. Each shot's text, every element's name and
the live regions are written beside it, and what each screen reader heard
in `log.txt`.

Run once after the rebase (`tools/shots-rebased.sh`). **The new main
against the branch**: `bundles/base2-store2` on 5455 and
`bundles/final2-store2` on 5456; `shots/newmain`, `shots/final2`,
`shots/newmain-vs-final2.txt`. The script first started its three servers
at once, and the one on 5455 failed in the app's Vite config
(`syncNativeAssets` found a file gone while another server copied the
native assets), so that first run of main reached nothing (`shots/main2`,
set aside); main's server was started again alone and shot into
`shots/newmain`.

- **53 shots, 48 pixel-identical.** The five that differ are the demo
  tooltips that differed before the rebase, caught as they come in
  (`lip-tip-1` 2,724 pixels, `lip-tip-2` 168, `lip-tip-3` 2,251,
  `lip-tip-4` 2,746, `ng-tip-4` 381). Before the rebase, two runs of the
  same base build differed in the same five shots, while the steady
  tooltips (`lip-tip-5`, `ng-tip-1` to `-3` and `-5`) and both end cards
  were identical in every run, as they are here.
- **The words: 51 of the 53 text files identical, and what each screen
  reader heard identical but for numbers a run measures.** The share lit,
  which the shots draw normalized but the live region says as measured:
  Lip roll 17% on main and 18% on the branch, Ng slides 20% and 21% (in
  `lip-result.txt` and `ng-result.txt`: the best, the room's row in the
  Sing list and the live region); and the fifth sample of Ng slides' mic
  name during the run, "Listening. Tap to stop" on main and "Wait for your
  turn. Tap to stop" on the branch. A second run of the branch's glide
  rooms (`shots/final2b`, `ONLY=lip,ng`: 27 shots, every one
  pixel-identical to both runs) heard Lip roll at 18% and Ng slides at 20%,
  and "Listening" at the fifth slide: the same build measures either, so
  these are the fake microphone's timing, not words. The sentences around
  the numbers are the same, and the pins hold their words.
- Among the identical shots: the path's card "Lip roll: 88% lit" and Again
  (`warm-card-line`), Next and Skip as the countdown runs
  (`warm-between-row`), the skipped card, the chip in every state, the end,
  the padlock (`warm-locked`), the result's chips and best in both rooms,
  and each chip during a run.

**Pseudo-language** (`bundles/final2-all` on 5457, the Developer screen's
"Language preview" set to the pseudo-language; `shots/pseudo2`, 53 shots):
every word of Lip roll, Ng slides and the Warm-up's path is bracketed,
the rooms' names on the path included (the shell's titles). What each
screen reader heard, by `tools/pseudo-left.py` (`logs/pseudo2-left.txt`):
nothing in plain English in any of its 82 lines. Plain English still on
those screens (`logs/pseudo2-left-shots.txt`): "Skip to main content" (the
shell), "Show the portable console" (the dev console's handle), the level
names "Learning", "Singer", "Professional" (Settings'), note names, and
"Warmed up this week: today" (`warm-up-days.ts`), which the Sing screen's
Warm-up row reads too.

## Gates, on the final tree

Run once, on the rebased tree (84b48870e on origin/main b0c80a476), by
`tools/gates.sh`, each gate's log in `logs/gates/` and its exit code in
`logs/gates/exit-codes.txt`:

| Gate | Exit | What it said |
| --- | --- | --- |
| `pnpm check` (root: typecheck, `lint:fix`, `fmt:write`) | 0 | 0 errors; ESLint's 13 warnings, all in files this part does not touch (below) |
| The tree after `pnpm check` | 0 | clean: nothing to fix or format |
| `pnpm run metrics:check` | 0 | "No regressions against docs/agent/code-metrics.baseline.json." |
| `pnpm run test:scripts` | 0 | 398 tests, 398 pass |
| `npx vitest related --run` on the files the branch adds or changes | 0 | 39 files, 463 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 | "docs/agent/INDEX.md is up to date." |
| `node scripts/i18n-english-diff.mjs origin/main HEAD` | 0 | the static English held (above) |
| `npx vitest run src/lib/i18n` (the catalogs and their budgets) | 0 | 8 files, 139 tests |
| `pnpm check` in `apps/mercurypitch` | 0 | `tsc`, ESLint and Prettier's check |
| `npx vitest run` in `apps/mercurypitch` (all) | 0 | 312 files, 3,247 tests |
| `npx vitest run src/i18n-catalogs.test.ts` in `apps/mercurypitch` | 0 | 4 tests |
| The tests that read source as text, by name: `room-surface`, `dark-stage`, `exercise-level`, `web-rooms-fold`, `premium-exercises-copy`, `ExerciseRow`, `entry-fold`, `premium-rooms-screen-fit`, `warmup-participation` | 0 | 9 files, 95 tests |
| The app's: `src/premium-images-build.test.ts` and `scripts/bundle-languages.test.mjs` | 0 | 2 files, 34 tests |
| `pnpm pr:validate` | 0 | formatting of 35 changed files, lint of 31, no whitespace errors |
| The tree after the gates | 0 | clean |
| Every native build and its asserts, the web's seven asserts (Builds, above) | 0 | on main and the branch alike |
| The web's `build:e2e` | 1 | the Glassworks staging step's Git LFS asset, on main too |

Before the gates, on the seventh commit: `tsc` 0, ESLint on the glide kit
and both rooms 0, Prettier's check on the changed files 0, and `vitest
run` on `src/features/lip-roll`, `src/features/ng-slides`,
`src/features/warm-up`, `src/components/room-kit` and `src/lib/i18n`: 95
files, 1,063 tests, all passing.

**Main moved after the gates.** A fetch once they ended found two fixes
merged since b0c80a476: 569ca4af6 ("Fingerprint songs separated in Karaoke
Night so they can be sent and backed up") and fcb8af9f6 ("Give sheets a
solid background and lay faders flat on TV browsers"). Neither touches a
file of this part's; both add an entry to `docs/agent/MISTAKES.md`, in
other sections, and neither changes `docs/agent/INDEX.md`. `git merge-tree
--write-tree origin/main feat/native-v1-i18n-sing-4` merges them without a
conflict (`logs/merge-tree-fcb8af9f6.txt`). The branch was not rebased a
second time, as the heavy gates were to run once; say if you want it.

## Glossary findings

Checked against the budgets where the glossary has the word, with samples
drawn in each slot's font on the first base's preview, before the rebase
(`logs/widths-p4.txt` for
the path's buttons, `logs/samples-es-glide.txt` for the glide rooms; the
glossary read is `logs/glossary-es.md`). None is fixed here, and no
Spanish is written into the repository.

1. **"Next" does not fit beside Skip as the countdown runs.** The
   glossary's row is "Next; Back: `Siguiente`; `Atrás`". As the countdown
   runs, Next has 157.9 px beside Skip and the pause (`next`, 14 as
   written, 18 drawn with the room's title counted at 10). "Siguiente:
   Sirenas ng" is 173.8 px, "Siguiente: Trino labial" 177.1 px, "Siguiente:
   Primera nota" 191.9 px; "Siguiente: {name}" is 17 as written. The button
   cuts each with "…". The glossary needs a shorter form for this button.
2. **"Warm up again" has no form that fits** its half of the row (137.1 px,
   budget 16), with the glossary's `calentar`: "Volver a calentar" 138.5
   px (1.4 px over), "Calentar otra vez" 140.1 px, "Calentar de nuevo"
   149.6 px, each 17 characters.
3. **"Sing a song" with the glossary's `canta`** does not fit the same half
   row: "Canta una canción" 153.0 px (17 characters), "Cantar una canción"
   159.8 px, of 137.1 px.
4. **The path's names: the glossary measures to the screen's edge, the
   budgets to its 16 px margin.** The glossary's "Warm-up path stop name"
   row gives 117.8 px at the tightest stop and "13 characters" (121.5,
   120.8, 117.8, 126.3, 121.5 and 120.8 px to the edge); parts 3 and 4
   hold the path's labels to the margin, 16 px less at each stop (101.8 px
   at the tightest, about 11 characters). By the margin, `Primera nota`
   (109.8 px) passes it by 4.3 px at First note's stop (the fifth, 105.5 px
   to the margin), still inside the screen; `Trino labial` (94.0 of
   105.5), `Sirenas ng` (90.9 of 104.8), `Nota larga` (88.5 of 101.8),
   `Eco` and `Tu canción` (94.3 of 104.8) stay inside. The glossary should
   say which edge holds the path; the shell's title budget (13) is wider
   than the path's names have at the margin.
5. **The glide rooms' words have no rows**: a slide (Ng slides' arch), a
   break (the sound stopping), a jump (the voice flipping across notes),
   the top (part 3 asked for it too) and lit. Every sample fits with room:
   the chip "Ola 2 de 3" 67.7 px and "Deslizamiento 2 de 5" 140.7 px of
   224.5; the label "de las olas iluminadas" 190.5 px and "del puente
   iluminado" 181.3 px of 260.4; the pills "2 cortes cerca de C#4" 149.8
   px, "2 interrupciones cerca de C#4" 205.3 px, "4 saltos cerca de C#4"
   147.7 px and "Cimas afinadas 2 de 3" 149.4 px of 240. One catch: the
   plain word for a jump, `salto`, is Leap's name in the glossary
   (`Salto`), which turns `Saltar` down for Skip as Leap's verb; a jump in
   the glide rooms needs a word of its own, or a note that `salto` is fine
   there.
6. **A stop's line in pixels**: with the glossary's `86 %` (a no-break
   space), "100 % iluminado" is 101.0 px of the 104.8 px under Ng slides'
   name, in; "100 % encendido" is 106.6 px, 1.8 px past the margin, though
   its 15 characters are inside the budget (16 drawn): digits and the sign
   draw wider than the average character.
7. **`86 %` needs phase 6 in Merc's lines**: the `{pct}` his lines are
   filled with arrives as "88%", written in code (`lip-run.ts`,
   `ng-run.ts`), so a catalog cannot add the space; the messages that
   write `{pct}%` themselves ("{pct}% lit", "{pct}% of the waves lit")
   can be written `{pct} %` by a catalog.
8. **Fits**: `Omitir` (50.0 px of Skip's 88.8), `Otra vez` (68.7 of Again's
   139.3), `Hecho` (53.4 of Done's 137.1), `Tu canción` (10 characters of
   the song's 11), `Premium` (kept).

## Decisions

- **The card is one message, the room's name and its line as
  placeholders** (`card: '{name}: {line}'`, the lead's note), so a language
  orders the two and chooses its own punctuation; the English is the
  fork's "Lip roll: 86% lit". The skipped card is `cardSkipped: '{name}
  skipped'`.
- **A stop as a screen reader hears it is a `select` on where it stands**
  (`stopSaid`: `waiting`, `next`, `done`, `skipped`, `{name}` in every
  case), and a sung stop with its result a message of its own
  (`stopSaidLine: '{name}, done, {line}'`); the fork joined the name, an
  English state word and the line with ", " in code. `SAID_STATE` maps an
  orb to its case (`lit` is `done`, as before); a skipped stop is said
  skipped whatever its orb, as before.
- **What a screen reader hears is whole sentences, never pieces glued in
  code.** The countdown is one plural on the seconds, `'Next: {name} in {n}
  seconds. Choose {stay} to wait.'`, `{stay}` filled from `WARM_UP.stay` so
  the sentence names the pause as its button does (the fork built it from
  `nextLabel` and `PATH_WORDS.stay`); "Next:" is now written in `next` and
  in `countdown`, so a language can phrase each where it stands. The end is
  one plural (`endSaid`), where the fork joined the title and `today`.
  Skip's name is `skipStop: 'Skip {name}'`. In the glide rooms the result
  is heard as the room's `litSaid` ("88% of the waves lit", the number and
  its words one message, where the fork glued the share to the label's
  words), each chip as the room draws it, and Merc's line, joined by code
  with ". " as main's rule says (see "The rebase").
- **Room names are the shell's titles** (`exerciseName(id)`), never a
  message of this part's (the lead's note); the tests that render the path
  in another language register a shell whose titles are a copy object.
- **The padlock is a `.cloud.messages.ts` carried with its gate** (the
  lead's note). The getters still fold to '' in a native build without the
  gate, so nothing reads the module there and the build drops it: the
  build without Cloud "says none of Cloud's words" and carries none of
  `KARAOKE_STAGE_2`'s pieces, on `dist` and in the Android assets, while
  the store build now finds 3 of the stage's Warm-up pieces where it found
  2 (the new id).
- **`countNear` is removed** once `lip-run.ts` and `ng-run.ts` read
  `countNearText` (the lead's note), and CONVENTIONS' bullet says when to
  remove such an export.
- **The chip during a run needs no change to the kit to follow a language
  switch**: the glide core calls the room's `chip(...)` on every frame and
  writes its signal only when the text differs (`useGlideRoom.ts`, around
  line 300), so it shows the new language on the next frame.
- **Merc's lines are read when picked** (part 3's way); a line on screen
  stays in the language it was picked in until the next.
- **The level lines stay whole strings** (each is one message, so each
  STAGE 2 marker stays whole in the bundle, and every build's assert
  passes), and `warmUpLevelLines` still hands back the same two objects.
- **Budgets hold the path's labels to the 16 px margin**, as part 3 held
  Echo's `stopLine`, and count a placeholder another surface fills (a
  room's title in `next`) at its longest English there, saying over
  `BUDGETS` what a longer one does.
- **No glossary word is written anywhere in the repository**: the Spanish
  in this hand-back are samples, measured in the slots' fonts.

## Notes for the next move

- **Read what main's CONVENTIONS gained after a rebase**: part 5's rule on
  live regions (whole messages, each a sentence, joined by code with ". ")
  arrived with the rebase, after the glide rooms' region was written
  another way; the seventh commit follows it, with the English the same.
- **Measure the box that must fit** (MISTAKES, new entry): a pill's or a
  button's padding and border lie outside its text, and words centered on
  a zone as wide as the screen are held to its 16 px margins.
- **A label that hangs from an edge is measured at every place it is
  drawn**: the Warm-up's path alternates sides by index, and the same
  room's label has from 101.8 to 110.3 px depending on its stop.
- **Another surface's word in a placeholder** (CONVENTIONS, new
  paragraph): count it at its longest English in the slot and say what a
  longer one does.
- **A `.cloud.messages.ts`** needs three things: its id in
  `KARAOKE_STAGE_2` under the gate's `carriedWith(...)`, its file in
  `bundle-languages.test.mjs`'s list (sorted by root, then name, as
  `cloudSurfaces` sorts), and any `CLOUD_OFF_PIECES` marker that named the
  old file relabeled. `bundle-languages.test.mjs` runs under the app's
  vitest (`npx vitest run scripts/bundle-languages.test.mjs` in
  `apps/mercurypitch`), not `node --test`.
- **A pseudo walk of a screen that shows another surface's words** can
  register those words as a copy object (`registerShellApi` with a
  `defineCopy` of the titles, `warm-up-pseudo.test.tsx`), so the walk sees
  them bracketed as the app serves them, and names what is still English.
- **A stop's line is written by its room, in the language it was sung in**,
  and stored (below): a walk builds it with the room's own message
  (`GLIDE.litLine`) in the language in use.

## Noticed and left alone

- **The Warm-up keeps a stop's line as a string** (`routine.ts` stores
  `result.line` in the day's marks, persisted on the device), so a stop
  sung in one language shows its line, on the path and on the card, in that
  language after a switch, until it is sung again. A fix would store the
  numbers and write the line where it is drawn; it touches the stored
  day's shape, so it is not this move's.
- **`levelName` in Lip roll's and Ng slides' summaries is stored but never
  read**: the glide core hands `summarize` the tier's English label
  (`glide-room-contract.ts`), and neither room reads it back. Echo reads
  its own, for its new-best line.
- **An empty chip list would change what is heard**: the fork said "88% of
  the waves lit. . Merc's line" for no chips, the head "88% of the waves
  lit. Merc's line". Neither room can have none: Lip roll always has its
  breaks' chip ("No breaks"), Ng slides its jumps' ("No jumps").
- **A stop's line can be wider than its characters say**: `litLine` holds
  16 characters drawn at the average advance, but digits and the per cent
  sign draw wider, so "100 % encendido" (15 characters) is 106.6 px of the
  104.8 px under Ng slides' name, 1.8 px past the margin (see the glossary
  findings). The budget is the method's average, as in parts 1 to 3; the
  glossary's own checks are in pixels.
- **On the web the path's room names are English** (`WEB_NAMES`, by
  `exercise-names.ts`'s own design).
- **Two `vite preview` servers started at once in one worktree can fail**:
  the app's Vite config copies the native assets into `.native-public` as
  it resolves (`syncNativeAssets`), even to preview, and the second copy
  found a file the first had just replaced ("ENOENT ...
  characters/luna_idle.svg"). Started one at a time, every server came up.
  Worth knowing for the app-check and screenshot scripts, which start
  several.
- ESLint's 13 warnings in `pnpm check` (0 errors) are all in files this
  part does not touch: Drum Night, the Ear Lab's `wild-store.ts`, Guitar
  tab 3D, the studio, and `src/tests/warmup-caption-row.test.tsx` (the web's
  older warm-up, not this path).

## What is left for the next part

- **The stored stop line** (above): whoever moves the Warm-up's records,
  or phase 6, since the line is a number with its words ("86% lit", "8 of 9
  on pitch", "12.6 s").
- **Phase 6 (numbers)**: the share "88%" (`litText`, the glide kit's), the
  `{pct}` Merc's lines are filled with (`${litPct}%` in `lip-run.ts` and
  `ng-run.ts`; the glossary writes `86 %`, which needs `formatPercent`
  there), the minutes and the counts, written as plain integers.
- **Settings' tiers**: the level's name on the pill and the levels' names
  on the sheets; the walks' `LEVEL_NAMES` and `LEVEL_PILL` can go then.
- **`src/lib/warm-up-days.ts`**: the week's dots' name for a screen reader
  ("Warmed up this week: today"), the one English the path's own screen
  still shows in the pseudo-language besides Settings' words and the
  shell's.
- **The web's pages**: `WEB_NAMES` in `exercise-names.ts`, when the web
  moves.
- **The glossary** (findings above): a "Next" that fits beside Skip, a
  shorter "Warm up again" and "Sing a song", rows for the glide rooms'
  break, jump, slide and top, and a note on the path's margin.

## Housekeeping

- **Preview servers**, all started by this part and stopped by PID once
  done: before the rebase 7562 (5455), 4615 (5456) and 13469 (5457); after
  it 11986 (5455, which failed at start, above), 11989 (5456), 11997 (5457)
  and 31497 (5455, started again alone). Ports 5455 to 5459 are free.
  Part 5's worktree (`/home/user/wt/i18n-sing-5`) and ports 5460 to 5464
  were never touched. No background task of this part's is still running.
- **The worktree** is on `feat/native-v1-i18n-sing-4` at 84b48870e, clean
  (0 changed). It was detached at origin/main for main's builds and at
  82bc1efd3 for the pins' run on the new main, then checked out on the
  branch again.
- **The seventh commit was amended once**, while the worktree was detached
  for main's builds: its header comment in `glide.messages.ts` went back
  to main's wording ("the best, and a stop's line"), so the file's diff
  against main is the budget alone. Done with `git commit-tree` under the
  same identity and message (`-c user.name=aetheris007 -c
  user.email=...`) and `git update-ref` from 8eec91320 to 84b48870e; the
  branch's builds, shots and gates all ran on 84b48870e.
- **Scratch**: everything is under
  `/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-4/` (`logs/`,
  `bundles/`, `shots/`, `tools/`, this file), kept for review; the
  negative walk's copies were deleted by literal path before the rebase.
  Nothing was deleted by a path built from a variable, nothing stashed, no
  pnpm run in `/home/user/mercurypitch`, no `.env*` or `.dev.vars` opened.
  No request left 127.0.0.1 in the screenshot runs (each refused
  `api-dev.mercurypitch.com` 21 times).
- Nothing pushed, no pull request.
