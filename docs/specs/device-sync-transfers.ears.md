# Device Sync Transfers — EARS Requirements

Requirements for what the sync follow-ups added on top of the base
transfer protocol: the packing notice, a received song arriving playable,
the multi-send queue, session-state hygiene, the send list, and what two
devices that speak two languages tell each other. The base
protocol (manifest + hashed parts, pull, retry, timeouts) is specified by
its tests in `sync-protocol.test.ts`; this file covers the behaviours
layered onto it by `docs/plans/device-sync-followups.md`.

**Source:** `src/stores/sync-store.ts` — the queue, the transfer rows and
the interlock; `src/lib/sync/sync-protocol.ts` — the two frames;
`src/db/services/portable-bundle-service.ts` — import hydration;
`src/components/sync/SyncDevicesModal.tsx` — the send list
**Tests:** mapped per requirement below, in
`src/tests/sync-store.test.ts`, `src/tests/sync-protocol.test.ts` and
`src/components/__tests__/SyncDevicesModal.test.tsx`; crossed end to end
by `src/e2e-devices/device-sync.spec.ts` (two real browsers, not in CI —
see `docs/agent/TWO-DEVICE-E2E.md`)

EARS keywords: **WHEN** (event), **WHILE** (state), **IF/THEN** (unwanted
behaviour), **WHERE** (optional feature), otherwise ubiquitous ("shall").

## The packing notice — `REQ-SYNC-001..008`

`sync-offer` carries the manifest, and the manifest cannot exist until
every stem is re-encoded — tens of seconds in which the receiving screen
used to show nothing at all.

### REQ-SYNC-001 — Announce before packing, after the checks

**WHEN** a send passes its pre-flight checks, the system shall send
`sync-preparing` BEFORE `buildPortableBundle` starts. **IF** a check
refuses the send first, **THEN** no announcement shall be made, so no
retraction is ever owed for a send that never began.
_Tests:_ `sync-store` — "announces before it starts packing, not after";
"promises nothing when it refuses before packing".

### REQ-SYNC-002 — Retract when the promise cannot be kept

**WHEN** packing throws, is torn down mid-pack, or the post-pack room
check refuses once the real byte count is known, the system shall send
`sync-cancelled` for that song. **IF** it did not, **THEN** a receiver
that heard "preparing" would wait for ever.
_Tests:_ `sync-store` — "retracts the promise when packing throws".

### REQ-SYNC-003 — The receiver shows work without inventing a number

**WHILE** a `sync-preparing` row is open, the receiving system shall show
the song as being prepared WITHOUT a percentage — the sender does not
stream pack progress (one frame in, one frame out, by design), and 0% of
a thing that has not started is a number pretending to be information.
_Tests:_ `sync-store` — "shows the far device working, without inventing
a percentage".

### REQ-SYNC-004 — Preparing must not block the offer it announces

**WHILE** a preparing row is open, the receiving system shall NOT set the
transfer interlock (`syncBusy`) — the offer that follows is the same
song, and a busy receiver refuses offers.
_Tests:_ covered by every preparing → offer test reaching
"transferring"; the guard is documented at the `sync-preparing` handler.

### REQ-SYNC-005 — One row per song, start to finish

**WHEN** the offer for an announced song arrives, the system shall turn
the preparing row into the transferring row rather than adding a second.
_Tests:_ `sync-store` — "replaces that row with the transfer rather than
adding a second".

### REQ-SYNC-006 — A cancellation only kills what is still preparing

**WHEN** `sync-cancelled` arrives for a song still preparing, the row
shall fail with the sender's reason. **IF** the same frame arrives late,
after the transfer has started moving, **THEN** it shall change nothing —
a cancellation is a retraction of a promise, not a kill switch for a
transfer that superseded it.
_Tests:_ `sync-store` — "ends the row when the far device gives up";
"does not let a late cancellation undo a song already moving".

### REQ-SYNC-007 — A departed packer closes its rows

