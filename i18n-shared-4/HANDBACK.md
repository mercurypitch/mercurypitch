# Phase 6, shared part 4: badges, achievements and the week's days: hand-back

Branch `feat/native-v1-i18n-shared-4`, worktree `/home/user/wt/i18n-shared-4`,
on origin/main **d4b8b3f17 (#1597)**. Head **36c58aedc**, five commits. Not
pushed. aetheris007 is author and committer of every commit; no trailers.

Paths that are not in the repository are under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-shared-4/`.

**Done.** The names and lines of the 19 badges and 59 achievements, what the app
says when one is earned, and the Warm-up's week are messages now: 184 keys, 188
strings, in four new modules. In English a singer still reads the server's own
text, always, and the table for the other languages is never loaded. The pins
hold every string before the move and after it. In the pseudo-language not one
of the 173 different texts of the seed is left in plain English. 62 of 65
pictures match main's to the pixel, and the other three differ only in a
length and a pitch measured live. The store's main chunk grows by 1,164 bytes.

**Six things to know before you merge:**

1. **The English diff ends 1**, as the brief foresaw: 169 strings are new to it
   because the script reads no JSON, and each is in `src/db/seed-data.json` letter
   for letter. Nine are gone: the seven day names, which the formatter writes
   now, and two halves of a counted line (The English diff).
2. **No key of a module on main was added, changed or removed.** Three of them
   have a comment changed. The Spanish to write is the four new modules.
3. **My first build of the website failed two of its asserts**: Voice Mirror's
   four pages by 568 bytes, Drum Night by 277. I changed the design and raised no
   ceiling; all seven pass now. What is left is little: **Drum Night has 240 bytes
   under its 528,000**, Voice Mirror's four pages have 1,021. The next part that
   adds to a chunk they load will meet it.
4. **Whoever loads a language loads the marks' table first**:
   `await loadMarkWords()`, then `loadLocale()`. The phone's app does. The website
   has to when it gets a language (What is left).
5. **Your message is done**: `mixedBadges` 14, `mixedAchievements` 17, and the
   note says that the split leaves the word for "new" to either half. I rebased
   over #1595, and since then over #1596 and #1597; no module or pin of mine reads
   a line they changed. The fixups are folded.
6. **Two achievements of the seed cannot be what they say**, and I left them:
   nobody can reach Full Set, and Summit comes a week early (Noticed, 1 and 2).

## Commits, oldest first

| Commit | Subject | Files | Lines |
| --- | --- | ---: | ---: |
| `997afe5b1` | test(progress): Pin the names of the marks a singer earns in English | 5 | +442 -0 |
| `42cd5faa5` | feat(i18n): Give the badges and achievements their messages, by the server's names | 22 | +1101 -39 |
| `3ab9550af` | feat(i18n): Move what an unlock says to messages, read where it is drawn | 6 | +334 -73 |
| `1aed7f494` | feat(i18n): Move the Warm-up's week to messages, its days from the formatter | 6 | +131 -45 |
| `36c58aedc` | docs(i18n): Say how a badge's name is drawn, and what holds it to the seed | 2 | +22 -3 |

41 files, +2030 -160.

## What moved, file by file

| Module, in `src/lib/` | Keys | Strings | Holds |
| --- | ---: | ---: | --- |
| `badges.messages.ts` (`BADGES`, `i18n:badges`) | 57 | 57 | a badge's name, its line and how to earn it, 19 times |
| `achievements.messages.ts` (`ACHIEVEMENTS`, `i18n:achievements`) | 118 | 118 | an achievement's name and its line, 59 times |
| `unlocks.messages.ts` (`UNLOCKS`, `i18n:unlocks`) | 7 | 11 | what the pill, a room's chip and an exercise's stage say when one is earned |
| `warm-up-days.messages.ts` (`WARM_UP_DAYS`, `i18n:warm-up-days`) | 2 | 2 | the sentence a screen reader says for the week's dots, and "today" in it |

A key is the English name the server sends: `First Victory`, `First Victory:
line`, `First Victory: how`. The plan counted 78 lines. There are 97: a badge has
two, one for what was done and one for what to do, and only On Fire's and Streak
Master's are the same twice. So 175 strings, 173 different.

**How a mark finds its words** (a "mark" is a badge or an achievement):

- `mark-words.ts`: `markName`, `markLine` and `markHow`, read at the place that
  draws. In English each hands the server's text straight back.
- `mark-table.ts`: the look-up by the English name, over the two modules. It gives
  a message only where the server's text is, letter for letter, the English that
  message was made from. A mark newer than the build, or a line reworded on the
  server, is drawn as it was sent.
- `unlock-summary.ts`: the one line the notices' store reads, in a file of its own
  for the website's first paint (Decisions, 4). `unlock-copy.ts` hands it on.

**What reads them:**

- `cabinet-view.ts`, `progress-view-model.ts`, `model.ts` (Progress): the cabinet's
  tiles and rows, the shelf, the week a mark was earned in, and the moment, whose
  claim and line go on to the share card. In `model.ts` both are getters.
- `UnlockChip.tsx`: the names behind a room's chip.
- `unlock-copy.ts`: the heading and the names, joined by `formatList`.
- `notifications-store.ts`: an unlock's notice has its words in a getter
  (`sayingUnlocks`), so that one on screen or waiting follows the language.
- `ProfileView.tsx` (Community, which the store build does not show): the name.
  Its tier word is phase 8's.
- `warm-up-days.ts`: the days by `formatDate`, the list by `formatList`; in
  English the list stays as it was (Decisions, 6).
- `app-language.ts` (the phone's app): `loadLanguage` loads the table, then the
  catalogs, before the first frame.

Comments only, in three modules on main: `progress-moment.messages.ts`,
`progress-record.messages.ts` and the app's `progress-page.messages.ts` said that
`{name}` stays as given; a mark's now comes in the reader's language.

**What stays the server's**: the grant engine's keys, the stored records, an
unlock's item and the medal's icon. The website's toast "Badge unlocked: {name}"
is the engine's own text. I checked that a phone never draws it: both ways an
unlock takes there, a room's chip and the pill, write their own words from the
item. Left, as the plan says.

## Which pages load the table

**None of the website's**, neither the table nor the code that would fetch it: it
offers English alone and never calls `loadMarkWords`, so the build drops both. No
chunk holds the table, or the loader's own warning.

**On the phone it is a chunk of its own** (`mark-table`, 7,912 bytes), fetched
for a language other than English. Watched in the browser, in both of my phone builds
(`tools/table-requests.mjs`):

| Build, language | Fetched at launch | First element drawn |
| --- | --- | ---: |
| store, English | nothing, and nothing once Progress is open | 1,367 ms |
| store, pseudo-language | the table, in at 1,374 ms | 1,601 ms |
| all contents, Spanish | the table, in at 1,018 ms, then the catalogs, at 1,080 ms | 1,330 ms |

**What the website's pages do load** is the unlock's words, in `pitch-core`, on the
17 pages that had them already. First paint in bytes, as
`assert-first-paint-budgets.mjs` counts it: my build of 9a8d34815 against main's of
536d45881, the commit it stood on.

| Pages | Before | After | | Left under the ceiling |
| --- | ---: | ---: | ---: | ---: |
| `mirror`, `vocal-range-test`, `voice-type-test`, `which-singer-has-my-vocal-range` | 452,913 | 453,635 | +722 | **1,021** |
| `glass` | 420,270 | 423,133 | +2,863 | 6,947 |
| `glass-game` | 402,889 | 405,723 | +2,834 | 1,079,077 |
| `karaoke`, `karaoke-app`, `karaoke-night`, `vocal-remover` | 394,531 | 398,167 | +3,636 | 52,393 |
| `guitar-night` | 1,513,460 | 1,515,062 | +1,602 | 328,138 |
| `index`, `studio-night`, `ear-lab`, `jam`, `jam-rooms`, `pitch-training` | 4,655,441 | 4,656,611 | +1,170 | 872,989 |
| `drum-night`, by its own assert | 527,599 | 527,760 | +161 | **240** |
| `piano-night`, by its own assert | 307,686 | 307,746 | +60 | |

Twelve of the lessons grow by 29 to 64 bytes. Glass's two pages, Karaoke's three
and the vocal remover load the language layer (`i18n`, 2,164 bytes) for the first
time; Karaoke's, the vocal remover and Guitar Night also the list formatter (580).
The rebase over #1596 and #1597 changed nothing for Drum Night, Voice Mirror's
pages and Glass's. The full table is `work/first-paint-final.txt`.

## The pin tests

Written first (`997afe5b1`) and not touched since. **207 of 207 pass on that
commit, before anything moved, and on the head**, each on an American, a British
and a German machine (`LC_ALL`; `tools/pins-before.sh`, `logs/gates/pins-*.log`).

| File | Tests | Holds |
| --- | ---: | --- |
| `src/features/progress/seed-marks-english.test.ts` | 160 | all 78 names and their lines against the seed, wherever Progress draws one: the cabinet, the shelf, the moment and its card, the week; eleven of them as literals; a line the server words another way |
| `src/lib/unlock-copy-english.test.ts` | 14 | one unlock by its name, for all 78; eleven sets by their count; the names on their own line |
| `src/lib/warm-up-days-english.test.ts` | 23 | each day alone, each as "today", and nine lists |
| `src/components/notice-pill/unlocks-drawn-english.test.tsx` | 10 | the whole text of the pill and of a room's chip with its list, for five sets |

`seed-marks.fixture.ts` holds the 78 rows, read from the seed. The pins and the
walk go over the same ones.

`src/lib/mark-table.test.ts` (6 tests) came with the modules. **It holds both to
the seed: the same 78 names, none missing, none extra, every line letter for
letter.** An edit of the seed fails it until the message follows.

**Existing tests I edited: ten.** No English that a screen draws is asserted
differently.

- `LanguagePreview.test.tsx` (the app's): waits for the language, since choosing
  one now loads the table too, by an import.
- `app-language.test.tsx` (the app's): three tests added. The names come before the
  first frame; they come translated, their catalog loaded once the table is in; a
  phone in English loads nothing for them.
- `progress-page-pseudo.test.tsx` (the app's): two pages added, the cabinet with
  every mark of the seed and the week one was earned in, both also read letter by
  letter.
- `premium-exercises-pseudo.test.tsx`, `warm-up-pseudo.test.tsx`: the week's words
  are off their lists of what stays English, and asserted as messages.
- `WeekDots.test.tsx`, `profile-view-runs.test.tsx`: one test added to each, read
  in English and then in the pseudo-language.
- `progress-record-pseudo.test.ts`, `progress-moment-pseudo.test.ts`,
  `progress-share-pseudo.test.tsx`: comments. The two marks they use are made up,
  so no message names them and they stay on those lists.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` **exits 1**. The whole
output is `work/english-diff-36c58aedc.txt`; here without the 169 lines:

```
i18n-english-diff: origin/main (forked at d4b8b3f17) to HEAD (36c58aedc)
Read 12 changed files at the fork and 19 at the head, and the English of 163 messages modules besides at the head.

Static English that changed. A move keeps each static string exactly as it was:
  only at the fork: "new badge"  src/lib/unlock-copy.ts:48
  only at the fork: "new badges"  src/lib/unlock-copy.ts:48
  only at the fork: "Monday"  src/lib/warm-up-days.ts:165
  ... "Tuesday" to "Saturday", 166 to 170
  only at the fork: "Sunday"  src/lib/warm-up-days.ts:171
  only at the head: 169 strings of achievements.messages.ts and badges.messages.ts

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the head: "{} new badge"  src/lib/unlocks.messages.ts:38
  only at the head: "{} achievement"  src/lib/unlocks.messages.ts:40
  only at the head: "{} achievements"  src/lib/unlocks.messages.ts:41

Static strings the other side builds with values. Name the pin test that covers each one in the pull request:
  only at the head: "Complete 10 practice sessions"  src/lib/achievements.messages.ts:125  (the fork built it: "{} practice sessions")
  only at the head: "Complete 50 practice sessions"  src/lib/achievements.messages.ts:128  (the fork built it: "{} practice sessions")
  only at the head: "Complete 100 practice sessions"  src/lib/achievements.messages.ts:197  (the fork built it: "{} practice sessions")

Strings written a different number of times (one message read in several places is one string):
  "{} new badges": 1 at the fork, 2 at the head

i18n-english-diff: the static English changed (9 strings only at the fork, 169 only at the head).
```

| Listed | On the fork | Pin, passing before the move |
| --- | --- | --- |
| the 169, and the three "Complete ... practice sessions" | in `src/db/seed-data.json`, 172 of 172 (`tools/diff-vs-seed-all.mjs`). The "{} practice sessions" the script found is another line, `src/components/account/local-progress.messages.ts:39` | `seed-marks-english.test.ts:30` to `101`: every name and line, drawn. `mark-table.test.ts:24` and `37` hold the modules to the seed since the move |
| "new badge", "new badges", "{} new badge", "{} achievement", "{} achievements" | `` `${n} ${n === 1 ? one : many}` ``, `src/lib/unlock-copy.ts:25`, called at `48`: a number put before a word | `unlock-copy-english.test.ts:56` to `60`; `unlocks-drawn-english.test.tsx:51` and `57` |
| "{} new badges", 1 to 2 | `src/lib/unlock-copy.ts:46`. Now two messages, alone and beside achievements | `unlock-copy-english.test.ts:50` to `52`, and `58` to `60` |
| "Monday" to "Sunday" | `src/lib/warm-up-days.ts:165` to `171`, a table. `formatDate` writes them now | `warm-up-days-english.test.ts:24` to `29` and `35`; the lists, `48` to `61` |

The script passed no phrase by the rule of one or two words. The one text of the
seed it does not list is "Legend Attempt", which `run-kinds.messages.ts` has too.

## The pseudo-language walk

- `src/features/progress/seed-marks-pseudo.test.ts` (82 tests): each record built in
  English and read once the app has turned, for all 78. **Held to every message of
  both modules** (`noteAsked`, `neverAsked`).
- `src/components/notice-pill/unlocks-drawn-pseudo.test.tsx` (19): the pill, the
  chip and an exercise's stage on the website, each raised in English and turned
  while it is up, read letter by letter, since a name stands inside a message.
  Held to every message of `unlocks`.
- `src/lib/warm-up-days-language.test.ts` (4): the week as Spanish, German and
  Croatian write their days and lists, and in the pseudo-language.
- `src/lib/mark-words.test.ts` (6): English keeps the server's text with a table in
  as well; a read asks for no table; words are drawn again once it is in; a table
  that does not come leaves English, and says so once.
- The app's Progress page, the exercise picker, the Warm-up's path and the
  website's profile, in their existing tests (above).

**42 mutants, 42 caught** (`tools/mutants.py`, `work/mutants-3.txt`): among them
English read from the table, a read that asks for it, a table loaded after its
catalogs, a notice worded when it is raised, a line reworded in the seed alone or in
the module alone, and the week's list left to the phone's region.

## Budgets, and how they were measured

Measured in main's store build at 390 and at 320 px, every mark in every slot, with
the fonts loaded (`tools/measure-marks.mjs`, `measure-notices.mjs`; every width is in
`work/marks.json`). Characters are counted at the English average of each font.

| Slot | Font | Room at 390 / 320 px | Longest English |
| --- | --- | ---: | --- |
| **The chip**, one line, "…" where it is longer: one mark | Inter 600, 14 px | 265 / 233 px | "New achievement: Ten Thousand Notes", 269 px |
| the same, a set, with the arrow | the same | 243 / 211 px | "2 new badges and 14 achievements", 240 px |
| A name in the chip's list | the same | 266 / 234 px | fits |
| The pill's first line, wraps | the same | 302 / 232 px | |
| The pill's names, one line, "…" | Inter 500, 13 px | 302 / 232 px | three names, 361 px: cut |
| A badge's name on its tile, wraps | Inter 600, 14 px | 152 / 266 px (one column) | Harmony Builder, 113 px |
| How to earn it, beside the lock, wraps | Inter 500, 13 px | 134 / 248 px | three lines |
| An achievement's name beside its points, wraps | Inter 900, 15 px | 222 px at 390 | Ten Thousand Notes, 155 px |
| Its line, wraps | Inter 500, 13 px | 284 / 214 px | two lines |
| The shelf: name, and line under it, both wrap | Inter 600, 14 px; 400, 13 px | 118 px | |
| The share card | | claim 54 characters with a mark at 18; line 115 | (Progress part 3) |

| Key | English | Budget | Why |
| --- | ---: | ---: | --- |
| every name | 18 at most | 18 | what the share card's claim counts a mark at, and what the chip holds after its own words |
| every `: line` | 68 at most | 115 | the share card's two lines |
| every `: how` | 43 at most | none | it wraps on its tile, and is drawn nowhere else |
| `one` | 23 | 25 | the chip's 37 characters, less a name of 18, plus `{name}` as written |
| `badges`, `achievements` | 14, 20 | 35 | the chip's 34 with its arrow, and one more: `{n}` is written with three and draws two |
| `mixed` | 27 | 27 | the chip's line takes 36: the two halves below, and 5 for what joins them. The two slots are written with 22 |
| `mixedBadges`, `mixedAchievements` | 14, 16 | 14, 17 | your split of the other 31 |
| `heading` | 15 | none | the website's stage, where it wraps |
| the week's two | | none | only heard |

## Gates

On the head, 36c58aedc, but for the three rows marked 9a8d34815: that was the same
five commits on 536d45881. The last rebase, over #1596 and #1597,
changed nothing in them but the generated index (`git range-diff`), so I repeated what
another part's change can alter. Logs and codes: `logs/gates/`.

| Gate | Exit | |
| --- | ---: | --- |
| The root's `pnpm run typecheck`, whole | 0 | |
| The app's `tsc --noEmit`, whole | 0 | |
| ESLint, no warning allowed, on every code and test file I changed | 0, 0 | on 9a8d34815: 34 of the root's, 5 of the app's |
| Prettier on all 41 files I changed | 1 | on 9a8d34815: **`docs/agent/INDEX.md` alone**, which its script writes; main's own copy fails the same. The other 40 pass |
| The pins on their own commit, before anything moved, in three regions | 0, 0, 0 | 207 tests, 4 files, on 997afe5b1 |
| The pins on the head, in the same three | 0, 0, 0 | the same |
| Every test file of the root's that I added or changed | 0 | 474 tests, 16 files |
| `vitest related` over my 17 sources | 0 | on 9a8d34815: 13,734 tests passed and 1 skipped, 1,100 files |
| The tests #1596 and #1597 brought or changed | 0 | 146 tests, 14 files |
| `vitest run src/lib/i18n` | 0 | 151 tests, 9 files |
| The app's `src/i18n-catalogs.test.ts` | 0 | 4 tests |
| The app's `src/shell/progress`, `src/shell/settings`, `app-language` and `LanguagePreview` | 0 | 755 tests, 85 files |
| The tests that read the source as text | 0 | 139 tests, 16 files |
| `pnpm run test:scripts` | 0 | 410 tests |
| The English diff | 1 | as above |
| `gen-agent-index.mjs --check` | 0 | |
| `bin/layers.mjs` | 0 | 0 new, 0 gone |
| `bin/scan-added.py` | 0 | three dates, all of them in tests |
| `git diff --check`, each commit | 0 | |
| `bin/metrics-cheap.mjs --check` | 1 | only for the four counts it does not measure: no regression in the others |

**Left to the pull request**, as you said: the root's whole lint and format,
`metrics:check` as a whole, the app's whole suite, `pr:validate`, and the builds
without Cloud, for Android and for iOS.

What I can say of `metrics:check`: every count of `metrics-cheap.mjs` is the
baseline's (133 files over 800 lines, 227 layering imports, 583 across features,
332 tests that only check presence, 50 blocks without an assertion). Of the four it does
not measure, the two of cycles are the baseline's as well (38, and no error), none
of them through a file of mine, and the metrics' own lint finds the same five
functions over 15 in my files before and after, none over 50. One function of
`model.ts` (`buildMomentCandidates`) is 203 lines now, over an advisory 200 of that
lint that the check does not count.

