# Phase 6, numbers part 1: how numbers, percents and seconds are written: hand-back

Branch `feat/native-v1-i18n-numbers-1`, worktree `/home/user/wt/i18n-numbers-1`, on origin/main `092bcc5cf` (#1631), still the newest at 03:06 UTC on 23 December.
Head **da77a5516**, 7 commits, aetheris007 author and committer of each, no trailers, nothing pushed, tree clean.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-numbers-1/`.

**What to look at first**

1. **No English text changes**, on any device: my half had no `toLocaleString`. 886 pictures in English, main against mine: 876 the
   same to the pixel, the other ten explained under "Pictures".
2. **`src/lib/i18n/format.ts`** is the rule, five helpers. In English each returns the very string `toFixed` or `String` wrote.
3. **A sign beside its figure in markup is `{score}{percentSign()}`**, two texts. As one text the browser moves the English by a hair.
   Part 2 has many of these.
4. **`src/tests/helpers/numbers-by-hand.ts`** is what part 2 takes away: 20 walks, one of them for good (the store's price).
5. **The Sing room stood in neither half**, so it is in here: the speeds, and the length of a take through `formatUnit`, its first use.
6. **A defect of main, left as it is, for you to decide**: a best by a score with decimals reads "4.400000000000006 points over your
   previous best", on the share card too. Nothing saves such a score today. See "Noticed, and left as it is".

## Commits, oldest first

| Commit | What it does |
| --- | --- |
| `fe030337f` | feat(i18n): Write a number code has rounded in the app language's marks. The five helpers and the grid that holds their English |
| `61cf6fbed` | test(i18n): Find each number code writes by hand on a page in the pseudo-language. The guard, and the list of walks not held to it yet |
| `98ddbb91a` | feat(ear-lab): Write the Ear Lab's numbers in the app language's marks |
| `ee16695c5` | feat(exercises): Write the exercises' numbers in the app language's marks. The Sing room as well |
| `cbeae370d` | feat(progress): Write Progress's numbers in the app language's marks. The share card as well |
| `b98ddd032` | feat(legend): Write Leagues' and Legend's numbers in the app language's marks |
| `da77a5516` | docs(i18n): Say how a number is written in the app's language |

88 files, 1,641 lines added and 218 removed; 41 of the files are tests and their helpers.

## The rule, and where it lives

`src/lib/i18n/format.ts` has five helpers more. Each takes what the code writes and changes the marks alone: the decimal
mark, the grouping, the percent sign with its space.

| Helper | English, as before | Spanish | For |
| --- | --- | --- | --- |
| `formatFixed(9.4, 1)` | `9.4` | `9,4` | `value.toFixed(digits)` |
| `formatPlain(12000)`, `formatPlain(0.5)` | `12000`, `0.5` | `12.000`, `0,5` | `String(value)`: a count that can pass 9,999, a number with as many decimals as it has |
| `formatHundredths(88)`, `formatHundredths(2.4, 1)` | `88%`, `2.4%` | `88 %`, `2,4 %` | a percent from a number of hundredths |
| `percentSign()` | `%` | ` %`, the space with it | a sign in a span of its own |
| `localizeFigures('12.0 ¢')` | `12.0 ¢` | `12,0 ¢` | a finished text, stored with its number in it, as it is drawn |

- **English is the same by construction.** `localizeFigures` returns the text itself in English, and the other four write
  `toFixed` or `String` through it. The grid of `format.test.ts` asks the helpers and the old expressions for the same
  thing: every hundredth from -1,000 to 1,000, the halves, tiny and huge values, `-0`.
- **The rounding stays the code's.** `toFixed` or `Math.round` first, as before. The tests pin the halves where `Intl` rounds
  another way ("0.3" by `toFixed`, "0.4" by `Intl`, for 0.35).
- **`formatHundredths(45)` stands where the brief said `formatPercent(45 / 100)`.** `formatPercent(-0)` is "-0%" and 1000 %
  would be "1,000%", so the English would have been the same only by luck.
- **Kept text** (`localizeFigures`) is used in one place, below under "What is stored".
- **Markup that had `{score}%` is `{score}{percentSign()}` now, not `formatHundredths(score)`.** The browser sets the sign a
  hair to the side when figure and sign are one text instead of two. My first version of the Legend door did that, and 27 of
  its 82 English pictures differed by a few hundred pixels each. With two texts all 82 are the same. The rule is in
  CONVENTIONS, because the Piano, the Guitar and Karaoke have more of these.
- A `plural` fills its `{n}` with plain digits, so a count that can pass 9,999 is handed over as a figure too:
  `LEAGUES.points(points, { n: formatPlain(points) })`. `fill()` in `copy.ts` is unchanged: the caller formats, so the
  website's shared `i18n` chunk did not grow by a byte.

It is written down in CONVENTIONS.md section 9 (the bullets on numbers, and step 5 of the move's list: "does it draw a
number?"), in MISTAKES.md ("Keep a number's `toFixed`: `Intl` rounds a half the other way") and in section 5 of the Spanish
glossary (three rows name the helpers).

## The guard

In the pseudo-language a number has marks nobody types: `٫`, `٬`, `٪`. `format.ts` writes them, and `pseudo.ts` puts them
into a message's own numbers. So a plain "0.9", "45%" or "10000" on such a page was written by code.

- `holdsNumberByHand` in `src/lib/i18n/testing.ts` finds one, inside a message's brackets as well. `untranslatedText`,
  `plainEnglish`, `holdsPlain` and `plainIn` ask it, so every walk in the repository does, all 155 files of them (115 in the root, 40 in the app).
- The walks that were not held to it are listed by file with the reason in `src/tests/helpers/numbers-by-hand.ts`. Both
  setup files read it before a file's first test. No test file of the other half is touched.
- `PSEUDO_AVAILABLE` moved from `copy.ts` to `pseudo.ts`, because `format.ts` asks it too. A build that cannot show the
  pseudo-language drops the marks with it (the website's `language-format` chunk has none of them).
- **It can fail.** I put 42 of the changed places back to the old way, one at a time, per kind and per area, and each turned a
  walk red (`logs/mutations.txt`, `tools/mutate.py`). One stayed green at first: a tick of the report's axis, because no walk had an
  axis that ends at a tenth. `report-pseudo.test.tsx` has that scene now.

What the guard does not see:

- a state no walk opens: the field book's percentage while a song is read is held by the Spanish test alone;
- a count under 10,000 in a test's fixture, which looks the same in every language;
- a canvas and `aria-valuetext`, except in the walks that read them (the share card's, the Ear Lab's). I read the code for
  those: every `toFixed(`, every `%` after a value and every `Math.round` beside a unit in my half.

### What the other half takes away

`NUMBERS_BY_HAND` holds only its walks now. Each line goes when its screen's numbers are moved:

- **Piano**: `src/components/mobile/piano-mobile-stage-pseudo.test.tsx`, `src/pages/piano-page-pseudo.test.tsx`
- **Guitar**: `src/components/guitar/guitar-tools-pseudo.test.tsx`, `src/components/shared/control-bar/instrument-bar-pseudo.test.tsx`,
  `src/features/guitar-tab-3d/guitar-tab-3d-pseudo.test.tsx`, `src/pages/guitar-modes-pseudo.test.tsx`, `src/pages/guitar-page-pseudo.test.tsx`
- **Karaoke**: `src/components/__tests__/{hosted-mixer,karaoke-score,karaoke-sing,karaoke-stage,song-card}-pseudo.test.tsx`,
  `src/features/karaoke-room/{karaoke-find,karaoke-room}-pseudo.test.tsx`
- **The sync of two devices**: `src/components/__tests__/sync-devices-pseudo.test.tsx`, `src/components/__tests__/sync-session-pseudo.test.tsx`,
  `src/lib/sync/sync-words.test.ts`
- **Settings**: `apps/mercurypitch/src/shell/settings/karaoke-songs-group-languages.test.tsx`,
  `apps/mercurypitch/src/shell/settings/settings-pseudo.test.tsx`

Three things for that half:

- `src/features/karaoke-room/cloud-offer-pseudo.test.tsx` stays on the list for good: the store's price, "€4.99".
- The Guitar's 3D view writes a bar and its beat ("1.1") and Settings writes versions ("iOS 26.0"). Those stay, so their walks
  need the text named (`names`), or the line kept with that reason.
- Four comments still say "a unit's formatting is the next phase's": `apps/mercurypitch/src/shell/settings/`
  `{microphone,settings,storage}-pseudo.test.tsx`, and `src/features/sing-room/sing-room-pseudo.test.tsx`, which is mine. I left that
  one as main has it, because shared part 3 changes the same lines. `SyncSettings.tsx:209` is where `formatHundredths(pct(), 1)`
  is wanted.

## Places changed, by area

**The Ear Lab** (`src/features/ear-lab/`)

- `reading-text.ts` is new: `readingText(drillId, value)` is `formatThresholdReading` in the app language's marks. The drills'
  view, the stations, the Desk, the report, Drift and `instruments.ts` read it. `formatThresholdReading` in
  `src/lib/ear/drills.ts` stays plain: plain Node loads that file for Playwright and the lessons.
- Decimals: Hairline, Beat hunt, Color, Weight, Merc's loupe, the staircase's axis, the beats a second, the report's axis.
- Percents: Drift and its pendulum, the field book's progress, the volume, the glass.
- `src/features/mic-feedback/latency-route-copy.ts`: the seconds of a sound that came too late.

**Merc's exercises and the room kit**

- Seconds: Home note's and Leap's result, Long note's timer, card and what a screen reader hears.
- Percents: Lip roll, Ng slides, the glide kit's result (`GlideRoomScreen.tsx`).
- **The Sing room** stands in neither half, so I did it: the melody's speeds ("0,5×") and a take's length
  (`take-summary.ts`). The length was `${n} sec` and `${n} min` in code, and comes from `formatUnit` now: "42 sec" in English as
  before, "42 s" in Spanish. It is the first use of `formatUnit`; iOS 16 and the WebViews that run the app have it.
- First note, Echo, Harmony and the Warm-up: read, nothing written by code but what the rooms above hand them.

**Progress** (`src/features/progress/`)

- `model.ts`: a voice's change, a best by so much, a run's score, "the latest 500 of 12.000 runs".
- `progress-view-model.ts`: every percentage, a difference to a tenth, the counts of the paths, the league's points.
- `cabinet-view.ts`: "10.000 / 10.000".
- `progress-share-model.ts`: the numbers and percents on the share card.
- `share-card.ts`: a line of the card no longer breaks at a no-break space that follows a digit, so "88 %" and "7 días" stay
  whole. At any other one it breaks as before, so a song title pasted with no-break spaces wraps in English as it did.
- The constellation: read, nothing written by code.

**Leagues and Legend** (`apps/mercurypitch/src/shell/`)

- `leagues/league-lines.ts`: the points of a row, of the singer and of the zones.
- `legend/LegendDoor.tsx`: the podium, the past Legends, the three tiles. `legend/legend-lines.ts`: how many sang, finished and
  were ranked.
- `legend/LegendTakeView.tsx`: the sign after the big score, in its own span as before. The space stands in that span.
- The badges and the More sheet: read, nothing written by code.

## What is stored

One place keeps a finished text with a number: a day's moves (`todayMoveOf`, `merc/session.ts`), "12.0 ¢". It keeps the text
it kept before, whatever the app's language, and `merc/TodayDone.tsx` draws it through `localizeFigures`. A test in Spanish
holds both: what is stored, and what is drawn. A rating stands in the same field without a decimal, and stays plain.

## English on a device in another region

**No place of my half changes.** None of its code used `toLocaleString` or an `Intl` of its own, so there is nothing to list
before and after. The ones I met are the other half's or the website's:

- **Guitar**: `src/features/guitar-night/GuitarNightMonitorLatency.tsx:28` (a rate in Hz), `useGuitarRecordingController.ts:276`
  and `GuitarRecordingGallery.tsx:146` there (a date), and the import's limit in `src/lib/tab/gp-to-midi-song.ts:35`
- **Piano**: `src/features/piano-night/PianoNightTrackAssignment.tsx:180` (a track's notes), and the import's limits in
  `src/features/piano-project/parse-midi-project.ts:185`, `:218`, `:229`, `:658`, `piano-project-import-client.ts:110` and
  `src/workers/piano-project-import.worker.ts:55`
- **Drum Night**: `src/features/drum-night/session/drum-session-import-client.ts:130`, `drum-session-import-protocol.ts:40`,
  `src/workers/drum-session-import.worker.ts:43`, `:120`
- **The website**: `src/components/CommunityLeaderboard.tsx:1275`, `:1408`, `:1469`, `src/components/LivePitchDebug.tsx:91`,
  `src/db/services/billing-service.ts:480`

## Left as they are, and why

- **Whole numbers that stay under 10,000**: the Grid's milliseconds, Span's notes, attempts, days, weeks, streaks, runs (a
  history holds 5,000 at most), ranks, a group's size, "9 / 10".
- **Ratings and the Mercury Index**: plain digits in every language, as the glossary has them.
- **The desk's bands** ("125 Hz", "1 kHz") and "+50¢": no decimal, no percent.
- **Clock times** in the field book and the takes, note names, versions.
- **A percent a message writes itself** ("{pct}% lit"): the Spanish has its own sign and space. I searched every Spanish
  catalog: none has a decimal point, and none a percent sign without its no-break space.
- **Long note's " s"** after the seconds: the same in all the app's languages.
- **"cents"**, written by code after a number (`formatCents` in First note's kit, `formatCentsValue` in a take). It is a word and
  not a number, and Spanish writes the same, so nothing is wrong today. **German and others will need it as a message.**
- **First note's console lines** (`first-note-own-songs.ts`, `entry-rules.ts`): the console is English.
- **The older bench** (`EarLabDashboard`, `EarReport`, `VernierLoupe`, `MetronomeColumn`, `FieldBookPage`, `ReadingTrace`): no
  shipping build shows it.
- **The website's own pages**: `src/features/{mic-check,mirror,exercises,practice-intelligence,voice-history,mercury-sing}`, the
  website's Legend pages in `src/features/challenges/`, and the Zen canvas they draw on, which writes the seconds of its axis
  itself ("7.4s", `src/features/zen/zen-canvas-renderer.ts:239`). They wait for the website's phase.
- **Community** (`apps/mercurypitch/src/shell/community/`, "84%", "best"): off in the store, and its own words are still literals
  in the code. Its numbers go with its words.
- **The Developer screens** (the audio read-outs, the viewport): English tools.

## Noticed, and left as it is

- **A difference between two scores with decimals is written unrounded** in a moment's line and on the share card:
  "4.400000000000006 points over your previous best", in English and on main as well. The rooms, the Legend and the voiceprint
  save whole numbers, so nobody sees it today. My walk's record with 88.7 and 84.3 brought it out. The tile beside it rounds to
  a tenth (`tenths` in `progress-view-model.ts`); `bestBy` and `signed` in `model.ts` do not. A fix changes the English, so it is
  not in here.
- **A day's move keeps its unit's word as well** ("5 notes"). Who changes the app's language in the middle of a day reads the old
  word in that day's list until the next day. The number in it is drawn in the new language's marks.
- **At 320 px in Spanish**, words and not numbers: the microphone's tip on the first visit ("Toca el micrófono y luego mantén tu
  nota.") is five lines high and lies over the lower half of Long note's + button (`shots/final/es-320/rooms/ln-picker.png`).
- **At 320 px in a league's row** the singer's own name is cut to its first letter beside a score of five digits, in English on
  main as well.

## Existing tests I edited, and why

**No pin of an English sentence is changed.** Every edit is in a walk of the pseudo-language or its fixture, or adds a case.

| File | Why |
| --- | --- |
| `src/lib/i18n/{format,pseudo,testing}.test.ts`, `src/tests/helpers/{pseudo-sweep,plain-letters}.test.ts` | the new helpers, the marks and the check; an old line expected the plain sign of a message's percentage |
| `challenge-result-pseudo`, `lip-roll-pseudo`, `ng-slides-pseudo`, `warm-up-pseudo`, `long-note-pseudo`, `premium-exercises-pseudo` | they named a figure in plain digits ("88%", "12.0 s") and name the pseudo-language's now |
| Ear Lab: `beat-rate`, `drill-shells-pseudo`, `lit-staircase-pseudo`, `merc-lines-pseudo`, `instruments-pseudo`, `stations-pseudo`, `phrase-drills-pseudo.room`, `function-wild-languages.room`, the fixtures `plates.fixture.ts` and `time-drills.fixture.tsx` | the same |
| `report-pseudo.test.tsx` (Ear Lab) | one scene more: two readings under a cent apart, so that the trace's axis ends at a tenth |
| `progress-moment-pseudo`, `progress-share-pseudo` | read the numbers as well; one reading more |
| `share-card.test.ts`, `take-summary.test.ts`, `latency-route-copy.test.ts` | cases added: the card's line, the take's length and the late seconds in Spanish |
| `sing-take-pseudo`, `mic-feedback-pseudo` | a comment that said the number is not formatted yet |
| `src/tests/setup-common.ts`, `apps/mercurypitch/src/test-setup.ts` | read the guard's list before a file's first test |

New: `numbers-spanish.test.tsx` of the Ear Lab, `src/tests/exercise-numbers-spanish.test.tsx`,
`src/features/progress/numbers-spanish.test.ts`, `apps/mercurypitch/src/shell/numbers-spanish.test.tsx`, and
`numbers-by-hand.test.ts` beside the list. Each area's real screens in Spanish: nothing with an English mark on them.

## Gates

The branch was rebased onto #1631 at 02:33 UTC (the sync; the one conflict was the generated `docs/agent/INDEX.md`). My own lines are
the same before and after (`before-rebase-3.diff`, `after-rebase-3.diff`). So what the rebase can touch ran again on the head,
and the areas' own tests did not. Logs in `logs/newest/` (`da77a5516`) and `logs/done-tests/` (`1a8c8d41a`, the same seven commits
on #1629), each with its `rc.txt`.

| Gate | Exit | On | What it says |
| --- | ---: | --- | --- |
| Root `pnpm typecheck` | 0 | `da77a5516` | |
| App `tsc --noEmit` | 0 | `da77a5516` | |
| ESLint, my files of the root | 0 | `da77a5516` | 78 files |
| ESLint, my files of the app | 0 | `da77a5516` | 6 files |
| Prettier, my files | 0 | `da77a5516` | |
| **All walks of the pseudo-language**, root | 0 | `da77a5516` | 115 files, 1,767 tests |
| **All walks of the pseudo-language**, app | 0 | `da77a5516` | 40 files, 447 tests |
| The sync and the TV's stage, for #1631 | 0 | `da77a5516` | 29 files, 564 tests |
| `src/lib/i18n`, `src/tests/helpers` | 0 | `da77a5516` | 13 files, 203 tests |
| App: `i18n-catalogs.test.ts` | 0 | `da77a5516` | |
| The Ear Lab, `src/lib/ear`, `mic-feedback` | 0 | `1a8c8d41a` | 179 files, 1,638 tests |
| The exercises, the room kit, First note, the Sing room | 0 | `1a8c8d41a` | 249 files, 2,847 tests |
| Progress, root | 0 | `1a8c8d41a` | 38 files, 796 tests |
| Progress, Leagues, Legend, app | 0 | `1a8c8d41a` | 32 files, 357 tests |
| `i18n-english-diff.mjs origin/main` | 0 | `da77a5516` | "the static English held", 75 strings |
| `gen-agent-index.mjs --check`, `git diff --check` | 0 | `da77a5516` | |
| `layers.mjs` | 0 | `da77a5516` | "0 new, 0 gone, over 88 changed files" |
| `new-cycles.mjs` | 0 | `da77a5516` | 99 new imports, none leads back |
| `once-children.mjs` | 0 | `da77a5516` | names two places that were there before |
| `scan-added.py` | 0 | `da77a5516` | nothing to change |
| `metrics-cheap.mjs --check` | **1** | `da77a5516` | expected: it names the four numbers it never measures (cognitive complexity, cycles) and no other |
| `scripts/playwright-list.test.mjs` | 0 | `e11e00acb` | the last head before two fixups: a line of CONVENTIONS and a comment in a test |

**Left to the pull request**: the whole lint, both full suites, the whole metrics gate, the native builds without Cloud, for
Android and for iOS. No permission was denied.

## Builds and sizes

| Build | Of | Exit | Asserts |
| --- | --- | --- | --- |
| Native, all contents | `e11e00acb` | 0 | 0 |
| Native, store contents | `e11e00acb` | 0 | 0 |
| Website, `build:e2e` | `d5bd93f85` | 1 at Glassworks' step, for want of Git LFS files here, as main's own | 7 of 7 exit 0 |

Between `e11e00acb` and the head, `git diff -- src apps packages` is #1631 and one comment in a test, so the two native builds are
of this part's code. Since `d5bd93f85` one file of the website changed, `share-card.ts` by one expression.

| Size in bytes, against main `4b3d60e1c` | Main | Here | |
| --- | ---: | ---: | ---: |
| Native, store: all files | 13,973,936 | 13,975,381 | +1,445 (+706 gzip) |
| Native, all contents: all files | 14,341,770 | 14,343,227 | +1,457 (+894 gzip) |
| The main chunk, store | 5,292,662 | 5,293,611 | +949 |
| `ProgressScreen` | 124,516 | 124,724 | +208 |
| The entry | 215,371 | 215,506 | +135 |
| `LegendScreen` | 47,475 | 47,590 | +115 |
| `LeaguesScreen` | 10,041 | 10,060 | +19 |

Every other chunk is within 10 bytes, and the number of files is the same (209 and 213).

| The website's first paint | Change | Left under its ceiling |
| --- | ---: | ---: |
| The main page and its five kin | +607 | 838,216 |
| The four Karaoke pages, Guitar Night | +566 | 51,075 and 324,966 |
| Drum Night, Piano Night, the mirror and its kin, all lessons, the Cast page | 0 | `learn/01` keeps its 132 |

The `i18n` chunk did not change. `language-format` went from 580 to 1,146 bytes, with nothing of the pseudo-language in it.

## Pictures

Main's all-contents build beside mine, state by state, every request to another host refused. Main's is of `e24aca2c4`; the five
commits since (#1626 to #1631) touch Karaoke, the account, the sync and the TV, none of these screens. Pictures in `shots/{main,head,final,last}/<language>-<width>/<walk>/`,
logs in `logs/walk/`.

**English at 390 px: 886 pictures, 876 the same to the pixel.** The words read beside them differ in the same places, and in one
name that was read a moment sooner (Span's row of beads).

| Walk | Pictures | Different | Why |
| --- | ---: | ---: | --- |
| Progress, all its sheets (`progress`) | 59 | 0 | |
| The constellation (`stars`) | 37 | 0 | |
| The share card, each moment in its shapes, and the export (`share`) | 317 | 0 | |
| Leagues, Legend, the More sheet (`p4`) | 82 | 0 | |
| Ear Lab: home, the Desk, the bench (`mine`) | 64 | 0 | |
| Resolution and shape: six drills with plates, help and report (`shape`) | 62 | 0 | |
| A run's states: a miss, a plate, the microphone's question (`ear1`) | 26 | 0 | |
| Stations' sheets, the report (`ear2`) | 23 | 1 | three pixels on a curve's edge, by two levels of 255 |
| Function (`fn`) | 48 | 2 | what the walk's microphone was heard to sing |
| Color and the Desk's drills (`color`) | 70 | 1 | Merc's bubble a pixel before it stood still |
| Time (`time`) | 38 | 4 | Subdivide draws its meter at random. Main's walk has two pictures more, of right answers it met by that |
| Long note, Echo, the Warm-up's card (`rooms`) | 46 | 2 | how long the note was held: 16.3 s and 16.5 s, and the tip that follows |
| The Sing room (`sing`) | 14 | 0 | |

The sung walks (Lip roll, Ng slides, Long note, Echo, Leap, Home note, Harmony, First note) run in real time, so two takes never
give the same figures. There I compared the form of each number they show ("#.# s", "##%"): the same on both sides
(`tools/forms.py`).

**Spanish: 2,132 pictures**, 1,020 at 390 px and 1,112 at 320 px, all the walks above at both widths and the sung ones too.
`tools/spanish-all.py` reads each text of each state (`logs/spanish-all.txt`): 51,656 texts in 1,846 states, 16,748 of them with a
digit.

- **No number has an English mark.** The one text the search finds is "CC BY 4.0", the version of a license. (It lists the unrounded
  difference of "Noticed" as well, for its fifteen digits.)
- **No number is cut or out of its box**, at 390 or at 320 px. What it lists stands at the edge of a page that scrolls, and one is a
  note's name on its way through the scene of Ng slides. The widest hold at 320 px: "123.456 puntos" in a league's row,
  "10.000 / 10.000" in the cabinet, "200,0 ¢ → 188,8 ¢" in the day's list, "+18,3 pts" on the share card.
- What Spanish breaks and English does not is a sentence on one or two lines more, never a figure.

Two sheets to look at: `shots/spanish-390.png` and `shots/spanish-320.png`.

## With shared part 3 and the others

`git merge-tree` of this branch, at 03:04 UTC:

| Branch | At | Conflict |
| --- | --- | --- |
| `feat/native-v1-i18n-shared-3` | `f51e89a35` | `docs/agent/INDEX.md` alone, which is generated: generate it again |
| `feat/native-v1-i18n-es-12`, which stands on it | `8fb3bbc37` | the same one |
| `feat/spanish-release` | `b19e08985` | none |
| `feat/native-v1-glossary-de` | `4d77780b7` | none |

- In a scratch copy of the tree merged with part 3 (at `0ba8f2674`, whose own lines `f51e89a35` has), the 20 walks that part 3 adds
  or changes pass under this part's guard.
- `PSEUDO_AVAILABLE` lives in `pseudo.ts` now. No file of the four merged trees asks `copy.ts` for it.
- No text that a test of this part pins is changed by any of the four.
