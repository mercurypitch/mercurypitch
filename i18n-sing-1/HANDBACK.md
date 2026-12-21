# Hand-back: Part 1, the room kit, the demo's words and the exercise menu (phase 4a, the English move)

Branch `feat/native-v1-i18n-sing-1` in `/home/user/wt/i18n-sing-1`, rebased
onto `origin/main` at f7a61481e (Part C, #1549, merged while this part was
built) and replayed under the repository's identity
(`git rebase --force-rebase`). After the gates, the last three commits
were replayed once more, on the same parents and with the same trees, to
reword one commit message (Gates). Not pushed. Every commit's author and
committer is `aetheris007 <<email>>`, with no trailer.

Logs, tools, bundles and shots are in this folder:
`logs/` (base builds of the first base in `logs/base`, of the new base in
`logs/base2`, the branch in `logs/final`, the gates in `logs/gates`),
`tools/`, `bundles/` and `shots/`.

## Commits, oldest first

| Commit | What |
| --- | --- |
| ba124bc6a | test(i18n): Pin the English the room kit and the ear rooms' cards build, before it moves |
| bc80678d3 | feat(exercises): Name each exercise as its room's bar titles it |
| 5c853c346 | refactor(room-kit): Move the room kit's English into messages |
| 53fddf608 | refactor(room-kit): Move the glide rooms' shared English into messages |
| b34b81f9e | refactor(demo-kit): Move the demo's words into messages |
| 9136534fe | refactor(exercises): Move the way in to the exercises' English into messages |
| 3dfa5baee | feat(i18n): Give the kit's, the demo's and the menu's tight slots their budgets |
| 59a9c1950 | docs(agent): Note names read across the seam, a kit rooms read, and a Cloud file in a base build |

### The rebase onto Part C

Part C (#1549) merged at f7a61481e while this part was being built on
4ce0edd6d. The only file both touched is `docs/agent/CONVENTIONS.md`
section 9: Part C's block ("Words another part still reads, a lazy
component's words, and slots no local build opens") is kept whole, and this
part's block ("Names another package owns, and a kit the rooms read")
follows it at the end of the section. `docs/agent/INDEX.md` regenerated on
the rebased tree with no change (`gen-agent-index.mjs --check` passes).
Every base build, the base screenshots and the pins were run again on the
new base (`logs/base2`, `bundles/base2-*`, `shots/base2-1`), so every
before-and-after below compares the branch with f7a61481e.

## What moved, file by file

62 messages in six new modules (21, 3, 12, 24, 1 and 1 keys), and the
exercises' nine names read from the shell's titles. The part list counted
81 strings, 9 of them those names and 2 not copy (below). The rest became
62 messages: a word written in several places is one message now
("Level" and "Exercises" twice each, "Best {} of {}" five times,
"Best {}% lit" twice), and `countNear`'s glued plural stays for part 4.

### The room kit (`src/components/room-kit/`), `room-kit.messages.ts` (`i18n:room-kit`, 21)

- `RoomControls.tsx`: a result's Again and Done (`ResultActions`), the
  three lines that say why the mic did not open (`micFailed`, `micRefused`,
  `micRefusedSettings`), Open Settings and Try again (`MicBlocked`).
- `mic-state.ts`: the mic's names to a screen reader in each state
  (`micWait`, `micListening`, `micOff`).
- `LevelControl.tsx`: the pill's name (`levelPill`, "Level: {level}", the
  level's name a value), the sheet's heading and name (`level`), its line
  (`levelLine`), Close, and the levels' group name (`levels`).
- `routine-stop.ts`: `ROUTINE_WORDS.skip` and `.onward` are getters over
  `skipStop` and `backToWarmUp`, so the rooms that read them need no edit.
  `routineChip` is `stopOf`, a `plural` ("{name} {index} of {n}"), with the
  Warm-up named by its own bar's title (`exerciseName`), not a second
  "Warm-up".
- The kit also holds `yourTurn` ("Your turn", the demo's end card now, and
  the chip four rooms write: below) and `micOpening` and `micSettle`, which
  the glide rooms' screen reads and the other rooms will.

### The glide rooms' shared words (`src/components/room-kit/glide/`), `glide.messages.ts` (`i18n:glide`, 3)

- `glide-run.ts`: `bestText` says "New best" and "Best {best}%" through
  the layer. `countNear` ("3 breaks near G3", a count glued to a room's
  noun and an "s") is kept as it was for `lip-run.ts` and `ng-run.ts`
  (part 4), and `countNearText(words, count, note)` beside it takes a
  room's whole messages, one per count, for part 4 to switch to.
- `GlideRoomScreen.tsx`: the line a Warm-up stop hands its path is
  `litLine` ("{pct}% lit", identical to the old `${litText(summary)} lit`),
  and the mic's names while it opens and while it listens for the singer's
  easy note are the kit's `micOpening` and `micSettle`.

### The demo's words (`src/components/demo-kit/`), `demo-words.messages.ts` (`i18n:demo-words`, 12)

- `demo-words.ts`: `DEMO_WORDS` keeps its 13 keys and its shape, each a
  getter read where it is drawn; `endTitle` reads the kit's `yourTurn`.

### The way in to the exercises (`src/features/premium-exercises/`), `exercises.messages.ts` (`i18n:exercises`, 24)

- `catalogue.ts`: the three group headings and the nine lines are getters
  over messages; each entry's `name` is a getter over `exerciseName(id)`;
  `bestLine` says "{best} on {note}" (`bestOnNote`).
- `ExercisePicker.tsx`: the heading, its name and Close, the Legend
  heading, and a card's "Merc sings it first".
- `ExerciseRow.tsx`: the lone pill's "Exercises", the pill's name to a
  screen reader ("... Open your last exercise"), and the door's "All
  exercises".
- `EarRoomsRow.tsx` and `EarMercRow.tsx`: the two headings ("Ear rooms",
  "With Merc").
- `echo-`, `harmony-`, `home-`, `leap-` and `first-entry.ts`: one `plural`
  ("Best {best} of {n}") for all five. `lip-` and `ng-entry.ts`: "Best
  {lit}% lit". `warm-entry.ts`: "Warmed up today"; its unread
  `WARMED_UP_TODAY` export is gone (nothing read it).

### The Premium tag (`src/features/premium-exercises/`), `ear-rooms.cloud.messages.ts` (`i18n:ear-rooms-cloud`, 1)

- `EarRoomsRow.tsx`'s tag reads it behind the same plain conditional the
  word had (`IS_NATIVE_BUILD && !PREMIUM_GATE ? null : ...`), so a native
  build without Cloud folds the tag and its module away. Filed under
  `carriedWith('PREMIUM_EXERCISES', 'KARAOKE_IMPORT')` in
  `KARAOKE_STAGE_2` and listed in `bundle-languages.test.mjs` (shared
  files, below). The web carries it as it carried the word, and draws
  the row as free, without the tag.

### Long note's best on the way in (`src/features/long-note/`), `long-note-entry.messages.ts` (`i18n:long-note-entry`, 1)

- `long-note-entry.ts`: "Best {seconds}" (the time as the room writes it,
  number and unit together). Its own module rather than the menu's, so
  the long-note feature does not import premium-exercises (a new
  cross-feature import); part 3 leaves this file alone, as the part list
  says.

### The exercises' names, across the seam

- `src/stores/exercise-names.ts` (new): `exerciseName(id)` asks the shell
  (`nativeShellApi()?.exerciseName`) and falls back to the web's nine
  English names, which the web keeps until its own move.
- `src/stores/native-shell-store.ts`: `exerciseName?` on `NativeShellApi`.
- `apps/mercurypitch/src/shell/premium-exercise-wiring.ts`: the install
  returns `exerciseName: (id) => SCREEN_TITLES[SCREENS[id]]`, the room's
  pushed-screen title from `screen-titles.messages.ts`, so the names are
  read where they already live and never moved again. Nothing under
  `src/` imports the app package.

### Shared files

- `apps/mercurypitch/scripts/assert-bundle.mjs`: one entry (four lines
  as Prettier wraps it),
  `['i18n:ear-rooms-cloud', "the Ear rooms' Premium tag, in the build's languages"]`,
  after First note's songs' Cloud entry in `KARAOKE_STAGE_2`.
- `apps/mercurypitch/scripts/bundle-languages.test.mjs`: the Cloud surfaces'
  list gains `i18n:ear-rooms-cloud`, and its label says 5 surfaces.
- `docs/agent/CONVENTIONS.md`, `docs/agent/MISTAKES.md`,
  `docs/agent/INDEX.md` (Notes for the next move).

### Left in English, on purpose

- `useExerciseCapture.ts` ("Exercise", a name in a thrown error) and
  `RoomPainting.tsx` (a media query): not copy, as the part list says.
- The levels' names (Learning, Singer, Professional): Settings' accuracy
  tiers, read through `settings-store`'s `getAccuracyTierInfo` (phase 6).
- The free taste's lines on the cards (`src/lib/free-taste.ts`, phase 5).
- The days of the week that name the Warm-up's dots
  (`src/lib/warm-up-days.ts`, "Warmed up this week: Monday and today").
- The web's names for the nine rooms (`WEB_NAMES` in `exercise-names.ts`)
  and the web's Warm-up line (`web-room-list.ts`), until the web's move.
- Merc's own lines and a room's own words (later parts).

## Pin tests (commit ba124bc6a)

- `src/components/room-kit/LevelControl.test.tsx`: the pill's name and
  words at each level ("Level: Singer" and "Singer", "Professional",
  "Learning").
- `src/features/premium-exercises/ear-entries.test.ts`: the four Ear
  rooms' bests ("Best 5 of 6", "Best 1 of 4", "Best 4 of 6", "Best 1 of 3",
  "Best 1 of 6"), from each room's stored records.

