# Phase 5, Cloud part 2: the import of a song, its queue, and review access: hand-back

Branch `feat/native-v1-i18n-cloud-2`, worktree `/home/user/wt/i18n-cloud-2`. Head **0b9a9342a**, 10 commits, aetheris007 author and
committer of each, no trailers, nothing pushed. The working tree is clean. It stands on main's 5895c1e64, where it was forked: you said you
rebase it.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-cloud-2/`.

**Seven things to know first**

1. **No English changed.** The 73 pins pass on the commit before the move and on the head. The old code and the new give the same words, byte
   for byte, in every state I could name: 76,127 lines a side, in two regions. Of 94 pictures
   a side, 92 are the same pixel for pixel. The other two differ in how one line is drawn, not in what it says (see "Screenshots").
2. **The English diff exits 1, and I left it so.** Four sentences of the sheet that asks were built from phrases on the fork ("while {} sent,
   {}"). The script cannot join them, and the pins hold each one. See "The English diff".
3. **Review access is filed in `KARAOKE_STAGE_2_ANDROID`, not in `KARAOKE_STAGE_2` as your message says.** An iOS build folds it away, so in the
   first list every iOS build would fail. The check on Cloud's modules reads both lists now. I made the iOS build to prove it.
4. **The build without Cloud is main's**: the same 272 files, each of the same size, and none of the three modules in it.
5. **"Untitled song" is a message, against the plan.** It is never saved: `songTitleOf` works it out each time a title is drawn.
6. **What the app saves with a song stays English in every language**, and a launch in another language over it is tested. The studio's card draws
   that saved line as it is. See "Noticed".
7. **No key of a module on main was added, changed or removed.** The three modules are new and have no Spanish yet: 74 messages, 94 strings. The
   owner reads 13 of them before their Spanish ships.

**For your rebase.** I merged my head with main as it is now, 7361b204c (#1608), in a scratch copy. Two files conflict: `bundle-languages.test.mjs`, where only the
count differs (**16 surfaces**), and the generated `docs/agent/INDEX.md`. With both settled, the tests of the Karaoke room, the studio's, the language layer's and the
bundle scripts' pass there: 79 files and 1,236 tests in the root, 36 and 386 in the app (`logs/merged-tests-2.log`). Both typechecks end 0 there too (`logs/merged-typecheck.log`, `logs/merged-app-typecheck.log`). #1607's rule, which leaves the
budgets out of a build, takes my three modules as they are (`tools/limits.mjs`).

## Commits, oldest first

| Commit | What |
| --- | --- |
| d69cb480a | test(i18n): Pin the English of a song's import, its queue and review access |
| 3318e25f4 | feat(i18n): Move a song's import and its queue to messages |
| 53138fa86 | feat(i18n): Move Play's review access to messages |
| 198299fbc | test(i18n): Walk a song's import, its queue and review access in the pseudo-language |
| fdfa41a03 | feat(i18n): Hold the import, the queue and review access to the room they have |
| b703b9ec6 | test(i18n): Launch the import's queue in another language over what it saved |
| 3e9c0fc66 | docs(i18n): Say what the import and its queue taught the move |
| 00be6e349 | test(i18n): Hold the import queue's percentages to the app's language |
| 979602a28 | test(i18n): Assert what a walk leaves in English in the walk's own test |
| 0b9a9342a | docs(i18n): Name the room's lines that say what the import's say |

22 files, 2,560 lines added and 174 removed. 8 of them are the tests and their fixture: 1,834 and 20. The commits after fdfa41a03 change tests, docs and comments alone, so the bundles, which I made on it, are the head's.

## What moved, file by file

Three new modules, all `*.cloud.messages.ts` in `src/features/karaoke-room/` (`tools/count-messages.mjs`):

| Module | Messages | Strings |
| --- | ---: | ---: |
| `karaoke-import.cloud.messages.ts` (`SONG_IMPORT`, `i18n:karaoke-import-cloud`) | 15 | 20 |
| `karaoke-queue.cloud.messages.ts` (`KARAOKE_QUEUE`, `i18n:karaoke-queue-cloud`) | 45 | 59 |
| `review-access.cloud.messages.ts` (`REVIEW_ACCESS`, `i18n:review-access-cloud`) | 14 | 15 |

| File | Lines, main and now | What its words read now |
| --- | ---: | --- |
| `KaraokeImport.tsx` | 447, 455 | `SONG_IMPORT`. The sheet keeps files and reasons, not words, so an open one follows the language. `sendEstimate` is `keepOpenLine`, which gives a whole sentence. The cross reads `ROOM_KIT.close`; its `closeLabel` prop, which nobody passed, is gone |
| `karaoke-import-checks.ts` | 140, 184 | `KARAOKE_QUEUE`. A refusal keeps its shape, `{ title, body }`, and reads its words in getters (`refusing`). The queue's own three refusals are worded here too, which is what let the queue get shorter |
| `karaoke-import-queue.ts` | **799, 794** | `KARAOKE_QUEUE` in `importRowLine` and in the notice of a song that is ready. Percentages go through `formatPercent` |
| `KaraokeLibraryImports.tsx` | 181, 185 | `KARAOKE_QUEUE` |
| `karaoke-review-access.ts` | 96, 100 | `REVIEW_ACCESS`; an answer keeps its reason as a getter |
| `KaraokeReviewAccess.tsx` | 118, 120 | `REVIEW_ACCESS`. The screen keeps the answer, not its line |
| `scripts/assert-bundle.mjs`, `scripts/bundle-languages.mjs` | | a row for each id under Cloud's switch, and a heading for the Android list, which both checks read like the first |
| `src/lib/karaoke-song-card.messages.ts` | | a comment: the queue says "Waiting to be sent" too |

### Left in English, on purpose

- **What is saved with a song that was not sent**: `NOT_SENT`, `copyGone()` and `CUT_OFF_BY_RELOAD` in `karaoke-import-queue.ts`. The queue tells the
  three apart by their text at the next launch, and phones have them on disk. A row draws a message chosen by the reason.
- **The line for support**, "A Karaoke song expired on the server before it reached my {device}.", by the owner's word. The comment beside it
  says so.

## Pin tests

Three files and a fixture (`song-import.fixture.ts`), 73 tests, written first. They pass on d69cb480a and on the head, and are the same files on
both.

| File | Tests | What it holds |
| --- | ---: | --- |
| `karaoke-room/karaoke-import-english.test.tsx` | 38 | the button; the whole sheet that asks, for one song and for two, on a phone, an iPad and an Android tablet, part 1's paragraphs with mine; how long sending takes at each side of its thresholds, one song to fifteen; each file that is refused, at its limits; a song left out, for each reason; no room, a full queue, a song that is here or on its way; no songs left, on each device |
| `karaoke-room/karaoke-queue-english.test.tsx` | 23 | each row in every state, with its buttons, on each device; every whole percent from 0 to 100; the line over the songs; the notice; the new song's mark; the support line; **what is saved with a song**, and a row over what an older build saved |
| `shell/settings/karaoke-review-access-english.test.tsx` | 12 | the row, the field, the button, and each answer of the server |

**Beyond the pins** (`tools/every-state.sh`, `logs/every-state.log`): on copies of both commits, every row state at every percent, every refusal over a
range of sizes and lengths, the sheet at every count and size, and every answer to a code, on five devices. 76,127 lines a side with 871
different texts, in en_US in Los Angeles and es_ES in Kiritimati: the same, byte for byte. Each run's exit code is its own, as you warned.

**They can fail.** `tools/mutants-mine.mjs pins` added a letter at the start and at the end of each of the 94 strings, one at a time: 188 of 188 caught
(`logs/mutants-pins-1.log`, `-2.log`).

**Existing tests I edited**: `assert-bundle.test.mjs` and `bundle-languages.test.mjs`, for the three ids, the second list and the count of
surfaces (15 on this base). No test of the import, its queue or review access changed.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main`: **exit 1**, "the static English changed (1 string only at the fork, 4 only at the head)". The
whole output is `logs/gates-head/english-diff.log`. The script is not changed, and no message was worded for it.

