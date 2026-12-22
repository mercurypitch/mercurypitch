# Phase 4e, progress part 1: the Progress record's words: hand-back

Branch `feat/native-v1-i18n-progress-1`, worktree
`/home/user/wt/i18n-progress-1`, on origin/main **f5a0b577f** (#1559).
Head **70da99724**. Not pushed. aetheris007 is author and committer of
every commit; no trailers. Main has moved twice since, to dee11435f, on none of
my files; I did not rebase for it, as you said.

Paths that are not in the repository are under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-progress-1/`. In their names:

- `base2` is main at 526022e91, and `final` my head on it, 233deacbf;
- `head2` is the head as it stands, rebased onto f5a0b577f (Ear Lab part 1);
- `base-store` is an older base (76c7ceab0) that only the budgets were measured
  in. Its English is the same.

**The rebase changed no file of mine but the docs.** `git range-diff` calls
seven of the eight commits identical. The eighth met Ear Lab's note at the end
of CONVENTIONS section 9: both stand, main's first. MISTAKES.md had no
conflict (I add nothing there), and INDEX.md is regenerated.

**Done.** The English of the Progress record's three files is messages now:
132 keys, 228 strings, in two modules. Every string is the same to the letter.
The English diff holds, with a pin behind each of the 59 strings it lists, and
42 of 42 pictures of the phone's page are pixel-identical. Every gate passes
but for one test that timed out under load and passes on its own (Gates). The
web was not built with this change (Builds and sizes).

## Commits, oldest first

| Commit | Subject | Files | Lines |
| --- | --- | ---: | ---: |
| `4dc2f78e0` | test(i18n): Pin the Progress record's English before it moves | 3 | +1296 -0 |
| `50b55a121` | test(i18n): Pin the badge tiers as both cabinets draw them | 3 | +114 -0 |
| `ef3d895f9` | feat(i18n): Name the four kinds of run in messages | 2 | +98 -12 |
| `9f01eab6d` | feat(i18n): Move the Progress record's words into messages | 4 | +731 -274 |
| `f917e0e7c` | feat(i18n): Read a fallback phrase, a counted noun and a drawn id in the English diff | 3 | +433 -30 |
| `c9010e9e3` | test(i18n): Walk the Progress record in the pseudo-language | 1 | +478 -0 |
| `2767ec7a3` | feat(i18n): Budget the Progress record's tight slots | 2 | +117 -1 |
| `70da99724` | docs(i18n): How a later part reads the four kinds of run | 2 | +42 -1 |

## What moved, file by file

Two new modules, 132 keys and 228 English strings (a plural's forms and a
select's cases counted one by one):

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/features/progress/progress-record.messages.ts` (`PROGRESS_RECORD`, `i18n:progress-record`) | 128 | 212 |
| `src/features/progress/run-kinds.messages.ts` (`RUN_KIND_WORDS`, `i18n:run-kinds`) | 4 | 16 |

- **`progress-view-model.ts`** (1,165 lines before, 1,159 after): every string
  the file writes, but the seven of the league moment (see "Strings no screen
  draws"). The glue helper `plural(count, noun)` and
  `points()` are gone. `tenths()` keeps their rounding, in code. `PLACES`
  maps a place to its route, so "Open Singing" and the seven like it are one
  `select`.
- **`cabinet-view.ts`**: `ACHIEVEMENT_SHELVES` keeps its shape with getters;
  the badge tiles, the goals' points and the one sentence at the top.
- **`run-kinds.ts`**: `RUN_KINDS` keeps its shape with getters. `label` reads
  `RUN_KIND_WORDS.pill`, `blurb` reads `RUN_KIND_WORDS.blurb`.

**The four kinds of run**, as parts 2 and 3 read them (CONVENTIONS says the
same):

| Call | practice | exercise | challenge | weekly | Where |
| --- | --- | --- | --- | --- | --- |
| `RUN_KIND_WORDS.pill(kind)` | Practice | Exercise | Challenge | Weekly | beside a count, over what the kind is |
| `RUN_KIND_WORDS.run(kind)` | Practice | Exercise | Challenge | Legend Attempt | what one run was |
| `RUN_KIND_WORDS.group(kind)` | Singing | Exercises | Challenges | Legend Attempt | the runs of a kind together |
| `RUN_KIND_WORDS.blurb(kind)` | a sentence each | | | | what the kind is |

`runKindOf(source)` first, for a stored `source` that may be missing. `run` is
defined here and read by nobody yet: the phone's `sourceWord` (part 2) and the
share card's `SOURCE_LABELS` (part 3) say those same four words today.

## The pin tests

All passed on the code before the move, and none has changed since its own
commit (`git diff <pin commit> HEAD -- <pin files>` is empty).

- `src/features/progress/progress-record-english.test.ts`: the moments, the
  weeks, the rhythm, the threads, the voice, the paths, the milestones, the
  league, the history, the coverage and the period. Each count is pinned at 0,
  1 and 2, or at what the page says in place of a zero (no thread, no path, a
  quiet week); a difference also at -1, 0.5 and 1.5.
- `src/features/progress/cabinet-view-english.test.ts`: the shelves, a badge,
  a goal, the one sentence with and without "under way".
- `src/features/progress/run-kinds-english.test.ts`: the kinds' names and
  blurbs.
- **The four tiers as each cabinet draws them** (your message on rule 3), in a
  commit of their own, run on the unmoved code first:
  - web, `src/features/progress/cabinet-tiers-english.test.tsx`: "the web
    cabinet's badges > draws each tier beside the name of its badge";
  - phone, `apps/mercurypitch/src/shell/progress/cabinet-tiers-english.test.tsx`:
    "the phone cabinet's badges > draws each tier under the name of its badge".

  Both render bronze, silver, gold and platinum from
  `cabinet-tiers.fixture.ts`. Below the screens, "names a badge's %s tier by
  its word" (`progress-record-english.test.ts`) and "names a %s badge by its
  tier" (`cabinet-view-english.test.ts`) hold the same words in the views.

**Existing tests I edited: two. No assertion in them changed.**

- `src/tests/challenge-period-neutral.test.ts`: my two modules joined its list
  of files, because the words it checks for "weekly legend" moved there. It
  still bites: with the phrase put into either module it finds it.
- `scripts/i18n-english-diff.test.mjs`: 11 tests for the script's three rules,
  and three lines of its `side()` helper, which now also hands on what a file
  holds (rule 1 reads it).

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` exits 0:

```
i18n-english-diff: origin/main (forked at f5a0b577f) to HEAD (70da99724)
Read 3 changed files at the fork and 5 at the head, and the English of 90 messages modules besides at the head.

Static English: the same on both sides (131 strings), but for the strings one side builds with values, listed below.

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: ", {} under way"  src/features/progress/cabinet-view.ts:128
  only at the fork: "{} of {} badges and {} of {} achievements earned{}."  src/features/progress/cabinet-view.ts:129
  only at the fork: "You kept a {} practice streak."  src/features/progress/progress-view-model.ts:297
  only at the fork: "{} active week"  src/features/progress/progress-view-model.ts:660
  only at the fork: "{} active weeks"  src/features/progress/progress-view-model.ts:660
  only at the fork: "{} in view."  src/features/progress/progress-view-model.ts:660
  only at the fork: "The latest score is {} above the previous comparable best."  src/features/progress/progress-view-model.ts:732
  only at the fork: "{} were recorded for the same exercise or song."  src/features/progress/progress-view-model.ts:733
  only at the fork: "{} in this view"  src/features/progress/progress-view-model.ts:868
  only at the fork: "{} is your most recent recorded path act."  src/features/progress/progress-view-model.ts:920
  only at the fork: "{} appears in your most recent active day."  src/features/progress/progress-view-model.ts:923
  only at the fork: "{} recent scored attempt"  src/features/progress/progress-view-model.ts:1061
  only at the fork: "{} recent scored attempts"  src/features/progress/progress-view-model.ts:1061
  only at the fork: "{} available in this 13-week view."  src/features/progress/progress-view-model.ts:1061
  only at the head: "You kept a {} day practice streak."  src/features/progress/progress-record.messages.ts:66
  only at the head: "You kept a {} days practice streak."  src/features/progress/progress-record.messages.ts:67
  only at the head: "{} active week in view."  src/features/progress/progress-record.messages.ts:169
  only at the head: "{} active weeks in view."  src/features/progress/progress-record.messages.ts:170
  only at the head: "The latest score is {} point above the previous comparable best."  src/features/progress/progress-record.messages.ts:187
  only at the head: "The latest score is {} points above the previous comparable best."  src/features/progress/progress-record.messages.ts:188
  only at the head: "{} scored attempts were recorded for the same exercise or song."  src/features/progress/progress-record.messages.ts:192
  only at the head: "{} active day in this view"  src/features/progress/progress-record.messages.ts:224
  only at the head: "{} active days in this view"  src/features/progress/progress-record.messages.ts:225
  only at the head: "{} playlist made"  src/features/progress/progress-record.messages.ts:237
  only at the head: "{} playlists made"  src/features/progress/progress-record.messages.ts:238
  only at the head: "{} and {} earned."  src/features/progress/progress-record.messages.ts:342
  only at the head: "{} and {} earned, {} under way."  src/features/progress/progress-record.messages.ts:344
  only at the head: "{} of {} badges"  src/features/progress/progress-record.messages.ts:347
  only at the head: "{} of {} achievements"  src/features/progress/progress-record.messages.ts:348
  only at the head: "Rank {} of {}"  src/features/progress/progress-record.messages.ts:353
  only at the head: "Rank {}"  src/features/progress/progress-record.messages.ts:354
  only at the head: "{} recent scored attempt available in this 13-week view."  src/features/progress/progress-record.messages.ts:370
  only at the head: "{} recent scored attempts available in this 13-week view."  src/features/progress/progress-record.messages.ts:371

Static strings the other side builds with values. Name the pin test that covers each one in the pull request:
  only at the fork: "this practice"  src/features/progress/progress-view-model.ts:282  (the head builds it: "A new like-for-like best on this practice.")
  only at the fork: "your latest practice"  src/features/progress/progress-view-model.ts:304  (the head builds it: "You completed your latest practice.")
  only at the fork: "on an unknown date"  src/features/progress/progress-view-model.ts:822  (the head builds it: "Mapped on an unknown date")
  only at the head: "A new like-for-like best on this practice."  src/features/progress/progress-record.messages.ts:61  (the fork built it: "A new like-for-like best on {}.")
  only at the head: "You completed a challenge."  src/features/progress/progress-record.messages.ts:72  (the fork built it: "You completed {}.")
  only at the head: "You completed your latest practice."  src/features/progress/progress-record.messages.ts:73  (the fork built it: "You completed {}.")
  only at the head: "Mapped on an unknown date"  src/features/progress/progress-record.messages.ts:205  (the fork built it: "Mapped {}")
  only at the head: "Karaoke performances is your most recent recorded path act."  src/features/progress/progress-record.messages.ts:277  (the fork built it: "{} is your most recent recorded path act.")
  only at the head: "Playlists made is your most recent recorded path act."  src/features/progress/progress-record.messages.ts:278  (the fork built it: "{} is your most recent recorded path act.")
  only at the head: "Playlists completed is your most recent recorded path act."  src/features/progress/progress-record.messages.ts:280  (the fork built it: "{} is your most recent recorded path act.")
  only at the head: "Stems separated is your most recent recorded path act."  src/features/progress/progress-record.messages.ts:281  (the fork built it: "{} is your most recent recorded path act.")
  only at the head: "Melodies created is your most recent recorded path act."  src/features/progress/progress-record.messages.ts:282  (the fork built it: "{} is your most recent recorded path act.")
  only at the head: "Ascent weeks is your most recent recorded path act."  src/features/progress/progress-record.messages.ts:284  (the fork built it: "{} is your most recent recorded path act.")
  only at the head: "Karaoke runs scored is your most recent recorded path act."  src/features/progress/progress-record.messages.ts:286  (the fork built it: "{} is your most recent recorded path act.")
  only at the head: "Singing appears in your most recent active day."  src/features/progress/progress-record.messages.ts:291  (the fork built it: "{} appears in your most recent active day.")
  only at the head: "Exercises appears in your most recent active day."  src/features/progress/progress-record.messages.ts:292  (the fork built it: "{} appears in your most recent active day.")
  only at the head: "Challenges appears in your most recent active day."  src/features/progress/progress-record.messages.ts:293  (the fork built it: "{} appears in your most recent active day.")
  only at the head: "Legend Attempt appears in your most recent active day."  src/features/progress/progress-record.messages.ts:294  (the fork built it: "{} appears in your most recent active day.")
  only at the head: "bronze"  src/features/progress/progress-record.messages.ts:300  (its own key: the fork may have drawn the id itself. Name the pin that reads it as drawn)
  only at the head: "silver"  src/features/progress/progress-record.messages.ts:301  (its own key: the fork may have drawn the id itself. Name the pin that reads it as drawn)
  only at the head: "gold"  src/features/progress/progress-record.messages.ts:302  (its own key: the fork may have drawn the id itself. Name the pin that reads it as drawn)
  only at the head: "platinum"  src/features/progress/progress-record.messages.ts:303  (its own key: the fork may have drawn the id itself. Name the pin that reads it as drawn)
  only at the head: "bronze badge"  src/features/progress/progress-record.messages.ts:309  (the fork built it: "{}badge")
  only at the head: "silver badge"  src/features/progress/progress-record.messages.ts:310  (the fork built it: "{}badge")
  only at the head: "gold badge"  src/features/progress/progress-record.messages.ts:311  (the fork built it: "{}badge")
  only at the head: "platinum badge"  src/features/progress/progress-record.messages.ts:312  (the fork built it: "{}badge")

Strings written a different number of times (one message read in several places is one string):
  "Open Karaoke": 5 at the fork, 1 at the head
  "Exercises": 2 at the fork, 1 at the head
  "Challenges": 2 at the fork, 1 at the head
  "Singing": 2 at the fork, 1 at the head
  "Challenge": 2 at the fork, 3 at the head
  "Open Singing": 2 at the fork, 1 at the head
  "You completed {}.": 2 at the fork, 1 at the head
  "Current streak": 2 at the fork, 1 at the head
  "Explore constellation": 2 at the fork, 1 at the head
  "Open Leaderboard": 2 at the fork, 1 at the head
  "{} active day": 4 at the fork, 2 at the head
  "{} active days": 4 at the fork, 2 at the head
  "{} scored attempt": 3 at the fork, 1 at the head
  "{} scored attempts": 3 at the fork, 1 at the head
  "On this device": 2 at the fork, 1 at the head
  "Practice": 1 at the fork, 2 at the head
  "Exercise": 1 at the fork, 2 at the head

i18n-english-diff: the static English held.
```

**The pin behind every string it lists** (59; `tools/pins-for-diff.mjs`
matched them, `logs/english-diff-pins.log` has file, line and test for each).
P is `progress-record-english.test.ts`, C is `cabinet-view-english.test.ts`.

| Listed | Pin |
| --- | --- |
| "{} of {} badges and {} of {} achievements earned{}.", ", {} under way", "{} and {} earned.", "{} and {} earned, {} under way.", "{} of {} badges", "{} of {} achievements" | C "the cabinet's one sentence > counts badges %j and goals %j" |
| "You kept a {} practice streak." and its "day" and "days" forms | P "a moment's words > says a streak of %i" |
| "{} active week(s)", "{} in view.", "{} active week(s) in view." | P "the rhythm > says the runs of %j" |
| "The latest score is {} above the previous comparable best." and its two forms | P "the skill threads > says a latest score %s above the last best" |
| "{} were recorded for the same exercise or song.", "{} scored attempts were recorded ..." | P "the skill threads > counts the attempts when the latest is no new best" |
| "{} in this view", "{} active day(s) in this view", "{} playlist(s) made" | P "the paths > says the %s path" |
| "{} is your most recent recorded path act." and its seven sentences | P "the paths > says the %s path" (line 775) |
| "{} appears in your most recent active day." and its four sentences | P "the paths > says the %s path" (line 798) |
| "Rank {} of {}", "Rank {}" | P "the league > says where %j stands" |
| "{} recent scored attempt(s)", "{} available in this 13-week view." and the whole sentence | P "the history > counts the attempts of %j" |
| "this practice", "A new like-for-like best on this practice." | P "a moment's words > says a personal best whose run it cannot name" |
| "your latest practice", "You completed your latest practice." | P "a moment's words > says the latest practice, and one it cannot name" |
| "You completed a challenge." | P "a moment's words > says a challenge sung, a Legend Attempt and one it cannot name" |
| "on an unknown date", "Mapped on an unknown date" | P "the voice > says a reading with a closest singer, and one with no date" |
| "bronze", "silver", "gold", "platinum" (rule 3, its own key) | the two component pins named above |
| "bronze badge" and the three like it | P "the milestones > names a %s badge" |

### The script's three rules, and that the gate got no looser

In a commit of their own with 11 tests; the script's header and step 3 of
CONVENTIONS section 9 say them. As you approved them:

1. **A sentence made of a template and a fallback phrase.** "You completed a
   challenge." passes when a template held by the other side's changed files
   makes it, to the letter, with a static string of those files in one slot
   and two words at most in any other. The phrase passes only through such a
   sentence.
2. **`plural(value, 'noun')`** reads as "{} noun" and "{} nouns", or the third
   string it is given. Never the language layer's own `plural({...})`.
3. **A one-word `select` case that is its own key** ("gold") is listed with
   "its own key: the fork may have drawn the id itself", for a pin that reads
   it as drawn.

Everything a rule lets through stays listed.

The old and the new script over **eleven merged moves**
(`logs/merged/<commit>.{old,new}.log`): the same exit code on every one, and
the same report on ten.

| Merged move | Old | New | Reports |
| --- | ---: | ---: | --- |
| #1544 c00c2fe0a, #1546 d11209146, #1548 4ce0edd6d, #1549 f7a61481e, #1550 71d635729, #1551 358ae9891, #1553 f1f7e70a5, #1554 b0c80a476, #1557 76c7ceab0 | 0 | 0 | the same, byte for byte |
| #1547 64297b74b | 0 | 0 | the new one no longer lists "{} voiceprint" and "{} voiceprints" |
| #1558 526022e91 | 1 | 1 | the same |

- **#1547**: `storage.messages.ts:59-60`. The fork's `StorageScreen.tsx` built
  them with `plural(count, 'voiceprint', 'voiceprints')`, which rule 2 now
  reads. Both strings are then the same on both sides, so there is nothing to
  list. No static string changed.
- **#1558**: both versions exit 1 on "Learning", "Singer" and "Professional",
  only at the head. That move read them from `settings-store.ts`, which it left
  alone. The new rules change nothing there.

15 mutants of the rules, 15 caught (`work/mutants/`).

## The pseudo-language walk

`src/features/progress/progress-record-pseudo.test.ts`, 21 tests. It builds 20
records and moments, collects every string the views hand a page, and sweeps
each in `en-XA`: nothing in plain English is left but what is named (what a
run, a mark, a league and a singer are called, the dates, and `model.ts`'
coverage labels, which part 3 moves). A recording proxy holds the walk to every
key and every `select` case of both modules. Five are not asked for, each
named with its reason: `runUndated`, and the four cases of
`RUN_KIND_WORDS.run`.

Four mutants, four caught: a tier passed through as its id, and three literals
put back.

## Budgets, and how they were measured

At 390 x 844 in the store-contents build, over a full made-up record
(`tools/measure-progress.mjs`, `measure-progress-2.mjs`, `measure-shelf.mjs`;
numbers in `measure/`). A budget is the slot's room over the wider average
advance of the English and Spanish samples in the slot's own font. The comment
over each `BUDGETS` states every slot; what is not listed there wraps.

| Slot | Keys | Room | Per character | Budget |
| --- | --- | ---: | ---: | ---: |
| The moment's chip and its period, one row | `momentKind`, `periodLabel` | 266 px together | about 7 | 20 and 18 |
| The moment's button, beside Share | `open`, `startExercise`, `exploreConstellation` | 195.5 px | 7.53 | 25 |
| A tile's figure, one line | `markKind`, `days`, `semitones`, `scorePoints` | 125 px | 9.4 | 13 as drawn |
| The words under it, two lines | `earnedMark` to `steadiness`, `earned` | 2 x 125 px | 6.48 | 36 |
| A week's title, beside Close | `weekRange` | 289.5 px | 11.14 | 25 |
| A week's tiles | `weekDays`, `weekAttempts` | 141.3 px | 6.48 | 25 with "{n} " |
| Under a thread's score | `threadScore` | 78.3 px | 6.48 | 12 |
| Beside "Your voice" | `voiceMapped`, `voiceMappedUndated`, `voiceNone` | 222.2 px | 6.48 | 28, 34, 34 |
| A path's name | `pathAct` | 283.3 px | 7.76 | 36 |
| A badge's tier | `tier` | 141.3 px | 6.48 | 21 |
| A goal's points, beside "Ten Thousand Notes" | `goalPoints` | 117.2 px | 6.48 | 18 |
| A shelf's name, beside its count | `shelf` | 313.6 px | 8.04 | 39 |
| The way to an account | `keepWithAccount` | 324 px | 7.53 | 43 |
| The guide, beside "Not ranked" | `RUN_KIND_WORDS.pill` | 170.4 px | 8.20 | 20 |
| A row of a week's sheet | `RUN_KIND_WORDS.run` | 283.5 px | 7.53 | 37 |
| The figure of "Practice kind", two lines | `RUN_KIND_WORDS.group` | 2 x 125 px | 8.61 | 23 |

**One thing the older rule missed, now in CONVENTIONS.** Two messages in one
row, each given the row less the other's *English*, had room for 25 and 23
characters. I drew a Spanish pair inside both, "Mejor marca comparable" (22)
beside "Últimas 13 semanas" (18): both wrapped. So the two budgets split the
row. The Sing room's two chips were budgeted by the older rule; I did not
measure them, but the same can happen there.

The budgets bite: with `momentKind` at 14 and `weekRange` at 13 the catalog
test fails and names the three strings over; as committed it passes.

## Gates

On the head as it stands (`logs/gates2/`):

| Gate | Exit | |
| --- | ---: | --- |
| Typecheck | 0 | |
| ESLint on my changed files | 0 | |
| Prettier on my changed files | 0 | but the generated INDEX.md, which fails the same way on main and is outside `pnpm fmt` |
| `npx vitest run src/lib/i18n` and my own tests | 0 | 304 tests in 14 files |
| `pnpm run test:scripts` | 0 | 409 tests |
| `npx vitest related` on my changed files | **1** | 1,947 of 1,948 tests in 211 files; one timed out (below) |
| The 12 tests that read source text | 0 | 89 tests in 12 files |
| `gen-agent-index.mjs --check` | 0 | |
| The English diff | 0 | 59 listed, each with a pin |
| `pnpm pr:validate` | 0 | |
| App: `pnpm check` | 0 | |
| App: every test | 0 | 3,248 tests in 313 files |
| App: `src/i18n-catalogs.test.ts` | 0 | 4 tests |
| Tree clean after them | 0 | |

**The one run that was not green.** `vitest related` ended with 1,947 passed and
1 failed. "tour selectors > names only hooks that exist in the app"
(`src/tests/tour-selectors-exist.test.ts`) hit its 5,000 ms limit at 7,321 ms.
It reads the whole source tree, and other builders' jobs shared the CPUs. It
passed twice right after: among the 12 text readers, and alone in 2,543 ms
(`tour-selectors-alone.log`). I did not run the other 1,947 a second time.

Before the rebase, on 233deacbf (`logs/gates/`), and not repeated: `pnpm check`
0 with the tree clean after it, and `pnpm run metrics:check` 0.

## Builds and sizes

| Build | On | Build | `assert-bundle` | Besides |
| --- | --- | ---: | ---: | --- |
| All contents | the head | 0 | 0 | |
| Android store binary | the head | 0 | 0 | synced; console check 0 on `dist` and on the Android assets |
| iOS store binary | the head | 0 | 0 | console check 0 on `dist` |
| Store contents | 233deacbf | 0 | 0 | |
| Without Cloud | 233deacbf | 0 | 0 | synced; plugin list check 0 |

Logs are in `logs/head2` and `logs/final`.

**The native bundle**, store contents, both sides on 526022e91
(`logs/base2/base2-store-chunks.txt`, `logs/final/final-store-chunks.txt`): 275
files on each side, none new and none gone.

| | Before | After | |
| --- | ---: | ---: | ---: |
| Main chunk (`index`) | 4,561,920 | 4,562,592 | **+672 bytes** |
| `ProgressScreen` | 95,362 | 102,433 | +7,071 |
| Every other chunk, and the CSS | | | 0 |

The kinds' words were in the main chunk before, and are messages there now.
Everything else this part moved stays in the page's own chunk. At the head
`ProgressScreen` is the same 102,433 bytes. Its main chunk also carries what
Ear Lab part 1 put on main, which that hand-back counts.

**What was not run, at your word: the web.** My change has not been built for
the web on any head, so there is no web first paint, no Drum Night size and no
picture of the web's page with it. I stopped the build a minute into its run.
The pull request's checks build it and run its asserts. What I can say from
main's own bundle (`bundles/base2-web`, 526022e91; `tools/web-pages-with.mjs`):

- **Drum Night is 527,424 of 528,000 bytes** there, and Ear Lab part 1 left it
  so. It loads no chunk with words of my three files. The language layer it
  does load, I did not touch, so I expect no change.
- The same holds for the pages at their first-paint ceilings: Mirror (439 of
  440 KB), Glass (411 of 420) and the first six Learn pages.
- At first paint only the app's own six pages (`index.html` and the five beside
  it) load any of them, the kinds' names, with 4,494 of 5,400 KB used. The
  record's words are in the Progress page's own chunk there too.
- Not seen on a screen: "13 weeks", "Open Leaderboard" and "Map my voice
  again", which only the web draws. The pins hold them.
  `shots/web-base` has main's six pictures and their words, if you want the
  comparison later (`tools/shots-web-progress.mjs <base> <out>`).

Also not run: `src/e2e/progress.spec.ts`, which needs that build.

## Screenshots

**The phone's page, before and after: 42 of 42 pictures pixel-identical, and
24 of 24 word lists the same line for line.** `shots/base` is the store build
of 526022e91 and `shots/final` my branch's on it, at 390 x 844 (2x). Nothing
they draw changed in the rebase. They hold the page over five records and for a
signed-out singer, every moment of the pager, four weeks' sheets, the five
filters of the history, the cabinet to its end, What counts where, and the
share sheet. A word list is every text and accessible name on the screen.

**The page is filled with made-up rows.** It waits on an account, so
`tools/progress-rows.mjs` answers the API inside the browser, as the store
shots do. No request left the machine. The pictures draw 172 of the 228
strings. The other 56 are states these records do not have (a count of one, an
undated mark, the relegation zone, an empty cabinet), and the pins hold them.
The page's loading and failure words are part 2's.

**The pseudo-language, from the all-contents build**, picked on the Developer
screen: the same 42 pictures (`shots/pseudo`). None of this part's words is
left in plain English (`logs/pseudo-left.log` sorts every line that is), and
none of the page's text is cut: `tools/clip-check.mjs` measured every text on
the page, in the pager and in the sheets, in English and in the pseudo-language
(`logs/clip-check-pseudo.log`). Its two controls were caught: the dock's
shortened label, and a title squeezed by hand. What stays in English:

- part 2's words: the page's title and card headings, "Tap a week", "Week 12 of
  13", the kinds in a week's sheet and in the tags (`sourceWord`), "Milestone:",
  the shared parts' "Close", What counts where but for its four cards;
- part 3's: the coverage sentence under the history, the share sheet;
- data: what runs, badges and achievements are called, how to earn them, the
  league's name, the dates.

One row wraps: "Comparable best" is 24 characters in the pseudo-language,
against its budget of 20.

## Decisions

- **Sentences built from a name become whole sentences per case.** "Karaoke
  performances is your most recent recorded path act." is a `select` by act,
  not a name in a slot: a language has to agree the verb and may need an
  article.
- **A sentence with two counts** is one message with two placeholders, each
  filled by a `plural` of its own (`attemptsAcross`, `attemptsCounted`,
  `daysCounted`; `cabinetEarned`, `badgesOf`, `achievementsOf`). They are kept
  apart from the same words alone on a tile.
- **`earned` and `earnedOn` have a case for a badge and one for an
  achievement**, the same in English, because Spanish agrees: "conseguida"
  (insignia), "conseguido" (logro).
- **The joins stay in code**, each with a translator's note: " · " between
  separate labels, and `coverage`'s ". ".
- **The league moment's words stay in the code** (your decision 4), with a
  comment that says why.
- **Three labels only the web draws moved with the rest**: "13 weeks", "Open
  Leaderboard" and "Map my voice again". Your decision 10 keeps the web's own
  words for phase 8, but these are in the view model both pages read, and the
  plan counts them in this part. Leaving them would keep three English labels
  in a file that is otherwise done.

## Strings no screen draws

Left in `progress-view-model.ts`, in English:

- "League" (kind, line 190; and an evidence label, 345), "Your current league
  week is recorded." (268), "You are in {league} this week." (269), "Current
  rank" (331), "League points" (338), "Your current league position is the
  clearest recent result." (469).

How I know: no file under `src` or `apps/mercurypitch/src` builds a moment with
`kind: 'league'`. The nine that `model.ts` builds (lines 827 to 1004) are the
other kinds; only the type allows it (line 275). The league's own card is built
from `model.league` and did move.

Moved, though today's model never reaches them, because the code would draw
them the day it did: "A new like-for-like best on this practice.", "You
completed your latest practice.", "Your practice rhythm is still active.",
"Date unavailable", "Progress coverage is unavailable.".

Drawn by the web alone (both read the same view): "13 weeks", "Open
Leaderboard", "Map my voice again".

## What is left for the next part

Nothing of my three files but the league moment above.

**Part 2: four places on the phone choose by an English label.** They work
today and go wrong without a sound in any other language. The pseudo-language
pictures show all but the second, as no run in them is kept on the device.

- `progress-lines.ts:236` `MOMENT_GLYPHS`, keyed by the chip's English: every
  chip gets the sparkle. Compare with `PROGRESS_RECORD.momentKind(kind)`, read
  at the call.
- `ProgressHistory.tsx:41`, `storageLabel === 'On this device'`: a run on the
  phone gets the cloud. Compare with `PROGRESS_RECORD.onThisDevice`.
- `progress-lines.ts:46` `KIND_NAMES` in `pathTag`: every path gets a tag that
  repeats its name. Compare with `RUN_KIND_WORDS.group(source)` and
  `run(source)`.
- `progress-lines.ts:26` `leadNumber`, which needs the figure first: "3 active
  days" is split into a figure and its words. My note asks the translator to
  keep the number first; a message for the words alone would be safer.

Also part 2's: `sourceWord` (line 34) becomes `RUN_KIND_WORDS.run`, and
`measuredRange` (line 198) reads "C3-A4" back out of the label with its hyphen.
`WhatCountsGuide.tsx` already draws `meta.label` and `meta.blurb`, which are
messages now; its "Ranked" and "Not ranked" are not.

**Part 3**: `SOURCE_LABELS` in `progress-share-model.ts:10` becomes
`RUN_KIND_WORDS.run`. Line 136 capitalizes a badge's tier in code
(`tier[0].toUpperCase()`): it needs a `select` of its own, as `tier` here is
lowercase. `leagueFacts` is the undrawable league moment again. The coverage
labels in `model.ts` (1064, 1070 and their neighbors) are drawn on the page
through my `buildCoverageView`; my walk names them in `READ`, so take them off
that list as they move.

## Notes for the next move

- **Pictures of a page that waits on an account's rows.** The Progress page
  draws a full record in a local build when its answers come from inside the
  browser. For part 2, copy `tools/progress-rows.mjs` (the rows and the
  stand-in), `open-progress.mjs` and `shots-progress.mjs <base> <out>
  [pseudo]`. For the web's page, `shots-web-progress.mjs` writes the same rows
  into the browser's own database.
- **A walk over a view model.** `progress-record-pseudo.test.ts` wraps each
  copy object in a proxy that notes every key and every `select` case asked
  for. A record that brings out too little then fails the test by naming what
  it missed.
- **The diff lists more than a reader can match by eye.**
  `tools/pins-for-diff.mjs <diff log>` finds the pin behind each listed string
  and says which have none.
- **What the pictures miss.** `tools/drawn-strings.mjs <shots>` lists the
  strings no picture draws, and `pseudo-left3.mjs <pseudo> <english>` lists what
  a pseudo-language picture leaves in English and whose words they are.
- **Measuring inside a scroller.** The slot measure looks at four parents of a
  slot for clipping, so a slot in the moment pager read 0 px. `depth: 3` in
  `measure-progress-2.mjs` stops short of the scroller.
- **Base builds in a second checkout.** A detached checkout of main in my own
  folder built the base while the branch ran its gates. It is removed now.
- **`count-keys.mjs`**, as copied from Sing part 5, counted a quoted case name
  (`'latest-attempt': ...`) as a string. Mine is fixed; older counts may be a
  few too high.

**Merging.** The other local branches touch only `CONVENTIONS.md` and
`INDEX.md` of the files I changed. Nobody else changes
`scripts/i18n-english-diff.mjs`.

## For phase 6

Formatting the code still does, in English form:

- `formatDate`, `formatShortDate`: `Intl.DateTimeFormat(undefined, ...)`, the
  machine's language, not the app's.
- `percentage()`: "82%", passed into `runScore` and `runAccuracy` as
  `{percent}`; Spanish writes "82 %".
- `tenths()`: "62.5" with a point.
- `runSeconds`, `runMinutes`, `runMinutesSeconds`: "1m 15s measured", the units
  inside the messages.
- "C3-A4" with a plain hyphen, and "1 / 16".
- Names the server's tables give: badge and achievement names, descriptions
  and how to earn them, and the league rungs (your decision 1).

## Noticed and left alone

English that reads wrong and was kept to the letter:

- "2 recorded melodys", "2 recorded week completeds" (a translator's note gives
  the meaning)
- "You kept a 3 days practice streak."
- "Exercises appears in your most recent active day.", "Karaoke performances is
  your most recent recorded path act."
- "gold badge" in lowercase beside "Achievement"

A fix would be a small change of its own: edit the English in the module and
the pins that hold it.

## Findings for the Spanish glossary

Over a budget as the glossary would have them:

| English | From the glossary | Characters | Budget | Fits |
| --- | --- | ---: | ---: | --- |
| Comparable best (chip) | Mejor marca comparable | 22 | 20 | Mejor marca |
| Latest practice (chip) | Práctica más reciente | 21 | 20 | Última práctica |
| Explore constellation (button) | Ver la Constelación de voces | 28 | 25 | Explorar la constelación |

I drew the chip's words in the slot itself beside "Últimas 13 semanas": "Mejor
marca comparable" wraps both ends of the row. "Práctica más reciente" is one
character over its budget and still stood on one line, so it is a choice, not a
must.

"Intento en Legend" (17) takes two lines on its tile, as "Legend Attempt" does.
"insignia de bronce" and the three like it fit one line of the shelf (the widest
114.1 of 118 px).

Terms this page repeats that have **no row**: comparable and like for like,
scored attempt, active day and active week, practice path, act, mapped (a
voiceprint), the bands Promotion, Holding and Relegation zone, the four tiers,
Beginnings, Building and Mastery, "Legend Attempt" as a phrase, Consistency
and Return as kinds of moment, Compose, Ascent.
