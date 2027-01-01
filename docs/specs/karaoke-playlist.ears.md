# Karaoke Playlist — EARS Requirements

Requirements for the karaoke playlist store, written in EARS (Easy Approach to
Requirements Syntax). Each requirement has an ID referenced by the unit tests.

**Source:** `src/stores/karaoke-playlist-store.ts`
**Tests:** `src/tests/karaoke-playlist-store.test.ts` (queue building —
`QUEUE-*`); `src/tests/karaoke-playlist-store.transport.test.ts` (CRUD +
transport); `src/tests/karaoke-playlist-store.tonight.test.ts` (`TONIGHT-*`)

EARS keywords: **WHEN** (event), **WHILE** (state), **IF/THEN** (unwanted
behaviour), **WHERE** (optional feature), otherwise ubiquitous ("shall").

## Playlist management — `CRUD-*`

- **CRUD-1** — WHEN a playlist is created with a name, the system shall persist it with an empty item list.
- **CRUD-2** — WHEN a playlist is renamed, the system shall update its stored name.
- **CRUD-3** — WHEN a playlist is deleted, the system shall remove it from the store.
- **CRUD-4** — WHEN an item is added to a playlist, the system shall append it with a generated unique id.
- **CRUD-5** — WHEN an item is removed, the system shall drop only that item.
- **CRUD-6** — WHEN an item is reordered, the system shall move it to the target index, preserving the others' relative order.
- **CRUD-7** — IF a reorder index is out of range, THEN the system shall leave the order unchanged.
- **CRUD-8** — WHEN a singer name is set on an item, the system shall store the trimmed value, and clear it when blank.
- **CRUD-9** — WHEN shuffle-within-group is toggled on a group item, the system shall persist the flag.
- **CRUD-10** — WHEN the playlist shuffle-order flag is set, the system shall persist it.
- **CRUD-11** — WHEN the playlist play-mode is set, the system shall persist it.
- **CRUD-12** — WHEN a playlist is created with a full item set (import), the system shall persist every item with a new id and retain the given shuffle-order and play-mode.

## Queue building — `QUEUE-*`

- **QUEUE-1** — The system shall expand a group item into its member sessions in order.
- **QUEUE-2** — The system shall contribute exactly one queue entry per standalone session item.
- **QUEUE-3** — The system shall preserve item order across mixed session and group items.
- **QUEUE-4** — IF a session's title is unknown, THEN the system shall use "Unknown".
- **QUEUE-5** — WHERE shuffle-within-group is set, the system shall randomise a group's member order while preserving its set.
- **QUEUE-6** — WHERE shuffle-order is set, the system shall randomise the top-level order while preserving the full set.
- **QUEUE-7** — WHERE play-mode is round-robin, the system shall emit one song per group per round until every song is played.
- **QUEUE-8** — WHERE play-mode is round-robin, the system shall treat a standalone session as a one-song group.
- **QUEUE-9** — WHERE play-mode is round-robin, the system shall play every song exactly once.

## Playback transport — `XPORT-*`

- **XPORT-1** — WHEN a playlist with at least one playable song is started, the system shall build the queue, set the current index to 0, and enter the `ready` state.
- **XPORT-2** — IF a started playlist expands to no playable songs, THEN the system shall remain `idle`.
- **XPORT-3** — WHILE `ready`, WHEN the countdown begins, the system shall enter `countdown`.
- **XPORT-4** — WHEN the current song begins, the system shall enter `playing`.
- **XPORT-5** — WHEN advancing before the last song, the system shall move to the next index and enter `ready`.
- **XPORT-6** — WHEN advancing on the last song, the system shall enter `summary`.
- **XPORT-7** — WHEN moving to the previous song, the system shall move back one index and enter `ready`.
- **XPORT-8** — IF moving to the previous song on the first song, THEN the system shall stay on the first song.
- **XPORT-9** — WHEN a non-null song score is reported, the system shall record it at the current index and enter `scoring`.
- **XPORT-10** — IF a reported score is null, THEN the system shall leave the recorded score unchanged while still entering `scoring`.
- **XPORT-11** — WHEN the playlist is restarted, the system shall reset to index 0, clear recorded scores, and enter `ready`.
- **XPORT-12** — WHEN the playlist is stopped, the system shall clear the queue and return to `idle`.
- **XPORT-13** — The system shall report the playlist as active whenever it is not `idle`.
- **XPORT-14** — The system shall expose the current song and the next song from the queue at the current index.
- **XPORT-15** — IF the active playlist is deleted, THEN the system shall stop playback.

## Tonight's list — `TONIGHT-*`

Songs added on the stage while one plays. With a saved playlist running they go
to its end; with none they make a list around the song on stage, and no saved
playlist is behind it. Beside the store's own tests, `StemMixerTonight.test.tsx`
and `UvrPanel.tonight.test.tsx` hold the song on stage to TONIGHT-1.