| Only at the head | What the fork built it from | Pin (`karaoke-import-english`) |
| --- | --- | --- |
| "Keep Mercury Pitch open while it is sent, about half a minute." | the template at `KaraokeImport.tsx:376`, `them('it is', 'they are')` in it, and `sendEstimate` at `:75` | "reads for one song", "says how long %s takes" |
| "... while it is sent, about a minute." | the same, `:76` | "says how long %s takes": just over 40 MB, 50 MB |
| "... while they are sent, about half a minute." | the same, `:75` | "reads for several", "says how long %s takes" |
| "... while they are sent, about a minute." | the same, `:76` | "says how long %s takes": just over 40 MB, 90 MB |

"about half a minute" (`:75`) is the one only at the fork.

**Phrases that pass by its rules for short ones**, all of the fork:

| Phrase | Why the script passes it | Pin |
| --- | --- | --- |
| "these songs" (`KaraokeImport.tsx:372`) | by chance: "{n} songs" builds it. Its real place is `sends.more` | `karaoke-import-english`, "reads for several" |
| "it is", "they are" (`:376`) | they stand in the four sentences above | the same, both sheets |
| "1 song is yours." (`karaoke-review-access.ts:89`) | "{n} song is yours." builds it | `karaoke-review-access-english`, each answer |

