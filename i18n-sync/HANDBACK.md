# Hand-back: Part C, devices, sync and moderation (the English move, phase 3)

Branch `feat/native-v1-i18n-sync` in `/home/user/wt/i18n-sync`, rebased
onto origin/main 4ce0edd6d (#1548, Part B, which merged while this part
was in its proof). Not pushed. Everything named below as `logs/`,
`tools/`, `bundles/`, `shots/` or `measure/` is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-sync/`.

## Commits, oldest first

Author and committer aetheris007 on every one, no trailer.

| # | Commit | Subject |
| --- | --- | --- |
| 1 | 6b4a0a228 | test(i18n): Pin the English the sync dialog and the device link dialog build, before it moves |
| 2 | e8370735f | test(i18n): Pin the English the singer sheet and the Blocked singers list build, before it moves |
| 3 | 47fb35c18 | test(i18n): Pin the English the Devices screen builds, before it moves |
| 4 | 6f21029c4 | feat(i18n): Move the sync dialog's and the sync chip's English into messages |
| 5 | 0050191fa | feat(i18n): Move the device link dialog's English into messages |
| 6 | 5413392e5 | feat(i18n): Move the Devices screen's English into messages |
| 7 | 11543408a | feat(i18n): Move the singer sheet's and the Blocked singers list's English into messages |
| 8 | 88fd88f71 | test(i18n): Walk the sync, device link, Devices, Blocked singers and singer sheet surfaces in the pseudo-language |
| 9 | b853a8747 | feat(i18n): Give the sync, device link, Devices, Blocked singers and singer sheet slots their budgets |
| 10 | 065660cf5 | docs(i18n): Note English kept for another part's screen, a lazy component's words and slots no local build opens |

### The rebase onto Part B

The branch started on 64297b74b (Part A) and was built, measured and
screenshot there first. Part B merged as 4ce0edd6d while the gates ran;
the gates were stopped, and the branch rebased with
`git -c user.name=aetheris007 -c user.email=... rebase origin/main`:

- One conflict, `docs/agent/CONVENTIONS.md`, where both parts added notes
  at the end of section 9. Both kept, Part B's first; my first bullet now
  reads against Part B's getters bullet just above it.
- The device link request switched from a local helper to Part B's
  `withSlots`, and its walk from a local paragraph sweep to Part B's
  `plainEnglishAcross(root, 'p')`. Each change was committed as a
  `fixup!` and folded into commits 5 and 8 by `git rebase --autosquash`
  with a no-op sequence editor (`GIT_SEQUENCE_EDITOR=true`, nothing asked).
  The tree after folding equals the tree before it (`git diff` empty).
- Every commit kept the repository identity as author and committer.
- Everything below (diff, builds, chunk lists, screenshots, gates) was
  run again on the rebased branch against 4ce0edd6d. The first run, on
  64297b74b, is kept in `logs/base`, `logs/final` and `shots/after-1`, and
  says the same.

## What moved, file by file

Six messages modules, 165 keys and 177 English strings (a plural's forms
and a select's cases counted one by one; `tools/count-keys.mjs`). None has
a catalog yet, so no build carries a language more than before.

### The sync dialog and its chip (`src/components/sync/`)

- **`SyncDevicesModal.tsx`** reads `SYNC_DEVICES`
  (`sync-devices.messages.ts`, `i18n:sync-devices`, 56 keys, 57 strings):
  the title, Disconnect and the close button's name, the preview build's
  note, the chooser's two choices with their lines, the receiving side
  (the code, the scan hint, its room on this device in one sentence with
  or without the browser's quota and the low-room warning), the sending
  side (the code field and its button, connecting, connected with or
  without the other device's free room), the song list (All songs, the
  group's select button's name, each row's Send and its name, too big and
  already there, the count button, too much for that device), the queue
  (`{n} more waiting to be sent`, Stop after this one, Clear finished),
  each transfer's state and numbers, and the closing note.
  - The room line was built from three fragments; it is one string now,
    from two whole sentences (`ownRoomLine`), so a translation can order
    it.
  - The count button is `plural({ one: 'Send {n} song ({size})', other:
    'Send {n} songs ({size})' })`, drawn after its icon in one run of text.
  - A transfer's state is `'{state} {pct}%'` filled with Sending or
    Receiving, and its numbers `'{size} in {time}, {speed}'`; sizes, times
    and speeds keep the code's formatting (`formatBytes`, `4.8 s`,
    `2.3 MB/s`).
- **`SyncTransferChip.tsx`** reads `SYNC_CHIP` (`sync-chip.messages.ts`,
  `i18n:sync-chip`): its tooltip, Open the sync dialog. The chip's own
  label (`syncSummaryLabel`, the sync session's words) is phase 6's.

### The device link dialog (`src/components/account/`)

- **`DeviceLinkModal.tsx`** reads `DEVICE_LINK`
  (`device-link.messages.ts`, `i18n:device-link`, 17 keys): the close
  button's name, checking, the request, the warning, Cancel, Approve,
  Approving…, approved and Done, signed out with Sign in, a code used or
  expired, no answer, and Close. The title moved in phase 2.
  - The request is one message, `'{device} is asking to sign in to your
    account. ...'`, with the device's name in bold where the sentence puts
    it. It is drawn with Part B's `withSlots` (`src/lib/i18n/rich-text.ts`):
    `withSlots(DEVICE_LINK.asking(slots('device')), { device: () => <strong>{deviceName()}</strong> })`,
    and its walk reads the paragraph whole
    with `plainEnglishAcross(root, 'p')`. Before #1548 merged the branch
    drew it with a local helper of the same shape; the rebase folded the
    switch into the move's and the walk's own commits.
  - A device that gave no name is `aDevice`, A device, in the same slot.

