# Hand-back: phase 4e, progress part 4, Leagues and the Legend room (the English move)

Branch `feat/native-v1-i18n-progress-4` in `/home/user/wt/i18n-progress-4`, on origin/main f5a0b577f
(Ear Lab part 1, #1559). Head: **c8d779eeb**, the tree clean. Nothing pushed, no pull request.
**One commit is new since you read 034b52bb0**: `c8d779eeb` changes one line of one test
(`leagues-pseudo.test.tsx`), which ran and did not type-check. The app's own `pnpm check` found it, at the end. No
messages module, no code and no other test changed.

**For your rebase onto 4b64ffd3c** (#1560, #1561 and Ear Lab part 2, #1562; I did not rebase, as you asked). No code is touched on
both sides, and nothing this branch imports has changed but one line inside `copy.ts`. Three docs are, on this side by
034b52bb0 alone:

- `docs/agent/CONVENTIONS.md` (end of section 9) and `docs/agent/MISTAKES.md` (before "Process") **conflict**: each side
  adds at the same place. Keep both, main's first. `merged/CONVENTIONS.md` and `merged/MISTAKES.md` are that:
  every line of both sides, and prettier changes nothing in them.
- `docs/agent/INDEX.md` merges by itself; run `node scripts/gen-agent-index.mjs` all the same.

`git log --format='%an|%cn' origin/main..HEAD` shows `aetheris007|aetheris007` on every commit (eleven),
each with aetheris007's address on both sides. No trailers. A scan of the 3,210 lines the branch adds and
of its commit messages (`logs/branch.diff`) finds one em dash, in a row of the generated `INDEX.md` that quotes the
first line of `ChallengeStage.tsx`, and no emoji, British spelling, path outside the repository or model's name.

Everything named here as `logs/`, `tools/`, `bundles/`, `shots/` or `merged/` is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-progress-4/`.

## Commits, oldest first

| Commit | What |
| --- | --- |
| 7968d748c | test(i18n): Pin the English of the Legend room and the Leagues screen |
| e308fa456 | feat(i18n): Move a Legend's close and its card into messages |
| 6ecabd762 | feat(i18n): Name the six voice types in messages |
| 75c7399f3 | feat(i18n): Move the Legend room into messages |
| 22e2bbed1 | feat(i18n): Move a Legend's result into messages |
| 91abd4deb | feat(i18n): Move the Leagues screen into messages |
| 3693a6511 | test(i18n): Walk the Legend room and the Leagues screen in the pseudo-language |
| 994271cb6 | feat(i18n): Give the Legend's and the Leagues' messages their budgets |
| e03736d3d | test(i18n): Hold the Legend's messages to the rule that names no period |
| 034b52bb0 | docs(i18n): Note names the app writes for itself, and a lazy room's two modules |
| c8d779eeb | test(i18n): Name both neighbors of an unread ladder in the Leagues walk |

No commit touches `scripts/i18n-english-diff.mjs`, its test, `src/lib/i18n/*`,
`apps/mercurypitch/scripts/*`, `apps/mercurypitch/vite.config.ts` or `scripts/cloud-words.mjs`: no string of
this part is a Cloud word, and `NATIVE_LEAGUES` has no markers to add (`legend-fold.test.ts` and
`leagues-fold.test.ts` pass as they were).

## What moved, file by file

Six messages modules, 120 keys, 148 English strings (a plural's forms and a select's cases counted one by
one, `tools/count-keys.mjs`). Every string is identical to the English it replaced. Percents, dates and
numbers keep the formatting the code gave them.

| Module | Object, id | Keys, strings | Loads with |
| --- | --- | --- | --- |
| `apps/mercurypitch/src/shell/legend/legend-card.messages.ts` | `LEGEND_CARD`, `i18n:legend-card` | 4, 4 | the app |
| `apps/mercurypitch/src/shell/legend/legend-room.messages.ts` | `LEGEND_ROOM`, `i18n:legend-room` | 73, 88 | the Legend room's chunk |
| `apps/mercurypitch/src/shell/leagues/leagues.messages.ts` | `LEAGUES`, `i18n:leagues` | 38, 39 | the Leagues screen's chunk |
| `src/lib/league-board.messages.ts` | `LEAGUE_BOARD`, `i18n:league-board` | 2, 5 | the app (`league-store.ts` reads `league-board.ts`) |
| `src/lib/voice-names.messages.ts` | `VOICE_NAMES`, `i18n:voice-names` | 1, 6 | whoever reads it: here the Legend room |
| `src/features/challenges/challenge-result.messages.ts` | `CHALLENGE_RESULT`, `i18n:legend-result` | 2, 6 | the Legend room; on the web, the result card |

### The Legend

- **`legend-card.messages.ts` and `legend-close.ts`** (new): what the shell says of a Legend outside its room.
  `legend-close.ts` holds `closesShortLine` and `LEGEND_GRACE_MS`, which were in `legend-lines.ts`; the More
  sheet's row (`more-lines.ts`) and the card in the Sing room (`legend-card-wiring.ts`) import it, so neither
  brings the room's lines into the main chunk. `legend-lines.ts` exports both again, so no other importer changed.
- **`legend-lines.ts`** now picks a message and its values: a range by side with the voice's name in it
  (`select`), the notes' chip by count (`plural`, one form with one pitch and one with two), who sang it and
  who completed it (a `plural` each, joined by a message), the standing (four whole sentences), the missed
  notes (`select` by how, with the note's name) and Merc's word (`select` by tier). The two tables at module
  scope, `LONG` and `SHORT`, are gone.
- **`LegendDoor.tsx`**, **`LegendRoom.tsx`**, **`LegendTakeView.tsx`**: every word they draw or say. The
  board's row for the Founder is written by the phone from `LEGEND_ROOM.founder` where `entry.isFounder` is
  true; every other row, and `onBlocked`'s subject, keeps the name the server sends. The chip over the stage,
  the stage's name and the result's drawing are whole messages where the code glued "Ranked take", " · " and
  a count. `STATE_WORDS` is a `select`.
- **The consent** (`consentTitle`, `consentBody`, `consentPractice`, `consentFailed`, three buttons) says
  exactly what it said, to the character, and its note tells the translator to add and leave out nothing.
- **`challenge-result-copy.ts`** keeps its export and its shape; both of its lines are a `select` by tier.
- **`src/lib/voice-names.messages.ts`**: the module the lead asked for (decision 11), written here because this
  part came first. It has one key, `nameInLine`, the name inside a sentence, small letters.

### The Leagues

- **`LeaguesScreen.tsx`** and **`league-lines.ts`**: every word. `zoneLine`, `rulesLines` and `boardLine` have a
  message with the next rung's name and one without. `placeLine` is one message, "{place} of {size} this week,
  {points}", with the place and the points each a message of its own inside it.
- **`src/lib/league-board.ts`**: `ordinal()` keeps its name and returns the `ordinal` message
  `LEAGUE_BOARD.place` ("1st", "2nd", "3rd", "4th", 11th to 13th by the layer's own rules). `MYSTERY_RUNG_NAME`
  keeps its name and its English for the web's Leaderboard (through `LEAGUE_BOARD_ENGLISH`), and the phone's
  ladder reads `LEAGUE_BOARD.mysteryRung`.

### Read where they already live

"Opening the microphone", "The microphone did not open...", "Again" and "Done" from the room kit
(`ROOM_KIT`), and "Legend" from the shell's titles (`SCREEN_TITLES.legend`).

### Shared files

- `src/components/room-kit/room-kit.messages.ts`: the budgets of `again` and `done` go from 19 to 17, the
  smaller of the two places that draw them (the Legend room's pair, 140 px of 600 16 px each), and the comment names
  both. The kit's Spanish on the lead's branch ("Otra vez", "Hecho") is 8 and 5.
- `apps/mercurypitch/src/shell/duration-words.messages.ts`: a comment only. It said the sentence around a
  length of time "is translated elsewhere and will hold a slot"; it now names the two messages that do.
- `src/tests/challenge-period-neutral.test.ts`: see "Existing tests edited".
- `docs/agent/CONVENTIONS.md`, the end of section 9: "A name the server sends for one of the app's own, and
  words that a shell and a lazy room both say." `docs/agent/MISTAKES.md`, before "Process": "End the name of a
  file of sample words in `.fixture.ts(x)`". `docs/agent/INDEX.md` regenerated by its script.

### Left in English, on purpose

In my nine files: `tools/left-all.mjs` lists every string with a capital or a space still written in them. It finds
"Legend" in `legend-take.ts:142` and the build's line on the More sheet, and nothing else of copy.

- `legend-take.ts:142`, `useExerciseCapture(LEGEND_OWNER, 'Legend')`: names the room in a `CaptureError` that no
  screen shows. The room's title on screen is `SCREEN_TITLES.legend`.
- `more-lines.ts:173` to `189` ("Build ...", "dev server", "production server", "no server"): the Developer row's line, a
  test build's, left by phase 3.

Not moved, as the planner and the lead decided:

- **Drawn on the web alone**: `ChallengeStage.tsx`, `ChallengeResultCard.tsx` (its own words; its headline and line come
  from the module here), `WeeklyLegendHero.tsx`, `challenge-attempt.ts`, the toasts in `weekly-attempt.ts`,
  `challenge-stage-model.ts`, `CommunityLeaderboard.tsx`. The errors in `weekly-service.ts` are the admin page's.
- **Stored or sent**: `melodyName: "Legend: {title}"` in `weekly-attempt.ts`.
- **Community's folder**: a part of its own when Community ships.
- **Data**: the Legends' titles and descriptions, singers' names, the six rungs' names, notes' names.

## Pin tests (commit 7968d748c)

Written first and passing on the code before the move, at that commit and at each of the six after it
(`logs/step-<commit>-native.log`, `-root.log`: the commits' numbers before one comment was reworded). No later
commit touches them. 52 tests in six files under `apps/mercurypitch/src/shell/`:

- `legend/legend-lines-english.test.ts`, 18: the close in every length, past it and unread; a past
  Legend's date; the range above and below each of the six voices; who sang and who completed, one
  and more of each; each way the singer can stand; the notes, one and more, on one pitch or two; how many lit;
  what the Legend asks; each way a note was missed, alone, in pairs and with the rest counted; Merc's three
  lines; and the card in the Sing room.
- `legend/legend-door-english.test.tsx`, 6: the door drawn whole with a Legend open; **the Founder's
  row beside singers' own**; the button for the line in both states; loading, failed and none.
- `legend/legend-take-english.test.tsx`, 9: the microphone opening, the count-in ranked and in
  practice, with and without a title and a first note, the notes lit, both microphone failures, and the result
  in every state and tier.
- `legend/legend-room-english.test.tsx`, 6: the dock signed in, signed out and while a take saves; **the
  consent, every word and name of it**, its failure, and what the room says after a yes.
- `leagues/league-lines-english.test.ts`, 7: twenty places with their endings, among them 11th to 13th,
  21st to 24th and 111th to 113th; points, headings, the next cut, the rules with names and without, the lines across the
  standings, the ladder's lines and the mystery rung.
- `leagues/leagues-english.test.tsx`, 6: the screen signed out, in, loading, kept, empty, failed
  and with no league.

`challenge-result-copy.test.ts` (on main) already holds the result card's two lines for each tier to the
letter, and `LegendRoom.test.tsx` and `LegendDoor.singers.test.tsx` the Founder's row: neither changed.

## Existing tests edited

- `apps/mercurypitch/src/shell/MoreSheet.pseudo.test.tsx`: its last test said the Legend's closing time was
  still in English ("Ends in" outside the brackets) until the Legend's words moved. They have, so that test is
  gone, the two closing lines are swept with the other lines, and the file's header says so.
- `apps/mercurypitch/src/shell/legend/legend-card-wiring.test.ts`: one test added (the card's words in the
  pseudo-language). Nothing in it changed.
- `src/tests/challenge-period-neutral.test.ts`: the three modules with a Legend's words are added to the list it
  reads, so the rule that no Legend names a period follows the words to where they are now.

## English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` (`logs/gates/english-diff.log`): **exit 1, 0 static strings only at the
fork, 7 only at the head.** Nothing on the English screen changed: all seven were drawn before as values, which the
script cannot see, and each has a pin written and passing before the move.

| Only at the head | Where it was | Pin |
| --- | --- | --- |
| "The Founder" (`legend-room.messages.ts`) | the name the server sends with the row; the phone writes it now, as the lead's note for this part asks | `legend-door-english.test.tsx`, "writes the Founder's row as The Founder, and a singer's with their own name"; on main, `LegendRoom.test.tsx` and `LegendDoor.singers.test.tsx` |
| "soprano", "mezzo-soprano", "alto", "tenor", "baritone", "bass" (`voice-names.messages.ts`) | the setting's id, drawn inside the range's sentence | `legend-lines-english.test.ts`, "says a line sits above or below the %s range", each of the six on both sides |

With Progress part 1's change to the script (run from outside the tree, `logs/ediff-3-with-progress-1.log`) five of the
seven pass, and two would still stop it: **"mezzo-soprano"**, because a case that is its own key must be letters alone
(`/^\p{L}+$/u`) and this one has a hyphen, and **"The Founder"**. I changed nothing in the script.

**Phrases that pass by the rule of one or two words**, or as built with a value on the other side, each with its pin:

| String | Side | Pin |
| --- | --- | --- |
| "Ranked take" | the fork | take, "counts a ranked take in, and Merc says the note it starts on" |
| "The Legend" | the fork | take, "counts practice in, with no Legend's title and no note to name" |
| "1 singer has sung this" | the fork | lines, "counts who sang it and who completed it, one and more" |
| "sung flat", "sung sharp", "not sung" | the fork | lines, "says each way one note was missed" |
| "Ranked take · Get ready", "Practice · Get ready" | the head | take, the first two above |

**Strings built with values that differ**, each with its pin:

| String | Pin |
| --- | --- |
| "{} Check the connection and try again." (fork) | leagues, and door, "says ... got no answer, whole, and offers another" |
| "Hear the original{}" (fork; its icon) | door, "says the Legend, what it asks, the board, the singer and the past ones" |
| "{} · Get ready" (fork) | take, both count-ins |
| "Ranked take · {} of {} lit", "Practice · {} of {} lit" | take, "counts the notes lit as the line goes, ranked and in practice" |
| "The Legend: {}" | take, "counts practice in, with no Legend's title and no note to name" |
| "Your take: {}{}" (fork); "Your take: {}", "Your take: {}, {}" | take, "says practice stays off the board" and "says it is saving, with the notes missed and which way" |
| "This Legend is written {} your {} range, ..." (fork); "... above your {} range, ...", "... below your {} range, ..." | lines, the range, six voices |
| "{}, {} completed it" (fork); "{} singer has sung this", "{} completed it" | lines, "counts who sang it and who completed it, one and more" |
| "{} note · {}", "{} notes · {}", "{} notes · {} to {}" | lines, "counts the notes, one and more, on one pitch or from one to another" |
| "{} missed, sung flat", "... sung sharp", "... not sung", "... unsteady" | lines, "says each way one note was missed" |
| "{} missed: {} and {} more" (fork); "{} missed: {}, {} and {} more", "{} not sung", "{} unsteady" | lines, "names two missed notes with their ways, and counts the rest" |
| "{} point" | league lines, "counts the points, one and more, and says a week with none" |

"lines" is `legend-lines-english.test.ts`, "door" `legend-door-english.test.tsx`, "take" `legend-take-english.test.tsx`,
"leagues" `leagues-english.test.tsx` and "league lines" `league-lines-english.test.ts`.

**Strings written a different number of times**, one message read in several places: "You" 3 to 2, "Your league" 2 to 1,
"Practice" 4 to 2, "Sing it for the board?" 2 to 1, "Opening the microphone" 2 to 1, "Sing each note as the line reaches it."
2 to 1, "End and score" 2 to 1, "Stop" 2 to 1, "The microphone did not open. ..." 2 to 1, "Again" 2 to 1, "Done" 2 to 1, "Your best
{}%" 2 to 1, "Ends in {}" 2 to 1.

## Pseudo-language walks (commit 3693a6511)

25 tests: 24 in four new files and one added to `legend-card-wiring.test.ts`. All pass on the final tree. With
the code before the move put under them (`7968d748c`) every one of the 25 fails (`logs/negative-native.log`,
`logs/negative-root.log`), so none is vacuous.

- `legend/legend-pseudo.test.tsx`, 13: the door open, empty, failed, loading and playing; the take
  at eight moments; the result in every state; and every line `legend-lines.ts` can write.
- `legend/legend-room-pseudo.test.tsx`, 4: the dock, a take saving, the consent with its name and its
  failure, and the note after a yes.
- `leagues/leagues-pseudo.test.tsx`, 4: the screen in every state, and every line `league-lines.ts` can write.
- `src/features/challenges/challenge-result-pseudo.test.ts`, 3: the headline and the line of each tier.

Each opens the screen in English, turns the app to `en-XA` with the screen open and sweeps then, so a word read
once at mount is caught; each counts the lines it swept. Left and named: the Legends' titles and descriptions,
the singers' names, the rungs' names, notes' names, and percents drawn on their own.

## Budgets, and how they were measured (commit 994271cb6)

Each budget is the room a slot's box leaves its words at 390 x 844 in a store-contents build (`tools/boxes-p4.mjs`
and `tools/boxes-leagues.mjs`; `logs/boxes-p4.txt`, `logs/boxes-leagues.txt`): the row, less the box's padding,
edge, icon and what stands beside it, over the wider of the English and the Spanish pangrams' average advance in the slot's own
font (the English every time). The comment over each `BUDGETS` says it slot by slot.

| Keys | Slot | Font (advance) | Room | Budget |
| --- | --- | --- | --- | --- |
| `LEGEND_CARD.closing`, `endsIn` | the Legend's row on the More sheet, "…" when longer | Inter 400 13 px (6.42) | 240 px | 37 drawn; 37, 26 |
| `notesOn`, `notesFromTo` | the chip over the melody | Inter 600 13 px (6.53) | 330 px | 50 drawn; 54, 56 |
| `hearLine`, `stopLine` | the button's own width; with the link on its row the two share 244 px | Inter 600 14 px (7.03) | 285 px | 40 |
| `asksFor`, `founderScore`, `yourBest` | a tile's label, kept on one line so the three numbers stand level | Inter 500 13 px (6.48) | 77.3 px | 11 |
| `founder` | the board's row, "…" when longer | Inter 500 15 px (7.47) | 229 px | 30 |
| `nameWithheld` | a past podium's row, "…" when longer | Inter 500 14 px (6.97) | 193 px | 27 |
| `you` (Legend, Leagues) | the tag beside the singer's line or name | Inter 600 13 px (6.53) | 36 px | 5 |
| `singIt`, `practice` | two buttons side by side, the first with an icon | Inter 600 16 px (8.04) | 106 and 132 px | 13, 16 |
| `signInToSing` | alone in its row, with an icon | as above | 282 px | 35 |
| `tryAgain`, `consentYes`, `consentNo` | across the screen or the sheet, one line that never wraps | as above | 308 to 310 px | 38 |
| `consentLater` | the same | Inter 600 15 px (7.53) | 310 px | 41 |
| `getReady`, `rankedLit`, `practiceLit` | the chip over the stage beside twelve dots, the most it draws | Inter 600 13 px (6.53) | 216 px | 33 drawn; 33, 37, 37 |
| `back` | half a row | Inter 600 16 px (8.04) | 142 px | 17 measured; 18, the English's own length |
| `practiceTake`, `state` | one row between them | Inter 600 13 px, capitals 1.56 px apart (9.51), and plain (6.53) | 308 px | 14, 26 |
| `LEGEND_ROOM.signIn` | across the screen | Inter 600 16 px (8.04) | 326 px | 40 |
| `LEAGUES.signIn`, `tryAgain` | the card's button, the screen's | Inter 600 17 px (8.54) | 272 and 306 px | 31, 35 |
| `thisWeek`, `standings`, `ladder` | a group's title | Inter 500 13 px, capitals 0.04 em apart (8.45) | 322 px | 38 |
| `points` | a row of the standings | Inter 400 14 px (6.88) | 14 characters drawn leave the name 124 px | 12 |
| `ROOM_KIT.again`, `done` | the result's pair | Inter 600 16 px (8.04) | 140 px | 17 (was 19) |

- **No budget**: headlines, sentences, Merc's bubble and its second line, the caps over a list, the hint, the
  words under the microphone, the line across the standings, the card's line and its best, the past Legend's date:
  all wrap. What only a screen reader hears has none either. `league-board`, `voice-names` and `challenge-result`
  are read inside sentences or on lines that wrap.
- **The first measurement was wrong and is corrected inside the same commit**: the text's own extent
  overstates a padded box (the take's chip 245.7 px against 216). The boxes were measured again, as MISTAKES
  "Measure the box that must fit, not its text" says.

## Builds

**Nothing was built from c8d779eeb itself.** It differs from 034b52bb0 by one line of one test, which no bundle holds, so a
build of 034b52bb0 is a build of the head's code.

| Build | From | Exit |
| --- | --- | --- |
| Native, all contents (`final-all`) | 034b52bb0 | build 0, assert 0 |
| Web, `build:e2e` (`final-web`) | 034b52bb0 | **1**, at the Glassworks Git LFS step, as on main. The seven asserts, run one by one: 0 each. The first-paint report: 0 |
| Native, store contents (`head1-store`) | 5ba384fdb, the branch before its budgets (see "Screenshots") | build 0, assert 0 |
| Main, native store contents (`base3-store`), and the same with `NATIVE_LEAGUES` off (`base3-off`) | f5a0b577f | build 0, assert 0, each |
| Main, web (`base3-web`) | f5a0b577f | 1 at the same step; the seven asserts and the report 0 |

**Where each module loads** (`final-all`, `final-web`)

| Module | Native | Web |
| --- | --- | --- |
| `i18n:legend-card`, `i18n:league-board` | `index.js`, the main chunk | in no file |
| `i18n:legend-room`, `i18n:voice-names` | `LegendScreen.js` | in no file |
| `i18n:leagues` | `LeaguesScreen.js` | in no file |
| `i18n:legend-result` | `challenge-result-copy.js`, which the room loads | `ChallengeResultCard.js` |

**Sizes, in bytes** (`tools/compare-chunks.py`)

| | Main, f5a0b577f | Branch | Difference |
| --- | --- | --- | --- |
| Native main chunk, `index.js` | 4,566,710 | 4,564,572 | **-2,138** |
| Native, `LegendScreen.js` | 42,228 | 47,728 | +5,500 |
| Native, `LeaguesScreen.js` | 8,601 | 10,060 | +1,459 |
| Native, `challenge-result-copy.js` | 444 | 613 | +169 |
| Native, all 275 files | 15,756,124 | 15,761,103 | +4,979 |
| Web, first paint of `index.html` and the app's pages | 4,606,436 | 4,606,436 | **0**; 923,164 under the ceiling |
| Web, Drum Night's static JavaScript | 527,424 | 527,424 | **0**; 576 under its 528,000 |
| Web, `ChallengeResultCard.js` | 14,455 | 14,609 | +154 |
| Web, `league-board.js` | 1,646 | 1,713 | +67 |
| Web, all 719 files | 24,036,113 | 24,036,334 | +221 |

- **The web's numbers are of the final code** (`logs/final/first-paint-bytes.txt`, `compare-chunks-web.txt`, `literals-web.txt`). No page's
  first paint changed by a byte.
- **The native numbers are of 5ba384fdb**, before the budgets. `final-all` shows what the budgets add: 44 bytes in the main chunk
  (read in its text), and about 319 in `LegendScreen.js` and 94 in `LeaguesScreen.js`. So the main chunk of the head's store build should be about 4,564,616, 2,094
  under main's. **That is worked out, not measured.**
- The main chunk shrinks because the room's sentences left it. On main the More sheet and the card in the Sing room read
  `legend-lines.ts`, which brought them all; they read `legend-close.ts` now (`logs/final/literals-store.txt`).

**Not built here**

- **The head's store contents, without Cloud, Android and iOS**: stopped in the queue, as you asked. The pull request builds and asserts all four.
- **The native app with `NATIVE_LEAGUES` off, and the pull request does not build that one either** (`pr-gate.yml` turns off only
  `KARAOKE_IMPORT`). So which of the six modules that shape keeps is **not shown**. Main's own build of it (`base3-off`) and the code say what
  to expect:
  - `legend-room`, `voice-names` and `leagues` go with `LegendScreen.js` and `LeaguesScreen.js`, which that shape does not have;
  - `legend-card` and `league-board` should go: `i18n:duration-words` goes on main, and it is built as they are (not on the
    side-effect-free list of `vite.config.ts`, and `plural` where `league-board` has `ordinal`). Were they to stay, they are about 300 bytes together;
  - **`legend-result` should stay.** With the row off, main puts `challenge-result-copy.ts` into `ChallengeResultCard.js`, the web's result card, which
    the app's bundle carries with the row on or off. The words are that card's too, so this is nothing to put on the list.

  To see it: `MERCURYPITCH_OFF=NATIVE_LEAGUES pnpm --filter @irchiinnuss/mercury-pitch-app exec vite build`, then look for the six ids in `dist/assets`.

## Screenshots

From builds served on 127.0.0.1 with every other host refused. The app's API is answered inside the browser
(`tools/api-p4.mjs`), so an open Legend, its board, its podiums, a take that posts, one that does not and a league with fourteen singers are all
drawn; no request left the machine (`blocked: []` in every log). One script (`tools/shots-p4.mjs`), the same clock, answers and
microphone for every build, so the same note is lit and the same three are missed. What moves is hidden before a shot: the notes on the stage, the
dots beside the chip, the spinner. **Two comparisons a state: the pixels, and every
word** (the text, the names, titles and spoken values, in each folder's `log.txt`).

### English

**77 shots of 64 states at 390 x 844, from store-contents builds.** The branch's side was built from **5ba384fdb**: the branch on
f5a0b577f before its last four commits (it is the branch's 3693a6511 but for one comment, reworded since).
**The commits after it changed no code that draws.** `git diff 5ba384fdb c8d779eeb` holds, whole:

- the budgets in `legend-card`, `legend-room`, `leagues` and `room-kit.messages.ts`, with the comments over them: numbers that only the
  catalogs' rules read (`catalog-rules.ts`);
- that one comment, in `legend-close.ts`;
- two tests (`challenge-period-neutral.test.ts`, `leagues-pseudo.test.tsx`) and three docs.

**No English shot was taken of the head's own store build**: it was stopped in the queue, as you asked.

| Main's side | Pixels | Words |
| --- | --- | --- |
| 526022e91 (`logs/compare-4-main-526022e91.txt`) | 77 compared, **0 different** | 72 logs, **0 different** |
| f5a0b577f, the branch's base (`logs/compare-3-main-f5a0b577f.txt`) | 77 compared, 75 identical, 2 different | 72 logs, **0 different** |

The two, `take-attempted-result` and `take-practice-result`, differ in a strip 5 pixels high over a result's trace: the sung line has a gap where
the busy machine missed a frame of the voice. **The two builds of main differ from each other in the same two shots and the same
boxes** (`logs/compare-5-main-against-main.txt`), so it is the run and not the branch. The words are in `logs/final/words-english.txt`. In each take
they are logged once more as notes are lit; there the names of the notes in view on the moving stage are left out of the comparison.

To shoot a later store build: `shots/final-base2` is main at f5a0b577f once more with that sung line hidden, as the script does now, and
`tools/shots-p4.mjs <url> <folder> native` makes the other side.

| Shots | What of this part they hold |
| --- | --- |
| `leagues-out` (2 screens), `-loading`, `-unavailable`, `-registered`, `-failed` | the invite, and each reason there is no league |
| `leagues-in` (3), `-up`, `-down`, `-empty` | the place, points at 0, 1 and more, holding, moving up and dropping, the rules, the next cut, both lines across the standings, "You", the ladder and the mystery rung |
| `leagues-first` (3), `-highest` (3) | the rules of the first rung and of the highest |
| `leagues-no-ladder` (2), `-no-ladder-up`, `-no-ladder-down` | the same sentences before the ladder is read, without a rung's name |
| `leagues-kept-loading`, `leagues-kept-failed` (2) | a league kept on the phone: both lines that stand for the standings |
| `door-in` (2), `door-out` (2), `door-beat` (2), `door-unranked` (2) | the whole door: **the Founder's row**, the tiles, the counts, the singer's standing three ways, the past Legends, the dock signed in and out |
| `door-loading`, `-failed`, `-none`, `-none-alone`, `-closing`, `-hour`, `-hours` | the door without a Legend, and the close in each of its lengths |
| `door-range-<voice>`, six | the range's sentence, above and below, with each voice's name |
| `door-one`, `door-same-note`, `door-playing` | "1 note", two on one pitch, "1 singer has sung this", "Stop the line" |
| `consent`, `consent-failed`, `consent-given` | **the consent, every word**, its failure, and the note after a yes |
| `take-practice`, `-attempted`, `-completed`, `-beat`, `-saving`, `-failed`, `-signed-out`, a count-in and a result each; `take-saving-door` | the chip, Merc's lines, the hint, the microphone's words; every state and tier of a result; "Saving your last take" |
| `mic-refused`, `mic-failed`, `mic-opening` | the microphone's three lines and the way back |
| `more-in`, `-out`, `-closing`, `-none`; `card-in`, `-out`, `-closing` | the Legend's row on the More sheet and its card in the Sing room |

On the More sheet the Developer row is emptied before the shot: it names the build's commit, which differs.

**No shot holds these, and the pins and walks do** (`tools/shot-coverage.mjs`): "The Legend" for a take with no title at hand (`stageNoTitle`); "Its badge is
yours."; one note missed on its own, in its four ways, and a note missed sharp, not sung or unsteady inside a longer line (the microphone sings one steady A3, so it
misses flat); and the result card's line, which only the web draws. The web has no screenshots: its end-to-end build has no API, so neither the trophy rail ("Mystery
league") nor a result card opens there. `CommunityLeaderboard.ladder.test.tsx` and `challenge-result-copy.test.ts`, both as on main, hold them to the letter.

### In the pseudo-language

From `bundles/final-all`, the all-contents build of 034b52bb0, opened with `en-XA` chosen: **the same 64 states in 80 shots**
(`shots/pseudo`; contact sheets in `shots/sheets/pseudo-*.png`), all looked at. Of the 148 strings, 136 are drawn or said in their brackets
and **none stands in plain English** (`tools/pseudo-mine.mjs`, `logs/final/pseudo-mine.txt`); the other twelve are the ones named above. No bracket is cut
off. The tiles' labels take two lines, as the padding asks. One slot is too small for it: `back` ("Back to the Legend") never wraps and has half a
row, so its pseudo form, 27 characters, runs out of the button on both sides. Its budget is the 18 of the English for that reason.

## Gates, on the final tree

Each gate's log is in `logs/gates/` and its exit code in `logs/gates/exit-codes.txt`. Two commits are named: **034b52bb0**, which you
read, and **c8d779eeb**, the head, one line of one app test later.

| Gate | On | Exit | What it said |
| --- | --- | --- | --- |
| `pnpm check` (root: typecheck, `lint:fix`, `fmt:write`), run whole | 034b52bb0 | 0 | 0 errors; ESLint's 13 warnings are in six files this part does not touch |
| The tree after it | 034b52bb0 | 0 | clean: nothing to fix or format |
| `pnpm check` in `apps/mercurypitch` | 034b52bb0 | **2** | three type errors in `leagues-pseudo.test.tsx`, a walk of mine: `{}` for a ladder's two neighbors |
| **`pnpm check` in `apps/mercurypitch`** | **c8d779eeb** | **0** | typecheck, ESLint and prettier, after the fix |
| `pnpm run metrics:check` | started on 034b52bb0, ended on c8d779eeb | 0 | "No regressions against docs/agent/code-metrics.baseline.json." |
| `pnpm run test:scripts` | 034b52bb0 | 0 | 398 tests |
| `npx vitest related --run` at the root, on the files of code and tests the branch adds or changes | 034b52bb0 | 0 | 102 files, 1,369 tests |
| The tests that read this part's files as text, by name (18, among them `challenge-period-neutral`, `legend-thumbs`, `room-surface`, `visible-copy-em-dash`, `catalogs`) | 034b52bb0 | 0 | 18 files, 276 tests |
| `npx vitest run src/lib/i18n` (the catalogs and their budgets) | 034b52bb0 | 0 | 8 files, 139 tests |
| `npx vitest run` in `apps/mercurypitch`, all of it | 034b52bb0 | 0 | 321 files, 3,320 tests |
| The same, `src/shell/legend`, `src/shell/leagues`, the More sheet's walk and the catalogs | c8d779eeb | 0 | 23 files, 222 tests |
| `node scripts/gen-agent-index.mjs --check` | both | 0 | "docs/agent/INDEX.md is up to date." |
| `node scripts/i18n-english-diff.mjs origin/main HEAD` | both, the same text | **1** | 0 strings only at the fork, 7 only at the head, each pinned (see "English diff"). CI does not run it |
| `pnpm pr:validate` | 034b52bb0 | 0 | the index, the formatting of 37 files, the lint of 35, no whitespace errors |
| The tree after the gates | c8d779eeb | 0 | clean |

**Not run on c8d779eeb**: `pr:validate`, the root's `pnpm check`, `test:scripts` and the two long test runs. `pr:validate` was queued and I stopped it, as you
asked; the pull request runs it. **Not run at all**: the root's whole test suite (the related files, the text readers and the layer's tests ran), and nothing on a
tree rebased onto 4b64ffd3c.

**How the type error got through**: vitest runs a file without checking its types, and the root's typecheck covers `src`, not the app. I had run the app's own
typecheck after writing the walk and it passed (`logs/tsc-native-1.log`), but it came out of the queue while I had older commits checked out in this
worktree for the runs commit by commit, so the walk was not in the tree it read. No other run was caught that way: nothing was checked out after
01:16, every gate above ran from 01:35 on, and each bundle carries the commit it is named for.

No Node harness (a Playwright spec, the store shots, a script) reaches any file of this part through its value imports
(`tools/node-graph.mjs`, `logs/node-graph.txt`: 564 entry files, 762 files reached, none of this part's), so nothing here is loaded without Vite.

## Decisions where the brief left a choice

- **What the shell reads has a file of its own**, `legend-close.ts`, beside its module. `closesShortLine` was in
  `legend-lines.ts`, which now reads the room's 73 keys: had the More sheet gone on importing it from there, the
  room's words would load with the app.
- **`{sang}, {completed}`** joins two `plural`s through a message (`counts`), where the planner offered four
  sentences by the first count or two plurals. Each half agrees with its own count, which Spanish needs
  ("23 cantantes la han cantado, 8 la han completado"), and the order and the comma are the translator's.
- **`ordinal()` stays the function its callers and its test read**, and returns the message. A language that says a place
  another way has `place` in both modules' hands: "4.º de 23 esta semana, 120 puntos" needs nothing else.
- **`LEAGUE_BOARD_ENGLISH`** gives the web's Leaderboard the English object itself: it reads
  `MYSTERY_RUNG_NAME` as a constant at module scope, and its words are the web's phase.
- **The same words on two surfaces stay two messages** where each surface has its own: the consent's "Show my name
  on public boards" and the Account screen's switch, "Try again", "Sign in", "Not now", "Check the connection and
  try again." and "You". The earlier parts did the same, and here the reason shows: the consent's button is one line that
  never wraps, and the switch's label wraps (see the Spanish findings).
- **The chip over the stage is three messages**, not "Ranked take" with " · {rest}" after it: `getReady` by kind,
  `rankedLit` and `practiceLit` by count.
- **"The Legend" without a title** (`stageNoTitle`) is a whole message, never the word in `{title}`'s place.
- **The three lines Merc says** (`merc`) have no recording and no line id: words on screen only, as the planner said.

## Notes for the next move

- A name the server sends for one of the app's own things is written by the app, from a message, and the row's flag
  picks it (CONVENTIONS, end of section 9). Pin the row with the name the server sends today: the English diff
  cannot know that the screen already showed it, and lists it as new.
- The same for an id drawn as a word (the six voices).
- A room's words that the shell also says need two modules **and** two lines files.
- `tools/api-p4.mjs` answers the app's API inside the browser (`route.fulfill`), so a build served locally shows an
  open Legend, its board, its podiums, a posted take, a failed one and a league. Nothing leaves the machine. It is
  ready for whoever shoots Leagues or the Legend in Spanish: `tools/shots-p4.mjs <url> <folder> native|pseudo`.
- **A queued job reads the tree as it is when its turn comes.** Do not check out another commit in a worktree that has one waiting: run the steps commit
  by commit in a worktree of their own, or after the queue is empty. And run the app's own `pnpm check` early: it is the only one that reads the types
  of the app's tests.
- `pitchperfect_vocal_range` is kept bare in storage, not as JSON: a stored value with quotes stops the app at start.

## What phase 6 must change

- **Percents drawn on their own**, in code: the podium's scores and the past podiums' (`{n}%` in `LegendDoor.tsx`),
  the three tiles, and the result's figure, whose "%" is a small element of its own beside the number
  (`LegendTakeView.tsx`). Spanish writes `86 %` with a space that does not break.
- **Percents inside messages** (`best`, `notRanked`, `beatFounder`, `bestInTop`, `asks`, `asksReached`, and the result
  card's lines): the value is a bare number and the sign is the translator's.
- **`endedLine`'s date**: `toLocaleDateString(undefined, { day, month: 'short' })` follows the phone's language, not
  the app's.
- **Numbers** drawn as they are: ranks on both boards, points, counts of singers and of notes.

## What is left for the next part

- **4e part 2 (the constellation) and 4c part 1 (Karaoke) read `src/lib/voice-names.messages.ts`.** It has the name
  inside a sentence. A picker that draws the names alone, with a capital, adds a second `select` with the same cases;
  the module's note says so.
- `ordinal()` and `LEAGUE_BOARD.place` are there for any part that writes a place.
- `ROOM_KIT.again` and `done` hold 17 characters now.
- The web's `CommunityLeaderboard.tsx` still reads `MYSTERY_RUNG_NAME` in English, and `ChallengeResultCard.tsx` writes
  its own words except the two lines it reads from `challenge-result.messages.ts`: phase 8.
- `SingerMoreButton.tsx` (below) is in no part's list.

## Noticed and left alone

- **`src/components/moderation/SingerMoreButton.tsx:40`, "More about {name}"**: the name a screen reader gives the "..."
  beside a singer, on the Leagues and the Legend alike. It is in English still and in no part's list.
- "The standings show once this phone can reach them." says "this phone" on an iPad and on a tablet too. The layer has
  `device-noun.ts` for it; moving to it would change the English.
- "The top 1 with points move up" and "The bottom 1 drop" would be wrong at a count of one. No rung has one today.
- "Back to the Legend" stands alone in the left half of its row (174 px), with its words 3 px into the padding on each
  side.
- On a result, "Sign in" (a take made signed out) stands flush under the trace's card, with no gap.
- The notes the dock says ("You are on the board now. ...", "Saving your last take") draw over the board's first row when
  the door is scrolled to the top.
- `more.messages.ts` says a place in the league with an `ordinal` of its own (`leaguesPlace`), as phase 3 wrote it.
  `LEAGUE_BOARD.place` says the same four endings now; joining the two is a change to phase 3's file.
- **A stored voice the app does not know stops it at start.** `src/stores/settings-store.ts:299` reads `pitchperfect_vocal_range` without
  checking it, and `src/stores/melody-store.ts:744` reads `VOCAL_RANGES[...].defaultOctave` as the module loads. I met it only by writing the storage
  by hand.
- `docs/agent/INDEX.md` fails `prettier --check` on main as well; it is generated.

## Findings for the Spanish glossary

Tried in the slots themselves, in the store build at 390 x 844 (`logs/measure-1.json`, `logs/boxes-p4.txt`). No Spanish is written in the branch.

**Glossary words against the slots**

| Slot | Room | Spanish, and its width | |
| --- | --- | --- | --- |
| The consent's yes (`consentYes`), one line that never wraps | 310 px | "Mostrar mi nombre en las clasificaciones públicas" 386, "Mostrar mi nombre en clasificaciones públicas" 360 | **do not fit** |
| | | "Mostrar mi nombre en la clasificación" 289, "Mostrar mi nombre en público" 231 | fit |
| The chip beside twelve dots (`rankedLit`) | 216 px | "Toma clasificada · 12 de 12 iluminadas" 238 | **does not fit** |
| | | "Clasificada · 12 de 12 iluminadas" 202; for a practice "Práctica · 12 de 12 iluminadas" 183 | fit |
| A tile's label (`yourBest`) | 77 px, one line | "tu mejor marca" 93 | **does not fit** |
| | | "tu mejor" 51, "tu marca" 54; the others "Founder" 51, "te pide" 42 | fit |
| The melody's button and the link beside it (`hearLine`, `hearOriginal`) | 244 px between them | "Escuchar la melodía" and "Escuchar el original" 276 | the link goes on a second row, which the row allows |
| `back` | 142 px | "Volver a Legend" 125 | fits |
| `state` | 26 characters | "Fuera de la clasificación" 151, "No publicada" 83, "Sin clasificar" 81, "Publicada" 62 | fit |
| The dock (`singIt`, `practice`, `signInToSing`) | 106, 132, 282 px | "Cantarla" 66, "Practicar" 70, "Inicia sesión para cantarla" 202 | fit |

- **For the lead to decide: the consent's yes.** The Account screen's switch says the same English and its label wraps, so there the
  long form fits. The button does not wrap. Either both take a shorter wording, or the button may take two lines (`legend.css`),
  or the two say it differently. The sentence is a consent, so the wording is not the translator's alone.

**Terms my files repeat that have no row**

- **"ranked"** ("Ranked take", "Not ranked", "to be ranked", "Practice without ranking"): the word for a take that goes on the board.
- **"take" for a Legend.** The glossary has `take`, `toma`, and `attempt (Legend)`, `intento`. The phone's room says "take" all
  through ("Your take", "Every take trains the climb.", "takes still count"); "attempt" is the web's word. One of the two rows has to win here.
- **"public board(s)"** and **"display name"**, both in the consent and on the Account screen.
- **"podium"** (a closed Legend's top three), **"Name withheld"**, **"Mystery league"**, **"complete(d)"** a Legend, a score that is **"posted"**,
  what a Legend **"asks for"**, takes that **"count"**, **"Get ready"**, to **"unveil"** a trophy, to **"hold"** a rung (the glossary's `mantener` is for a note).

**Grammar worth knowing before the catalog**

- "Past Legends" is a heading over several, and Legend takes no plural: "Legend anteriores" breaks no rule and reads oddly; a heading without the
  name ("Las anteriores") may be the better one.
- "The line" is two things in this room, and the module's note says which is which: the melody (`melodía`, `frase`) in "Hear the line", and the upright line on the
  stage (`línea`) in "Sing each note as the line reaches it."
- `place` is an ordinal that stands for `puesto`: "4.º de 23". Spanish has the one form `other`, "{n}.º".
- The counts need Spanish's own forms: "1 cantante la ha cantado", "23 cantantes la han cantado"; `completed` has `other` alone in English and needs
  `one` in Spanish ("1 la ha completado", "8 la han completado").