**Strings built with values**, each with its pin (I matched every listed string with its pin: `logs/pins-for-diff.log`):

| On the fork | At the head | Pin |
| --- | --- | --- |
| "Sends: {} to our server, which splits {} into voice and music." (`KaraokeImport.tsx:372`) | two whole sentences | `karaoke-import-english`, both sheets |
| "about {} minutes" (`:77`) | in "... while they are sent, about {n} minutes." | the same, 2, 3 and 13 minutes |
| "The songs you imported stay on {} and still play." (`:429`) | whole, by device | the same, "says so to a subscriber" |
| "Not enough space on {}" (`karaoke-import-checks.ts:95`, `135`) | whole, by device | "says there is no room", "finds no room for its copy" |
| "... {}" ending in "Nothing was used." (`:109`, `115`, `121`, `128`) | whole, "50 MB" and "12 minutes" written out | "says why: %s", every file that is refused |
| "Free up about {} MB and try again. {}", "Free up some space and try again. {}" (`:136`, `96`) | whole | "says there is no room", "finds no room for its copy" |
| "Up to {} songs can wait at once. ..." (`karaoke-import-queue.ts:410`) | whole, "15" written out | "finds the queue full" |
| "Waiting for a connection. It is sent when {} is back online." (`:648`) | whole, by device | `karaoke-queue-english`, "wait for a connection" |
| "Sending · {}%", "Sending again · {}%", the same with "The app closed before it finished.", "Separating · {}%" (`:651` to `665`) | `{percent}`, its sign written by the language | "write each whole percent with its sign" |
| "Saving to {}", "This song expired ... reached {}.", "Not enough space on {}. ...", "The song could not be saved to {}.", "The copy of this song on {} is gone. ..." (`:667` to `681`) | whole, by device | "say where each song is, on a %s" |

**Written a different number of times**: "No songs left this month", "OK", "Nothing was used." and "Review access is not available yet." twice on
the fork and once now. "This song could not be sent. Nothing was used." once on the fork and twice now: the saved line, and the message beside it.

## The pseudo-language walks

Two files, 51 tests: `karaoke-import-pseudo.test.tsx` (39) and `karaoke-review-access-pseudo.test.tsx` (12). Each state is opened in English and
turned while it is up, and as many lines are there after, none with a plain letter but for a song's title. Each file ends by holding its walk
to every message and every case of its modules. The first file also holds:

- what is saved in English while the app is in another language, and **a launch in that language over what was saved**;
- the percentages in Spanish ("45 %", with its no-break space);
- the numbers the words write out (50 MB, 12 minutes, 15 songs, 20 MB) to the constants the code holds a song to.

**They can fail.** `tools/mutants-walk.mjs` put each of the 77 places that read a message back in plain English, one at a time, on the head: 77 of 77
caught (`logs/mutants-walk-head.log`). And `tools/mutants-hand.mjs` made 30 mistakes that a move
can make, by hand and one at a time (a refusal that keeps its words, data saved from the messages, one device for all, a limit that is no longer the
constant's): the pins and the walks catch 30 of 30 on the head (`logs/mutants-hand.log`).

No function child in these files returns a string, which would be read once (`tools/once-children.mjs`).

## Budgets, and how they were measured

Each slot was measured at 390 by 844 and at 320 by 568 in a store build, in its own font (`tools/measure-import.mjs`), then **drawn with texts of its full
length**, English and Spanish, with its neighbors at theirs (`tools/hold-import.mjs`, numbers in `tmp/measure/`). My first numbers broke five of those lines, so I
shortened seven budgets by a character. The comment over each `BUDGETS` says what each slot is.

| Messages | Budget | The room |
| --- | ---: | --- |
| `SONG_IMPORT.importSong` | 28 | never wraps, so held to 320 px: 218 px of Inter 600 at 15 px. At 390, 288 |
| `.separateOne`, `.separateMore` | 29 | the sheet's title beside its cross, 302 px of Inter 600 at 20 px |
| `.separate`, `.cancel`, `.ok` | 43 | a button as wide as the sheet, 326 px of Inter 600 at 15 px |
| `KARAOKE_QUEUE.waitingTurn`, `.waitingSongs`, `.waitingSubscribe`, `.queued`, `.saving` | 43 | a song's line on its way, 284 px of Inter 400 at 13 px. It changes while the singer looks, so one line keeps the rows under it still |
| `.sending`, `.sendingAgain`, `.separating` | 47 | the same; `{percent}` counts 9 as written and draws 5 |
| `.separateAgain` / `.askSupport` | 16 / 14 | a pair of buttons, 224 px of Inter 500 at 14 px for the words of the two |
| `.tryAgain`, `.subscribe`, `.remove` | 15 | the same row, one of the first two with the third |
| `.open` | 16 | 120 px of Inter 650 at 14 px beside the notice's words |
| `REVIEW_ACCESS.group` / `.row` / `.code` | 45 / 34 / 47 | a group's title in capitals, 322 px; its row, 258 px; the field's label, 310 px |
| `.redeem`, `.checking` | 30 | the button less its padding, 266 px of Inter 600 at 17 px |

Everything else is a sentence that wraps and pushes nothing off, so it has none.

**The sheet that asks can take little more.** It stops at 68 % of the screen and scrolls, with its buttons at the foot. At 390 by 844 that is 574 px:

| What it asks about | English takes | To spare |
| --- | ---: | --- |
| one song | 468 px, 502 with an iPhone's insets | 72 px: three lines |
| two songs, sent in minutes | 524 | 50 px |
| two songs and two left out | 574 | none: a likely Spanish scrolls by 18 px |

It scrolls in English already on small phones: at 375 by 667 one song hides 14 px, two 36, two with two left out 104; at 320 by 568 one song hides 82.

## Builds, chunk lists, sizes

Four native builds on fdfa41a03, each with `assert-bundle.mjs` on it (`tools/build-head.sh`, `logs/builds-head.log`, `bundles/head-*/`):

| Build | Exit codes | Files | All of it, main's and mine |
| --- | --- | ---: | --- |
| store contents | build 0, assert 0 | 276, as main | 15,889,403 to 15,893,943 (+4,540) |
| all contents | build 0, assert 0 | 280, as main | 16,170,579 to 16,175,113 (+4,534) |
| without Cloud | build 0, `cap sync` 0, assert 0 (with the Android assets), `assert-native-plugins` 0 | 272, as main | 15,770,029 to 15,770,029 (0) |
| iOS store binary | build 0, assert 0, `assert-no-portable-console` 0 | 249 | made for the filing alone, so not compared |

- **The native main chunk**: 4,599,358 to 4,602,871 bytes in the store build (**+3,513**), 4,606,345 to 4,609,852 with all contents. The import's
  own chunk, `KaraokeImport`, 10,630 to 11,694 (+1,064). `KaraokeRoomStage` is 32 bytes smaller: the words of the rows' buttons, about 200 bytes, moved from
  it to the main chunk, where the queue has to be. One small shared chunk loses 5.
- **What the growth is** (`tools/growth.mjs`): about 990 bytes are the device's, since eight sentences are written out three times. 320 are the budgets, which
  #1607 leaves out. The rest is the tables' keys and the code that reads them.
- **Without Cloud** no file has another size, and with the hashes out one file of 634 differs, by the commit's own id
  (`tools/same-but-names.py`). Of my 78 strings of three words or more, the store build and the one with all contents hold 78. The one without
  Cloud holds 4 ("This file is empty", "This song is too big", "This song is too long", "Waiting to be sent"), which other modules say; main's own holds
  the same 4 (`tools/words-in.mjs`).
- **The assert**: "Cloud's messages are filed under KARAOKE_IMPORT in KARAOKE_STAGE_2 (15 surfaces ...)", 28 pieces of the import, and 2 of review
  access. The iOS build says "carries no Play's review access", and holds `i18n:karaoke-import-cloud`. I also read the store bundle as an Android and
  as an iOS build: it passes as the first and fails as the second, by review access (`logs/assert-store-as-*.log`).
- **The others are the pull request's**: the Android binary, the iOS one on the merged tree, and the web's `build:e2e`. The web cannot change: none
  of this part's code is in main's web bundle (`base/5895c1e64/web`).

## Screenshots

`tools/shots-import.mjs <url> <folder> [pseudo]`: 94 pictures a side. The words of the sheet, the list or the screen each one is about, shown and spoken,
are written beside it in `said.txt`. Every request to another host is refused (none was made), and the song server and the store are stand-ins in the page. The
same script, clock and data for each side.

| Side | Bundle | Folder |
| --- | --- | --- |
| Before | main's store build, `base/5895c1e64/store` | `shots/before/` |
| After | my store build | `shots/after/` |
| Pseudo-language | my all-contents build | `shots/pseudo/` |

- **What they show**: the import's button over the songs (8) and in the studio (3); the sheet that asks (18); every reason a song cannot be sent (15); no songs
  left this month (5); the queue with a row in each state (5) and each state on its own (18); a song that is ready (4); review access (18). On a phone at 390 and
  320 px, an iPad and an Android tablet, light and dark.
- **Pixels** (`tools/compare-shots.py`, `logs/compare-shots.log`): 94 compared, 92 identical, **2 different**: `used-ipad` and `used-tablet`, by 268 and 343 pixels, all in the
  line "The songs you imported stay on this iPad and still play." On main that line is three pieces of text, with the device's name in the middle, and now
  it is one, so some letters stand a fraction of a pixel aside. With my line cut into main's three pieces in the page, both pictures are main's to the
  pixel (`tools/three-nodes.mjs`, `shots/after-three-nodes/`). On the three phone pictures of that sheet no pixel moves.
- **Words** (`tools/compare-said.py`, `logs/compare-said.log`): the same in all 94. The tool lists six steps, since it compares pieces: the five of the
  sheet above, and the mark on a new song, whose space is a piece of its own now. The browser reads that row to a screen reader as "Evening bell New 3:05"
  on both sides (`tools/new-mark-name.mjs`).
- **The four of the front door were taken again on both sides** with the developer console's handle hidden: its number counts the console's lines and
  changes from run to run.
- **In the pseudo-language** no string of this part is left in plain English (`tools/pseudo-lines.py shots/pseudo`: 1,837 lines, 39 different ones with a plain letter,
  none of them mine). What stays plain is the songs' titles and credits, the room's words and the lyrics' sizes (both moved in #1606, after my base), and the
  Settings groups of `KaraokeSongsGroups.tsx`. I looked at all 94: none of this part's words is cut off or pushed out.

## One import, from end to end

The repository has a walk of an import against a stand-in server, `node scripts/probe-bundle.mjs --karaoke-only`. No workflow or package script runs it. **It stops
at the tap on Import, on main's bundle as on mine** (`logs/probe-main.log`, `logs/probe-head.log`): see "Noticed".

`tools/probe-in-hand.sh` gets it past that, and the script is not edited: the file goes to the import's own input, and the stand-in says 404 to what it does not
know. Then it goes to its end on both bundles, at 393 by 852 and 390 by 844, and passes the same 24 steps (`logs/probe-in-hand-main.log`,
`logs/probe-in-hand-head.log`). It reads the sheet that asks line by line, "Sending · 0%", "Waiting for a studio slot", "Separating · 62%" and "Saving to this
phone", and the new mark. It plays the song, closes the app and opens it, plays the song again, removes it, and opens the offer. It does not try the phone's
picker, since the file is handed over.

- One number in those steps differed: the offer's Subscribe button with the phone on its side, at 240 px on main and 239 on mine. The walk reads it while the
  sheet still moves. Read on until it stands still, in two more runs a side, it ends at 237 on both, at both sizes (`logs/probe-in-hand-raw-*.log`). That sheet is part 1's.
- Its one finding is main's too and not of this part: a switch in Settings takes a tap 4 px beyond what it draws, on purpose (`settings.css:682`), and the walk
  counts that as too wide. So it exits 1 on both.

## Gates

All on the head, 0b9a9342a (`tools/final-gates.sh light|heavy|related`, the logs and exit codes in `logs/gates-head/`).

| Gate | Exit | What it says |
| --- | ---: | --- |
| `node scripts/i18n-english-diff.mjs origin/main` | **1** | 1 string only at the fork and 4 only at the head, as told under "The English diff" |
| `node scripts/gen-agent-index.mjs --check` | 0 | up to date |
| `git diff --check` | 0 | |
| `layers.mjs` | 0 | 0 new, 0 gone |
| `metrics-cheap.mjs --check` | **1** | no regression. It ends 1 because it does not measure the complexity and the import cycles, which the baseline has. Without `--check` it ends 0 with main's counts: 133 files over 800 lines, 227 layering imports, 332 presence-only tests, 50 tests without an assertion |
| Complexity and import cycles, of the files I changed, on main and on the head (`tools/complexity-both.sh`) | 0 | the same: no function over a cognitive complexity of 15, 15 findings of the audit rules on each side, no cycle new or gone (`logs/complexity.log`) |
| `scan-added.py` against 5895c1e64 | 0 | one finding, meant: `'cancelled'` in a pin, which is the store's own status |
| `vitest run src/lib/i18n` | 0 | 9 files, 151 tests |
| The app's catalogs test | 0 | 4 tests |
| The bundle scripts' tests | 0 | 2 files, 57 tests |
| `pnpm run test:scripts` | 0 | 410 tests |
| Prettier on what I changed | 0 | 21 files. The generated `docs/agent/INDEX.md` is left out: main's own copy fails prettier too |
| The tests that read sources as text (`tools/text-readers.sh`) | 0 | 59 files and 1,032 tests in the root, 23 and 263 in the app |
| Root typecheck | 0 | |
| App typecheck | 0 | |
| ESLint on the `.ts` and `.tsx` I changed | 0 | 16 files, no warning. No script of the repository lints the four `.mjs` |
| `vitest related`, the root | 0 | 42 files, 764 tests |
| `vitest related`, the app | 0 | 39 files, 333 tests |

**Not run, and left to the pull request**, as you said: the root's whole lint and format, `metrics:check` as a whole, `pr:validate`, both whole suites, and the
Android, iOS and web builds.

## Decisions where the brief left a choice

- **Three modules, by who reads them.** The import's button and its sheet are lazy, with the room. The queue runs from the app's first screen, so its
  words are in the main chunk. Review access is Android's.
- **How long sending takes is part of a whole sentence**, one for each length, and not a value read in the middle of it. The plan offered the
  second. `carriesOn` follows, since it is the same after each.
- **One song is never said in minutes.** It is 50 MB at the most, under a minute, so "it is sent, about {n} minutes" would be a sentence no
  phone can say. A test holds it to that.
- **`sends`, `keepOpenOne` and `keepOpenMore` are a `select`**, not a `plural`: they agree with a count they do not show. "Separate this song?" stands
  apart from "Separate {n} songs?" for the same reason: it has no number, and in some languages `one` is also 21.
- **The limits are written out** (50 MB, 12 minutes, 15 songs, 20 MB), as in part 1. The constants say so beside them, and a test compares the two.
- **The percent sign is the language's**: `{percent}` comes from `formatPercent`, as on the studio's card.
- **"Waiting to be sent" and "Untitled song" are my own**, though other modules say them. The queue is in the main chunk and would pull each
  module in. The notes name the others.
- **OK, Cancel, Remove, Try again, Subscribe and Open are my own** too, each with its slot's budget.
- **The plan has the confirm sheet's buttons side by side.** They stand one over the other.

## For the owner, when the Spanish is written

These say what is charged, or that nothing is. Each has MONEY in its note:

- **`SONG_IMPORT`**: `stillPlay`.
- **`KARAOKE_QUEUE`**: `emptyText`, `notASongText`, `tooBigText`, `tooLongText`, `noRoomText`, `noRoomForCopyText`, `onItsWayText`, `alreadyYoursText`,
  `queueFullText`, `notSeparated`, `notSent`, `againUses`.

## For the Spanish glossary (`docs/i18n/glossary-es.md`)

**Every tight slot holds a likely Spanish.** The closest is `separateAgain`, 16 characters: "Separar de nuevo", "Separar otra vez" and "Volver a
separar" are 16 each. `tryAgain` holds "Reintentar" and not "Vuelve a intentarlo" (19 of 15). `askSupport` holds "Escríbenos" and "Pedir ayuda", and not
"Escribir a Mercury Pitch". `noRoom` takes two lines, as in English.

**Terms with no row**

- "Nothing was used.": it is one of the month's songs that was not used. Nine paragraphs and a row end so, and it should be one sentence everywhere.
- "It was given back.": the month's song is the singer's again, not the file.
- "The studio is busy", "a studio slot": the machines on our server. `Estudio de Karaoke` is the name of the screen where songs are kept, so another
  word may be needed.
- "Left out:", before a song that cannot be sent. Its reason stands after it without a full stop, and over a sheet of its own.
- "expired", of a song the server deletes after a day.
- "App review", "Review access", "Review code", "Redeem": Google's reviewers read them, and every singer on Android sees the row.
- "is ready to sing", of a song.

**Rows that already serve**: `importar`, `separar`, `Archivos`, `Pendiente de envío`, `Cancelar`, `Cerrar`, `Reintentar`, `Suscribirse`, `Eliminar`, `sin conexión`, `este
teléfono`, `este iPad`, `esta tableta`, `86 %`, `Se usa 1 de tus 20 canciones`.

**Lines that must match others**: `importSong` and `separate` are named by the studio's guide (`tapImport`, `tapSeparate` and `pickFromFilesText` in
`karaoke-room.cloud.messages.ts`). `waitingTurn` is the studio card's `waiting`, `untitled` the room's `untitledSong`, and `againUses` the second sentence of the
room's `importAgain`.