**WHEN** the peer leaves WHILE any of its songs are still preparing, the
receiving system shall fail those rows with the reason, so nothing waits
on a device that is gone.
_Tests:_ `sync-store` — "closes the row when the packing device leaves".

### REQ-SYNC-008 — Old builds drop the new frames unharmed

**WHEN** a build receives a frame type it does not recognise,
`isSyncWireMessage` shall reject it and the transfer machinery shall
ignore it, so adding frames is forward-compatible by construction — a
device on an older build simply shows no preparing state.
_Tests:_ `sync-protocol` — "lets a build recognise the frames it knows
and drop the rest"; "does not let an unknown frame disturb a transfer in
flight".

## A received song plays — `REQ-SYNC-009`

### REQ-SYNC-009 — Import ends with URLs a player can load

**WHEN** an import completes, `session.outputs` shall hold object URLs
hydrated from the stored blobs — never the blob table's row ids. **IF**
reading the stems back fails, **THEN** the import shall fail loudly and
roll back rather than register a song that cannot play. (The shipped
regression: a row id in `outputs` made `ensureSessionHydrated` take its
remote-stem branch, and the song would not play until a reload.)
_Tests:_ `sync-protocol` — "leaves the arrived song with URLs a player
can load"; crossed for real by `e2e-devices/device-sync.spec.ts`, which
also checks the stored stems are non-empty and smaller than the source.

## Sending several songs — `REQ-SYNC-010..015`

A queue of the bundles we already have, not an archive: partial success,
per-song decline and flat memory are the design (plan §B, decision S1).

### REQ-SYNC-010 — One at a time, in the order chosen

**WHEN** several songs are queued, the system shall send them strictly
one at a time, in the order they were chosen, through the same
`sendSongToPeer` a single send uses.
_Tests:_ `sync-store` — "sends them one at a time, in the order they
were chosen".

### REQ-SYNC-011 — Queueing is idempotent

**WHEN** songs are enqueued WHILE already queued, the system shall ignore
the duplicates, so pressing Send twice on the same selection sends
nothing twice.
_Tests:_ `sync-store` — "does not send the same song twice for pressing
Send twice".

### REQ-SYNC-012 — One failure does not cost the rest

**WHEN** a queued song fails, the system shall keep its reason on that
song's row and continue with the next — one unreadable stem must not
cost somebody the other five songs (decision S2).
_Tests:_ `sync-store` — "keeps going when one song fails".

### REQ-SYNC-013 — A departed peer stops the queue

**WHEN** the peer leaves WHILE songs are waiting, the system shall drop
the remainder and say so — a device that left will not take song five
(decision S3).
_Tests:_ `sync-store` — "stops when the other device leaves, and says
so".

### REQ-SYNC-014 — Stop keeps the song already in flight

**WHEN** the queue is stopped, the system shall drop only what is still
waiting; the song in flight is already half sent and completes.
_Tests:_ `sync-store` — "drops what is still waiting when asked to
stop".

### REQ-SYNC-015 — Ending the session forgets the queue

**WHEN** the sync session ends, the system shall clear the queue along
with the rest of the session state.
_Tests:_ `sync-store` — "forgets the queue when the session ends".

## Session-state hygiene — `REQ-SYNC-016..017`

### REQ-SYNC-016 — A dead device's figures die with it

**WHEN** the sync session ends, the system shall forget the far device's
label and its free-space reading. **IF** the reading survived, **THEN**
every song larger than the OLD device's allowance would be refused
against a device that is no longer there — which is the first bug the
first real two-device run found.
_Tests:_ `sync-store` — "forgets it when the session ends"; "does not
judge the next device by the last one".

### REQ-SYNC-017 — Every refusal releases the interlock

**WHEN** a send ends — completed, refused at any of its pre-flight
checks, or failed — the system shall release `syncBusy`. **IF** any path
kept it, **THEN** the modal would wedge with every control disabled.
_Tests:_ `sync-store` — the "every way a send can be refused" table;
"releases it after a send that goes all the way through".

