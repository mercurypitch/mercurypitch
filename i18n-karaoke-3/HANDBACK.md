# Phase 4c, karaoke part 3: the studio, with its songs, groups and playlists: hand-back

Branch `feat/native-v1-i18n-karaoke-3`, worktree `/home/user/wt/i18n-karaoke-3`, rebased onto origin/main
**a91577d0f** (#1594). Head **713af0447**, ten commits, aetheris007 author and committer of each, no trailers, nothing
pushed. The working tree is clean.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-karaoke-3/`. In the logs and the pictures `base1` is main at db01a7400 and
`base2` main at be76fa109 (the shared builds), `mine1` a build of an early head (deleted since), `head-*` the builds of
5354837cc, and `final-*` those of the head. **5354837cc is the same change over the main before it** (be76fa109): I
rebased once more after the pictures, over #1592 to #1594, which touch no file of mine but `docs/agent/INDEX.md`, and
what the branch changes outside `docs/agent` is the same to the byte before and after (`tmp/patch-before.sha`). The one
commit since (713af0447) adds a state to a walk. Logs from before that rebase name the commits by their old ids:
156c0f2bc is 994e91181 (the pins), d201db4a7 is 91d7b74a6, 5354837cc is 44daf8f58.

**Where it stands.** The English of this part's 13 files is on the language layer: 153 messages, 171 strings, in five new
modules, and a phone shows and says what it did before. Every gate that I was to run is green on the head, but for two
that end 1 by what they are: the English diff, for four strings that the pins hold, and the cheap metrics, for the counts
that they do not take. One test of main's failed once beside 570 that passed, and passes alone ("Gates"). The pull
request can be opened from it.

**Main has moved by one commit since: 536d45881 (#1595), at 14:29, while my last gate ran.** I did not rebase again, so
the head is the one that every gate ran on. In a scratch clone I did: `docs/agent/CONVENTIONS.md` is the only file that
both changed, nothing conflicts, `INDEX.md` included, my change outside `docs/agent` stays the same to the byte, and on
that tree the INDEX check, the layers, the pins, the walks and `src/lib/i18n` pass (274 tests) and the English diff says
the same (`logs/rehearsal/`). `bin/rebase-main` brings the branch there.

**Things to know first**

1. **The Spanish has nothing to follow.** No key was added to, changed in or removed from a module that was on
   main. The five modules are new: `KARAOKE_STUDIO`, `KARAOKE_SONG_CARD`, `KARAOKE_STUDIO_CLOUD`, `KARAOKE_PLAYLISTS`
   and `CONFIRM_DIALOG`; 153 messages, 171 English strings.
2. **A new Cloud surface.** `i18n:karaoke-studio-cloud` is filed under `carriedWith('KARAOKE_IMPORT')` in
   `apps/mercurypitch/scripts/assert-bundle.mjs`, and `bundle-languages.test.mjs` counts eight surfaces. The branch
   `i18n-cloud-1` adds four of its own to the same two files: whoever merges second keeps every entry and writes
   **12** (below, "What a later part reads from mine").
3. **"Waiting to be sent" is in the plain song-card module, not the Cloud one**, though the plan marks it Cloud: every
   native build draws it today, and an existing test holds it with Cloud off (decision 1).
4. **Seven of my budgets were too long by a character or two until I drew them** in the built app at their full length,
   in English and in Spanish (`tools/hold-mine.mjs`). CONVENTIONS section 9 says so now.
5. **15 of the 43 pictures differ from main's by a letter or two, and none does once the line is cut where main cut it.**
   A count and its noun were three runs of text, and are two in a message ("Screenshots").
6. **"All songs deleted" is not to be seen on a phone**, on main as here: the notice stands behind the tab bar ("Noticed
   and left alone", with the guide's Next button, which is there too).

## Commits, oldest first

| Commit | What |
| --- | --- |
| 994e91181 | test(i18n): Pin the English of the karaoke studio, its songs, groups and playlists |
| 45d43ded9 | feat(i18n): Move the confirm dialog's own words to messages |
| f5cfd4c56 | feat(i18n): Move the karaoke studio, its songs and its groups to messages |
| ceef39757 | feat(i18n): Move a song's card in the karaoke studio to messages |
| 6d76c5242 | feat(i18n): Move the karaoke playlists to messages |
| 367bad6db | test(i18n): Walk the karaoke studio in the pseudo-language |
| b4f7c968b | feat(i18n): Give the karaoke studio's tight slots their budgets |
| 91d7b74a6 | refactor(i18n): Keep the karaoke studio's counts the runs of text they were |
| 44daf8f58 | docs(agent): Note a drawn budget, a file mostly the website's and a default name |
| 713af0447 | test(i18n): Walk the studio's bar with a group that is gone |

## What moved, file by file

| Module | Messages | Strings |
| --- | ---: | ---: |
| `src/components/karaoke-studio.messages.ts` (`KARAOKE_STUDIO`, `i18n:karaoke-studio`) | 42 | 48 |
| `src/lib/karaoke-song-card.messages.ts` (`KARAOKE_SONG_CARD`, `i18n:karaoke-song-card`) | 53 | 64 |
| `src/lib/karaoke-studio.cloud.messages.ts` (`KARAOKE_STUDIO_CLOUD`, `i18n:karaoke-studio-cloud`) | 7 | 7 |
| `src/components/karaoke-playlists.messages.ts` (`KARAOKE_PLAYLISTS`, `i18n:karaoke-playlists`) | 48 | 49 |
| `src/components/confirm-dialog.messages.ts` (`CONFIRM_DIALOG`, `i18n:confirm-dialog`) | 3 | 3 |

(A plural's forms and a select's cases counted one by one: `tools/count-messages.mjs`, `logs/count-messages.log`.)

- **`KaraokeStudio.tsx`** (259 to 272 lines): the bar over the songs (the group's name, "All songs" where none is
  chosen), the options (the view, the guide, the settings), the groups' sheet, and the notice for a song that cannot
  be sung. The table of views is built once, so its labels are getters. `STUDIO_CANNOT_SING`, which a test imported,
  is gone: the message is `KARAOKE_STUDIO.cannotSing`, and the test holds the sentence itself.
- **`UvrPanel.tsx`** (3,691 lines, as before): what a phone draws of it, which is the heading over the songs, the
  search with its count, the row's names and tips, "No songs yet", and the question before every song is deleted. The
  rest of the file is the website's and stays (below).
- **`UvrSessionResult.tsx`** (1,072 to 1,069): the card of a song: how far it is, its origin, sizes, the group, the
  stems with their tips and what became of a file chosen by hand, the buttons, the menu, and the question before it
  is deleted. `SessionGroupTabs.tsx` (268 to 266): the row of groups, their menu and the notice. `GroupDeleteConfirmDialog.tsx`
  (40 to 48): the group's question.
- **`UvrLibraryElsewhere.tsx`** (117 to 115): the heading and the line over the songs that only the singer's other
  devices hold, and the marks beside each.
- **`uvr-session-recovery.ts`** (111 to 120): the card of a song whose split was cut off. What an app without Cloud
  says is in the song-card module; what offers the separation again is in the Cloud module, read only behind
  `IS_NATIVE_BUILD && !KARAOKE_IMPORT` in the body of each function (CONVENTIONS section 9). `uvr-delete.ts` (25 to
  23): the notice when a song did not go whole.
- **`KaraokePlaylistGallery.tsx`** (339 to 340), **`KaraokePlaylistEditor.tsx`** (606 to 626),
  **`karaoke-playlist-titles.ts`** (37 to 36) and **`karaoke-playlist-runner.ts`** (140 to 141): the playlists over the
  songs, their cards, the editor, the button that starts one, and the notice for a song that is gone.
- **`ConfirmDialog.tsx`** (239 to 244): its two default labels and "Type ... to confirm". The phrase the singer types
  is the caller's data. `DeleteAccountRow.tsx` and `VoiceHistoryPage.tsx` pass one ('delete'), which must come in the
  app's language when those screens move.
- **`karaoke-studio-lines.ts`** (new, 28 lines): the four lines of `UvrPanel` and `UvrLibraryElsewhere` that take a
  count or the device in hand, so `UvrPanel` is no longer than it was. A count is drawn with `withSlots` beside its
  words, as the base drew it.

### Left in English, on purpose

`tools/left-in-english.mjs` lists every literal of the files that reads as English (`logs/left-in-english.log` and
`logs/left-in-english-uvrpanel.log`). What is left:

- **Only the website draws it**, so it waits for phase 8:
  - in `UvrPanel.tsx` everything but the moved lines: the upload and processing pages, the web's list and its
    dialogs, "Saving stems…" (1464), "Guide", "Settings", "Sing" (2376, 2389, 2444), "Indexing for Mercury Sing..."
    (2985), the web's "Cancel" (3268, 3553) and the separation's sentences. "Processing Audio" and "Back to Upload"
    must stay as they are written: `assert-bundle.mjs` (`SONG_PAGES`) looks for them in the app's bundle by their
    text, and a messages module would bring them in.
  - in `UvrSessionResult.tsx`: "Copy share link", "Link copied to clipboard!", "Link copied!", "Waiting to start",
    "Cloud Server", "GPU (WebGPU)", "CPU (WASM)", "Compact copy" and its tip (no native song can be one), "View
    Results", "View Progress", `PlayAlongSelect` with its name ("Choose what you perform in ..."), and the web's
    question before a song is deleted ("Delete Session").
  - in `uvr-session-recovery.ts`: "Checking original upload", "Original upload unavailable" and their lines.
  - in `UvrLibraryElsewhere.tsx`: the web's sentence. In the playlists: exporting, "Start this playlist here in the
    studio", "Start playlist", Karaoke Night's title, and the editor's reorder, shuffle and round-robin controls and
    its vocal level.
- **No screen draws it on a phone**: "Song deleted" and "Session deleted" (`UvrSessionResult.tsx`): the card goes at
  once, and no notice follows (`tmp/toast.json`, from a throwaway test); "Idle" (a card without a session); "Removes
  its stems from this device" (a menu with one row is drawn as one button, by its label only); a status "uploading"
  that nothing sets.
- **Data**: "Unknown" (a song without a name), "Examples" (the group of the example songs, which the code finds by
  that name), the example songs' credit ("Music: ... by Josh Woodward · CC BY 4.0", from their manifest, in
  `ExampleCredit.tsx`), what a server's or a split's failure said (`session.error`, "Interrupted: the app was reloaded
  while this was processing." among them, in `uvr-store.ts`), file names, the session's id under Show more, and
  `${name} (${n})` for a group in the editor's list.
- **Another part's**: `` `${songs().label}: ${songs().value}` `` in `KaraokeStudio.tsx` joins Cloud's own words from
  `karaoke-songs.ts` (phase 5); "Finalizing hit a storage issue. ..." (`UvrPanel.tsx`), which a server job taken up
  again could raise on a phone.
- **For phase 6**: sizes ("17 MB", "0 Bytes"), times, percentages, the date and time a song was made.

## Pin tests (commit 994e91181, untouched since)

Seven files, 73 tests. Run in a copy of the pins' own commit, before any English moved, and on the head in the
worktree: 7 files and 73 tests passed on both, exit 0 (`logs/pins-before-after.log`). The files and their fixtures are
the same to the byte on both (`git diff 994e91181 HEAD` over them is empty).

| File | Tests | Holds |
| --- | ---: | --- |
| `src/components/__tests__/song-card-english.test.tsx` | 19 | a song's card in every state a phone shows, its stems and their tips, what became of a file chosen by hand, its group, a song left unfinished with Cloud and without, and the question before it goes, on each device |
| `src/components/__tests__/karaoke-playlists-english.test.tsx` | 11 | the playlists' cards, a new one, the question before one goes, the editor in both layouts and closed, and a song of a playlist that is gone |
| `src/components/__tests__/studio-songs-english.test.tsx` | 12 | the list over the songs, the search, deleting every song on each device, the guide, and the other devices' songs |
| `src/components/__tests__/song-groups-english.test.tsx` | 6 | the row of groups, a held one, a new one, a deletion that failed, and the group's question for no song, one, and twelve |
| `src/features/karaoke-room/karaoke-studio-english.test.tsx` | 4 | the bar over the songs, the groups' sheet, the options, and the notice for a song that cannot be sung |
| `src/components/__tests__/confirm-dialog-english.test.tsx` | 3 | the dialog's own answers, and the word to type |
| `src/features/karaoke-room/KaraokeStudio.test.tsx` | 18 | the existing test of the studio, which now holds its one sentence itself (below) |

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` on the head: **exit 1, for four strings only at the head**
(`logs/gates/english-diff.log`); none is only at the fork. At the fork they are one template of two slots,
`` `${stemType === 'vocal' ? 'Vocal' : 'Instrumental'} ${had ? 'replaced' : 'added'}` `` (`UvrSessionResult.tsx:124`),
which has no word of its own to compare. The head says each whole:

| Only at the head (`src/lib/karaoke-song-card.messages.ts`) | Line | Pin |
| --- | ---: | --- |
| "Vocal replaced" | 118 | `song-card-english.test.tsx:271` |
| "Instrumental replaced" | 119 | `song-card-english.test.tsx:272` |
| "Vocal added" | 122 | `song-card-english.test.tsx:273` |
| "Instrumental added" | 123 | `song-card-english.test.tsx:274` |

**It passed one phrase by the one or two word rule:** "Instrumental" (`UvrSessionResult.tsx:124` at the fork), held in "No
completed sessions with Vocal or Instrumental audio are ready to export.". The four pins above hold it as the app
draws it.

It lists strings built with values, all of which read the same once drawn. `tools/pins-for-diff.mjs` matches each with
the pins' lines (`logs/pins-for-diff.log`; "NO PIN" there means the pin holds the words with the icon's space before
them, as below):

