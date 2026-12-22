# Phase 4c, karaoke part 2: the room, finding a song by singing, and the guide: hand-back

Branch `feat/native-v1-i18n-karaoke-2`, worktree `/home/user/wt/i18n-karaoke-2`. Head **101f12411** on origin/main
**e038fa49e** (#1605), twelve commits, aetheris007 author and committer of each, no trailers, a clean tree. I pushed
nothing.

**The last rebase is not mine**: `bin/rebase-main` ran on the worktree at 18:17 UTC, as I was closing this file. I did
not start it, and took it for the last one that you had said you would do. I had finished on **62cd30cc6**, over
0d154afc3 (#1604, your fix of the results' width). What the branch changes outside `docs/agent` is the same to the byte
on both, #1605 touches none of my 52 files, and the quick gates end 0 on 101f12411 as well (`git diff --check`, the INDEX
check, the layers, `scan-added.py`, the English diff).

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-karaoke-2/`.

**Which head each result is from.** The work was finished on 81c182267 (#1600), as a04cbb9d8: the three builds that I
compare with main's, and the pictures, are of that one. I rebased twice after it: over #1602 and #1603 (ad36dc15a, with a
test mended), and over #1604. What the branch changes outside `docs/agent` was the same to the byte before and after
each rebase (`tmp/patch-before.sha`, `tmp/patch-after.sha`), and only `docs/agent/INDEX.md` had to be made again. Every
gate ran on ad36dc15a. #1604 lays out the row that two of my budgets were measured in, so after it I built the store
contents again (build and assert 0), measured and shot the results in the new layout, and gave the two marks the room
that they have now: that is the last commit, six numbers and their note, and the gates that read them ran on it
("Gates"). The logs name the commits by older ids: c6951ad12, 316ff3c3f and 190626315 are 9dff16c82, the pins.

**Where it stands.** The English of this part's 18 files, and of `KaraokeSoundStopped.tsx` which reads one of them, is on
the language layer: 151 messages, 173 strings, in six new modules, and a phone shows and says what it did before. The
English diff ends 0. Every gate that I was to run is green, but for the cheap metrics, which end 1 only for the four
counts that they do not take, and the router's test that waits 20 ms, which failed beside 1,341 others and passes alone.
The pull request can be opened from it.

**Things to know first**

1. **The Spanish has nothing to follow in a module that was there.** No key was added to, changed in or removed from one.
   Three of them have a longer translator note, since a word of theirs is now read on my screens as well
   (`karaoke-studio.messages.ts`, `karaoke-song-card.messages.ts`, `karaoke-stage.messages.ts`). The six modules are
   new: `KARAOKE_ROOM`, `KARAOKE_FIND`, `KARAOKE_SING`, `KARAOKE_GUIDE`, `KARAOKE_ROOM_CLOUD` and `LYRICS_SIZE`.
2. **A thirteenth Cloud surface.** `i18n:karaoke-room-cloud` is filed under `KARAOKE_IMPORT` in
   `apps/mercurypitch/scripts/assert-bundle.mjs`, and `bundle-languages.test.mjs` counts thirteen. Cloud part 2 is at work
   and adds its own to the same two files. A trial merge with its branch as it stands (53138fa86) has one conflict, in
   `bundle-languages.test.mjs`: whoever merges second keeps every entry and counts them all. Guitar part 3 (7f15a96b0)
   merges without one.
3. **28 of the 31 pictures are main's, pixel for pixel**: 24 as they are, and four once a line that names the device is cut
   into the runs of text that main had. The other three show what the finder made of a tune, which no two runs of one
   build show alike: those are compared by their words ("Screenshots").
4. **The guide was measured and shot on the base with #1600**, so in the box that it has now.
5. **The guide has two versions on a phone**, with Cloud and without: I shot both, on main and here, in English and in the
   pseudo-language.
6. **#1604 is under this branch**: the studio's results stand on the screen here too, and the marks over a song that it
   found may be longer than I had measured before it ("Budgets").

## Commits, oldest first

| Commit | On my last head | What |
| --- | --- | --- |
| 9dff16c82 | 190626315 | test(i18n): Pin the English of the Karaoke room, finding a song and the guide |
| 110da4fea | 15951485a | feat(i18n): Move the Karaoke room's sheets and notices to messages |
| 6916a0152 | 6ca08840a | feat(i18n): Move finding a song by singing in the Karaoke room to messages |
| 8e13a4735 | b6e1230d1 | feat(i18n): Move the karaoke studio's guide and its Sing view to messages |
| 34083d736 | 53bca8b16 | test(i18n): Walk the Karaoke room, the finder and the guide in the pseudo-language |
| 6de9f8e42 | a0d999361 | test(i18n): Take the finder's types from the room's own file (your two mends) |
| 3d93df3c1 | e2f114917 | test(i18n): Walk the lines of the Karaoke room no state came to |
| 264ce6926 | 65096d4d0 | feat(i18n): Give the Karaoke room, the finder and the guide their budgets |
| 9bdc6e675 | 1284e664b | docs(i18n): Say how a screen that listens is opened, and how a row is written again |
| a4c89a637 | 6b2a17067 | docs(i18n): Say where the lyrics' three sizes stand (two translator notes) |
| 1561415b1 | e6c9e7023 | test(i18n): Expect the lyrics' sizes in Settings in the pseudo-language |
| 101f12411 | 62cd30cc6 | feat(i18n): Give the marks over a found song the room they have now |

52 files, 3,919 lines added and 357 removed, of which the pins, the walks and their fixtures are about 2,700.

## What moved, file by file

| Module | Messages | Strings | Budgets |
| --- | ---: | ---: | ---: |
| `src/features/karaoke-room/karaoke-room.messages.ts` (`KARAOKE_ROOM`, `i18n:karaoke-room`) | 46 | 63 | 11 |
| `src/features/karaoke-room/karaoke-find.messages.ts` (`KARAOKE_FIND`, `i18n:karaoke-find`) | 24 | 24 | 4 |
| `src/components/karaoke-sing.messages.ts` (`KARAOKE_SING`, `i18n:karaoke-sing`) | 23 | 26 | 14 |
| `src/components/karaoke-guide.messages.ts` (`KARAOKE_GUIDE`, `i18n:karaoke-guide`) | 37 | 37 | 6 |
| `src/components/karaoke-room.cloud.messages.ts` (`KARAOKE_ROOM_CLOUD`, `i18n:karaoke-room-cloud`) | 20 | 20 | 5 |
| `src/features/stem-mixer/lyrics-size.messages.ts` (`LYRICS_SIZE`, `i18n:lyrics-size`) | 1 | 3 | 1 |

(A plural's forms and a select's cases counted one by one: `tools/count-messages.mjs`.)

- **`KaraokeRoomOptions.tsx`** (309 to 315 lines): the sheet behind the gear. `PINNED_CHOICES` is the list of ids now, and
  the words are a `select` read where the option is drawn. "Key" is `KEY_SHIFT.key`, "Music level" and "Reading the vocal
  to find the notes" are the stage's (part 1), "More" is the studio's (part 3). The row that joins a label and its value
  for a screen reader is one message, `KARAOKE_ROOM.songsLeft`, over the words Cloud's module hands it.
- **`karaoke-pinned-toggle.ts`** (51 to 54): the same option beside the gear; "Text size: Large" is one message that takes
  the size's name.
- **`KaraokeLibrarySheet.tsx`** (219 to 229), **`KaraokeSongMenu.tsx`** (65 to 66), **`KaraokeRoomPicker.tsx`** (77 to 77):
  the songs, a song's menu and the room's pictures. The lines that name the device are a `select` with a sentence for
  each: phone, iPad, tablet. "Songs" and "Your songs" are part 3's, "Close" the room kit's. "Songs you import appear
  here." is Cloud's.
- **`KaraokeRoomStage.tsx`** (782 to 788, 12 under the ratchet): "Separating 2" (Cloud's, tested in the function's own
  body), the gear's name (a getter, so it follows the language), and "Unknown artist", which goes to the lock screen as
  the song starts. `UNKNOWN_ARTIST` is gone.
- **`karaoke-room-library.ts`** (147 to 152): "Untitled song" is read from a getter on the row, since the list keeps its
  rows.
- **`missing-song.ts`** (110 to 113): "... is no longer on this phone." whole, by device, then a sentence of Cloud's after
  a space where Cloud is in the build. **`sound-stopped.ts`** (71 to 68), **`KaraokeSoundStopped.tsx`** (72 to 73) and
  **`KaraokeAirPlayHint.tsx`** (115 to 112): the card over a song that stopped and the one over a song on AirPlay.
  `STOPPED_HERE`, `PLAY_AGAIN`, `CLOSE_NOTICE` and `MIRRORING_STAGE` are gone.
- **`karaoke-room-find.ts`** (273 to 290), **`KaraokeFindSheet.tsx`** (91 to 93), **`KaraokeFindListening.tsx`** (268 to
  270): finding a song by singing. `FIND_STATUS` keeps its name and its shape as getters; `TURN_NOTES_ON`, `NO_SINGING`
  and the table of failures are a function over the messages. "Play" is the stage's.
- **`mercury-sing-engine.ts`** (455 to 471): "Your song", for a song it finds that has no name, is the stage's
  `KARAOKE_STAGE.untitled`, read from a getter. A song in the list of what is listened for reads its name off the
  host's own row, by `libraryEntry`, so a row that turns ready is built again and never spread.
- **`zen-navigation.ts`** (200 to 210): Small, Medium and Large are getters in `ZEN_LYRICS_SIZE_LABELS`, which
  `karaoke-room-store.ts` hands on under its own name. The room's options, Settings and the website's mixer draw them.
- **`ShazamListen.tsx`** (1,263 to 1,263) and **`ShazamResults.tsx`** (213 to 215): the studio's Sing view and its
  results. Why it stopped was a sentence kept in a signal; the signal keeps the cause now, and the card reads the
  sentence. "Example", "Your song", "Sing in the Karaoke room", "Cancel" and "Mercury Sing" are part 3's, "Try again"
  part 1's.
- **`UvrGuide.tsx`** (637 to 629): the two guides of a phone, and the steps that they share with the website's. A line with
  words in bold is one message drawn with `withSlots`. What a build with Cloud says is in the Cloud module, tested in the
  function's body.

### Left in English, on purpose

`tools/left-in-english.mjs` lists every literal of the files that reads as English (`logs/left-in-english.txt`). What is
left:

- **Only the website draws it**, so it waits for phase 8:
  - in `UvrGuide.tsx` the web's guide: "Bring your own MP3, WAV or FLAC" and the sentence on the studio GPU (85, 107), the
    Upload step (152 to 185), "On-device or studio" (283 to 320), "Inside the mixer" with its faders and its loop (341 to
    396), "Set lists and the stage" (413 to 441), the Sing tab and what follows it (486 to 540).
  - in `ShazamListen.tsx` the speech: "Speech", "Web Speech API", "Whisper (Offline)", "Hearing:", "Speech:",
    "Listening...", "(no speech detected)" and the notice that it could not load; and "Upload audio instead" (68). In
    `ShazamResults.tsx` "Open in Mixer" (176).
- **Only a test build draws it**: "Debug" and "Toggle debug panel" (`DEBUG_TOOLS`). **A store binary does not**: the chip
  stands beside "Mercury Sing" and "Matches for your singing" in a local build and in a test build, where the portable
  console is compiled in; the store's builds pass `VITE_PORTABLE_CONSOLE=false`
  (`.github/workflows/mercurypitch-mobile.yml:199`, `apps/mercurypitch/api-base.mjs:181`), and `src/lib/debug-tools.ts`
  then drops the button and its words. It is in my pictures for that reason.
- **Data, and the console's**: song and file names, an example's credit with its license, the names of notes and keys on
  the canvas, and what goes to the console.
- **Another part's**: `KaraokeStudio.tsx` joins `songs().label` and `songs().value` in a template of its own (line 234);
  those words are Cloud's, and `KARAOKE_ROOM.songsLeft` is the message for it. "Import a song" on the button, and
  the rest of `KaraokeImport.tsx` and `karaoke-import-queue.ts`, are Cloud part 2's.
- **For phase 6**: percentages, clocks and lengths (below).

## Pin tests (commit 9dff16c82, untouched since)

Six files of my own, 49 tests, with four fixtures; and three tests that were there and held a sentence by the constant
they imported, which hold it themselves now (151 tests). Run in a copy of the pins' own commit, before any English
moved, and on the head in the worktree: **9 files and 200 tests passed on both**, exit 0 (`logs/pins-before-after.log`).
The pins are the same to the byte on both. One fixture lost an import since: it took the finder's types from the engine,
and takes them from the room's own file now, which the layering count asks for (6de9f8e42).

| File | Tests | Holds |
| --- | ---: | --- |
| `src/features/karaoke-room/karaoke-room-english.test.tsx` | 14 | the options with every row and every control's name, the switch for the notes in each state, the option pinned beside the gear, the songs and a song's menu and the pictures on each device, and what a screen reader hears as a picture is chosen |
| `src/features/karaoke-room/karaoke-room-notices-english.test.tsx` | 15 | a song that is gone, with Cloud and without, one that could not be read, one that stopped, one that plays over AirPlay, each on each device; the gear, the songs on their way, the lock screen's artist, a song without a name |
| `src/features/karaoke-room/karaoke-find-english.test.tsx` | 7 | what the finder says it does, the closest songs, everything it says under a song it cannot find yet, and a song that is gone |
| `src/components/__tests__/karaoke-sing-english.test.tsx` | 9 | the Sing view at rest and listening, the four things that stop it, the threshold, no link without Cloud, and the results in each mark |
| `src/components/__tests__/karaoke-guide-english.test.tsx` | 3 | every step of the guide with Cloud, every step without, and which words are bold |
| `src/features/mercury-sing/mercury-sing-engine-english.test.ts` | 1 | a song that has no name |
| `src/features/karaoke-room/KaraokeRoomStage.test.tsx`, `karaoke-room-find.test.ts`, `sound-stopped.test.ts` | 151 | existing tests, below |

## The English diff

`node scripts/i18n-english-diff.mjs origin/main` on the head: **exit 0, "the static English held"**, 316 strings the same
on both sides (`logs/gates/english-diff.log`). **It passed no phrase by the one or two word rule.**

It lists 42 strings built with values on one side only. Each reads the same once drawn, and a pin holds each to the
letter (`tools/pins-for-diff.mjs`, `logs/pins-for-diff.txt`; where that says "NO PIN" the line is a template in the pin,
or stands beside an icon, and the table has it):

| Only at the fork | Only at the head | Pin |
| --- | --- | --- |
| `{} Stop & Match` (`ShazamListen.tsx:1162`), `{} Try Again` (1207), `{}Mercury Sing` (`KaraokeFindSheet.tsx:59`) | none: the words are the same static strings; what stood beside them is an icon | `karaoke-sing-english.test.tsx:104`, 153, 220 and 228; `karaoke-find-english.test.tsx:45` |
| `{} You supply the audio, and our server separates it.` (`UvrGuide.tsx:93`) | none: the sentence is static | `karaoke-guide-english.test.tsx:92` |
| `{} You supply the audio; separation happens on your own device unless you choose the studio GPU.` (98) | none: the sentence is static, in the file | `UvrGuide.test.tsx:81`, which was there |
| `{} The example songs play offline.` (232) | the same | `karaoke-guide-english.test.tsx:121` |
| `{} finds one of your songs when you sing or hum it. In the studio it’s called{}{}, under View in the gear. ...` (476) | the same with one slot for the bold word (`karaoke-room.cloud.messages.ts:89`) | `karaoke-guide-english.test.tsx:108` |
| `{} More → Settings → Karaoke → Mercury Sing decides whether new songs are made ready to find.` (536) | the same, static | `karaoke-guide-english.test.tsx:81` |
| `The lyrics stay on {}.` (`KaraokeAirPlayHint.tsx:68`) | the sentence for this phone, this iPad and this tablet (`karaoke-room.messages.ts` 175 to 177) | `karaoke-room-notices-english.test.tsx:184` |
| `To hear it here, choose {} under AirPlay in Control Center.` (`sound-stopped.ts:57`) | the same for each device (162 to 165) | `karaoke-room-notices-english.test.tsx:158` |
| `{} is no longer on {}.` (`missing-song.ts:83`) | the same for each device (138 to 140) | `karaoke-room-notices-english.test.tsx:118` |
| `{} could not be read from {}. Try it again in a moment.` (87) | the same for each device (146 to 149) | `karaoke-room-notices-english.test.tsx:141` |
| `{} The server still has it, and downloading it again uses no song.` (97), `{} Remove it, then import it again from Files. Separating it again uses a song.` (105) | none: the sentences are static | `karaoke-room-notices-english.test.tsx:129` and 123 |
| `Part of the app: they play with {} offline.` (`KaraokeLibrarySheet.tsx:212`) | the same for each device (104 to 106) | `karaoke-room-english.test.tsx:177` |
| `Remove from {}` (`KaraokeSongMenu.tsx:60`) | the same for each device (112 to 114) | `karaoke-room-english.test.tsx:205` |
| `The room is the picture behind your songs. Your choice stays on{}{}.` (`KaraokeRoomPicker.tsx:57`) | the same for each device (126 to 129) | `karaoke-room-english.test.tsx:220` |
| `Reading the vocal to find the notes: {}%` (`KaraokeRoomOptions.tsx:96`) | part 1's message, with the sign in the value | `karaoke-room-english.test.tsx:134` |
| `Getting ready to find, {}%` (`karaoke-room-find.ts:124`) | `Getting ready to find, {}`, with the sign in the value (`karaoke-find.messages.ts:45`) | `karaoke-find-english.test.tsx:151` |

It also lists 30 strings written another number of times: a word that several places had and now read from one message
("Karaoke options", three times and once).

## Pseudo-language walks (commits 34083d736 and 3d93df3c1)

Five files and two tests of the engine's own file. Each opens a state in English, turns the app to the pseudo-language
with the screen open, and reads it again for a plain letter: the options in five states, the songs, a song's menu and
the pictures, the two cards (`karaoke-room-pseudo.test.tsx`); the finder in every status, the closest songs and
everything under a song (`karaoke-find-pseudo.test.tsx`); the lines of a build with Cloud, on their own mock of the build
(`karaoke-room-cloud-pseudo.test.tsx`); the guide's eight steps (`karaoke-guide-pseudo.test.tsx`); the Sing view and its
results (`karaoke-sing-pseudo.test.tsx`); a song without a name (`mercury-sing-engine.quiet.test.ts`). Each file ends with
a test that every message of its module has been read (`neverAsked`), on a phone, an iPad and an Android tablet where a
message differs by device. What stays plain is named in the walk: song names, credits, clocks and keys.

**The walks can fail.** `tools/walk-mutants.mjs` puts one message at a time back into the code as plain English, at each of
the 202 places that read one, in a copy of the tree, and runs that file's walk (`logs/walk-mutants-1-*.log`). 198 were
noticed at once. Four were not: the row that joins a label and its value (`KaraokeRoomOptions.tsx`), and three of the
lines under a song that the finder says in more than one case (`karaoke-room-find.ts`). 3d93df3c1 adds those states, and all
202 are noticed (`logs/walk-mutants-2-*.log`).

## Budgets, and how they were measured (commits 264ce6926 and 101f12411)

41 of the 151 messages have one; the rest wrap, are said once in a notice, or stand only on a tip or in
a screen reader. Characters as written, placeholders included, measured in a store-contents build at 390 by 844: a
slot's width over the wider of an English and a Spanish sample's average advance in its own font. The comment over each
`BUDGETS` has the font and the width, and two texts on one row split it. `npx vitest run src/lib/i18n` holds the English
to them.

Then each was drawn at its full length in the slot itself, once with English letters and once with Spanish, with the
other texts of its row at the length of theirs (`tools/hold-room.mjs`; `tools/cards.mjs` for the card that a browser
cannot raise): each stands on its line, uncut. Three came down for it: `KARAOKE_SING.melodies` and `.stems`, which share a
row, and `KARAOKE_ROOM.playAgain`. To know about:

- **`pinned` is 23**, the longest English, "The next song by itself"; the closed list cuts its choice after some 18 in
  any language, the English too.
- **`certain` to `weak` (18) and `library` (14)** were 11 and 10 until #1604, when the song's name still shared their row.
  On a phone it has a line of its own now, and the two marks have 209 px beside "100%": with 14 characters in the second
  the first holds 18, and with 10 it holds 24 (`tools/marks-row.mjs`, `logs/marks-row.log`). On a tablet, from 561 px up,
  the name is still beside them and gives way: with both marks full it keeps 113 px of the 434, and "100%" stands 11 px
  over its own box, into the gap (`logs/marks-tablet.log`). So short marks are still the better ones, and the note over
  `BUDGETS` says so. "Your song" and "Example" (part 3's module) keep their 10. Every text of the results was drawn at
  its full length again in the new layout, and stands (`logs/hold-found-1604.log`).
- **`liveMatches` (41)** counts `{n}` as written.
- **The guide's three small cards** have no budget, since they wrap; but a word of more than 11 characters widens its card
  and narrows the other two. The notes say so.
- **The words read from part 1 and part 3** were drawn in my slots as well, in the Spanish that is on main ("Cantar en la
  sala Karaoke", "Tu canción", "Cancelar", "Reintentar", "Reproducir"): they stand.

## Builds, chunk lists, sizes

Store contents, all contents and without Cloud, each with `assert-bundle.mjs`: every build and every assert exit 0 on
a04cbb9d8 (`logs/native/final-{store,all,nocloud}-{build,assert}.log`). #1602 gave the asserts more of Cloud's Spanish
to look for: the head's `assert-bundle.mjs` passes over the three bundles too (`final-*-assert-99a5.log`, 46 words).
Main's side is the shared `base/81c182267/{store,all,nocloud}`. On e6c9e7023, over #1604, the store contents build and
assert with 0 as well (`last-store-{build,assert}.log`). The main chunk has 4,610,941 bytes there, with #1603 in it;
main's own has been 4,599,358 since #1602, when some 18 KB of it went into the Progress screen's chunk. **The Android,
iOS and web builds are the pull request's.**

| Bytes | main | this branch | |
| --- | ---: | ---: | ---: |
| **Native main chunk**, store contents | 4,617,455 | 4,624,440 | +6,985 |
| Native main chunk, all contents | 4,624,442 | 4,631,426 | +6,984 |
| Native main chunk, without Cloud | 4,541,859 | 4,547,417 | +5,558 |
| All JavaScript and CSS, store contents | 15,879,938 | 15,889,113 | +9,175 |
| All JavaScript and CSS, all contents | 16,137,205 | 16,146,369 | +9,164 |
| All JavaScript and CSS, without Cloud | 15,761,514 | 15,769,266 | +7,752 |

One file is new and none is gone (`logs/chunks-final-{store,all,nocloud}.log`): `karaoke-sing.messages.js`, 1,197 bytes,
which the Sing view and its results share, each a chunk of its own as before. The finder's module is in
`KaraokeRoomStage.js` (+564), which loads with the room. The room's, the guide's, Cloud's and the sizes' are in the main
chunk, where the guide, the list of songs and Settings already were, and where part 1's `karaoke-stage.messages.ts` was.

**Without Cloud, `i18n:karaoke-room-cloud` is gone and none of its sentences is in the bundle.** Two of its shortest
phrases stand there from other places, on main as here: "Download again" (Progress's share card) and "Add a song" (the
Learn pages). The guide's lines for a build without Cloud are in the plain module, so the store build carries them too,
about 700 bytes that it never draws.

**I made no web build, and expect no ceiling to move** (`tools/static-graph.mjs`, `logs/static-graph.log`, over the import
graph of every page of the site): Drum Night, Piano Night, Karaoke Night and Guitar Night load none of my files at their
first paint, and no learn page does. Only the website's own app does, which has the room: 4,547 KB of 5,400 at part 3's
web build.

## Screenshots

`tools/shots-room.mjs` drives the built app at 390 by 844 through 31 pictures: a library of songs, their notes and their
fingerprints written into the phone's own database, then the room's options, its songs, a song's menu, the pictures, a
song that is gone, the finder, the Sing view and the guide. It writes the words of each beside the picture. Chromium's
microphone hears a file: silence, or a tune that one of the songs holds.

- **Main's store build against mine** (`logs/compare-shots.log`, `logs/compare-words.log`): 24 of 31 identical pixel for
  pixel.
  - Four differ in one line each, whose words are the same: "Your choice stays on this phone." (166 pixels, twice) and
    "Part of the app: they play with the phone offline." (42, twice). Main drew these in three runs of text, with the
    device's name on its own, and a message is one: the letters after it stand a fraction of a pixel elsewhere. **Cut
    into main's runs in the page (`CUT=1`), all four are identical** (`logs/compare-shots-cut.log`).
  - Three hear the tune: `find-closest`, `sing-results` and `sing-results-end`. How sure the finder is of a song follows
    the moment, so two runs of one build differ there too (my own two builds do, by as many pixels). Their words are the
    same but for the percentages and which of the app's melodies came fourth and fifth.
- **The results in #1604's layout**: `shots/last-store` and `shots/last-pseudo` (`sing-results`, `sing-results-end`). The
  list is as wide as the screen, 390 of 390, the name stands under its marks, and the bars have their color. The
  pictures named above are from before it.
- **The guide without Cloud**, and the songs, a lost song and the Sing view of that build, main's beside mine
  (`shots/main-nocloud`, `shots/head-nocloud`, `logs/compare-shots-nocloud.log`): seven of ten are identical, the guide's
  four steps among them, and three differ by the same 42 pixels in "Part of the app: they play with the phone offline.".
  Nothing there speaks of an import or a server, in English or in the pseudo-language.
- Nothing in the console in any run. Two hosts were asked for and refused by the script: the lyrics' (`lrclib.net`) and
  the test API's.
- **In the pseudo-language**, 32 pictures with Cloud and five without (`shots/pseudo`, `shots/pseudo-nocloud`): 127 of the
  173 strings stand in one of them, all in brackets (`logs/pseudo-mine-both.log`). The other 46 are the iPad's and the
  tablet's sentences, the cards for a song that stopped or went over AirPlay, a song's notes being read, two of the Sing
  view's troubles and two of its marks, what lasts a moment ("Joining you."), and what goes to the lock screen: the pins
  and the walks hold them. What is plain on these screens is listed in `logs/pseudo-plain-left.log`, and belongs to
  others: "Import a song" (Cloud part 2), "Debug", the room picker's own words, "Rest countdown" and "Seek to 5 seconds"
  (shared part 3), and names.
- 113 of the 173 strings are in one of the English pictures (`logs/shot-coverage.log`).

**Worth a look**: `shots/head-store/options.png`, `songs-menu.png`, `find-closest.png`, `guide-1.png` to `guide-4.png`;
`shots/head-nocloud/guide-1.png` and `guide-2.png`; the same names in `shots/pseudo`; and
`shots/last-store/sing-results.png`.

## Gates

Run with `tools/gates-mine.sh`; the logs are in `logs/gates/` for 62cd30cc6 and in `logs/gates-ad36/` for ad36dc15a, with
the codes in `exit-codes.txt`. Between the two stand #1604's two files and my last commit.

| Gate | 62cd30cc6 | ad36dc15a |
| --- | ---: | ---: |
| `git diff --check`; the INDEX check; `bin/layers.mjs` ("0 new, 0 gone, over 52 changed files"); `bin/scan-added.py` | 0, 0, 0, 0 | 0, 0, 0, 0 |
| English diff | 0 | 0 |
| Whole typecheck, root and app | 0, 0 | 0, 0 |
| ESLint over the files I changed in `src`; the app's own over its one | 0 over the one changed since | 0, 0 |
| Prettier over every file I changed but `INDEX.md` | 0 | 0 |
| Pins: 6 files, 49 tests | 0 | 0 |
| Walks: 6 files, 67 tests | 0 | 0 |
| Pins and walks with `LC_ALL=en_GB.UTF-8`: 12 files, 116 tests | 0 | 0 |
| `src/lib/i18n`: 9 files, 151 tests; the app's catalog test: 4 tests | 0, 0 | 0, 0 |
| The app's script tests over the bundle (`bundle-languages`, `assert-bundle`): 2 files, 57 tests | 0 | 0 |
| The app shell's tests by name: 5 files, 76 tests | 0 | 0 |
| The room, Mercury Sing, and the tests that read source as text or draw one of these files: 98 files, 1,342 tests | not again | **1**, below |
| `test:scripts`: 410 tests | not again | 0 |
| `vitest related` in the root, over the 28 sources I changed: 141 files, 1,704 tests | 0 over the one changed since and #1604's two files: 29 files, 332 tests | 0 |
| The same in the app: 39 files, 317 tests | not again | 0 |
| `metrics-cheap.mjs --check` | **1**, below | 1, the same |
| Builds and their asserts | store contents 0 and 0 (e6c9e7023) | the asserts over the three bundles of a04cbb9d8: 0, 0, 0 |
| `git status` after | clean | clean |

On a04cbb9d8 the gates had run as well (`logs/gates-a04c/`; the typechecks, prettier, the pins and the walks one commit
before it, since when two comments changed): the same codes, but for the related tests in the app, which ended 1
(below). The pins with the three existing tests that hold English, 9 files and 200 tests, passed on the pins' own commit
and on a04cbb9d8.

- **The one test that failed on ad36dc15a is main's, and passes alone**: `src/features/routing/useHashRouter.test.tsx`,
  "recognises the return traversal by its stamp", which waits only 20 ms (alone: 38 tests, exit 0,
  `logs/gates-ad36/use-hash-router-alone.log`). On a04cbb9d8 that one passed, and another ran out of its five seconds:
  `src/tests/tour-selectors-exist.test.ts`, "names only hooks that exist in the app" (alone: 3 tests, exit 0,
  `logs/gates-ad36/tour-selectors-alone.log`). Both are matters of a loaded machine.
- **What `vitest related` found in the app on a04cbb9d8 was mine**: the Settings walk named the three sizes as left in
  English. 1561415b1 mends it.
- **`metrics-cheap.mjs`** ends 1 only for the four counts that it does not take (`functionsOverCognitive15`,
  `cognitiveOver50`, `cycles.errors`, `cycles.circular`). I took them by hand over my files, main against mine
  (`tools/complexity-both.sh`, `tools/complexity-compare.py`, `logs/final/`): the same three functions over 15 and none
  over 50, and no import cycle more or less. One more audit warning, which no count holds: `sonarjs/no-inconsistent-returns`
  for `failedWords` in `karaoke-room-find.ts`, a `switch` that has a case for every failure, as the typecheck sees.

**Left to the pull request's own checks**: the root's whole lint and format, `metrics:check` as a whole, the app's whole
`pnpm check`, `pr:validate`, the whole vitest suite, and the Android, iOS and web builds.

## Existing tests I edited, and why

1. **`src/features/karaoke-room/KaraokeRoomStage.test.tsx`**, **`karaoke-room-find.test.ts`** and
   **`sound-stopped.test.ts`**: each took a sentence from the code it tests (`UNKNOWN_ARTIST`; `TURN_NOTES_ON` and
   `NO_SINGING`; `STOPPED_HERE`), so it would have agreed with whatever the code said. The constants are messages now,
   and the tests hold the English themselves. Changed in the pins' own commit, where they pass on the old code.
2. **`src/features/mercury-sing/mercury-sing-engine.quiet.test.ts`**: two new tests, that a song keeps to the name its
   host gives it as the language turns, and that one without a name has one in the language of the app. For the first,
   the mock of the fingerprints can say that one is still to be made.
3. **`apps/mercurypitch/scripts/bundle-languages.test.mjs`**: the thirteenth Cloud surface, and the count in the line it
   expects (12 to 13).
4. **`apps/mercurypitch/src/shell/settings/settings-pseudo.test.tsx`**: it named "Small", "Medium" and "Large" as the one
   thing left in English on the Karaoke settings, since they were the room's words. They are messages now, so nothing is
   left (1561415b1). `vitest related` in the app found it; the list of tests that I had made by hand did not.

## Decisions where the brief left a choice

1. **The guide's lines for a build without Cloud are in the plain module**, not in one of their own. The store build
   carries them unread, about 700 bytes; the other way round would be a second switch for words that are nobody's
   secret.
2. **`FIND_STATUS` keeps its name and shape, as getters.** `KaraokeFindSheet.tsx` and its test read it by status.
3. **Lines that name the device are a `select` read with `deviceNoun()`**, as parts 1 and 3 did, so a sentence can agree
   with the noun in another language. Such a line is one run of text where main had three, which moves a letter by a
   fraction of a pixel in three places.
4. **"Untitled song" stays the room's own message**, beside "Your song" (`KARAOKE_STAGE.untitled`), which the stage, and
   now the engine, call a song without a name: main says both, and the English may not change here.
5. **A song without a name keeps, in its fingerprint, the title it had in the language of that day**, and the closest songs
   are listed by the fingerprint's name, as on main. So a phone that changes its language after the finder has learned
   such a song says "Untitled song" of it among the closest, and the new language's words in the list of songs. The
   translator note says so. To mend it, the engine would read the host's row by its id; that changes what it does, so I
   left it.
6. **The guide keeps its own "Next" and "Close"**: they stand on a button as wide as the sheet, which the words' other
   slots are not.
7. **"Your song" in the engine is the stage's message.** `src/features/mercury-sing` imports from `src/components`, which
   the layering allows.
8. **Why the Sing view stopped is kept as a cause** (`microphone`, `melody`, `matching`, `match`), so the card follows the
   language and the file is no longer than it was.

## What a later part reads from mine

- **Cloud part 2** (`KaraokeImport.tsx`, `karaoke-import-queue.ts`): `KARAOKE_ROOM_CLOUD.importSong` is "Import a song", the
  heading in the guide; the button has a slot of its own, so give it a message of its own if its budget differs from 40,
  and say in both notes that they are one name. The guide quotes that button and "Separate"
  (`tapImport`, `tapSeparate`, `importSong`): when their Spanish is written, the two have to agree.
  `KARAOKE_ROOM.songsLeft({ label, value })` is the message for the name that `KaraokeStudio.tsx` still joins by hand.
- **`LYRICS_SIZE.name(size)`** for whoever draws the three sizes, through `ZEN_LYRICS_SIZE_LABELS`.
- **Shared part 3**, the built-in melodies' names: the studio's Sing view draws them in two more places, the live matches
  (`ShazamListen.tsx:1129` and 1132) and the results (`ShazamResults.tsx:116` and 117), and there with their lengths, which
  `melody-store.ts` seeds as names of their own: "Chromatic Scale", "Chromatic Scale (8 beats)", "(12 beats)" and
  "(16 beats)". A table from the English name needs those too.
- **Fixtures**: `karaoke-room.fixture.tsx` (the options, the songs, the pictures and the cards in any state),
  `karaoke-find.fixture.tsx` (the finder in any status, with a host of its own) and `karaoke-mixer.fixture.tsx` (the room
  with a mixer that says it is hosted) in `src/features/karaoke-room/`, and `sing-view.fixture.tsx` (the Sing view with a
  microphone and a matcher that answer as told) in `src/components/__tests__/`.
- **Shared part 3** again: `KaraokeRoomPicker.tsx` is on that part's list "unless Karaoke part 1 or 2 has moved it". It is
  moved. What `PremiumBackgroundPicker` draws in it is still that part's.
- **Phase 8**: the web's guide, the speech and "Open in Mixer" (above).

## Findings for the Spanish glossary

I held 64 likely words against these budgets (`tools/glossary-check.mjs`, `logs/glossary-check.log`), in the words of the
glossary where it has a row, or of a Spanish module on main. 60 fit. **The four that do not:**

| Slot | Budget | Too long | Fits |
| --- | ---: | --- | --- |
| `KARAOKE_ROOM.pinned`, `play-next` | 23, of which 18 show | "La siguiente canción sola", 25 | "Reproducción seguida", 20; "Siguiente canción sola", 22 |
| `KARAOKE_SING.results` | 32 | "Coincidencias con lo que has cantado", 36 | "Canciones que se parecen", 24 |
| `KARAOKE_ROOM_CLOUD.downloadAgain` | 16 | "Descargar otra vez" and "Volver a descargar", 18 each | "Volver a bajarla", 16; "Descargar", 9 |

To the letter or nearly: `KARAOKE_ROOM.reset` "Restablecer" (11 of 12),
`KARAOKE_SING.tryAgain` "Reintentar" (10 of 11), the three sizes "Pequeño", "Mediano", "Grande" (7 of 8). In the guide's
three small cards "acompañamiento" (14) is too long a word; "Voz y música por separado" is not.

**Words that main's Spanish already has for the same thing**, for the translator to keep to: `KARAOKE_SETTINGS.playNext`
"Seguir con la siguiente canción" (my `playNext` has the same English), `.lyrics` "Letra", `.lyricsSize` "Tamaño de la
letra"; `SING_ROOM.pickerTitle` "Tu sala", `.playAgain` "Reproducir otra vez", `.removeSong` "Quitar";
`SING_OPTIONS.allSettings` "Todos los ajustes"; `KARAOKE_STUDIO.guide` "Guía", `.view` "Vista", `.viewSing` "Cantar",
`.viewSongs` "Canciones", `.yourSongs` "Tus canciones", all five quoted by my guide; "el engranaje" for the gear
(`settings.messages.es.ts`); the glossary's `Duplicar Pantalla`, `Centro de Control`, `Archivos`, `umbral`, `pista`,
`separar`, `analizar`.

**Terms with no row**: a match (a song that fits what was sung; the two rows for "match" are other things), the five marks
of how sure the app is (Auto-accept, High, Medium, Low, Weak: they agree with a noun that English does not show),
"Stop & Match", the gear, a song without a name, the three sizes of a text, "ready to find" said of a song, and the
stage mic.

## For phase 6: numbers, dates and lists

- A percentage with its sign, made in code: the notes row (`KaraokeRoomOptions.tsx`), `KARAOKE_FIND.readying`, the music
  level ("100%"), how sure the Sing view is of a song, its threshold, and "Reset the music level to 100%", whose number is
  written in the message.
- Clocks and lengths: the finder's and the list's `m:ss` (`KaraokeFindListening.tsx:45`, `KaraokeLibrarySheet.tsx:55`), the
  Sing view's "0:00".
- Counts as plain digits: "Separating 2", "Live Matches (12 notes)", "Go to step 2", and "1 / 4" in the guide.
- "up to 12 minutes each" and the four formats, joined by "or", in `pickFromFilesText` and `bringYourOwn`.

## Notes for the next move

Two in CONVENTIONS section 9, each beside its topic: a screen that listens opens in a local build, with a WAV in place of
the microphone; and a row one field of which changes later is built again by its function, never spread. Worth knowing
beyond them:

- **Give a listener something to find.** `tools/shots-room.mjs` writes a song whose fingerprint holds the WAV's own tune
  (`tools/tune.json`, `tools/tune.wav`): the finder and the Sing view then find it, and every state after that can be
  shot. "This one?" and "Joining you." last a moment, and I could not catch them in a browser: the pins and the walks
  hold them.
- **A state that a walk reads by one of three ways passes over the other two.** A line that code says in several cases
  (`willReady`, `turnNotesOn`, `noSinging`) needs a state for each: the mutants find which.
- **Compare a screen that listens by its words.** `tools/compare-words.py <main> <mine> mask` leaves the numbers out.

## What is left for the next part

Nothing of this part's files that a phone draws. With it **phase 4c is whole** (parts 1, 2 and 3). Phase 5 has the import
(`KaraokeImport.tsx`, `karaoke-import-queue.ts`, Cloud part 2, at work now) and the studio's joined row; phase 6 the
numbers above; phase 8 the web's guide, the speech, and "Open in Mixer". And the Spanish of these six modules.

## Noticed and left alone

**On a phone, the same on main:**

- **The closed list "Beside the gear" cuts two of its own English choices** ("Notes over the lyrics", 118 px, and "The next
  song by itself", 130 px, in 108).
- **With the threshold open, "Import a song instead" is out of sight** behind the tab bar until the view is scrolled
  (`shots/main-store/sing-threshold.png`).

**The English, kept word for word** (for the next pass over the copy):

- **"Please allow mic access in your browser settings"** is wrong in the app, where there is no browser: you said that you
  will mend it.
- "Open {song} in stem mixer", a tip, and "stems" on a box: a phone has no stem mixer.
- "Too long for this phone to find" says "phone" on an iPad as well.
- One thing said two ways: "Stop & Match" with "Stop and match" to a screen reader, "Try Again" with "Try again";
  "Untitled song" and "Your song" for a song without a name; "our server" in the guide and "Our servers" in the import's
  sheets.
- "Live Matches (1 notes)" at one note. The message is a `plural` with one form, so another language can say it right.
- "extracted melody", "Candidates are ranked by how closely the melody lines up": the guide speaks like an engineer
  there.
- A song's name in the results keeps its file's ending ("Paper Islands.mp3"), where the room drops it.

## Housekeeping

Ports 5495 to 5499 are free: my previews are stopped, by their PIDs. My folder holds 1.7 GB: six bundles (`bundles/look-*`
are an early head's), the pictures, and copies of the tree for the pins and the mutants (`tmp/pins`, `tmp/pins-src`,
`tmp/tree`, `tmp/cx-main`, `tmp/cx-head`), which are plain copies, not git worktrees; all of it can go once the branch is
merged. I touched no other worktree, installed nothing beyond the worktree's own `pnpm install`, started no agent, and
pushed nothing.