### The Devices screen (`apps/mercurypitch/src/shell/settings/`)

- **`DevicesScreen.tsx`** reads `DEVICES` (`devices.messages.ts`,
  `i18n:devices`, 16 keys, 18 strings): the group's title, the device in
  hand as a `select` by phone, iPad and tablet (`deviceNoun()`, as phase
  2's titles), in use now, when each other device was last used, Sign
  out, Signing out…, Signed out, and the note over a list that could not
  be read with its Try again.
  - `Last used {when}` keeps its slot, filled with a message of its own
    (today, yesterday, `{n} days ago`, a month ago, `{n} months ago`,
    recently), as MISTAKES.md says for a fixed phrase in a slot. The
    exported `lastUsed()` still returns the phrase.
  - The failed note is its bold lead and the rest in one run of text.

### The singer sheet and the Blocked singers list (`src/components/moderation/`, and the native screen)

- **`SingerSheet.tsx`** and **`singer-sheet-copy.ts`** read `SINGER_SHEET`
  (`singer-sheet.messages.ts`, `i18n:singer-sheet`, 44 keys, 53 strings):
  the sheet's name, Back, Close, the two choices with their lines, the
  report with its reasons (a `select` by reason) and its count, sending,
  sent and already sent, the block with what it does, blocking and
  blocked, the sign-in a guest is asked for, and every problem a report or
  a block can meet. Where a report and a block need different words (the
  failed title, something no longer there, oneself, too many in an hour),
  the message is a `select` by action.
  - `REASON_WORDS` keeps its name and shape, as getters.
  - `noteCount`, `problemWords` and `paneTitle` read the messages.
  - Five exports with no reader left went: `SENT_WORDS`,
    `ALREADY_OPEN_TITLE`, `ALREADY_OPEN_WORDS`, `SERVER_WORDS`,
    `SUSPENDED_TITLE` (only the sheet and the list's copy read them;
    neither main nor Part B's branch has another reader).
- **`BlockedSingersScreen.tsx`** (the native screen) and
  **`blocked-list-copy.ts`** read `BLOCKED_LIST`
  (`blocked-list.messages.ts`, `i18n:blocked-list`, 31 keys): what a block
  does, loading, the empty list, the group's title, when each singer was
  blocked, Unblock and its name, Unblocking…, every unblock that failed as
  one whole line, and every note that takes the list's place with its one
  button.
  - `blockedWhen`, `listFailedWords` and `unblockFailedWords` read the
    messages, for the phone's screen and the web's list alike.

### Left in English, on purpose

- Names: the songs', the groups' and the singers', each device's (as the
  server or the other device gives it), and room codes.
- `BLOCK_WORDS` (`singer-sheet-copy.ts`), which the Community result
  screen draws, and `BLOCKED_ABOUT`, `BLOCKED_EMPTY` and `BLOCKED_LOADING`
  (`blocked-list-copy.ts`), which the web's `BlockedSingersList.tsx`
  (phase 8) draws: plain strings another part reads cannot become getters,
  so they are the English object's (`SINGER_SHEET_ENGLISH`,
  `BLOCKED_LIST_ENGLISH`) until those screens move. Neither reader was
  edited.
- What goes to the contact form (`reportContactUrl`,
  `suspendedContactUrl`): a message to support.
- Why a transfer did not finish, and the chip's label: the sync session's
  words (phase 6). Errors the auth services throw: phase 6.
- Units and number formats, as the code writes them.

### Shared files

- `docs/agent/CONVENTIONS.md`, the end of section 9 (Notes, below).
- No change to `assert-bundle.mjs`, `bundle-languages.test.mjs`,
  `cloud-words.mjs`, a vite side-effect list or `pseudo-sweep.ts`: no
  surface of this part is Cloud's, and no catalog is added.
  `node scripts/gen-agent-index.mjs --check` says INDEX.md is up to date.

## Pin tests (commits 6b4a0a228, e8370735f, 47fb35c18)

Seven files, 38 tests, committed before any move and passing there, on
the first base (`logs/base/pins-*-run1.log`) and again on the new one at
47fb35c18 (`logs/base2/pins-*-on-base2.log`); no later commit touches
them. Each renders or calls a piece with sample values and
asserts its whole English, a count's one and other included.

| File | Tests | What it pins |
| --- | --- | --- |
| `src/components/__tests__/sync-devices-english.test.tsx` | 13 | The room line with and without the browser's quota, and low; each device named or "another device"; each song's row with too big and already there; Select all or missing in a group or not; one song and two with their size; too much for that device, named or not; the queue's count; every transfer state with its numbers |
| `src/components/__tests__/device-link-english.test.tsx` | 2 | The request with the device's name in bold, and "A device" |
| `src/components/moderation/blocked-list-english.test.ts` | 3 | Blocked today, yesterday, days, a month, months, or only Blocked; each unblock failure naming the singer; each stop's title, words and button |
| `src/components/moderation/singer-sheet-english.test.ts` | 5 | Every problem's title, words and next step; the panes' titles with the name; the note's count; each reason |
| `src/components/moderation/SingerSheet.english.test.tsx` | 3 | The sheet's name for a screen reader; the report's title and count; the block's question and its button with the name |
| `apps/mercurypitch/src/shell/settings/blocked-singers-english.test.tsx` | 5 | When each was blocked and each Unblock's name; the unblock failures with the name; the failed notes in one line after the bold title |
| `apps/mercurypitch/src/shell/settings/devices-english.test.tsx` | 5 | Last used today, yesterday, days, a month, months, recently; the same words alone; the device in hand by its label; the failed note in one line |

## Existing tests edited

None. The branch changes no test file that is on main
(`git diff --name-only --diff-filter=M origin/main HEAD` lists only the
eight moved files and CONVENTIONS.md).

## English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` on the rebased
branch, exit 0 (`logs/move/english-diff-2.txt`; the gate ran it again):

```
i18n-english-diff: origin/main (forked at 4ce0edd6d) to HEAD (065660cf5)
Read 8 changed files at the fork and 14 at the head, and the English of 43 messages modules besides at the head.

Static English: the same on both sides (119 strings), but for the strings one side builds with values, listed below.

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: "{} Check the connection and try again."  apps/mercurypitch/src/shell/settings/DevicesScreen.tsx:118
  only at the fork: "Could not unblock {}. {}"  src/components/moderation/blocked-list-copy.ts:91
  only at the fork: "{} in {} s, {} MB/s"  src/components/sync/SyncDevicesModal.tsx:87
  only at the fork: "This device has {} free for songs{}.{}"  src/components/sync/SyncDevicesModal.tsx:511
  only at the fork: "{}(of {} the browser allows)"  src/components/sync/SyncDevicesModal.tsx:514
  only at the fork: "{}That is not much: most songs need 5-15 MB, and a long one more."  src/components/sync/SyncDevicesModal.tsx:519
  only at the fork: ", about{}{}, too big for that device"  src/components/sync/SyncDevicesModal.tsx:680
  only at the fork: "{} Send {} song{} ({})"  src/components/sync/SyncDevicesModal.tsx:717
  only at the head: "Could not unblock {}. Mercury Pitch could not answer just now. Try again in a moment."  src/components/moderation/blocked-list.messages.ts:51
  only at the head: "This device has {} free for songs."  src/components/sync/sync-devices.messages.ts:54
  only at the head: "This device has {} free for songs (of {} the browser allows)."  src/components/sync/sync-devices.messages.ts:56
  only at the head: "Connected: {}, {} free"  src/components/sync/sync-devices.messages.ts:72
  only at the head: "{} in this group"  src/components/sync/sync-devices.messages.ts:86
  only at the head: ", about {}, too big for that device"  src/components/sync/sync-devices.messages.ts:96
  only at the head: "Send {} song ({})"  src/components/sync/sync-devices.messages.ts:104
  only at the head: "Send {} songs ({})"  src/components/sync/sync-devices.messages.ts:105
  only at the head: "{} in {}, {}"  src/components/sync/sync-devices.messages.ts:133

Static strings the other side builds with values. Name the pin test that covers each one in the pull request:
  only at the fork: "in this group"  src/components/sync/SyncDevicesModal.tsx:648  (the head builds it: "{} in this group")

Strings written a different number of times (one message read in several places is one string):
  "Close": 6 at the fork, 4 at the head
  "Cancel": 3 at the fork, 2 at the head
  "Done": 3 at the fork, 2 at the head
  "Check the connection and try again.": 1 at the fork, 2 at the head
  "Mercury Pitch could not answer just now. Try again in a moment.": 1 at the fork, 2 at the head
  "This account is suspended": 1 at the fork, 2 at the head
  "another device": 2 at the fork, 1 at the head
  "Sync with another device": 2 at the fork, 1 at the head

i18n-english-diff: the static English held.
```

The pin behind each string it lists:

| Listed | Side | Pin |
| --- | --- | --- |
| "{} Check the connection and try again." | fork | `devices-english.test.tsx`, the failed note in one line after its bold lead |
| "Could not unblock {}. {}" | fork | `blocked-list-english.test.ts` (each unblock failure, the singer named) and `blocked-singers-english.test.tsx` (server failed, no connection) |
| "Could not unblock {}. Mercury Pitch could not answer just now. Try again in a moment." | head | the same two |
| "{} in {} s, {} MB/s" and "{} in {}, {}" | fork, head | `sync-devices-english.test.tsx`, "says where each one is, in both directions" ("11 MB in 4.8 s, 2.3 MB/s") |
| "This device has {} free for songs{}.{}", "{}(of {} the browser allows)", "{}That is not much: ..." and "This device has {} free for songs." / "... (of {} the browser allows)." | fork, head | `sync-devices-english.test.tsx`, the four room-line tests (with and without the quota, and low) |
| "Connected: {}, {} free" | head | `sync-devices-english.test.tsx`, "names the receiving device on the sending one, with its room when known" |
| ", about{}{}, too big for that device" and ", about {}, too big for that device" | fork, head | `sync-devices-english.test.tsx`, "names each song, and says why one cannot go or need not" |
| "{} Send {} song{} ({})", "Send {} song ({})" and "Send {} songs ({})" | fork, head | `sync-devices-english.test.tsx`, "counts one song and two, with their size" (" Send 1 song (5.0 MB)", " Send 2 songs (10.0 MB)") |
| "{} in this group" (head), and the static "in this group" at the fork | fork, head | `sync-devices-english.test.tsx`, "says all when nothing is over there yet, in the group or not" and "says missing when some are over there already, in the group or not" |

The counts that differ, as the diff says, are messages read in several
places: Close, Cancel and Done were written in several places in each
surface and are one message per module now; "Sync with another device"
and "another device" were written twice in the dialog and are one message
each. The connection line, the server's line and "This account is
suspended" were the singer sheet's constants, which the Blocked singers
list imported; each module now holds its own, so each surface's words are
translated in their own context.

## Pseudo-language walks (commit 88fd88f71)

Five files, 57 tests. Each draws every state its surface has, in
`en-XA`, and sweeps it with `plainEnglish`, or the device link dialog's
with `plainEnglishAcross(root, 'p')`, naming what stays English.

| File | Tests | Named as left in English |
| --- | --- | --- |
| `src/components/__tests__/sync-devices-pseudo.test.tsx` | 8 | The songs' and groups' names, the other device's own name, the room code, why a transfer did not finish (the sync session's words) |
| `src/components/__tests__/device-link-pseudo.test.tsx` | 8 | The name the asking device gave itself |
| `src/components/moderation/SingerSheet.pseudo.test.tsx` | 22 | The singer's own name |
| `apps/mercurypitch/src/shell/settings/devices-pseudo.test.tsx` | 5 | Each device's name, as the server gives it |
| `apps/mercurypitch/src/shell/settings/blocked-singers-pseudo.test.tsx` | 14 | The singers' own names |

