# Phase 4b, part 6: Function and the Wild: hand-back

Branch `feat/native-v1-i18n-ear-6`, worktree `/home/user/wt/i18n-ear-6`, rebased once onto
origin/main 6083f038b. Head **5d1ee0df9**, 14 commits, aetheris007 author and committer of each, no
trailers, nothing pushed. main has moved to 049a029a4 since (#1571 and #1572); as you asked, the branch was
not rebased onto it. What the merge will meet is under "On today's main".

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-6/`.

**Three things to know first**

1. **The English diff exits 1, on one string, as you decided it should stay.** See "The English diff".
2. **No message of a module that was on main before this part was added, changed or removed.** Two
   comments changed there, no key and no English (see "Modules that were on main").
3. **A degree's name follows the language**: `src/lib/ear/degree-words.ts` is in and every file of this
   part reads it, with `PhraseConsole.tsx`, `LitChain.tsx` and `tendency.ts`. Parts 4 and 7 read it next.

## Commits, oldest first

| Commit | What |
| --- | --- |
| e8cc7aebb | test(ear-lab): Pin Home's, Gravity's and The Pull's English |
| 18ee44323 | test(ear-lab): Pin the Field Book's English, its three drills' and the lit Function instruments' |
| 25d07ad74 | feat(ear-lab): Name a degree by its number where Do Re Mi are the notes themselves |
| 46881779a | test(ear-lab): Pin the word under the Field Book's title |
| d80eae319 | feat(ear-lab): Write a phrase in numbers where Do Re Mi are the notes themselves |
| 46a0c8654 | feat(i18n): Move the leanings, a song's key and the Field Book's drill names into messages |
| de5e44df6 | feat(i18n): Move Home's and Gravity's words into messages |
| 7d74d893f | feat(i18n): Move The Pull's words into messages |
| d54f70cef | feat(i18n): Move the Field Book page's words into messages |
| ebdc8686d | feat(i18n): Move the Field Book's three drills into messages |
| 03d78011a | test(ear-lab): Walk the Function drills and the Field Book in the pseudo-language and in Spanish |
| 81883f227 | feat(i18n): Measure the tight slots of the Function drills and the Field Book |
| 622e37f58 | docs(ear-lab): Say who still counts in English words, and whose rating Home's is |
| 5d1ee0df9 | docs(i18n): Say how a screen writes a degree, and what the record keeps |

## What moved, file by file

Thirteen new messages modules, 117 keys and 147 English strings (a plural's forms and a select's cases
counted one by one, `tools/count-keys.mjs`):

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/features/ear-lab/home-drill.messages.ts` (`HOME_DRILL`, `i18n:ear-home-drill`) | 26 | 31 |
| `src/features/ear-lab/mic-refused.messages.ts` (`EAR_MIC_REFUSED`, `i18n:ear-mic-refused`) | 1 | 1 |
| `src/features/ear-lab/gravity-drill.messages.ts` (`GRAVITY_DRILL`, `i18n:ear-gravity-drill`) | 7 | 16 |
| `src/features/ear-lab/pull-drill.messages.ts` (`PULL_DRILL`, `i18n:ear-pull-drill`) | 8 | 12 |
| `src/lib/ear/tendency.messages.ts` (`EAR_TENDENCY`, `i18n:ear-tendency`) | 4 | 4 |
| `src/lib/ear/wild.messages.ts` (`EAR_WILD`, `i18n:ear-wild`) | 5 | 6 |
| `src/features/ear-lab/field-book.messages.ts` (`FIELD_BOOK`, `i18n:ear-field-book`) | 16 | 16 |
| `src/features/ear-lab/song-reading.messages.ts` (`SONG_READING`, `i18n:ear-song-reading`) | 7 | 12 |
| `src/features/ear-lab/wild-drills.messages.ts` (`IN_THE_WILD`, `i18n:ear-wild-drills`) | 10 | 10 |
| `src/features/ear-lab/phrase-answer.messages.ts` (`PHRASE_ANSWER`, `i18n:ear-phrase-answer`) | 11 | 11 |
| `src/features/ear-lab/merc/lit/lit-probe.messages.ts` (`LIT_PROBE`, `i18n:ear-lit-probe`) | 5 | 5 |
| `src/features/ear-lab/merc/lit/lit-beam.messages.ts` (`LIT_BEAM`, `i18n:ear-lit-beam`) | 5 | 9 |
| `src/features/ear-lab/merc/lit/lit-field-book.messages.ts` (`LIT_FIELD_BOOK`, `i18n:ear-lit-field-book`) | 12 | 14 |

- **`HomeDrill.tsx`**: `HOME_COPY` keeps its shape, and each word in it is a getter over a message. Its
  field `ratingUnit` ("Function rating") became `rates` ("Function"), because part 1 has the sentence
  "{drill} rating" already. `MIC_REFUSED` was read at module scope; it is now `micRefusedLine()`, called
  where the line is drawn, with the room's sentence in a module of its own inside the
  `EAR_LAB_WITH_MERC ?` branch. The verdict was glued from "Yes. ", a degree and ", 12¢ sharp"; it is now
  four whole sentences. A round's mark was written twice (the room's plate and the older bench's); both
  read `markOf`. `micError` held a sentence; it is a yes or no now, and the sentence is read when drawn.
  The line `fold.test.ts` reads is untouched.
- **`GravityDrill.tsx`**: `GRAVITY_COPY` became `gravityCopy(asked)`, for the twelve or for a lesson's
  set. "Which of the two was that?" is a `select` over the ten sizes a set can have, beside a `plural` in
  digits for any other. `countWord` is out of this file.
- **`PullDrill.tsx`**: the two answers in line and standing alone, with and without where the note leans,
  as `revealName` and the new `revealTitle`.
- **`FieldBookView.tsx`**, with **`wild-store.ts`** and **`wild-analysis.ts`**: a tile's line is one
  sentence per drill (it was a count, a noun from a table, and a rating). Why a song could not be read
  was kept in the store as an English sentence; the store keeps the reason (`WildReadingError`) and
  `readingErrorWords` says it when drawn. `readWildSession` throws a named `NoStemsError`, whose own text
  (English, for a log) did not change. What the browser itself says ("Failed to fetch") is shown as it came.
- **`wild.ts`**: `WILD_DRILLS` is built field by field with a name getter of its own, never by a spread
  of the catalogue drill. `keyLabel` and the new `rootMoveWords` are read when called.
- **`WildHomeDrill.tsx`, `WildEchoDrill.tsx`, `WildBasslineDrill.tsx`**: their descriptions, prompts and
  answers; the title is `drill.name`, the same message the page's tile reads.
- **`tendency.ts`**, **`phrase.ts`**: "Ti leaning to Do′" and "Do at rest" are messages that take a
  degree. `phrase.ts` gained `NOTHING_HEARD`, the text the record keeps.
- **`merc/lit/LitProbe.tsx`, `LitBeam.tsx`, `LitFieldBook.tsx`**: their names to a screen reader and
  their captions.
- **`use-home-controller.ts`**: no change. Its 'Perfect' and 'Missed' pick a sound; they are not copy.

**A degree's name follows the language** (25d07ad74 and d80eae319). `degree-words.ts` has
`degreesBySyllable()` (false in es, fr and it: `SYLLABLES_NAME_NOTES`, with the reason beside it),
`degreeWord`, `degreeInFull` ("Mi (3)"), `numberInFull` ("♭7 (Te)"), `numberAndSyllable` ("4 Fa"),
`syllableUnder` (a pad's second line, or none), and for a phrase `scaleDegreeWord` and `phraseWords`
(the major scale, 1 to 8) and `songDegreeWord` and `songPhraseWords` (a song's key, 1 to 7). Every line of
part 2's list that is in this part's files reads one of them, with the defaults of `PhraseConsole.tsx` and
`LitChain.tsx`. Two small choices: a rung whose word is only its number has no second line, and the orb
centers the number when it stands there alone.

**A word the record keeps is not copy.** Echo in the Wild saves a missed phrase in syllables, and
"nothing the mic could hear", exactly as before and in every language. `nameOf` reads the saved text back
into degrees (`degreesOfSolfege`) and writes them in the language. Pinned before the move at
`wild-drills-english.room.test.tsx:839` and in `function-wild-english.test.ts` ("what the record keeps of
a missed phrase").

### Modules that were on main

**No key added, changed or removed in any of them**, so your Spanish of the first two parts still fits
them key for key. Two comments changed:

- `src/features/ear-lab/merc/lit/lit-chain.messages.ts`: the translator note now says the rungs are named
  by number where the notes themselves are Do, Re, Mi.
- `src/features/ear-lab/identification-drill.messages.ts`: a comment over `ratingSource` says that Home's
  rating has its faculty's name ("Function rating").

Messages of theirs that this part reads now, with no second one written: `EAR_DRILLS.home`, `.gravity`,
`.thePull`, `.facultyFunction`, `.facultyShape`; `IDENTIFICATION_DRILL.right`, `.rounds`, `.roundsAsking`,
`.ratingSource`, `.ratingSourceSet`, `.answered`; `EAR_STAGE.begin`; `ROOM_KIT.openSettings`.

### Left in English, on purpose

By your decision 1, words only the older bench or a folded branch draws stay in place:

- `HomeDrill.tsx`: the refused microphone's browser line (131), "How to answer" (147), "Planting the key…"
  and "The note. Which degree is it?" (279, 281: Merc's room says the task then, or nothing), the rating
  line and the round (309 to 315), "Rating x → y", "Rating untouched" and "Round 3" (562 to 578), the mode
  words (590 to 593), "Your call" and "Next" (695, 713), the end plate (750 to 773), the keycap ids.
- `PullDrill.tsx:173`, `WildHomeDrill.tsx:113`, `WildEchoDrill.tsx:249`, `WildBasslineDrill.tsx:111`: each
  `listenHint`. The room says the prompt while a sound plays, or nothing.
- `WildEchoDrill.tsx`: "Answer by" (65), the `slipNote` "first slip at note 2" (259), the mode words (263),
  keycap ids; `backLabel` "Back to the page" in the three wild drills.
- `FieldBookView.tsx:266`: the note under the tiles, drawn only where the switch is off.
- `FieldBookPage.tsx`, `TuningFork.tsx`, `PullBeam.tsx`: the older bench's drawings, whole.
- Errors a developer reads: "Audio engine has no context", "… missing from catalogue", "… is not in this
  book", and `NoStemsError`'s own text.
- Solfege, Roman numerals and note names, which are data.

**Moved though no screen draws them today**, so that no table is half moved; their notes say so:
`EAR_TENDENCY.pair` and `.pairShort`, `FIELD_BOOK.read`, `PHRASE_ANSWER.micRefused` (the run starts at
once, on the pads), `LIT_BEAM.tippedAlone`, `LIT_FIELD_BOOK.readingSong`, `.readSong`, `.nameReadSong`.

## Pin tests

Four new files, 71 tests, green on the code before any English moved, on the head, and in between where
it matters (`logs/pins-before-after.log`, run by `tools/pins-before-after.sh`):

| Where | Result |
| --- | --- |
| 46881779a, the last commit before any copy moved | 71 of 71, exit 0 |
| 7d74d893f, the commit before the Field Book page's move | `wild-drills-english.room.test.tsx`, 20 of 20, exit 0 |
| cdc569a85 | 71 of 71, exit 0 |

The head, 5d1ee0df9, differs from cdc569a85 in one comment (`WildEchoDrill.tsx`: the same code, by
`tools/same-code.cjs`) and in one test of the languages walk, both folded into the commits they belong to.

- `src/features/ear-lab/degree-drills-english.room.test.tsx` (37): Home, Gravity and The Pull, each
  through a whole run in the room: at rest, each step, right, missed, sung in tune and off it, not caught,
  skipped, the plate, the pair practice, a lesson's set of 2 to 11, the ear against the voice, the refused
  microphone.
- `src/features/ear-lab/wild-drills-english.room.test.tsx` (20): the page before, during and after its
  reading, and the three drills in C major and in E minor, with every key the record keeps.
- `src/features/ear-lab/merc/lit/lit-function-english.test.tsx` (8): the orb, the beam and the timeline,
  each name and each caption.
- `src/lib/ear/function-wild-english.test.ts` (6): the leanings, the keys, the names, the bank's items and
  what the record keeps.

**No existing test was edited**: `git diff origin/main --stat -- '*.test.*'` shows six added files and
nothing else.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD`: **exit 1**, for one string. The whole output is
`logs/gates/english-diff.log`; its verdict:

```
Static English that changed. A move keeps each static string exactly as it was:
  only at the fork: "root motions"  src/features/ear-lab/FieldBookView.tsx:69

i18n-english-diff: the static English changed (1 string only at the fork, 0 only at the head).
```

- **What it was, on the fork (6083f038b):** a table row's noun, `unit: 'root motions'`
  (`src/features/ear-lab/FieldBookView.tsx:69`), put into the tile's template
  `` `${count()} ${entry.unit} · ${ratingWord(entry.track)}` `` (line 263). 'landings' (51) and 'phrases'
  (60) pass because they are one word; this one has two words and no home of its own on the head.
- **What it is now:** `rootMotionsTile: plural({ other: '{n} root motions · {rating}' })`, one sentence for
  a translator, in `field-book.messages.ts:49`. On screen the line is the same to the letter.
- **Its pin:** `wild-drills-english.room.test.tsx`, "counts what a song's reading found, and says each
  drill's rating", line 568: `Bassline in the Wild1 root motions · unrated`. It passes on 7d74d893f, the
  commit before that page moved, and on the head (`logs/pins-before-after.log`).
- The script is not changed on this branch, in any commit, and no message was worded for it.

**No phrase passes by the one or two word rule.** ("the song" is listed as built, against
"{} song"; its real home is `SONG_READING`, pinned below.) Each string the output lists, with its pin:

| Listed | Pin |
| --- | --- |
| "Function · degree / chromatic / tendency", "{} · degree" and the like | `degree-drills-english` 318, 562, 702 |
| "Function rating", "Gravity rating", "{} on this set", "Voice rating on this set" | 372, 402, 602, 683, 691 |
| "Yes. {}, dead in tune.", "¢ sharp.", "¢ flat.", ", dead in tune" | 441 to 446 |
| "That was {}. Hear it fall home." | 359, 461, 597 |
| "No clear take. That was {}. Round skipped, rating untouched." | 481 |
| "Degree {}", "(skipped)", "(answered {})" | 373, 468, 485, 603 |
| "You named {}" | 397 |
| "Which of the two … eleven was that?" | 608 to 657, one case each |
| "The first, {}", "the first, {}" and the second | 723 to 762, 791 to 794 |
| "A beam tipped toward the first / second note: {}; {}" | 731, 738, 745, 752, 759; alone, `lit-function-english` 113, 126 |
| "A beam with two pans, the first / second note sounding" | `lit-function-english` 106, 109 |
| "A glass orb over the scale: {}" | `degree-drills-english` 355, 598; `lit-function-english` 70 |
| "opening the {}" | `wild-drills-english` 471 to 482 |
| "{}: {} landings, {} phrases, {} root motions." | 476, 559, 581 |
| "{} landings · {}", "{} phrases · {}", "{} root motions · {}" | 566, 567, 568 |
| "{} landings", "{} phrases", "{} root motions" | 559, 562 |
| "{} minor" | 557; `function-wild-english` 47 |
| "Home / Echo / Bassline in the Wild" (3 at the fork, 1 at the head) | `wild-drills-english` 595 to 597, 621, 709, 865; `function-wild-english` 56 |
| "nothing the mic could hear" (1 at the fork, 2 at the head: the record's text, and the message) | `wild-drills-english` 839, 845, 849 |
| "Not read yet{}", "Read: {}", "The song's timeline: {}; …" | `wild-drills-english` 418, 517, 562, 564; `lit-function-english` 150, 160, 193, 196 |
| "Reading: the song", "Read: the song", "The song's timeline: read; …" | `lit-function-english` 214, 227, 226 |

## Pseudo-language and Spanish walks (commit 03d78011a)

`src/features/ear-lab/function-wild-languages.room.test.tsx`, 15 tests. One walk takes every screen of this
part through the room in the pseudo-language and again in Spanish: the three Function drills at rest, asked,
right, missed, by voice, not caught, skipped, on the plate, in a pair practice, over a lesson's set, with the
microphone waited for and refused; the page before, during and after a reading, and when it fails; the three
drills on a song in a major and a minor key, tapped and sung.

- **"leaves no word in English in the pseudo-language"**: text, names, titles and spoken values, `plainEnglish`
  over nested messages, and part 2's stronger check: no plain letter is left inside the brackets either.
  Every word it lets pass is named in the file with its owner (Merc's lines, part 4's skin, solfege).
- **"met every message these screens draw, in every form"**: the walk notes each message and each case it
  read, and the test compares that with the thirteen modules. The ones no screen draws are named.
- **"leaves no syllable in Spanish, but in what Home says of itself"**: Home's description names La and Sol
  in its own sentence, which the Spanish catalog will write.
- **Twelve tests of a degree in Spanish**: the pads, the verdicts, a sung note, Gravity's twelve and a set of
  them, The Pull ("7 leaning to 8"), Home, Echo and Bassline in the Wild in major and minor, the ladder's and
  the strip's defaults, the record staying in syllables, and the syllable coming back with English.

**They can fail**: `tools/walk-can-fail.py` puts one English word or one syllable at a time back into the
code, 33 ways, and runs the test each time. **All 33 are caught, and each of the 15 tests has been seen to
fail** (`logs/walk-can-fail.log`, cases 1 to 15; `-2.log`, 16 to 31; `-3.log`, 32 and 33). Case 33, a column
whose words are read once and never again, passed the last test at first ("has its syllable again where the app
is back in English" looked for one "Fa", and the orb says it too). That test asks for the pads and the whole
column now.

On screen, in my all-contents build with the pseudo-language picked on the Developer screen (`shots/mine-pseudo`,
48 shots; `shots/mine-pseudo-wide`, the three states with console notes): 96 of this part's 147 strings are drawn
or said there, each in its brackets, and none in plain English (`tools/pseudo-mine.mjs`; the room tests above have
the rest). Nothing is cut off. The Pull's pads and one tile go to a second line, only because the pseudo-language
makes each word longer than its budget allows, a word inside a message twice. Plain English still
there, each another part's: the kind of run, the round, the plate, "Hear it again" and "Next" (parts 3 and 4), "Your
phrase" in the empty strip (a CSS `content:`, part 1's note to part 4), the orbs' name (part 8), and **"The Field Book"
under each song on Wild's sheet: a literal at `merc/StationSheet.tsx:282`, for part 4, which can read
`EAR_STATIONS.fieldBook`**.

## Budgets, and how they were measured (commit 81883f227)

At 390 by 844 in a store-contents build, each slot in its own font, the widest thing that joins it included
(`tools/measure-fn.mjs`, `tools/measure-fn-2.mjs`; `measure/fn-1.json`, `measure/fn-2.json`,
`logs/measure-*.log`; the captions drawn at their full budget in `shots/measure/`).

| Messages | Budget | The room |
| --- | ---: | --- |
| `HOME_DRILL.answersBy` | 14 | under the title: 248 px of Inter 500 13 px holds 38, part 3's kind of run has 21 of them and the dot 3 |
| `HOME_DRILL.listening` | 33 | one line beside "Hear it again": 214.5 px of Inter 500 13 px |
| `HOME_DRILL.useTap` | 47 | a row of its own: 348 px of Inter 400 15 px |
| `PULL_DRILL.alone` | 12 | one line of a pad: 136.1 px of Inter 600 23 px |
| `EAR_TENDENCY.leaning`, `.atRest` | 30, 26 | a caption under a pan, 140 px of Inter 600 13 px: 21 drawn |
| `EAR_WILD.homeInTheWild` and the other two | 27 | a tile's name: 236.2 px of Inter 600 17 px |
| `EAR_WILD.key` | 24 | 20 drawn of the timeline's heading |
| `SONG_READING.step` | 35 | the heading beside "100%": 282 px of Inter 500 12 px holds 47, the heading's own words 12 |
| `FIELD_BOOK.name`, `.underTitle` | 28, 38 | 245.9 px of Inter 600 17 px; 248 px of Inter 500 13 px |
| `FIELD_BOOK.key`, `.keyReading` | 24 | the chip's two words together: 322 px, 49 drawn |
| `FIELD_BOOK.landingsTile`, `.phrasesTile`, `.rootMotionsTile`, `.noneTile`, `.unreadTile` | 31, 31, 31, 30, 34 | a tile's line: 239.3 px of Inter 500 14 px, 34 drawn |
| `FIELD_BOOK.rated`, `.unrated` | 16, 12 | 12 of those 34 |
| `LIT_BEAM.pan` | 14 | 94 px of Inter 600 13 px |
| `LIT_PROBE.home` | 7 | 40 px of Inter 500 11 px |
| `LIT_FIELD_BOOK.reading`, `.read`, `.notRead`, `.withLength`, `.row`, `.noRootMotions` | 18, 31, 46, 20, 50, 54 | one line of the sheet: 326 px of Inter 500 12 px, 54 drawn |

Gravity, the three wild drills, the refused microphone and the phrase answers have none: Merc's bubble, the
"?" sheet, a note and the plate's lines wrap, and the rest is said by a screen reader. `{n}` draws two digits
at the most, since a song gives a drill 24 questions and no more.

## Builds, chunk lists, sizes

Three builds of the branch, each with `assert-bundle.mjs` on it (`logs/final/`, copies in `bundles/`). They
were made on cdc569a85; the head's code is the same (see "Pin tests").

| Build | Build | Assert |
| --- | --- | --- |
| store contents | exit 0 | exit 0 |
| all contents (`MERCURYPITCH_CONTENTS=all`) | exit 0 | exit 0 |
| store contents with `MERCURYPITCH_OFF=EAR_LAB_WITH_MERC` | exit 0 | exit 1, on a selector of main's (below) |

The other four (without Cloud, the two store binaries, the web's `build:e2e`) are the pull request's: this part
adds no Cloud sentence, raises no ceiling, and changes none of `vite.config.ts`, `store-contents.mjs`,
`assert-bundle.mjs` and `cloud-words.mjs`. On the web its files are in the app's main chunk (4,507 KB of 5,400 on
the pages that load it), and no page reaches one of them without that chunk: checked in main's web build, page
by page, so the small pages that stand 1 KB under their budget cannot grow by it.

**The room switched off.** The microphone's sentence rides the switch with no help: neither 'The microphone is
off for Mercury Pitch, so nothing started.' nor `i18n:ear-mic-refused` is in that build, the browser's line is, and
the three lit modules are gone with the room. So `KARAOKE_STAGE_2` in `vite.config.ts` needed no entry (your
decision 6). Its assert still ends 1, on one mark: `data-merc-room` in the main stylesheet, from
`src/features/ear-lab/EarRoomShell.module.css:55` (`.shell:has([data-merc-room])`), which is on main and which
this branch does not touch. I looked for the other ten marks filed under the switch one by one: none is there.
No build that ships or that the pull request makes has the room off.

**Chunks, against `base/49638d6d6`** (`tools/compare-chunks.py`):

| | store contents | all contents |
| --- | ---: | ---: |
| native main chunk (`index.js`) | 4,572,870 to 4,582,116 (+9,246) | 4,579,794 to 4,589,102 (+9,308) |
| Merc's room (`entry.js`) | 201,370 to 202,999 (+1,629) | the same |
| files | 276 to 275 | 280 to 279 |

- Of the main chunk's 9,246 bytes, 1,969 are #1569's Spanish loaders and 1,084 are the room kit's words
  (`room-kit.messages.js`), a chunk of their own before: `HomeDrill` reads `ROOM_KIT.openSettings`, and the Ear Lab
  is in the main chunk on a phone. That is the one file that is gone, and the package is no larger for it. The
  rest, about 6 KB, is this part's (`tools/own-bytes.cjs`, file by file).
- The other files that changed size (rooms by 40 to 44 bytes, `i18n-es.js`, the account's) follow from that chunk
  and from #1569 and #1570. `tools/literals-diff.mjs` lists each string the main chunk and the room lost or gained:
  every one lost is a piece of a sentence that is now whole.

## Screenshots

`tools/shots-fn.mjs` walks 49 states of the seven screens in a served bundle, at 390 by 844, with one clock, one
microphone and one run of random numbers; it logs every word drawn, said, titled and valued beside each shot.
Requests to another host were refused (`api-dev.mercurypitch.com`, nothing else asked for).

| Shots | Result |
| --- | --- |
| Phone, main's store build (`shots/base-store`) against this branch's (`shots/mine-store`) | 48 of 48 identical, pixel for pixel |
| The same, the words of 49 states | 49 of 49 the same |
| 1024 by 1366, where the console draws its notes (`shots/base-wide`, `shots/mine-wide`) | 10 of 10 identical, and their words |

One shot needed a second look: `home-skipped` drew another question (Sol where main's run had Mi). The draw is not
steady under load: main's own build gave Mi once and Sol once more, and its Sol is this branch's to the pixel.

## Gates, on the final tree

`logs/gates/`: a log for each, and `exit-codes.txt`. Those marked * ran on cdc569a85, which has the head's code (one
comment and one test differ, see "Pin tests"); the changed test has run again since, in the related tests.

| Gate | Exit | |
| --- | ---: | --- |
| root `pnpm check` (in parts) | 0 | and the tree was clean after its `--fix` |
| root `pnpm run metrics:check` | 0 | no regressions, 38 cycles at the most (the baseline) |
| `node scripts/gen-agent-index.mjs --check` | 0 | |
| `node scripts/i18n-english-diff.mjs origin/main HEAD` | **1** | one string, "root motions", as decided |
| `git diff --check origin/main...HEAD` | 0 | |
| `pnpm pr:validate` | 0 | 42 files formatted, 40 linted, one warning that was there before |
| `npx vitest related --run` over the changed files | 0 | 75 files, 615 tests |
| `npx vitest run src/lib/i18n` * | 0 | 9 files, 145 tests |
| the tests that read sources as text, and `catalogs.test.ts` * | 0 | 10 files, 221 tests |
| `pnpm run test:scripts` * | 0 | 410 tests |
| `apps/mercurypitch`: `pnpm check` | 0 | |
| `apps/mercurypitch`: `npx vitest run` | 0 | 3,329 tests |
| `apps/mercurypitch`: `src/i18n-catalogs.test.ts` alone * | 0 | 4 tests |

The two long test runs were held to two workers (`--maxWorkers=2`), so that they could take the queue's light slot.

## On today's main (049a029a4)

I merged the two trees in memory, and ran the tests and the diff below on the merge with 1c241e1b7 in a scratch
copy; nothing of it is on the branch. #1572 came after that run, and I did not run them again for it: it changes
styles, their tests, two docs and one Spanish line of the stations, and this part's own tests check none of those
(`catalogs.test.ts` does read that line).

- **#1572 and this part's budgets**: its rules for this part's pads (the ladder and Gravity's octave) apply where the console
  is 336 px wide or less. At 390 px it is 358, so the budgets, measured at 390, and the shots stand as they are.
- **Conflicts** with 049a029a4: `docs/agent/INDEX.md` alone, to be regenerated. `MISTAKES.md`,
  `identification-drill.messages.ts` and `lit-chain.messages.ts` merge by themselves.
- **My tests there**: 7 files, 92 tests, all pass (`logs/merged-mine.log`: the pins, the languages walk,
  `degree-words`, `catalogs`). The walk chooses Spanish and loads no catalog, so that only what the language's rules
  change is new in it. **With main's Spanish loaded it passes as well** (`logs/merged-loaded.log`, 15 tests and
  one that checks the Spanish is there): your two translated parts say no syllable on these screens.
- **The English diff** of the merge against 1c241e1b7: exit 1, the same one string (`logs/merged-english-diff.log`).
- **When this part's Spanish lands**: the walk loads no catalog, so the loaders in these thirteen modules change
  nothing in it. Whoever loads that catalog in the walk on purpose must let the article "La" pass: it counts as a
  syllable there.

## What became of each line parts 1 and 2 left for this part

**Part 1, "What is left for the next part"**

| Their line | What became of it |
| --- | --- |
| Gravity glues `listWords(labels, 'or')` into its prompt and `countWord(labels.length)` into "Which of the two was that?" | Done: `GRAVITY_DRILL.promptOf` takes the list as a value; `questionOf` is a `select` over 2 to 11 beside `questionOfMany` in digits. **`countWord` and `COUNT_WORDS` stay**: The Chart (part 5) is their last reader, and the comment in `subsets.ts` says so |
| The Pull's names open lower case: it must give `revealTitle` | Done: `alone` and `aloneLeaning` beside `inLine` and `inLineLeaning`, the same cases |
| Echo in the Wild's `slipNote` stays in English | It does (`WildEchoDrill.tsx:259`): the older bench alone draws it |
| Its missed phrase is saved text | Untouched, and pinned before the move. `nameOf` has a message for "nothing the mic could hear" and the language's degrees for the rest |
| A room at rest stands for the Field Book's three, a sung Home or Gravity with the microphone's prompt up, and after a refusal | Every line drawn there moved: the three prompts, `singNote`, `micWaiting`, the refused line and its two links, `echoSingNote` |
| A room wider than 860 px draws the console's notes; Home and Echo in the Wild have their own | Both moved, and shot at 1024 px |
| Every station that asks a set joins `subsetLine` and `subsetRatingLine` with a space | Left as it is: two whole sentences |

**Part 2**

| Their line | What became of it |
| --- | --- |
| `wild.ts:384`: `wildDrill()` spreads its base drill | Done: built field by field, the name a getter over a message. Case 19 of the mutation proof is a drill named once, as the module loads |
| The drill views pass their own `title` literals | Done for all six: the catalogue's names, and `drill.name` for the three wild drills. None of them has a `unitShort` |
| "Your question: a degree and its syllable", kind 1 (both in one string) | `HomeDrill` verdicts and `LitProbe`'s name read `degreeInFull`; the lesson's set and `WildHomeDrill` read `numberInFull`; the plate reads `numberAndSyllable` |
| Kind 2 (the syllable under its number) | `HomeDrill`, `WildHomeDrill` and `WildBasslineDrill` read `syllableUnder`; the orb draws its second line only where `degreesBySyllable()` |
| Kind 3 (the syllable alone) | `HomeDrill`'s Compare and `LitProbe`'s rows read `degreeWord`; `LitChain`, `PhraseConsole` and `tendency.ts` read `scaleDegreeWord`; `WildEchoDrill` reads `songDegreeWord` and `songPhraseWords`. `wild.ts`'s bank names stay syllables, as the record keeps them |
| The rest of that list | Not this part's: `report-data.ts` (part 4), `EchoDrill` and `SpanDrill` (part 7), `TuningFork` and `BeadChain` (the older bench) |

## Decisions where the brief left a choice

1. **The Field Book's name has a second message, and I could not avoid it.** `EAR_STATIONS.fieldBook` and
   `.theFieldBook` have the same words, but `fold.test.ts` lets no file outside `merc/` import from it, and
   `FieldBookView.tsx` is outside. So `FIELD_BOOK.name` and `.underTitle` exist, with a note that points at the
   other. Making them one would move two keys out of a module that is on main and already has its Spanish;
   `MercBench` could read `FIELD_BOOK` instead when part 4 touches it, if you want one.
2. **A tile's line is one plural per drill**, and the sentence with three counts takes each counted noun whole
   from `SONG_READING`: the layer's `plural` has one count, and a language needs each noun beside its number.
3. **Why a song was not read is kept as a reason, not a sentence**, so that it follows the language.
4. **The phrase answers have a module of their own**, named for what Echo, Span and Echo in the Wild share
   (`phrase-answer.messages.ts`), so that part 7 reads them and writes none.
5. **A prop that chooses between two messages calls a function in the component** (`answerHint()`), because
   the Solid compiler makes a memo for each read of an inline choice. In MISTAKES, and below.
6. **The older bench's text for a refused microphone was not moved** with its fellow, though it stands in the
   same expression: no build draws it (your decision 1).

## For the Spanish glossary

Measured in the real slots (`tools/glossary-check.mjs`, `logs/glossary-check.log`), beside the Ear Lab's Spanish
of parts 1 and 2, which I read before it was merged (#1571).

**What the glossary has all fits**: "El cuaderno de campo" (182.8 of 245.9 px), "Tonalidad" beside "C# menor"
(126.3 of 322), "índice 1012" (11 of 12 characters), "La primera" and "La segunda" on The Pull's pads (128.3 of
136.1 px, the tightest), "casa" under the column.

**No row, and each needs one:**

- **"Home / Echo / Bassline in the Wild"**: 27 characters at the most, 236.2 px. The station Wild is
  "Canciones", so the pattern matters: "Línea de bajo en las canciones" is 30 and too wide (250.6 px); "… en tu
  canción" is 27 and fits (224.1).
- **landings, phrases, root motions** (a tile's line and the timeline's rows): "24 movimientos del bajo · índice
  1012" is 37 for 34 and too wide (248.5 of 239.3 px); "24 movimientos · índice 1012" fits.
- **"leans harder", "leaning to", "at rest"** (The Pull, on almost every line it has).
- **"unrated"**: 12 characters.
- **"sung answers" and "tapped answers"** after the kind of run: 14 characters, and only while part 3's kind of
  run keeps to its 21. "respuestas cantadas" is 19.
- "Mic mode" (answering by voice), "the Column" (the Mercury Index's), "the yardsticks", "guess floor".

**For the translator of `pull-drill` and `tendency`**: in Spanish the degree is a bare number, so the line reads
"7 leaning to 8". The notes say that no article and no ending may lean on it.

## Noticed and left alone

- **English wording kept to the letter**: "1 landings", "1 phrases" and "1 root motions" in English (each is a
  `plural` with `other` alone; add `one` when the English may change), and "Yes. Iv." in Bassline in the Wild,
  where part 1's shell writes a name that stands alone with a capital and the name is a Roman numeral in small
  letters.
- **What the browser says of a failed load is shown as it came**: with the vocal refused, the page says "Failed to
  fetch" twice, in Merc's bubble and in the console, in English in every language. It was so before. A sentence
  of ours would be better; it changes what a singer reads, so it is not in this move.
- **The refused microphone of Echo in the Wild is said to nobody**: the run starts at once on the pads, and the
  warning stands in the console at rest, which is gone by then (`PHRASE_ANSWER.micRefused`). Echo and Span have the
  same code.
- **In Spanish the ladder's top pad says 1′** (`PhraseConsole.tsx`, a key's label) while the strip says 8 on the
  bench and 1 in the Field Book, as your rule for the tonic above asks. A screen reader has part 1's `topRung`
  sentence for it.
- **`useLastCall` keeps a verdict's line as text** at the moment of the verdict. The language cannot be changed
  inside a room, so nothing shows it.
- `wild-store.ts` has one `solid/reactivity` ESLint warning that was there before.
- **`EarRoomShell.module.css:55` keeps `[data-merc-room]` in a build without the room** (see "Builds"), so that
  build's assert ends 1 on main too. The rule belongs in the room's own stylesheet, if anyone ever ships such a build.
- **The first `vitest related` on a loaded machine** is known to fail on two tests of other screens (part 2's
  hand-back); #1570 on main gives both the time they need.

## Notes for the next move

In the repository: CONVENTIONS section 9, "A degree of the scale, what the record keeps, and words that ride a
switch.", between part 1's and part 2's blocks as you asked; MISTAKES, "Choose between two messages in a function,
not in the prop", after "Read signals synchronously, before going async".

- **A walk that also asserts what it met** found more than a sweep for English: `function-wild-languages` notes
  each message and each case it reads and compares them with the modules, so a message no state reaches fails the
  test by name instead of passing in silence.
- **`tools/shots-fn.mjs`** walks every state of the Function drills and the Field Book from a served bundle, with
  the words of each state logged beside its shot; `VIEW=1024x1366` for a tablet, `ONLY=a,b` for some steps.
  `tools/pseudo-mine.mjs` and `tools/shot-coverage.mjs` say which of a part's messages the shots drew.
- **A script that edits sources to prove a test can fail** wants a copy of the tree (`git archive HEAD`, the
  worktree's `node_modules` linked in, `server.fs.strict` off in the copy's Vitest config): builds and gates can
  then run beside it. Mine ran in the worktree first, and I started a second copy of it by mistake with an
  argument it did not know. The two wrote over each other; I stopped both, restored the tree from the commit, and
  ran every case from that point again. It now refuses an unknown argument, a second copy and a
  dirty tree. Nothing of it reached a commit.

## What is left for the next part

Nothing of this part's words is left but those listed under "Left in English, on purpose".

**Every part from here on**: a screen writes a degree with `src/lib/ear/degree-words.ts`, never with
`degreeSolfege` or an entry's `solfege`; what the record keeps stays as it is (CONVENTIONS section 9).

**Part 3 (Merc's lines and the day's close), when both are in main**: its branch adds
`owner?: { drill, set }` to `RatingPlate` and `PracticePlate`, and `untouchedSource` for a drill that leaves it out.
`HomeDrill`'s `plate()` must then hand `owner` (`{ drill: copy.rates, set: set.whole !== undefined }` for a tapped
run); whichever of us rebases second does it. Its budget of 21 for the kind of run and my 14 for the words after it
share one line of 38: neither may grow alone.

**Part 4 (Merc's bench, drill room, plates and report)**: `merc/StationSheet.tsx:282` writes "The Field Book" under each
song: `EAR_STATIONS.fieldBook` has the word. `report-data.ts:83, 85, 86` write "Mi (3)" and "Mi": read
`degreeInFull` and `degreeWord`. `HomeDrill` hands its plate no `rightWord`, so the plate's own default
stands for Home and Gravity, sung runs included.

**Part 5 (Time)**: The Chart is the last reader of `countWord` and `COUNT_WORDS`; they go with it.

**Part 7 (Resolution and Shape)**
- `PHRASE_ANSWER` has every line Echo and Span share with Echo in the Wild, key by key: `sing`, `tap`, `ladder`,
  `waiting`, `waitingNote`, `close`, `closeNote`, `judged`, `judgedNote`, `nothingHeard`, `micRefused`. Their
  notes at rest differ and are theirs.
- `NOTHING_HEARD` (`phrase.ts`) is the text the record keeps: Echo saves it at `EchoDrill.tsx:202`. Its `nameOf`
  needs the saved syllables read back into degrees, as `degreesOfSolfege` in `wild.ts` does for a song's key; the
  major scale's own, with the tonic above as `Do′`, is not written yet.
- Echo and Span choose `answerHint` in the prop (`EchoDrill.tsx:292`, `SpanDrill.tsx:277`): a function each.
- `phraseWords(degrees)` for `ECHO_BANK[].name` and Span's three lines (348, 353, 355).

**Part 8 (Color)**
- `DeskView.tsx:56` writes `opening the ${detail}` and "opening the stems" for the same reading: read
  `SONG_READING.step`, through `readingStep` in `wild-store.ts` or as it does. Lines 122 to 125 write `rating n`
  and "unrated": read `FIELD_BOOK.rated` and `.unrated`. `readingErrorWords` has the reasons a song was not read.
- `LitOrbs`' name to a screen reader is part 8's; `WildBasslineDrill` hands it `rootMoveWords`.
- `measures` as `'{faculty} · …'` reading `EAR_DRILLS.faculty…` is the shape for parts 5, 7 and 8.

## Housekeeping

- Nothing of mine is running: the preview servers on 5465, 5466 and 5467 were stopped by their PIDs, and no job is
  in the queue. The two scratch copies of the sources are deleted.
- `apps/mercurypitch/dist` in the worktree holds the build with the room switched off. Build again before you serve
  it; the store's and the all-contents bundle are in `bundles/`.
- The working tree is clean. `merc/room.module.css` and `bench.module.css` were not touched, nor any other stylesheet.