## Builds and sizes

Three of them, each on the head and with its asserts. Main's side is the shared build
of d4b8b3f17 for the phone, and of 536d45881 for the website.

| Build of mine | Build | Asserts |
| --- | ---: | --- |
| Store contents | 0 | `assert-bundle` 0, 85 checks |
| All contents | 0 | `assert-bundle` 0, 86 checks |
| The website (`build:e2e`) | 1, as main's here | all seven 0. The 1 is Glassworks' last staging step, whose Git LFS files this container does not have; the bundle is whole by then |

I made the website's because the notices' store is on the first paint of 17 pages.

| | Before | After | |
| --- | ---: | ---: | ---: |
| Files, store contents | 275 | 276 | `mark-table`, new |
| **The main chunk** | 4,609,265 | 4,610,429 | **+1,164** |
| `mark-table`, on demand | | 7,912 | +7,912 |
| `ProgressScreen` | 107,779 | 107,908 | +129 |
| Every file | 15,869,004 | 15,878,238 | +9,234 |
| The main chunk, all contents | 4,616,246 | 4,617,411 | +1,165 |
| Every file, all contents | 16,126,275 | 16,135,506 | +9,231 |

`CommunityShare` grows by 17 bytes and `LevelControl` by 13; two others differ by 6 or
fewer. Chunk lists: `logs/native/store-36c58aedc-chunks.txt` and `all-`, and main's
`chunks.txt` in `base/d4b8b3f17/`. The website's is under Which pages load the table.