Each walk was also run in English through `tools/negative-walk.mjs`,
which turns every sweep into a list of what it found: 66 sweeps listing
every word each walk claims to reach (`logs/move/*-negative-sweeps.txt`),
so no walk passes by drawing nothing. The device link walk ran so again
after the switch to `plainEnglishAcross`, with the same nine sweeps
(`logs/move/device-link-negative-sweeps-2.txt`).

## Budgets, and how they were measured (commit b853a8747)

**Method.** A budget is the most characters a slot holds: its width at
390 by 844 in a store-contents build, over the wider of two average
character advances in the slot's own computed font, English ("The quick
brown fox jumps over the lazy dog") and Spanish ("El veloz murciélago
hindú comía feliz cardillo y kiwi"), floored, as Part A measured. `{n}`,
`{size}`, `{name}` and `{pct}` count as written. Measured by
`tools/measure.mjs` in the base store-contents build served on
127.0.0.1:5450, every other host refused (`measure/base.json`,
`logs/move/measure-1.log`). The move changes no CSS, so the base's boxes
are the moved build's.

How each surface was drawn, as a local build opens only one of them:

- The device link dialog is reachable (`#/link:CODE`, signed out) and
  was measured as drawn.
- The Devices and Blocked singers screens wait on an account's answer:
  their group, row and buttons were drawn from their own global classes
  (`mp-set-*`) inside a real Settings screen.
