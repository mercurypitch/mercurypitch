# Phase 4b, part 8: Color and the desk: hand-back

Branch `feat/native-v1-i18n-ear-8`, worktree `/home/user/wt/i18n-ear-8`, on origin/main 7361b204c (#1608).
Head **c38d800f7**, 8 commits, aetheris007 author and committer of each, no trailers, nothing pushed.

Written on e038fa49e and rebased once onto 7361b204c, before the final gates: #1606, #1607 and #1608 touch no file of this part.
Every gate, both builds and the screenshots below are of the head. The budgets' pictures and the mutation runs (`can-fail`,
`once`) are of the same source before the rebase.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-8/`.

**Six things to know first**

1. **The English diff exits 1, on six strings**, Stack's chords inside a sentence ("diminished", "the suspended fourth chord" and
   four more). The old code built them when it ran. See "The English diff".
2. **No message of a module that was on main before this part was added, changed or removed**, so the Spanish of the parts before
   fits key for key. One note to translators changed (`src/lib/ear/drills.messages.ts`).
3. **Two defects of main are kept as they are**, since a move changes no English: a screen reader hears "the The first playing" in
   Weight, and three of Critique's six answers, written over the strips, run off a phone's screen. Both have a small mend, under
   "Noticed and left alone".
4. **In a build set to Spanish, a chord's name inside one of Stack's sentences reads English until this part's Spanish is in**, where
   main has the bank's Spanish name there. See "What it does to the Spanish of today".
5. **No web build was made.** This part's files are in the app's own main chunk on the web, which no page near its first-paint budget
   loads (checked in main's web build, "Builds, chunk lists, sizes").
6. **One conflict waits for your rebase**: a paragraph each in `docs/agent/CONVENTIONS.md`, from #1613 and from this branch, in the same
   place. Keep both ("Gates, on the final tree", at its end).

## Commits, oldest first

| Commit | What |
| --- | --- |
| f9fcce8d2 | test(i18n): Pin the English of the mixing desk, Stack, Cadence and Bassline |
| b6b2cf46b | feat(i18n): Move the mixing desk and its three drills to messages |
| 07ee0e917 | feat(i18n): Move Stack and its discs to messages |
| b2bafc64d | feat(i18n): Move Cadence, Bassline and their orbs to messages |
| cdd4c3b32 | test(i18n): Walk the Color station in the pseudo-language |
| 5f10cf7fe | feat(i18n): Give Weight's two strips words of their own |
| d5773c8b8 | feat(i18n): Hold the Color station's words to the room they have |
| c38d800f7 | docs(i18n): Note what the Ear Lab's Color move settled |

## What moved, file by file

Nine new messages modules, 74 keys and 125 English strings (a plural's forms and a select's cases counted one by one,
`tools/count-keys.mjs`):

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/lib/ear/desk.messages.ts` (`EAR_DESK`, `i18n:ear-desk`) | 8 | 33 |
| `src/features/ear-lab/desk-view.messages.ts` (`DESK_VIEW`, `i18n:ear-desk-view`) | 12 | 12 |
| `src/features/ear-lab/desk-drills.messages.ts` (`AT_THE_DESK`, `i18n:ear-desk-drills`) | 23 | 28 |
| `src/features/ear-lab/stack-drill.messages.ts` (`STACK_DRILL`, `i18n:ear-stack-drill`) | 8 | 28 |
| `src/features/ear-lab/cadence-drill.messages.ts` (`CADENCE_DRILL`, `i18n:ear-cadence-drill`) | 4 | 4 |
| `src/features/ear-lab/bassline-drill.messages.ts` (`BASSLINE_DRILL`, `i18n:ear-bassline-drill`) | 5 | 5 |
| `src/features/ear-lab/merc/lit/lit-desk.messages.ts` (`LIT_DESK`, `i18n:ear-lit-desk`) | 6 | 7 |
| `src/features/ear-lab/merc/lit/lit-discs.messages.ts` (`LIT_DISCS`, `i18n:ear-lit-discs`) | 5 | 5 |
| `src/features/ear-lab/merc/lit/lit-orbs.messages.ts` (`LIT_ORBS`, `i18n:ear-lit-orbs`) | 3 | 3 |

- **`src/lib/ear/desk.ts`**: the six bands' words, the six faults' names and full lines, and the names and units of the desk's
  drills are read in getters, so a table built once keeps no language. `DESK_DRILLS` is written field by field: the two spreads
  that froze "Color", "dB boost" and "dB" at module scope are gone. The types of the ids come from the messages' cases, so a new
  band or fault does not compile without its words.
