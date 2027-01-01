# First Own Song -- EARS Requirements

Requirements for the way to somebody's first song of their own on the website:
Karaoke Night's panel, the Studio's upload page and Home.

**Source:** `src/stores/first-song-store.ts` (who has none yet),
`src/stores/songs-waiting-store.ts` (what waits for them),
`src/features/karaoke-night/FirstSongCard.tsx`, `FirstVisitCard.tsx`, `own-song-upload.ts`,
`own-song-clock.ts`, `own-song-mark.ts`, `OwnSongMark.tsx`,
`src/features/home/SongsWaiting.tsx`, `src/features/home/new-here.ts`,
`src/lib/broken-off-song.ts`,
`src/lib/split-pace.ts`, `src/lib/model-download.ts`,
`src/components/useCancelQuestion.tsx`, `src/lib/song-in-work.ts`
**Tests:** `src/features/karaoke-night/KaraokeRailPanels.first-song.test.tsx`
(`REQ-FOS-001..007`, `REQ-FOS-010..011`, `REQ-FOS-014..015`), `own-song-clock.test.ts`
(`REQ-FOS-006`, `REQ-FOS-008`), `OwnSongMark.test.tsx` (`REQ-FOS-008`),
`KaraokeNightRuntime.own-song.test.tsx` (`REQ-FOS-009`, `REQ-FOS-012`),
`src/features/home/SongsWaiting.test.tsx` (`REQ-FOS-001..003`),
`src/features/home/new-here.test.tsx` (`REQ-FOS-003`, `REQ-FOS-020`),
`src/components/__tests__/useCancelQuestion.test.tsx` (`REQ-FOS-010`),
`src/e2e/karaoke-first-song.spec.ts` (`REQ-FOS-005`, `REQ-FOS-007..009`,
`REQ-FOS-011`, `REQ-FOS-015`), `src/lib/model-download.test.ts` and
`src/tests/uvr-pipeline-worker-crash.test.ts` (`REQ-FOS-013`)

EARS keywords: **WHEN** (event), **WHILE** (state), **IF/THEN** (unwanted
behaviour), **WHERE** (optional feature), otherwise ubiquitous ("shall").

Scope note: the app's own rooms bring songs in another way and are out of
scope. So is everything from the second song on, which stays as it was.

## Who it is for -- `REQ-FOS-001..003`

### REQ-FOS-001 -- Songs that wait are named by the balance

**WHILE** a signed-in account holds only credits it was given, has used none
of them and has no song of its own, Karaoke Night's panel and Home shall say
how many free songs are waiting, with one way to begin. The number shall come
from the balance.

### REQ-FOS-002 -- Put away for good

**WHEN** the account has its first song, or the visitor presses "No thanks"
in either place, the line shall not appear again for that account.

### REQ-FOS-003 -- A doubt counts as having songs

**IF** the songs of this device or the account's list cannot be read, **THEN**
the page shall stay as it is for somebody who has songs.

### REQ-FOS-020 -- Home before the first practice

**WHILE** a visitor has no practice and no song of their own, Home's first card
shall ask for a song of theirs, and the streak card with today's session shall
stay away. **WHEN** they practice for the first time, or begin a session, the
streak card shall take its place for good. No gift shall be named that the
balance doesn't hold.

## Bringing the song -- `REQ-FOS-004..005`

### REQ-FOS-004 -- No question before a first song

**WHILE** a visitor has no song of their own and has never chosen how songs
are split, no surface shall ask them. With credits the song shall be split on
our servers in two parts, otherwise on their device.

### REQ-FOS-005 -- Both ways say what they take, before a song is chosen

**WHILE** a first song would be split on the device, the panel shall say that
it is free, how much it loads once and how long a song takes, from a fast
device to a slow one. **WHILE** the visitor is signed out and a gift is on
offer, the account's button shall stand beside it with what it brings.

### REQ-FOS-015 -- Both ways are free on a first visit

**WHILE** a visitor is signed out and has no song, the card with both ways
shall stand right under the opener, its buttons clear of the cookie question on
a phone of 320 by 640. It shall appear once the songs of this device and the
gift are read, or after a second and a half.

## While it is split -- `REQ-FOS-006..009`

### REQ-FOS-006 -- The time is measured, or a range

**WHILE** a first song is split on the device, its card shall show the time
left by the device's own pace once the first part is done, and before that a
range from the song's length. The model's download shall not count as pace.

One bar shall show the download and the song, and never go back. The card
shall say in words that the voice is taken out of the music.

### REQ-FOS-007 -- One card, one button

**WHILE** a first song is in work, its card shall stand at the top of the
panel, and no other way to choose a file shall be offered there.

### REQ-FOS-008 -- A mark where the card is out of sight

**WHILE** a first song is in work and its card is scrolled away or the panel
is folded, a small mark shall show the time left and lead to the card.

### REQ-FOS-009 -- Leaving asks only when work would be lost

**WHILE** a song is being split on the device, the page shall ask before it
is left. **WHILE** our servers split it, it shall not.

## When it breaks off -- `REQ-FOS-010..014`

### REQ-FOS-010 -- Cancel asks once there is work to lose

**WHEN** Cancel is pressed after a minute of work or more on a first song, the
card shall ask once and name the minutes. Before that it shall cancel at once.

**WHEN** Cancel is pressed for any song, on Karaoke Night or on the Studio's
upload page, whose credit our server would keep, the page shall ask once. The
server keeps it from the moment the work has begun.

### REQ-FOS-014 -- Cancel works after a reload

**WHEN** Cancel is pressed for a song that an earlier page sent to our
servers, the job shall be called off and the balance read again.

### REQ-FOS-011 -- A broken-off song can be started again

**WHEN** a page opens after a reload ended a first song on the device, its
card shall offer to start it again from the file the browser kept, unless
another tab is splitting it.

### REQ-FOS-012 -- Every end is counted by name

Each way a song ends shall have a name of its own in the funnel: done, done
after a reload, already there, cancelled, left, error. The names shall carry
no times, no titles and nothing about the visitor.

### REQ-FOS-013 -- A splitter that dies ends the song

**IF** the splitter's worker crashes, or its download stands still for a
minute, **THEN** the song shall end with an error and never wait on.