## The send list — `REQ-SYNC-018..022`

### REQ-SYNC-018 — Only songs that can travel are offered, and the rest say why

The send list shall offer for sending only completed sessions that carry
a content hash, since the hash is the song's identity on the far device
and without it dedupe cannot answer "already have it". **WHEN** a
completed song of the singer's own has no hash, the list shall show it
below the songs that can go, with no tick box, its Send disabled, and a
note saying it is being made ready, or that its audio is not on this
device; and the system shall name it in the background
(`song-identity-service.ts`: the SHA-256 of its original when stored,
otherwise `stems:` and the SHA-256 of its stems). **WHEN** the device has
no songs to list, the list shall say so. The shipped examples are not
listed. **IF** a song without a hash were left out with no word, **THEN**
a library of them reads as an empty screen under the connection line,
which is what the owner's phone showed for a song separated in Karaoke
Night (Dec 2026). A row's note, this one or a later one's (too big,
REQ-SYNC-020; already over there, REQ-SYNC-034), shall stand under the
song's name, whole and undimmed; only the name may be cut to its line and
dimmed. **IF** the note followed the name on one line, **THEN** a phone
would cut it off and the row would not say why.
_Tests:_ `SyncDevicesModal` — "REQ-SYNC-018: says so when there is
nothing to send", "lists a song without a hash, says why, and cannot
send it yet", "says when a song has no audio here to be named by",
"leaves the shipped examples out, as before", "keeps a row's note out of
the name, which is cut to one line"; `song-note.css`;
`song-identity-service`.

### REQ-SYNC-019 — The list renders with songs in it

**WHEN** the send list mounts on a device with songs, it shall render
them — pinned specifically because the memo-ordering regression threw
only when songs were present (`[].filter` calls nothing), so an
empty-library test proves nothing here.
_Tests:_ `SyncDevicesModal` — "mounts with songs to send"; "mounts with
no songs at all".

### REQ-SYNC-020 — A song that cannot fit sinks and loses its checkbox

**WHILE** the far device reports too little room for a song, that song
shall sink below the ones that fit, lose its checkbox and keep only its
size note — the list reads as "these will fit", not as a minefield. A
device that reports nothing refuses nothing.
_Tests:_ `SyncDevicesModal` — "sinks a song the far device has no room
for, and takes its checkbox away".

### REQ-SYNC-021 — The footer queues; it does not send

**WHEN** "Send N songs" is pressed, the system shall enqueue the picked
songs in one call and clear the selection; per-song sends from the
footer would defeat the queue's ordering and dedupe.
_Tests:_ `SyncDevicesModal` — "queues the ticked songs rather than
sending each one itself".

### REQ-SYNC-022 — Room is checked once, against the whole selection

**WHEN** the picked songs together exceed the far device's reported
room, the system shall disable the footer and say so BEFORE anything
packs. **IF** room were checked per song only, **THEN** a device with
space for two of six would accept two and refuse four, one error at a
time, each arriving after minutes of packing.
_Tests:_ `SyncDevicesModal` — "refuses a selection that will not fit,
before anything packs".

### REQ-SYNC-023 — A group is the playlist

**WHERE** groups exist that contain sendable songs, the list shall offer
them as filters; **WHEN** one is chosen, only its songs are listed, so
filter-then-Select-all is "send this playlist" with no new concept and
nothing new to store.
_Tests:_ `SyncDevicesModal` — "filters the list to one group, and back".

## What the first real four-song run taught — `REQ-SYNC-024..026`

### REQ-SYNC-024 — A dead link stops the queue