- **`desk-store.ts`**: what a page says of its source was a sentence kept in the state. The state keeps the kind of the step now
  (`DeskSourceState` is a union), and the page writes it when it draws. The fallback "the source" could never be reached (a ready
  state always has a source), and the union says so: it is gone.
- **`DeskView.tsx`**: reads `SONG_READING.step` through `readingStep`, `FIELD_BOOK.rated` and `.unrated`, and `EAR_INSTRUMENTS.desk`
  for its title, all on main before; its own words are `DESK_VIEW`.
- **`ColourDrill.tsx`, `WeightDrill.tsx`**: each verdict is a whole sentence, Weight's one for each of the two renders. The level
  is formatted as before and goes in with its unit ("12.0 dB").
- **`CritiqueDrill.tsx`**: a fault stands alone (`revealTitle`, `faultTold`) and inside a sentence (`revealName`,
  `faultToldInLine`); the pads give Merc's line a form of their own (`faultInLine`). In English the two are the same words.
- **`StackDrill.tsx`**: `spokenChord` is gone. A chord is a `select` by the bank's id in each place a sentence has it: in a list
  (`inList`), after "That was" (`inLine`), and as Compare's two (`compareAnswer`, `comparePick`). The pads keep the bank's own
  name. The Ear Report's line takes the same `inLine` (`report-data.ts`).
- **`CadenceDrill.tsx`, `BasslineDrill.tsx`**: their sentences are messages. The answers are numerals, the same in every language,
  so they stay data.
- **`merc/lit/LitDesk.tsx`, `LitDiscs.tsx`, `LitOrbs.tsx`**: their names to a screen reader and the three words they draw ("EQ",
  "root", "semitones"). Bassline in the Wild draws `LitOrbs` too, so its walk holds that module now.

### Modules that were on main

No key added, changed or removed. One note to translators changed: in `src/lib/ear/drills.messages.ts` the one over the units in
full says that the Desk's Color draws the boost, as part 7 asked.

Messages of theirs that this part reads now, with no second one written: `EAR_DRILLS.color`, `.stack`, `.cadence`, `.bassline`,
`.facultyColor`, `.facultyFunction`, `.unitBoost`, `.shortDecibels`; `EAR_INSTRUMENTS.desk`; `FIELD_BOOK.rated`, `.unrated`;
`SONG_READING.step` through `readingStep`; the banks' names and `EAR_SUBSETS` as before.

### What it does to the Spanish of today