| Only at the fork | Only at the head | Pin |
| --- | --- | --- |
| `{} This cannot be undone.` (`GroupDeleteConfirmDialog.tsx:34`), "1 song and its saved stems will be permanently deleted." (24) | `{} song and its saved stems will be permanently deleted.` (`karaoke-studio.messages.ts:106`), then "This cannot be undone." | `song-groups-english.test.tsx:115`, 121 and 127: the empty group, one song, twelve |
| `{} {} on your other devices` (`UvrLibraryElsewhere.tsx:78`) | `{} song on your other devices`, `{} songs on your other devices` (120, 121) | `studio-songs-english.test.tsx:158`, 161 |
| `Their audio is not on {}, so they play only where they were separated.` (84) | the sentence for this phone, this iPad and this tablet (125 to 128) | `studio-songs-english.test.tsx:162`, 180 |
| `Everything you imported leaves {}. The example songs stay in the Karaoke room. This cannot be undone.` (`UvrPanel.tsx:3582`) | the same, for each device (77 to 80) | `studio-songs-english.test.tsx:117` |
| `It leaves {}, with everything made from it. This cannot be undone.` (`UvrSessionResult.tsx:1033`) | the same, for each device (`karaoke-song-card.messages.ts` 149 to 152) | `song-card-english.test.tsx:410` |
| `Failed to update {}` (128) | "Failed to update vocal", "Failed to update instrumental" (126, 127) | `song-card-english.test.tsx:278`, 279 |
| `Finishing up… {}%, still working` (501), `Processing... {}%` | the same with the percent sign in the value (41, 42) | `song-card-english.test.tsx:107` to 110 |
| `{}Mercury Sing` (711), `{} Sing in the Karaoke room` (956), `{}Add songs & groups` (`KaraokePlaylistEditor.tsx:448`), `Karaoke Playlists{}` (`KaraokePlaylistGallery.tsx:97`), `{} Create playlist` (129), `{} Delete group & sessions` (`SessionGroupTabs.tsx:202`) | none: the words are the same static strings; what stood beside them is an icon or a count | `song-card-english.test.tsx:163`, 205, 219, 228; `karaoke-playlists-english.test.tsx:77`, 105, 148; `song-groups-english.test.tsx:68` |