- The singer sheet and the sync dialog are lazy chunks nothing in a
  store-contents build opens: each chunk's stylesheet was added to the
  page, and the slots drawn from the class names the chunk's script
  carries (`_name_hash_line`), in a box as wide as the kit Sheet's panel
  or the dialog at 390 px.

Each module's comment over `BUDGETS` gives the font and the width of each
slot, so the next language is held to the same numbers.

| Module | Keys | Slot | Width | Font (px a character) | Budget |
| --- | --- | --- | --- | --- | --- |
| device-link | cancel, approve, approving, signIn | half the actions row | 117 px | Inter 700 13.5 px (6.84) | 17 |
| device-link | done, close | the whole row | 278 px | same | 40 |
| sync-devices | disconnect | half the title bar | 122.5 px | Inter 400 12 px (5.93) | 20 |
| sync-devices | connect, connecting | the code row less the field | 164.4 px | Inter 600 14.08 px (7.07) | 23 |
| sync-devices | send | a song row's button | 88.7 px | Inter 400 12.8 px (6.32) | 14 |
| sync-devices | sendSongs | the count button, which never wraps | 268.6 px | Inter 600 14.08 px (7.07) | 37 |
| sync-devices | stopAfter | half the queue bar | 137.4 px | Inter 400 12 px (5.93) | 23 |
| sync-devices | packing, transferring, sent, received, alreadyOut, alreadyIn, failed | half a transfer's head | 144.4 px | Inter 400 12.48 px (6.13) | 23 |
| sync-devices | preparing | a transfer's whole head | 298.8 px | same | 48 |
| sync-devices | sending, receiving | fill `transferring` before " 100%" | | same | 18 |
| devices | signedInOn | the group title, capitals | 322 px | Inter 500 11 px, 0.04 em apart (7.15) | 45 |
| devices | signOut, signingOut | half the row | 128 px | Inter 600 15 px (7.53) | 16 |
| devices | tryAgain | the screen's button | 306 px | Inter 600 17 px (8.54) | 35 |
| blocked-list | listTitle | the group title | 322 px | as devices | 45 |
| blocked-list | unblock, unblocking | half the row | 128 px | as devices | 16 |
| blocked-list | tryAgain, signIn, contactUs | the screen's button | 306 px | as devices | 35 |
| singer-sheet | report, block | a choice's name beside its chevron | 292 px | Inter 600 16 px (8.04) | 36 |
| singer-sheet | send, sending, blockName, blocking, cancel, done, tryAgain, signIn | the sheet's button | 320 px | same | 39 |