## Noticed and left alone

- **The studio's card draws the saved error as it is** (`UvrSessionResult.tsx:499`, `session()?.error ?? ...`), so "This song could not be sent. Nothing was
  used." will stand there in English in every language, while the room's row says it in the singer's. The card could ask the queue for the reason, as
  the row does. Phase 6 or a part of the studio's.
- **After a launch, a song that is being saved can say "Waiting for a studio slot"**, when several were on their way.
  `reconcileInterruptedSessions` (`src/stores/uvr-store.ts`) writes its state after the queue has set `finalizing`. I saw it with a stand-in server that answers at
  once. It rights itself when the song is saved.
- **`KaraokeSongsGroups.tsx` is in nobody's part**: `cloud-parts.md` gives it to Karaoke part 3, `karaoke-parts.md` to Cloud. It still holds "Songs on this phone",
  "Imported songs", "Remove", "Remove imported songs" and "The example songs are part of the app and stay.".
- **`yourDevice` in `src/lib/device-noun.ts` has no reader but its test now.** `thisDevice`, `thisDevicePossessive` and `yourDevicePossessive` had none before.
- "Not enough space on this phone" takes two lines at 390 px in English.
- **The repository's walk of an import is out of date on main**, in two places. It waits for the phone's picker at a fresh install's first tap on Import, where the
  app opens the offer by design (`import-gate.ts`). And its stand-in breaks off every request it does not know, after which the app holds its others back, the
  one for an identity too: the sheet that asks then says "Uses 1 of your songs.". `tools/file-in-hand.mjs` has a change for each.