It also lists nine strings written another number of times, each a word that several places had and now read from one
message, or a word two modules have each for its own slot: "Delete", "Rename", "Delete group", "Create another
playlist", "Guide", "Vocal", "Group", "All songs", "Studio options".

## Pseudo-language walks (commit 367bad6db, and one state more in 713af0447)

Four files, 50 tests: the studio with the real `UvrPanel` in it (`karaoke-studio-pseudo.test.tsx`, over the whole of
`document.body`, since the sheets and the menus hang there), a song's card, the playlists, and the dialog. Each opens a
state in English, changes to the pseudo-language with the screen open, and reads it again for a plain letter. The
studio's, the card's and the playlists' each end with a test that every message of their module has been read
(`neverAsked`), on a phone, an iPad and an Android tablet where a message differs by device. What stays plain is named
in the walk: file names, group and singer names, the session's id under Show more, sizes, and the day and time a song
was made.

**The walks can fail.** `tools/walk-mutants.mjs` puts one message at a time back into the code as plain English, at
each of the 163 places that read one, in a copy of the tree, and runs that file's walk. **Every place is noticed**
(`logs/walk-mutants-*.log`, summed by `tools/mutants-union.py`). One was not at first: "All songs" where the chosen group
is gone (`KaraokeStudio.tsx:104`), which no state drew. 713af0447 adds the state, and on the head it is noticed
(`logs/walk-mutants-3-KaraokeStudio-104.log`).

