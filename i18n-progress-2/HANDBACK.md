# Phase 4e, progress part 2: the Progress page and Voice constellation: hand-back

Branch `feat/native-v1-i18n-progress-2`, worktree
`/home/user/wt/i18n-progress-2`, on origin/main **49638d6d6** (#1567).
Head **41e6349dc**, two small commits past the 8dcf71795 of your scratch merge.
Not pushed, and not rebased, as you said: main is at 049a029a4 (#1572) now.
aetheris007 is author and committer of every commit; no trailers.

Paths that are not in the repository are under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-progress-2/`. In their names,
`base` is main at 49638d6d6 (the shared builds) and `mine` is my branch.

**Done.** The English of this part's 16 files is messages now: 136 keys, 192
strings, in five new modules and one that was on main. Every string is the
same to the letter. The English diff holds, with a pin behind each of the 13
strings it lists. Of 79 pictures of the phone, 75 are pixel-identical, and four
differ in the shade of one word's letters (Screenshots). The four places that
chose by an English label choose by an id, a flag or a figure now. Every gate is
green but one run of `vitest related`: eight tests of two rooms' demos ran out of
time on the loaded machine, and both files pass alone (Gates).

**Three things to know before you merge:**

1. **Two keys are new in a module that has Spanish on main**
   (`voice-names`). Their Spanish has to come with this branch, not in the pull
   request that follows: without it the merged tree does not typecheck. The next
   section has both, with budgets.
2. **I raised a ceiling.** The first paint of `mirror.html` and its three
   doors grows by 4,063 bytes, over their 440 KB. They are at 444 KB now, in
   commit `8dcf71795`.
3. **The phone never draws the page's loading state**, on main and here alike:
   a skeleton without a word for a screen reader stands there instead
   (Noticed and left alone).

## For your rebase: keys in modules that were on main before I started

| Module | Key | Change | Budget |
| --- | --- | --- | ---: |
| `src/lib/voice-names.messages.ts` | `name` (a `select` of the six voice types, on its own, with a capital) | **new** | 20 |
| | `nameInList` (the same six, in a list inside a sentence) | **new** | none, it wraps |
| | `nameInLine` | the same; its comment now names this part's use too | none |
| `src/features/progress/run-kinds.messages.ts` | `pill` | the same words, budget 20 becomes **9** | 9 |
| `src/features/progress/progress-record.messages.ts` | `weekDays`, `weekAttempts` | the same words, budgets of 25 **taken out**: they were for the phone's tiles, which read the page's own words now (`PROGRESS_PAGE.weekDays` and `weekAttempts`, 21 each) | none |

No key was renamed or removed. Main's Spanish of `pill` (Práctica, Ejercicio,
Reto, Semanal) is inside its new budget: 9 at most.

Spanish to start from, by the glossary: `name` Soprano, Mezzosoprano,
Contralto, Tenor, Barítono, Bajo; `nameInList` the same without capitals.

`git merge-tree` of my head with 049a029a4 conflicts in the two files you met:

- `docs/agent/INDEX.md`, which its script writes again;
- `src/lib/voice-names.messages.ts`. Both sides stand:
  `defineCopy('i18n:voice-names', EN, { es: () => import('./voice-names.messages.es') }, { budgets: BUDGETS })`,
  under my `BUDGETS` and its comment.

## Commits, oldest first

| Commit | Subject | Files | Lines |
| --- | --- | ---: | ---: |
| `df7d78653` | test(progress): Pin the Progress page and Voice constellation in English | 8 | +1567 -28 |
| `5908b052a` | feat(i18n): Move What counts where into messages | 4 | +102 -48 |
| `ca9354998` | feat(i18n): Move the Progress page's words into messages | 15 | +484 -229 |
| `fb30b6bb2` | feat(i18n): Move Voice constellation into messages | 5 | +352 -121 |
| `ae91673a8` | feat(i18n): Move the famous singers' epithets into messages | 2 | +174 -33 |
| `9961e4c7d` | feat(i18n): Move what the record says of its own reading into messages | 2 | +42 -8 |
| `4060ffa6e` | feat(i18n): Budget the tight slots of Progress and Voice constellation | 7 | +139 -18 |
| `a385279bb` | feat(i18n): Name a thread's points in one message | 2 | +11 -2 |
| `a40f5b27e` | test(i18n): Walk Progress and Voice constellation in the pseudo-language | 6 | +864 -0 |
| `ed01ccde0` | docs(i18n): Note what the Progress page's move taught | 3 | +31 -17 |
| `3089c78c0` | feat(i18n): Split the guide's row so that its labels have room | 2 | +11 -9 |
| `826780c63` | test(onboarding): Expect the reveal whole in the pseudo-language | 1 | +1 -3 |
| `8dcf71795` | build(mirror): Raise the four mirror pages' first paint to 444 KB | 1 | +10 -4 |
| `29a992fe5` | chore(progress): Sort the guide's imports as ESLint does | 2 | +2 -2 |
| `41e6349dc` | test(i18n): Read two pinned names whole | 2 | +9 -12 |

49 files, +3774 -509. The last two are new since 8dcf71795, and the gates asked
for both: one line of imports moved in two files, and two assertions of my own
pins made stronger. No string and no key changed.

## What moved, file by file

| Module | Keys | Strings |
| --- | ---: | ---: |
| `apps/mercurypitch/src/shell/progress/progress-page.messages.ts` (`PROGRESS_PAGE`, `i18n:progress-page`) | 64 | 66 |
| `src/features/progress/what-counts.messages.ts` (`WHAT_COUNTS`, `i18n:what-counts`) | 12 | 12 |
| `src/features/progress/progress-status.messages.ts` (`PROGRESS_STATUS`, `i18n:progress-status`) | 4 | 4 |
| `src/features/voice-constellation/voice-constellation.messages.ts` (`CONSTELLATION`, `i18n:constellation`) | 51 | 65 |
| `src/features/mirror/legend-epithets.messages.ts` (`LEGEND_EPITHETS`, `i18n:legend-epithets`) | 3 | 33 |
| `src/lib/voice-names.messages.ts` (on main; two keys added) | +2 | +12 |

A plural's forms and a `select`'s cases are counted one by one.

**The phone's page** (`apps/mercurypitch/src/shell/progress/`):

- `ProgressView.tsx`, `ProgressScreen.tsx`, `ProgressMoments.tsx`,
  `ProgressRhythm.tsx`, `ProgressSkills.tsx`, `ProgressStates.tsx`,
  `ProgressHistory.tsx`, `ProgressMarks.tsx`: every word they draw or say.
- `progress-lines.ts`: a week's bar is sentences, joined by code, and the four
  choices (Decisions).
- `progress-parts.tsx`: `LabelTile` became `CountTile`, which takes the count
  and its words apart. A sheet's "Close" is the room kit's.

**Shared with the web:**

- `what-counts-copy.ts` keeps its sections as getters. `WHAT_COUNTS_TITLE` and
  `WHAT_COUNTS_LEDE` are gone; `WhatCountsGuide.tsx` and the test read
  `WHAT_COUNTS`.
- `VoiceConstellationMap.tsx` and `useVoiceConstellation.ts`, which names a
  voice type by its id (`voiceCase(band)`) and no longer by
  `VoiceTypeBand.label`.
- `LegendCaricature.tsx`: the 31 epithets, the one for a singer without, and
  the portrait's name to a screen reader.
- `useProgressRecord.ts`: the lines for a record that could not be read, and
  `PROGRESS_EMPTY_ACTION.label`, a getter that reads part 1's word.
- `ProgressPage.tsx` (types only), `progress-view-model.ts` and the fixture:
  the ids, flags and figures the four choices go by.

**Markers.** `Tap a week`, `Your progress starts with one run.`,
`shell-progress`, `progress-week-sheet` and `native-constellation` stand whole
in the page's own chunks, and the build with `NATIVE_PROGRESS` off carries none
(Builds).

## The pin tests

All passed on the code before the move, in their first commit. Two assertions
have changed since (`41e6349dc`), in `voice-constellation-english` and
`legend-epithets-english`: they found their words by name and asserted only that
they were there, which `metrics:check` counts as presence alone. They compare the
words whole now, the same words. I ran both files again on the code before the
move, 20 of 20 (`logs/mine/two-pins-before.log`), and with one word changed in
each old file exactly those two failed.

| File | Tests | Holds |
| --- | ---: | --- |
| `apps/mercurypitch/src/shell/progress/progress-page-english.test.tsx` | 19 | the page from its title to its foot, each sheet, each card with nothing on it, each state, a week's bar |
| `apps/mercurypitch/src/shell/progress/progress-choices.test.tsx` | 21 | the four choices, the keyboard, and Open Ascent |
| `src/features/voice-constellation/voice-constellation-english.test.tsx` | 17 | the map, the readout, a portrait's details |
| `src/features/mirror/legend-epithets-english.test.tsx` | 3 | the 31 epithets by singer, the one for the rest, the portrait's name |
| `src/features/progress/what-counts-english.test.tsx` | 2 | the guide, and the Learn chapter's markdown |
| `src/features/progress/progress-status-english.test.ts` | 6 | the lines for a failed read |

**"Open Ascent"** is held by `progress-choices.test.tsx`, "offers Open Ascent, a
link to the web's own page".

**Existing tests I edited: three, and one helper.** No English that a screen
draws is asserted differently. One string left a list of what is still
untranslated (the last file below).

- `apps/mercurypitch/src/shell/progress/progress-lines.test.ts`: `leadNumber`
  is gone, and its two tests with it. `pathTag` and `momentGlyph` take a flag and
  an id, so those calls changed and what they expect did not. New: a block on
  `sourceWord`, and more ranges for `measuredRange`.
- `src/features/progress/what-counts-copy.test.ts`: `WHAT_COUNTS_LEDE` is
  `WHAT_COUNTS.lede`.
- `apps/mercurypitch/src/shell/words-for-test.ts` (a helper): it hands on
  `wordsIn` from `src/tests/helpers/words-in.ts`, so that tests under `src` can
  read a page the same way.
- `apps/mercurypitch/src/onboarding/NativeOnboarding.dom.test.tsx`: its
  pseudo-language walk listed "Constellation portrait of Paul Robeson" as still
  English. It is a message now, so the list is empty.

## The English diff

`node scripts/i18n-english-diff.mjs 49638d6d6 HEAD` exits 0:

```
i18n-english-diff: 49638d6d6 (forked at 49638d6d6) to HEAD (41e6349dc)
Read 23 changed files at the fork and 28 at the head, and the English of 99 messages modules besides at the head.

Static English: the same on both sides (380 strings), but for the strings one side builds with values, listed below.

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: "{}Milestone earned that week"  apps/mercurypitch/src/shell/progress/ProgressRhythm.tsx:224
  only at the fork: "{}Try again"  apps/mercurypitch/src/shell/progress/ProgressStates.tsx:106
  only at the fork: "Mercury Pitch places this legend in a broad{}{} neighborhood. The voice type is a playful point of reference, not a measured range for this artist."  src/features/voice-constellation/VoiceConstellationMap.tsx:270
  only at the fork: "{} Your saved voice journey"  src/features/voice-constellation/VoiceConstellationMap.tsx:358
  only at the head: "Week {} of {}, {}."  apps/mercurypitch/src/shell/progress/progress-page.messages.ts:84
  only at the head: "active day"  apps/mercurypitch/src/shell/progress/progress-page.messages.ts:98
  only at the head: "active days"  apps/mercurypitch/src/shell/progress/progress-page.messages.ts:98
  only at the head: "attempt"  apps/mercurypitch/src/shell/progress/progress-page.messages.ts:99
  only at the head: "{} and {}. The available record is still shown."  src/features/progress/progress-status.messages.ts:21
  only at the head: "{}, current match"  src/features/voice-constellation/voice-constellation.messages.ts:110
  only at the head: "{}, past match"  src/features/voice-constellation/voice-constellation.messages.ts:111
  only at the head: "Mercury Pitch places this legend in a broad {} neighborhood. The voice type is a playful point of reference, not a measured range for this artist."  src/features/voice-constellation/voice-constellation.messages.ts:145

Static strings the other side builds with values. Name the pin test that covers each one in the pull request:
  only at the fork: "legend attempt"  apps/mercurypitch/src/shell/progress/progress-lines.ts:50  (the head builds it: "{} attempt")

Strings written a different number of times (one message read in several places is one string):
  "Earned": 3 at the fork, 2 at the head
  "Badges and achievements": 3 at the fork, 1 at the head
  "Share this moment": 3 at the fork, 2 at the head
  "What counts where": 2 at the fork, 1 at the head
  "Progress": 6 at the fork, 4 at the head
  "Share your progress": 2 at the fork, 1 at the head
  "Legend Attempt": 4 at the fork, 3 at the head
  "Exercise": 3 at the fork, 2 at the head
  "Challenge": 4 at the fork, 3 at the head
  "Practice": 3 at the fork, 2 at the head
  "Try again": 2 at the fork, 3 at the head
  "{} to {}": 1 at the fork, 2 at the head
  "Start an exercise": 2 at the fork, 1 at the head
  "Current match": 2 at the fork, 1 at the head
  "Past match": 2 at the fork, 1 at the head
  "Close portrait details": 2 at the fork, 1 at the head
  "Bass": 7 at the fork, 9 at the head
  "Baritone": 6 at the fork, 8 at the head
  "Tenor": 8 at the fork, 10 at the head
  "Alto": 9 at the fork, 11 at the head
  "Mezzo-soprano": 8 at the fork, 10 at the head
  "Soprano": 6 at the fork, 8 at the head

i18n-english-diff: the static English held.
```

**The pin behind every string it lists** (13):

| Listed | Pin |
| --- | --- |
| "{}Milestone earned that week" | `progress-page-english` "reads from its title down to where the record is kept" (line 136) |
| "{}Try again" | `progress-page-english` "could not be read" (line 430) |
| "Mercury Pitch places this legend in a broad ... neighborhood. ..." (both forms) | `voice-constellation-english` "says whose it is, whose voice it is near and when it was revealed" (332) and "says where %s is: %s", all six voices (379) |
| "{} Your saved voice journey" | `voice-constellation-english` "shows the match now, and the ones from before" (line 94) |
| "Week {} of {}, {}." | `progress-page-english` "names the week, its dates, what it held and its kinds of run" (468) |
| "active day", "active days", "attempt" | `progress-choices` "a week's two tiles" (251, 261) and `progress-page-english` "opens a week's, with its kinds of run and its milestone" (250) |
| "{} and {}. The available record is still shown." | `progress-status-english` "names the first two, of two and of more" (110) |
| "{}, current match", "{}, past match" | `voice-constellation-english` "shows the match now, and the ones from before" (186) |
| "legend attempt" | a word the code compared and never drew. `progress-choices` "is left out where the stop is called by its kind, or did not sing" (227) |

The first two and the fourth begin with a `{}` because an icon stood before the
words in the same element.

**Strings written a different number of times** (22) need no pin of their own.
Fourteen are written in fewer places than before. The six voice types are in
two more forms (`voice-names`). Two are written once more: "Try again", which on
main stood after its icon and is the first "{}Try again" above, and "{} to {}",
the range under the keys, which was in pieces (`progress-page-english` line 161
holds "C3 to A4").

## The pseudo-language walk

28 tests in five files, one per surface: `progress-page-pseudo` (14),
`voice-constellation-pseudo` (9), `what-counts-pseudo` (2),
`legend-epithets-pseudo` (1), `progress-status-pseudo` (2).

- The page is drawn at 11 things it can show, over records the app builds,
  opened in English and then turned to `en-XA` with its sheet open.
- **Each walk is held to its whole module.** `noteAsked` and `neverAsked`
  (`src/tests/helpers/messages-asked.ts`, new) list each message, and each case
  of a `select`, that no state came to. The lists are empty but for what each
  test names with its reason.
- What is named as left on the page: what the runs, marks and league of the
  records are called, the dates, and four coverage labels of `model.ts` (part
  3's).
- `aria-roledescription` ("carousel", "slide") is read by hand, as neither sweep
  reads it. MISTAKES.md says so now.
- **What the page picks is the same in both languages**: the chips' pictures,
  the tags, the figures of a week's tiles, the phone or the cloud, and the lit
  keys, for a record of an account and of a phone.

**24 mutants, 24 caught** (`tools/walks-can-fail-mine.py`,
`logs/walks-can-fail.log`):
words put back into the code, a choice made by an English label again, and
messages read once at module scope.

## Budgets, and how they were measured

At 390 x 844 in main's store-contents build (`tools/measure-mine.mjs`, numbers
in `work/measure-mine.json`). A budget is the slot's room over the wider average
advance of the English and Spanish samples in the slot's own font. For a slot
marked *, "room" is the longest sample that stood in it before it broke, which
is up to a character less than the slot itself.

| Slot | Keys | Room | Per character | Budget |
| --- | --- | ---: | ---: | ---: |
| A card's heading and the line across from it, one row | `rhythm` + `tapAWeek` | 312 px together | 8.73 and 6.48 | 14 + 29 |
| | `threads` + `likeWithLike` | | | 17 + 25 |
| | `voice` + `notMapped` | | | 10 + 34 |
| | `milestones` + `earnedNotEstimated` | | | 14 + 29 |
| Under the number on a week's tile * | `weekDays`, `weekAttempts` | 141.3 px | 6.48 | 21 |
| A sheet's title, beside Close * | `cabinet` | 289.5 px | 11.14 | 25 |
| A button on one line * | `whatCountsAsProgress` | 293.3 px | 8.04 | 36 |
| A button beside its picture * | `tryAgain` | 266.4 px | 7.53 | 35 |
| A button beside a note | `retry` | 12 characters leave the note 174 px | 7.03 | 12 |
| The guide's title, beside Close | `WHAT_COUNTS.title` | 302 px | 11.27 | 26 |
| A kind of run and whether it is ranked, one row | `RUN_KIND_WORDS.pill` + `ranked`, `notRanked` | 238 px together | 8.20 and 6.39 | 9 + 25 |
| A singer's card, the pill that cuts what is longer * | `state` | 128.9 px (137 by its style) | 6.66 | 19 |
| A singer's card, the voice over the name * | `VOICE_NAMES.name` | 146.5 px | 7.05 | 20 |
| Three facts, each with its value on one line | `neighborhood`, `referenceRange`, `revealed` | 318 px together | 7.42 and 6.27 | 25, 25, 32 |
| | `broadGuide`, a value | | | 20 |
| The two buttons at the foot | `previous`, `next` | 133 px | 5.97 | 22 |
| The share card, one line that nothing wraps | `epithet`, `none` | 960 px of 1080 | 16.47 | 58 |

`run` (37) and `group` (23) in `run-kinds` are as part 1 left them. What is not
listed wraps.

**The guide's row was split again late** (`3089c78c0`). By part 1's budget a
kind could take 20 characters, more than the row has beside "Not ranked". I
split it 14 and 19 first. Then main's glossary came with "Fuera de la
clasificación" for "Not ranked", 25 characters. Nine for the name (all of
"Challenge") leaves the label 25. In main's own sheet "Ejercicio" beside "Fuera
de la clasificación" stands on one line (`work/rank-es.mjs`).

**The map's title** is set very large, one or two words to a line. No word in it
may be longer than 13 letters, and its note says so: "constelación" is 309 px of
366, "descubrimiento" 384.

## Gates

Logs and codes are in `logs/gates/`. On the head, `41e6349dc`:

| Gate | Exit | |
| --- | ---: | --- |
| `pnpm run typecheck` | 0 | |
| Prettier on my changed files | 0 | but the generated INDEX.md, which fails the same way on main and is outside `pnpm fmt` |
| `pnpm run metrics:check` | 0 | 1 two commits earlier (below) |
| `pnpm pr:validate` | 0 | ESLint on my 45 changed source files and nothing rewritten, prettier, the index, whitespace |
| The English diff | 0 | 13 listed, each with a pin |
| `gen-agent-index.mjs --check` | 0 | |
| The store build and `assert-bundle` | 0 | the same bundle as before (Builds) |
| Tree clean after them | 0 | |

(`last-eslint` in that folder ends 1. That command of mine also took in
`scripts/assert-first-paint-budgets.mjs`, which no lint of the repository covers,
on main either, and could not parse it. It lists nothing else.)

On `8dcf71795`. Since then a line of imports moved in two files, and two
assertions of my pins changed:

| Gate | Exit | |
| --- | ---: | --- |
| `pnpm check` in the root: typecheck, ESLint on all of `src`, prettier | 0 | in parts, by the wrapper. One lint part filled its 5 GB and ran again with 8. The tree is clean after it, with `29a992fe5` |
| App: `pnpm check` | 0 | |
| App: every test | 0 | 3,379 tests in 325 files |
| App: the tests I added or edited, `i18n-catalogs` and `progress-fold` | 0 | 132 tests in 7 files |
| Root: the tests I added or edited | 0 | 47 tests in 9 files |
| `npx vitest run src/lib/i18n` | 0 | 145 tests in 9 files |
| The 13 tests that read source text | 0 | 104 tests in 13 files |
| `pnpm run test:scripts` | 0 | 410 tests |

On `ed01ccde0`, three commits before that (the guide's budgets, a test and the
ceilings changed in them):

| Gate | Exit | |
| --- | ---: | --- |
| `npx vitest related` on my changed files | **1** | 6,458 of 6,466 tests in 490 files; eight ran out of time |

**The run that was not green.** The eight are in `LongNoteDemo.test.tsx` (5) and
`LipDemo.test.tsx` (3), which play a room's demo in real time. Seven hit their
5,000 ms limit, and one measures the clock (21.2 s against 22 s). Other builders'
jobs shared the CPUs, and neither room draws a word of this part. Alone they
passed right after, 20 of 20 and 18 of 18 (`long-note-demo-alone.log`,
`lip-demo-alone.log`). I did not run the other 6,428 a second time.

**What two gates found, both fixed:**

- `metrics:check` counted two of my pins as presence alone, 334 against the
  baseline's 332. They compare whole words now (`41e6349dc`); the baseline
  stays as it is.
- `pnpm check` runs ESLint with `--fix`. It moved one line of imports in
  `WhatCountsGuide.tsx` and `what-counts-copy.test.ts`, which would have left
  your tree changed (`29a992fe5`).

## Builds and sizes

Main's side is the shared build of 49638d6d6 in each case. Logs and chunk lists
are in `logs/mine/`, my bundles in `bundles/`.

| Build of mine | Build | Checks | |
| --- | ---: | ---: | --- |
| Store contents | 0 | `assert-bundle` 0 | the pictures |
| All contents (`MERCURYPITCH_CONTENTS=all`) | 0 | `assert-bundle` 0 | the pseudo-language |
| Store contents, `MERCURYPITCH_OFF=NATIVE_PROGRESS` | 0 | `assert-bundle` 0 | none of the page's five markers is in it. The tab draws the web's page there |
| Web, `build:e2e` | 1 | seven asserts, each 0 | the exit is Glassworks' staging step, which needs Git LFS files this container does not have. Main's shared build ends there too |

**The pull request's**: without Cloud, and the Android and iOS store binaries. I
add no Cloud sentence and touch none of the build's own files.

All four were built before the last two commits. The one production file those
touch is `WhatCountsGuide.tsx`, where a line of imports moved, so I built the
store contents once more on the head: all 282 scripts, styles, pages and JSON
files are the same but for the commit's own hash (`bundles/mine-last`), and the
pictures stand for it. The web's seven asserts ran with the ceilings as they are
now.

**The native bundle**, store contents: 276 files before, 277 after. The new one
is `voice-names.messages`, a chunk of its own now that the Legend room and the
constellation both read it.

| Chunk | Before | After | |
| --- | ---: | ---: | ---: |
| Main (`index`) | 4,572,870 | 4,575,266 | **+2,396 bytes** |
| `ProgressScreen` | 102,433 | 105,285 | +2,852 |
| `VoiceConstellationMap` | 18,821 | 21,129 | +2,308 |
| Everything | 15,787,209 | 15,795,278 | +8,069 |

The main chunk carries the epithets and What counts where, as it carried their
words before.

**The web's first paint** (`logs/mine/first-paint-bytes.txt`, bytes):

| Page | Before | After | | Ceiling |
| --- | ---: | ---: | ---: | --- |
| `mirror.html` and its three doors, each | 448,731 | 452,794 | **+4,063** | 440 KB (450,560) becomes **444 KB** (454,656) |
| `index.html` and the five like it | 4,614,839 | 4,617,174 | +2,335 | 5,400 KB |
| Drum Night | 527,476 | 527,476 | 0 | 528,000 bytes |
| Piano Night | 307,686 | 307,686 | 0 | 375 KB |
| `glass.html` | 411 KB | 411 KB | 0 | 420 KB |

Of the mirror's 4,063 bytes, 2,155 are the language layer, which these pages did
not load before. The other 1,908 are in the chunk that draws the portraits
(`voiceprint-share`): the epithets as messages, their budgets, and the calls
that read them. The pages had 1,829 bytes of room and have 1,862 now.

## Screenshots

At 390 x 844 (2x), from the store build of each side, over made-up rows answered
inside the browser. No request left the machine.

**The Progress page** (`shots/base-progress`, `shots/mine-progress`): **42 of 42
pixel-identical.** Five records and a signed-out singer, every moment of the
pager, four weeks' sheets, the five filters, the cabinet to its end, What counts
where and the share sheet.

**Voice constellation, and the page with a failed read** (`shots/base-stars`,
`shots/mine-stars`): **33 of 37 pixel-identical.** The map with five matches, from
top to end; with none; with a newest voiceprint of no range and no match; with
matches the map no longer has; with a read that fails and one that never ends.
The details of three portraits. The page with its marks unread, and with two
reads failed.

**The four that differ** (`details-now-01`, `-02`, `details-before-02`,
`details-next`) do so in one word: "tenor", "alto" and "soprano" in "Mercury
Pitch places this legend in a broad alto neighborhood." The voice was a text of
its own inside the sentence, set on a whole pixel. It is part of the sentence
now, a fraction of a pixel over. 85 to 131 pixels change shade, no line breaks
elsewhere, nothing else moves (`work/details-diff.png` has them side by side,
four times as large).

**The words** beside the pictures: 35 of 35 lists say the same. 22 are the same
line for line. In 13 a sentence that was several texts is one now, so the lines
break elsewhere, and with the spaces taken out they are equal. The pins hold
the spaces.

**The pseudo-language** (`shots/pseudo-progress`, `shots/pseudo-stars`, picked on
the Developer screen of the all-contents build): the same views, 81 pictures. The
store build draws them pixel for pixel, but for the Developer screen itself.

- Nothing of this part's is left in plain English
  (`tools/pseudo-left-mine.mjs`). What is: part 3's share sheet and its coverage
  line, and what the rows call their runs, marks and singers.
- **No text is cut on the page or in its sheets** (`tools/clip-check.mjs`, 18
  views; both its controls were caught), nor in a portrait's details. On the
  map one is: "Mystery portrait" is 24 characters in the pseudo-language, on a
  pill that holds 19 and ends in "..." past that.

**The web** (my `build:e2e` bundle beside main's, at 390 and 1440 px):

- The Progress page, What counts where, and the Analysis page with its kinds of
  run (`shots/web-base-progress`, `web-mine-progress`): **6 of 6
  pixel-identical**, the same words.
- The constellation and two portraits' details (`web-base-stars`,
  `web-mine-stars`): **17 of 19 pixel-identical**, the same words. The other two
  differ in the shade of the first letter of "alto" (92 and 95 pixels), as on
  the phone.
- `mirror.html` and its three doors as they open (`web-base-mirror`,
  `web-mine-mirror`), the pages whose ceiling I raised: **8 of 8
  pixel-identical**, the same words, no error in the console.

The pictures draw 136 of the strings. The rest are states these records do not
have (28 more epithets, a count of one, an empty voice card, the errors), and the
pins hold them.

## Decisions

**The four places that chose by an English label:**

1. **`leadNumber` is gone. The record gives the figure and the words apart.** A
   week carries `activeDays` and `attempts` as numbers, and the tile reads its
   words from plurals of the page's own ("active days"). I did not make the
   split hold for every label: it would have to guess at a decimal comma and at
   a language that puts the number last.
2. **`KIND_NAMES`**: a path's stop carries `namedByKind`, and the tag is left
   out where it is set. Today's record sets it on every stop with a kind.
3. **`MOMENT_GLYPHS`** goes by the moment's `kindId`, and its type makes sure
   that each kind has a picture.
4. **The phone or the cloud** goes by the run's `onThisDevice`.

`sourceWord` is `RUN_KIND_WORDS.run(runKindOf(source))`, and `measuredRange`
finds the two notes by how a note is written, whatever stands between them.

**Others:**

- **`placed` is one message with the voice's name in it, not six sentences as
  the plan has it.** Your brief is newer and says to read the names from
  `voice-names`, and in Spanish the name after "de" needs no agreement.
- **The six voices have three forms** (`name`, `nameInLine`, `nameInList`). The
  English list has capitals inside a sentence ("Baritone, Tenor, and Alto"), a
  form that Spanish does not share with either other one.
- **A thread's points** were a name, a comma and a measure glued in an
  `aria-label`. They are one message (`threadPoints`).
- **A week's dates are a line of their own** (`weekRange`), which main's Spanish
  starts with a capital ("Del {start} al {end}"). The module's note tells the
  translator to write the two messages that hold `{dates}` so that they can
  stand after a period, or first.
- **The Learn chapter's own two bits** ("## The four kinds of run", "(ranked)")
  stay in the code: only the web draws them, and it reads the chapter once, as
  its table is built.
- **Docs, each note beside its topic, none at the end of section 9.**
  CONVENTIONS: nicknames, beside the names that stay in English; the voice
  types' three forms, beside names inside a sentence; holding a walk to its
  module, with the walks; and part 1's bullet on code that chooses by a label,
  rewritten for what this part does. MISTAKES: the entry on `aria-valuetext`
  covers `aria-roledescription` too. INDEX.md is its script's.

## Strings no screen draws

**Left where it is** (your decision 4): "A week" in `ProgressRhythm.tsx`, the
sheet's name while no week is chosen. The sheet reads its name only while it is
open, and it opens with a week. A comment says so.

**Moved, though the phone draws none of them today**, as part 1 did, because the
code would draw them the day a record brought them:

- "Practice by week", "Progress period", "Try opening Progress again.", "The
  last available record is shown.": the view model always gives the page a text
  of its own, or one period.
- "Not mapped yet" and its two lines: the view model gives a card for a voice
  not mapped yet, so the page's own never shows.
- "Broad guide", and the epithet for a singer without one: each of the six
  voices has a range, and each of the 31 singers an epithet.
- "Some updates could not be loaded." in `progress-status` (`partialUnnamed`):
  the hook asks for the line only where something was not read.
- The constellation's error state, seven strings (`waiting`, `waitingText`,
  `state` and `hidden` for `error`, `failedLead`, `failedText`, `tryAgain`):
  `listVoiceprints` catches every failure and hands back what the phone keeps,
  so the hook never sees one.
- **"Opening your progress record."** See the first point under Noticed.

Drawn by the web alone, in a file the phone shares: the map's links ("Make a
voiceprint", "Make another voiceprint", "Opening the Voice Mirror…").

## What is left for the next part

Nothing of my 16 files but "A week" above and what only the web draws.

**Part 3** (the share card and the studio):

- `SOURCE_LABELS` in `progress-share-model.ts:10` becomes `RUN_KIND_WORDS.run`.
- Line 136 of it capitalizes a badge's tier in code, and `leagueFacts` is the
  league moment nobody can draw, as part 1 said.
- The coverage labels in `model.ts` (1042 to 1140) are drawn on the page through
  `buildCoverageView`, and inside `PROGRESS_STATUS.partial` and `partialTwo`,
  after nothing and before a period. Their Spanish needs a capital. When they
  move, take the four off `NAMES` in `progress-page-pseudo.test.tsx`, and off
  part 1's list.
- The moment has a `kindId` now, if the card's picture is to go by it.

**Phase 8** (the web's own): `ProgressPage.tsx`, `ProgressCabinet.tsx`,
`ProgressRoute.tsx`, `RunKindPills.tsx`, `WhatCountsModal.tsx`,
`VoiceConstellationSurface.tsx` (six strings), `twin-peek-line`, and the two bits
of the Learn chapter. `VoiceTypeBand.label` is read by nothing in production
now.

## Notes for the next move

- **Hold a walk to its module.** `noteAsked` stands over an empty object, since
  a proxy over the copy itself throws on a `getter` it may not change.
- **A state drawn over a race is no picture.** My "two reads failed" picture
  failed the API from the moment the dock stood. Main and my branch had each
  read a different part by then, and the pair looked like a changed page. Fail
  named reads from the start.
- **`compare-words.py <a> <b>`** compares the word lists line by line, then with
  every space out: a sentence that was three text nodes is one now, and only
  the second comparison sees that nothing else changed.
- **`tools/shots-constellation.mjs`** opens the phone's map as a singer does,
  from the voice card of a voiceprint with a match: there is no way in without
  one. `shots-web-stars.mjs` does the same for the web.
- **Measuring** by lengthening a text until it breaks gives up to a character
  less than the slot. For a slot that cuts, read its `max-width` too.

## For phase 6

- `joinLabels` in `useVoiceConstellation.ts`: `Intl.ListFormat(undefined)`, the
  machine's language. Its "and" stands inside a message's brackets, so no walk
  sees it.
- The map's `formatDate`: `toLocaleDateString(undefined)`.
- The kinds of a week, joined with ", ", labels with " · ", and a history row's
  hidden ", {action}".

## Noticed and left alone

- **The page's loading state never shows on the phone.** The record is read
  under `App.tsx`'s own `Suspense` (line 3909), so on a first opening and after
  Retry the app's skeleton stands there, with no line for a screen reader, for
  as long as the reads take: eight seconds with every read held
  (`work/watch-state.mjs`, main's build).
- With the runs unread the note says "Scored session history unavailable and 13
  calendar weeks. The available record is still shown.": a label that is no
  failure is counted as one. "Practice minutes not shown" is counted the same
  way when no run has a length.
- A failed read's own `error.message` is drawn as it is.
- What counts where tells a phone's singer about "the dev site" and "per site
  address".
- The constellation sets text at 9.76 to 12.48 px on the phone, under the page's
  13.
- Web code that finds a button by its English name, and will miss it once those
  screens are translated: `GuitarNightApp.tsx:430`,
  `GuitarRecordingGallery.tsx:311`, `GuitarRecorderDeck.module.css:54`,
  `src/features/tours/coach/showcase-stops.ts:60`,
  `VoiceHistoryPage.tsx:1833`.

## Findings for the Spanish glossary

**Words that meet a budget:**

| English | Spanish | Characters | Budget | |
| --- | --- | ---: | ---: | --- |
| Past match (the pill) | Coincidencia anterior | 21 | 19 | does not fit: 139.3 px of 137 |
| | Voz gemela anterior | 19 | 19 | fits, 129.7 px, by the glossary's `voz gemela` |
| Current match (the pill) | Coincidencia actual | 19 | 19 | fits, 128.1 px |
| | Voz gemela actual | 17 | 19 | fits, 118.5 px |
| Not ranked (the guide) | Fuera de la clasificación | 25 | 25 | fits, since the new split |
| Ranked (the guide) | Para la clasificación | 21 | 25 | fits |
| History unavailable (the pill) | Historial no disponible | 23 | 19 | does not fit: 145.3 px. "Sin historial" (13) does, 79.7 px |
| Mystery portrait (the pill) | Retrato misterioso | 18 | 19 | fits, 121.1 px, by the glossary's `Liga misteriosa` |
| Checking history (the pill) | Cargando historial | 18 | 19 | fits, 123.5 px |

The pill's five were measured in its own font and capitals, in the 137 px it
gives its words (`work/pill-es.txt`).

**Terms this part repeats that have no row**, in main's glossary at 049a029a4:
thread (a skill thread), voice neighborhood, mystery (a portrait), reveal and
revealed, match (a saved match with a singer; the only row for "match" is
`repetir`), gallery, portrait, caricature, starfield, broad guide, shelf,
cabinet, rhythm (the card's heading), filter, carousel and slide (what a screen
reader calls them), note-by-note, score trend, "What counts", epithet or
nickname.