## Screenshots

At 390 x 844 (2x), from the store build of each side, over made-up records answered
inside the browser. No page asked another host for anything, and none raised an error.

**62 of 65 pictures are the same to the pixel**, and all 47 lists of the words they
show, with what a screen reader says, are the same line for line
(`shots/before`, `shots/after`; `tools/compare-shots.py`, `compare-words.py`). The
three that differ show something measured live, side by side in
`shots/three-different.png`: the length of a take under Long note's result (2.6 s,
2.5 s), and the voice's cents behind the blur of the exercise picker, twice.

- **Progress**: the page over three records (no mark earned, some, all 78), each
  moment, the cabinet from top to bottom with every mark earned and with none, two
  weeks with a mark, the share sheet, and a mark's card in its three shapes.
- **The unlock**: the pill with five sets; Long note's result with its chip for one
  badge, one achievement, two and three marks, and the open list.
- **The Warm-up's week**: the exercise picker and the path with one day, two and
  today, and the path's end.
- **In the pseudo-language** (`shots/pseudo`, from the all-contents build): **of the
  seed's 173 texts none is left in plain English**; 166 of them are found 384 times
  in the English pictures (`tools/seed-in-words.mjs`). The other seven are the lines
  of seven badges, which only the shelf of the last eight marks draws; the walk holds
  them. What is left in English there is not this part's: the free taste's line on the
  exercise cards, "86% lit", "MP" on the share sheet's mark, and the names of the
  made-up rows. `shots/pseudo-sheet-1.png` to `-3.png` hold sixteen of them side by
  side; those I looked at.