The titles of the sheet, the dialog and the screens wrap by design and
have no budget. `checkCatalogs` holds the English to every budget: setting
`cancel` to 3 failed with "i18n:device-link cancel: 6 characters, over its
budget of 3" (`logs/move/budget-negative.log`), and the real budgets pass.

**The glossary's Spanish, in the same fonts.** The glossary is
`docs/i18n/glossary-es.md` on `origin/feat/native-v1-glossary-es`, read
from the fetched branch (`measure/glossary-es.md`). Its words are
Cancelar, Cerrar, Hecho, Reintentar, iniciar sesión and cerrar sesión,
bloquear, denunciar and Parar; Aprobar, Enviar, Conectar, Desconectar and
Contactar are plain samples where it has none, none of them banned. Widths
in px, drawn in each slot's font:

| Slot (width) | English | Spanish | Fits |
| --- | --- | --- | --- |
| device link pair (117) | Cancel 45.9, Sign in 44.7, Approve 56.2, Approving… 82.5 | Cancelar 59.2, Iniciar sesión 87.5, Aprobar 54.0, Aprobando… 87.3 | yes |
| device link alone (278) | Done 34.5, Close 37.5 | Hecho 42.8, Cerrar 42.3 | yes |
| group title (322) | Signed in on 80.4, Blocked 54.9 | Sesión iniciada en 117.8, Bloqueados 80.5 | yes |
| half row (128) | Sign out 59.6, Signing out… 96.5 | Cerrar sesión 97.8, **Cerrando sesión… 133.8** | **no** (below) |
| screen button (306) | Try again 76.6, Sign in 55.7, Contact us 89.1 | Reintentar 84.7, Iniciar sesión 108.6, Contactar 81.6 | yes |
| sheet choice (292) | Report 51.7, Block 42.9 | Denunciar 79.4, Bloquear 69.4 | yes |
| sheet button (320) | Send report 91.2, Block {name} 104.3, Blocking… 82.2, Cancel 53.7, Done 40.5, Try again 72.1, Sign in 52.4 | Enviar denuncia 123.9, Bloquear a {name} 144.1, Bloqueando… 107.9, Cancelar 69.3, Hecho 50.3, Reintentar 79.7, Iniciar sesión 102.3 | yes |
| Disconnect (122.5) | 63.9 | Desconectar 72.2 | yes |
| Connect (164.4) | Connect 57.7, Connecting… 92.2 | Conectar 62.8, Conectando… 96.6 | yes |
| a song's Send (88.7) | 31.1 | Enviar 37.4 | yes |
| the count (268.6) | Send 2 songs (10.0 MB) 160.3 | Enviar 2 canciones (10.0 MB) 196.7 | yes |
| Stop after (137.4) | Stop after this one 103.8 | Parar después de esta 127.2 | yes |
| a transfer (144.4) | Sending 25% 80.1 | Enviando 25% 86.0 | yes |

Findings, recorded, not fixed (the move changes no layout):

1. **Cerrando sesión… does not fit the Devices screen's Sign out
   button.** It is 16 characters, inside its budget of 16, but 133.8 px
   in a 128 px slot: its letters run 13 px wider than 16 average ones. The
   button needs more room in Spanish, or a shorter word.
2. **Unblock has no Spanish in the glossary.** It bans `desbloquear` in
   every form and names no other word, so Unblock, Unblocking… and
   Unblock {name} wait on the glossary.
3. **`preparing` is wider than its slot in English already.** "Being
   prepared. This can take a minute" is 229 px against the 144.4 px half
   line the other states get; the state never shrinks and the song's name
   beside it takes the ellipsis, so today it leaves the name about 60 px.
   Its budget is the whole head's (48), the most it can take before it
   runs out of the row.

## Builds

Every native build the PR Gate runs, at the new base (4ce0edd6d,
`logs/base2`, `bundles/base2-*`) and at the branch (065660cf5,
`logs/final2`, `bundles/after2-*`), one after another
(`tools/rebased-builds.sh`, `tools/build-all.sh`), each asserted before
the next overwrote `dist`:

| Build | Base: build, assert | Branch: build, assert | Also |
| --- | --- | --- | --- |
| Store contents | 0, 0 | 0, 0 | |
| All contents (`MERCURYPITCH_CONTENTS=all`) | 0, 0 | 0, 0 | 43 surfaces before, 49 after, none with a catalog yet |
| Without Cloud (`MERCURYPITCH_OFF=KARAOKE_IMPORT`), synced to Android | 0, 0 | 0, 0 | cap sync 0, native plugins 0, "none of Cloud's words" |
| Android store binary (production target) | 0, 0 | 0, 0 | cap sync 0, no portable console in dist and assets: 0, 0 |
| iOS store binary (production target) | 0, 0 | 0, 0 | no portable console: 0 |
| Store contents again, for the previews | 0, 0 | 0, 0 | |

Every `assert-bundle.mjs` run ends "every check passed". The production
target only names the binary's server; nothing was called.

**Chunk lists before and after** (`logs/base2/base2-*-chunks.txt`,
`logs/final2/after2-*-chunks.txt`; compared by `tools/compare-chunks.py`
in `logs/final2/compare-chunks-native.txt`, literals by
`tools/literals-diff.mjs` in `logs/final2/literals-store.txt`):

- Every build has the same files before and after: no chunk added or
  removed (274, 278, 270, 247, 247 and 274).
- Totals grow by 6,072 to 6,097 bytes a build.
- `index.js` (the main chunk) grows 4,179 to 4,194 bytes. The device
  link dialog, the Devices and Blocked singers screens and the singer
  sheet's copy were already in it; their words now sit in four messages
  modules, with each message's key, each module's id and budgets, and the
  plural and select forms, and the lines once built from fragments are
  whole sentences. About 300
  bytes of it are the singer sheet's own words, which moved there from the
  sheet's lazy chunk: the sheet and `singer-sheet-copy.ts` (in the main
  chunk, through the Blocked singers screen) read one messages module, so
  it is bundled whole into the main chunk (CONVENTIONS note).
- `SyncDevicesModal.js` (lazy) grows 1,645 bytes: its messages stay in
  its own chunk.
- `SingerSheet.js` (lazy) grows 170 bytes: its words left, its reads of
  the messages came.
- `SyncTransferChip.js` (lazy) grows 90 bytes: its one message stays in
  its own chunk.
- The other changes, 1 to 6 bytes in chunks such as `HarmonyScreen.js`,
  `last-exercise.js` and `JamRoomPanel.js`, change no literal: the main
  chunk's minified export names shifted as it gained exports
  (`import{a4 as a,...}` became `import{a2 as a,...}`).

**The web** (`pnpm run build:e2e`, then its seven asserts one by one on
the bundle Vite wrote, as its Glassworks staging step needs Git LFS
assets this container does not have; same on both trees):

| Assert | Base | Branch |
| --- | --- | --- |
| `assert-piano-night-bundle.mjs` | 0 | 0 |
| `assert-drum-night-bundle.mjs` | 0 | 0 |
| `assert-first-paint-budgets.mjs` | 0 | 0 |
| `assert-no-portable-console.mjs` | 0 | 0 |
| `assert-glassworks-listing.mjs --listed` | 0 | 0 |
| `assert-draft-lessons.mjs --shown` | 0 | 0 |
| `assert-experimental-features.mjs --on` | 0 | 0 |

- **First paint** (`--report`, `logs/final2/first-paint-diff.txt`): six
  pages (index, ear-lab, jam, jam-rooms, pitch-training, studio-night) go
  from 4,484 to 4,488 KB of JavaScript against their 5,400 KB budget, in
  the same 144 chunks; every other page is unchanged. No catalog loads
  before a first frame: none exists for these surfaces.
- **Room ceilings**: Piano Night 307,686 bytes before and after (29
  static chunks). Drum Night 527,424 bytes before and after (35 static
  chunks), under its 528,000 ceiling with Part B's 576 bytes still left.
- **Web chunks** (`logs/final2/compare-chunks-web.txt`): `index.js`
  +3,390 bytes, for the same reasons as the phone's; `SyncDevicesModal.js`
  +1,674, `SingerSheet.js` +170 and `SyncTransferChip.js` +120, all lazy;
  `sync-ui.js` +32, a preload of the `i18n` chunk now that the chip reads
  a message; `entry.js` and `web-room-list.js` -2 and -5, export names
  only. 718 files before and after.

Against the first base (64297b74b) the same builds said the same, with
two differences Part B explains: the main chunk grew 173 bytes more (the
local helper that `withSlots` replaced), and Drum Night grew 51 bytes
(527,058 to 527,109), as this move was the first to keep `select` in the
web's `i18n` chunk; Part B's lines keep it there now, so on the new base
that cost is Part B's.

## Screenshots

`tools/shots.mjs` at 390 by 844 (device scale 2), the same seed, clock
and fake microphone for every bundle, every request to another host
refused. A local build reaches only the device link dialog (on the phone
and the web) and the web's sync dialog (its preview note); the Devices and
Blocked singers screens need an account's answer, and the singer sheet
opens only from a singer in Community, which needs the server. Their walks
draw every pane instead.