## Budgets, and how they were measured (commit b4f7c968b)

87 of the 153 messages have one; the rest wrap, are said once in a notice, or stand only on a tip or in a screen
reader. Characters as written, placeholders included, measured in a store-contents build at 390 by 844: a slot's width
over the wider of an English and a Spanish sample's average advance in its own font. The comment over each `BUDGETS` has
the font, the width and what the placeholders add back, and two texts on one row split it. `npx vitest run src/lib/i18n`
holds the English to them.

Then every budget was drawn at its full length in the slot itself, once with English letters and once with Spanish, with
the other texts of its row at the length of theirs (`tools/hold-mine.mjs`, in the store build of 5354837cc:
`logs/hold-final.log`, and `logs/hold-final-picked.log` for `addingInto`, whose line the first run filled only in part):
each stands on its line, uncut, with nothing pushed out of its box. Seven had to come down for that: `allSongs` 24 to 23,
`viewSing` and `viewSongs` 24 to 22, `groupName` 14 to 13, `hasLyrics` 7 to 6, `singInRoom` 27 to 26, `addTitle` 28 to 27.
To know about:

- **`start` is 39**, the English's own length: the rule gives 38, but the English stands in 275.8 of its 286.8 px.
- **`vocal`, `instrumental`, `midi`** (8, 8, 4) are what three pills hold in one row beside two times. An indexed song's
  "Mercury Sing" mark sends the last pill to a second row anyway, in English too.
- **`processing` and `finishing`** count `{percent}` as written (9 characters) and draw 4, so they have 5 back.
- **No budget**: the questions, which wrap; the notices; the empty lines; the heading over the other devices' songs.

## Builds, chunk lists, sizes

Store contents, all contents and without Cloud, each with `assert-bundle.mjs`: every build and every assert exit 0 on this
head (`logs/native/final-{store,all,nocloud}-{build,assert}.log`), as on 5354837cc before the rebase (`head-*`). Main's
side is the shared `base/a91577d0f/{store,all,nocloud}`. **The Android, iOS and web builds are the pull request's.**