The pictures are of `9a8d34815`. Nothing in them can have changed since: my commits
are the same, and #1596 and #1597 are about Karaoke and the Piano.

## Decisions

1. **In English the server's text, at once, even with the table in.** "Never two
   sources of English" is a line of code, not a promise: `inLanguage` returns the
   text before it looks at anything.
2. **A message stands in only for the English it was made from.** Otherwise a line
   reworded on the server would go on in Spanish as what it no longer says. The
   price: that mark's line is English until its message follows.
3. **The table is loaded by whoever loads a language, never by a read.** My first
   design asked for it on the first read. That brought `loadLocale` to the website, 366
   bytes in the language layer's chunk, which Drum Night loads, and it went over its
   ceiling. It also drew a first frame of English names. Now the app has the table
   before its first frame.
4. **`unlock-summary.ts` is a file of its own**, a leaf the notices' store imports.
   Through `unlock-copy.ts` the store brought the list formatter to Voice Mirror's
   and Glass's pages, which list no names, and Voice Mirror's went over.
5. **A name has 18 characters and a line 115**, everywhere the same, though most
   places wrap: a mark is drawn in all of them, and the tightest decides.
6. **The week's list is `Intl.ListFormat('en-GB')` in English.** `formatList` follows
   the phone's region, and an American one would say "Monday, Tuesday, and today",
   where the app never had that comma. `src/lib/i18n` is not mine to change; the
   share card's day did the same (`dayOf`, Progress part 3).