Main says a chord inside a sentence with the bank's name, which has its Spanish. Now those places read this part's modules, which
have none yet. So in a test build that is set to Spanish, until this part's Spanish is written, these read "Dominant 7th" where main
reads the Spanish name: Stack after "That was" and "answered", the second chord in Merc's line over the plate and in the Ear
Report's line, and a set's list beside Begin. (Compare's two names are English there on main as well, round a Spanish word.) A store
build offers English alone.

### Left in English, on purpose

By your decision 1, words that only the older bench draws stay in place:

- Each `listenHint`: `ColourDrill.tsx:126`, `WeightDrill.tsx:129`, `CritiqueDrill.tsx:131`, `StackDrill.tsx:145`,
  `CadenceDrill.tsx:221`, `BasslineDrill.tsx:231`. Merc's room says the prompt while a sound plays, or nothing.
- `backLabel` "Back to the desk": `ColourDrill.tsx:190`, `WeightDrill.tsx:190`, `CritiqueDrill.tsx:160`.
- Bassline's `slipNote`, "first slip at root 3" (`BasslineDrill.tsx:239`), and the Desk's `progress`, 'rendering'
  (`DeskView.tsx:186`).
- `MixingDesk.tsx`, `GearTrain.tsx` and `ProgressionTrain.tsx`, whole.
- Errors a developer reads (`desk.ts:133` and 139, `CritiqueDrill.tsx:85`, `StackDrill.tsx:60`, `CadenceDrill.tsx:57`,
  `BasslineDrill.tsx:59`).

## Pin tests

Four new files, 67 tests. All 67 pass on the commit that brings them, f9fcce8d2, where no English has moved yet
(`logs/pins-on-f9fcce8d2.log`), and in the gates on the head. Nothing in them changed after that commit.

- `src/lib/ear/desk-english.test.ts`: the bands, the faults, the bank and the three drills, each table whole.
- `src/features/ear-lab/desk-drills-english.room.test.tsx`: the Desk's page in Merc's room, with no reading and with three, each
  step of a song's render, the house loop, a render that failed; Color, Weight and Critique before a run, asked, every band and
  every fault right and missed, the plate, a pair practice, and the keys the record keeps.
- `src/features/ear-lab/harmony-drills-english.room.test.tsx`: Stack, Cadence and Bassline the same way: the six chords right and
  missed and for Compare, two sets of a lesson, the pair practice, the report's line, and what the record keeps.
- `src/features/ear-lab/merc/lit/lit-color-english.test.tsx`: the three instruments, each name and each caption.

What the record keeps, pinned before the move and untouched: `critique:mud>critique:box`, `stack:maj>stack:dom7`,
`cadence:ii-V-I>cadence:I-V-vi-IV`, and Bassline's, which is text in numerals, `bassline:1451>I-IV-V-V`.

**Existing test edited**, one file: `function-wild-languages.room.test.tsx`. Its `NOT_THEIRS`, three words of the chord orbs that it
let pass, is gone, as parts 4 and 6 left it to do, and `i18n:ear-lit-orbs` is in the list of modules it holds to every message.
**Fixture edited**: `merc/time-drills.fixture.tsx`. `linesNow()` reads a page that opens other drills too, one that hands the room no
`room` (the Desk's); nothing changed for the walks that use it already.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main`: **exit 1**, for six strings. The whole output is
`logs/gates-head/english-diff.log`; its verdict:

```
Static English that changed. A move keeps each static string exactly as it was:
  only at the head: "diminished"  src/features/ear-lab/stack-drill.messages.ts:34
  only at the head: "augmented"  src/features/ear-lab/stack-drill.messages.ts:35
  only at the head: "suspended 4th"  src/features/ear-lab/stack-drill.messages.ts:36
  only at the head: "dominant 7th"  src/features/ear-lab/stack-drill.messages.ts:37
  only at the head: "the suspended fourth chord"  src/features/ear-lab/stack-drill.messages.ts:71
  only at the head: "the dominant seventh chord"  src/features/ear-lab/stack-drill.messages.ts:72

i18n-english-diff: the static English changed (0 strings only at the fork, 6 only at the head).
```

- **What built them, on the fork (7361b204c, `src/features/ear-lab/StackDrill.tsx`):** the first four, `item.name.toLowerCase()` over
  the bank's names, at 153 (beside Begin) and 155 (under it). The last two, `spokenChord` (38 to 44), which wrote "fourth" for "4th",
  "seventh" for "7th", lowered the case and added "chord"; line 50 put "the" in front.
- **What they are now:** `STACK_DRILL.inList` and `.compareAnswer`, a `select` each by the bank's id.
- **Their pins**, both in `harmony-drills-english.room.test.tsx`, and both pass on the commit before the move: "says what a set of its
  chords asks" (258), whose lines 261, 262, 266 and 267 have all six names in a list; and "names the chord, right and missed, and for
  Compare" (181), whose lines 199 and 200 read all six both ways.
- The script is not changed on this branch, in any commit, and no message was worded for it.

**Phrases that pass by the one or two word rule**: "major" and "minor" (`stack-drill.messages.ts:32, 33`), the other two of the same
list, held by the same pin (261, 266). "the source" (`DeskView.tsx:111` on the fork) is the fallback that could not be reached, and is
gone.

Each other string the output lists, with its pin (`desk-drills` and `harmony` are the two `-english.room` files above, `lit-color`
the instruments'):

| Listed | Pin |
| --- | --- |
| "Color · the desk", "Color · chord quality", "Function · progression", "Function · root motion", now "{} · the desk" and the like | "says what it asks" of each drill: `desk-drills` 335, 420, 522; `harmony` 156, 327, 404 |
| "Right. The {} band, up {} dB. The boost shrinks.", "It was {}, up {} dB. The boost widens." | `desk-drills` 370, 381, all six bands |
| "Right. The {} had the weight, …", "It was the {}, …", "{} (the shelf)", now one for each render | `desk-drills` 460, 476, 464 and 470, both renders |
| "opening the {}", which is part 6's `SONG_READING.step` now | `desk-drills` 265 to 277 |
| "The desk's {} strips: {}{}", now with and without the lift | `desk-drills` 374, 464, 556; `lit-color` 71, 86 |
| "The desk's {} strips, the {} playing", now one for each render and one for the mix | `desk-drills` 352, 438, 439; `lit-color` 52, 61, 64 |
| "{} chord", now "the major chord", "major chord" and the other ten | `harmony` 199, 200 (all twelve), 285, 286 |
| Counted fewer: the drills' names, "dB boost", "dB shelf", "Which progression was that?", "Rendering the desk’s source…" | one message, read in two or three places; "says what it asks" of each drill, and `desk-drills` 264, 406, 488 |
| Counted twice: the six faults' names and their full lines | each stands alone and inside a sentence; `desk-drills` 544, 555, 561, 593, 595 |

## Pseudo-language walk (commit cdd4c3b32)

`color-station-pseudo.room.test.tsx`, 14 tests: twelve scenes in Merc's room, each opened in English and turned to the
pseudo-language as it stands, with every line the drill gives the shells, those included that no element holds yet. The Desk's page
while it renders a song, on the house loop and with a render that failed; Color, Weight and Critique; Stack whole, on a lesson's set
and in a pair practice; Cadence; Bassline. No plain letter is left but a band's frequency and a chord's numeral.

- "+24.0 dB · low-mid" is a message with a message inside it. A test of its own holds the outer one, by its brackets.
- The walk is held to every message of the nine modules (`neverAsked`): none is left unasked.

**It can fail.** `tools/walks/` puts each of the 74 messages back into English, one at a time: every one turns a test red, by an
assertion each time (`logs/can-fail-1.log`, `logs/can-fail-2.log`). `tools/once/` reads a word once and keeps it, in 27 places
(`logs/once-1.log`): each turns the walk red. `tools/once-children.mjs` finds no function child that returns a string.

## Budgets, and how they were measured (commit d5773c8b8)

At 390 by 844 in main's store-contents build and in this branch's, each slot in its own font: a text of exactly the budget's length,
in English letters and in Spanish ones, put into the slot on the served page and looked at with what stands beside it
(`tools/hold-color.mjs`, which reads the budgets off the modules; `logs/hold-2.log`, pictures in `measure/hold/`). None breaks its
slot.

| Messages | Budget | The room |
| --- | ---: | --- |
| `EAR_DESK.bandWord` | 12 | over its strip after "+24.0 dB · ", 23 drawn: 168.6 px of Inter 600 15 px. Over the first strip and the last it reaches 4 px into the screen's 16 px margin, and is drawn whole |
| `EAR_DESK.fault` | 10 | a pad of Critique's: 99.7 of 104 px of Inter 600 20 px. Under its strip 60.2 px, one strip 60 px from the next |
| `EAR_DESK.weight`, `.critique` | 14 | as long as any drill's name may be |
| `DESK_VIEW.underTitle` | 38 | 243.5 of 248 px of Inter 500 13 px |
| `DESK_VIEW.colorTile`, `.weightTile`, `.critiqueTile` | 36, 36, 31 | one line of a tile: 34 drawn, 236.5 of 244 px of Inter 500 14 px |
| `AT_THE_DESK.colorCaption`, `.weightCaption` | 16 | in the run's pill, beside a level of 7 |
| `AT_THE_DESK.colorLift` | 17 | as written; its marks alone, since the level and a word at its budget fill the row |
| `AT_THE_DESK.weightPad` | 12 | one line of a pad: 136.1 of 145 px of Inter 600 23 px |
| `AT_THE_DESK.weightStrip` | 10 | under two strips 60 px apart, Inter 500 12 px. The English pair takes 58 |
| `AT_THE_DESK.weightTold` | 39 | 292.5 of 298 px of Inter 600 15 px |
| `STACK_DRILL.inList` | 16 | two of them and "and" beside Begin, after "12 rounds · " |
| `LIT_DESK.equalizer` | 64 | 348.2 of 354 px of Inter 500 11 px. It is a sign; its note asks for a short one |
| `LIT_DISCS.root` | 9 | 62.6 px of Inter 600 13 px, to the screen's margin |
| `LIT_DISCS.semitones` | 14 | 81.3 of 84 px of Inter 500 11 px |

The rest has none: Merc's bubble, the "?" sheet and the wide screen's note wrap, and the names are said by a screen reader.
`faultTold` has none because its English already runs off the screen ("Noticed and left alone").

## Builds, chunk lists, sizes

Two builds of the head, each with `assert-bundle.mjs` on it (`builds/head-store`, `builds/head-all`; `logs/chunks-head.log`), against
main's of 7361b204c from `base/`, which `base-build` made for everybody:

| Build | Build | Assert | Files |
| --- | --- | --- | ---: |
| store contents | exit 0 | exit 0 | 277, as main |
| all contents (`MERCURYPITCH_CONTENTS=all`) | exit 0 | exit 0 | 281, as main |

| Chunk | store contents | all contents |
| --- | ---: | ---: |
| native main chunk (`index.js`) | 4,600,343 to 4,604,852 (+4,509) | 4,607,257 to 4,611,758 (+4,501) |
| Merc's room (`entry.js`) | 215,186 to 215,967 (+781) | 215,728 to 216,509 (+781) |
| everything | 15,888,722 to 15,894,012 (+5,290) | 16,169,645 to 16,174,927 (+5,282) |

- No file came or went, and no other chunk changed its size. The drills' modules sit in the main chunk and the instruments' three
  in the room's, as part 7's do.
- `tools/literals-diff.mjs` lists each string the two chunks lost or gained (`logs/literals-store.log`): every one lost is a piece
  of a sentence that is whole now, or a word the catalog has.
- **The other four** (without Cloud, the two store binaries, the web's `build:e2e`) are the pull request's: this part adds no Cloud
  sentence, raises no ceiling, and changes none of `vite.config.ts`, `store-contents.mjs`, `assert-bundle.mjs` and `cloud-words.mjs`.
- **The web's first paint, read off main's web build** (7361b204c, `tools/web-pages-with.mjs`, `logs/web-pages.log`): every word of
  this part's files is in the app's own main chunk there. Six of the 55 pages load it, the app's (`index`, `ear-lab`, `jam`,
  `jam-rooms`, `pitch-training`, `studio-night`), at 4,562 of 5,400 KB. Drum Night (516 of 640 KB), Piano Night, the lessons and the
  mirror's pages load none of it, so the 528,000 ceiling is not touched.

## Screenshots

Main's store build of 7361b204c against the head's, state by state: the same clock, draws and answers on both sides, every other host
refused, and every word that a state shows or says to a screen reader logged beside its picture (`tools/shots-color.mjs`, both sides
at once by `tools/shoot-both.sh`).

| Set | Pictures | Identical | Steps of words |
| --- | ---: | ---: | --- |
| 390 by 844 (`shots/base-phone`, `shots/head-phone`) | 70 | **70** | 119, all the same |
| 1440 by 900 (`shots/base-wide`, `shots/head-wide`) | 70 | **70** | 119, all the same |

Pixel for pixel, all 140 (`logs/compare-phone.log`, `logs/compare-wide.log`), with no error on any page. One line is left out of the
comparison of words: Merc's while a song renders, whose steps come as fast as the machine. The one step that is about it has every one
of them, on both sides.

The states: the station's sheet; the Desk's page with a song, on the house loop, with a render that failed, with a reading on each
tile, and after a run of Color's and of Weight's; Color, Weight and Critique at rest; every drill asked, right and missed, with each of
Color's six bands, Weight's two renders and the six faults as the answer, and five of Stack's six chords; the plate of all six; a pair
practice of Critique, Stack and Cadence, and "End the run?" over Critique's; the "?" sheets of the six and of the Desk; the Ear Report
with Stack's mix-up on top. The Desk's page while it renders is in the words alone, "opening the bass" to "rendering the mix".

**Shown by component tests, not by a shot**: Stack, Cadence and Bassline at rest, and a lesson's set of Stack beside Begin (no store
build opens them so); Augmented as Stack's answer; "the augmented chord", "the dominant seventh chord" and "suspended fourth chord"
in Compare's name to a screen reader.

**In the pseudo-language** (the all-contents build of the head at 390 by 844, 70 pictures in `shots/pseudo`):

- No string of this part stands in plain English (`logs/pseudo-mine.log`). 116 of the 125 were drawn or said in brackets, where two
  messages with the same English count as one another. The other nine are the six names of a lesson's set and the three of Compare
  above: the walk and the pins have them.
- Whatever is plain on these screens, whoever's it is (`tools/plain-left.mjs`, `logs/plain-left.log`): "Hz", "kHz" and the numerals of
  a chord. Nothing else.
- Weight's pill after a miss is too long for the room there and pushes its right edge out, as parts 5 and 7 found with theirs. In
  English that edge stands where it did, and the caption's budget keeps it there.

## Gates, on the final tree

All on c38d800f7, on 7361b204c. Logs and `exit-codes.txt` in `logs/gates-head/`.

| Gate | Result |
| --- | --- |
| Typecheck, the root's and the app's | exit 0, exit 0 |
| ESLint over the 30 changed code files, `--max-warnings 0` | exit 0, in three parts (`logs/gates-head/lint-mine/`). An earlier run ended 1 on a file of main's that is not in this branch: see "Notes for the next move" |
| prettier over every changed file but `docs/agent/INDEX.md` | exit 0. That file is its generator's own form and fails on main too |
| `vitest related` over every changed source | exit 0: 132 files, 1,281 tests |
| `src/features/ear-lab` and `src/lib/ear`, whole (the pins and the walks are in it) | exit 0: 175 files, 1,564 tests |
| `src/lib/i18n` | exit 0: 9 files, 151 tests |
| The app's `i18n-catalogs.test.ts` | exit 0: 4 tests |
| The bundle script's tests, `assert-bundle`, `bundle-languages` and `room-names-source` | exit 0: 3 files, 64 tests |
| `pnpm run test:scripts` | exit 0: 416 tests |
| The tests that read source as text (`src/styles`, the coach's imports, the room kit's surface and more) | exit 0: 12 files, 143 tests |
| `gen-agent-index.mjs --check`, `git diff --check` | exit 0, exit 0 |
| `layers.mjs` | exit 0: 0 new, 0 gone, over 32 changed files |
| `metrics-cheap.mjs --check` | exit 1, for the four counts it does not measure alone. By hand: no function of the 30 code files is more complex than on the fork (`tools/cognitive.mjs`, exit 0), and none of the 75 new imports leads back (`tools/new-cycles.mjs`, exit 0) |
| `scan-added.py` | exit 0. Its hits are code names main has: `colour`, `COLOUR`, `practise`, `practising` |
| Two native builds, each with its assert | exit 0, four times (above) |
| **`i18n-english-diff.mjs`** | **exit 1**, six strings (above) |

Left to the pull request, as you said: the root's whole lint and format, `metrics:check`, `pr:validate`, both whole suites, and the
no-Cloud, Android, iOS and web builds.

**main has moved since these ran**, to 061ee6749: #1609, #1610 and #1611 (the Guitar's tools, panels and riffs), #1612 and #1613 (the
songs in Karaoke's settings, a song's import). None of them touches code of this part or reads a file of it. I did not rebase again and
run everything a second time.

**One conflict waits for that rebase**, in `docs/agent/CONVENTIONS.md`, section 9: #1613 and this branch each add a paragraph in the
same place, after "give a message two slots share the smaller budget, naming both." **Keep both**, "Two slots with one English word…"
and "Words that never wrap…". It is in the last commit, c38d800f7, alone; `git merge-tree` finds no other. `docs/agent/INDEX.md`
merges, and wants its generator run after, as always.

## What became of each line earlier parts left for this part

| Their line | What became of it |
| --- | --- |
| Part 1: Bassline's `slipNote` and its saved text | The note stays English (the older bench). The saved text is numerals, untouched, pinned before the move |
| Part 1: Stack lower-cases its chords' names in code for a set, and wants a form for a sentence and a short one, since "{n} preguntas · {asks}" does not fit | `inList`, with a budget of 16. With `rondas` for the rounds, as the Spanish on main has it, "12 rondas · mayor y 7.ª de dominante" stands on one row (245 px) |
| Part 1: every station that asks a set joins `subsetLine` and `subsetRatingLine` with a space | Left as it is: two whole sentences |
| Part 1: "part 8's faders have an `aria-valuetext`" | They have none: the desk's strips are a drawing with one name. The walk reads that name |
| Part 2: `desk.ts:150` freezes "Color", "dB boost" and "dB", and spreads them once more for Weight | Field by field now, each word in a getter |
| Part 2: `spokenChord` and the lower-cased names in `StackDrill.tsx` | Gone. Messages by the bank's id |
| Parts 2 and 3: the drills' own `title` and `unitShort` literals | All six read the catalog. The unit after a number is `` ` ${…unitShort}` ``, the space still the code's |
| Part 4: `inLine` for Critique's pads ("Mud", "Box", "Harsh"), "yours to judge" | `EAR_DESK.faultInLine`. English keeps the capital; a language can write an article or small letters |
| Parts 4 and 6: `NOT_THEIRS` in `function-wild-languages.room.test.tsx` | Gone, and that walk holds `LIT_ORBS` |
| Part 6: `DeskView.tsx` and `SONG_READING.step`, `FIELD_BOOK.rated`, `.unrated`; `readingErrorWords` | The first three are read. The desk never shows the fourth: a song it cannot read falls back to the house loop |
| Part 6: `LitOrbs`' name to a screen reader | `LIT_ORBS`; the numerals still come from the drill |
| Parts 6 and 7: `measures` as `'{faculty} · …'` | The shape of all six |
| Part 7: `ConfusionSection.inLine` for Stack | Done |
| Part 7: `EAR_DRILLS.unitBoost` and its note; "dB shelf" has no message | Read, note changed; `EAR_DESK.unitShelf` |

## Decisions where the brief left a choice

1. **"Weight", "Critique" and "dB shelf" are in this part's `desk.messages.ts`**, not beside the other drills' in `drills.messages.ts`,
   since that module has its Spanish and a move adds no key there. Both notes name each other.
2. **Weight's two answers are two messages for one English word**, `weightPad` and `weightStrip`. The pads have room for 12
   characters; under the strips "The first" and "The second" already take 58 of 60 px. Spanish has room for its article on a pad alone.
3. **"The desk's 2 strips, the The first playing" is two whole sentences** as the English has it, with a note that says to leave the
   second "the" out in another language.
4. **A fault is four messages**: the pad's word, the same in Merc's line, and the full line standing alone and inside a sentence.
5. **`colorLift` ("+{level} · {word}") is a message**, since the order of a sign, a number and a word is a language's own.
6. **Cadence's and Bassline's answers have no message**: they are numerals.
7. **The ids are named for their files**, as parts 5 to 7 name theirs.

## For the Spanish glossary

Drawn in their real slots on the served page (the runs named `likely` in `logs/hold-2.log`, pictures in `measure/hold/`), with the
words `docs/i18n/glossary-es.md` has, and likely ones where it has none.

The tenth Spanish has written these nine modules already (`feat/native-v1-i18n-es-10`, 85dc0938c), over a staged copy of this part. I
read it there: no word under "Do not fit" is in it, and its glossary has rows now for the bands, the faults, boost and shelf, a render
and its source, and the house loop. I did not draw its own words in the slots.

**Do not fit**

- **"fundamental"** beside the lowest disc (`LIT_DISCS.root`, 9): 79.4 px, and the last letter runs off the screen's edge. "raíz",
  "tónica" and "base" fit. The glossary has *fundamental* for a chord's root, and *tónica* for a key's.
- **"El primero" and "El segundo"**, or **"La primera" and "La segunda"**, run together under Weight's strips (`weightStrip`, 10).
  "Primero" and "Segundo", "Primera" and "Segunda", "1.ª" and "2.ª" fit there. The pads take the long ones.
- **"La 2.ª versión"** takes two lines of a pad (`weightPad`, 12).
- **"Embarrado" and "Acartonado"** break in two on Critique's pads, though the first is 9 characters (106 of 104 px), and run together
  under the strips. "Barro" and "Caja" fit.
- **"medios-graves" and "medios-agudos"** (13) are one over the band's 12. "medio-graves" and "medio-agudos" fit.
- **"qué banda se ha reforzado · 24.0 dB"** is one character over the tile's 36 as written, though it is drawn on one line (242.5 of 244
  px). Before a reading the tile takes two rows, as in English.