| Bytes | main | this branch | |
| --- | ---: | ---: | ---: |
| **Native main chunk**, store contents | 4,602,198 | 4,609,238 | +7,040 |
| Native main chunk, all contents | 4,609,185 | 4,616,219 | +7,034 |
| Native main chunk, without Cloud | 4,531,974 | 4,538,738 | +6,764 |
| All JavaScript and CSS, store contents | 15,853,834 | 15,861,012 | +7,178 |
| All JavaScript and CSS, all contents | 16,111,105 | 16,118,283 | +7,178 |
| All JavaScript and CSS, without Cloud | 15,740,509 | 15,747,408 | +6,899 |

The same files on both sides, none new, none gone: 664, 668 and 659 (`logs/chunks-final-{store,all,nocloud}.log`). Beside
the main chunk `KaraokeStudio.js` is 137 bytes longer, and a few others differ by 5 or 6, a name that the minifier chose.
All five modules are in the main chunk, where `UvrPanel.tsx` and what it draws were already; `KaraokeStudio.js` reads the
studio's from there. **Without Cloud, `i18n:karaoke-studio-cloud` is gone and none of its seven sentences is in the
bundle**; the three plain ones and "Waiting to be sent" are.

**I made no web build, and expect no ceiling to move** (`tools/static-graph.mjs`, `logs/static-graph.log`, over the import
graph of every page of the site; main's figures are the shared web build of a91577d0f). The website's own app carries
these files at its first paint, as it did their words: 4,547 KB of 5,400. Of the other pages only Guitar Night loads one,
`ConfirmDialog.tsx` with its three words: 1,478 KB of 1,800.

**Drum Night stands at 527,599 of its 528,000 bytes on main, 401 left**, so its figure on the pull request is the one to
read. It loads none of my files, and the `i18n` chunk that it does load already exports every function they use there
(`defineCopy`, `plural`, `select`, `slots`, `withSlots`), so that chunk does not grow.

## Screenshots

`tools/shots-mine.mjs` drives the built app at 390 by 844 through 43 pictures: a library of seven songs, two groups and
two playlists written into the phone's own database (`MercuryPitchDB`) from a page of the build, then the studio, a
screen at a time, its search, its options and guide, the Sing view, the groups (held, named, deleted), deleting every
song, the other devices' songs, a card open with its menus, a song's question, and the playlists' editor in each of its
layouts. It writes the words of each beside the picture. Its clock and its chance are fixed, so two runs give the same
pictures: main at db01a7400 and at be76fa109 are the same in all 43.

- **Main's store build against mine** (`logs/compare-shots.log`): 28 of 43 identical pixel for pixel. The other 15 differ
  in three lines alone, whose words are the same (`logs/compare-words.log`): "1 song" under a playlist and "3 songs on
  your other devices", in a letter or two (76 to 301 pixels), and "It leaves this phone, with everything made from it."
  (189). The code before the move drew these in more runs of text than a message has: the count, a space and the noun
  apart, and the device's name on its own. **Cut into the same runs in the page, for the length of each picture, all 43
  are identical** (`CUT=1`), in the build of 5354837cc (`logs/compare-shots-cut.log`) and again in the head's own
  (`logs/compare-shots-final-cut.log`). So nothing but where a run starts differs.
- Nothing in the console in any run, and no other host was asked for.
- **In the pseudo-language**, in my build with all contents (`shots/pseudo`): no word of this part stands in plain
  English. What the log lists as plain is other parts' ("Songs from Files: ...", the import's, phase 5; the guide's and
  the Sing view's, part 2), found by the same words (`logs/pseudo-mine.log`).
- **137 of the 171 strings are in one of those pictures.** The 34 that are not are listed at the end of that log: the
  other devices' forms of the four sentences that name one (iPad and tablet), a song still being split ("Processing...",
  "Finishing up…", "Saving stems…", "Looking for the original"), which the app marks as interrupted when it starts, so
  that no seeded library shows one, the notices of a change that did not land, a file chosen by hand, and the store
  build's words with Cloud off. The pins and the walks hold them all.

To look at: `shots/mine2/songs-01.png`, `card-more.png`, `elsewhere.png`, `song-delete.png`, `playlist-editor-01.png`,
`groups.png`, and the same names in `shots/pseudo`.

## Gates

Run with `tools/gates3.sh`; each gate's log is in `logs/gates/` for the head and in `logs/gates-be76/` for 5354837cc, with
the codes in `exit-codes.txt`.