7. **A notice with both an unlock and a group** has the unlock's words where unlocks
   are merged. No caller passes both.
8. **The website's profile reads `markName` too**, though it offers no language
   yet: the name was one word away, and in English it costs nothing.

## Noticed and left alone

1. **Full Set cannot be reached.** It asks for 20 badges (`required: 20` in the
   seed), and there are 19.
2. **Summit comes a week early.** "Finish every week of the Ascent" takes 6
   (`required: 6`), and the Ascent has 7 (`ASCENT_WEEKS`, `path-content.ts`). Its note
   for the translator says six.
3. Two names do not say what they count, as their notes tell the translator: "10
   Notes" is ten runs, and "Double Session" takes three.
4. "New achievement: Ten Thousand Notes" is 4 px too long for the chip at 390 px and
   ends in "…", on main too. So do three long names on the pill's second line.
5. **Every module's `budgets` ship in the bundle**, about 100 bytes each, though only
   tests read them. With the two ceilings above that may be worth a fold.
6. `CommunityShare` is in both phone builds, where the app has a Community page of
   its own that draws no mark.
7. Two tests of `app-language.test.tsx` ("starts in English past the deadline",
   "switches in place past the deadline") fail when each is run alone with `-t`, on
   main too. In the whole file they pass. I did not look into why.

