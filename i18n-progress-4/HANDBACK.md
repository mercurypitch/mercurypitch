# Hand-back: phase 4e, progress part 4, Leagues and the Legend room (the English move)

Branch `feat/native-v1-i18n-progress-4` in `/home/user/wt/i18n-progress-4`, on origin/main f5a0b577f
(Ear Lab part 1, #1559). Head: **034b52bb0**, the tree clean. Nothing pushed, no pull request.
Main has moved since to c05ace241 (#1560, the Karaoke studio's retry). As the lead asked, I did not rebase for it: it
shares no file with this branch, and the two merge without a conflict (`git merge-tree`).

`git log --format='%an|%cn' origin/main..HEAD` shows `aetheris007|aetheris007` on every commit (ten),
each with aetheris007's address on both sides. No trailers. A scan of the 3,210 lines the branch adds and
of its commit messages (`logs/branch.diff`) finds one em dash, in a row of the generated `INDEX.md` that quotes the
first line of `ChallengeStage.tsx`, and no emoji, British spelling, path outside the repository or model's name.

Everything named below as `logs/`, `tools/`, `bundles/` or `shots/` is under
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

@@BUILDS@@

## Screenshots

@@SHOTS@@

## Gates, on the final tree

@@GATES@@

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