| Gate | 713af0447 | 5354837cc |
| --- | ---: | ---: |
| `git diff --check`; the INDEX check; `bin/layers.mjs` ("0 new, 0 gone, over 38 changed files") | 0, 0, 0 | 0, 0, 0 |
| `bin/scan-added.py` (8 lines with "cancelled": the status's id and the English that was there) | 0 | 0 |
| Whole typecheck, root and app | 0, 0 | 0, 0 |
| ESLint and prettier over the files I changed | 0, 0 | 0, 0 |
| Pins, on their own commit and on the head: 7 files, 73 tests each | 0, 0 | 0, 0 |
| Walks: 4 files, 50 tests | 0 | 0 (49 tests) |
| Pins and walks with `LC_ALL=en_GB.UTF-8`: 11 files, 123 tests | 0 | 0 (122 tests) |
| `src/lib/i18n`: 9 files, 151 tests; the app's catalog test: 4 tests | 0, 0 | 0, 0 |
| The tests that read source as text or draw one of these files by name: 44 files, 571 tests | **1**, below | not run to its end |
| The app shell's walk and its screens' routes: 2 files, 37 tests | 0 | not run |
| The app's script tests over the bundle (`bundle-languages`, `assert-bundle`): 57 tests | 0 | 0 |
| `test:scripts`: 410 tests | 0 | 0 |
| `vitest related` over the 19 source files I changed: 140 files, 1,691 tests | 0 | not run to its end |
| English diff | **1**, the four strings above | 1, the same |
| `metrics-cheap.mjs --check` | **1**, below | 1, the same |
| Builds and their asserts: store, all contents, without Cloud | 0 | 0 |
| `git status` after | clean | clean |

- **The one test that failed is not mine**: `src/features/routing/useHashRouter.test.tsx`, "recognises the return traversal by
  its stamp". Alone it passes, three runs of three, 38 tests each (`logs/gates/hash-router-alone.log`). It waits for a hash
  that is there already, then 20 ms for the browser to go back, and this machine was slower than that ("Noticed").
- **`metrics-cheap.mjs`** ends 1 only for the four counts that it does not take (`functionsOverCognitive15`,
  `cognitiveOver50`, `cycles.errors`, `cycles.circular`). I took them by hand over my files, main against mine
  (`tools/complexity-both.sh`, `logs/complexity-both.txt`): the same seven functions over 15, the same count of every rule,
  and no import cycle more or less.

**Left to the pull request's own checks**: the root's whole lint and format, `metrics:check` as a whole, the app's whole
`pnpm check`, `pr:validate`, the whole vitest suite, and the Android, iOS and web builds.

## Existing tests I edited, and why

1. **`src/features/karaoke-room/KaraokeStudio.test.tsx`**: it imported the sentence for a song that cannot be sung from
   the studio (`STUDIO_CANNOT_SING`), which would have made the test agree with whatever the code said. The constant is a
   message now, and the test holds the sentence: 'This song is missing its vocal or its music, so the room cannot play
   it.' No other line of it changed, and it is one of the pins.
2. **`apps/mercurypitch/scripts/bundle-languages.test.mjs`**: the eighth Cloud surface, and the count in the line it
   expects (7 to 8).

## Decisions where the brief left a choice

1. **"Waiting to be sent" is a plain message** (`KARAOKE_SONG_CARD.waiting`), though the plan marks it "Cloud". Every
   native build draws it, with or without Cloud (the song waits for the import, or was left waiting), an existing test
   holds it with Cloud off, and it is none of the words the CLOUD OFF scan looks for.
2. **What a song left half way says is split between the plain module and the Cloud one** by what the build can do: with
   Cloud off it offers the deletion alone ("Not finished", "Delete this card.", "Interrupted before completion"), and
   those three are in the song-card module, so the store build carries them as well, unread. The switch is tested in the
   body of each of the two functions, as CONVENTIONS section 9 asks; that the Cloud module falls away is proven by the
   build without Cloud, and by CLOUD_OFF's scan of it.
3. **Each module has its own "Cancel", "Delete" and "Rename"** (the dialog, a card, the studio, the playlists): no shared
   module has them on main, and each stands in a slot of its own. "Delete" beside a trash can is 20 characters wide in
   the song's question and the dialog's; a playlist's row has its own tip.
4. **Lines with a count or a name are drawn with `withSlots`**, so a count stays a run of text of its own. The two of
   `UvrPanel`, which may not grow, and the two of `UvrLibraryElsewhere` are functions in `karaoke-studio-lines.ts`.
5. **The device words are a `select` read with `deviceNoun()`** (`phone`, `iPad`, `tablet`), so a sentence can agree with
   the noun in another language, rather than `thisDeviceLower()` in a slot.
6. **"New Playlist" is a message, "Unknown" and "Examples" stay data**, as the plan's answers say. The note over
   `newName` says it is saved in the language of the day it was made.
7. **The notice "All songs deleted" is a boolean signal now** and reads its words where it is drawn, so it follows a
   change of language while it is up. That moved a condition into `UvrPanel`'s JSX: its cognitive complexity is 34, 33
   before; the count of functions over 15 is the same (seven in these files on both sides).
8. **`pillTip` in `UvrSessionResult.tsx`** says once what three stems' tips said each, and the file is three lines shorter.

## What a later part reads from mine

- **Part 2** (`ShazamResults.tsx`): `KARAOKE_SONG_CARD.example`, `.yourSong` and `.singInRoom`, the same words on its rows.
- **Phase 5** (`karaoke-songs.ts`, the import): `KaraokeStudio.tsx` joins `songs().label` and `songs().value` in a
  template of its own; make it one message when those words move. The branch `i18n-cloud-1` has them now.
- **Whoever moves `DeleteAccountRow.tsx` and `VoiceHistoryPage.tsx`**: `CONFIRM_DIALOG.typePhrase` draws the phrase they
  pass ("delete"), which the singer must type in the app's language.
- **`karaoke-studio-lines.ts`** and the fixtures `song-card.fixture.tsx`, `studio-songs.fixture.tsx` and
  `karaoke-playlists.fixture.tsx` (`src/components/__tests__/`), which seed a card, the panel and the editor in any state.
- **`i18n-cloud-1` and this branch both add Cloud surfaces.** `assert-bundle.mjs` merges by itself. In
  `bundle-languages.test.mjs` git stops at two places (`git merge-tree`, with that branch as of 14:10): keep both entries,
  `src/lib/free-taste...` before `src/lib/karaoke-studio...`, and write **12 surfaces** in the line it expects. The INDEX
  is written again, as ever. `i18n-shared-4`, `english-copy-2` and `phone-layouts` do not conflict with this one.

## Findings for the Spanish glossary

I held 115 likely words against these budgets (`tools/glossary-check.mjs`, `logs/glossary-check.log`), in the words of
the glossary on main (`docs/i18n/glossary-es.md`) where it has a row, or of a Spanish module there. 107 fit. **The eight
that do not:**

| Slot | Budget | Too long | Fits |
| --- | ---: | --- | --- |
| `KARAOKE_STUDIO.groupName` | 13 | "Nombre del grupo", 16 | "Nombre" |
| `KARAOKE_STUDIO.standardCopy` | 29 | "copia sincronizada, calidad estándar", 36 | "copia de calidad estándar" |
| `KARAOKE_STUDIO.highCopy` | 29 | "copia sincronizada, alta calidad", 32 | "copia de alta calidad" |
| `KARAOKE_SONG_CARD.vocal` | 8 | "Voz original", 12 | "Voz" |
| `KARAOKE_SONG_CARD.instrumental` | 8 | "Instrumental", 12, what `song-reading.messages.es.ts` calls this stem; "Acompañamiento", 14 | "Inst.", as in English |
| `KARAOKE_PLAYLISTS.pickHint` | 50 | "consejo: toca un grupo de arriba para añadirle canciones", 56 | the same without "consejo:", 47 |
| `KARAOKE_PLAYLISTS.start` | 39 | "Cantar la primera canción en la sala Karaoke", 44 | "Cantar la primera canción en Karaoke", 36 |

"{n} canciones en tus otros dispositivos" fits the heading, which wraps anyway. `KARAOKE_SONG_CARD.vocal` and
`.instrumental` stand in a row of three with two times: the glossary's words for a song's parts need a short form
there.

**Terms these files repeat that have no row.** Three have a word on main already: a playlist (`lista`, in "Listas
creadas", `progress-record.messages.es.ts`), a group of songs (`grupo`, `sync-devices.messages.es.ts`) and the
instrumental stem (`la instrumental`, `song-reading.messages.es.ts`). None has one for: rename; a list as dropdowns or as
pills; detailed and compact, of a view; to index a stem for Mercury Sing; Mix, as a button (there is only `mezclador`, the
mixer); guide, as a screen's; view, as an option's; and a song's statuses (waiting to be sent, processing, finishing up,
interrupted, cancelled, failed).

## For phase 6: numbers, dates and lists

- A percentage inside a line: `processing`, `finishing` (`{percent}` is "40%", made in `UvrSessionResult.tsx`).
- Sizes with their unit: `formatFileSize` ("17 MB", "0 Bytes"), `UvrLibraryElsewhere.tsx` ("13 MB"); the size's tip
  joins its parts with " · ".
- The day and the time a song was made: `toLocaleDateString` and `toLocaleTimeString`, "12/17/2026 12:00 PM"; how long a
  split took ("184s"); durations ("3:05").
- A group in the editor's list: `${name} (${n})`.
- Counts are plain digits everywhere.

## Notes for the next move

Five in CONVENTIONS section 9, each beside its topic: draw a budget at its length before you write it down; in a file
that is nearly all the website's, walk the native screen with the real file in it; clear `localStorage` between a walk's
states; a default name is a message the record keeps as text; and a screen over the phone's own library opens in a
local build with rows written into its database. Worth knowing beyond them:

- **Seed the database, not the store.** `tools/studio-lib.mjs` writes songs, their files, groups, playlists and
  fingerprints into `MercuryPitchDB`, and answers the account's API in the browser with 404, so no notice about the
  network stands over a picture.
- **A count and its noun are three runs of text in JSX** (`{n}{' '}{n === 1 ? 'song' : 'songs'}`) and two in a message. The
  letter after the join moves a fraction of a pixel. Cut the line in the page as it was (`CUT=1` in
  `tools/shots-mine.mjs`) and compare again: what is still different is real.
- **Pixels that look the same may not be.** A picture of a notice behind the tab bar taught me that `all-deleted.png`
  shows almost nothing of it (below).
- `tools/walk-mutants.mjs` compares two copies of the tree with each other, so the worktree can go on while it runs.
- The app's `scripts/*.test.mjs` are vitest tests: `node --test` cannot load them.

## What is left for the next part

Nothing of this part's 13 files that a phone draws. Of phase 4c **part 2 is left**: the room itself with its options and
its library, finding a song by singing, the studio's Sing view (`ShazamListen.tsx`, `ShazamResults.tsx`) and the guide
(`UvrGuide.tsx`). Phase 5 has the import and Cloud's words (`karaoke-songs.ts`, `CloudOffer.tsx`, on their way in
`i18n-cloud-1`), phase 6 the numbers, sizes and dates, and phase 8 the website's song pages in `UvrPanel.tsx` with the
other web-only words above.