**Fit**: "Estridente", "Sibilancia", "Siseo", "Áspero", "Bombeo", "Estrecho", "Cerrado" on the pads; "graves", "medios",
"presencia", "aire", "brillo"; "Refuerzo", "Realce" and "Estante" in the run's pill; "la mesa de mezclas"; "ecualizador"; "semitonos";
"La segunda (con más graves)" over the strip.

**No row in main's glossary**

- The six bands' words: **low, low-mid, mid, upper-mid, presence, air**.
- The six faults, short and in full: **Mud, Box, Harsh, Sibilance, Pumping, Narrow**; "a build-up", "a hump", "a shelf of air", "a
  compressor breathing on the beat", "the stereo folded to the middle".
- **Boost** as a noun (Color's caption and "The boost shrinks."), and **shelf** (Weight's caption, "a 6.0 dB shelf under 120 Hz").
- **A render** and **rendering** the desk's source; **the source**; **the house loop**.
- **The weight, heavier**, of a mix, and **the low end**. The glossary has the drill's name, `Peso`, alone.
- **The Column**, the column of mercury of the Mercury Index, in three descriptions. The older bench's word.
- **EQ**, as a sign.

## Figures the code formats

For the part that moves numbers: `toFixed(1)` before `EAR_DRILLS.shortDecibels` (`ColourDrill.tsx:117`, `WeightDrill.tsx:119`);
`formatThresholdReading` before the same (`DeskView.tsx:138`); the bands' labels, "125 Hz" to "4 kHz" (`desk.ts:48` to 53); `{pct}%` in
`DESK_VIEW.renderingAt`; '0' and '12' on the discs' rule, and their tones, "♭3" (`LitDiscs.tsx:38`).

