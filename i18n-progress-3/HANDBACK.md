# Phase 4e, progress part 3: the moment and its share card: hand-back

Branch `feat/native-v1-i18n-progress-3`, worktree
`/home/user/wt/i18n-progress-3`, on origin/main **db01a7400 (#1584)**.
Head **b97280e94**, eight commits. Not pushed. aetheris007 is author and
committer of every commit; no trailers.

Paths that are not in the repository are under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-progress-3/`.

**Done.** The English of this part's four files is messages now: 98 keys, 115
strings, in four new modules. Every string is the same to the letter, and the
card is the same to the pixel. The pins hold it, before the move and after, the
walks find nothing left in plain English, both of my builds pass their asserts,
and 338 pictures of my build match main's. The store's main chunk grows by 2,057
bytes. Three gates ended 1, none for a fault in the change: the English diff, as
expected; a test that ran out of time while the machine was loaded and passes
alone; and the quick metrics, which end 1 for the four counts they do not
measure (Gates).

**Five things to know before you merge:**

1. **The English diff ends 1**, for four words that the old code put together as
   it ran: "Bronze", "Silver", "Gold", "Platinum". Each has its pin (The English
   diff).
2. **No key of a module on main was added, changed or removed.** The Spanish to
   write is the four new modules. Six coverage labels need a capital in it (next
   section).
3. **Keep these modules' Spanish together.** The card already reads two modules
   that have Spanish (`PROGRESS_RECORD.markKind` and `leagueWeek`,
   `RUN_KIND_WORDS.run`). Until the four have theirs, a card made in Spanish
   would say "Insignia" over "earned milestone". Only the all-contents build
   can be set to Spanish; the store's offers English.
4. **The card's day stays "Aug 9, 2026" in English on every phone**, also one set
   to British English. Other languages take `formatDate` (Decisions, 1).
5. **The builds and the pictures were made on `af0393026`, on 0214d9638**, before
   I rebased onto db01a7400 (#1584). What my branch changes is the same since,
   but for three comments, in the notes of `progress-moment`, `progress-share`
   and `progress-coverage.messages.ts`, and the generated INDEX.md, the only file
   of mine that main touched between the two.

## The keys whose Spanish needs a capital

`src/features/progress/progress-coverage.messages.ts` (`PROGRESS_COVERAGE`). The
code writes them into `PROGRESS_STATUS.partial` and `partialTwo`, each at the
start of a sentence in the Spanish that is on main ("{what}. Se sigue mostrando
...", "{first}. {second}. ..."):

| Key | English |
| --- | --- |
| `sessionsUnavailable` | Scored session history unavailable |
| `weeks` | 13 calendar weeks |
| `voiceprintsUnavailable` | Voiceprint history unavailable |
| `activityUnavailable` | Account activity unavailable |
| `marksUnavailable` | Earned marks unavailable |
| `minutesNotShown` | Practice minutes not shown |

`weeks` is not a failure, and the line names it all the same (Noticed, 3). The
other four keys open a line at the foot of the page, so they take a capital too:
`sessions`, `sessionsLatestOf`, `sessionsLatest`, `sessionsSource`. None takes a
full stop but the last, a sentence of its own. The module's note says all this.

The four labels that `NAMES` held in `progress-page-pseudo.test.tsx` are off it,
and part 1's list of them (`READ` in `progress-record-pseudo.test.ts`) is gone.

## Commits, oldest first

| Commit | Subject | Files | Lines |
| --- | --- | ---: | ---: |
| `ae7a3e940` | test(progress): Pin the moment and its share card in English | 6 | +1505 -0 |
| `031ed62c9` | refactor(progress): Take the share card's words out of its renderer | 2 | +158 -127 |
| `1a9dc3a35` | feat(i18n): Move the share card's own words into messages | 3 | +84 -47 |
| `9e9972ba2` | feat(i18n): Move the share sheet and the card's figures into messages | 3 | +309 -115 |
| `fe7611c56` | feat(i18n): Move the moment's claims and the record's coverage into messages | 8 | +328 -104 |
| `029cd0561` | test(i18n): Walk the moment and its share card in the pseudo-language | 3 | +543 -1 |
| `a01a37dd0` | feat(i18n): Budget the share card's lines and the share sheet's slots | 3 | +141 -1 |
| `b97280e94` | docs(i18n): Note what the share card's move taught | 3 | +30 -2 |

26 files, +3057 -356: 23 files of code and tests, 3 of docs.

## What moved, file by file

| Module | Keys | Strings | Holds |
| --- | ---: | ---: | --- |
| `share-card.messages.ts` (`SHARE_CARD`, `i18n:progress-card`) | 8 | 11 | what the card and its export say of themselves |
| `progress-share.messages.ts` (`PROGRESS_SHARE`, `i18n:progress-share`) | 56 | 69 | the sheet, and the words under the card's figures |
| `progress-moment.messages.ts` (`PROGRESS_MOMENT`, `i18n:progress-moment`) | 24 | 25 | what is claimed of a moment and the line under it, and the league's moment |
| `progress-coverage.messages.ts` (`PROGRESS_COVERAGE`, `i18n:progress-coverage`) | 10 | 10 | how much of the record could be read |

All in `src/features/progress/`. A `select`'s cases are counted one by one. No
id begins with `i18n:league`.

- **`share-card.ts`** (798 lines to 683). Its status table, the alt text and the
  payload's types went to a new `share-card-content.ts` first, in a commit of
  their own with the code as it was (`031ed62c9`). The types went with them so
  that the two files do not import each other: the metrics count a cycle of
  types too.
- **`ProgressShareStudio.tsx`**: every word of the sheet. The three frames are
  getters. The preview's size is one message with its two figures in slots
  (`withSlots`); it was three texts.
- **`progress-share-model.ts`**: the words under the figures, the tiers, the two
  captions, the two dates. `SOURCE_LABELS` is gone for `RUN_KIND_WORDS.run`.
  "Badge", "Achievement" and "Week of {date}" are part 1's messages
  (`PROGRESS_RECORD.markKind`, `leagueWeek`), the same words.
- **`model.ts`**: the claims, their lines and the coverage labels. The model is
  built once and kept, so each is a getter. `rankMoments` copied a moment with a
  spread, which would have read them once: `momentOf` copies the getters.
- **`progress-view-model.ts`**: the six strings of the league's moment.

## The pin tests

Written first (`ae7a3e940`) and not touched since. **110 of 110 pass on that
commit, before anything moved, and on the head**, on an American machine and
on a British one (`LC_ALL`; `tools/pins-four.sh`, `logs/gates/pins-*.log`).

| File | Tests | Holds |
| --- | ---: | --- |
| `progress-moment-english.test.ts` | 34 | the claim and its line for 31 records, and the league's moment on the page |
| `progress-coverage-english.test.ts` | 14 | the foot of the page, the line over a record read in part, and every label by its id |
| `progress-share-english.test.ts` | 35 | the figures, the period and the caption for the same 31 records, and the league's |
| `share-card-english.test.ts` | 14 | what the canvas draws in each shape, the alt text, what is said after an export and what goes out |
| `progress-share-studio-english.test.tsx` | 13 | the sheet in each state, with the real card on a canvas that records |

`progress-moments.fixture.ts` holds the 31 records, by name. The pins and the
walks go over the same ones.

**Existing tests I edited: five.** No English that a screen draws is asserted
differently.

- `apps/mercurypitch/src/shell/progress/progress-page-pseudo.test.tsx`: the four
  coverage labels off `NAMES`.
- `src/features/progress/progress-record-pseudo.test.ts`: its `READ` list is
  gone, for the same reason.
- `src/features/progress/progress-status-pseudo.test.ts`: also asks that no plain
  English is left in the line, since what it names is translated now.
- `src/tests/challenge-period-neutral.test.ts`: two of the new modules are on its
  list of files.
- `src/features/progress/progress-share-model.test.ts`: two tests added for the
  day (Decisions, 1).

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` **exits 1**, as your brief
foresaw. `logs/gates/english-diff.log`:

```
i18n-english-diff: origin/main (forked at db01a7400) to HEAD (b97280e94)
Read 5 changed files at the fork and 10 at the head, and the English of 148 messages modules besides at the head.

Static English that changed. A move keeps each static string exactly as it was:
  only at the head: "Bronze"  src/features/progress/progress-share.messages.ts:122
  only at the head: "Silver"  src/features/progress/progress-share.messages.ts:123
  only at the head: "Gold"  src/features/progress/progress-share.messages.ts:124
  only at the head: "Platinum"  src/features/progress/progress-share.messages.ts:125

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: "Exact PNG preview · {} ×{}{}"  src/features/progress/ProgressShareStudio.tsx:332
  only at the fork: "Handle shown on card{}"  src/features/progress/ProgressShareStudio.tsx:422
  only at the fork: "Latest practice: {}%"  src/features/progress/model.ts:986
  only at the head: "Latest practice: {}"  src/features/progress/progress-moment.messages.ts:62
  only at the head: "Exact PNG preview · {} × {}"  src/features/progress/progress-share.messages.ts:47
  only at the head: "{} st"  src/features/progress/progress-share.messages.ts:137
  only at the head: "{} pts"  src/features/progress/progress-share.messages.ts:138

Strings written a different number of times (one message read in several places is one string):
  "The progress card could not be exported. Please try again.": 2 at the fork, 1 at the head
  "My Mercury Pitch progress": 2 at the fork, 1 at the head
  "One moment from my practice (mercurypitch.com/progress)": 2 at the fork, 1 at the head
  "Try again": 1 at the fork, 2 at the head
  "League": 2 at the fork, 1 at the head

i18n-english-diff: the static English changed (0 strings only at the fork, 4 only at the head).
```

**The four static strings.** The fork built them when it ran:

| Listed | Built on the fork by | Pin, passing before the move |
| --- | --- | --- |
| "Bronze", "Silver", "Gold", "Platinum" (`progress-share.messages.ts:122` to `125`) | `` `${tier[0].toUpperCase()}${tier.slice(1)}` ``, `src/features/progress/progress-share-model.ts:136`, from a badge's `tier` | `progress-share-english.test.ts:36`, `43`, `50` and `57`, one badge of each tier |

**Strings built with values** (seven: three at the fork, four at the head):

| Listed | On the fork | Pin |
| --- | --- | --- |
| "Exact PNG preview · {} ×{}{}" and "Exact PNG preview · {} × {}" | `ProgressShareStudio.tsx:332` | `progress-share-studio-english.test.tsx:131`, and `167` to `169` for the three shapes |
| "Handle shown on card{}" | `ProgressShareStudio.tsx:422`: the field stood in the same element. The words are a static string now | the same file, `186` |
| "Latest practice: {}%" and "Latest practice: {}" | `model.ts:986`: the "%" is part of the value now | `progress-moment-english.test.ts:75` |
| "{} st", "{} pts" | `progress-share-model.ts:187` to `197`: a suffix glued to the figure | `progress-share-english.test.ts:87`, `94`, `115` and `101`, `108`, `116`, `117` |

**Strings written a different number of times** (five):

| Listed | Pin |
| --- | --- |
| "The progress card could not be exported. Please try again.", 2 to 1 | `progress-share-studio-english.test.tsx:274`, `share-card-english.test.ts:195` |
| "My Mercury Pitch progress", 2 to 1 | the same two files, `299` and `144` |
| "One moment from my practice (mercurypitch.com/progress)", 2 to 1 | the same two files, `289` and `145` |
| "Try again", 1 to 2 | the studio's file, `261` and `276`: after a closed share sheet, and after a failure |
| "League", 2 to 1 | `progress-moment-english.test.ts:117`, `127` and `149` |

The script passed no phrase by the rule of one or two words.

## The pseudo-language walk (`029cd0561`)

81 tests in two files.

- `progress-moment-pseudo.test.ts` (38): each record's model is built in English
  and then read with the app in `en-XA`, as it is when a singer changes the
  language with the page already read. Also the league's moment, and the record's
  parts read whole, read in part and not read at all.
- `progress-share-pseudo.test.tsx` (43): the sheet opened in English and turned
  while it is open, in each of its states, with the real card on a canvas that
  records; then the figures of every moment made in `en-XA`.
- **Both are held to their whole modules** (`noteAsked`, `neverAsked`): every
  message of the four, and each case of a `select`, was asked for.
- What stays in English is named there: names of runs, marks and singers, note
  names, days, `mercurypitch.com/progress`, and what no screen draws.

**25 mutants, 25 caught** (`tools/mutants.py`, `logs/mutants-final.log`): words
put back into the code, a model that reads its words once, a getter lost in a
copy, a message that nothing asks for, and the two ways to get the card's day
wrong.

## Budgets, and how they were measured

**The card** has no layout to help it: it wraps its own lines and ends the last
in "..." when there are more words. So its room was drawn, not worked out. The
app's own renderer, in the served page with its fonts, drew natural runs of the
app's Spanish (1,696 lines of the `*.messages.es.ts` files). A length holds when
not one of 3,000 cards of it, 1,000 in each shape, was cut.

| Slot | Font | Holds | One longer |
| --- | --- | ---: | --- |
| The claim, three lines of the feed's 916 px | Outfit 650, 76 px | 54 | 1 to 3 cut |
| Its line, two lines of the story's 904 px | Inter 500, 28 px | 115 | the same |
| The words under a figure, three side by side, two lines | Inter 500, 23 px | 35 | the same |
| The caption over the voice's line, one line | Inter 550, 24 px | 70 | the same |
| The line over the claim, capitals spaced apart | Inter 650, 24 px | 42 | the same |
| The foot: the period, a dot, the singer's handle | Inter 500, 24 px | 71 | the same |
| A figure, of two / of three, before its type shrinks | Outfit 650, 54 to 60 px | 12 / 7 | the same |

A key's budget is its slot's, less what its placeholders draw (their longest in
the app: 18 for a mark, 30 for a run, 21 for a singer, 5 for a score or a change)
and plus how they are written. English and budget:

| Module | Keys (English, budget) |
| --- | --- |
| `SHARE_CARD` | `kicker` 10, 42 |
| `PROGRESS_MOMENT` | `unlocked` 15, 42; `best` 20, 30; `bestBy` 38, 114; `voiceMoved` 21, 54; `rangeBy` 22, `accuracyBy` 12, `steadinessBy` 14, each 35; `streak` 23, 54; `streakLine` 45, 115; `scored` 19, 34; `challengeLine` 30, 115; `cameBack` 13, 54; `cameBackLine` 37, 115; `latest` 24, 54; `latestScored` 26, 58; `voiceSaved` 24, 54; `voiceTwin` 31, 41; `voiceRange` 18, 115 |
| `PROGRESS_SHARE`, on the card | the 23 words under a figure, 25 characters at most, each 35; `tier` 8, 12; `semitones` 6, 8; `points` 7, 8; `contour` 48, 70; `dates` 19, 28 |

**The sheet**, at 390 x 844 in main's store build. Each budget was then drawn in
its slot 200 times at its full length, the texts of one row together: all stood,
and one or two characters more did not. (`previewAgain` alone is worked out, from
its room and its font.) A figure's words of 35 stand beside their figure there
too.

| Slot | Font | Room | Key (English, budget) |
| --- | --- | ---: | --- |
| Over the title | Inter 720, 10.24 px, spaced | 290.6 px | `studio` 21, 34 |
| The title, two lines | Outfit 610, 21.6 px | 290.6 px | `title` 32, 50 |
| The button under a picture that failed | Inter 400, 16 px | 204.6 px | `previewAgain` 17, 25 |
| A frame, one of three across | Inter 680, 12 px | 97.5 px | `frame` 6, 14 |
| Under it | Inter 520, 9.76 px | 95.2 px | `frameUse` 11, 17 |
| The heading and the word across from it, one row | | 350 px, 16 between | `evidence` 18, 28; `includes` 22, 30; `review` 6, 12 |
| The period and the trace, each beside its value | Inter 400, 10.24 px | 173.3 and 109.7 px | `period` 6, 31; `trace` 11, 19 |
| The foot's two buttons | Inter 680, 11.68 px | 77.8 and 153.3 px | `notNow` 7, 12; `send` 16, 24 |

Without a budget, since they wrap or are only heard: the rest of the sheet, the
status lines, the alt text and all of `PROGRESS_COVERAGE`. The league's words
have none, as they have no slot yet.

**A run's name can be longer than the 30 counted in.** A singer may call a song
anything, and a drill sung in several forms names the one it was. English fits
whole up to "A new best on Exercise: Chord Stacker · Triads and seventh chords"
(65). With ", with inversions" after it the feed's card cuts it today, on main
too, and a run on a few chords by name can be longer still
(`tools/draw-names.mjs`). In Spanish, the shorter `best` and `scored` are, the
more of such a name stands.

## Gates

Logs and codes are in `logs/gates/`. On the rebased tree:

| Gate | Exit | |
| --- | ---: | --- |
| The root's `pnpm run typecheck`, whole | 0 | on the head |
| The app's `tsc --noEmit`, whole | 0 | on the head |
| ESLint and Prettier on every code and test file I changed | 0 | 23 files; Prettier on the two docs too |
| The pins on their own commit, before anything moved, on an American and on a British machine | 0, 0 | 110 tests, 5 files; the same |
| The pins on the head, on both | 0, 0 | 110 tests, 5 files; the same |
| The pins and the walks together | 0 | 191 tests, 7 files |
| `vitest run src/lib/i18n` | 0 | 151 tests, 9 files |
| The app's `src/i18n-catalogs.test.ts` | 0 | 4 tests |
| The app's `src/shell/progress`, `account-fill.test.ts` and `native-assets.test.ts` | 0 | 163 tests, 12 files |
| `vitest related` over my ten code files | 0 | 486 tests, 33 files |
| The tests that read the source as text | 1, then 0 | 132 of 133: `tour-selectors-exist.test.ts` ran out of its 5 seconds on the loaded machine (6.5), and passes alone |
| `pnpm run test:scripts` | 0 | 410 tests |
| The English diff | 1 | as above |
| `gen-agent-index.mjs --check` | 0 |  |
| `bin/layers.mjs` | 0 | 0 new, 0 gone |
| `git diff --check`, each commit | 0 |  |
| `bin/metrics-cheap.mjs --check` | 1 | only for the four counts of complexity and of cycles, which it does not measure: no regression in the others |

**Left to the pull request**, as you said, and not run by me: the root's whole
lint, `metrics:check`, `pr:validate`, the app's whole suite, the whole vitest
suite, and the builds without Cloud, for Android, for iOS and for the web.

What I can say of `metrics:check` without it: size, layering and tests have no
regression (the last row), and my test files have no block that is presence
alone. The metrics' own lint rule over my ten code files counts five functions
over 15 before and after, one of 30 or more where there were three
(`tools/audit-mine.sh`). The cycles I did not measure: the four messages modules
import the layer alone, `share-card-content.ts` its messages alone, and nothing
imports the other way.

## Builds and sizes

Mine, once each, on `af0393026`. Main's side is the shared build of 0214d9638.

| Build of mine | Build | `assert-bundle` | |
| --- | ---: | ---: | --- |
| Store contents | 0 | 0 (85 checks) | the pictures |
| All contents | 0 | 0 (86 checks) | the pseudo-language |

| | Before | After | |
| --- | ---: | ---: | ---: |
| Files, store contents | 275 | 275 | the same names |
| **The main chunk** | 4,592,652 | 4,594,709 | **+2,057 bytes** |
| `ProgressScreen` | 105,207 | 107,569 | +2,362 |
| Every file | | | +4,419 |
| The main chunk, all contents | 4,599,631 | 4,601,695 | +2,064 |
| `ProgressScreen`, all contents | 105,485 | 107,847 | +2,362 |

The chunk lists: `logs/final/store-chunks.txt` and `all-chunks.txt`, beside main's
`chunks.txt` in `base/0214d9638/store` and `all`.

Six other chunks differ by 6 bytes or fewer. `PROGRESS_MOMENT` and
`PROGRESS_COVERAGE` are in the main chunk because `model.ts` is (Noticed, 1).

**The web's first paint** I did not build. No page of the 53 loads any of my ten
code files before its first paint (`tools/static-graph.mjs`, which follows the
static imports), and no `manualChunks` rule names them, so the ceilings of
`mirror.html` and of Drum Night do not move.

## Screenshots

At 390 x 844 (2x), from the store build of each side, over made-up records
answered inside the browser. No request left the machine.

**338 pictures of my build against main's: 0 different**, pixel by pixel, and 280
lists of the words they show, with what a screen reader says, the same line for
line (`tools/compare-shots.py`, `compare-words.py`; `logs/shots-share*-pixels.log`,
`-words.log`).

| Records | Folders in `shots/` | Of the app | Cards |
| --- | --- | ---: | ---: |
| 24, and every state of the sheet | `share-main`, `share-mine` | 115 | 126 |
| Streaks longer than the runs that are loaded, marks or runs that could not be read | `share2-main`, `share2-mine` | 28 | 36 |
| Marks, runs, or voiceprints and minutes that could not be read | `share3-main`, `share3-mine` | 15 | 18 |
| The first two sets in the pseudo-language | `share-pseudo` | 143 | 162 |

- **Of the app**: the whole page for each record, with the line over a record read
  in part and the foot; the sheet of every moment, in two halves; and the sheet's
  states: the singer's name switched on, empty and filled in; the card on its
  way; a preview that failed; an export under way, and shared, closed, saved and
  failed, with the title and the text that go out.
- **Cards**: the canvas itself, 1080 px wide, in the three shapes, with its alt
  text. That is the file a singer sends.
- **103 of the 115 strings are found in the words of these pictures.** Two more are
  on every card and under every preview, where a search misses them: `kicker` is
  drawn in spaced capitals, `previewSize` in three pieces. The other ten: the
  league's nine, and `shareText`, which goes out with a card that claims nothing,
  and none of these records makes one. The pins hold all of them.
- **In the pseudo-language** nothing of mine is left in plain English in 6,424
  lines (`tools/pseudo-left-mine.mjs`): what is left is the made-up names, the
  marks with their descriptions, and "MP". No text of the sheet is cut
  (`tools/clip-share.mjs`: six records, the name on and off; a title squeezed by
  hand is found).
- I looked at 22 of them by eye, 13 in the pseudo-language: `look-cards.png`,
  `look-sheets.png`, `look-parts.png` and `look-states.png` hold them side by side.

## Decisions

1. **The date: `formatDate`, and in English as it was.** `progress-share-model.ts`
   wrote its days with a fixed `'en-US'`. `formatDate` alone would turn "Aug 9,
   2026" into "9 Aug 2026" on a phone set to British English, and `formatDay`
   writes English as `en-GB` everywhere: each changes the English. So `dayOf`
   keeps `'en-US'` where the app speaks English and takes `formatDate` in every
   other language ("9 ago 2026"). **The pins compare the written day**, "Aug 9,
   2026" and "Jun 1, 2026 to Aug 8, 2026", as literals, never a formatter's
   output, and they pass on a British machine. A cleaner form is yours to choose,
   since `src/lib/i18n` is not mine to change: a third argument, `formatDay(date,
   options, english = 'en-GB')`, called here with `'en-US'`.
2. **A tier has a `select` of its own** (`PROGRESS_SHARE.tier`), as your brief
   says. A tier the type does not know drops its figure, where the old code would
   have put a capital on whatever it was.
3. **A moment is a set of getters**, copied with its descriptors. The sheet's
   figures, its days and its caption are not: they are made when the sheet opens,
   as before, and nothing in the app changes the language while it is open.
4. **Signed figures stay code's**: "+3" is written there, and " st" and " pts" are
   messages around it, so that a language may set the unit before or after.
5. **The league's moment moved whole**, with its pin
   (`progress-moment-english.test.ts`, `progress-share-english.test.ts`) and a
   note in both modules that no screen draws it today.
6. **The four modules are four** and not one, by what loads them: the claims and
   the coverage are read by the model, the rest by the screen alone.
7. **Docs, each note beside its topic, none at the end of section 9.**
   CONVENTIONS: code that is built once reads its words in getters, and a copy of
   it keeps them; a day in a fixed `'en-US'`; and a canvas that lays its own
   words out. MISTAKES: a value made in a language belongs before the JSX that
   takes it. INDEX.md is its script's.

## Strings no screen draws

**Left in English where they are** (your decision 4), with how I know:

- **20 of the coverage's strings** in `model.ts` (the plan counted 24; four of
  them are drawn after all, in the line over a record read in part).
  The page reads the labels of `sessions` and `rhythm`, the source line of
  `sessions`, and the label of a part that is unavailable; nothing else reads
  `coverage`:
  "Practice days use the device local date of each scored session."; "Like-for-like
  personal bests"; "A score is compared only with the same source and task
  or song."; "Current streak plus loaded history"; "Loaded session streaks
  only"; "The longest value may predate the loaded session window."; "Latest {n}
  measured voiceprints"; "Latest {n} of {m} measured voiceprints"; "Measured
  voiceprints"; "Growth appears only when both the first and latest metric
  exist."; "Latest {n} account activities"; "Latest {n} of {m} account
  activities"; "Registered-account activity"; "Playlists, karaoke, stems,
  melodies and Ascent acts are not stored while signed out."; "Earned badges and
  achievements"; "Only saved badge and achievement records appear on the
  milestone shelf."; "Measured practice time available"; "Measured time on {a}
  of {b} loaded sessions"; "Every available scored session carries measured
  duration."; "No historical time is estimated or backfilled from streak
  credit.".