**WHEN** a send is refused by the link itself — no peer connection, a
relayed route, a channel that closed — WHILE songs are waiting, the
system shall drop the remainder and say the rest were not sent. **IF**
it kept going, **THEN** every remaining song would fail with the same
message one at a time, which is what four VPN refusals in a row looked
like. A song that fails for its OWN reasons (unreadable stem, no room
for that one song) still does not stop the rest (REQ-SYNC-012).
_Tests:_ `sync-store` — "REQ-SYNC-024: stops the queue when the link
itself is the failure"; the `SendResult` classification on
`sendSongToPeer` is the mechanism.

### REQ-SYNC-025 — The history must not bury the modal

**WHILE** transfer rows accumulate, the modal shall keep every control
reachable — the row list scrolls on its own and the modal body scrolls
inside its height cap — and **WHERE** any row is finished (done,
already, failed), the system shall offer to clear the finished rows
WITHOUT closing the modal, because closing it ends the sync session.
Rows still moving survive a clear.
_Tests:_ `sync-store` — "REQ-SYNC-025: sweeps finished rows and keeps
one still moving"; `SyncDevicesModal` — "REQ-SYNC-025: offers Clear
finished only when something has finished". The scroll itself is CSS
(`min-height: 0` on the modal body — a flex child's min-height is its
content height, so without it the body never engages its own overflow
and four finished rows push the modal past the bottom of a phone).

### REQ-SYNC-026 — A scan is the whole request

**WHEN** the app opens with a scanned sync code stashed (`#/sync:CODE`),
the system shall open the sync modal itself, which then skips the
chooser and joins with the code unprompted. **IF** the code merely sat
stashed, **THEN** the scan would land on the Karaoke tab and do nothing
visible until somebody happened to press the sync button — which is
exactly how it shipped first.
_Tests:_ `UvrPanel` — "REQ-SYNC-026: opens the sync modal without
another press" / "leaves the modal closed when nothing was scanned";
the Karaoke Night page's half is REQ-SKL-011.

### REQ-SYNC-027 — The queue is popped from the present, not a capture

**WHEN** a song is enqueued WHILE the drain is napping on the busy
interlock, the system shall still send it. **IF** the drain popped a
queue captured before its nap, **THEN** the write-back would overwrite
the newer queue and the song would vanish without a send, a transfer
row, or an error — the person just watches their "more waiting" note
disappear.
_Tests:_ `sync-store` — "REQ-SYNC-027: keeps a song queued while the
drain waits its turn".

### REQ-SYNC-028 — "Already here" is only honest with stems on disk

**WHEN** an incoming song's content hash matches a completed local
session, **IF** that session's stem blobs are absent from IndexedDB,
the import shall clear the ghost row (the full strict cascade) and
accept the transfer instead of declining "already-here". **IF** it
declined over an unplayable row, **THEN** the only good copy would stay
stranded on the other device — a torn local delete would permanently
block both the peer transfer and the Drive restore of that song
(REQ-DRV-020 is the scan-side half). A presence answer of `unknown`
still declines: importing over a session whose stems merely could not
be read would duplicate it.
_Tests:_ `sync-protocol` — "REQ-SYNC-028: replaces a hash match whose
stems are gone, instead of declining"; `portable-bundle` —
"REQ-SYNC-028: still declines when the ghost check answers 'unknown'".

### REQ-SYNC-029 — The size estimate survives a reload

**WHEN** the send list prices a song, the estimate shall read the
persisted stem records (sizes, else durations at the portable bitrate),
not only the in-memory stem handles — those are minted lazily on first
play and are gone after every reload. **IF** the estimate needed the
handles, **THEN** a freshly opened app priced every song at 0 bytes:
the footer read "Send 3 songs — 0 MB", and the too-big-for-the-peer
refusal, which trusts a positive estimate, switched itself off.
_Tests:_ `sync-store` — "REQ-SYNC-029: prices a cold-loaded session
from its persisted stem sizes", "REQ-SYNC-029: durations still price a
session that has no stored sizes".

### REQ-SYNC-030 — Closing the dialog is not ending the session

