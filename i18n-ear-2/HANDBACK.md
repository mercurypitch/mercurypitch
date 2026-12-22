# Phase 4b, part 2: the Ear Lab's catalogue and stations: hand-back

Branch `feat/native-v1-i18n-ear-2`, worktree `/home/user/wt/i18n-ear-2`,
rebased onto origin/main f5a0b577f (Ear Lab part 1, #1559). Head
**590d4c837**, which the lead pushed and merged as #1562 (main
4b64ffd3c). aetheris007 is author and committer of all nine commits. No
trailers. Not rebased onto c05ace241 (#1560), as told; this part's files
on main are the head's, byte for byte.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-2/`. Three
heads appear below, because main moved twice while the gates ran:

- `base2`: the unmoved tree, built at 76c7ceab0 (2c4024167 is the same
  code).
- `final`: 2d7b93025, my nine commits on 2c4024167. **`base2` against
  `final` shows this part's change alone**: every build, both size tables
  and the screenshots are that pair.
- **590d4c837, the head**: the same commits on #1558 and #1559, with two
  of my test files stronger and one paragraph more in CONVENTIONS. No
  shipped file of mine differs from `final`.

The rebase conflicted in the docs commit alone, as you expected:
CONVENTIONS section 9 and MISTAKES keep part 1's notes first and mine
after, and INDEX.md was regenerated. `git range-diff` shows commits 1 to 8
unchanged.

## Commits, oldest first

| Commit | What |
| --- | --- |
| 263978f37 | test(i18n): Pin the English of the Ear Lab's catalogue, banks and stations. Four new test files, 23 tests, nothing else |
| d66aebe25 | fix(i18n): Let plain Node load a table that carries messages. The guard in `src/lib/i18n/copy.ts` and the test that lists the store shots, a commit of its own (shared file, agreed first) |
| 7b418e99a | feat(i18n): Move the Ear Lab's faculties, drill names and units into messages |
| a6d707828 | feat(i18n): Move the Ear Lab's interval, chord and rhythm names into messages |
| 2e31e7685 | feat(i18n): Move the Ear Lab's instruments into messages |
| 471631f35 | feat(i18n): Move the Ear Lab's six stations into messages |
| 92ec3e1f3 | test(i18n): Walk the Ear Lab's catalogue, stations and pads in the pseudo-language |
| 60006cb28 | feat(i18n): Measure the Ear Lab's cards, rows and pads for their longest words |
| 590d4c837 | docs(i18n): Note how a table many screens read moves, and what Playwright may load |

## What moved, file by file

Four new messages modules, 158 keys and 162 English strings (a plural's
forms and a select's cases counted one by one):

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/lib/ear/drills.messages.ts` (`EAR_DRILLS`, `i18n:ear-drills`) | 34 | 34 |
| `src/lib/ear/banks.messages.ts` (`EAR_BANKS`, `i18n:ear-banks`) | 85 | 85 |
| `src/features/ear-lab/instruments.messages.ts` (`EAR_INSTRUMENTS`, `i18n:ear-instruments`) | 23 | 26 |
| `src/features/ear-lab/merc/stations.messages.ts` (`EAR_STATIONS`, `i18n:ear-stations`) | 16 | 17 |

- `src/lib/ear/drills.ts`: five faculties, eighteen drill names and the
  units, short and in full. Every table keeps its shape and its order;
  each word is a getter. **Each coined drill name is one message**, and
  the four files read that one. `formatThresholdReading` chose how to round
  by the unit's word (`case 'ms'`), so in another language The Grid's
  "34 ms" would have read 34.2. A field, `rounding`, says it now; every
  English reading is the same.
- `src/lib/ear/banks.ts`: Leap's intervals and Stack's chords (name and
  short name), Contour's names, Pulse's patterns, Echo's labels by shape.
  The Chart's bank used to be `PULSE_BANK.map((item) => ({ ...item, … }))`
  at module scope: a spread would have frozen the words in the language
  of that moment, so it copies the property descriptors.
- `src/features/ear-lab/instruments.ts`: each instrument's name reads the
  catalogue's message; its `answer` line, "· voice {rating}" and the note
  value a rhythm rating clears are messages here. `instrumentReading`
  switched on the word 'sixteenths' and its three fellows, so the raw id
  now picks a `select` (`clearedValue`).
- `src/features/ear-lab/merc/stations.ts`: Wild's title, the cast line,
  the words around a card's number and the songs read. "from Hairline"
  takes the drill's name as a value; "from 2 drills" and "3 songs read"
  are plurals.
- `src/lib/ear/rhythm-take.ts`: a comment on `Subdivision` alone (the ids
  are data; the words are `clearedValue`).
- **No change: `src/lib/ear/item-bank.ts` and `src/lib/ear/phrase.ts`.**
  All solfege and numbers, which stay data.

**Left in English on purpose**

- Solfege: `item-bank.ts`, `phrase.ts` and Echo's phrase names
  (`ECHO_BANK[].name`, "Do Mi Sol") in `banks.ts`.
- Words only the older bench draws: `FACULTY_LABEL.wild` ("In The Wild",
  read by `IndexDials.tsx` alone), all nineteen `INSTRUMENTS[].measures`,
  the whole `calibration` row, and the unit 'sealed' in
  `instrumentReading`'s calibration case. They sit in the bundles, but
  nothing that ships can draw them: the older bench is folded out, and the
  shell's rack of instruments opens only from the folded bridge
  (`EarRoomShell.tsx:369`; the one other caller of `openPanel`, The Grid,
  opens the room's panel). Calibration's one message stays part 1's
  `THRESHOLD_DRILL.calibration`.
- Contour's labels ("400¢" to "25¢"): a number and a sign.

**Moved though no screen draws them today**, so that no table is half
moved; their translator notes say so. Better deleted with their fields in
a pull request that may change code: `ThresholdDrill.unit` (6), Contour's
names (5), Pulse's and the Chart's short labels (15), Echo's labels (14),
the eighteen `answer` lines (their one reader is a fallback in
`StationSheet.tsx:173` that no instrument reaches) and
`StationReading.source` (2 words of its own).

## Pin tests (commit 263978f37, untouched since)

`git diff 263978f37 HEAD -- '*-english.test.ts'` is empty. 23 tests, green
on the unmoved code and on the head:

- `src/lib/ear/drills-english.test.ts`: the faculties, each threshold
  drill with its unit and short unit, each identification drill.
- `src/lib/ear/banks-english.test.ts`: every bank, item by item, and the
  Chart's seeds and payloads beside its patterns.
- `src/features/ear-lab/instruments-english.test.ts`: all nineteen rows
  (name, caption, answer), and `instrumentReading` for thresholds, the
  sung rating, the note value cleared, and a sealed calibration.
- `src/features/ear-lab/merc/stations-english.test.ts`: title and cast,
  the Desk's capitals, a number sealed or from practice, from one drill,
  from two and three, settling, the Field Book's, and 0, 1, 2 and 12
  songs.

**One existing test file is edited: `scripts/playwright-list.test.mjs`**,
in d66aebe25, and no English assertion in it. Its one test became two over
a shared helper: the second lists the store shots suite, whose fixtures
load `drills.ts`.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD`, exit 0:

```
i18n-english-diff: origin/main (forked at f5a0b577f) to HEAD (590d4c837)
Read 6 changed files at the fork and 10 at the head, and the English of 90 messages modules besides at the head.

Static English: the same on both sides (145 strings).

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: "{} song{} read"  src/features/ear-lab/merc/stations.ts:211
  only at the head: "from {} drills"  src/features/ear-lab/merc/stations.messages.ts:49
  only at the head: "{} song read"  src/features/ear-lab/merc/stations.messages.ts:65
  only at the head: "{} songs read"  src/features/ear-lab/merc/stations.messages.ts:65

Strings written a different number of times (one message read in several places is one string):
  (17 drill names: 2 or 3 at the fork, 1 at the head)

i18n-english-diff: the static English held.
```

- "{} song{} read", "{} song read", "{} songs read": pinned by
  `stations-english.test.ts`, "count the songs read" (0, 1, 2, 12).
- "from {} drills": the same file, "say where a rating comes from: several
  drills by their count" (2 and 3).
- **No phrase passes by the one or two word rule.**

## Pseudo-language walks (commit 92ec3e1f3)

17 tests. `tools/walks-can-fail.py` puts one English word at a time back
into the code, 25 ways, and restores it: every one of the 25 fails a walk,
and every one of the 17 tests fails at least once
(`logs/walks-can-fail.txt`). The first run found a gap: with the raw id
`eighths` handed to the message as a value, every walk stayed green,
because a sweep passes whatever stands inside the brackets. The two walks
now also assert that no plain letter is left, since the pseudo-language
accents every one. The rule is in CONVENTIONS section 9; **other parts'
walks may have the same gap** wherever a message takes a word as a value.

- `src/lib/ear/catalogue-pseudo.test.ts`: every faculty, drill, unit and
  bank word comes from the language layer, and follows a change of
  language while the app is open (the Chart's with Pulse's). It names what
  stays: solfege, "In The Wild", Contour's labels.
- `src/features/ear-lab/instruments-pseudo.test.ts`: names, answers, units,
  the sung rating and each note value cleared.
- `src/features/ear-lab/merc/stations-pseudo.test.tsx`: the six cards with
  every kind of number and with none, the sheets' rows, Today's rows and
  the Ear Report's plates. The words other parts still write are named.
- `src/features/ear-lab/answer-pads-pseudo.room.test.tsx`: Leap's and
  Stack's pads, in short and by name.

On screen (`shots/final-pseudo`, the all-contents build, the
pseudo-language picked on the Developer screen, the same flows as the
screenshots; `tools/pseudo-left-lab.py`, `logs/pseudo-left-lab.txt`):
every card, pad and plate shows this part's words in brackets. 23 of the
English strings still appear outside brackets, each inside a line another
part owns: Merc's lines, the sheet's own words, the bench's words on an
unmeasured card, the report's titles, the Field Book's name on the song
rows.

## Budgets, and how they were measured

At 390 by 844 in a store-contents build, in each slot's own font
(`tools/measure-lab.mjs`, `tools/measure-lab-2.mjs`, `logs/measure*.log`).
A scrolling screen was measured with a phone's scrollbar: the desktop
harness reserves a gutter there and a card reads 169 px in place of 174.

| Messages | Budget | The room |
| --- | ---: | --- |
| The five faculties, `wild` | 13 | a card's title, 98 px of Inter 600 15 px |
| Hairline, The Grid, Leap, Stack | 11 | "{lead} + 3" in a card's cast, 98 px of Inter 500 13 px |
| `cast` | 12 | the same line, as written |
| `fieldBook` | 15 | the same line on Wild's card |
| Home, Gravity, Echo | 9 | a sheet's row beside "2000 · voice 2000": 77.7 px left |
| Pulse, The Chart | 10 | the same beside "2000 · sixteenths": 84.4 px left |
| The other nine drills | 14 | Today's row: 111.8 px before the line beside it wraps |
| `shortNotes` | 10 | after a number, beside a name |
| Intervals, name / short | 11 / 4 | a Leap pad: 77.5 px inside, and 52 px tall, so one line only; the report's 26 px columns |
| Chords, name / short | 16 / 6 | a Stack pad: 104 px, two lines fit; the report's 41.7 px columns |
| `deskOnRow` | 17 | a sheet's row beside "Unmeasured": 140.6 px left |
| `voice`, `cleared`, `clearedValue` | 16, 9, 10 | the number they follow and the name before it share 220 px |
| `sealed`, `practice`, `settling` | 9 | beside "200.0 ¢" on a card: 62.9 px |
| `fromDrill`, `fromDrills`, `fromFieldBook` | 15, 24, 22 | under the number: 144 px |
| the two directions, `ratedPerSong` | 22 | 144 px |
| `noSongs`, `songsRead` | 20 | 144 px of Inter 500 14 px |

`catalogs.test.ts` holds the English to them (a budget of 6 on Gravity
makes it fail; put back).

## Builds, chunk lists, sizes

Each native build as the PR Gate runs it, then `assert-bundle.mjs`: exit 0
for all ten (`logs/final/final-*`). Cap sync, the native plugin list and
the store console checks too.

| Build | Files | Main chunk, before | After | Ear Lab bench chunk |
| --- | --- | ---: | ---: | --- |
| Store contents | 275, 275 | 4,561,936 | 4,569,499 | 200,315 to 201,023 |
| All contents | 279, 279 | 4,568,672 | 4,576,235 | the same |
| Without Cloud | 271, 271 | 4,492,373 | 4,499,936 | the same |
| Android store binary | 248, 248 | 4,545,992 | 4,553,555 | the same |
| iOS store binary | 248, 248 | 4,543,396 | 4,550,959 | the same |
| Web | 719, 719 | 2,699,562 | 2,707,119 | 214,179 to 214,891 |

- Every native main chunk grows by 7,563 bytes and the web's by 7,557. No
  chunk is new or gone in any build. The catalogue, the banks and the
  instruments were in the main chunk already; the stations' words stay in
  the bench's own chunk.
- **Drum Night: 527,424 bytes before and after**, 576 under its 528,000.
  Piano Night: 307,686 before and after.
- **Web first paint**: `index.html`, `ear-lab.html`, `jam.html`,
  `jam-rooms.html`, `pitch-training.html` and `studio-night.html` load the
  main chunk and grow by 7,557 bytes, to 4,502 KB of their 5,400. Every
  other page is byte for byte the size it was, `learn/01` (132 bytes left)
  and the vocal range pages among them. No ceiling moved.
- **The pseudo-language is in no web chunk** (no file holds
  `i18n:pseudo`), and in neither store binary: `assert-bundle.mjs` says
  "carries none of the pseudo-language's words" for Android and iOS.
- `pnpm run build:e2e` stops with exit 1 at the Glassworks step ("source
  asset is a Git LFS pointer"), as it does on the base. Its seven asserts,
  run one by one on what Vite wrote, exit 0.

**On the head itself (590d4c837)** one build ran, as you asked: all
contents, build exit 0 and `assert-bundle.mjs` exit 0 (`logs/rebased/`).
279 files, none new or gone against `final`; the main chunk is 4,581,010
bytes. The 4,775 bytes over `final`'s are #1558's and #1559's, not this
part's. The store, no-Cloud, Android, iOS and web builds, the web first
paint and Drum Night were not built again after the rebase: their numbers
above are from 2d7b93025, before part 1. You wrote that #1562's own checks
build all of them; every check that ran there is green.

## Gates

Logs and codes: `logs/gates/` (the head), `logs/gates-526022e91/` (the
same commits, one rebase earlier), `logs/final/` (two rebases earlier).

**On the head, 590d4c837:**

| Gate | Exit | |
| --- | ---: | --- |
| root `pnpm run typecheck` | 0 | |
| ESLint, then Prettier, on the changed files | 0, 0 | |
| `npx vitest run src/lib/i18n src/features/ear-lab src/lib/ear` | 0 | 141 files, 1,065 tests |
| the app's `npx vitest run src/i18n-catalogs.test.ts` | 0 | 4 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 | |
| the English diff | 0 | above |
| the all-contents native build, and `assert-bundle.mjs` | 0, 0 | above |
| `node --test scripts/playwright-list.test.mjs` | 0 | 2 tests |
| six root suites that read source as text | 0 | 197 tests |
| the app's `pnpm check` | 0 | |
| the app's whole `npx vitest run` | 0 | 312 files, 3,247 tests |
| `git diff --check origin/main...HEAD` | 0 | |
| `pnpm pr:validate` | 0 | |
| `pnpm run metrics:check` | 0 | "No regressions against docs/agent/code-metrics.baseline.json." |
| `npx vitest related --run --maxWorkers=2` on the 18 changed root files | **1** | 415 of 416 files, 4,378 of 4,379 tests; see below |

**On 2d47e8023** (on 526022e91), not run again:

| Gate | Exit | |
| --- | ---: | --- |
| root `pnpm check` | 0 | nothing rewritten: the tree was clean after |
| `pnpm run test:scripts` | 0 | 399 tests |
| `pnpm run metrics:check` | 0 | |
| `npx vitest related --run` | **1** | 4,306 of 4,307 tests; see below |

**On 2d7b93025** (on 2c4024167): the other four native builds and their
asserts, cap sync, the plugin list and the console checks, 0 each; the web
build as told above.

### `vitest related` failed twice, on one test each time, and it is not this part

| Run | The one test that failed | Its line |
| --- | --- | --- |
| 2d47e8023 | `SettingsNativeBilling.test.tsx`, "mounts both on the web, so only the native build loses them" | `:121`, `findByTestId('donate-panel')` |
| 590d4c837 | `GuitarNightScoreReplacement.test.tsx`, "replaces a paused score and its pinned playback with a new silent rehearsal" | `:128`, `findByRole('heading', 'Score A')` |

Each passed in the other run. **The two files alone, three times on the
head: the guitar one failed once more, the settings one never**
(`logs/gates/two-files-alone.log`), so "a crowded run" was not the whole
answer and I looked for the cause.

- **The cause:** both lines wait for a component that is imported lazily
  (`GuitarNightApp.tsx:97`, `SettingsPanel.tsx:73`) with testing-library's
  default of 1,000 ms, so the first import has to finish inside it. On
  this machine, with three other builders on it, it sometimes does not.
- **Not this part:** by the import graph (`tools/reach.mjs`), the one file
  of mine either screen reaches is `copy.ts`, and both have loaded it
  before the wait begins (the guitar shell, and the settings panel; the
  lazy `PricingPanel` reaches none of mine). No table of the Ear Lab is in
  any of the four graphs, dynamic imports included.
- **The proof** (`tools/lazy-waits-proof.sh`, `logs/lazy-waits-proof.log`):
  with the two lazy modules made 1.5 s slower in the working copy, exactly
  these two tests fail, at exactly these two lines. With the patch and the
  same delay all nine pass, and with the patch and no delay they pass
  three runs of three.
- **The fix is ready and not applied:** `patches/lazy-waits.patch`, two
  test files, applies to main at 4b64ffd3c. The guitar file imports the
  room in a `beforeAll` with its own budget; the settings one gives that
  wait the file's `IMPORT_BUDGET_MS`, as `SettingsPage.test.tsx` does. No
  assertion changes. Prettier passes on both; ESLint and the typecheck
  have not run on them. It belongs in a pull request of its own, I think:
  it can turn any pull request red on a slow runner, and has nothing to
  do with the Ear Lab.

## Screenshots

`tools/shots-lab.mjs` drives the store-contents bundle at 390 by 844 from
a local preview, with the same seed, clock and stored readings for both
bundles: the bench with nothing measured and with every kind of number,
Today, all six sheets both ways, the Ear Report with two plates, and
Leap's and Stack's pads.

- `shots/final` against `shots/base`: **23 of 23 identical, pixel for
  pixel** (`logs/compare-shots.txt`), and `said.json` (every screen's text
  and accessible names, 36 lines) is the same file byte for byte.
- The store build ships three example songs, so "No songs yet" never shows
  there: the pins and the walk cover it.
- Every request to another host was refused: 14 to the dev API, none to
  production.

## Decisions

1. **The `copy.ts` guard** (d66aebe25). The store shots' fixtures
   (`apps/mercurypitch/shots/fixtures.ts`) load `drills.ts` in
   Playwright's Node, which has no `import.meta.env`, so `copy.ts` threw
   as it loaded and the suite listed no tests. `PSEUDO_AVAILABLE` now asks
   `import.meta.env?.MODE !== undefined` first, and the reads after it
   keep their plain dots: with `?.` on `VITE_PORTABLE_CONSOLE` itself,
   Vite no longer folded it and the web build kept the pseudo-language.
   **A correction to what we said about it:** plain `node` still cannot
   load a messages module (it resolves neither `@/` nor an import without
   an extension), so a script under `scripts/` may not read one.
   Playwright's loader can. The docs say that.
2. **`source` on a card's reading reads the drill's own name**, where the
   fork passed the literal 'Hairline' or 'The Grid' beside the id.
3. **A name lives in the catalogue, once.** The bench's 'The desk' and the
   row's 'The Desk' are two messages, because they are two strings.
4. **Numbers keep code's formatting**, as the phase 3 brief says.
5. **Drill names are translated**, as the owner answered: no translator
   note says one stays English.

## Your question: a degree and its syllable in one sentence

**None of my messages holds both.** The data does, and it did not change:
`item-bank.ts` (each Home item has `degree` and `solfege`, each Gravity
item `label` and `solfege`), `phrase.ts` (`degreeSolfege`, `solfegeOf`),
and `banks.ts` `ECHO_BANK[].name`, which is syllables alone while
`payload` holds the numbers.

The lines that show the two are in other parts' files, in three kinds:

1. **Number and syllable in one string.** The syllable has to be able to
   leave the sentence:
   - `HomeDrill.tsx:263, 266, 267`: "That was Mi (3).", "Yes. Mi (3)."
   - `HomeDrill.tsx:345`: a lesson's set, "♭7 (Te)".
   - `HomeDrill.tsx:361`: the plate's name for a degree, "4 Fa".
   - `WildHomeDrill.tsx:98`: "3 (Mi)".
   - `merc/lit/LitProbe.tsx:105`: "A glass orb over the scale: Mi (3)".
   - `report-data.ts:83`: "Mi (3)", in the older report; the older bench's
     `TuningFork.tsx:43, 125`.
2. **The syllable beside or under its number, each drawn on its own.** It
   can go and the number stays: `HomeDrill.tsx:687` and
   `WildHomeDrill.tsx:112` (a pad's second line), `WildBasslineDrill.tsx:99`
   (under a numeral), `LitProbe.tsx:200` (the orb: the syllable is the
   large word, the number is under it).
3. **The syllable alone.** The number has to take its place:
   `HomeDrill.tsx:411` (Compare's two names), `LitProbe.tsx:244` (the
   scale's rows), `EchoDrill.tsx:172, 203, 242`, `SpanDrill.tsx:348, 353,
   355`, `LitChain.tsx:48`, `PhraseConsole.tsx:46, 113`,
   `tendency.ts:52-53, 80` ("Ti leaning to Do′", "Do at rest"),
   `wild.ts:342, 350`, `WildEchoDrill.tsx:69, 126, 162`,
   `report-data.ts:85-86`, and the older bench's `BeadChain.tsx:58`.

## Readers outside this part's files

Every reader, from the TypeScript language service: `logs/refs-after.txt`.
Part 1 added none.

**At module scope, so the word freezes in the language of that moment:**

- `src/lib/ear/desk.ts:150` (part 8): `colour: { ...colourBase(), id }`
  freezes 'Color', 'dB boost' and 'dB'. `:151` spreads the same and then
  writes its own words over them.
- `src/lib/ear/wild.ts:384` (part 6): `wildDrill()` spreads its base drill
  and writes its own `name`.
- Nothing in `apps/mercurypitch/src`.

**Once, as a component is set up** (a screen already open keeps the old
word after a change of language): `merc/MercReport.tsx:409` (unit) and
`:417` (name), part 4; the older `EarReport.tsx:217-219`.

Everything else reads inside a function or JSX.

## Findings for the Spanish glossary

The rows of the merged glossary, measured in the real slots
(`tools/glossary-check.mjs`, `logs/glossary-check.log`).

**Do not fit a Leap pad** (77.5 px, one line, 11 characters):

| Word | Width | Characters |
| --- | ---: | ---: |
| segunda menor / mayor | 97.1 / 96.1 px | 13 |
| tercera menor / mayor | 87.6 / 86.5 px | 13 |
| séptima menor / mayor | 92.7 / 91.6 px | 13 |
| cuarta justa, quinta justa | 73.3, 72.3 px: they fit | 12, over the count of 11 |

The other four fit (sexta menor by 0.4 px). An ordinal form such as "2.ª
menor" is 61.3 px. The Spanish pull request may raise the two justas'
budget on this measure. The chips (2m, 2M, 4J) fit everywhere.

**No glossary row, and worth one:** the chord qualities, the note values,
and the Pulse, Contour and Echo bank words. "semicorcheas" (12) is over
`clearedValue`'s 10 and would leave "Partitura" 63.9 px of the 66.7 it
needs. "cuarta suspendida" (17) and "séptima de dominante" (20) are over
Stack's 16, though both stand on two lines inside the pad.

**Everything else fits**, stations and drill names included. Tightest:
"Por un pelo + 1" 91.5 of 98 px, "Cuadrícula + 4" 91.3 of 98, "Gravedad"
74.8 of 77.7, "Línea de bajo" 13 of 14 characters.

## Notes for the next move

In CONVENTIONS section 9 ("A table a whole room reads, an id drawn as a
word, and files Playwright loads.") and MISTAKES ("Ask for the build's env
by MODE before a module Node loads reads it", "Find the code that switches
on a word before the word becomes copy", "Measure a scrolling screen with
a phone's scrollbar").

## What is left for the next part

- **Part 3:** `path.ts:110-111` glues a faculty into "Function sealed" and
  "A seal carrying a Function reading." (a `select` by faculty).
  `StationSheet.tsx`: 'Unmeasured', 'Rating ', ', settling', 'Start …',
  ', sung', 'Answer by', and the unreachable `?? instrument.answer`.
  `merc-lines.ts`: `Start with ${name}`, `Start ${name}`, `TASK`,
  `SUNG_TASK`; `:308` 'Calibration' should read part 1's message.
- **Part 4:** `MercBench.tsx:211-221` builds a card's accessible name from
  literals ('Unmeasured', 'Wild: the Field Book.') around these messages,
  and draws 'rated per song' (`:504`), 'Unmeasured' (`:517`), 'lower is
  finer' and 'higher is stronger' (`:524-525`) on a card with no number,
  and '· settling' on Today's row (`:410`): `EAR_STATIONS` has all but
  'Unmeasured'. `MercDrillRoom.tsx:460`
  falls back to 'Resolution'. `report-data.ts:79-121` has the titles
  'Home', 'Leap', 'Stack', 'Contour': `EAR_DRILLS` has them.
  `MercPlate.tsx`'s `RunDots` names each dot "…: right".
- **Part 5:** `PulseDrill.tsx:389, 567` and `ChartDrill.tsx:440, 613` glue
  a raw `Subdivision` id into "Clears eighths": read
  `EAR_INSTRUMENTS.clearedValue`.
- **Parts 7 and 8:** `LeapDrill.tsx:54` (`spokenInterval`) and
  `StackDrill.tsx:38` (`spokenChord`) turn "Minor 3rd" into "minor third"
  by string surgery on the English name, and `StackDrill.tsx:153-155`
  lowercases names into a sentence. In another language each gives the
  name as it is; each needs its own messages by `itemId`.
- **Each drill's part:** the drill views pass their own `title` and
  `unitShort` literals ("Hairline", "¢"); the catalogue has both words.
  Some units carry a space in front there (" ms", " dB", " notes").
- `shortNotes` stands after a count ("5 notes") with no plural: the span's
  staircase stops at 2, so it is never 1.

## Noticed and left alone

- The English uses the British "metre" ('Two bars on the kit: name the
  metre', 'Name the metre', the Subdivide room).
- `stations.ts` has a section heading, "A painting per station", with
  nothing under it.
- The same station has two names in code, "In The Wild" (older bench) and
  "Wild".
- In the pseudo-language Home's row with a sung rating is wider than its
  sheet. That is what the budget of 16 on `voice` is for: the English is
  already at 16.
- ESLint reports a parsing error for `scripts/playwright-list.test.mjs`,
  on main too: the file is outside the project's lint set.

## Housekeeping

- The tree is clean at 590d4c837, and nothing is committed after it. I
  pushed nothing: the lead pushed the branch, opened #1562 and merged it.
- My three previews (5455, 5456, 5457) are stopped, each by its PID.
  5458 and 5459 were never used. All five answer nothing now, no process
  runs in this worktree, and no job of mine is in the queue.
- I stopped two gate scripts of my own by PID: one queued before the last
  rebase (its finished logs are in `logs/gates-526022e91/`), and the last
  one as it began a third `vitest related`, which had answered already.
- For the proof above I slowed two modules in the working copy and put
  them back with `git checkout`. Nothing of it was committed.
- The other worktrees and their ports: untouched. No `pnpm` was run in
  the main checkout, and no `.env*` or `.dev.vars` was opened.
- Every request a screenshot run made to another host was refused.
- Left in the scratch folder for your review: `bundles/`, `shots/`,
  `logs/`, `tools/`. Nothing in the repository refers to them.