- **`emptyMoment()`'s two lines** in `model.ts`: `openShare` refuses an empty
  moment, and the view model writes the page's own.
- **The changes at the edges of a range**, two in `model.ts` ("{±n} semitones at
  the low edge", "... high edge") and two in `progress-share-model.ts` ("low edge
  change", "high edge change"): a voiceprint makes a moment only by a change of 2
  semitones of range, 3 of accuracy or 3 of steadiness
  (`buildVoiceprintGrowth`), and those come first.
- **"Progress card export cancelled."** in `share-card.ts`: the sheet has gone on
  when it comes, and `ThenAndNowPanel.tsx` reads only the outcome.

**Moved, though no screen draws them today**: the league's nine
(`PROGRESS_MOMENT.league` and the five after it, `PROGRESS_SHARE.league`,
`leagueRank`, `leaguePoints`).

**Never messages**: "Mercury" and "Pitch" (the kept name, in two colors), "MP" on
the sheet's mark, `mercurypitch.com/progress` at the card's foot, the file's
name.

## What is left for the next part

Nothing of my four files but what the last section lists. This was the last of
the four parts of Progress.

- **The Spanish** of the four modules, with the capitals above and the findings
  below.
- **Phase 8** (the web's own): `ProgressPage.tsx` and the rest of part 2's list.
  `then-and-now-card.ts` and `ThenAndNowPanel.tsx` (Voice Mirror's card, which
  draws on this renderer and hands it words of its own).
- A later part reads from mine: `share-card.ts` and `share-card-content.ts` are
  the renderer of both cards. A new card hands in its words, and gives them
  budgets from the table above.

## Notes for the next move

- **A spread over a moment reads its words once.** `{ ...moment }` in a model
  that is kept freezes the language it was read in. Look for `...` and
  `Object.assign` over anything you give getters.
- **Run a pin that holds a date on a British machine too**
  (`LC_ALL=en_GB.UTF-8`). Mine held the written day and passed with `formatDate`
  here, where the machine is American. There they failed, and showed that a
  British phone's card would have changed.
- **A canvas can be measured in seconds**: a context that measures with a real one
  and draws nothing took 12 seconds for what real canvases had not done in nine
  minutes (`tools/measure-card.mjs`, `tools/verify-card.mjs`).
- **Draw a budget at its full length before you write it down**, the texts of a
  row together (`tools/fill-sheet.mjs`): several of my first ones did not fit.
- **`tools/shots-share.mjs <base> <out> [locale] [records]`** shares every moment
  of every record and saves the canvas itself, at 1080 px, in the three shapes.

## For phase 6

- `number()`, `percentage()` and `signed()` in `progress-share-model.ts`: a point
  for the decimals, "%" with no space, "+" and "-" in code.
- The same "%" in `model.ts` (`scored`, `latestScored`), and `#{rank}` for a place.
- `toUpperCase()` and the space between letters in `spacedKicker` (`share-card.ts`):
  a language's own rules for capitals.
- The joins: ", " between a voice's changes, ". " in the alt text, "  ·  " at the
  card's foot.
- `dayOf`'s own `Intl` for English (Decisions, 1).
- `BadgeDefinition`'s names in the claims ("First Victory unlocked"), with the
  table by badge id.

## Noticed and left alone

1. **`model.ts` is in the phone's main chunk for one number.**
   `apps/mercurypitch/src/shell/settings/account-fill.ts` imports
   `PROGRESS_SESSION_LIMIT` from it. The
   constant in a file of its own would take the model, and two of my modules, out
   of what every start loads.
2. The alt text has a double full stop: "Your latest challenge attempt.. 82%
   challenge score".
3. "Scored session history unavailable and 13 calendar weeks." counts a label that
   is no failure, as part 2 said. "Practice minutes not shown" is counted the same
   way.
4. English that counts or signs oddly, kept to the letter: "+1 semitones of range",
   "1 attempts in last 7 days", "Latest 1 scored sessions", and "Voiceprint history
   unavailable and Account activity unavailable." with a capital after "and".
5. The card's day is UTC's and the page's is the phone's, so late in the evening
   the two can differ by one. The page writes its day by the phone's region: on a
   British phone "9 Aug" stands beside a card that says "Aug 9, 2026", as before.
6. Two tests fail on a British machine on main too: "keeps the Atlas to one
   normalized 13-week window..." and `instruments.test.tsx` "writes the day in the
   language the app shows". `LC_ALL` beside `NODE_ENV` in `vitest.config.ts` would
   settle them; I did not try.
7. A stored name keeps its English prefix on the card in every language:
   "Challenge: ...", "Legend: ...", "Exercise: ...".

## Findings for the Spanish glossary

**Words beside their budgets.** The Spanish is the glossary's, or what main's
Progress already says. Only the first is too long:

| Key | English | Spanish | Characters | Budget |
| --- | --- | --- | ---: | ---: |
| `PROGRESS_SHARE.pointsOver` | points vs prior best | puntos sobre la mejor marca anterior | 36 | 35: **one too many** |
| | | puntos sobre la anterior | 24 | fits, and stands beside the next |
| `previousBest` | previous comparable best | mejor marca comparable anterior | 31 | 35 |
| `longestLoaded` | longest in loaded history | la más larga del historial cargado | 34 | 35 |
| `returnScore` | return attempt score | puntuación de la ronda de regreso | 33 | 35 |
| `frameUse`, story | Full screen | Pantalla completa | 17 | 17 |
| `send`, generating | Generating card… | Generando la tarjeta… | 21 | 24 |
| `contour`, weekly | Best saved pitch contour for this Legend Attempt | Mejor línea de tono guardada de este intento en Legend | 54 | 70 |
| `PROGRESS_MOMENT.best` | A new best on {name} | Nueva mejor marca en {name} | 27 | 30 |
| `voiceTwin` | You share a range with {singer} | Compartes rango con {singer} | 28 | 41 |

**"{name} unlocked"** (`PROGRESS_MOMENT.unlocked`) names a badge, feminine in
Spanish, or an achievement, masculine, and `desbloque*` is banned. The
glossary's noun for the two gives "Distinción conseguida: {name}", 29 of 42;
"Has conseguido {name}" agrees with both as well.

**"attempt" is a run here**, but for `challengeLine`'s weekly case and
`contour`'s: `ronda` by the glossary, since `intento` is Legend's.

**Terms these four modules repeat that have no row:**

- the share card, and "a Pressing", what the sheet calls it while it is drawn:
  "Developing your Pressing…" plays on a photograph and a record;
- a moment (main's Spanish says `momento`), its claim, "evidence";
- a frame, and its three names (Feed, Story, Square); handle; share sheet;
  preview;
- pitch contour and voice trace, one thing (main says `línea de tono`);
- the gap between two practices (main says `pausa` and `Tiempo sin practicar`);
- the abbreviations "st" for semitones and "pts" for points, 8 characters each
  with the figure in them.