**WHEN** the sync dialog is closed (the X or Escape) **WHILE** the
session is connected or a transfer is packing, being prepared, or on
the wire, the session and every transfer shall keep running, and a
corner chip (where notifications land) shall show progress and reopen
the dialog when pressed. Reopening lands on the screen the dialog was
closed on, not on the chooser. A session still being set up (starting,
waiting) gets 45 seconds and then ends — its code is on screen nowhere
once the dialog is gone, so the only person who could still join it is
whoever else has the code. The 45 seconds exist for REQ-SYNC-035: a
live pair spends the seconds after a Wi-Fi wobble in exactly this
state, and closing the dialog then must not destroy the pairing the
reconnect is about to rebuild. Ending a connected pairing is a
deliberate act: the dialog's Disconnect button.
_Tests:_ `sync-store` — "REQ-SYNC-030: hiding the dialog keeps a
connected session", "REQ-SYNC-030: hiding a session still being set up
closes it, after a grace", "REQ-SYNC-030: reopening inside the grace
keeps the setup alive"; `SyncHost` — "REQ-SYNC-030: the chip appears
when a live session is hidden"; `SyncDevicesModal` — "REQ-SYNC-030: the
X hides the dialog without ending the session".

### REQ-SYNC-031 — Only the X (or Escape) closes the dialog

**WHEN** the user clicks or taps outside the open sync dialog, nothing
shall happen. **IF** the backdrop closed it, **THEN** — before
REQ-SYNC-030 — a stray tap aborted the pack mid-slice, disposed the
peer and ended the session; even after it, the dialog people stand in
front of while a code is being read out must not vanish by accident.
_Tests:_ `SyncDevicesModal` — "REQ-SYNC-031: a click on the backdrop
neither closes nor disconnects".

### REQ-SYNC-032 — A hidden, idle session ends itself

**WHILE** the dialog is hidden and the session has nothing moving,
**WHEN** ten minutes pass, the session shall end and say so in a
notification. Reopening the dialog or any transfer activity rewinds
the countdown, and a moving transfer is never cut — its completion
starts the ten minutes over. The far device's dialog counts too: while
a dialog is open it sends `sync-active` every 30 seconds, and
receiving one rewinds the countdown. Without it, the peer doing what
our own copy asks — sitting in its open dialog freeing space — looked
abandoned and was cut off at ten minutes.
_Tests:_ `sync-store` — "REQ-SYNC-032: a hidden idle session closes
after ten minutes", "REQ-SYNC-032: reopening the dialog stops the
countdown", "REQ-SYNC-032: an open dialog tells the far device
somebody is here", "REQ-SYNC-032: the far dialog being open rewinds
our countdown".

### REQ-SYNC-033 — The screen stays awake while songs move

**WHILE** anything is packing, being prepared, or transferring, the
device shall hold a screen wake lock (best effort — the browser may
refuse), released when nothing is moving. The lock is shared with
Drive backups by count: one feature finishing shall not release the
other's hold. **IF** no lock were held, **THEN** a phone whose screen
sleeps mid-pack freezes the page and the transfer stalls where it
stood — the same death REQ-DRV-017 already guards the backup against.
_Tests:_ `sync-store` — "REQ-SYNC-033: holds the wake lock while a
song moves, then lets go"; `keep-awake` — "holds the lock until the
last holder lets go".

### REQ-SYNC-034 — The sender knows what is already over there

