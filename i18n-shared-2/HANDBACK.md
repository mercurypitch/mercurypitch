# Phase 6, shared part 2: two linked devices and the TV's stage: hand-back

Branch `feat/native-v1-i18n-shared-2`, worktree `/home/user/wt/i18n-shared-2`, on origin/main 36097fc7c (#1616).
Head **@@HEAD@@**, 9 commits, aetheris007 author and committer of each, no trailers, nothing pushed.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-shared-2/`.

**Five things to know first**

1. **The English diff exits 1**, for words the old code built when it ran, and for four lines that are new on
   purpose (an iPad's and a tablet's). See "The English diff".
2. **One line of the TV's stage changes in English on purpose**, on an iPad and a tablet only: "Press play on your
   iPad to start". Your notes asked for it. It is commit @@C6@@ alone, so you can drop it.
3. **Commit @@C9@@ is mine and was not asked for**: the native app tells a TV its language before a Karaoke room is
   open. Without it a Spanish phone's TV shows "Choose a song on your phone" until the first room opens. It is the
   last commit, so you can drop it.
4. **No message of a module that was on main is added, changed or removed.** Two notes to translators changed.
5. **No file of the TV's or the Cast's page loads the language layer**, and neither protocol's number changed.

## Commits, oldest first

@@COMMITS@@

## What moved, file by file

Five new modules, 75 keys and 93 English strings (each case of a select counted, `tools/count-keys.mjs`):

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/lib/sync/sync-reason.messages.ts` (`SYNC_REASON`, `i18n:sync-reason`) | 55 | 61 |
| `src/lib/sync/sync-session.messages.ts` (`SYNC_SESSION`, `i18n:sync-session`) | 7 | 7 |
| `src/lib/sync/device-label.messages.ts` (`SYNC_DEVICE`, `i18n:sync-device`) | 1 | 7 |
| `src/stores/sync-summary.messages.ts` (`SYNC_SUMMARY`, `i18n:sync-summary`) | 6 | 8 |
| `src/lib/tv-stage/tv-stage.messages.ts` (`TV_STAGE`, `i18n:tv-stage`) | 6 | 10 |

### The sync session

- **`src/lib/sync/sync-words.ts`** (new, 273 lines) is the heart: `SyncFailure` is the English sentence (`message`)
  with what any language is written from (`why`: a code and its values). `syncFailure` makes one, `failureFrom` reads
  one from a frame or an error, `failureOnWire` sends one, `syncFailureLine` draws one, `SyncReasonError` throws one,
  `syncTitle` reads "Untitled song" back into the reader's words.
- **`sync-protocol.ts`**: `sync-cancelled`, `sync-declined`, `sync-failed` and `sync-abort` carry `why?` beside
  `message`, and `sync-hello` carries `kind?` beside `label`. Same types, no number changed. Each sentence is a code now.
- **`sync-peer.ts`**: the lost pair hands its code up with its sentence. A device with no name is
  `SYNC_DEVICE_ENGLISH.device.cases.unknown`.
- **`device-label.ts`**: `syncDevice()` gives label and kind, `syncDeviceName()` writes the far device's name in the
  reader's language: by its kind, or by the label read back into its kind when an older app sends the label alone.
- **`portable-audio.ts`, `portable-bundle.ts`, `portable-bundle-service.ts`**: each error a singer can read carries its
  `why`. The three of `portable-audio.ts` keep their English beside the code, because the jam room throws them too and
  its chunk should load nothing of the sync's. A test holds the two copies equal.
- **`sync-store.ts`** (1,383 lines, main has 1,385): keeps the failure and not the line (`syncError()`, a transfer's
  `why`, the far device as label and kind), and writes the line where it is drawn. Notices are written once, in the
  language of the moment. The console's lines are as they were, in English.
- **`sync-ui-store.ts`**: `syncSummaryLabel` reads whole sentences; `ACTIVITY_VERB` is gone.
- **`SyncDevicesModal.tsx`** (899 lines, one fewer): a row draws `syncTitle(t)` and `syncFailureLine(t)`.

### The TV's stage

- **`protocol.ts`**: `words?` on `song` and `idle`, the six lines. The version stays 1.
- **`stage-words.ts`** (new): the page's own English and `stageLine(words, line)`, which takes each line or its English.
- **`phone-words.ts`** (new): what the phone sends, or nothing where the page's English will do.
- **`pause-paint.ts`, `renderer.ts`, `model.ts`**: the six lines are read through `stageLine`; a frame keeps the words,
  a song or idle brings its own.
- **`receiver.ts`** (Cast): its own idle screen, after the phone has gone, stays in that phone's language.
- **`useKaraokeTvStage.ts`**: words with a song and with idle, and again when the language turns.
- **`native-tv-stage.ts`** (last commit): idle with words while no room is open, as the app starts and as the language
  turns. The plugin keeps the newest message for a TV that comes up later, so no Swift changes. A phone in English has
  nothing to say and sends nothing.

### Modules that were on main

No key added, changed or removed. Notes changed in `src/components/sync/sync-chip.messages.ts` (where the chip's text
is) and `sync-devices.messages.ts` (what `{device}` can be).

## The four pairings

With the real frames, as text, both ways round. Each device is a copy of the app of its own.

| From, to | What the reader sees | Held by |
| --- | --- | --- |
| new to new, two languages | each writes the same reason in its own language, sizes and device included | `sync-two-devices.test.ts` |
| new to old | the older app draws the English sentence as today | the same, and `work/pairings` against main's own older code |
| old to new | in English the sentence as it came; in another language a general sentence | the same |
| old to old | as today: the pins of the English frames | `sync-protocol-english.test.ts`, `sync-store-english.test.ts` |

- **`src/stores/sync-two-devices.test.ts`** (41 tests, in the repository): two real sessions, a language each, over a
  wire of text, 14 ways to fail among them, and again with the new fields taken off, as an older app does.
- **`work/pairings`** (79 tests, not in the repository): the branch's code against main's real older code
  (`work/base/src`), sync and stage, all pairings. Exit 0 on the head (`logs/pairings-730bd9a4b.log`). Main has not
  changed these files since that copy was taken.
- **Two real browsers** (`tools/two-devices.mjs`): the built apps, linked over a real `RTCPeerConnection`, a song sent,
  a song too big, a device gone. See "Screenshots".

What a code cannot reach: an error of the browser's own ("Disk error") goes over as it is, with no code, and reads as
the general sentence in another language. So do signaling's own errors (`src/lib/jam/signaling-errors.ts`).

## Pin tests

Seven new files, 108 tests. They pass on the code before any English moved (commit @@C1@@'s own tree, on main's code) and
on the head, on an American and on a German machine (`tools/pins-before.sh`, `logs/pins-730bd9a4b/`): exit 0, four times.
Nothing in them changed after commit @@C1@@.

| File | Tests |
| --- | ---: |
| `src/stores/sync-store-english.test.ts` | 47 |
| `src/lib/sync/sync-protocol-english.test.ts` | 19 |
| `src/db/services/portable-bundle-english.test.ts` | 18 |
| `src/lib/sync/device-label-english.test.ts` | 8 |
| `src/stores/sync-summary-english.test.ts` | 8 |
| `src/lib/sync/sync-peer-english.test.ts` | 4 |
| `src/lib/tv-stage/tv-stage-english.test.ts` | 4 |

They hold the frames too: `message` in each frame is the English of today, and the console's own lines are the same.

@@LETTERS@@

**Existing tests edited**, three files, and why:

- `src/lib/tv-stage/pause-screen.test.ts`: reads the English from `STAGE_ENGLISH`, since `PAUSE_WORDS` is gone.
- `src/components/__tests__/sync-devices-pseudo.test.tsx`: the session's words are off its list, as you asked. The far
  device's own name and the room code stay.
- `src/lib/cast-receiver/receiver.test.ts`: one test added, for the idle screen in the last phone's language.

## Walks

- `src/lib/sync/sync-words.test.ts` (93): every code across the wire in the pseudo-language, with and without its values,
  and what is not taken on trust. `sync-reasons.fixture.ts` spells the codes out, so a renamed key fails.
- `src/stores/sync-two-devices.test.ts` (41): above.
- `src/components/__tests__/sync-session-pseudo.test.tsx` (6): the dialog and the chip over the real session, turned to
  the pseudo-language as they stand.
- `src/lib/sync/device-label.test.ts` (7), `src/features/karaoke-room/tv-stage-words.test.ts` (7),
  `src/lib/tv-stage/stage-words.test.ts` (13),
  `apps/mercurypitch/src/infrastructure/native-tv-stage.test.ts` (5).

**They can fail.** `tools/mutants.py` made 59 mistakes a move like this can make, one at a time (a line kept instead of
its reason, a code left off or left unread, a value taken on trust, words not sent again, the page's English in one
place): 59 of 59 caught. The first runs found two real gaps in the walks and one TV test that could not fail; all three
were mended.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` exits **1** (`logs/gates-730bd9a4b/english-diff.log`):
"the static English changed (1 string only at the fork, 4 only at the head)".

**Static, only at the fork**

| String | At the fork | Pin |
| --- | --- | --- |
| "Preparing" | `src/stores/sync-ui-store.ts:60`, the table `ACTIVITY_VERB`, read inside a template | `sync-summary-english.test.ts` |

**Static, only at the head**: the iPad's and the tablet's lines, new on purpose (`tv-stage.messages.ts:29, 30, 35, 36`),
held by `tv-stage-words.test.ts`: "Press play on your iPad to start", "Press play on your tablet to start", "Choose a song
on your iPad", "Choose a song on your tablet".

**Built with values, and different**

| Only at the fork | Only at the head | Pin |
| --- | --- | --- |
| `portable-bundle-service.ts:216`, `:218`, `:227` | `sync-reason.messages.ts:130`, `:132`, `:143`, `:145` | `portable-bundle-english.test.ts` |
| the name in `sync-store.ts:786` and its twin (`syncPeerLabel() ?? 'That device'`) | `sync-reason.messages.ts:90`, `:93` | `sync-store-english.test.ts` |
| `sync-ui-store.ts:97`, `:104`, `:106` | `sync-summary.messages.ts:21`, `:22`, `:23`, `:27`, `:29`, `:35` | `sync-summary-english.test.ts` |

**Static on one side, built on the other** (what the script passes by its rule for a word or two)

| String | Where | Pin |
| --- | --- | --- |
| "That device" | fork, `sync-store.ts:786` | `sync-store-english.test.ts` ("That device has about 700 KB free ...") |
| "Packing" | fork, `sync-ui-store.ts:59` | `sync-summary-english.test.ts` |
| "The stem:vocal / stem:instrumental / prep part did not arrive intact." | head, `sync-reason.messages.ts:63, 64, 65` | `portable-bundle-english.test.ts` (all three), `sync-protocol-english.test.ts` |
| "There is no room on this device for the vocal / instrumental part. Free some space, ..." | head, `:136, :138` | `portable-bundle-english.test.ts` |
| "The vocal / instrumental part could not be saved on this device." | head, `:148, :150` | `portable-bundle-english.test.ts` |
| "Sync ready: another device" | head, `sync-summary.messages.ts:31` | `sync-summary-english.test.ts` |

The counts that changed are one sentence that stood in two places and is one message now ("another device", "Sending",
"Receiving", "Another device", "The sync session ended."), and the reverse: the three errors of `portable-audio.ts` and
the stage's six lines, whose English stands in two places on purpose, each pair held equal by a test.

## Budgets, and how each was measured

| Module | Budget | How |
| --- | --- | --- |
| `sync-summary` | `moving` 35, `preparing` 33, `ready` 32, `readyUnnamed` 40, `waiting` 40 | `tools/measure-chip.mjs`: the chip drawn from its own classes in a store build at 390 px. Its line has 270 px beside the icon, in Inter 400 at 12.5 px, never wraps and ends in "...". A thousand runs of words of 40 characters, English and Spanish, all stood whole |
| `sync-device` | `device` 16 | from the same line, after "Sync ready: " |
| `tv-stage` | `paused`, `ready`, `press` 89, `choose` 81, `next` 34, `sing` 37 | `tools/measure-stage.mjs`: the page's own renderer at 1,920 by 1,080, a thousand runs of words of each length; 1,728 px inside the margin of `layout.ts`. `next` leaves the longest lyric its room, `sing` has 659 px beside a title of 60 % |

- The TV's own font is not in this container: the stage was measured in Inter, in its place. A 4:3 projector has three
  quarters of each limit. Both stand in the module's comment.
- Words of exactly those lengths, drawn by the built page, stand whole in `shots/stage-head/long-*.png`.
- `sync-reason` and `sync-session` have none: their lines wrap wherever they are drawn (a row's note, over the buttons, a
  notice).

## Gates, on @@HEAD@@

@@GATES@@

## Builds, chunk lists, sizes

@@BUILDS@@

## Screenshots

@@SHOTS@@

## Decisions where the brief left a choice

- **A code is the message's key.** So a key of `sync-reason.messages.ts` keeps its name for good, and the module says so.
  Keys that end in `Unnamed`, `Unsized` or `Unsaid` stand in for a line without its value and are never sent.
- **`why` goes only where its English is the `message`.** A browser's own error has none, so a far side never reads a
  general code beside a particular sentence.
- **English draws what came** when there is no code it knows, and its own sentence when there is. The two are the same
  words today.
- **A label alone is read back into its kind**, because an older app and signaling send nothing else.
- **The page keeps its own English**, so the TV and the Cast page load nothing of the language layer (the Cast page is
  held to 50 KB). A phone in English sends no words, so its messages are byte for byte what they were.
- **The words are compared by what they say** before they go again. A language arrives in many parts, each has every
  message read again, and a whole song would go to the TV for each.
- **`sync-summary` is in `src/stores/`**, apart from the reasons: the website's Karaoke page loads it on first paint.
- **Small differences in order or detail**, none in words: a song too big once packed raises its notice just before the
  `sync-cancelled` frame and not just after.

## What it costs a later change

- A new reason: a key in `sync-reason.messages.ts`, its place in `sync-reasons.fixture.ts`, and for one with values an
  entry in `SyncReason` and `BRINGS`. An app that is out says its general sentence for it.
- Notes for the next move are in `docs/agent/CONVENTIONS.md`, section 9: a sentence one device tells another, words a page
  on another screen paints, and a limit of `messages-asked.ts` (it says a message was asked for once, not everywhere).
- Specs: `REQ-SYNC-037` in `docs/specs/device-sync-transfers.ears.md`, `REQ-TV-029` in `docs/specs/tv-karaoke.ears.md`.

## What is left for the next part

- **Drive's backup and the jam room** still draw these errors in English (`drive-sync-store.ts`, `jam-song-share.ts`,
  `jam-store.ts`). They carry their `why` now: `syncFailureLine(failureFrom(err, 'notPacked'))` writes the line.
- **Signaling's errors** (`src/lib/jam/signaling-errors.ts`) and the jam transfer's own (`jam-song-transfer.ts:240, 243,
  289`) have no code.
- **Numbers**, for the part that does them: `formatBytes` in `sync-words.ts:126 to 145`; `{pct}` and `{n}` in
  `sync-ui-store.ts:96, 108`; the stage's times and score (`pause-screen.ts:115, 139`, `renderer.ts:158`).
- **The website's card** in `KaraokeRailPanels.tsx:708 to 747` reads `syncSummaryLabel`, so its status line is a message
  already. Its own words wait for the website's phase.
- **The Spanish** of the five modules.
- **On a device, before a release**: an iPhone in another language with a TV on the stage, before and after a Karaoke room
  opens; and an iPad in English ("on your iPad"). REQ-TV-029 says "device check pending". The bridge needs a real iPhone
  and a TV, which no test here has.

## For the Spanish glossary

- **`device`, 16**: "Teléfono Android" and "Otro dispositivo" are 16 each, exactly the limit. "Tableta Android" is 15.
- **`waiting`, 40**: a full "Sincronización abierta, esperando al otro dispositivo" is 53. "Esperando al otro
  dispositivo" is 29.
- `ready` 32 with `{device}` counted as written: "Sincronización lista: {device}" is 30.
- No row for: computer, relay, bundle, part (of a packed song), content hash, paused, next line, ready to sing. The sync
  dialog's Spanish has already settled "Empaquetando", "Canción sin título", "código" and "otro dispositivo", also without
  rows.
- In English a part is named by its id ("The stem:vocal part ..."). The note asks for words.

## Noticed, and left alone

- **"This device" on the wrong device.** The receiving device's reasons that say "this device" are read on the sending one
  too ("This device has about 50 B free", "This device could not read the song", "There is no room on this device for the
  vocal part", "... could not be saved on this device", "... read back on this device"), as on main. "{device} has about
  ..." is read on that very device in one case. The code tells the two readers apart now, so a fix is small.
- **`startSyncSend` does not look at `generation` after it has waited** (main too): give up a join while it is still
  starting, begin another, and the first one later says "No answer for that code..." and sets the newer session to idle.
- **On the phone `#/sync:CODE` leads nowhere one can see**: it opens the Karaoke room, the code waits for the songs panel
  that only the studio has, and the dialog then opens under the shell's layers. V1 offers no song sync there, so nobody
  meets it; a later version has to.
- After a manifest the receiving device cannot read, its row "preparing" stays.
- Closing the session yourself while a song is received or packed still draws a notice that it failed.
- `src/lib/portable`'s fallback title 'Unknown' is data in a manifest and stays.
- `docs/plans/tv-device-tests.md:444` and `docs/plans/tv-cast-and-google-tv.md:924` quote the page's own words, which stay.
- `shared-parts.md` names the sync dialog's folder `i18n-settings-3`; it is `i18n-sync`.