On the new base, at ba124bc6a: 2 files, 5 tests, exit 0
(`logs/base2/pins-on-base2.log`). No later commit touches them
(`git diff ba124bc6a HEAD` on the two is empty).

Every other string the English diff lists was already pinned by an
existing test, named beside it below.

## Existing tests edited

`git diff origin/main -- '*.test.*'` edits no English assertion. It
changes four existing files, each for a reason the move makes:

- `apps/mercurypitch/src/onboarding/MicRefused.dom.test.tsx` and
  `src/features/first-note/FirstNoteHelp.test.tsx`: pseudo-language
  sweeps that named "Open Settings" and "See how it works" as words left
  in English "which move with the room kit" and "with that kit". They now
  expect those buttons bracketed and nothing left.
- `src/features/first-note/FirstNoteRoom.test.tsx`: its sweeps listed the
  kit's and the demo's words among those left in English (the level pill's
  name, "Tap the mic to start.", "Listening. Tap to stop", Again, Done).
  What remains is the level's name on the pill ("Singer"), Settings' word.
- `apps/mercurypitch/scripts/bundle-languages.test.mjs`: the Cloud
  surfaces' list, which CONVENTIONS section 9 says to extend.

`premium-exercise-wiring.test.ts` gains a describe (the names, in English
and in the pseudo-language) and changes nothing it had. `glide-run.test.ts`
gains tests for `countNearText`.

## English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD`, exit 0, on the
rebased tree:

```
i18n-english-diff: origin/main (forked at f7a61481e) to HEAD (59a9c1950)
Read 23 changed files at the fork and 30 at the head, and the English of 49 messages modules besides at the head.

Static English: the same on both sides (60 strings).

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: "Warm-up {} of {}"  src/components/room-kit/routine-stop.ts:98
  only at the fork: "{}Merc sings it first"  src/features/premium-exercises/ExercisePicker.tsx:111
  only at the fork: "{}. {}Open your last exercise"  src/features/premium-exercises/ExerciseRow.tsx:69
  only at the head: "{}% lit"  src/components/room-kit/glide/glide.messages.ts:23
  only at the head: "{} {} of {}"  src/components/room-kit/room-kit.messages.ts:83

Strings written a different number of times (one message read in several places is one string):
  "Level": 2 at the fork, 1 at the head
  "Exercises": 2 at the fork, 1 at the head
  "Best {} of {}": 5 at the fork, 1 at the head
  "Best {}% lit": 2 at the fork, 1 at the head

i18n-english-diff: the static English held.
```