**WHEN** the channel opens, each device's hello shall carry its
library's content hashes (completed songs with an identity only,
capped at 2000), and the send list shall mark songs the far device
already holds, sink them below the missing ones, and make "Select
missing" the bulk action. A song sent (or declined as a duplicate)
during the session counts as held too — the hello's set never
refreshes between sends, and without that the bulk action would
re-pick every song the last batch just delivered. Every row stays
individually sendable — a torn copy over there is repaired only by a
resend (REQ-SYNC-028) — and a build that announces nothing marks
nothing: unknown is not empty — and neither is a library field that
arrives as anything but a list of non-empty strings, which is read as
unknown rather than trusted into a Set. The announcement dies with the
peer; the next device on the same code speaks for itself. The hello
itself goes out the moment the channel opens, carrying the device
name, and again once the local library has been read: a slow or failed
database open must delay the hashes, never the greeting.
_Tests:_ `sync-store` — "REQ-SYNC-034: the hello carries this library,
by hash", "REQ-SYNC-034: the far library is remembered, and dies with
the peer", "a hello whose library is not a list is treated as
unknown", "a hello keeps only the hashes that could name a song";
`SyncDevicesModal` — "REQ-SYNC-034: marks songs the far device holds,
and selects only the missing", "REQ-SYNC-034: a song sent this session
stops being missing".

### REQ-SYNC-035 — A dropped pair rebuilds itself

**WHILE** both devices remain in the room, **WHEN** the pair between
them dies (channel closed, ICE failed), the peer layer shall attempt a
brand-new connection at 2 s and 8 s, the initiator chosen by the same
glare rule as a fresh join. Two attempts is the whole budget: each
failed rebuild otherwise schedules two more, and since a cross-network
pair cannot connect at all over STUN, an evening ends in an unbounded
retry loop with an error toast per round. A device that LEFT the room
is not chased — that offer lands nowhere, and any attempt already
scheduled for it is cancelled. A transfer that was in flight has
already failed honestly: what returns is the PAIRING, never the song.
Behind a hidden dialog the comeback is announced, because the corner
chip changing its text is not an announcement.
_Tests:_ `sync-peer` — "REQ-SYNC-035: rebuilds a dropped pair while
both stay in the room", "does not chase a peer that left the room",
"gives up after its two tries", "a disposed peer never retries";
`sync-store` — "REQ-SYNC-035: a peer that comes back is welcomed
behind a hidden dialog".

### REQ-SYNC-036 — A live session says the same thing wherever it is shown

**WHILE** a session exists, every surface that describes it in words —
the corner chip (REQ-SYNC-030) and Karaoke Night's "Other devices" card
— shall render one summary, computed once in `sync-store` and mirrored
into `sync-ui-store`: whether the pair is connected and to what, the one
transfer `isLiveTransfer` accepts, its whole-percent progress (null
while `preparing`, which has no honest number — REQ-SYNC-003), and how
many songs are queued behind it.

**IF** a surface read the session itself, **THEN** two things break at
once. Karaoke Night is a standalone entry: a static import of
`sync-store` there drags the WebRTC/bundle graph — and with it the app
ENTRY chunk — into the page's first paint, which is how the app once
rendered underneath the karaoke stage (`vite.config.ts`, the QrCode
note). And the wording forks: the card shipped with no sync state at
all, so a device connected and a song arriving were visible only in the
chip, and the card that exists to be the door to sync was the one place
that could not say sync was running.

The percentage is rounded where the summary is built, and the signal
compares field by field: the transfer republishes on every 16KB chunk,
and a sentence that has not changed must not reach a surface.
_Tests:_ `sync-store` — "REQ-SYNC-036: says a room is open before
anybody has joined it", "names the far device once its channel is
open", "reads the far device packing as `preparing`, with no number",
"counts the songs still waiting their turn", "forgets the session the
moment it ends"; `KaraokeRailPanels` — "REQ-SYNC-036: explains itself
when no session is running", "names the device it is connected to",
"says a session is open before anybody has joined it", "follows a
transfer, in the corner chip's words", "gives `preparing` no bar,
because it has no number"; `SyncTransferChip` — "narrates the transfer
in flight, with the queue behind it", "follows the session without
being remounted", "still draws a bar for a transfer that has moved
nothing yet".

### REQ-SYNC-037: Each device says why in its own language

