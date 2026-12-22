# Phase 4e, Progress, Leagues and Legend: the parts

The English move of the Progress page, its share card, Voice constellation, Leagues and the Legend room,
split into four parts of one pull request each. Builders follow
`/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md` in full; this file adds each part's
files and notes. Where this file and the code differ, the code is the truth.

Names: worktree `/home/user/wt/i18n-progress-<n>`, branch `feat/native-v1-i18n-progress-<n>`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-progress-<n>/`. Ports are the lead's.

## What this split stands on

- **Base.** `origin/main` at `76c7ceab0` (#1557, Sing part 4). I ran the survey's counter again on that
  tree, then walked every string literal, template and JSX text of each file for what the counter leaves
  out.
- **Nothing of 4e has moved.** No `*.messages.ts` sits in any of these folders. Read, not moved again:
  the More sheet's rows for Leagues and Legend (`more.messages.ts`), the screens' titles
  (`screen-titles.messages.ts`), `durationInWords` (`duration-words.messages.ts`), the room kit's words.
- **No part touches** `src/features/ear-lab/` or `src/lib/ear/`, and none needs one changed.
- **Two figures per part.** "Counted" is the survey's strings plus mine ("+n": templates, plural nouns,
  ordinals, tiers, accessible names). "To move, about" takes away what stays (below).
- **Who draws what.** The phone's own Progress page (`apps/mercurypitch/src/shell/progress/`) draws the
  words of the shared view model (`src/features/progress/`), and so does the web's page. A shared file
  moves whole, web words included, so it is done once.

## The parts at a glance

| Part | Name | Files | Counted (survey +mine) | To move, about | Built with values | Depends on | Can run beside |
| ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| 1 | The Progress record's words | 3 | 193 +28 = 221 | 221 | about 45 | nothing | 4 |
| 2 | The Progress page and Voice constellation | 16 | 193 +18 = 211 | 211 | about 30 | 1 | 3, 4 |
| 3 | The moment and its share card | 4 | 126 +16 = 142 | 114 | about 25 | 1 | 2, 4 |
| 4 | Leagues and the Legend room | 9 | 123 +22 = 145 | 145 | about 35 | nothing | 1, 2, 3 |

Totals: 32 files, 719 counted, about 691 to move. With the plan's 15 percent on top, part 1 comes to
about 254 and no other part passes 243.

## Recommended order

1. **Parts 1 and 4 first, side by side.** They share no file and no word. Part 1 settles the names of the
   four kinds of run, which parts 2 and 3 read.
2. **Then 2 beside 3.** They share no source file.

## Shared files each part touches

| Shared file | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| `apps/mercurypitch/scripts/assert-bundle.mjs` | | checks: five `NATIVE_PROGRESS` markers | | checks: names none of the Legend's words (`legend-fold.test.ts`) |
| `apps/mercurypitch/scripts/bundle-languages.test.mjs` | | | | |
| `apps/mercurypitch/vite.config.ts` | | | | maybe: see part 4's note on `NATIVE_LEAGUES` |
| `src/tests/challenge-period-neutral.test.ts` | adds the messages module to its list | | adds its messages module | |
| `scripts/assert-first-paint-budgets.mjs` | | measures `mirror.html`; moves its ceiling only if it must | | |
| `docs/agent/CONVENTIONS.md`, `MISTAKES.md` | yes | yes | yes | yes |
| `docs/agent/INDEX.md` | regenerate | regenerate | regenerate | regenerate |

There is **no Cloud word** in any part: no `.cloud.messages.ts`, and no `KARAOKE_IMPORT` branch in these
files.

**Message ids** (none taken on main): part 1 `i18n:progress-record`, `i18n:run-kinds`; part 2
`i18n:progress-page`, `i18n:what-counts`, `i18n:constellation`, `i18n:legend-epithets`; part 3
`i18n:progress-moment`, `i18n:progress-share`; part 4 `i18n:leagues`, `i18n:legend-room`,
`i18n:legend-result`. Do not use `i18n:league`: `bundle-languages.test.mjs` uses it for its fixtures.

---

## Part 1: The Progress record's words

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/features/progress/progress-view-model.ts` | 175 | +26 | 1,165 lines; about 40 built with values |
| `src/features/progress/cabinet-view.ts` | 10 | +2 | `CABINET_SHELVES`, a module-scope table |
| `src/features/progress/run-kinds.ts` | 8 | | `RUN_KINDS`, a module-scope table |