**Before and after, pixel for pixel** (`tools/compare-shots.py`, decoded
RGB; `logs/final2/compare-shots.txt`): base `shots/base2`, branch
`shots/after2`.

| Shot | Result | Pixels (sha256, first 16) |
| --- | --- | --- |
| `device-link-signed-out.png` (phone) | identical | 42a2d598ea5c4656 |
| `device-link-offline.png` (phone) | identical | c9754c8c579564d4 |
| `web-device-link-signed-out.png` | identical | ea092ea401991b6c |
| `web-device-link-offline.png` | identical | 4e775f50b383fee3 |
| `web-sync-preview.png` | identical | d8f6bb3dd4fca171 |

The dialogs' text, read beside each shot, is identical too. The same five
are identical on the first base and the first branch build
(`shots/base-2`, `shots/after-1`), and between the two bases.

**Pseudo-language** (`shots/pseudo-2`, from the all-contents build, the
language chosen on the Developer screen first): the device link dialog
signed out and with no answer. Every line is bracketed, nothing clips:

- signed out: `⟦Ŝîĝñ îñ öñ àñöţĥéŕ ďéṽîçé?····· ····⟧ ⟦Ŝîĝñ îñ öñ ţĥîš ďéṽîçé ƒîŕšţ, ţĥéñ àþþŕöṽé ţĥé ŕéɋûéšţ.····· ····· ····· ··⟧ ⟦Çàñçéļ···⟧ ⟦Ŝîĝñ îñ···⟧`
- no answer: `⟦Ŝîĝñ îñ öñ àñöţĥéŕ ďéṽîçé?····· ····⟧ ⟦Çöûļď ñöţ ŕéàçĥ Ṁéŕçûŕý Þîţçĥ. Çĥéçķ ýöûŕ çöññéçţîöñ àñď ţŕý àĝàîñ.····· ····· ····· ····· ·⟧ ⟦Çļöšé··⟧`

The web offers English alone, so its sync dialog has no pseudo-language
shot; its walk covers it. Nothing on these two shots stays English. What
stays English elsewhere is named in each walk (Pseudo-language walks).

## Gates, on the final tree (065660cf5 on origin/main 4ce0edd6d)

`tools/gates.sh`, every heavy step through `bin/heavy`, each log in
`logs/gates/`, codes in `logs/gates/exit-codes.txt`:

| Gate | Exit | Result |
| --- | --- | --- |
| `pnpm check` (typecheck, lint with fixes, format with writes) | 0 | |
| Tree clean after it | 0 | it wrote nothing |
| `pnpm run metrics:check` | 0 | No regressions against the baseline |
| `pnpm run test:scripts` | 0 | 396 pass, 0 fail |
| `npx vitest related --run` on every added or changed file | 0 | 29 files, 224 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 | INDEX.md is up to date |
| `node scripts/i18n-english-diff.mjs origin/main HEAD` | 0 | as quoted above |
| `npx vitest run src/lib/i18n` (`checkCatalogs`) | 0 | 8 files, 139 tests |
| `pnpm check` in the native app | 0 | |
| `npx vitest run` in the native app | 0 | 312 files, 3,245 tests |
| `npx vitest run src/i18n-catalogs.test.ts` in the native app | 0 | 4 tests |
| `pnpm pr:validate` | 0 | format, lint and whitespace on the changed files |
| Store build, `assert-bundle.mjs` | 0, 0 | |
| No-Cloud build, `assert-bundle.mjs` | 0, 0 | |
| Web `build:e2e`, then its seven asserts | 1, then 0 x 7 | the Glassworks LFS step, as on every base run (Builds); first paint, Piano Night and Drum Night as above |
| Tree clean after the builds | 0 | |

Before the move, on the new base, the seven pin files pass at 47fb35c18,
the last commit before any move: 5 files and 26 tests, 2 files and 12
tests (`logs/base2/pins-*-on-base2.log`). No later commit touches them
(`git diff 47fb35c18 HEAD` on the seven is empty).

## Decisions

- **Kept names** stay English as messages' text where a message names
  them: Mercury Pitch, Karaoke (the room the sync steps name). Songs',
  groups', singers' and devices' names are values, never messages.
- **A line with an element inside it** (the device link request) is one
  message drawn with `withSlots`, as Part B's note says.
- **A fixed phrase that filled a slot keeps the slot**: `Last used
  {when}`, `{select} in this group` (filled with Select all or Select
  missing, the group button's name) and `{state} {pct}%` (Sending or
  Receiving). The English diff reads the fork's phrase as static, and
  MISTAKES.md's rule for the TV chooser says to keep the slot; each
  translator note says what fills it.
- **The device in hand** is a `select` by phone, iPad and tablet
  (`DEVICES.thisDevice(deviceNoun())`), as phase 2's titles and Part B's
  lines are.
- **A report and a block that need different words** read one message
  as a `select` by action (`failedTitle`, `missing`, `self`, `busy`), so
  each language words each whole.