Each string it lists, with its pin:

- "Warm-up {} of {}" (fork) and "{} {} of {}" (head): the Warm-up's chip.
  `routine-stop.test.tsx:56-58` ("Warm-up 1 of 4", "Warm-up 4 of 4",
  "Warm-up 2 of 6"), `RoomShell.test.tsx:636-678` ("Warm-up 2 of 4"),
  `EchoRoom.test.tsx:859` ("Warm-up 4 of 4"),
  `EchoRoomFixture.test.tsx:60` ("Warm-up 4 of 5").
- "{}Merc sings it first" (fork): a card's last line, after its speaker
  mark. `ExercisePicker.test.tsx:259`, `:289` and `:312`.
- "{}. {}Open your last exercise" (fork): the pill's name.
  `ExerciseRow.test.tsx:133`, `:142`, `:196`, `:206` and `:214`
  ("Long note · A3. Best 9.4 s. Open your last exercise", and the
  Warm-up's with and without today).
- "{}% lit" (head): a glide stop's line to the Warm-up's path.
  `LipRollRoom.test.tsx:1114` and `NgSlidesRoom.test.tsx:930`
  (`` line: `${pct} lit` ``, the per cent read from the room's own screen).
- Written fewer times at the head ("Level", "Exercises", "Best {} of {}",
  "Best {}% lit"): one message read in several places. Pinned by
  `LevelControl.test.tsx`, `ExercisePicker.test.tsx` and
  `ExerciseRow.test.tsx` (the heading, the lone pill), `ear-entries.test.ts`
  and `echo-entry.test.ts` ("Best 18 of 20"), `lip-entry.test.ts` and
  `ng-entry.test.ts` ("Best 88% lit", "Best 94% lit").

## Pseudo-language walks

- `src/components/room-kit/room-kit-pseudo.test.tsx` (9 tests): a
  result's Again and Done; the three reasons the mic did not open, with
  Open Settings and Try again; the mic's names in each state; the level
  pill and its sheet; a Warm-up stop's chip, Skip stop and the way back;
  the glide rooms' best; every demo word, the end card titled with the
  kit's "Your turn"; the play card and the end card drawn; the takes'
  pill. Left in English, each named where it is asserted: the levels'
  names (Settings' words), and the lines a room hands the level sheet
  (the room's own).
- `src/features/premium-exercises/premium-exercises-pseudo.test.tsx`
  (8 tests): the picker, its groups and every card, each room named as
  its bar names it; the running Legend's heading; the pill's name and the
  door; the lone "Exercises" pill; the Warm-up's today; the Ear rooms'
  heading and Premium tag; the With Merc heading. Left in English, each
  named: the levels' names, the days of the week naming the Warm-up's
  dots, and the free taste's line (one case turns the taste on with a
  mocked store, since vitest draws it nowhere by default, and finds the
  nine taste lines and nothing else).
- `apps/mercurypitch/src/shell/premium-exercise-wiring.test.ts`: the nine
  names in English, in `catalogue.ts`'s order, and each bracketed
  whole in the pseudo-language, from the app's own `screen-titles`.
- The phase 1 sweeps that draw the kit (MicRefused, First note's help and
  room) now find the kit's and the demo's words bracketed (above).

## Budgets, and how they were measured (commit 3dfa5baee)

Each budget is the room a slot gives its words at 390 by 844 in a
store-contents build, over the wider of two average character advances in
the slot's own font: the English pangram's ("The quick brown fox jumps over
the lazy dog") and the Spanish one's ("El veloz murciélago hindú comía
feliz cardillo y kiwi"); the English is always the wider. Counted as
written, so a placeholder counts its braces and name. The font and the
width are written over each module's `BUDGETS`.

`tools/measure.mjs` measured each slot in the base's store bundle, served
on 127.0.0.1 with every other host refused: it lengthens the slot's own
text node (the English pangram, repeated) until the slot breaks: the text
wraps (its own line count, so a fixed-height button cannot hide it),
leaves one of its boxes or the screen, is clipped, squeezes a neighbor,
or scrolls the page. The widest text that fits is the slot's room
(`logs/measure-base3.json`, with each slot's box chain; the two runs
before it, `measure-base.json` and `measure-base2.json`, missed breaks it
catches). Three slots are worked out from their row instead:

- Open Settings and Try again side by side (after a trip to Settings that
  changed nothing): the row is 358 px with a 12 px gap, so each button has
  what Again and Done have, 167 px.
- Skip stop shares the room's bar with its title, which the bar cuts
  short with an ellipsis, so lengthening Skip stop only shortens the
  title. Its room is what the bar leaves once the title has its own
  budget's width (`screen-titles.messages.ts`, 13 characters): 107 px of
  text, beside Back and "?".
- The demo's Skip sits in the head's right corner over the head's centered
  words, and could grow to 338 px before it wraps, over them. Its room is
  the screen's right half less the gutter and its padding: 151 px.

| Module | Key | Slot | Font | Room | Advance | Budget | English (as written) | Glossary Spanish |
| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |
| room-kit | `again`, `done` | a result's two buttons | Inter 600 17px | 167.2 | 8.54 | 19 | Again 5, Done 4 | Otra vez 8, Hecho 5 |
| room-kit | `openSettings` | alone 356.5 (41); paired 167 | Inter 600 17px | 167 | 8.54 | 19 | 13 | Abrir Ajustes 13 |
| room-kit | `tryAgain` | paired with Open Settings | Inter 600 17px | 167 | 8.54 | 19 | 9 | Reintentar 10 |
| room-kit | `skipStop` | the room's bar, beside Back and "?" | Inter 600 13px | 107 | 6.53 | 16 | 9 | Omitir parada 13 |
| room-kit | `stopOf` | the chip over the stage (Lip roll) | Inter 600 14px | 224.5 | 7.03 | 31 | 21 ("Warm-up 1 of 5" drawn, 14) | {name} {index} de {n} 21 |
| room-kit | `yourTurn` | the demo's end card's title (30); a room's chip (31) | Inter 700 20px | 311.5 | 10.13 | 30 | 9 | |
| room-kit | `level` | the level sheet's heading | Inter 600 18px | 299.8 | 9.04 | 33 | 5 | Nivel 5 |
| glide | `newBest`, `bestPct` | under a result's chips, across the head (262 px in Lip roll) | Inter 600 14px | 262 | 7.03 | 37 | 8, 12 | Nueva mejor marca 17; Mejor marca: {best} % 21 |
| demo-words | `off`, `on` | the takes' pill over the mic | Inter 700 15px | 294.9 | 7.60 | 38 | 13, 9 | |
| demo-words | `skip` | the head's right corner | Inter 600 15px | 151 | 7.53 | 20 | 4 | Omitir 6 |
| demo-words | `cardTitle` | the play card's title | Inter 700 20px | 311.5 | 10.13 | 30 | 16 | |
| demo-words | `watchButton` | beside Not now, with its play mark | Inter 600 17px | 126.7 | 8.54 | 14 | 5 | |
| demo-words | `notNow`, `again`, `tryIt` | a card's buttons | Inter 600 17px | 148.0 | 8.54 | 17 | 7, 11, 6 | Ahora no 8 |
| exercises | `exercises` | the picker's heading (29); the Sing screen's lone pill, 299.9 (43) | Inter 600 20px | 295.0 | 9.85 | 29 | 9 | Ejercicios 10 |
| exercises | `mercFirst` | a card's last line, after its speaker mark | Inter 400 12px | 246.3 | 5.90 | 41 | 19 | Merc la canta primero 21 |
| exercises | `bestOf` | an Ear rooms card (20); the pill (34); a card's line (46) | Inter Variable 600 13px | 134.5 | 6.53 | 20 | 18 | Mejor marca {best} de {n} 25: **over** (below) |
| exercises | `bestLit` | the pill (34); a card's line (46) | Inter 400 12px | 202.3 | 5.90 | 34 | 15 | |
| exercises | `bestOnNote` | a card's line | Inter 400 12px | 271.7 | 5.90 | 46 | 16 | {best} en {note} 16 |
| exercises | `warmedUpToday` | the pill, beside the week's dots (18); a card's line beside them (29) | Inter 400 12px | 109.1 | 5.90 | 18 | 15 | Hoy ya has calentado 20: **over** (below) |
| exercises | `earRooms` | the Ear Lab's heading, beside the tag | Inter Variable 600 17px | 233 | 8.54 | 27 | 9 | |
| ear-rooms.cloud | `premium` | the tag beside the heading | Inter Variable 600 13px | 78 | 6.53 | 12 | 7 | Premium 7 |
| long-note-entry | `best` | the pill, under Long note's name | Inter 400 12px | 202.3 | 5.90 | 34 | 14 | Mejor marca: {seconds} 22 |

The heading and the tag share one row: measured each with the other at
its English width, the heading has 255.6 px and the tag 230.9; together
they hold 311 px of text. The tag keeps 78 px (12 characters), the heading
the other 233. `checkCatalogs` fails the English if it outgrows any of
these (tried once by setting `newBest` to 3: the sweep failed, naming
it, and the budget went back).

No budget for: a screen reader's names (the mic's states, the pill's and
the door's names, the level pill's, Close, Levels, the way back to the
Warm-up); lines that wrap by design (a card's line, why the mic did not
open, the level sheet's line, the play card's line, the tip over the mic,
which wraps in English today); the group headings (the sheet's whole
width, 346.8 px for "PITCH"); "With Merc" (drawn in no native build:
`EAR_LAB_WITH_MERC` is on in every column, and it heads its row alone);
and `litLine`, which part 4's path view puts in a line of its own making.

**The glossary's Spanish, checked** where the glossary has the word, or
the words a label is built from (`Abrir Ajustes`, `Omitir parada` and the
chip's `de`): best is `mejor marca`, Again `Otra vez`, Skip `Omitir`, Not
now `Ahora no`, Done `Hecho`, stops `paradas` (`glossary-es.md`, section
4). Two do not fit, findings for the glossary rather than fixes here:

- `warmedUpToday`: the glossary's own example, `Hoy ya has calentado`
  (20 characters), is over the pill's 18. Put in the slot in the store
  build (`tools/probe-es.mjs`, `logs/probe-es-base.json`), it is 121.9 px
  against the 109.1 px the pill leaves beside the week's dots, and leaves
  its box. On the picker's card it fits. The pill needs a shorter line,
  and the glossary rules out the short adjectives (`calentado` has a
  gender).
- `bestOf`: `Mejor marca {best} de {n}` counts 25 as written, over 20,
  though on screen it fits every slot: "Mejor marca 5 de 6" is 120.5 px on
  an Ear rooms card (134.5), and "Mejor marca: 18 de 20" 129.3 px on the
  pill and a card. The budget counts `{best}` as six characters for a
  number of one or two digits. A translation within it exists
  (`Mejor: {best} de {n}`, 20), at the cost of the glossary's word.

## Builds

Every native build the PR Gate runs, at the new base (f7a61481e,
`logs/base2`, `bundles/base2-*`) and at the branch (5a045e71c,
`logs/final`, `bundles/final-*`), one after another (`tools/build-all.sh`,
`tools/build-native.sh`), each asserted before the next overwrote `dist`.
The final tree (59a9c1950, the same tree as a9af6b243, on which the
gates ran) differs from 5a045e71c by one word in a
comment (a spelling, folded into the budgets commit after these builds);
the gates built the store, no-Cloud and web bundles again on it (Gates).
Every request to another host refused; the production target only names
the binary's server, and nothing was called.

| Build | Base: build, assert | Branch: build, assert | Also |
| --- | --- | --- | --- |
| Store contents | 0, 0 | 0, 0 | |
| All contents (`MERCURYPITCH_CONTENTS=all`) | 0, 0 | 0, 0 | "a catalog for 0 of its 49 surfaces" before, 55 after (the six new ones) |
| Without Cloud (`MERCURYPITCH_OFF=KARAOKE_IMPORT`), synced to Android | 0, 0 | 0, 0 | cap sync 0, native plugins 0 |
| Android store binary (production target) | 0, 0 | 0, 0 | cap sync 0; no portable console in dist and assets: 0, 0 |
| iOS store binary (production target) | 0, 0 | 0, 0 | no portable console: 0 |
| Store contents again, for the previews | 0, 0 | 0, 0 | |
| Without the exercises (`MERCURYPITCH_OFF=PREMIUM_EXERCISES`), not a PR Gate build | 0, 1 | 0, 1 | the same five pieces of main's, below |

Every PR Gate build's `assert-bundle.mjs` ends "every check passed" on
both sides.

**STAGE 2, before and after.** `catalogue.ts`'s nine lines are markers of
`carriedWith('PREMIUM_EXERCISES')` (`'Hold one note and fill the lantern
with light'` and the rest). They now sit in `exercises.messages.ts`:

- In every build with the exercises: "the store build carries the Sing
  exercises and the Warm-up (63 pieces, PREMIUM_EXERCISES=on)", before
  and after, so all nine are found.
- In a build without them: none of the nine, nor the module
  (`i18n:exercises`), is in any chunk, before or after. That shape fails
  its assert on main already, for five pieces that are not this part's
  (Noticed and left alone); the branch carries exactly the same five, and
  its assert differs from the base's in one line only, the count of Cloud
  surfaces.
- The Premium tag: "the store build carries the Sing exercises and the
  Warm-up with the Karaoke import and Mercury Pitch Cloud" goes from 1
  piece to 2 (`i18n:ear-rooms-cloud`), and "Cloud's messages are filed
  under KARAOKE_IMPORT in KARAOKE_STAGE_2" from 4 surfaces to 5. The build
  without Cloud "carries no the Sing exercises and the Warm-up with the
  Karaoke import and Mercury Pitch Cloud" and "says none of Cloud's words
  (35 words, 25 in English, ...)", `Premium` among those words; no chunk
  of it holds `i18n:ear-rooms-cloud`.

**Chunk lists before and after** (`logs/base2/base2-*-chunks.txt`,
`logs/final/final-*-chunks.txt`, compared by `tools/compare-chunks.py` in
`logs/final/compare-chunks-native.txt`; literals by
`tools/literals-diff.mjs` in `logs/final/literals-store.txt`):

- Two chunks are new in every native build: `room-kit.messages.js`
  (1,015 bytes, the kit's 21 messages, which every room, the onboarding's
  mic and Legend read) and `exercise-names.js` (315 bytes, the web's nine
  names and the shell's lookup). None removed (274 to 276 files in the
  store build).
- Totals grow 4,497 to 4,618 bytes a build (store +4,618).
- `index.js`, the main chunk, grows 183 bytes and gains no word: the
  preload list names the two new chunks, and the build's commit changes.
- `premium-exercises.module.js` +1,066: the menu's messages, their keys,
  budgets and the module's id; the nine names left it for
  `exercise-names.js`, and the fragments ("Best ", " of ", "% lit", " on ")
  went.
- `room-lines.js` +654 (the demo's words with their module id; "Your
  turn", Skip stop and the Warm-up chip's fragments left it for the kit),
  `ear-entry.js` +183 (+63 without Cloud: the Premium tag's module only
  where Cloud is), `LevelControl.js` +146, `glide-run.js` +150,
  `long-note-entry.js` +105, `sing-entry.js` +95, `useGlideRoom.js` +36:
  each one's words became reads of a messages module.
- `RoomControls.js` -106: its words moved to `room-kit.messages.js`.
- Each room's screen +77 (Echo, First note, Harmony, Home note, Leap, Lip
  roll, Long note, Ng slides: imports of both new chunks) and
  `LegendScreen.js`, `NativeOnboarding.js`, `WarmUpScreen.js` and
  `entry.js` +40 (an import of the kit's): no literal besides.
- Without the exercises, only `RoomControls.js` changes (+825): the
  onboarding's mic reads the kit's messages, bundled into its chunk there.

**The web** (`pnpm run build:e2e` stops at its Glassworks staging step,
"Glassworks source asset is a Git LFS pointer", on both trees, after the
bundle is written; its seven asserts were run one by one on that bundle):

| Assert | Base | Branch |
| --- | --- | --- |
| `assert-piano-night-bundle.mjs dist` | 0 | 0 |
| `assert-drum-night-bundle.mjs dist` | 0 | 0 |
| `assert-first-paint-budgets.mjs dist` | 0 | 0 |
| `assert-no-portable-console.mjs dist` | 0 | 0 |
| `assert-glassworks-listing.mjs dist --listed` | 0 | 0 |
| `assert-draft-lessons.mjs dist --shown` | 0 | 0 |
| `assert-experimental-features.mjs dist --on` | 0 | 0 |

- **First paint** (`tools/first-paint-bytes.mjs`, measured as
  `assert-first-paint-budgets.mjs` measures it;
  `logs/final/first-paint-diff.txt`): six pages (index, ear-lab, jam,
  jam-rooms, pitch-training, studio-night) go from 4,594,713 to 4,594,764
  bytes (+51) against their 5,529,600 ceiling, in the same 144 chunks:
  the main chunk's preload list names `room-kit.messages.js`, which no
  first paint loads (the `--report` tables are identical before and
  after). Every other page is unchanged to the byte.
- **Room ceilings**: Piano Night 307,686 bytes before and after (29
  static chunks); Drum Night 527,424 before and after (35 static chunks),
  under its 528,000 ceiling with the same 576 bytes left. This part adds
  nothing to Drum Night's first paint, so its ceiling stays.
- **Web chunks** (`logs/final/compare-chunks-web.txt`,
  `logs/final/literals-web.txt`): 718 files before, 719 after
  (`room-kit.messages.js`); `catalogue.js` +1,421 (the menu's messages and
  Long note's best; the web's rooms list reads `catalogue.ts`), `room-lines.js`
  +647, `glide-run.js` +186, `merc-moves.js` +146 (the level sheet's words
  became reads), `ear-entry.js` +145, `RoomControls.js` -106, each room
  +40 and `WebRoomHost.js` +71 (imports and preloads), `sw.js` +63 (the
  new chunk in its list), `index.js` +51. The web draws the Ear rooms row
  as free (`free={WEB_ROOMS}`), so the Premium tag is not shown there, but
  its module rides in `ear-entry.js` as the word did before, since only a
  native build without the gate folds it away.

## Screenshots

`tools/shots.mjs` at 390 by 844 (device scale 2), the same seed, clock
(a Friday at noon, UTC), fake microphone and stored records for every
bundle, every request to another host refused (only `api-dev` was asked
for, 16 times a run, and refused). Base `shots/base2-1` (f7a61481e's store
bundle) and `shots/base-1` (the first base's), branch `shots/final-1` and
`shots/final-2` (5a045e71c's store bundle), compared by
`tools/compare-shots.py` on decoded pixels (`logs/compare-*.txt`):

| Shot | What it shows | Before and after |
| --- | --- | --- |
| `sing-browse`, `sing-browse-row` | the Sing screen's lone Exercises pill | identical |
| `picker-top`, `picker-bottom` | the picker with nothing sung: headings, names, lines, "Merc sings it first", Legend | identical |
| `sing-last`, `sing-last-row` | the last exercise's pill ("Long note · A3", "Best 9.4 s") and the door | identical |
| `picker-bests-top`, `picker-bests-bottom` | the picker's bests ("Best 9.4 s on A3", "Best 18 of 20", "Best 94% lit", "Best 88% lit") | identical |
| `sing-warm-row` | the Warm-up's pill, "Warmed up today" beside the week's dots | identical |
| `ear-lab`, `ear-rooms-row` | the Ear rooms heading, the Premium tag and the cards | identical |
| `demo-take-pill`, `demo-skip` | Lip roll's demo playing: "Not like this", Skip | identical |
| `demo-card` | the play card: "See how it works", its line, Watch, Not now | identical |
| `demo-end-card` | the end card: "Your turn", Watch again, Try it | identical |
| `demo-end` | the same, the whole screen | different on the stage only (below) |
| `room-rest`, `level-sheet` | the room at rest with its tip and level pill; the Level sheet | identical |
| `result-actions` | Long note's result: Again, Done | identical |
| `mic-blocked` | the microphone refused: its line and Open Settings | identical |
| `warm-up-path`, `routine-chip`, `routine-skip`, `routine-stop` | the Warm-up's path; its first stop's chip "Warm-up 1 of 5" and Skip stop | identical |

- f7a61481e against the branch: 23 identical, and `demo-end` differs in
  2,024 pixels in the box (13, 785) to (701, 1120): the sparkles along the
  wave behind the card, drawn by the clock. Its card, `demo-end-card`, is
  identical, and the two base runs' `demo-end` differ from each other the
  same way (`logs/diff-crops/`, with a mask of the changed pixels).
- The branch against itself (`final-1`, `final-2`): 24 identical.
- The first base (4ce0edd6d) against the branch: the same 23 identical.
- The text each shot reads, with the pill's and the door's names and the
  mic's names at rest and in a take (`shots/*/log.txt`), is identical
  between f7a61481e and the branch, line for line.

Not shot, as a local build cannot hold them still or reach them: Open
Settings and Try again side by side (after a trip to the phone's
Settings), the mic's name while it opens, and a held Warm-up result's
"Back to the warm-up" (a name only a screen reader says).
`room-kit-pseudo.test.tsx`, `RoomShell.test.tsx` and the rooms' tests
draw those.

**Pseudo-language** (`shots/pseudo-1`, from the branch's all-contents
build, which carries the Developer screen, the language chosen there
first; every flow reached its shots): the same 24 screens. Every word of
this part's is bracketed and nothing of it clips: the pill and its name,
the picker's heading, groups, names, lines and bests (Long note's nested,
`⟦⟦Bést 9.4 s⟧ öñ A3⟧`), the Ear rooms heading and its Premium tag, the
demo's pill, Skip and both cards, the level sheet's heading and line,
Again and Done, the refused mic's line and Open Settings, and the
Warm-up's chip (`⟦⟦Ŵàŕɱ-ûþ⟧ 1 öƒ 5⟧`) and Skip stop. What the shots still
show in English (`tools/pseudo-left.py` over each shot's text, and read
off the shots), each another part's or phase's:

- the levels' names (Learning, Singer, Professional): Settings' tiers,
  phase 6;
- the free taste's lines ("1 free run", "3 free runs", "Your free
  warm-up"): phase 5;
- the week's dots' name, "Warmed up this week: today": phase 6
  (`warm-up-days.ts`);
- the Sing screen's own words ("Mic off", "No voice", "Hum. The line is
  you...", "Sing a note", the key and the style's names): part 2;
- Merc's bubbles and each room's own lines and level lines (Lip roll's
  "Sing any easy note first...", Long note's "Hold your note...", its
  result's "Steadiness" and its mic's names): parts 3 and 4;
- the Warm-up path's stop names, "Your song", "4 min" and "Start
  warm-up" (`path-view.ts`): part 4, which can name each stop with
  `exerciseName`;
- note names (A3, C4), which never change.

## Gates, on the final tree

`tools/gates.sh` ran every gate of the gates brief, one after another, on
a9af6b243 on `origin/main` f7a61481e, after `git fetch origin main && git
rebase origin/main` (main had not moved when fetched again afterwards).
Each gate's log is in `logs/gates/`, its exit code in
`logs/gates/exit-codes.txt`.

| Gate | Exit | What it said |
| --- | --- | --- |
| root `pnpm check` (typecheck, `eslint src --fix`, `prettier src --write`) | 0 | 0 errors; 13 `solid/reactivity` warnings, all in files this branch does not touch (`DrumNightApp.tsx` 7, `wild-store.ts`, `GuitarTab3DView.tsx`, `StudioTrackDetails.test.tsx`, `StudioLaneMenus.tsx`, `warmup-caption-row.test.tsx` 2) |
| the tree after it (`git status --short` empty) | 0 | nothing rewritten |
| root `pnpm run metrics:check` | 0 | "No regressions against docs/agent/code-metrics.baseline.json." |
| root `pnpm run test:scripts` | 0 | 396 tests, 396 pass |
| root `npx vitest related --run` with the 42 changed code files | 0 | 490 files, 5,858 tests pass |
| `node scripts/gen-agent-index.mjs --check` | 0 | "docs/agent/INDEX.md is up to date." |
| `node scripts/i18n-english-diff.mjs origin/main HEAD` | 0 | "the static English held" (English diff, above) |
| root `npx vitest run src/lib/i18n` (`checkCatalogs`) | 0 | 8 files, 139 tests pass |
| `apps/mercurypitch`: `pnpm check` (tsc, `eslint src`, `prettier --check .`) | 0 | no problem; "All matched files use Prettier code style!" |
| `apps/mercurypitch`: `npx vitest run`, the whole app suite | 0 | 312 files, 3,247 tests pass |
| `apps/mercurypitch`: `npx vitest run src/i18n-catalogs.test.ts` | 0 | 1 file, 4 tests pass |
| root `pnpm pr:validate` | 0 | INDEX up to date; formatting of 44 changed files, lint of 40 changed source files and the diff's whitespace all clean |
| store build, then `assert-bundle.mjs` | 0, 0 | "every check passed"; 276 files, 15,719,170 bytes, each chunk the size of 5a045e71c's (`tools/compare-chunks.py`), and the assert's report identical to 5a045e71c's line for line |
| build without Cloud (`MERCURYPITCH_OFF=KARAOKE_IMPORT`), then the assert | 0, 0 | "every check passed"; 272 files, 15,607,656 bytes, each chunk the size of 5a045e71c's; the report's checks of `dist` identical to 5a045e71c's (that build was also synced to Android, and its Android checks passed, in Builds) |
| web `pnpm run build:e2e` | 1 | stops at its Glassworks staging step after the bundle is written ("Glassworks source asset is a Git LFS pointer: glass3d/merc-v2-meshopt.glb"), as on main |
| its seven asserts on that bundle | 0 each | Piano Night, Drum Night, first-paint budgets, no portable console, Glassworks `--listed`, draft lessons `--shown`, experimental features `--on`: output identical to 5a045e71c's; 719 files, 24,003,688 bytes, each chunk the size of 5a045e71c's |
| the tree after the builds | 0 | clean |

The file-size ratchet holds: no file crosses 800 lines. The two changed
files over 1,500 lines were over already (`assert-bundle.mjs` 1,586 to
1,590 lines, `FirstNoteRoom.test.tsx` 1,628 to 1,620), so the counts the
ratchet keeps do not move, and the six messages modules are exempt (D15).

**After the gates, one commit message reworded.** The exercises commit's
prose said "the catalogue", the British spelling; it now names the file,
`catalogue.ts`, and says "the exercises' nine lines". The last three
commits were replayed on the same parents under the same identity: each
keeps its tree (`git diff` between old and new is empty for each), the
budgets and docs commits keep their messages byte for byte, and the
branch's tree is a9af6b243's (`dd2cb490c`), so every gate above holds for
it. The gates that read commits ran again on 59a9c1950
(`logs/gates/exit-codes-after-reword.txt`): the English diff 0, with the
same output but for its first line, which names the new head;
`gen-agent-index.mjs --check` 0; `pnpm pr:validate` 0; the tree clean.

## Decisions

- **The names cross the seam through the shell's API**, not as a second
  message: `exerciseName(id)` under `src/` asks `NativeShellApi`, which
  the shell fills from `screen-titles.messages.ts`. The web, which has no
  shell API, keeps its English names in `exercise-names.ts` until its own
  move. The routine chip names the Warm-up the same way, so "Warm-up" is
  never a second message.
- **One `plural` for every "Best {best} of {n}"**: five rooms' cards said
  it the same way, as five templates. The count is `{n}`, so a language
  with plural forms can agree with it.
- **"{best} on {note}"** keeps Long note's best whole ("Best 9.4 s") as a
  value: the room writes the time and its unit, and `long-note-entry`
  owns the "Best {seconds}" around it. The note is a value, never built
  into a sentence by a/an guesswork.
- **"Your turn" is the kit's one message** (`ROOM_KIT.yourTurn`).
  `DEMO_WORDS.endTitle` reads it now. Echo, Harmony, Home note and Leap
  keep their own `YOUR_TURN` constants, untouched; each switches to the
  kit's when its part moves.
- **`countNear` stays; `countNearText` joins it.** Part 4 owns the rooms'
  nouns ("break", "jump") and switches when it moves.
- **Long note's "Best {seconds}" in a module of Long note's own**, so the
  feature does not import premium-exercises.
- **`WARMED_UP_TODAY` removed**: an export nothing read.
- **Budgets only for tight slots.** None for a screen reader's names,
  lines that wrap by design (a card's line, why the mic did not open, the
  level sheet's line, the play card's line, the tip over the mic), the
  group headings (the whole sheet's width), the With Merc heading (drawn
  in no native build that ships: `EAR_LAB_WITH_MERC` is on in every
  column), and `litLine` (part 4's path view builds a line around it, so
  its budget belongs with that slot).

## Notes for the next move

- **A name another package owns is read where it lives.** Code under
  `src/` cannot import the app package, so the exercises' names cross
  through the shell's API (`exerciseName` on `NativeShellApi`, filled by
  `installPremiumExercises()`), with the web's English as the fallback.
  A room part that says its own name reads `exerciseName(id)`, never a
  new message. Under vitest no shell API is registered, so
  `exerciseName` answers in the web's English; a pseudo walk that wants
  the names bracketed registers one with a copy object of its own (both
  walks here do). In CONVENTIONS section 9.
- **A kit's words stay readable the old way while rooms move.** Every
  export a room reads kept its name and shape: `ROUTINE_WORDS` and
  `DEMO_WORDS` are objects of getters, `countNear` is as it was, and the
  whole-message forms sit beside it (`countNearText`, `ROOM_KIT.yourTurn`,
  `micOpening`, `micSettle`, `micListening`). In CONVENTIONS section 9.
- **A spread of a getter object at module scope freezes it.** Long note's
  `demo/demo-cues.ts` builds `DEMO_COPY = { ...DEMO_WORDS, ... }` at
  import, which reads each demo word once, in whatever language is on at
  import. The English is the same, so nothing changes today, but Long
  note's demo will not follow a language change until part 3 replaces the
  spread (getters of its own over `DEMO_WORDS`, or a read where drawn).
  The other rooms alias `DEMO_COPY = DEMO_WORDS`, which stays live.
- **A sweep's list of words left in English is not an English
  assertion.** When a part moves words an earlier sweep listed as "moves
  with that kit", the sweep's expectation shrinks in the same commit, and
  the hand-back says so (Existing tests edited).
- **Build and assert the base before writing a new Cloud messages file.**
  `assert-bundle.mjs` finds `*.cloud.messages.ts` in the source tree, not
  the bundle, so a new one in the worktree fails the base's all-contents
  assert. Re-run on a saved copy with `MERCURYPITCH_CONTENTS` set once the
  tree is clean. In MISTAKES.
- **Measuring a slot**: count the text's own lines with a Range, since a
  button of fixed height hides a wrap from its box; skip
  `display: contents` ancestors; compare the page's sideways scroll with
  its own starting value (some screens start wider than 390); and work a
  slot out from its row when lengthening it only shortens a neighbor with
  an ellipsis (Skip stop beside the room's title). `tools/measure.mjs`
  does all four.
- **The demo's play card** shows on a first visit only where sound cannot
  start by itself. A browser allowed to autoplay plays the demo at once;
  hiding and showing the page mid-demo brings the card
  (`tools/shots.mjs`, `tools/measure.mjs`).
- **The free taste's line is drawn nowhere under vitest** (its store says
  no), so a walk that wants it mocks `tasteShows` with `vi.doMock`.
- **The Warm-up chip's `{name}`** is the Warm-up's title, so a translation
  of the chip agrees with the title the bar shows.

## What is left for the next part

Everything in this part's 23 files that is copy moved, except:

- `src/components/room-kit/glide/glide-run.ts`: `countNear` glues a room's
  noun ("break", "jump") to a count and an "s". The nouns are the rooms'
  (`lip-run.ts`, `ng-run.ts`, part 4), so it stays for them, unchanged;
  `countNearText` is ready for part 4 to pass its own `plural` messages.
- `src/components/room-kit/glide/GlideRoomScreen.tsx`: the result's line
  to a screen reader (`said()`) joins the share lit, the room's own word
  for lit (`props.words.lit`), the chips and the room's line. All but the
  first are the room's words, handed in by Lip roll and Ng slides, so the
  join becomes one message when part 4 moves their words. The result's
  big number (`litText`, "88%") is a number formatted in code, which
  stays as it is until phase 6 formats numbers (Spanish writes `88 %`).
- `src/components/room-kit/LevelControl.tsx`: the levels' names
  (Settings' accuracy tiers, phase 6) and the line each room hands the
  sheet for each level (the rooms' parts).
- `src/features/premium-exercises/catalogue.ts`, `ExercisePicker.tsx`:
  the free taste's line (`src/lib/free-taste.ts`, phase 5).
- `src/features/premium-exercises/ExerciseRow.tsx`: the days of the week
  that name the Warm-up's dots (`src/lib/warm-up-days.ts`, phase 6).
- `src/stores/exercise-names.ts`: the web's nine English names, which the
  web keeps until its own move.
- `useExerciseCapture.ts` ("Exercise" in a thrown error) and
  `RoomPainting.tsx` (a media query): not copy.

Waiting in other parts' files for the kit's words, untouched here:

- "Your turn" in `YOUR_TURN` of `echo-`, `harmony-`, `home-note-` and
  `leap-controller-contract.ts`: each switches to `ROOM_KIT.yourTurn`.
- "Opening the microphone" and "Listening ... Tap to stop" in the rooms
  that write their own: `ROOM_KIT.micOpening`, `micSettle`,
  `micListening`.
- `lip-run.ts` and `ng-run.ts`: `countNearText` (part 4).
- Long note's `demo/demo-cues.ts`: the module-scope spread of
  `DEMO_WORDS` (part 3, Notes for the next move).

## Noticed and left alone

- **A build without the exercises fails STAGE 2 on main.**
  `MERCURYPITCH_OFF=PREMIUM_EXERCISES` is a shape `store-contents.mjs`
  allows but the PR Gate does not build. On f7a61481e it carries five of
  the exercises' pieces: the Warm-up's plate (`warm-up-*.webp`), three of
  its storage keys in `warm-up-store.js` (`mp_warm_up_today`,
  `mp_warm_up_opened`, `pitchperfect_warm_up_days`), and First note's
  `mp_first_note_own_entries` in `FirstNoteReadPanel.js`. The branch
  carries exactly the same five (Builds). None of them is this part's.
- **The demo's end screen differs between runs** on the stage behind the
  card (the waves' sparkles, drawn by the clock), so the end card is
  compared by its own clip, which is identical every time.
- **The web's Warm-up line and a room's fallback name** in
  `web-room-list.ts` ("Four stops, about three minutes, then a song.",
  "Exercise") are the web's, for its move.
- **The glide rooms' result line to a screen reader** is built from four
  pieces (What is left for the next part).

## Housekeeping

- **Previews**: every one this part started is stopped, by PID
  (`logs/pids.txt`): 17409 (5455, the first base's store bundle) and
  32386 (5457, the new base's), then 20913 (5456, the branch's store
  bundle) and 21024 (5455, its all-contents bundle) once the shots and
  the pseudo shots were done. 20921 exited as it started (it
  raced 20913 over `apps/mercurypitch/.native-public`) and was started
  again alone as 21024. Ports 5455 to 5457 only; nothing else stopped.
- **Network**: every browser run refused requests to any other host (only
  `api-dev` was asked for, and refused). No production or dev server was
  called.
- **Worktree**: `/home/user/wt/i18n-sing-1` on `feat/native-v1-i18n-sing-1`
  at 59a9c1950, `git status --short` empty. Its ignored build output
  (`apps/mercurypitch/dist`, `apps/mercurypitch/.native-public`, `dist`)
  holds the gates' last builds.
- **Kept here**: `bundles/` (3.7 GB: every base, branch and gates build,
  native and web), `shots/` (36 MB), `logs/` (4 MB), `tools/`, and
  `reword/` (the reworded message and these sections' drafts). Nothing
  in the main checkout was changed, and no other worktree was touched.
- Not pushed, no pull request, no agent started.
