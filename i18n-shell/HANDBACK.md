# Hand-back: phase 2, the shell chrome's English into messages

Branch `feat/native-v1-i18n-shell` in `/home/user/wt/i18n-shell`, 16 commits on `origin/main`
39d5cb70d (#1545), rebased onto it (main has not moved), **not pushed**. Every commit carries the
repository's identity and no trailer.

```
2cda6d106 test(i18n): Pin the English the shell chrome builds, before it moves
f5d529ea6 refactor(shell): Keep the transport's mm:ss in a module of its own
7373aa4db test(i18n): Pin the seek rail's English, before it moves
8d74a9dd6 refactor(shell): Move the tab bar's and the bars' English into messages
aaba41fc3 refactor(shell): Move the More sheet's English into messages
216e86f2a refactor(shell): Move the pushed screens' titles into messages
32ca5fae8 refactor(alley): Move the alley's English into messages, Cloud's line apart
72c51fa60 refactor(shell): Move the room volume hint's words into messages
c6291f194 refactor(shared): Move the control bar's names into messages
d1da4e0b8 refactor(shared): Move the loop rails' English into messages
36b162d5d refactor(shared): Move the MIDI song pickers' English into messages
a8d2e43a7 refactor(shared): Move the security check's notes and the library's empty line into messages
1a8653aec docs(i18n): Say how a surface in messages names the device in hand
3c97b1603 test(i18n): Walk the shell chrome in the pseudo-language
3ec480c94 chore(drum-night): Move the first-paint ceiling by the language layer its rails now carry
5f0c37fb3 docs(i18n): Say where the English diff looks, and how to sweep a message within a message
```

Raw logs: `/tmp/claude-0/s/005646870485/scratchpad/i18n-shell/logs/` (`base/` before the move,
`final/` the after builds and screenshots, `gates/` every gate on the final tree).

## Every gate on the final tree

HEAD 5f0c37fb3, after `git fetch origin main && git rebase origin/main` ("Current branch
feat/native-v1-i18n-shell is up to date"; main is still 39d5cb70d). Run one after another by
`tools/gates.sh`; each log is in `logs/gates/`, the codes in `logs/gates/exit-codes.txt`.

| Gate | Command | Exit | What it said |
| --- | --- | --- | --- |
| Root check | `pnpm check` | 0 | tsc clean; eslint 0 errors and 13 warnings, all in six files this branch does not touch (`logs/gates/lint-warning-files.txt`); prettier |
| Tree after the check | `git status --short` is empty | 0 | the check's fixers changed nothing |
| Metrics | `pnpm run metrics:check` | 0 | "No regressions against docs/agent/code-metrics.baseline.json." |
| Script tests | `pnpm run test:scripts` | 0 | 392 pass, 0 fail |
| Root tests the change reaches | `npx vitest related --run` on every added or changed `.ts`, `.tsx`, `.mjs`, `.js` | 0 | 148 files, 1,745 tests |
| Agent index | `node scripts/gen-agent-index.mjs --check` | 0 | "docs/agent/INDEX.md is up to date." |
| English diff | `node scripts/i18n-english-diff.mjs origin/main HEAD` | 0 | "the static English held", quoted in full below |
| Root catalogs | `npx vitest run src/lib/i18n` (`checkCatalogs` over every messages module under `src/`, in every language) | 0 | 7 files, 134 tests |
| App check | `pnpm check` in `apps/mercurypitch` | 0 | tsc, eslint, prettier clean |
| App tests | `npx vitest run` in `apps/mercurypitch` (its `scripts/**/*.test.mjs` included) | 0 | 288 files, 3,087 tests |
| App catalogs | `npx vitest run src/i18n-catalogs.test.ts` in `apps/mercurypitch` | 0 | 4 tests |
| PR validation | `pnpm pr:validate` | 0 | the index, formatting of 56 changed files, lint of 49, whitespace |
| Store build, then `assert-bundle.mjs` | store contents | 0, 0 | 84 ok; its chunk list is the after build's below, file for file and byte for byte |
| Build without Cloud, then `assert-bundle.mjs` | `MERCURYPITCH_OFF=KARAOKE_IMPORT` | 0, 0 | 84 ok, "this build says none of Cloud's words (35 words, 25 in English, 125859 strings read)"; chunk list as below |
| Web `build:e2e` | | 1 | at its Glassworks staging step ("Glassworks source asset is a Git LFS pointer: glass3d/merc-v2-meshopt.glb"), after Vite wrote the bundle; the base fails the same way in this container |
| `build:e2e`'s seven asserts, one by one on that bundle | | 0 each | Piano Night (307,686 bytes), Drum Night (527,058, under the new 528,000), first-paint budgets (52 documents), no portable console, Glassworks listing, draft lessons, experimental features; chunk list and first-paint report the same as below |
| Tree after the builds | `git status --short` is empty | 0 | |

The all-contents build and the two store binaries were built at 3c97b1603 (below); the two
commits after it change a web script and docs, nothing a native bundle reads, and the store and
no-Cloud builds at the final HEAD match their earlier chunk lists exactly.

## What moved, file by file

Twelve new messages modules, 185 strings and 546 words of English as the English diff's reader
reads them (each of a plural's forms counts; placeholders and middle dots are not words;
`tools/count-english.mjs`). The survey listed 33 files for the phase; 24 of them changed, and the
nine left alone are under "Decisions".

| Module (id) | Read by | What it holds |
| --- | --- | --- |
| `apps/mercurypitch/src/shell/shell.messages.ts` (`i18n:shell`, 26 strings) | `shell-navigation.ts`, `Rail.tsx`, `CornerTabs.tsx`, `PushedScreen.tsx`, `RoomHeader.tsx`, `Transport.tsx`, `KeepAlert.tsx`, `SessionPill.tsx`, `run-shell-store.ts` | the tab bar's name and its five tabs' names (Rooms; Sing, Piano or Guitar by the room practiced in; Ear Lab; Progress; More), Back, the room chip's name, Practice options, Stop, Pause, Play, the count-in's beat, Lock controls, the run's own label (Practice), the "tabs hidden" announcement, the parked pill's state and name, and the Keep alert (title, a `select` by device for its sentence, Discard, Keep) |
| `apps/mercurypitch/src/shell/more.messages.ts` (`i18n:more`, 37) | `MoreSheet.tsx`, `more-lines.ts` | the sheet's name, its three headings, its rows' names, New, and every line a row shows: the counts as `plural`, the league place as `ordinal` (`{rung}, {n}st of {size}`), the Legend's best, the paused song |
| `apps/mercurypitch/src/shell/more-community.messages.ts` (`i18n:more-community`, 7) | `more-lines.ts`, `MoreSheet.tsx` | Community's row: its name, its lines, the two counts as `plural` and the message that joins them. Only the row reads it, so it is in `KARAOKE_STAGE_2`'s side-effect-free list (`apps/mercurypitch/vite.config.ts`) and a store build drops it with the row |
| `apps/mercurypitch/src/shell/screen-titles.messages.ts` (`i18n:screen-titles`, 31) | `ShellScreens.tsx` | every pushed screen's title (Settings and its screens, the Karaoke studio, Merc's nine exercises, Leagues, Legend, Community, Shared result, Voice constellation), This phone as a `select` by device |
| `apps/mercurypitch/src/shell/room-volume.messages.ts` (`i18n:room-volume`, 2) | `RoomVolumeHint.tsx` | the low and silent volume hints (`HINT_SILENT`/`HINT_LOW` stay exported, read from the English, for the existing tests) |
| `apps/mercurypitch/src/alley/alley.messages.ts` (`i18n:alley`, 17) | `alley-copy.ts` (now getters over the messages) | the headline, subline, offline line, return title, the mark's name, the doors' group name, the five rooms' names and lines, the door's title and name templates, Enter |
| `apps/mercurypitch/src/alley/alley.cloud.messages.ts` (`i18n:alley-cloud`, 1) | `alley-copy.ts`, in the `KARAOKE_IMPORT` branch only | the Karaoke door's line with Cloud ("Sing your favorite songs."); filed under `carriedWith('KARAOKE_IMPORT')` in `assert-bundle.mjs` |
| `src/components/shared/control-bar/control-bar.messages.ts` (`i18n:control-bar`, 11) | `LoopControls.tsx`, `ControlOverlay.tsx`, `NumberStepper.tsx` | the loop buttons' names and tips, the grip and hide/show buttons, the stepper's arrows |
| `src/components/shared/loop-rail.messages.ts` (`i18n:loop-rail`, 13) | `LoopSeekRail.tsx`, `LoopRangeRail.tsx` | the markers' names, their value in beats (`plural`, other only), their tips, Seek, the position, the lens and its label, the focus button's names |
| `src/components/shared/midi-picker.messages.ts` (`i18n:midi-picker`, 36) | `MidiSongStatusBar.tsx`, `MidiSongSelectModal.tsx`, `MidiTrackPickerModal.tsx` | the song bar's buttons and tips, the dock's tips, the song list (heading, sections, a song's and a melody's facts with their counts as `plural`), the track picker (heading, legend, choices, each track's count) |
| `src/components/shared/turnstile.messages.ts` (`i18n:turnstile`, 3) | `Turnstile.tsx` | the security check's three notes |
| `src/components/shared/melody-library.messages.ts` (`i18n:melody-library`, 1) | `MelodyLibraryList.tsx` | "No items found." |

Other files:

- `apps/mercurypitch/src/shell/elapsed-time.ts` (new): `formatElapsed` moved out of
  `run-shell-store.ts`, which re-exports it, so the store stays under the 800-line ratchet (794 lines).
- `apps/mercurypitch/scripts/assert-bundle.mjs`: the `i18n:alley-cloud` marker under
  `carriedWith('KARAOKE_IMPORT')`.
- `apps/mercurypitch/scripts/cloud-words.mjs`: two allow-list entries, `{n} song of yours` and
  `{n} songs of yours`, the More sheet's Guitar row (the MIDI files a singer imported, which every
  build has). One regex with `songs?` fails the allow-list's own test, which needs each entry's
  source to be one of `CLOUD_WORDS`.
- `apps/mercurypitch/vite.config.ts`: `more-community.messages.ts` in `KARAOKE_STAGE_2`.
- `src/lib/device-noun.ts`: a header note on how a surface in messages names the device (a
  `select`), which also brings the file into the English diff (see the diff's first run below).
- `scripts/assert-drum-night-bundle.mjs`: the ceiling, see "Build proofs".
- `src/tests/helpers/pseudo-sweep.ts` (new, with its test): the sweep that reads a message within a
  message, see "Notes for the next move".
- `docs/agent/CONVENTIONS.md` section 9 and `docs/agent/MISTAKES.md`: the notes below.

Each module's translator note says what its words mean in place, which keys are kept names
(`sameAsEnglish`: `shell.earLab`; `screen-titles.karaoke` and `.legend`; the alley's `ear`, `karaoke`
and `brand`; More's `karaoke` and `legend`), and what each placeholder holds.

## Pin tests

Written first, in their own commits, passing on the base code, untouched since (`git diff
2cda6d106 HEAD` and `git diff 7373aa4db HEAD` on them are empty). On the base: the app's three
files 22 tests, the root's 4, the seek rail's 2 (`logs/base/pins-on-base-*.log`,
`logs/base/pin-loop-seek-on-base.log`).

- `apps/mercurypitch/src/shell/shell-english.test.tsx`: the Keep alert's sentence and This phone's
  title on a phone, an iPad and an Android tablet; the parked pill's text and name; the room chip's
  name; the count-in's beat.
- `apps/mercurypitch/src/shell/more-lines-english.test.ts`: every line `more-lines.ts` builds, with
  counts of 1 and more, the league place with each ordinal ending and the teens, the Legend's best,
  the Community counts and their comma.
- `apps/mercurypitch/src/alley/alley-english.test.ts`: the doors' names with and without Cloud, any
  venue as written, the cards' titles.
- `src/components/shared/midi-english.test.tsx`: the song list's facts ("1 notes" included, as the
  English stands), the track picker's heading, legend and counts, the dock's tips.
- `src/components/shared/loop-seek-english.test.tsx`: the seek rail's markers, their values in
  beats to two places, their tips and the rail's.

## The English diff

Run on the final tree, exit 0 (`logs/gates/english-diff.log`), word for word:

```
i18n-english-diff: origin/main (forked at 39d5cb70d) to HEAD (5f0c37fb3)
Read 26 changed files at the fork and 39 at the head, and the English of 11 messages modules besides at the head.

Static English: the same on both sides (139 strings), but for the strings one side builds with values, listed below.

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: "Keep stores it on {}."  apps/mercurypitch/src/shell/KeepAlert.tsx:49
  only at the fork: "{} · paused. Parked and silent. Return to it"  apps/mercurypitch/src/shell/SessionPill.tsx:53
  only at the fork: "{} of yours"  apps/mercurypitch/src/shell/more-lines.ts:70
  only at the fork: "{}{}{} &middot;{}{} notes &middot; {} BPM"  src/components/shared/MidiSongSelectModal.tsx:65
  only at the fork: "{} notes &middot; {} BPM &middot; {}"  src/components/shared/MidiSongSelectModal.tsx:103
  only at the fork: "{}: played as backing audio"  src/components/shared/MidiTrackPickerModal.tsx:61
  only at the head: "{} melody"  apps/mercurypitch/src/shell/more-community.messages.ts:25
  only at the head: "{} melodies"  apps/mercurypitch/src/shell/more-community.messages.ts:25
  only at the head: "{} result"  apps/mercurypitch/src/shell/more-community.messages.ts:26
  only at the head: "{} results"  apps/mercurypitch/src/shell/more-community.messages.ts:26
  only at the head: "{} song on its way"  apps/mercurypitch/src/shell/more.messages.ts:52
  only at the head: "{} new song to sing"  apps/mercurypitch/src/shell/more.messages.ts:57
  only at the head: "{} song of yours"  apps/mercurypitch/src/shell/more.messages.ts:73
  only at the head: "{} songs of yours"  apps/mercurypitch/src/shell/more.messages.ts:74
  only at the head: "{}, {}st of {}"  apps/mercurypitch/src/shell/more.messages.ts:91
  only at the head: "{}, {}nd of {}"  apps/mercurypitch/src/shell/more.messages.ts:92
  only at the head: "{}, {}rd of {}"  apps/mercurypitch/src/shell/more.messages.ts:93
  only at the head: "{}, {}th of {}"  apps/mercurypitch/src/shell/more.messages.ts:94
  only at the head: "{} {}. Parked and silent. Return to it"  apps/mercurypitch/src/shell/shell.messages.ts:73
  only at the head: "{} track"  src/components/shared/midi-picker.messages.ts:64
  only at the head: "{} tracks"  src/components/shared/midi-picker.messages.ts:64
  only at the head: "{} notes"  src/components/shared/midi-picker.messages.ts:65
  only at the head: "{} BPM"  src/components/shared/midi-picker.messages.ts:66
  only at the head: "{} · {} notes"  src/components/shared/midi-picker.messages.ts:90
  only at the head: "{} · {} hits"  src/components/shared/midi-picker.messages.ts:91

Static strings the other side builds with values. Name the pin test that covers each one in the pull request:
  only at the fork: "1 song on its way"  apps/mercurypitch/src/shell/more-lines.ts:43  (the head builds it: "{} song on its way")
  only at the fork: "1 new song to sing"  apps/mercurypitch/src/shell/more-lines.ts:48  (the head builds it: "{} new song to sing")
  only at the head: "This phone"  apps/mercurypitch/src/shell/screen-titles.messages.ts:40  (the fork built it: "This {}")
  only at the head: "This iPad"  apps/mercurypitch/src/shell/screen-titles.messages.ts:41  (the fork built it: "This {}")
  only at the head: "This tablet"  apps/mercurypitch/src/shell/screen-titles.messages.ts:42  (the fork built it: "This {}")
  only at the head: "Keep stores it on this phone."  apps/mercurypitch/src/shell/shell.messages.ts:79  (the fork built it: "Keep stores it on {}.")
  only at the head: "Keep stores it on this iPad."  apps/mercurypitch/src/shell/shell.messages.ts:80  (the fork built it: "Keep stores it on {}.")
  only at the head: "Keep stores it on this tablet."  apps/mercurypitch/src/shell/shell.messages.ts:81  (the fork built it: "Keep stores it on {}.")
  only at the head: "played as backing audio"  src/components/shared/midi-picker.messages.ts:84  (the fork built it: "{}: played as backing audio")

Strings written a different number of times (one message read in several places is one string):
  "Piano": 2 at the fork, 3 at the head
  "Karaoke": 2 at the fork, 3 at the head
  "Guitar": 2 at the fork, 3 at the head
  "Tabs": 2 at the fork, 1 at the head
  "More": 3 at the fork, 2 at the head
  "Back": 2 at the fork, 1 at the head
  "Settings": 1 at the fork, 2 at the head
  "Account": 1 at the fork, 2 at the head
  "Licenses and credits": 2 at the fork, 1 at the head
  "Leagues": 1 at the fork, 2 at the head
  "Legend": 1 at the fork, 2 at the head
  "Community": 1 at the fork, 2 at the head
  "The line everyone sings": 2 at the fork, 1 at the head
  "Loop start marker": 2 at the fork, 1 at the head
  "Loop end marker": 2 at the fork, 1 at the head
  "Tracks": 2 at the fork, 1 at the head
  "Score": 2 at the fork, 1 at the head
  "Hear": 2 at the fork, 1 at the head
  "Hide controls": 2 at the fork, 1 at the head
  "Show controls": 2 at the fork, 1 at the head
  "Set loop start (A)": 2 at the fork, 1 at the head
  "Set loop end (B)": 2 at the fork, 1 at the head
  "Disable loop": 2 at the fork, 1 at the head
  "Enable loop": 2 at the fork, 1 at the head
  "Clear loop points": 2 at the fork, 1 at the head
  "Import MIDI": 2 at the fork, 1 at the head

i18n-english-diff: the static English held.
```

Each string it lists, with its pin test:

| String the diff lists | Pin test (file, describe) |
| --- | --- |
| fork `"Keep stores it on {}."`; head `"Keep stores it on this phone."`, `"... this iPad."`, `"... this tablet."` | `shell-english.test.tsx`, "the Keep alert, word for word" (on a phone, an iPad and an Android tablet) |
| fork `"{} · paused. Parked and silent. Return to it"`; head `"{} {}. Parked and silent. Return to it"` | `shell-english.test.tsx`, "the parked run's pill, word for word" |
| head `"This phone"`, `"This iPad"`, `"This tablet"` (the fork built them from `"This {}"`) | `shell-english.test.tsx`, "This phone's title, word for word" (each device) |
| fork `"{} of yours"`; head `"{} song of yours"`, `"{} songs of yours"` | `more-lines-english.test.ts`, "the Guitar line, word for word" (0, 1, 2, 21) |
| fork `"1 song on its way"`, `"1 new song to sing"`; head `"{} song on its way"`, `"{} new song to sing"` | `more-lines-english.test.ts`, "the Karaoke line, word for word" (1, 2, 12 on their way; 1, 2, 21 new; 1, 3, 101 ready) |
| head `"{}, {}st of {}"`, `"{}, {}nd of {}"`, `"{}, {}rd of {}"`, `"{}, {}th of {}"` | `more-lines-english.test.ts`, "the Leagues line, word for word" (1st to 4th, 10th to 14th, 21st to 24th, 30th, 101st to 103rd, 111th to 113th, 121st) |
| head `"{} melody"`, `"{} melodies"`, `"{} result"`, `"{} results"` | `more-lines-english.test.ts`, "the Community line, word for word" (one and more of each, and the two joined) |
| fork `"{}{}{} &middot;{}{} notes &middot; {} BPM"` and `"{} notes &middot; {} BPM &middot; {}"`; head `"{} track"`, `"{} tracks"`, `"{} notes"`, `"{} BPM"` | `midi-english.test.tsx`, "the song list, word for word" (a song's tracks, notes and tempo; a melody's notes, tempo and key; "1 notes" as the English stands) |
| fork `"{}: played as backing audio"`; head `"played as backing audio"` | `midi-english.test.tsx`, "the track picker, word for word" (the legend) |
| head `"{} · {} notes"`, `"{} · {} hits"` | `midi-english.test.tsx`, "the track picker, word for word" (each track's count) |

The recount list (a string written a different number of times) is information: one message read
in several places is one string at the head.

The diff's first run on the finished move failed: `"This phone"`, `"This iPad"` and `"This tablet"`
read as only at the head. The fork built them from `'This {}'` in `src/lib/device-noun.ts`, which
the move had not touched, and the diff reads only changed files. Commit 1a8653aec adds a header
note to that file (how a surface in messages names the device: a `select`), which is worth having
for the next mover and brings the template into the diff's view. Nothing in the messages changed to
quiet it.

## Existing tests

`git diff origin/main -- '*.test.*'` shows only added files but one:
`apps/mercurypitch/scripts/bundle-languages.test.mjs`, the repository-state test "pass in the
repository today", which lists every `*.cloud.messages.ts` surface by file. The alley's Cloud
surface is one more entry, and the label it checks counts 2 surfaces instead of 1. No English
assertion changed anywhere.

## Budgets, and how each was measured

Measured in a store-contents build at 390 x 844 (Chromium, device scale 2), from each slot's own
box (`logs/base/measure.json`, `measure2.json`, `measure2.log`). The budget is the slot's width
over the wider of an English and a Spanish sample's average advance in the slot's font, counted as
written (`{name}` counts its own length).

| Slot | Width | Font | Advance | Budget |
| --- | --- | --- | --- | --- |
| Rail tab label | 71 px | Inter 500 13 px | 6.48 | 10 |
| More, in the run's tab column (the rail shows a circle) | 286 px (from the column's CSS) | Inter 500 14 px | 6.97 | 41 |
| Parked pill's state | 266 px less "Retro Analog Studio" (132.8 px) and a space | Inter 500 14 px | 6.97 | 18 |
| Keep alert's Discard / Keep | 139 / 138 px | Inter 500 / 600 17 px | 8.47 / 8.54 | 16 / 16 |
| More sheet heading | 326 px, capitals with letter spacing | Inter 500 13 px | 8.45 | 38 |
| More sheet row name | 240 px beside the dot of something new | Inter 500 17 px | 8.47 | 28 |
| More sheet row line | 240 px | Inter 400 13 px | 6.42 | 37 |
| Community's counts | half of a line each | | | 17 |
| Pushed screen title | 314 px beside Back | Inter 600 17 px | 8.54 | 36 |
| Merc's room title | 156 px at Singer, 119 px beside the widest level pill (Professional) and "?" | Inter 600 17 px | 8.54 | 13 |
| Warm-up's title | 171 px beside the level pill alone | | | 20 |
| Harmony's title | 73 px beside Turns at Singer (36 at Professional, where the English is cut already) | | | 8 |
| Legend's title | 288 px over its stage | | | 33 |
| Door name beside its venue, card's first line 202 px | Workshop 125, Nocturne Studio 84, Broadway Theater 66, Retro Analog Studio 58, Alpine Lodge 105 px | Outfit 600 15 px | 6.91 | Ear Lab 18, Piano 12, Karaoke 9, Sing 8, Guitar 15 |
| Door line | two lines of 202 px, less a character a line | Inter 400 13 px | 6.42 | 60 |
| Enter | 192 px | Inter 600 17 px | 8.45 | 22 |
| Room volume hint | two lines of 130 px, less a character a line | Inter 500 13 px | 6.48 | 38 |

No budget: the transport's and the control bar's buttons (symbols; their names are spoken), the
rails (names spoken, values in a tip), the MIDI chips (their labels are `display: none` under
768 px), the lens label (not measured, see below).

The glossary's Spanish names against them: Salas 5, Canto 5, Piano 5, Guitarra 8, Progreso 8 fit
the tab's 10 (Progreso is 56.3 of the 56.5 px a 320 px phone gives, by the glossary's own
measure); Más is the circle's spoken name; Canto 5 fits the Sing door's 8, Piano 12, Guitarra 15;
Ligas 5 fits the More row's 28 and the title's 36; Juntos fits a heading. Merc's rooms: Nota larga
10, Eco 3, Trino labial 12, Sirenas ng 10, Nota casa 9, Primera nota 12 and Salto 5 fit 13;
Calentamiento 13 fits the Warm-up's 20. **Finding:** Armonía (69.6 px) fits Harmony's 73 px at the
Singer level, but at Professional the slot is 36 px, where "Harmony" is already cut with "...":
the Spanish is cut the same. Nothing to fix in this move.

## Build proofs and chunk lists

Native, each with `assert-bundle.mjs` (logs `final/after-*-{build,assert}.log`, chunk lists
`final/after-*-chunks.txt` against `base/base-*-chunks.txt`):

| Build | Build | Assert | Files before / after | What changed |
| --- | --- | --- | --- | --- |
| store contents | 0 | 0 (84 ok) | 274 / 274 | `index.js` +7,198 bytes, nothing else |
| all contents | 0 | 0 (85 ok) | 278 / 278 | `index.js` +7,465 bytes |
| without Cloud, synced to Android | 0 | 0 (167 ok), native plugins 0 | 270 / 270 | `index.js` +7,124 bytes |
| Android store binary | 0 | 0 (167 ok), console 0 (dist and assets) | | |
| iOS store binary | 0 | 0 (84 ok), console 0 | | |

The one chunk that grows is the app's entry, by the message objects, their keys and their budgets
(about 0.16 percent). No chunk is added or removed. The asserts' own words: "Cloud's messages are
filed under KARAOKE_IMPORT in KARAOKE_STAGE_2 (2 surfaces in *.cloud.messages.ts)", the store
build "carries the Karaoke import and Mercury Pitch Cloud (19 pieces, KARAOKE_IMPORT=on)" (18
before: the alley's Cloud line), the build without Cloud "says none of Cloud's words", and the
all-contents build "offers es, being translated: a catalog for 0 of its 23 surfaces" (11 before).
In the bundles: "Sing your favorite songs." and `i18n:alley-cloud` are in the store build and not
in the build without Cloud; `i18n:more-community` is only in the all-contents build. The string
literals the store bundle gains and loses are in `final/literals-store.txt`: the moved strings as
whole messages, their fragments gone.

Web (`build:e2e` exits 1 at its Glassworks staging step in this container, which needs Git LFS
assets, as on the base; its seven asserts were run one by one on the bundle Vite wrote):

| Assert | Base | After |
| --- | --- | --- |
| Piano Night bundle | 0 (307,686 bytes) | 0 (307,686 bytes) |
| Drum Night bundle | 0 (524,785 of 525,000) | 1 (527,058), then 0 with the ceiling at 528,000 |
| First-paint budgets | 0 | 0 (52 documents) |
| no portable console, Glassworks listing, draft lessons, experimental features | 0 | 0 |

First paint (`final/first-paint-report.txt` against `base/`): Drum Night 513 to 515 KB (34 to 35
chunks, budget 640), Guitar Night 1,475 to 1,477 KB (budget 1,800), and the six pages of the main
app's entry (index, ear-lab, jam, jam-rooms, pitch-training, studio-night) 4,478 to 4,483 KB
(budget 5,400). Each gains the language layer's chunk, `i18n` (1,737 bytes), which the base web
build did not have: the seek and loop rails, the stepper and the control bar are shared with the
web. Shared chunks that grow: `index.js` +2,494, `LoopRangeRail.js` +446, `PasswordRequirements.js`
+198 (the security check's notes), and about 80 chunks +27 bytes each, the bare
`import"./i18n-....js";` Rollup adds to a chunk whose imports reach the layer.

**Decision: the Drum Night ceiling.** Its audit failed by 2,058 bytes: the room draws the seek and
loop rails on first paint, so it now loads the layer (1,737) and the rails' messages (446, and 90
in its own chunk). The ceiling moves from 525,000 to 528,000 in its own commit, with a dated note
in the form of the four before it (cost measured against main, plus a little slack). The
alternative was to leave the rails' words in English on the phone. Worth a look in review.

## Screenshots

At 390 x 844, device scale 2, dark, reduced motion, seeded random, a fake microphone, every request
to another host refused (16 to `api-dev.mercurypitch.com`, none answered), from a store-contents
build served by `vite preview` on 127.0.0.1 (the base on 5450, the after on 5451; both stopped).

- Before: `shots/base1/`, shot twice (`base1`, `base2`): 38 compared, 0 different
  (`logs/base/shots-compare-base1-base2.log`). The rooms' art moves with the clock, so the
  exercises' title bars are shot with the room's body hidden under the bar.
- After: `shots/after1/` against `shots/base1/`: **38 compared, 0 different**, identical pixel by
  pixel (`logs/final/shots-compare-base1-after1.log`): the notice pill; the rail on the Rooms, Sing,
  Ear Lab, Progress, Piano and Guitar tabs; each of the alley's five doors; the More sheet; the
  title bar of Leagues, Legend, Account, Developer, Settings, Microphone, Room noise, Storage, This
  phone, Appearance, Karaoke, About, Licenses and credits, a license's text and Merc's nine rooms;
  the transport; the parked pill.
- Pseudo-language: `shots/pseudo/`, the same screens from the same test build (it has the
  Developer screen and the pseudo-language), switched with the Developer screen's Language preview
  ("brackets"). Every word of this phase is bracketed. Left in English, each another surface's or a
  name: the Developer row, its build line and its screen's title (test builds only); the Account
  row's "Sign in to keep your runs" (the Account screen's words, phase 3); a license text's title
  (the license's name); the venues (kept names); the Piano room's own words under the rail (BPM,
  bars, Labels, the melody's name). The tab labels are cut at their ends: the pseudo-language is a
  third longer on purpose. The notice pill is not in the pseudo set: it has no words of its own,
  and the notice it showed is the server notice's.

The component walks (`3c97b1603`) assert the same in tests: `shell-pseudo.test.tsx` (19),
`MoreSheet.pseudo.test.tsx` (5), `alley-pseudo.dom.test.tsx` (8), `shared-pseudo.test.tsx` (13).
Each word left in English is named where it is asserted: a room's venue, the singer's own song,
melody and track names, the Developer row and title, the Account row's signed-out line, a running
Legend's "Ends in" (the Legend's, `legend-lines.ts`, phase 4e), and the Score line a room hands the
track picker. A hard-coded "Stop" put back into the transport fails four of them (tried, then
restored).

## The glossary's English that would translate badly, in this phase's files

Each item of that list that sits in this phase's files, and what the move did, the English the same:

| Item | Where on main | Now |
| --- | --- | --- |
| "Sing" is a room and a verb | `alley-copy.ts:47`, `shell-navigation.ts:55` | the room's name is its own message in `alley.messages.ts` and `shell.messages.ts`, each note saying "the Sing room's name, never the verb"; the verb ("Sing your favorite songs.") is another message |
| "Room noise" means the room the singer is in | `ShellScreens.tsx:109` (the glossary says 103) | `screen-titles.messages.ts`'s note: "the noise of the room the singer sings in, measured" |
| English ordinal suffixes | `more-lines.ts:121` | an `ordinal` message, `{rung}, {n}st of {size}` and its three other endings |
| Plurals built in code | `more-lines.ts:43-44` | `plural` messages, every count in the phase likewise |
| `this ${noun}` | `src/lib/device-noun.ts:52-74`, read by the Keep alert and This phone's title | a `select` by device in each surface's own message, whole sentences ("Keep stores it on this tablet."); the file's other uses belong to other surfaces |
| Percent without a space | `more-lines.ts:146` | `'Sung, best {best}%'`, the sign inside the message and the note: "write the sign the way your language does" |
| `brand: 'MercuryPitch'` as one word | `alley-copy.ts:35` | left as written (two words would change the English); it is `sameAsEnglish`, so a translator does not retype it |

"Keep" (store, not continue) is listed there for other files; the Keep alert's note says the same
for its own. No line of Merc's is in this phase's files.

## Decisions where the brief left a choice

- **Left alone, of the survey's 33 files:** `src/features/tabs/constants.ts` (the web's tab
  labels; the native app reads `tabLabel` only in crash diagnostics, and the file is imported by
  plain Node scripts); `apps/mercurypitch/src/main.tsx` (the Developer screen's section titles);
  `alley-audio.ts` and `test-tone.ts` (log lines); `NoticePill.tsx` (a CSS selector; the pill shows
  the notices' words); `ShellRoot.tsx` (a media query); `AlleyDoor.tsx` (a px template);
  `duration-words.ts` (already messages); `BusyLink.tsx`'s "Opening…" default: all 18 callers pass
  their own words, and reading the default from a message would put the layer's chunk on the first
  paint of five light web pages, among them which-singer at 439 of 440 KB.
- **Developer stays English:** its row, its line and its title, a test build's screen.
- **Other surfaces' words stay with them:** the Account row's signed-out line
  (`settings/account-copy.ts`, phase 3), the Legend's closing line (`legend/legend-lines.ts`, phase
  4e), the Score hint a room passes the track picker.
- **Kept names are messages** (Ear Lab, Karaoke, Legend, and MercuryPitch, the mark's name), each named in
  its module's translator note for `sameAsEnglish`.
- **A name that holds the visible words holds them as a message:** the parked pill's name is
  `'{room} {state}. Parked and silent. Return to it'`, filled with the state's own message, so a
  translation keeps the pill's visible words inside its name (WCAG 2.5.3). A door's name and title
  hold the room's name and line the same way, so each room is translated once.
- **Counts:** every English count is a `plural`; "{n} notes" and "{n} beats" have `other` alone,
  keeping "1 notes" as the English stands; the beats' value is passed written to two places
  (`values.n`), so the form is picked from the number and the text keeps its two decimals.
- **The league place** is an `ordinal` with English's four endings: `Intl.PluralRules('en',
  { type: 'ordinal' })` picks the same ending as `league-board.ts`'s `ordinal()` for every place
  from 1 to 1,000.
- **Community's row** has a module of its own, which only the row reads, so a store build without
  Community drops it. No new Community marker in `assert-bundle.mjs`: the existing one ("What other
  singers shared") is in that module, and a new one would mean changing `assert-bundle.test.mjs`'s
  pinned list.
- **The run's label** ("Practice") and the tabs-hidden announcement are read when the run starts
  and when the tabs hide, not at module scope.
- **`run-shell-store.ts`** stays at 794 lines: `formatElapsed` moved out first.
- **The sweep:** the layer's `untranslatedText` was left as it is; the walks use a helper beside it.
  They assert `plainEnglish(view)` equal to an exact list instead of calling
  `expectFullyTranslated`: the same check (`untranslatedText` underneath), with each word left in
  English named in the assertion (`[VENUE]`, then `[]` with the venue as a name), and it reads the
  nested brackets that `expectFullyTranslated` reads flat. Where nothing is nested and nothing is
  left, the list is `[]`, which is `expectFullyTranslated` passing.

## Notes for the next move

1. **The English diff reads only the files a change touches.** A template on the other side in a
   file the move leaves alone goes unseen, and the strings it built read as only on one side. Bring
   that file into the change (now in CONVENTIONS section 9 and MISTAKES).
2. **The pseudo sweep reads brackets flat.** A message in another's placeholder is bracketed twice,
   and `untranslatedText` reports the outer message's tail. Sweep such surfaces with `plainEnglish`
   (`src/tests/helpers/pseudo-sweep.ts`). This is what the layer was missing; teaching
   `untranslatedText` nested brackets would retire the helper.
3. **A shared component's words reach the web.** The layer's chunk joins the first paint of every
   web page that draws the component, and Drum Night's audit had 215 bytes of slack. Run
   `build:e2e`'s seven asserts, not only the first-paint budgets, before moving a shared surface.
4. **A new Cloud surface** is a `*.cloud.messages.ts`, an entry under `carriedWith('KARAOKE_IMPORT')`
   and one more entry in `bundle-languages.test.mjs`'s repository test (in CONVENTIONS now).
5. **`CLOUD_WORDS_ALLOWED`** takes one regex per Cloud word it excuses; an alternation fails its test.
6. **The parked pill's room name is kept in the run store**: read when the run starts (Practice
   when no room registered) and followed while the run's room is on screen, then kept once the room
   unmounts. A language changed while a run is parked (from Settings, say) leaves the pill's room
   name in the language it was read in until the room is back on screen (from the code, not seen on
   screen).
7. **The track picker's legend** keeps its colon in code (`<strong>Score</strong>: ...`); French
   wants a space before it. A message `'{score}: {hint}'` would let a translator place it.
8. **Not measured:** the loop rail's lens label ("A-B detail"), and the Keep alert's buttons were
   measured by drawing the alert's markup, because no flow in the app reaches it today.

## Noticed and left alone

- Harmony's title is cut short with "..." at the Professional level, in English, beside Turns.
- On a phone the Tracks chip's accessible name is its count alone ("3"): its label is `display: none`
  under 768 px and it has no `aria-label`, where the Import chip beside it has one (its title, the
  mixer's tip, is read as its description).
- In the Piano and Guitar rooms, entered through their doors, the rail's second tab reads Sing, as
  in the base screenshots. It may be meant (the tab follows the practice scope); not looked into.
- The rail's labels in the pseudo-language are cut at 390 px; the budgets hold Spanish, not a
  language a third longer than English.