- **Plain strings another part reads stay English** (`BLOCK_WORDS`,
  `BLOCKED_ABOUT`, `BLOCKED_EMPTY`, `BLOCKED_LOADING`), from the English
  object, each with its reader named in its doc comment; their readers are
  not edited. The functions the web's list calls read the messages, as
  getters would; the web offers English alone, so nothing mixes today.
- **The contact form's text stays English** (`reportContactUrl`,
  `suspendedContactUrl`): it is a message to support, as Part B kept the
  note to the team's id lines.
- **Errors that arrive** (the auth services', the sync session's reasons)
  are shown as they arrive, for phase 6. Every fallback a screen writes
  itself moved.
- **Sizes, times and speeds keep their formatting** (`formatBytes`,
  `4.8 s`, `2.3 MB/s`), filled in as values.
- **One run of text** where a move turned a line into messages beside an
  icon or a bold lead (the count button, the row's Send, the Devices
  screen's failed note), per Part B's MISTAKES entry; the screenshots
  match pixel for pixel.
- **Five exports with no reader left were removed** from
  `singer-sheet-copy.ts` (listed above); none is another part's.
- **No catalog, no Cloud filing**: none of these surfaces is Cloud's,
  and no language is added, so `assert-bundle.mjs`,
  `bundle-languages.test.mjs` and `cloud-words.mjs` are unchanged.

## Notes for the next move

In `docs/agent/CONVENTIONS.md` section 9, at its end after Part B's
block (commit 065660cf5):

- A plain string another part's screen still reads has no shape to keep
  as getters: export it from the English object and name its reader.
- A messages module a lazy component shares with a file in the main
  chunk is bundled whole into the main chunk; say so beside the chunk
  list, or give the lazy component's words a module of their own.
- How a slot no local build opens is measured in the store-contents
  build all the same.

No MISTAKES entry: nothing in this move cost time that the existing
entries (Part A's on the diff's slots, Part B's on one run of text) do not
already cover.

For whoever moves next:

- **Community** reads `BLOCK_WORDS` (`CommunityResultScreen.tsx`, and two
  tests assert `toBe(BLOCK_WORDS)`). Its move should read
  `SINGER_SHEET.blockWords` where it draws it, then drop `BLOCK_WORDS`
  and, with no reader left, `SINGER_SHEET_ENGLISH`.
- **The web's Blocked singers list** (`BlockedSingersList.tsx`, phase 8)
  reads `BLOCKED_ABOUT`, `BLOCKED_EMPTY` and `BLOCKED_LOADING`. Its move
  should read `BLOCKED_LIST.about`, `.empty` and `.loading`, then drop the
  three and `BLOCKED_LIST_ENGLISH`. Its other words already come from the
  messages through `blocked-list-copy.ts`.
- **The sync chip's label** (`syncSummaryLabel`) and the sync session's
  reasons are phase 6's; the walk names them.
- **The glossary** needs a word for Unblock, and Cerrando sesión… does not
  fit its button (Budgets, findings).
- **Drum Night's ceiling** has the 576 bytes Part B left: this move adds
  nothing to that room's first paint.
- The singer sheet opens in no local build, and the sync dialog only to
  its preview note on the web; the method above measured them, and their
  walks draw every pane.

## Noticed and left alone

- **Requests to other hosts in a local run.** Each native preview asked
  `api-dev.mercurypitch.com` (11 requests a run) and each web preview an
  R2 bucket for its example songs (`pub-...r2.dev`, 4 a run). The harness
  refused every one; no request left the container, base or moved.
- **`build:e2e` exits 1 on both trees** at the Glassworks staging step:
  its source assets are Git LFS pointers in this container. The bundle
  Vite wrote before that step is whole but for those staged assets, so the
  seven asserts ran one by one on it (`tools/web-build.sh`), as on the
  base.
- **The singer sheet's own words now load with the main chunk** (Builds):
  about 300 bytes of its English, on the web and the phone. Left as one
  module, as the sheet and its copy read one wording; the CONVENTIONS
  note says how to split it if the bytes matter.
- **`preparing` squeezes the song's name in English already** (Budgets,
  finding 3). Not a move's change; left for whoever touches the layout.
- **`DeviceLinkModal.tsx`'s header comment** has an em dash and the
  British "authorised", both from before this move, in a comment the move
  did not need; left as they are.
- **`SyncDevicesModal.tsx` is 863 lines** (847 before): over 800 before and
  after, so the ratchet's count of files over 800 holds. The lines are the
  room line's helper (`ownRoomLine`) and three small readers in the
  component (`peerName`, `peerRoomLine`, `selectLabel`), each with its
  doc comment. The dialog is not in REFACTOR-PLAN.md; splitting it is
  not a move's work.
- **The sync dialog's `ownRoomLow`** says "5-15 MB" with a hyphen, as the
  English did; a translation should keep a hyphen there, not a dash.

## Housekeeping

- The previews this part started (ports 5450 to 5454) are stopped, each
  by its PID; no build, gate or shot of mine is running.
- The worktree is clean on `feat/native-v1-i18n-sync` at 065660cf5.
  Nothing was pushed, and no pull request was opened.
- `bundles/` holds 4.2 GB of built copies (the first base and branch, the
  new base and branch). Nothing reads them any more; they can go.