## What is left for the next part

- **The Spanish** of the four modules: 188 strings, 185 of them different. The loader
  goes into each module's third argument, as elsewhere; `loadLanguage` has the order
  right already.
- **Phase 8, the website's languages**: whoever loads a language there awaits
  `loadMarkWords()` before `loadLocale`, or the marks stay English. That brings the
  table (a chunk on demand) and `loadLocale` (366 bytes, on Drum Night too) to its
  pages: the ceilings have to be looked at first.
- **Phase 8, too**: the tier word in `ProfileView.tsx`, and the engine's toasts
  ("Badge unlocked: {name}").
- **A part that draws a mark somewhere new** reads `markName`, `markLine` or
  `markHow` there, and keeps the server's name in what it stores or compares.
- **A test that reads a mark in another language** needs `beforeAll(loadMarkWords)`.

CONVENTIONS section 9 has all of it, beside the notes on names the server sends.

## Notes for the next move

- **Build the website once when `src/stores/notifications-store.ts`, or anything it
  imports, gets an import.** The chunk it lands in (`pitch-core`) takes every
  unnamed module it reaches, and 17 pages load it before their first paint. Neither
  a test nor a phone build shows it.
- `tools/first-paint-bytes.mjs <before dist> <after dist>` gives each page's first
  paint in bytes with its ceiling, and the chunks that grew. `web-pages-with.mjs
  <dist> "<label>=<text>"` says which pages load the chunk that holds a text.
