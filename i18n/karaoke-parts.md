# Phase 4c, the Karaoke room: the parts

The English move of the native Karaoke room (its stage, its sheets, "Find by singing", the guide, and "Manage
songs" with its playlists), split into three parts of one pull request each. Builders follow
`/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md` in full, with the lead's decisions in
`/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-4cde.md`; this file adds each part's files and
notes. Where this file and the code differ, the code is the truth.

Names: worktree `/home/user/wt/i18n-karaoke-<n>`, branch `feat/native-v1-i18n-karaoke-<n>`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-karaoke-<n>/`. Ports are the lead's.

## What this split stands on

- **Base.** `origin/main` at `76c7ceab0` (#1557). I walked every string literal, template and JSX text of each
  file and followed who draws it. I read the sources; I ran no build and no test.
- **The survey's 1,100 strings are mostly the web's.** About 800 are drawn only by the web's mixer.
- **The survey also missed some.** `survey/refine.mjs` drops every `src/components/Uvr*.tsx` as "the web's
  separation UI, which a native build never starts". But `KaraokeStudio.tsx` ("Manage songs") draws
  `UvrPanel` natively, and with it `UvrSessionResult`, `UvrGuide` and `UvrLibraryElsewhere`: about 145
  strings a singer does see. They are in parts 2 and 3.
- **What is left: about 536 strings a phone can show**, in 46 files.
- **Read, not moved again**: `src/components/mobile/Scrubber.tsx` and `SheetMusicView.tsx` (4d, part 1),
  `karaoke-settings.messages.ts` (the app's Settings page), the microphone hints
  (`src/features/mic-feedback/`), the screens' titles (`screen-titles.messages.ts`), room noise and volume.
- **No part touches** `src/features/ear-lab/` or `src/lib/ear/`, and none needs one changed.

**Which mixer panels a phone shows** (the brief's question)

- **Hosted by the native room, `StemMixer` draws three things only**: `KaraokeMobileStage`,
  `StemMixerScoreModal` and `VoiceTypePicker`. This holds at every width, sideways and on a tablet. Every
  other panel (header, transport, capsule, rail, pitch studio, analysis, lyrics editor, layouts, edit
  toolbar) is in the branch only the web's Karaoke and Karaoke Night draw.
- **Inside `KaraokeMobileStage`, the web alone draws** the web header, the playlist card, overlay and
  summary, the key button and the key sheet, the More sheet and the Song sheet, "Go back", and the stage's
  own label. The native room brings its own controls.
- **The studio never opens the mixer natively**: `handToRoom` returns first at every way in, and a playlist
  hands its first song to the room and stops.
- `KaraokeMoreSheet.tsx` (21), which 4d's file and the lead's decision 9 gave to 4c, is therefore **web
  only and left out**.

## The parts at a glance

"Counted" is every string in the files. "To move" is what a phone can show, and is the size that matters
here: the rest of each file is the web's and stays where it is (the lead's decision 4).

| Part | Name | Files | Counted (survey +mine) | To move, about | Built with values | Depends on | Can run beside |
| ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| 1 | The stage, the score, adding lyrics, the key | 15 | 225 +55 = 280 | 149 | about 25 | nothing | 3 |
| 2 | The room, finding a song by singing, the guide | 18 | 209 +94 = 303 | 205 | about 20 | 1, 3 | nothing |
| 3 | The studio: songs, groups and playlists | 13 | 299 +95 = 394 | 182 | about 25 | nothing | 1 |

Totals: 46 files, 977 counted, about 536 to move. With the plan's 15 percent on top, no part passes 236.

## Recommended order

1. **Parts 1 and 3 first, side by side.** They share no file.
2. **Then 2.** It reads the names "Key", "Find my key" and "Add lyrics" from 1, and "Sing in the Karaoke
   room", "Example" and "Your song" from 3. It and 3 both add a Cloud module to `assert-bundle.mjs`, one more
   reason not to run them together.

If only one builder is free, take 1, 3, 2.

## Shared files each part touches

| Shared file | 1 | 2 | 3 |
| --- | --- | --- | --- |
| `apps/mercurypitch/scripts/assert-bundle.mjs` | | files `karaoke-room.cloud.messages.ts` under `carriedWith('KARAOKE_IMPORT')` | the same for `karaoke-studio.cloud.messages.ts` |
| `apps/mercurypitch/scripts/bundle-languages.test.mjs` | | one more Cloud surface | one more Cloud surface |
| `apps/mercurypitch/vite.config.ts` | | no change: `*.cloud.messages.ts` is on the side-effect-free list by name | the same |
| `apps/mercurypitch/scripts/cloud-words.mjs` | | must pass unchanged | must pass unchanged |
| `src/tests/mixer-music-level.test.ts` | looks for English in `StemMixer.tsx`: point it at the messages | | |
| `src/tests/dark-stage.test.ts`, `stage-glass-lane-labels.test.ts`, `trap-key-handlers.test.ts` | read the stage's files for classes and handlers: must pass unchanged | | |
| `src/tests/practice-selector-aria.test.tsx`, `mixer-remount-key-batching.test.ts` | | | read `UvrPanel.tsx`, not its English: must pass unchanged |
| `docs/agent/CONVENTIONS.md`, `MISTAKES.md` | yes | yes | yes |
| `docs/agent/INDEX.md` | regenerate | regenerate | regenerate |

**The one gate here is `KARAOKE_IMPORT`** (Cloud). It is on in the 1.0 store build and off on the web, and the
pull request gate also builds the store contents without it, where the CLOUD OFF scan fails on words such as
"import a song", "songs you import", "from Files", "uses no song" and "upload the song". A message module is
carried whole wherever it is read, so **a Cloud sentence in a plain module fails that build** even when no
screen would draw it. Each such sentence below is marked Cloud and goes in the part's `.cloud.messages.ts`.

**Web first paint.** Every file below that the web loads at once is on `index.html` alone, which already
carries the language layer (ceiling 5400 KB). `ConfirmDialog.tsx` is on `guitar-night.html` too, which also has
the layer (ceiling 1800 KB). Karaoke Night loads the mixer lazily, so its 440 KB ceiling should not move. Run
the budget check anyway, once, at the end.

**Message ids** (none taken on main or on an open i18n branch): part 1 `i18n:karaoke-stage`,
`i18n:karaoke-score`, `i18n:add-lyrics`, `i18n:key-shift`, `i18n:voice-names`; part 2 `i18n:karaoke-room`,
`i18n:karaoke-find`, `i18n:karaoke-guide`, `i18n:karaoke-room-cloud`; part 3 `i18n:karaoke-studio`,
`i18n:karaoke-song-card`, `i18n:karaoke-playlists`, `i18n:karaoke-studio-cloud`, `i18n:confirm-dialog`.

---

## Part 1: The stage, the score, adding lyrics, the key

| File | Survey | Mine | To move | Note |
| --- | ---: | ---: | ---: | --- |
| `src/components/KaraokeMobileStage.tsx` | 62 | +3 | 37 | 1,571 lines; web-only words stay |
| `src/components/StemMixer.tsx` | 47 | +23 | 2 | 7,635 lines; two notices only |
| `src/components/StemMixerScoreModal.tsx` | 18 | | 18 | the web draws it too |
| `src/lib/use-karaoke-voice-capture-controller.ts` | 11 | | 11 | from the survey's phase 6 |
| `src/components/LyricsUploader.tsx` | 20 | +1 | 21 | from phase 6; web and native |
| `src/components/LyricsSongPicker.tsx` | 13 | +4 | 6 | from phase 6; the native stage draws it inline |
| `src/features/stem-mixer/stem-memory.ts` | 6 | | 6 | why a song cannot be played |
| `src/features/stem-mixer/useStemMixerAudioController.ts` | 10 | +14 | 5 | 2,655 lines |
| `src/features/stem-mixer/useStemMixerMicController.ts` | 2 | | 2 | |
| `src/features/stem-mixer/useStemMixerLyricsController.ts` | 2 | +4 | 1 | "Lines timed to the singing" |
| `src/features/stem-mixer/streamed-vocal-samples.ts` | 2 | +1 | 1 | "This song is too long for ..." |
| `src/components/ZenPitchRibbon.tsx` | 1 | | 1 | an accessible name |
| `src/components/key-shift/KeyShiftControl.tsx` | 13 | +2 | 15 | the web's mixer and Jam draw it too |
| `src/components/key-shift/VoiceTypePicker.tsx` | 6 | +3 | 13 | with the six voice names |
| `src/features/stem-mixer/useStemMixerKeyController.ts` | 12 | | 10 | Find my key's notices |

**Depends on:** nothing. **Runs beside:** 3.

**Notes for the builder**

- **Move only what the hosted stage draws.** In `KaraokeMobileStage` that is: the loading lines ("Almost
  ready...", "Raising the curtain...", "Reaching the song library", "Decoding audio", "Downloading", "{x} of
  {y}"), "Your song", "{title}. Open the songs", "Reading the vocal to find the notes: {n}%", the no-lyrics
  block, the sing pill, the mic, the music level, the transport, "Loading the song", "Try again", "Choose
  another song", and the Add lyrics sheet. `KaraokeMobileStage.hosted.test.tsx` and `.loading.test.tsx`
  mount the hosted stage: pin there first.
- **In `StemMixer.tsx`** move the noise cancelling hint (line 835) and "Voice take kept in Hear Yourself on
  this device." (line 2781), nothing else. The hint takes `yourDevicePossessive()`: make the device noun a
  `select` in the message. The two notices about music guard (lines 561 to 565) are Karaoke Night's.
- **`src/tests/mixer-music-level.test.ts` (lines 150 to 190)** reads the 900 characters round
  `sm-music-level-hint-seen` in `StemMixer.tsx` and wants "noise cancelling", "turns the backing track down"
  and "music button next to the mic" there, and never "drops the backing track" or "up top". Keep its checks
  on the effect's logic; read the four about words from the messages module.
- **Device nouns.** The music level's title (`yourDevice()`), the hint and `stem-memory.ts`
  (`thisDeviceLower()`) glue "phone", "iPhone" or "iPad" in. Each becomes a `select` by the noun, the whole
  sentence in each branch. `src/lib/device-noun.ts` stays: others read it. If 4b, 4d or 4e already set a way
  to do this on main by then, follow it.
- **`stem-memory.ts`** joins a head ("This song is too big for {device} to play in one piece.") and a reason.
  Write two messages, each a full sentence or two, joined in code. The branch about "Force the no-streaming
  path" speaks of the Developer screen, which only a test build has: leave it in place. "Settings, General,
  Software Update" and "Google Play" name another system's screens: say in the note that the translator must
  use Apple's own words for them.
- **`useStemMixerAudioController.ts`**: `LOST_SOUND_NOTICE` is an exported constant that
  `useStemMixerAudioController.streaming.test.ts` compares with. Make it a function, or a getter on an
  exported object, and change that test's two lines. Also move the key change notice, "Stems could not be
  loaded...", "Failed to load stems" and "Stem loading failed: {msg}" (the detail stays a value). The extras
  and MIDI lines are the web's.
- **The score card.** `GRADE_LABEL` is a module-scope table: getters. The grade letters (S, A, B...) are ids and
  design, not copy. "pitch accuracy", "notes hit", "samples in tune" and "avg deviation" are captions under a
  number in a two-column grid at 390 px: measure and budget them. "Close" is there twice (a label and a
  button), "Not now" once.
- **The capture lines** say "this browser cannot prepare an audio replay" on a phone too. Leave the English;
  put it in your hand-back as a copy finding.
- **`LyricsUploader`**: `No lyrics found{ for "{suggestion}"}` is two whole messages. "Drop a .lrc or .txt, or
  browse" and "Paste with Ctrl+V" show on a phone as they are: same rule, a copy finding. ".lrc", ".txt" and
  LRCLIB are names. Its words serve the web as well, so the web's lyrics panel shows the same English: check
  one web shot.
- **`LyricsSongPicker`**: native is `variant="inline"` with no paste, cancel or upload handler, so only the
  search box, its button, "{n} matches" (`plural`) and the "LRC" badge show. The other eleven stay.
  "Artist - Title" in the placeholder is a shape the search reads: say so in the note.
- **"Key" is one name**: `KeyShiftControl`'s caption, the option row in part 2 and the web's key chip. Write it
  here. Its slot is tight: the glossary's question 5 is about it (44 px in the mixer's circle, which the
  phone does not draw; the row in the options sheet is wider). "Lower", "Raise", "Fit" and "Try" lines are
  whole messages; the shift itself (`formatKeyShift`: +2, a real minus sign) is a value.
- `useStemMixerKeyController.ts` line 134 glues "The song's own key fits" or "Key {x} fits" onto "your voice.
  You moved the key meanwhile...": two whole messages. "{x} semitones fits your voice" needs a `plural`; the
  English says "semitones" for 1 as well, so pin 1 and 2 and keep both as they are today. Lines 523 and 524
  are the web's (Pitch Studio).
- **Voice names.** `VoiceTypePicker` draws `VOCAL_RANGES[...].label` from `src/stores/settings-store.ts`. That
  table is read by the web's range test, which matches the label in English, so **leave the labels and draw a
  message by the preset's id** (`soprano`, `mezzo-soprano`, `alto`, `tenor`, `baritone`, `bass`).
  4e's part 2 writes the same six for the constellation. If it is merged, read them from there when the
  import does not pull the constellation into the mixer; if not, put them in their own small module here
  (`voice-names.messages.ts`) and tell the lead, so 4e reads yours. The glossary has a row for them.
- In the picker, "Measure my range" and the sentence that ends with Voice Mirror are the web's. `fitsLine`
  glues two sentences: two whole messages.
- `useStemMixerPitchAnalysisController.ts` (3 strings) says nothing on a phone, since the room runs it
  quietly: leave it.

## Part 2: The room, finding a song by singing, the guide

| File | Survey | Mine | To move | Note |
| --- | ---: | ---: | ---: | --- |
| `src/features/karaoke-room/KaraokeRoomStage.tsx` | 2 | +1 | 3 | **782 lines, 18 under the ratchet**; one Cloud |
| `src/features/karaoke-room/KaraokeRoomOptions.tsx` | 34 | | 34 | the gear's sheet |
| `src/features/karaoke-room/KaraokeLibrarySheet.tsx` | 9 | +1 | 10 | one Cloud |
| `src/features/karaoke-room/KaraokeFindSheet.tsx` | 3 | | 3 | |
| `src/features/karaoke-room/KaraokeFindListening.tsx` | 7 | +2 | 8 | |
| `src/features/karaoke-room/karaoke-room-find.ts` | 20 | | 20 | what the sheet says under a song |
| `src/features/karaoke-room/missing-song.ts` | 6 | | 6 | three Cloud |
| `src/features/karaoke-room/sound-stopped.ts` | 6 | | 6 | |
| `src/features/karaoke-room/KaraokeAirPlayHint.tsx` | 4 | | 4 | iOS only |
| `src/features/karaoke-room/KaraokeRoomPicker.tsx` | 3 | +1 | 4 | |
| `src/features/karaoke-room/KaraokeSongMenu.tsx` | 1 | +1 | 2 | |
| `src/features/karaoke-room/karaoke-room-library.ts` | 1 | | 1 | |
| `src/features/karaoke-room/karaoke-pinned-toggle.ts` | 2 | +1 | 3 | |
| `src/features/stem-mixer/zen-navigation.ts` | 3 | | 3 | Small, Medium, Large |
| `src/features/mercury-sing/mercury-sing-engine.ts` | 1 | | 1 | |
| `src/components/UvrGuide.tsx` | 59 | +56 | 59 | 637 lines; the guide has three versions |
| `src/components/ShazamListen.tsx` | 34 | +30 | 25 | 1,263 lines; the studio's Sing view |
| `src/components/ShazamResults.tsx` | 14 | +1 | 13 | from the survey's phase 6 |

**Depends on:** 1 ("Key", "Find my key", "Add lyrics") and 3 ("Sing in the Karaoke room", "Example", "Your
song"). **Runs beside:** nothing in this phase.

**Notes for the builder**

- **`KaraokeRoomStage.tsx` has 18 lines to spare** under the 800-line ratchet. Add the import and no more.
- `UNKNOWN_ARTIST` is an exported constant that goes to the lock screen (Now Playing) and is compared in
  `KaraokeRoomStage.test.tsx`: make it a function read when the song starts. "Separating {n}" is Cloud.
- **The text sizes** (`ZEN_LYRICS_SIZE_LABELS`) are aliased as `KARAOKE_LYRICS_SIZE_LABELS` in
  `karaoke-room-store.ts` and drawn by four files, the app's Settings page among them
  (`KaraokeSettingsScreen.tsx`, whose own module says these come from here). Turn the table into getters and
  keep both names. The alias is the same object, so getters pass through; a spread would freeze them.
- **`KaraokeRoomOptions`**: `PINNED_CHOICES` is a module-scope list: getters on `label`. "Reading the vocal to
  find the notes: {n}%" is part 1's sentence: read it. "Text size: {size}" in `karaoke-pinned-toggle.ts` is one
  message that takes the size's name; the size stands alone after a colon, so say that in the note. The songs
  row's words come from Cloud's own modules (phase 5).
- **`karaoke-room-find.ts`**: `TURN_NOTES_ON` and `NO_SINGING` are exported constants and `FAILED_WORDS` is a
  table built from them: getters or functions, and look at who imports them. "Getting ready to find, {n}%" is
  a message of its own. "Too long for this phone to find" says "phone" on an iPad too: a copy finding.
- **`missing-song.ts`** builds "{title} is no longer on {device}." and then adds a sentence: join whole
  messages. The three that speak of the server ("Download again", "uses no song", "import it again from
  Files") are Cloud.
- **`sound-stopped.ts` and `KaraokeAirPlayHint.tsx`** name AirPlay and Control Center: Apple's own terms, kept
  or translated as Apple does. `{x}` is the speaker's name or the device.
- **`KaraokeLibrarySheet`**: "Part of the app: they play with {theDevice()} offline." glues the device's noun
  in: one message with a `select` by the noun, as part 1 does it. "Songs you import appear here." is Cloud.
- **`UvrGuide.tsx` draws three guides**: the web's; native with Cloud (`addASong`'s native branch, lines 53 to
  144, and the Mercury Sing paragraph near line 476); native without Cloud (`theExamples`, lines 201 to 263).
  Move the native ones and the steps all three share (the "What the Karaoke tab does" opening, Sing it, Turn
  the mic on, Add lyrics, Pick the match, Next, Close, "Go to step {n}"). The web's 56 stay. The Cloud version
  goes in the Cloud module, **and the version without Cloud must not say its words**. Its sentences carry
  bold words and icons: `withSlots`. Shoot both native versions; the store screenshots build has only one.
- **`ShazamListen.tsx`** is the studio's Sing view on a phone, and the web's too. The speech words (Web Speech
  API, Whisper, "Hearing:", "Speech:") are the web's. The Debug words show only under `DEBUG_TOOLS`, in test
  builds: leave them. `SONGS_LINK_LABEL` is a module-scope constant with "Import a song instead" (Cloud) and
  the web's "Upload audio instead". The canvas draws note names only. "Live Matches ({n} notes)" is one
  message with a `plural`. It says "Stop & Match" and "Stop and match", "Try Again" and "Try again": each is a
  message as written.
- "Mercury Sing" and "Karaoke" are kept names. A sentence that holds one is still a message.
- **`ShazamResults.tsx`**: the scores (High, Medium, Low, Weak, Auto-accept) are badges on a row: budget them.
  "Open in Mixer" is the web's and "Debug" is a test build's.
- In `karaoke-notes-reader.ts` the 17 strings the survey counts are console reasons: leave them.

## Part 3: The studio: songs, groups and playlists

| File | Survey | Mine | To move | Note |
| --- | ---: | ---: | ---: | --- |
| `src/features/karaoke-room/KaraokeStudio.tsx` | 16 | +1 | 17 | "Manage songs" |
| `src/components/UvrPanel.tsx` | 138 | +52 | 18 | 3,650 lines; the survey left it out |
| `src/components/UvrSessionResult.tsx` | 61 | +20 | 57 | 1,059 lines; the survey left it out |
| `src/lib/uvr-session-recovery.ts` | 10 | | 10 | seven are the web's and Cloud's |
| `src/lib/uvr-delete.ts` | 1 | | 1 | |
| `src/components/UvrLibraryElsewhere.tsx` | 4 | +3 | 7 | signed in only |
| `src/components/SessionGroupTabs.tsx` | 7 | +1 | 7 | from phase 6; web and native |
| `src/components/GroupDeleteConfirmDialog.tsx` | 6 | +1 | 7 | from phase 6; Karaoke Night draws it too |
| `src/components/KaraokePlaylistGallery.tsx` | 16 | +4 | 16 | the export words are the web's |
| `src/components/karaoke-playlist-titles.ts` | 3 | +2 | 2 | the native title and label |
| `src/components/KaraokePlaylistEditor.tsx` | 32 | +11 | 35 | 606 lines |
| `src/features/stem-mixer/karaoke-playlist-runner.ts` | 1 | | 1 | |
| `src/components/ConfirmDialog.tsx` | 4 | | 4 | shared by about 30 screens |

**Depends on:** nothing. **Runs beside:** 1.

**Notes for the builder**

- **`UvrPanel.tsx`: move eighteen, leave the rest.** What the studio's Songs view draws natively: the Guide
  heading, Collapse and Expand, "Session Library", "Recent Sessions", "Clear All Sessions & Cache", "No songs
  yet", the search box with "{n} found" and "Clear search", the Clear All Data dialog, and "Storage cleared
  (all sessions and stems deleted)". Pin with `UvrPanel.native.test.tsx`, which mounts it as a phone does.
- **Never move these into a module a native bundle carries.** `assert-bundle.mjs` (SONG_PAGES) proves by
  "Processing Audio" and "Back to Upload" that the web's song pages are gone from the native bundle, and
  `cloud-words.mjs` lists the web's separation sentences by their text. They stay in `UvrPanel.tsx`,
  `UvrProcessControl.tsx` and `UvrResultViewer.tsx` exactly as written.
- **`UvrSessionResult.tsx`** is the song card. Things to look at:
  - `"{Vocal|Instrumental} {replaced|added}"` and "Failed to update {stem}" are built from parts: four whole
    messages and two.
  - "Finishing up... {n}%, still working" and "Processing... {n}%" are shown for a Cloud song on its way.
    "Waiting to be sent" too: Cloud. "Waiting to start" is the web's.
  - Stay in place: the share link lines, the server badges (Cloud Server, GPU, CPU), "View Results", "View
    Progress", `PlayAlongSelect`, and "Compact copy" with its title, which no native song can be.
  - The size tooltip joins "Stems 12 MB", "original 4 MB" and "some parts unmeasured": three messages, joined
    in code. The units and the dates keep the code's formatting (phase 6).
  - "Example" and "Your song" (line 38) are what `ShazamResults.tsx` says too: name them so part 2 can read
    them. "Sing in the Karaoke room" is the same.
  - "Vocal", "Inst" and "MIDI" are pills in one row on a narrow card: measure and budget. The glossary has
    `pista` for a stem.
- `UvrSessionActions.tsx` (21) draws nothing with words natively, since one row is left in its menu: leave it.
- **`uvr-session-recovery.ts`** is the one file here with both sides of the gate. A native build without Cloud
  says "Interrupted before completion", "Not finished", "Delete this card."; those are plain messages. The
  other seven are for the web and for Cloud, and "upload the song again" is a Cloud word to the scan: they go
  in `karaoke-studio.cloud.messages.ts`, which the web then reads as well. Check with the store contents less
  `KARAOKE_IMPORT` that the module is gone from that bundle.
- **`KaraokeStudio.tsx`**: `STUDIO_CANNOT_SING` is exported and compared in `KaraokeStudio.test.tsx`; `VIEWS` is
  a module-scope table: getters. "Group: {name}" is a message; "Group", "Show" and "View" are row labels in
  the options sheet.
- **Names that are saved stay as they are** (decision 8): "New Playlist" becomes a playlist's name the moment
  it is made, "Unknown" is a song with no file name, "Examples" is a group's name that the code finds by its
  English. The first is the text of a new record: move it, read when the playlist is made, with a note that
  it is saved in the language of that day. The other two stay data.
- **`KaraokePlaylistEditor.tsx`**: about eight strings sit under `IS_NATIVE_BUILD ? null` (round-robin turns,
  the shuffles, the vocal level). "tip: click a group above to add songs into it" and "adding into:" are
  labels before a name: whole messages with `withSlots`. "In playlist ({n})" is one. The two selects ("+ Add
  group...", "+ Add song...") are narrow at 390 px.
- `karaoke-playlist-titles.ts` keeps its functions. `KARAOKE_NIGHT_PLAYLIST_TITLE` is the web's.
- `GroupDeleteConfirmDialog.tsx`: "{n} songs and their saved stems will be permanently deleted." is a
  `plural` with three forms today (0, 1, more): pin all three. "This cannot be undone." follows as its own
  sentence.
- **`ConfirmDialog.tsx`** draws "Cancel", "Delete" and "Type {phrase} to confirm" (`withSlots`, the phrase in
  bold) for every screen that gives no label of its own, the account's delete row among them. **The phrase a
  person types is data**: `props.confirmPhrase` is compared with what was typed, so only the sentence round it
  moves. Its file is also on the first paint of `guitar-night.html`. Look for a "Cancel" that is already a
  shared message on main before you write one.
- "Delete Session", "Session Library" and "song" name one thing in this screen. Leave the English and put it
  in your hand-back as a copy finding.
- No test covers `SessionGroupTabs` or `GroupDeleteConfirmDialog` directly: pin their words in a new test
  before you move them.

---

## Left out of every part

- **The web's mixer** (survey counts): LibraryModal 136, LrcMapperToolbar 54, StemMixer's other 45,
  StemMixerPitchAnalysisPanel 42, MixerHeader 38, StemMixerPitchStudio 36, StemMixerFixedWorkspace 35,
  StemMixerGridWorkspace 34, MixerCapsule 32, StemMixerLyricsPanelBody 30, KaraokePlaylistSidebar 21,
  KaraokeMoreSheet 21, StemMixerEditToolbar 19, MercurySingPanel 18, TapCalibrationPanel 16,
  StemMixerStemControls 15, KaraokePlaylistOverlay 12, LrcWordLetters 11, StemMixerTransport 10, KeyChip 10,
  StemMixerPerformanceWorkspace 9, useStemMixerVocalLyricsController 7, lyrics-versions 6,
  useStemMixerLayoutController 6, LrcMapperStage 6, KaraokePlaylistSummary 5, MixerViewControls 5,
  StemMixerMicMonitor 5, LoopPointMenu 4, StagePanel 4, LrcMapperLineList 4, PlayAlongSelect, MixerTimeline,
  MidiMelodyViewToggle, useStemMixerCanvasController and the header's karaoke-night 3 each, MercurySingWheel
  and loop-points 2 each, MidiMelodyNotes, song-tempo, saved-midi-songs-store and mercury-sing-host the rest.
  LibraryModal opens only from the web's sidebar; Mercury Sing's stage and panel only from the web.
- **Drawn nowhere or only logged**: `karaoke-notes-reader.ts` 17, `output-check` 17, `stem-load-path` 10,
  `airplay-suspicion` 8, `lyrics-automap` 1 (a regular expression), `ShazamDebugPanel` 25,
  `FingerprintInspector` 12 and `LivePitchDebug` 11 (test builds only).
- **Saved data**: "Unknown" in `karaoke-playlist-store.ts` and `lyrics-service.ts` (the code compares with it),
  "Examples" in `examples-library.ts`.
- **Phase 5, Cloud**: CloudOffer, `karaoke-songs`, the import queue, KaraokeImport, KaraokeLibraryImports, the
  review access files, KaraokeSongsGroups.
- **Phase 6**: PremiumBackgroundPicker and the backgrounds' names, the session export, and the TV stage
  (question 2).

## For the lead

1. **The survey's count for 4c is wrong both ways** (see the top). I recommend that the web's mixer, about 800
   strings, waits for a phase for the web, and that nobody moves it on the way past.
2. **The TV stage's words** ("Choose a song on your phone", "Sing along to score", "Paused", "Ready to sing",
   "Next line", "Press play on your phone to start": 7, in `src/lib/tv-stage/renderer.ts` and
   `pause-paint.ts`) are painted in a second document (`apps/mercurypitch/src/stage/main.ts`, and the web's
   Cast receiver), where no language layer runs. I recommend phase 6, with a decision of its own: the phone
   sends the words, or sends its language and the stage loads a catalog.
3. **`KaraokeMoreSheet.tsx` does not move in 4c** after all: a phone never draws it. Decision 9 in
   `i18n-move-4cde.md` can drop it.
4. **`ConfirmDialog.tsx` in part 3**: I put it here because the studio draws it with no label of its own. If
   phase 3's account screens already gave the lead a plan for it, take it out; nothing else depends on it.
5. **The six voice names** are needed by 4e's part 2 and by part 1 here. Whichever is merged first owns them;
   please tell the other builder.
6. **Three copy findings, not part of the move.** (a) `UvrLibraryElsewhere` tells a signed-in phone "Export and
   import them, or share one from a jam room", and a phone can do neither. (b) The capture and lyrics lines
   say "this browser" and "Ctrl+V" on a phone. (c) The studio says "session" where the room says "song".
7. **One thing to check on a device or in a test**: "Retry" and "Process again" on a native Cloud card call
   `handleProcessStart` in `UvrPanel`, while `cloud-words.mjs` allows that code's sentences because "a native
   build never starts" a separation. From the source, a phone could then show "Cloud processing hit an
   unexpected error". I did not run it. The words stay in place in this move either way.

## The lead's answers (21 Dec)

1. **Yes: the web's mixer waits for the web's phase** (phase 8). Nobody moves it on the way past.
2. **Yes: the TV stage's 7 strings go to phase 6.** The phone knows the language, so it sends the words with
   the song's state and the stage draws what it is sent; no catalog travels to the second document.
3. **Decision 9 is corrected**: `KaraokeMoreSheet.tsx` does not move in 4c.
4. **`ConfirmDialog.tsx` stays in part 3.** Look for the shared "Cancel" and "Delete" on main first.
5. **The voice names are a module of their own**, `src/lib/voice-names.messages.ts` (decision 11 of the
   addendum). Part 1 reads it if 4e's part 2 has merged, and writes it otherwise.
6. **The copy findings and "Retry" are fixed before parts 1 and 3 start**, in a pull request of the lead's own:
   a failed or cut-off song's button in "Manage songs" goes through the room's import queue, and the lines
   that spoke of a browser, a key press, a drop or a jam room say what a phone can do. So read these files
   fresh from main: a few of the lines quoted above read differently by then.