**Depends on:** nothing. **Runs beside:** 4.

**Notes for the builder**

- **This file is the page's words.** It builds a snapshot of finished labels that the phone's page
  (`shell/progress/*.tsx`) and the web's `ProgressPage.tsx` draw as they come. Keep the snapshot's shape
  and every export; only the strings inside change.
- **The names of the four kinds are settled here.** Four tables name them: `sourceName` and the history
  filters here ("Singing", "Exercises", "Challenges", "Legend Attempt"), `RUN_KINDS` ("Practice",
  "Exercise", "Challenge", "Weekly"), part 2's `sourceWord` ("Practice", "Exercise", "Challenge", "Legend
  Attempt", and lowercase forms) and part 3's `SOURCE_LABELS`. Put the singular names in
  `run-kinds.messages.ts` as one `select` by kind, plus the phrases that stand in a list. Parts 2 and 3
  read it.
- `RUN_KINDS` and `CABINET_SHELVES` keep their shape as getters. `ACCOUNT_PATHS` holds `label` strings and
  `action` objects at module scope: getters too, and `buildPaths` reads them at render.
- **`plural(count, 'recorded melody')` and its sixteen callers.** The helper glues a count to an English
  noun and an "s". Each noun is its own `plural` message ("{n} recorded performance", "{n} active day",
  "{n} scored attempt", "{n} semitone", "{n} point", "{n} day"). `points()` rounds to one decimal first and
  says "point" only at exactly 1 or -1: pin 1, -1, 0.5 and 1.5.
- **Sentences built from two counts**: "{n} scored attempts across {m} active days." appears twice (weeks,
  rhythm), and "At least {detail} in loaded account history". One message each, with the two counted
  phrases as named placeholders; say in the note that each is a noun phrase with its number.
- `momentTitle` holds a fallback word inside the sentence ("this practice", "a challenge", "your latest
  practice"). Write each fallback as a whole sentence of its own.
- "You kept a {n} day practice streak." glues a plural into a sentence: a `plural` of the whole sentence.
- `buildMilestones` builds `gold badge` from a tier and a noun: a `select` by tier, each case the whole
  label. Read the tiers from `BadgeDefinition['tier']`.
- `rankLabel` ("Rank 4 of 23", "Rank 4", "12 points") is three messages. `leagueZone` is three plain ones.
- Dates come from `Intl.DateTimeFormat(undefined, ...)` in code and stay so until phase 6. "Jul 3 to Jul 9"
  is one message with two dates; "3m 20s measured" is three messages with the digits formatted in code.
- **The coverage sentence** (`buildCoverageView`) joins `model.ts`' labels with " · " and ". ". The labels
  are part 3's. Leave the join in code and name the English words left in your sweep.
- **Data, never moved**: a record's `melodyName` (it is stored: "Legend: {title}", an exercise's name), a
  badge's or an achievement's `name`, `description` and `unlockCondition` (rows from the server), a league's
  name (a rung). See question 1.
- `src/tests/challenge-period-neutral.test.ts` reads this file and three others for the phrase "weekly
  legend". After the move the words are in the messages module: add it to the test's list, or the test
  passes on a file with no words left.
- The Progress page is a lazy page on the web: no first paint grows. `run-kinds.ts` is in the web's first
  page (`index.html`), which already carries the language layer.