- **A name inside a message passes the usual sweep**: "Milestone: First Victory" is
  bracketed whole. `plainIn` reads letter by letter and finds it.
- `tools/shots-marks.mjs <base> <out> [locale] [steps]` takes the 65 pictures and
  their words in three minutes.
- Pins that fail with "no tests" in a copy of the tree with linked `node_modules`:
  the copy's vitest needs `server: { fs: { strict: false } }`.

## For the Spanish glossary

**No word of the glossary is too long.** What it has, against the budgets:

| Key | English | Spanish | Characters | Budget |
| --- | --- | --- | ---: | ---: |
| `one` | New badge: {name} | Nueva insignia: {name} | 22 | 25 |
| | New achievement: {name} | Nuevo logro: {name} | 19 | 25 |
| `mixed` | {badges} and {achievements} | {badges} y {achievements} | 25 | 27 |
| `mixedBadges` | {n} new badges | {n} insignias | 13 | 14 |
| `mixedAchievements` | {n} achievements | {n} logros nuevos | 17 | 17 |
| Voice Print | | Huella vocal | 12 | 18 |
| Legend Attempt | | Intento en Legend | 17 | 18 |

**The 78 names have no row**, and are the ones to settle first. What to look out for:

- **First Steps and the shelf Beginnings.** The shelf is `Primeros pasos` already,
  the natural words for the badge, and both stand in the same cabinet.