- **"Can't reach Mercury Pitch's servers from this network. ..."** (`src/db/api-fetch.ts:70`), a notice the whole app shows, is still English in every language. It
  stands over review access in two of the pseudo pictures.
- The room's modules (Karaoke 2) do not name mine back beside `untitledSong` and `importAgain`: a line in each note would help the translator.

## Notes for the next move

The first five are in `CONVENTIONS.md` section 9, beside their topics.

- **Cloud's copy that an iOS build folds away goes in `KARAOKE_STAGE_2_ANDROID`.**
- **Words that never wrap get the slot's width at 320 px**, since they leave their box there first.
- **A song of the import's queue opens in a local build**: name it in `karaoke-room-imports` in the browser's storage, and answer the song server in the page.
- **An object handed on with its words keeps its shape and reads them in getters.** What keeps one word of it keeps a function.
- **An error the app saves and tells apart by its text stays English, and only a launch in another language proves it.** My walk missed a constant taken
  from the messages, because a test loads its modules in English. A mistake I made by hand showed it.
- **A walk's assertion belongs in the test's own body.** The metrics count a test without `expect(` in it, and eleven of mine asserted in a helper. The helper
  gives back what is left in English now, and the test holds that to nothing.

## What phase 6 has to look at

- The saved error on the studio's card, above.
- Plain digits in the sizes (`{mb}`) and lengths (`{length}`, "14:05") of a refused file.
- The server's own error texts: this part draws none. A failed separation has the queue's words.

## What is left for the next part

- This was Cloud's last part of the English move. `KaraokeSongsGroups.tsx` is what remains of its family.
- The Spanish of this part, with the owner's 13 lines first. New phrases for `CLOUD_WORDS_BY_LANGUAGE` in `cloud-words.mjs` go with it.
- No other part reads the three modules. The studio's guide names the words of `importSong` and `separate`, so they change together.
- `tools/import-lib.mjs` and `tools/shots-import.mjs` open every sheet, every row and every answer of review access in a local build, in any language it carries.

## Housekeeping

- My ports were 5525, 5526 and 5527. All three servers are stopped, and the five ports are closed. No agent was started, and no browser run reached another host.
- I started the shared sampler `bin/heavy-usage` by mistake for a few minutes and stopped it. It added samples to the shared `locks/usage.log`.
- One early `grep -rl` of mine ran over folders without leaving out `.env*` and `.dev.vars`. It prints names alone, and none of those files was among them. Every
  search since then leaves them out.
- I made main's build without Cloud for 5895c1e64 through `base-build`, so it is there for others.
- `tools/` has what this part used. `bundles/`, `shots/` and `tmp/` can go when the pull request is merged. The scratch copies of the repository in `tmp/` are deleted.