## Noticed and left alone

- **"the The first playing"**: Weight's strips hand their own label, "The first", to a sentence that has its own article. Only a
  screen reader has it. The mend is one word in each case of `LIT_DESK.renderPlaying`, with the pins that hold it (`lit-color-english`
  61 and 64, `desk-drills-english` 438 and 439).
- **Three of Critique's answers run off a phone's screen**, on main as here (`critique-4` in the shots). Over its strip at 390 px, "Mud:
  a build-up around 250 Hz" starts 17 px left of the edge, "Narrow: the stereo folded to the middle" ends 45 px past the right one, and
  "Pumping: a compressor breathing on the beat" 61 px. Merc's bubble says each whole. `LitDesk.tsx:76` holds the middle of the
  words 96 px from each edge, whatever their length. To hold them by their own half width instead (not applied, and not tested):

  ```ts
  const wordsX = (): number => {
    const reveal = props.reveal
    if (reveal === null) return 195
    // Half the words at 8 px a character, and the screen's margin.
    const half = Math.max(96, 16 + (reveal.lift ?? reveal.name).length * 4)
    return clamp(stripX(reveal.index), half, 390 - half)
  }
  ```

  Worked out for English: all six stand inside the screen by it, "Box" moves by 11 px, and Color's and Weight's words stay where they
  are. `faultTold` can have a budget then, of about 47.