- **TONIGHT-1** — WHEN a song is added with no playlist running, the system shall make a queue of the song on stage, in the `playing` state, and the new one, and shall neither start, stop nor mount the song on stage again.
- **TONIGHT-2** — WHEN that song ends, the system shall keep its score, and enter `ready` with the new song and its singer.
- **TONIGHT-3** — WHERE no singer is given, the system shall queue the song without one.
- **TONIGHT-4** — WHEN a song is added again, the system shall queue it again, as an entry of its own.
- **TONIGHT-5** — IF the song is no longer on the device, THEN the system shall add nothing.
- **TONIGHT-6** — WHILE a saved playlist runs, WHEN a song is added, the system shall put it at the end of the queue and leave the song playing.
- **TONIGHT-7** — The system shall not change a saved playlist by what is added to, moved in or taken off its queue.
- **TONIGHT-8** — WHEN a waiting song is taken off, the system shall drop only that entry and its place for a score.
- **TONIGHT-9** — WHEN the last waiting song is taken off while the song the list was made around is still on, the system shall return to `idle`.
- **TONIGHT-10** — WHEN a waiting song is moved, the system shall put it in the given waiting place, preserving the others' relative order.
- **TONIGHT-11** — IF the place named is not behind the current song, THEN the system shall leave the queue unchanged.
- **TONIGHT-12** — WHEN the singer of a waiting song is changed, the system shall store the trimmed name, and clear it when blank.
- **TONIGHT-13** — WHEN the last song ends, the system shall enter `summary`.
- **TONIGHT-14** — WHILE in `summary`, WHEN a song is added, the system shall enter `ready` with it and keep the scores so far.
- **TONIGHT-15** — The system shall not count tonight's list as a playlist sung to its end.
- **TONIGHT-16** — WHEN tonight's list is started over, the system shall put its first song on stage as any other.
- **TONIGHT-17** — WHEN a saved playlist is added, the system shall queue those of its songs that are on the device, each with its singer, vocal level and key.
- **TONIGHT-18** — WHEN the key of a song in tonight's list changes, the system shall remember it as the song's own.
- **TONIGHT-19** — WHERE the song the list was made around is one of Karaoke Night's examples with no row in the library, WHEN the list comes back to it, the system shall put it on stage from the page's own list (`KaraokeNightRuntime.test.tsx`).

## Mixer song drawer — `DRAWER-*`

- **DRAWER-1** — WHEN the Stem Mixer song drawer opens, the system shall show the local song library by default and retain playlist management in a separate Playlists tab.
- **DRAWER-2** — WHILE the song library is visible, the system shall identify the currently mixed song and allow another locally stored song to open and begin playing directly.
- **DRAWER-3** — WHERE a song has a supported play-along role, the system shall allow that role to launch directly from its library row.
- **DRAWER-4** — WHILE the Playlists tab is visible, the system shall preserve playlist creation, editing, deletion, and launch behavior.
- **DRAWER-5** — WHEN the Stem Mixer song drawer is closed and reopened without leaving the mixer, the system shall retain its hydrated song-role inventory and shall not replace the active mixer with an asynchronous loading fallback.

## Export / import round-trip — `IMPORT-*`

Verified in `src/tests/karaoke-playlist-import.test.ts`.

- **IMPORT-1** — WHEN a karaoke playlist is exported and re-imported, the system shall recreate every referenced session under a new id, preserving its song title.
- **IMPORT-2** — WHEN a karaoke playlist is re-imported, the system shall recreate the referenced groups, remapping their membership to the new session ids.
- **IMPORT-3** — WHEN a karaoke playlist is re-imported, the system shall recreate the playlist with its item order, singers, shuffle-order and play-mode, remapping each group/session reference to the new id.
- **IMPORT-4** — WHEN an exported karaoke playlist references a full-band session, the archive shall include every stored Vocal, Instrumental, Drums, Bass, Guitar, Piano and Other stem, and re-import shall restore every included stem with its supported audio format preserved.
- **IMPORT-5** — WHEN a karaoke archive is imported, the system shall validate its manifest and session data, accept only known stem identifiers, prevent archive paths or filenames from escaping their session, and reject entries that exceed the supported import limits.
- **IMPORT-6** — IF durable storage of any required session data fails during import, THEN the system shall report the failed session and remove its partially imported session, stems and auxiliary data rather than presenting an incomplete song as successfully restored.
- **IMPORT-7** — WHEN a group-backed karaoke playlist is exported, the system shall derive membership from each session's canonical `groupId`, rather than a potentially stale denormalized group member index.
- **IMPORT-8** — IF restoring a karaoke manifest fails after creating any groups or playlists, THEN the system shall remove those newly created records and every session imported for that manifest rather than leaving a partial karaoke set.