## Noticed and left alone

**On a phone, under the tab bar** (the same on main; the branch `phone-layouts` mends others of this kind):

- **"All songs deleted" is not to be seen.** The notice stands at `bottom: 1.5rem` (`.history-toast`, `uvr.css:1789`), behind
  the tab bar, for its whole two and a half seconds (`shots/base2/all-deleted.png`). The list goes empty, and that is all a
  singer sees.
- **The guide's Next button is under the tab bar** (`shots/base2/guide.png`). Below 768 px the guide is a sheet as tall as
  the screen, with room at its foot for the home indicator alone (`.guide-container`, `uvr.css:811`). The arrow at the
  top still turns the page.

**Behavior, the same on main:**

- **"Delete all" takes the example songs off the studio's list too**, though the question says they stay in the Karaoke
  room. They do stay there, but the studio then says "No songs yet" (`shots/base2/all-deleted.png`), and they do not come back
  to it until the app starts again.
- **A playlist counts songs that are gone.** After every song is deleted both playlists still say "1 song"
  (`shots/base2/all-deleted.png`), and starting one whose song is gone says "Karaoke: song unavailable, skipping…" and
  nothing more (`shots/base2/song-gone-notice.png`).
- **A playlist whose first song has no stems opens the room**, which then says the song is no longer on the phone.
- **A group without songs shows nothing at all** under the heading: no line says that it is empty.