- **The tick of a verdict stands on the last letter** of "Sibilance" and "Pumping" on Critique's pads, on main as here
  (`critique-4`, `critique-6`). Any word wider than about 70 px meets it.
- **A level breaks over two lines** in Merc's bubble, "up 12.0" and "dB." (`color-1`). For the part that moves numbers.
- Said to a screen reader and nowhere drawn: two of Color's pads are "upper-mid" and "presence" alone where the others have their
  frequency, because `spokenLabel` (`merc/room-context.ts`) reads "1 kHz" and "2 kHz" as it reads "M3".
- The Desk's note says "in the browser" in the app as well, and Bassline's "?" sheet names the Backspace key on a phone.
- Cadence and Bassline say "Function" on their "?" sheets, and the catalog has them under Color, where the bench shows them.
- Two of the Desk's three tiles stand on two lines in English until they have a reading.
- A render that failed says its line twice on the Desk's page, in Merc's bubble and under the tiles. Where the browser gave the error
  words of its own, those are shown as they came, in the browser's language (`desk-store.ts:93`, `DeskView.tsx:129`).

## Notes for the next move

In the repository: CONVENTIONS section 9, beside its topics: two slots with one English word that are two messages; what `linesNow`
reads of a page that opens other drills; and a message of marks alone inside another message, which the walk sees only with the outer
brackets off. Nothing for MISTAKES.