**WHEN** one device tells the other why a song did not cross, the frame
shall carry the sentence in English, as it always has, and beside it `why`:
the code of that very sentence with its values, sizes in bytes and a device
by its kind. A device that knows the code shall write the sentence of its
own language. **IF** it does not know the code, or gets none, or a value
that cannot be right, **THEN** it shall draw the English as it came where it
speaks English, and otherwise a general sentence of its own. A device's name
goes the same way in `sync-hello`: the English `label`, and its `kind`
beside it.

Both fields are optional, and the frames keep their types: an older build
draws the sentence and leaves the rest aside, and what it sends is drawn as
above. A code is a message's key (`sync-reason.messages.ts`), and an app
that is out knows it already, so a key there keeps its name. What a session
keeps is the reason and not the line, so a row, the error over the dialog's
buttons and the chip follow a change of language.

A reason that the receiving device found out speaks of that device as "this
device". **WHEN** the sending device draws one, it shall say it of the other
device: with that device's name and the figures that came where there is no
room for the song, and where the song could not be saved there, that its own
screen says why. **IF** it drew the line as it came, **THEN** a phone would
tell its owner to make room on the phone, while it is the television that is
full.
_Tests:_ `src/stores/sync-two-devices.test.ts` (two sessions, one language
each, over frames as text: every way a song fails, between two new apps and
beside an older one, either way round); `src/lib/sync/sync-words.test.ts`
(each code across the wire, what is not taken on trust, and "what the other
device found out, said here"); `src/lib/sync/device-label.test.ts`; the
English of every sentence in `src/stores/sync-store-english.test.ts` and
`src/lib/sync/sync-protocol-english.test.ts`.

### REQ-SYNC-038: A device says again how much room it has

**WHILE** two devices are connected, each shall tell the other how much room
it has every ten seconds, with its dialog open or not, and once more right
after a song has arrived (`sync-room`). The device that hears it shall judge
the next song by that figure, and shall leave aside one that is no number.
**IF** the room were said in `sync-hello` alone, **THEN** "Free some space
over there and try again" could not work: the songs are gone, and the sending
device still refuses by the figure from the start of the session. An older
build drops the frame (REQ-SYNC-008) and keeps to its first figure.
_Tests:_ `sync-store` ("REQ-SYNC-038: takes a song once the far device has
made room for it", "REQ-SYNC-038: says its own while the pair is up, the
dialog open or not", "believes nothing that is not a number");
`src/stores/sync-store.arrival.test.ts` ("REQ-SYNC-038: says how much room is
left, before the next one is judged").

### REQ-SYNC-039: A session given up has no say in the next one

**WHEN** a session is closed while it still waits for its room's code, or for
an answer to the one that was typed, the system shall stop waiting, and shall
leave the session that was started since as it is. **IF** the first one
finished its wait, **THEN** it would say "No answer for that code" over a
session that had found its device, or close the room whose code is on the
screen.
_Tests:_ `sync-store` ("REQ-SYNC-039: has no say in the next one it joins",
"REQ-SYNC-039: has no say in the next one it opens").

### REQ-SYNC-040: A session that is over says nothing more of its songs

**WHEN** a session ends while a song is being packed, sent or saved, that song
shall not be said to have failed afterwards, in a notice or on a row of the
session after it. Packing stops one slice late, and what was saved of a song
is taken away first, so both end after the session does. Why the session ended
is said once, by the session itself, and not at all to the person who closed
it.
_Tests:_ `sync-store` ("REQ-SYNC-040: says nothing of the song it was packing,
here or in the next", "REQ-SYNC-040: says nothing of the song that was
arriving").

### REQ-SYNC-041: A song that cannot be read closes its row

**WHEN** the receiving device gets the manifest of a newer app that it cannot
read, it shall close the row that says the song is being prepared, with the
same reason that it sends back. The manifest may not even say which song it
was, and only one song is prepared at a time.
_Tests:_ `sync-store` ("REQ-SYNC-041: closes the row of a song this app is too
old to read"); `src/stores/sync-two-devices.test.ts` ("a manifest the
receiving device cannot read").