**Layout, the same on main:**

- The button for a new group is a flattened ellipse (`shots/base2/groups.png`): a round button (`.sessionGroupTabAdd`,
  `SessionGroupTabs.module.css:117`) as wide as the sheet.
- The heading over the other devices' songs stands at the right end of its row, away from its cloud
  (`shots/base2/elsewhere.png`).
- The "Mercury Sing" mark on an indexed song sends its last pill to a second row (`shots/base2/card-indexed.png`).

**The English, kept word for word** (for the next pass over the copy):

- "Cancelled before completion" (`karaoke-song-card.messages.ts:48`): British spelling. "Canceled".
- One thing has two names on these screens: a song is a "session" in "Delete group & sessions"
  (`karaoke-studio.messages.ts:96`), and a "song" everywhere else.
- "Available Stems", "Karaoke Playlists", "Delete Playlist" and "New Playlist" are in title case, beside "Your songs",
  "Create playlist" and the tip "Delete playlist".
- "click" on a phone, in the playlist editor's hint and two of its tips (`karaoke-playlists.messages.ts:86`, 88, 103).
- "Processing..." has three dots, and "Finishing up…", "Saving stems…" and "Deleting…" one sign.
- "tip: ..." and "adding into: ..." begin in lower case.
- "Mix" on a phone hands the song to the room, as "Sing in the Karaoke room" beside it does: two buttons for one thing.
- The size's tip on a song without stems reads "Stems 0 Bytes · original 4 MB", and Show more shows the session's raw id.
- Show more has two buttons that take a sound file for a stem, "Replace vocal stem" and "Replace instrumental stem" on
  their tips: the website's, drawn on a phone as well, as two pictures with no word beside them.
- The guide says "our server separates it" (`UvrGuide.tsx`, part 2's), where the app says Mercury Pitch Cloud.

**A test of main's that fails when the machine is busy**: `useHashRouter.test.tsx`, "recognises the return traversal by its
stamp, not its hash or a flag". It waits until the address says `#/jam:room-1`, which the test itself wrote a line
before, so the wait is over at once and the 20 ms after it are all the time the way back has.

## Housekeeping

Ports 5495 to 5499 are free: my previews are stopped. The scratch copies of the tree are deleted. `bundles/` keeps the six
builds (134 MB each) and `shots/` the pictures; both can go once the pull request has merged. I touched no other worktree,
installed nothing, and pushed nothing.