- **Legend Attempt** is an achievement and a kind of run: the run's label,
  `Intento en Legend`, for both.
- **Names of a person**: Challenger, Composer, Songwriter, Regular, Collector,
  Headliner, Drill Sergeant, Sound Engineer, Scale Scholar, Echo Artist, Streak
  Master, Drill Master, Challenge Master, Legend Keeper; and adjectives that would
  agree with one: Warmed Up, Well Rounded, Dependable, Consistent, Prolific. The notes
  ask for what was done, not who did it, so that no name gives the singer a gender.
- **Names that come in pairs or sets**: Thousand, Ten Thousand and Hundred Notes;
  Fifty and Hundred Days; Wide and Deep Repertoire; Month and Season Unbroken; First,
  Second and Third Voice (a choir's word, and here a place on a board).

**Terms of the lines with no row, or with one that does not fit:**

- **drill** is an exercise here ("Finish 25 exercise drills"), so `ejercicio`. The
  glossary's row is the Ear Lab's, `pruebas`.
- **practice session** is one run of any kind, so `ronda` rather than `sesión`.
- **board**: `clasificación` for a Legend's. The Community board is a list of what
  singers shared, and that word would be wrong.
- **on target** (a note): `afinada`, by the row for "on pitch".
- **the twelve kinds of challenge**: scale, harmony, range, and call and response have
  a word in a row about something else (`escala`, `armonía`, `rango`, `llamada y
  respuesta`). Basics, high note, low note, speed, perfect pitch, interval, agility and
  dynamics have none.
- **friends, to follow** (a singer); **playlist** (Progress says `Listas creadas`);
  to **split a song into stems** (Progress says `Pistas separadas`); **weekend days**;
  **in a row** (the row for streak has `3 días seguidos`).
- **A badge's two lines** differ: `: line` is what was done, under a badge that is
  earned, and `: how` what to do, beside the lock. In English most differ by "a" and
  "any" alone.