- **`bin/lint-changed` lists its files against `origin/main` itself, not against the commit the branch left it at.** I fetched while it
  ran, main had just taken #1609, and twelve of that pull request's files came into my list, one with a warning. `tools/lint-mine.sh`
  takes the base commit. Do not fetch while gates run, or use `git diff origin/main...HEAD` there.
- **`tools/shots-color.mjs`** opens the Desk's page while it renders, on the house loop, and with a render that fails (an
  `OfflineAudioContext` that throws nothing it can name), beside each drill's states and the runs to a plate.
- **`tools/pseudo-mine.mjs` reads a message to its closing bracket now.** Before, "major" of a set counted as drawn wherever "major
  chord" was. Take this copy, not an earlier part's.
- **A render's percentages come as fast as the machine**, so `tools/compare-said.py` leaves them out of every step but the one that is
  about them.

## What is left for the next part

**This was the last part of the Ear Lab's English move.** Nothing of the Color station's words is left but those listed under "Left in
English, on purpose". What is left of the Ear Lab as a whole: the older bench, which stays English by your decision, and the figures
(above, and the list in part 4's hand-back).

**The tenth Spanish waits for this branch.** It stands on a copy of it, the commit c81264e70, "stage: the Color station (never push)".
That copy is this head: its 32 files are the same but for `docs/agent/CONVENTIONS.md` and `docs/agent/INDEX.md`, which other work on that
branch changed as well.

## Housekeeping

- Ports 5515 to 5518 were mine, and every preview and browser I started is stopped.
- `builds/`, `shots/` and `measure/` can go when the pull request is merged. `shots/try`, `shots/tmp-a` and `shots/tmp-b` are trials.
  Keep `tools/` while the tenth Spanish works: its shots of this station play `tools/a3.wav` from here.
- Main's two builds, `base/7361b204c/store` and `base/7361b204c/all`, were made through the shared `base-build`, and stay for the others.
- `apps/mercurypitch/dist` in the worktree holds the all-contents build of the head.
- The working tree is clean, no stylesheet was touched, and no agent was started.