## Part 2: The Progress page and Voice constellation

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `apps/mercurypitch/src/shell/progress/ProgressMarks.tsx` | 14 | | |
| `apps/mercurypitch/src/shell/progress/ProgressStates.tsx` | 10 | | marker |
| `apps/mercurypitch/src/shell/progress/ProgressSkills.tsx` | 9 | +2 | |
| `apps/mercurypitch/src/shell/progress/ProgressView.tsx` | 8 | | |
| `apps/mercurypitch/src/shell/progress/progress-lines.ts` | 7 | +2 | |
| `apps/mercurypitch/src/shell/progress/ProgressRhythm.tsx` | 6 | +2 | marker |
| `apps/mercurypitch/src/shell/progress/ProgressHistory.tsx` | 3 | | |
| `apps/mercurypitch/src/shell/progress/ProgressMoments.tsx` | 3 | +1 | |
| `apps/mercurypitch/src/shell/progress/ProgressScreen.tsx` | 1 | | |
| `apps/mercurypitch/src/shell/progress/progress-parts.tsx` | 1 | | "Close": the kit has one |
| `src/features/progress/useProgressRecord.ts` | 4 | | |
| `src/features/progress/what-counts-copy.ts` | 26 | +1 | 26 rows are the lines of about 12 messages |
| `src/features/progress/WhatCountsGuide.tsx` | 2 | +1 | |
| `src/features/voice-constellation/VoiceConstellationMap.tsx` | 65 | +8 | six voice types among mine |
| `src/features/voice-constellation/useVoiceConstellation.ts` | 2 | | |
| `src/features/mirror/LegendCaricature.tsx` | 32 | +1 | the epithets; 848 lines |

Read only, not moved: `src/lib/mirror/legend-catalog.ts` (question the survey raised, settled below).

**Depends on:** 1 (the run kinds' names; the labels it draws). **Runs beside:** 3, 4.

**Notes for the builder**

- **Markers** (`carriedWith('NATIVE_PROGRESS')`): "Tap a week" (ProgressRhythm) and "Your progress starts
  with one run." (ProgressStates), each whole in one message. Test ids `shell-progress`,
  `progress-week-sheet`, `native-constellation` stay. `apps/mercurypitch/src/progress-fold.test.ts` also
  asserts that each marker is written **inside** `apps/mercurypitch/src/shell/progress/` and in no source
  outside it: keep the page's messages module in that folder. Build once with
  `MERCURYPITCH_OFF=NATIVE_PROGRESS` and run `assert-bundle.mjs` on it.
- **The legend catalog holds no copy to move.** `VOICE_LEGENDS` is 31 singers' names, band ids and image
  paths, all data; `rangeLabel` is note names. The six band `label`s are the same words as the ids the
  matching code compares ("Bass" to "Soprano"), and the web's Voice Mirror reads them, so leave the file as
  it is. The map draws a band's name through a `select` by band id in the constellation's own messages.
- "Mercury Pitch places this legend in a broad {band} neighborhood." lowercases the band's name in code:
  a `select` by band with the whole sentence, so a language can inflect it. The same for `rangeStory` in
  `useVoiceConstellation.ts`, which joins a list of bands into its sentence.
- The onboarding's headline ("You're a baritone") moved in phase 1 inside the app package, which `src/`
  cannot import. The map's band names are a different message, in the nominative.
- **Epithets** ("The King of Pop", "Satchmo"): `LEGENDS` is a module-scope table keyed by the singer's
  name. Keep the table and make `epithet` a getter over `legend-epithets.messages.ts`, keyed by the
  legend's id. Note for each: "A famous singer's nickname. Use the one your language already has; keep it in
  English where it has none." The svg's name, "Constellation portrait of {name}", also shows in the
  onboarding's reveal.
- **The web's Voice Mirror pages.** `LegendCaricature.tsx` is in the first paint of `mirror.html` and its
  three doors, which do not carry the language layer today and sat near their 440 KB ceiling in November.
  Measure before and after. If it breaches, raise the four ceilings in a commit of its own with a dated
  note, as Drum Night's was.
- "Your latest voiceprint overlaps with {name}." and the sentences with "legend" mean a famous singer, not
  the Legend room. Say so in each note (the glossary has two words).
- A few JSX sentences break over a value ("These names are part of your saved history but are not in the
  current {n}-legend map.", "{position} of {total} revealed", "saved match(es)" beside its number): use
  `withSlots` where the number has its own element.
- `what-counts-copy.ts`: one message per paragraph, not per source line. `whatCountsMarkdown()` feeds the
  web's Learn chapter, read at module scope by `src/types/walkthrough-content-extended.ts:297`: it keeps its
  English there, which is right (no tour runs natively). Say so in the hand-back; do not edit the types file.
- `momentLabel` "Moment 2 of 4: {title}" and "Week 3 of 13" are one message each.
- Only the web draws `ProgressPage.tsx`, `ProgressCabinet.tsx`, `ProgressRoute.tsx`, `RunKindPills.tsx`,
  `WhatCountsModal.tsx` and `VoiceConstellationSurface.tsx`. Leave them.
- The two links to the web's `/mirror` ("Make a voiceprint", "Make another voiceprint") are in the map's
  file but not on the phone, which passes no address. They move with the file; cover them by component test.

## Part 3: The moment and its share card

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `src/features/progress/model.ts` | 46 | +7 | 24 of these no page draws |
| `src/features/progress/progress-share-model.ts` | 32 | +4 | the card's facts |
| `src/features/progress/ProgressShareStudio.tsx` | 35 | +3 | the sheet |
| `src/features/progress/share-card.ts` | 13 | +2 | the canvas; **798 lines** |

**Depends on:** 1 (the run kinds' names). **Runs beside:** 2, 4.

**Notes for the builder**

- **What the card draws.** One canvas in three shapes (feed, story, square), from
  `buildProgressShareMoment`: a kicker ("One moment"), the claim (the moment's `headline` from
  `model.ts`), one line of context (its `detail`), up to three facts (a value over a label), the trace's
  caption, the period and the singer's handle, the site's address. All of it is copy except the wordmark
  ("Mercury", "Pitch", a kept name drawn in two colors), the address, the handle, and the names in a claim.
- **How it is measured and fitted.**
  - `wrapLines` measures with `ctx.measureText`, breaks on spaces, cuts at the shape's `titleLines` (context
    and fact labels: 2) and ends with "…". A longer language loses words here, never overflows.
  - `fitTextSize` shrinks a fact's **value** from 54 or 60 px to 34 px; the **label** does not shrink.
  - The trace's caption is drawn on one line with no fit at all: give it a budget.
  - Budget each fact label for two lines of 23 px Inter in a third of the feed card's width, and each claim
    for its shape's lines. Write the font and the width over `BUDGETS`.
- **The kicker** goes through `spacedKicker`, which uppercases and puts a space between letters. Its
  `toUpperCase()` runs on translated text: leave the function, and note it for phase 6 (a locale's own
  case rules).
- **share-card.ts sits two lines under the 800-line ratchet.** Move the status table and the card's
  accessible sentence (`statusFor`, `FAILED_STATUS` and the function that builds the alt text) to a small
  file first, in a commit of its own, rather than raise the baseline (133 files over 800).
- `FAILED_STATUS` is read at module scope: make it a function or getters.
- `formatDate` in `progress-share-model.ts` is fixed to `en-US`: phase 6. "{first} to {last}" and "Week of
  {date}" are messages.
- **model.ts**: `headline` and `detail` are read only by the share card; the view model writes its own
  titles. `voiceprintDetail` joins up to three changes with ", ": one message per change ("{n} semitones of
  range", "{n} accuracy"), the join in code. "{n}-day practice streak" and "This practice followed a {n}-day
  gap." are `plural` with `other` alone.
- **Coverage words no page draws.** `buildCoverage` writes eight entries and the view model reads two
  (`sessions`, `rhythm`). The labels and details of `scores`, `streak`, `voiceprints`, `account-activity`,
  `recognition` and `duration`, and `rhythm`'s detail (24 strings), reach no screen on the phone or the web.
  Leave them in place and list them in the hand-back.
- The three shape names ("Feed", "Story", "Square") and their second words are a module-scope table.
- The share sheet's text ends "(mercurypitch.com/progress)": one message with the address as a value.
- `src/tests/challenge-period-neutral.test.ts` reads `progress-share-model.ts` and `model.ts`: add your
  messages module to its list.
- `card-renderer.ts` (Voice Mirror) is shared for `shareCard`, `cardToPngBlob` and `datedFilename` only.
  None of its words reach the phone: leave it.

## Part 4: Leagues and the Legend room

| File | Survey | Mine | Note |
| --- | ---: | ---: | --- |
| `apps/mercurypitch/src/shell/legend/LegendTakeView.tsx` | 30 | +2 | |
| `apps/mercurypitch/src/shell/legend/legend-lines.ts` | 21 | +6 | 16 built with values |
| `apps/mercurypitch/src/shell/legend/LegendDoor.tsx` | 17 | +1 | |
| `apps/mercurypitch/src/shell/legend/LegendRoom.tsx` | 14 | | the public-board consent |
| `apps/mercurypitch/src/shell/legend/legend-card-wiring.ts` | 2 | | the alley's card |
| `src/features/challenges/challenge-result-copy.ts` | 6 | | shared with the web's result card |
| `apps/mercurypitch/src/shell/leagues/LeaguesScreen.tsx` | 17 | | |
| `apps/mercurypitch/src/shell/leagues/league-lines.ts` | 15 | +8 | 12 built with values |
| `src/lib/league-board.ts` | 1 | +5 | `ordinal()`, the mystery rung |

`legend-take.ts`' one string ("Legend") is a label passed to the shell: read the screen's title.

**Depends on:** nothing. **Runs beside:** 1, 2, 3.

**Notes for the builder**

- **Kept in English**: Legend, and the six rungs ("Mercling" to "Mercapex"), which come from the server.
  "Leagues" is translated. "Mystery league" is copy: `MYSTERY_RUNG_NAME` is an exported constant that the
  web's `CommunityLeaderboard.tsx` reads too, so keep its name and shape.
- `ordinal()` becomes an `ordinal` message (11th to 13th included), and `placeLine` is one message:
  "{rank} of {size} this week, {points}". Only `league-lines.ts` calls it.
- `rulesLines`, `zoneLine`, `boardLine`: each has a form with the next rung's name and one without. Two
  messages each, never a sentence with a word added at the end.
- `countsLine` joins "{n} singers have sung this" and ", {m} completed it": four whole sentences by `plural`
  on the first count, with `{m}` as a value, or two `plural`s if the glossary needs the second to agree. Pin
  1 and 2 of each.
- `rangeLine` glues "above" or "below" and the singer's range preset ("baritone") into a sentence. The
  preset is an id from Settings: a `select` by side, and the preset's name through a message by id.
- `missLine` and the lane's labels: `LONG` and `SHORT` are module-scope tables of how a note was missed
  ("sung flat", "not sung"). They sit after a note's name and also inside "{n} missed: {a} and {n} more".
- The three lines Merc says here (`mercLine`) have no recording and no line id: words on screen only.
- LegendRoom's consent text ("A ranked take puts your display name and score on this Legend's public
  board...") is what the singer agrees to. Not legal text, so it moves; say in the note that nothing may be
  added or left out.
- The microphone lines ("The microphone is off for this app. Allow it in Settings, then try again.") say it
  in the Legend's own words. Read the kit's message only where the English is the same, character for
  character.
- `closesShortLine` and `standingLine` are read by `more-lines.ts` and the alley's card through
  `legend-card-wiring.ts`, in the shell's main chunk: the module they read loads with the app. Give the
  room's own words (`LegendTakeView`, `LegendDoor`, `LegendRoom`) a second module so they stay in the
  room's lazy chunk.
- **The fold.** `NATIVE_LEAGUES` has no markers and is on in every column, and `legend-fold.test.ts`
  asserts that `assert-bundle.mjs` names none of the Legend's words. Do not add any. If a build with the row
  off still carries a messages module, say so in the hand-back; only the lead adds it to the
  side-effect-free list.
- `challengeResultCopy` is re-exported by the web's `ChallengeResultCard.tsx`: keep the export.
- **Stored words stay English**: `melodyName: "Legend: {title}"` in `weekly-attempt.ts` is written to the
  singer's record and to the server.
- The Legend's title and its singers' names are data. "The Founder" is copy, and the owner has decided it
  (glossary, answer 7): Spanish says the bare name `Founder`, with no article and no gender. So every place
  that names the Founder must be a whole message:
  - **The board's row.** Today `LegendDoor.tsx` (about line 243) draws `entry.displayName`, and the server
    sends "The Founder" for that row (`workers/db-worker/src/index.ts`, about line 1864). The phone writes
    the name itself where `entry.isFounder` is true: a message whose English is exactly "The Founder", so
    nothing on the English screen changes. `onBlocked`'s subject keeps `entry.displayName` (the Founder has
    no "..." anyway: `singerOfEntry` gives none). Pin the row before the move; `LegendRoom.test.tsx:249`
    ("1The Founder88%") and `LegendDoor.singers.test.tsx` already read it and stay as they are.
  - "the Founder" under the founder's score (`LegendDoor.tsx`, about 406; `legend.css`, about 443, notes how
    wide that tile is: give it a budget from there).
  - "You beat the Founder: your best is {best}%" (`legend-lines.ts`, about 101), "The Founder's mark is
    yours now." (about 163) and "You beat the Founder" (`challenge-result-copy.ts`, about 18).
  Never build one of these from another: each is a sentence or a label of its own.
- A local build has no server: the door with a Legend open, the board, the podium and the take's result are
  shown by component tests (`LegendRoom.test.tsx`, `LeaguesScreen.test.tsx`), the loading and failed states
  by screenshot.

---

## Left out of every part

- **Drawn on the web alone**, though the phone's bundle carries them:
  - `src/features/challenges/ChallengeStage.tsx` (53) and `ChallengeResultCard.tsx` (35): App mounts them,
    but only the web's challenge cards open the stage, and the native room keeps its result apart from the
    app's card (`presenter: 'native-room'`).
  - `src/features/voice-constellation/VoiceConstellationSurface.tsx` (6): the phone pushes
    `ConstellationScreen.tsx` instead.
  - `src/features/mirror/card-renderer.ts` (10) and `src/lib/mirror/shared-voiceprint.ts` (4): Voice Mirror's
    own cards.
  - `src/features/challenges/challenge-attempt.ts` (3), and the toasts in `weekly-attempt.ts` (4), which an
    attempt armed by the native room returns before.
  - `src/features/challenges/challenge-stage-model.ts` (3): the text of an exercise the phone's lane does
    not draw.
- **Admin and errors**: `src/features/challenges/weekly-service.ts` (4), three of them the admin page's.
- **Data**: `src/lib/mirror/legend-catalog.ts` (76): names, ids, paths, note names.
- **Community** (`apps/mercurypitch/src/shell/community/`, about 40 strings, most in `community-lines.ts`):
  the store build has `NATIVE_COMMUNITY` off, and phase 3's singer sheet still exports its English for it.
  It needs a part of its own when Community ships.

## For the lead

1. **Badge and achievement names** ("First Note", their descriptions, how to earn them) come from the
   server's tables, in English, and fill the cabinet, the moments and the share card. I recommend they stay
   data in this move, and that phase 6 adds a client table of messages by badge id with the server's English
   as the fallback. No part waits on this.
2. **"Voice Mirror"** is named eight times on the phone's constellation ("a saved Voice Mirror match"), and
   it is not on the list of kept names. The phone has no such page. I recommend it be treated as a kept name
   for now, one note in the constellation's module, and the owner asked with the other glossary questions.
3. **Epithets**: messages with a note that a language uses its own nickname where one exists
   (recommended), or names kept in English.
4. **The 24 coverage strings no page draws** (part 3): left in place and listed (recommended), or deleted
   in a clean-up of their own.

## The lead's answers (21 Dec)

1. Badge and achievement names stay data in this move; phase 6 adds a client table by badge id.
2. "Voice Mirror" is a kept name, in English in every language. The glossary has its row.
3. Epithets are messages, with the note above.
4. The 24 coverage strings stay in place; part 3 lists them in its hand-back.

The shared rules are in `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-4cde.md`.
