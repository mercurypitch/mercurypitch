# Hand-back: phase 3, part A, the Settings screens and the TV chooser into messages

Branch `feat/native-v1-i18n-settings` in `/home/user/wt/i18n-settings`, 14 commits on `origin/main`
d11209146 (#1546), rebased onto it (main has not moved), **not pushed**. Every commit carries the
repository's identity, author and committer, and no trailer.

```
b60a75e1a test(i18n): Pin the English the Settings screens and the TV chooser build, before it moves
b6bb6ec86 test(i18n): Pin the refused Microphone screen's English, before it moves
d148517f1 feat(i18n): Move the Settings list's English into messages
69394d250 feat(i18n): Move the Microphone and Room noise screens' English into messages
b8ea1eb40 feat(i18n): Move the Storage screen's English into messages
ea2e39ebc feat(i18n): Move the device's own screen's English into messages
a4f61a0b9 feat(i18n): Move the Appearance screen's English into messages
fad62cbe0 feat(i18n): Move the About screen's English into messages
0bc924d9e feat(i18n): Move the words around Licenses and credits into messages
a2b37b94c feat(i18n): Move the Karaoke settings screen's English into messages
231bc4e7e feat(i18n): Move the TV chooser's English into messages
4c21b2653 test(i18n): Walk the Settings screens and the TV chooser in the pseudo-language
6fdad7644 test(i18n): Name the account's words in the Settings walks, so they hold either side of its move
cef4f0e8a docs(i18n): Note the Settings move's patterns and the slot a fixed phrase filled
```

Raw logs: `/tmp/claude-0/s/005646870485/scratchpad/i18n-settings/logs/` (`base/` before the move,
`move/` the move's own runs, `final/` the after builds, `gates/` every gate on the final tree).
Screenshots in `shots/`, bundle copies in `bundles/`, tools in `tools/`, all under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-settings/`.

Size: 11 new messages modules, 190 keys, 232 English strings counting each plural form and select
case (`tools/count-keys.mjs`), against the survey's 182. Part A's 21 files plus two it brought in
(`latency-measured.ts`, `LicenseTextScreen.tsx`); `tv-choice.ts` is unchanged (below).

## Gates, on the final tree

All on `cef4f0e8a`, after `git fetch origin main` (main still at d11209146, so the rebase had
nothing to move), one after another by `tools/gates.sh`, every memory-heavy command through the
shared `heavy` wrapper. Logs and exit codes: `logs/gates/` (`exit-codes.txt`).

| Gate | Command (from the worktree's root unless named) | Exit | What it said |
| --- | --- | --- | --- |
| Root check | `pnpm check` | 0 | 0 errors, 13 warnings, every one in a file this branch does not touch (six files, each `git diff --quiet origin/main`) |
| Clean tree | `git status --short` | 0 | empty |
| Metrics | `pnpm run metrics:check` | 0 | "No regressions against docs/agent/code-metrics.baseline.json." |
| Script tests | `pnpm run test:scripts` | 0 | 392 tests, 392 pass |
| Related tests, root project | `npx vitest related --run` with the 46 added or changed `.ts`, `.tsx` and `.mjs` files | 0 | "No test files found, exiting with code 0": every one is in the app, whose whole suite is below |
| Agent index | `node scripts/gen-agent-index.mjs --check` | 0 | "docs/agent/INDEX.md is up to date." |
| English diff | `node scripts/i18n-english-diff.mjs origin/main HEAD` | 0 | "the static English held" (quoted in full below) |
| Catalogs, root project | `npx vitest run src/lib/i18n` | 0 | 7 files, 134 tests |
| App check | `pnpm check` in `apps/mercurypitch` (tsc, eslint, prettier) | 0 | nothing from tsc or eslint; "All matched files use Prettier code style!" |
| App suite | `npx vitest run` in `apps/mercurypitch` | 0 | 299 files, 3158 tests |
| Catalogs, app project | `npx vitest run src/i18n-catalogs.test.ts` in `apps/mercurypitch` | 0 | 1 file, 4 tests |
| PR validate | `pnpm pr:validate` | 0 | the index up to date, formatting of 48 changed files, lint of 44, the diff's whitespace |
| Store build | `pnpm --filter @irchiinnuss/mercury-pitch-app exec vite build`, then `node apps/mercurypitch/scripts/assert-bundle.mjs apps/mercurypitch/dist` | 0, 0 | 84 ok |
| Build without Cloud | the same with `MERCURYPITCH_OFF=KARAOKE_IMPORT` | 0, 0 | 84 ok |
| Web build | `pnpm run build:e2e` | **1** | Stops at its Glassworks staging step, "Glassworks source asset is a Git LFS pointer: glass3d/merc-v2-meshopt.glb", as on the base: this container has no LFS files. Vite has written the bundle by then |
| Web asserts, one by one on that bundle | `node scripts/assert-piano-night-bundle.mjs dist`, `assert-drum-night-bundle.mjs dist`, `assert-first-paint-budgets.mjs dist`, `assert-no-portable-console.mjs dist`, `assert-glassworks-listing.mjs dist --listed`, `assert-draft-lessons.mjs dist --shown`, `assert-experimental-features.mjs dist --on` | 0 each | Piano Night 307,686 bytes, Drum Night 527,058; their output and the first-paint report the same as the base's, line for line |
| Clean tree after the builds | `git status --short` | 0 | empty |

Every gate exits 0 but `build:e2e`, which stops where the base's does, on a file the container
lacks; its seven asserts pass on the bundle it wrote.

The gate builds at `cef4f0e8a` against the after builds at `b92b86a3a` (below): the same files and
sizes (store 274, without Cloud 270, +0 bytes); the store's assert output the same line for line;
the build without Cloud's the same for `dist` (this run did not sync it to Android; the synced run,
167 ok, is the after build's). Only hashed file names differ, since the entry holds the build's
commit. The web bundle against the base: 718 files, +0 bytes. `apps/mercurypitch/dist` now holds
this run's build without Cloud, the root `dist` its web bundle; a copy of every native build is in
`bundles/`.

Why this run is the last of several: the first was stopped to change the walks (`6fdad7644`); the
second was cut by the container's restart after its first two gates; a resumed run found
`scripts/app-license.test.mjs` refusing the Licenses walk's fixture (Notes 7), fixed and folded
into the walk commit; this run then started again from the first gate.

## What moved, file by file

Every module is `defineCopy('i18n:<id>', EN, ...)`, `/* @__PURE__ */`, with a TRANSLATOR NOTE;
each with budgets says beside them how each was measured (Room noise has none). Nothing is read
at module scope.

| Source file | Messages it reads now | What changed besides the words |
| --- | --- | --- |
| `settings/SettingsScreen.tsx` | `SETTINGS` (`settings.messages.ts`, `i18n:settings`); `SETTINGS_CLOUD` | The Karaoke row's line is `KARAOKE_IMPORT ? SETTINGS_CLOUD.karaokeLine(deviceNoun()) : SETTINGS.karaokeLine`; the privacy line is `<LockIcon /> {SETTINGS.privacyLine}`. Part B's `ACCOUNT_ROW` and `KEEP` are still read from `account-copy.ts`, unchanged |
| `settings/PrivacyGroup.tsx` | `SETTINGS` | The `USAGE_COUNTS_ROW` export is gone: only this file read it (checked with `git grep` on main) |
| `settings/SettingsAlert.tsx` | `SETTINGS.cancel` | |
| (new) `settings/settings.cloud.messages.ts` | `SETTINGS_CLOUD`, `i18n:settings-cloud` | Cloud's: the Karaoke row's "Songs on this phone, lyrics" by device, and the imported songs' count ("None", `plural` "{n} song", "{n} song · {size}"). Filed under `carriedWith('KARAOKE_IMPORT')` in `KARAOKE_STAGE_2` and in the repository test |
| `settings/MicrophoneScreen.tsx` | `MICROPHONE` (`microphone.messages.ts`) | The closed card's line is a `switch` on the check's state (the module-scope `CLOSED_LINE` record is gone); the refused note is `<strong>{refusedLead}</strong> {refusedRest}`; the latency value keeps `${ms} ms` in code; the latency sheet's name and its first paragraph (a `select` by device) are messages |
| `settings/level-check.ts` | `MICROPHONE` | The peak (`Peak {db} dB`, `Peak below {db} dB`, `{db}` signed in code) and its name for a screen reader (three `plural({ other })` messages: at, minus, below); the input's line (the rate with its unit stays in code); the fallback input name |
| `settings/latency-measured.ts` | `MICROPHONE.measured` | "Measured {day}", the day still formatted in code as today (`DAY_FORMAT`) |
| `settings/RoomNoiseScreen.tsx` | `ROOM_NOISE` (`room-noise.messages.ts`) | The module-scope `ROOMS` record is a `switch` |
| `settings/StorageScreen.tsx` | `STORAGE` (`storage.messages.ts`) | Its own `plural()` is gone: every count is a `plural` message; the bar's name for a screen reader is built from messages joined with ", " (as before); the device-named lines are `select`s. Part B's `STORAGE_COPY` and `takesLine` still come from `account-copy.ts` |
| `settings/storage-parts.tsx` | `STORAGE.clear` | |
| `settings/StorageImportedSongs.tsx` | `STORAGE` | |
| `settings/imported-songs-copy.ts` | `SETTINGS_CLOUD` (`importedSongsValue`, called only by Cloud's `KaraokeSongsGroups`), `STORAGE` (the rest) | The stuck line picks one of three `plural`s by `deviceNoun()` (the layer has no `plural` inside a `select`) |
| `settings/ThisPhoneScreen.tsx` | `THIS_PHONE` (`this-phone.messages.ts`) | The `UNREAD` constant is gone |
| `settings/device-facts.ts` | `THIS_PHONE` | The graphics tier and the audio session are `switch`es (an unknown session type is shown as given); Copy details' block is `[THIS_PHONE.appName, ...rows.map(detailsRow)]` |
| `settings/AppearanceScreen.tsx` | `APPEARANCE` (`appearance.messages.ts`) | "Match the phone" and its line are `select`s by device; the list's `OFFERED` reads them in getters |
| `settings/AboutScreen.tsx` | `ABOUT` (`about.messages.ts`), `SETTINGS.privacyLine` | "Version {version}" |
| `settings/licenses-list.ts` | `LICENSES` (`licenses.messages.ts`) | `NOTICE_GROUPS` keeps its shape, each `title` a getter; the source line and the link rows are messages |
| `settings/LicensesScreen.tsx` | `LICENSES.failed` | |
| `settings/LicenseTextScreen.tsx` | `LICENSES.credit`, `LICENSES.creditBy` | The song's credit is one sentence, `{name} by {by}, {license}.` (three text nodes before) |
| `settings/KaraokeSettingsScreen.tsx` | `KARAOKE_SETTINGS` (`karaoke-settings.messages.ts`) | |
| `tv/tv-copy.ts` | `TV` (`tv.messages.ts`) | Every export kept by name: `TV_SHEET` has getters, the line builders read `select`s by device; "this TV" (`thisTv`) fills `remember`'s `{tv}` and "A TV with no name" (`unnamed`) is the name Settings gives a TV with none, as before |
| `tv/TvSettingsGroup.tsx` | `TV` | `Forget {tv}` and `What {tv} shows` (names for a screen reader) filled with the card's name |
| `tv/TvChoiceSheet.tsx` | `TV.choices` | |
| `tv/tv-choice.ts` | none | Unchanged: its words are console lines under `[tv]`, never shown |

Shared files: `apps/mercurypitch/scripts/assert-bundle.mjs` (`i18n:settings-cloud` under
`carriedWith('KARAOKE_IMPORT')` in `KARAOKE_STAGE_2`, beside the alley's Cloud line),
`apps/mercurypitch/scripts/bundle-languages.test.mjs` (below), `docs/agent/CONVENTIONS.md` (four
bullets at the end of section 9) and `docs/agent/MISTAKES.md` (one entry at the end of "Tooling and
environment", after phase 2's). `vite.config.ts` needed nothing: its `CLOUD_MESSAGES` pattern
already marks every `*.cloud.messages.ts` free of side effects. `INDEX.md` is up to date as is.

Kept names, each a message named in its module's note for `sameAsEnglish`: Karaoke (the Settings
row), Mercury Sing (the Karaoke screen's group), Mercury Pitch (Copy details' first line),
MercuryPitch as one word (About's heading, as written: two words would change the English).

## Pin tests

Two commits before any move, six files, 46 tests; none is touched by a later commit
(`git log b6bb6ec86..HEAD -- '*-english.test.tsx'` is empty). Each ran against the code on main
before it was committed: `logs/pins-base-2.log` (5 files, 45 tests) and
`logs/move/refused-pin-base.log` (1 file, 1 test).

| File | What it pins, word for word |
| --- | --- |
| `settings/settings-english.test.tsx` | Settings' device row and group for a phone, an iPad and a tablet; Appearance's "Match the ..." and its line by device; About's version and its unread line; Copy details' block (every row, a rate with a fraction, a refused and a never-asked microphone); the source line with and without a commit; a song's credit with and without an artist |
| `settings/settings-cloud-english.test.tsx` | The Karaoke row's "Songs on this ..., lyrics" by device; the imported songs' count: none, one, many, with and without a size |
| `settings/microphone-english.test.tsx` | The latency sheet's first paragraph by device; the peak and its name for a screen reader at full scale, just above the floor and at the floor; the input's line; the latency row unmeasured and measured on a day; "Not yet measured on {route}" and "Measure latency for {route}" for each route |
| `settings/microphone-refused-english.test.tsx` | The refused screen: the note's whole text, its strong lead, Open Settings, the Input row (commit `b6bb6ec86`, see Notes 1) |
| `settings/storage-english.test.tsx` | What Storage says of the device by device (kept line, Start fresh's row, question and text); the imported songs' line, question and stuck line by device; each clear's count, one and many, in the row and the question; the bar's name, every category, cached rooms none, unread and unsized |
| `tv/tv-english.test.tsx` | Every TV line that names the device, by device; a TV by its name and with none: Remember, the Settings name, `Forget {tv}` and `What {tv} shows` |

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` on the final tree, exit 0 (`logs/gates/english-diff.log`; the move's own run, `logs/move/english-diff-2.log`, printed the same but for the head's hash):

```
i18n-english-diff: origin/main (forked at d11209146) to HEAD (cef4f0e8a)
Read 22 changed files at the fork and 33 at the head, and the English of 23 messages modules besides at the head.

Static English: the same on both sides (130 strings), but for the strings one side builds with values, listed below.

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: "{} Only you can hear you."  apps/mercurypitch/src/shell/settings/AboutScreen.tsx:82
  only at the fork: "Dark or light, as {} is set"  apps/mercurypitch/src/shell/settings/AppearanceScreen.tsx:41
  only at the fork: "Your {} takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap."  apps/mercurypitch/src/shell/settings/MicrophoneScreen.tsx:45
  only at the fork: "{} Mercury Pitch cannot hear you until it is allowed in the Settings app."  apps/mercurypitch/src/shell/settings/MicrophoneScreen.tsx:178
  only at the fork: "{}Open Settings"  apps/mercurypitch/src/shell/settings/MicrophoneScreen.tsx:190
  only at the fork: "Songs on {}, lyrics"  apps/mercurypitch/src/shell/settings/SettingsScreen.tsx:229
  only at the fork: "Start fresh on {}?"  apps/mercurypitch/src/shell/settings/StorageScreen.tsx:149
  only at the fork: "{} gets a new identity. The history made under the old one cannot be reached from {} again."  apps/mercurypitch/src/shell/settings/StorageScreen.tsx:150
  only at the fork: "Kept by Mercury Pitch on {}"  apps/mercurypitch/src/shell/settings/StorageScreen.tsx:169
  only at the fork: "A new identity for {}"  apps/mercurypitch/src/shell/settings/StorageScreen.tsx:281
  only at the fork: "None on {}"  apps/mercurypitch/src/shell/settings/imported-songs-copy.ts:28
  only at the fork: "{}. The originals are still in Files."  apps/mercurypitch/src/shell/settings/imported-songs-copy.ts:29
  only at the fork: "Remove {} imported {}?"  apps/mercurypitch/src/shell/settings/imported-songs-copy.ts:38
  only at the fork: "Their voice and music leave {}. The originals are still in Files, and the example songs stay."  apps/mercurypitch/src/shell/settings/imported-songs-copy.ts:39
  only at the fork: "1 song could not be removed. It is still on {}."  apps/mercurypitch/src/shell/settings/imported-songs-copy.ts:46
  only at the fork: "{} songs could not be removed. They are still on {}."  apps/mercurypitch/src/shell/settings/imported-songs-copy.ts:47
  only at the fork: "The TV shows {}"  apps/mercurypitch/src/shell/tv/tv-copy.ts:32
  only at the fork: "{} is connected. Your {} stays the room and the microphone."  apps/mercurypitch/src/shell/tv/tv-copy.ts:38
  only at the fork: "Keep mirroring my {}"  apps/mercurypitch/src/shell/tv/tv-copy.ts:48
  only at the fork: "When a TV mirrors {}, you choose what it shows: the stage, the lyrics or {}."  apps/mercurypitch/src/shell/tv/tv-copy.ts:58
  only at the head: "{} by {}, {}."  apps/mercurypitch/src/shell/settings/licenses.messages.ts:38
  only at the head: "Input level, peaking at minus {} decibels"  apps/mercurypitch/src/shell/settings/microphone.messages.ts:60
  only at the head: "{} song"  apps/mercurypitch/src/shell/settings/settings.cloud.messages.ts:32
  only at the head: "{} songs"  apps/mercurypitch/src/shell/settings/settings.cloud.messages.ts:32
  only at the head: "{} song · {}"  apps/mercurypitch/src/shell/settings/settings.cloud.messages.ts:34
  only at the head: "{} songs · {}"  apps/mercurypitch/src/shell/settings/settings.cloud.messages.ts:35
  only at the head: "Clear {} take?"  apps/mercurypitch/src/shell/settings/storage.messages.ts:53
  only at the head: "Clear {} takes?"  apps/mercurypitch/src/shell/settings/storage.messages.ts:53
  only at the head: "{} voiceprint"  apps/mercurypitch/src/shell/settings/storage.messages.ts:59
  only at the head: "{} voiceprints"  apps/mercurypitch/src/shell/settings/storage.messages.ts:60
  only at the head: "Clear {} voiceprint?"  apps/mercurypitch/src/shell/settings/storage.messages.ts:64
  only at the head: "Clear {} voiceprints?"  apps/mercurypitch/src/shell/settings/storage.messages.ts:65
  only at the head: "{} song. The originals are still in Files."  apps/mercurypitch/src/shell/settings/storage.messages.ts:80
  only at the head: "{} songs. The originals are still in Files."  apps/mercurypitch/src/shell/settings/storage.messages.ts:81
  only at the head: "Remove {} imported song?"  apps/mercurypitch/src/shell/settings/storage.messages.ts:86
  only at the head: "Remove {} imported songs?"  apps/mercurypitch/src/shell/settings/storage.messages.ts:87
  only at the head: "{} song could not be removed. It is still on this phone."  apps/mercurypitch/src/shell/settings/storage.messages.ts:98
  only at the head: "{} songs could not be removed. They are still on this phone."  apps/mercurypitch/src/shell/settings/storage.messages.ts:99
  only at the head: "{} song could not be removed. It is still on this iPad."  apps/mercurypitch/src/shell/settings/storage.messages.ts:102
  only at the head: "{} songs could not be removed. They are still on this iPad."  apps/mercurypitch/src/shell/settings/storage.messages.ts:103
  only at the head: "{} song could not be removed. It is still on this tablet."  apps/mercurypitch/src/shell/settings/storage.messages.ts:106
  only at the head: "{} songs could not be removed. They are still on this tablet."  apps/mercurypitch/src/shell/settings/storage.messages.ts:107
  only at the head: "{} is connected. Your phone stays the room and the microphone."  apps/mercurypitch/src/shell/tv/tv.messages.ts:33
  only at the head: "{} is connected. Your iPad stays the room and the microphone."  apps/mercurypitch/src/shell/tv/tv.messages.ts:34
  only at the head: "{} is connected. Your tablet stays the room and the microphone."  apps/mercurypitch/src/shell/tv/tv.messages.ts:35

Static strings the other side builds with values. Name the pin test that covers each one in the pull request:
  only at the head: "Match the phone"  apps/mercurypitch/src/shell/settings/appearance.messages.ts:17  (the fork built it: "Match {}")
  only at the head: "Match the iPad"  apps/mercurypitch/src/shell/settings/appearance.messages.ts:18  (the fork built it: "Match {}")
  only at the head: "Match the tablet"  apps/mercurypitch/src/shell/settings/appearance.messages.ts:19  (the fork built it: "Match {}")
  only at the head: "Dark or light, as the phone is set"  apps/mercurypitch/src/shell/settings/appearance.messages.ts:22  (the fork built it: "Dark or light, as {} is set")
  only at the head: "Dark or light, as the iPad is set"  apps/mercurypitch/src/shell/settings/appearance.messages.ts:23  (the fork built it: "Dark or light, as {} is set")
  only at the head: "Dark or light, as the tablet is set"  apps/mercurypitch/src/shell/settings/appearance.messages.ts:24  (the fork built it: "Dark or light, as {} is set")
  only at the head: "Your phone takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap."  apps/mercurypitch/src/shell/settings/microphone.messages.ts:80  (the fork built it: "Your {} takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap.")
  only at the head: "Your iPad takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap."  apps/mercurypitch/src/shell/settings/microphone.messages.ts:81  (the fork built it: "Your {} takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap.")
  only at the head: "Your tablet takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap."  apps/mercurypitch/src/shell/settings/microphone.messages.ts:83  (the fork built it: "Your {} takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap.")
  only at the head: "Songs on this phone, lyrics"  apps/mercurypitch/src/shell/settings/settings.cloud.messages.ts:25  (the fork built it: "Songs on {}, lyrics")
  only at the head: "Songs on this iPad, lyrics"  apps/mercurypitch/src/shell/settings/settings.cloud.messages.ts:26  (the fork built it: "Songs on {}, lyrics")
  only at the head: "Songs on this tablet, lyrics"  apps/mercurypitch/src/shell/settings/settings.cloud.messages.ts:27  (the fork built it: "Songs on {}, lyrics")
  only at the head: "Kept by Mercury Pitch on this phone"  apps/mercurypitch/src/shell/settings/storage.messages.ts:34  (the fork built it: "Kept by Mercury Pitch on {}")
  only at the head: "Kept by Mercury Pitch on this iPad"  apps/mercurypitch/src/shell/settings/storage.messages.ts:35  (the fork built it: "Kept by Mercury Pitch on {}")
  only at the head: "Kept by Mercury Pitch on this tablet"  apps/mercurypitch/src/shell/settings/storage.messages.ts:36  (the fork built it: "Kept by Mercury Pitch on {}")
  only at the head: "cached rooms none"  apps/mercurypitch/src/shell/settings/storage.messages.ts:45  (the fork built it: "cached rooms {}")
  only at the head: "None on this phone"  apps/mercurypitch/src/shell/settings/storage.messages.ts:75  (the fork built it: "None on {}")
  only at the head: "None on this iPad"  apps/mercurypitch/src/shell/settings/storage.messages.ts:76  (the fork built it: "None on {}")
  only at the head: "None on this tablet"  apps/mercurypitch/src/shell/settings/storage.messages.ts:77  (the fork built it: "None on {}")
  only at the head: "Their voice and music leave this phone. The originals are still in Files, and the example songs stay."  apps/mercurypitch/src/shell/settings/storage.messages.ts:91  (the fork built it: "Their voice and music leave {}. The originals are still in Files, and the example songs stay.")
  only at the head: "Their voice and music leave this iPad. The originals are still in Files, and the example songs stay."  apps/mercurypitch/src/shell/settings/storage.messages.ts:92  (the fork built it: "Their voice and music leave {}. The originals are still in Files, and the example songs stay.")
  only at the head: "Their voice and music leave this tablet. The originals are still in Files, and the example songs stay."  apps/mercurypitch/src/shell/settings/storage.messages.ts:94  (the fork built it: "Their voice and music leave {}. The originals are still in Files, and the example songs stay.")
  only at the head: "A new identity for this phone"  apps/mercurypitch/src/shell/settings/storage.messages.ts:127  (the fork built it: "A new identity for {}")
  only at the head: "A new identity for this iPad"  apps/mercurypitch/src/shell/settings/storage.messages.ts:128  (the fork built it: "A new identity for {}")
  only at the head: "A new identity for this tablet"  apps/mercurypitch/src/shell/settings/storage.messages.ts:129  (the fork built it: "A new identity for {}")
  only at the head: "Start fresh on this phone?"  apps/mercurypitch/src/shell/settings/storage.messages.ts:132  (the fork built it: "Start fresh on {}?")
  only at the head: "Start fresh on this iPad?"  apps/mercurypitch/src/shell/settings/storage.messages.ts:133  (the fork built it: "Start fresh on {}?")
  only at the head: "Start fresh on this tablet?"  apps/mercurypitch/src/shell/settings/storage.messages.ts:134  (the fork built it: "Start fresh on {}?")
  only at the head: "This phone gets a new identity. The history made under the old one cannot be reached from this phone again."  apps/mercurypitch/src/shell/settings/storage.messages.ts:138  (the fork built it: "{} gets a new identity. The history made under the old one cannot be reached from {} again.")
  only at the head: "This iPad gets a new identity. The history made under the old one cannot be reached from this iPad again."  apps/mercurypitch/src/shell/settings/storage.messages.ts:139  (the fork built it: "{} gets a new identity. The history made under the old one cannot be reached from {} again.")
  only at the head: "This tablet gets a new identity. The history made under the old one cannot be reached from this tablet again."  apps/mercurypitch/src/shell/settings/storage.messages.ts:141  (the fork built it: "{} gets a new identity. The history made under the old one cannot be reached from {} again.")
  only at the head: "A TV is connected. Your phone stays the room and the microphone."  apps/mercurypitch/src/shell/tv/tv.messages.ts:38  (the fork built it: "{} is connected. Your {} stays the room and the microphone.")
  only at the head: "A TV is connected. Your iPad stays the room and the microphone."  apps/mercurypitch/src/shell/tv/tv.messages.ts:39  (the fork built it: "{} is connected. Your {} stays the room and the microphone.")
  only at the head: "A TV is connected. Your tablet stays the room and the microphone."  apps/mercurypitch/src/shell/tv/tv.messages.ts:40  (the fork built it: "{} is connected. Your {} stays the room and the microphone.")
  only at the head: "Keep mirroring my phone"  apps/mercurypitch/src/shell/tv/tv.messages.ts:49  (the fork built it: "Keep mirroring my {}")
  only at the head: "Keep mirroring my iPad"  apps/mercurypitch/src/shell/tv/tv.messages.ts:50  (the fork built it: "Keep mirroring my {}")
  only at the head: "Keep mirroring my tablet"  apps/mercurypitch/src/shell/tv/tv.messages.ts:51  (the fork built it: "Keep mirroring my {}")
  only at the head: "The TV shows the phone"  apps/mercurypitch/src/shell/tv/tv.messages.ts:61  (the fork built it: "The TV shows {}")
  only at the head: "The TV shows the iPad"  apps/mercurypitch/src/shell/tv/tv.messages.ts:62  (the fork built it: "The TV shows {}")
  only at the head: "The TV shows the tablet"  apps/mercurypitch/src/shell/tv/tv.messages.ts:63  (the fork built it: "The TV shows {}")
  only at the head: "When a TV mirrors this phone, you choose what it shows: the stage, the lyrics or the phone."  apps/mercurypitch/src/shell/tv/tv.messages.ts:71  (the fork built it: "When a TV mirrors {}, you choose what it shows: the stage, the lyrics or {}.")
  only at the head: "When a TV mirrors this iPad, you choose what it shows: the stage, the lyrics or the iPad."  apps/mercurypitch/src/shell/tv/tv.messages.ts:72  (the fork built it: "When a TV mirrors {}, you choose what it shows: the stage, the lyrics or {}.")
  only at the head: "When a TV mirrors this tablet, you choose what it shows: the stage, the lyrics or the tablet."  apps/mercurypitch/src/shell/tv/tv.messages.ts:74  (the fork built it: "When a TV mirrors {}, you choose what it shows: the stage, the lyrics or {}.")

Strings written a different number of times (one message read in several places is one string):
  "Lyrics": 3 at the fork, 2 at the head
  "Play the next song automatically": 2 at the fork, 1 at the head
  "Keep playing in the background": 2 at the fork, 1 at the head
  "Show lyrics in a small window": 2 at the fork, 1 at the head
  "Get songs ready to find by singing": 2 at the fork, 1 at the head
  "Input": 2 at the fork, 1 at the head
  "Microphone": 4 at the fork, 3 at the head
  "Auto-calibrate sensitivity": 2 at the fork, 1 at the head
  "Remove": 2 at the fork, 1 at the head
  "Clear": 3 at the fork, 1 at the head
  "Start fresh": 2 at the fork, 1 at the head

i18n-english-diff: the static English held.
```

Each string it lists, with the pin behind it:

| Listed | Pin |
| --- | --- |
| "{} Only you can hear you." (About and Settings, the icon before the words) | `AboutScreen.test.tsx` and `SettingsScreen.test.tsx`, "ends on the privacy line", already on main: `toBe('Only you can hear you.')` on the line's whole text |
| "Dark or light, as {} is set", and the three cases at the head; "Match the phone/iPad/tablet" | `settings-english`, "Appearance's choice that follows the device" (each device) |
| "Your {} takes a moment ..." and its three cases | `microphone-english`, "the latency sheet's first paragraph" |
| "{} Mercury Pitch cannot hear you ...", "{}Open Settings" | `microphone-refused-english` |
| "Songs on {}, lyrics" and its three cases; "{} song(s)", "{} song(s) · {}" | `settings-cloud-english` |
| "Start fresh on {}?", "{} gets a new identity ...", "Kept by Mercury Pitch on {}", "A new identity for {}" and their cases | `storage-english`, "what Storage says of the device in hand" |
| "None on {}", "{}. The originals are still in Files.", "Remove {} imported {}?", "Their voice and music leave {}...", the stuck lines, and their counts and cases at the head | `storage-english`, the imported songs by device, and "counts one imported song and many" |
| "Clear {} take(s)?", "{} voiceprint(s)", "Clear {} voiceprint(s)?", "cached rooms none" | `storage-english`, "each clear's count" and "the bar's name" |
| "Input level, peaking at minus {} decibels" | `microphone-english`, "the peak" (minus 9, minus 59, the floor) |
| "{} by {}, {}." | `settings-english`, "a song's credit" |
| The TV lines and their cases ("The TV shows {}", "{} is connected ...", "Keep mirroring my {}", "When a TV mirrors {} ...", "A TV is connected ...") | `tv-english` |

The strings "written a different number of times" are a message read in two places where the old
code wrote it twice (a switch row's label and its switch's name, "Clear" on three rows).

## Tests changed

`git diff origin/main -- '*.test.*'`: eleven added files (the six pins, five walks) and one
changed, `apps/mercurypitch/scripts/bundle-languages.test.mjs`. Its repository test lists every
Cloud surface by file, and CONVENTIONS section 9 says a new Cloud surface is one more entry there:
it gains `settings.cloud.messages.ts`, its expected label says "3 surfaces" for 2, and its title
no longer names the surfaces ("every Cloud surface's messages filed under Cloud's switch"), so the
next Cloud surface adds an entry without a rename. No English assertion changed.

## Budgets, and how each was measured

As phase 2 measured them: a store-contents build at 390 x 844, device scale 2, served by
`vite preview`, every request to another host refused (`tools/measure.mjs`, `measure2.mjs`,
`measure-extra.mjs`; numbers in `measure/base.json` and `measure/base-beside.json`). For each tight
slot, its width in CSS px in the state where it is narrowest (beside the widest value it shows,
its chevron, switch or button), over the wider of the English and a Spanish sample's average
advance in the slot's own font (Inter, its weight, size, letter spacing and capitals), floored.
A label that wraps by design, a caption, a line under a row and a question's text are prose and
have no budget. Each module's comment says, slot by slot, which width it is.

| Module | Slot, width, font | Budgets |
| --- | --- | --- |
| `settings` | Row labels in Inter 400 15 px (7.41 px a character): Microphone 86 px beside a heard input's name at its cap of half the row; Storage 193 px beside "999 MB"; This phone 113.6 px beside "Samsung SM-X710"; Appearance 139 px beside "Match the tablet"; About Mercury Pitch 169.3 px beside "0.6.0 (380)"; Delete account and Karaoke 258 px; Sing 288 px; the counts' switch row 225 px. Group titles 322 px, Inter 500 11 px in capitals (7.15). Values half the row, 160 px of Inter 400 14 px (6.88). Cancel 139 px of Inter 500 17 px (8.47) | thisDevice 15, microphone 11, storage 26, appearance 18, aboutApp 22, deleteAccount 34, karaoke 34, sing 38, usageCounts 30, rooms/privacy/about 45, microphoneOff 23, cancel 16 |
| `settings-cloud` | The Karaoke row's value, 160 px (6.88) | songsNone, songCount, songCountSize 23 |
| `microphone` | Eyebrows 316 px, Inter 600 11 px capitals (7.38); the input's name 223.3 px of Inter 600 16 px (8.04); In use, the line less the shortest name, Inter 600 12 px (6.03); the peak 158 px of Inter 400 13 px (6.39); small buttons 284 px (Check the level, Try again) and Run 100 px, Inter 600 15 px (7.53); full buttons 306 px and 280 px beside Open Settings' icon, Inter 600 17 px (8.54); row labels beside the widest value: Latency 182.8, Room noise 86 (beside "Between Home and Noisy" at its cap), Auto-calibrate 215.8; values 160 | input 25, levelCheck 42, microphone 27, inUse 29, peak/peakBelow 24, checkLevel/tryAgain 37, run 13, measure/measureAgain 35, measureFor 32 (three kept for "Bluetooth" over `{route}`), openSettings 32, latency 24, roomNoise 11, autoCalibrate 29, notMeasured/notAvailable 23 |
| `storage` | Row labels 128.2 px beside "999 MB" and a Clear or Remove, 233.2 px for Models; Clear and Remove 61 px, the button's min-width less its padding (7.53); Start fresh as the alert's answer, 138 px of Inter 600 17 px (8.54) | takes/voiceprints/importedSongs/cachedRooms 17, models 31, clear/remove 8, startFresh 16 |
| `this-phone` | Row labels beside the widest value each shows: Model 143.6, System 164.1, App 190.6, Graphics 214.7, Audio 116, Audio session 172.7, Microphone 185.3; values 160 (6.88); Copy details 280 px (8.54) | model 19, system 22, app 25, graphics 28, audio 15, audioSession 23, microphone 25, values 23 (audioFirstSound 27, below), copyDetails/copied 32 |
| `appearance` | "Match the tablet" as Settings' Appearance value, 160 px | match 23 |
| `about` | The link rows, 258 px | 34 each |
| `licenses` | Group titles 322 px in capitals (7.15); link rows 290 px (7.41) | 45; 39 |
| `karaoke-settings` | Group titles 322 px; switch labels 257 px beside the switch, where "Get songs ready to find by singing" fills the line | 45; 34 |
| `tv` | Heading 350 px of Inter 600 24 px (11.81); Not now 151 px of Inter 600 16 px (8.04); a choice 148.8 px beside the Recommended chip, Inter 600 17 px (8.54); Recommended 154.6 px less the longest Spanish choice, Inter 600 12 px (6.03); Remember 312 px of Inter 400 16 px (7.9), two lines; Keep mirroring 318 px of Inter 500 16 px (7.97); Forget 112.4 px (7.53); a TV's name 197.4 px (7.41); the group title 322 px | title 29, notNow 18, stage/lyrics/mirror 17, recommended 25, remember/thisTv/keepMirroring 39, forget 14, unnamed 26, group 45 |

`room-noise` has no budgets: its rows' names are the sensitivity scale's (not moved), and its
lines are prose.

**The glossary's Spanish against them** (widths drawn in the slot's font in the same build):

- Fit: Micrófono 72.1 of 86 px; Almacenamiento 118.3 of 193; Este teléfono 92.5 and Esta tableta
  82.9 of 113.6; Aspecto 58.5 of 139; Eliminar cuenta 108.7 of 258; Ahora no 70.1 of 151; the TV
  choices (Escenario 81.4, Letra 42, Espejo 55.1 of 148.8), Recomendado 83.5 of 154.6, Olvidar 52.3
  of 112.4, "Mostrar en el televisor" 253.2 of 350, "Recordar para este televisor" 212.5 of 312,
  "Seguir duplicando mi teléfono" 228.4 of 318; Borrar 45.5 and Eliminar 58.1 of 61; Cancelar;
  Reintentar; "Huellas vocales" (the glossary's `huella vocal`) about 102 of 128.2.
- **Finding: Ruido ambiente** (the glossary's Room noise, 14 characters, 110 px) fits the
  Microphone screen's row beside "Quiet" (210.9 px) but not beside "Between Home and Noisy" at its
  cap (86 px, budget 11), where the label wraps to two lines; the English "Room noise" is 82.9 px.
- **Finding: Acerca de Mercury Pitch** (the glossary's About with the kept name, 23 characters,
  175.7 px) is 6 px over the row's 169.3 px beside a version (budget 22), so it wraps there.
- **Finding, a likely Spanish rather than the glossary's:** "Canciones importadas" (159 px) for
  Storage's Imported songs (128.2 px, budget 17); "Pico por debajo de −60 dB" (164 px) for the peak
  (158 px, 24); the Karaoke switch labels, "Reproducir la siguiente canción automáticamente"
  (349.6 px) and "Preparar las canciones para encontrarlas cantando" (362.1 px) against 257 px
  (34): each wraps where the row lets it, and fails its budget until a shorter wording is found.
- **Finding, English today:** This phone's "Starts with the first sound" (Audio, 27 characters)
  already reaches the value's 160 px cap and ends in an ellipsis at 390 px; its budget, 27, holds
  the English as it is, so the check passes, and its Spanish ("Empieza con el primer sonido", 194.9
  px) is cut the same.

## Build proofs and chunk lists

Native, each with `assert-bundle.mjs` (logs `final/after-*-{build,assert}.log`, chunk lists
`final/after-*-chunks.txt` against `base/base-*-chunks.txt`, comparisons `final/compare-*.txt`),
built at `b92b86a3a` (the walk commit before its license-id fix, Notes 7; it and the final
walk commit `4c21b2653` differ in one test file), and the commits after it change only tests
and docs:

| Build | Build | Assert | Files before / after | What changed |
| --- | --- | --- | --- | --- |
| store contents | 0 | 0 (84 ok) | 274 / 274 | `index.js` 4,521,292 to 4,533,047 bytes, +11,755; nothing else |
| all contents | 0 | 0 (85 ok) | 278 / 278 | `index.js` +11,756 |
| without Cloud, synced to Android | 0 | 0 (167 ok), native plugins 0 | 270 / 270 | `index.js` +11,354 |
| Android store binary | 0 | 0 (167 ok), console 0 (dist and assets) | 247 / 247 | `index.js` +11,755 |
| iOS store binary | 0 | 0 (84 ok), console 0 | 247 / 247 | `index.js` +11,755 |
| store contents again | 0 | 0 (84 ok) | 274 / 274 | `index.js` +11,755 |

The one chunk that grows is the app's entry (0.26 percent): the moved English as whole messages
(each device's sentence written out where a template served three), their keys, the budgets, and
eleven `i18n:<id>` markers. No chunk is added or removed. The asserts' own words that changed, and
nothing else: "Cloud's messages are filed under KARAOKE_IMPORT in KARAOKE_STAGE_2 (3 surfaces in
*.cloud.messages.ts)" (2 before); the store builds "carry the Karaoke import and Mercury Pitch
Cloud (20 pieces, KARAOKE_IMPORT=on)" (19 before: `i18n:settings-cloud`); the build without Cloud
"says none of Cloud's words (35 words, 25 in English, 125876 strings read)" (125859 before); the
all-contents build "offers es, being translated: a catalog for 0 of its 34 surfaces" (23 before:
the eleven new ones). In the bundles: `i18n:settings-cloud`, "{n} song · {size}" and "Songs on
this phone, lyrics" are in the store build and not in the build without Cloud, which drops
`importedSongsValue` with them; Storage's own words are in both. The string literals the store
bundle gains and loses are in `final/literals-store.txt`: the moved strings as whole messages,
their fragments gone, and the build's commit.

Web (`build:e2e` exits 1 at its Glassworks staging step in this container, "Glassworks source
asset is a Git LFS pointer", as on the base; its seven asserts were run one by one on the bundle
Vite wrote, every file of it from this run):

| Assert | Base | After |
| --- | --- | --- |
| Piano Night bundle | 0 (307,686 bytes) | 0 (307,686 bytes) |
| Drum Night bundle | 0 (527,058) | 0 (527,058) |
| First-paint budgets | 0 | 0 |
| no portable console, Glassworks listing, draft lessons, experimental features | 0 | 0 |

The web bundle is the same file for file and byte for byte (718 files, +0 bytes,
`final/compare-web.txt`), and the first-paint report is identical: nothing this part moves is
drawn by the web, so no page's first paint or room ceiling changes.

## Screenshots

At 390 x 844, device scale 2, dark, reduced motion, seeded random, a fake microphone, every request
to another host refused (14 to `api-dev.mercurypitch.com`, none answered), from the store-contents
build served by `vite preview` on 127.0.0.1 (the base on 5450, the after on 5451; both ended with the container's restart),
by `tools/shots.mjs`. 21 shots: Settings and its end; Microphone closed, live, its latency sheet
and refused; Room noise; Storage and Start fresh's question; This phone and its Copied state;
Appearance; Karaoke; About; Licenses and credits and each of its four groups; a song's credit;
an MPL library's text.

- Before: shot twice (`shots/base-1`, `shots/base-2`): identical (20 compared; `base-1` has no MPL
  library shot, whose finder was fixed for `base-2`).
- After, as shot (`shots/after-1` against `shots/base-2`, `final/compare-shots-1.txt`): **16
  identical, 5 not**, and none of the five a change of words:
  - Licenses and credits and its first group: the build's own commit in the source line
    ("commit d112091" on main, "commit b92b86a" here), which any two commits differ in.
  - Storage and its question: "Kept by Mercury Pitch on this phone" was two text nodes on main
    ("Kept by Mercury Pitch on " and the device) and is one now; Chrome places the glyphs after the
    old boundary a fraction of a pixel differently (123 pixels in a 56 x 20 box around "this").
  - A song's credit: three text nodes on main, one now (202 pixels around "by Josh Wo").
  Crops, before above after: `shots/crops/{licenses,storage,license-song}.png`.
- After, normalized (`tools/shots.mjs ... normalized`: before each shot, the two lines main built
  from several nodes are merged with `Node.normalize()` and the commit is written 0000000, in both
  runs): `shots/base-norm` against `shots/after-norm`, **21 compared, 0 different**, pixel for
  pixel (`final/compare-shots-norm.txt`). The after run's normalized shots equal its raw ones but
  for the masked commit, so the merge changed nothing there; the base's merged Storage shot equals
  the after's raw one, hash for hash. Each shot's text (`*.txt`, `document.body.innerText`) is the
  same before and after, all 21.
- Not reachable in a local build, shown by component tests instead: the TV chooser and its Settings
  group (a TV must connect through the native mirroring plugin: `tv-english`, `tv-pseudo`, and the
  existing `TvChoiceSheet` and `TvSettingsGroup` tests); Storage with takes, voiceprints and
  imported songs, its clear questions and the stuck line (`storage-english`, `storage-pseudo`); the
  latency measured, per route (`microphone-english`); an iPad or a tablet (the pins, by device);
  This phone with a real phone's facts and About with a version (`settings-english`); the
  licenses list that failed to load (`settings-pseudo`).
- Pseudo-language: `shots/pseudo/`, the same 21 screens from the all-contents build (Developer
  screen, Language preview, "brackets"), served on 5452 (ended with the restart too). Every word this part moves is
  bracketed. Left in English, each another surface's, a name or data (from each shot's text):
  the web shell's "Skip to main content" (off screen); the Account row and "Save your progress"
  (part B's); Mercury Pitch Cloud's group (Cloud's own surface); the themes' names Dark and Light
  (the theme store's, shared with the web); the sensitivity scale's Quiet, Home and Noisy; the
  lyrics' sizes Small, Medium and Large (the Karaoke room's); the Karaoke screen's songs group
  (Cloud's `KaraokeSongsGroups`, a later phase); the latency sheet's own title, guidance and Start
  (`MicLatencyWizard`, shared with the web); the input's name ("Fake Default Audio Input"), the
  model ("X11"), the system as reported ("unknown x86.64"); sizes and rates with their units
  ("13.4 MB", "44.1 kHz"); the takes' line (part B's); on Licenses, the app's notice, copyright
  line, the AGPL paragraphs, every entry's name, version and license id, the license texts and
  link hosts, and a song's name and the changes made to it (the notices' data, legal text).

The component walks (`4c21b2653`, `6fdad7644`), 25 tests in five files, assert the same:
`settings-pseudo.test.tsx` (Settings, This phone, Appearance, About, Karaoke, Licenses, a song's
credit, the failed list), `settings-cloud-pseudo.test.tsx`, `storage-pseudo.test.tsx`,
`microphone-pseudo.test.tsx` (closed, live, the latency sheet's first paragraph, Room noise, refused) and
`tv-pseudo.test.tsx` (the sheet named and not, the Settings group). Each word left in English is
named where it is asserted; the account's words are named at the top of each walk (Notes 4). A
hard-coded "Storage" on Settings and "Takes" on Storage fail six of them (tried, then restored:
`logs/move/pseudo-broken.log`).

## Decisions where the brief left a choice

- **Copy details writes in the shown language.** Its block repeats the rows as the screen shows
  them (`{label}: {value}`, after the app's name), so a singer in Spanish pastes Spanish. An
  English-only block would need every row's label twice; the team reads Spanish. Worth a word from
  the owner if support wants English.
- **Units and formats stay in code**, as the brief says: ms, kHz, MB (`formatBytes`), the dB
  value's sign, the latency's day (`en-GB`), the bar's ", " joins. Each sits in a placeholder.
- **The peak's name for a screen reader** is three `plural({ other })` messages (at, minus, below)
  rather than a sign glued in code, so a language can say "minus" its own way; the English quirk
  "minus 1 decibels" is kept as it is.
- **Legal and data stay English**: the app's notice, copyright line and AGPL paragraphs, every
  entry's name, maker, version and license, the license texts, a song's changes line. The words
  around them moved: group titles, the source line, the credit's sentence, the link rows' names,
  the failed note.
- **The latency sheet's own words are left** (`MicLatencyWizard`, in `src/features/mic-feedback`,
  shared with the web): the sheet's name for a screen reader moved with this screen.
- **"A TV with no name"** fills `Forget {tv}` and `What {tv} shows` as before ("Forget A TV with no
  name"), capital A and all: the English stays as it was.
- **The voiceprint note**: "the singer's voice measured at one moment (range, accuracy,
  steadiness), never a recording", for the glossary's `huella vocal`.

The glossary's "English that would translate badly" items in this part's files: plurals built in
code (Storage's own `plural()`, the Cloud counts) are `plural` messages; `this ${noun}` is a
`select` by device in each surface's own message; "Room noise" carries the note "the room the
singer is in, not an app room" in both modules; `MercuryPitch` as one word (About) is left as
written and is `sameAsEnglish`.

## Notes for the next move

1. **The diff's list of strings built with values is the list of pins, and it exists only once
   the move does.** The first pins were chosen by reading the code for templates; after the move,
   the diff listed two strings no pin covered, both on a state no test drew (the refused
   Microphone screen: the note whose words follow a `<strong>`, and Open Settings after its icon).
   The pin was written and run against main's code on a branch at the first pin commit, committed
   there, and the moves replayed on it with `git cherry-pick` (no interactive rebase here), so
   every pin still comes first. Next time: write the move, run the diff, pin what it lists, then
   commit pins first.
2. **Where a fixed phrase filled a slot, keep the slot** (MISTAKES): "Remember for {tv}" with
   `thisTv`, "Forget {tv}" with the unnamed TV's name. Writing those sentences out whole failed the
   diff.
3. **What the layer was missing: a `plural` inside a `select`.** A count in a sentence that names
   the device is three plurals picked in code (CONVENTIONS). A `select` whose cases may be
   `plural`s would make it one message.
4. **Parts that move side by side.** The walks named part B's words (the Account row, the offer to
   save progress, the takes' line, two Storage questions) as left in English; once part B's move
   lands, a list like that fails. They are now passed as `names`, so the walks hold either way
   (CONVENTIONS). Phase 2's walks on main still list the Account row's signed-out line as English,
   in a list: part B's move will change that list.
5. **"Pixel-identical" and text nodes.** A sentence the old code drew as several text nodes and the
   new as one moves its later glyphs by a fraction of a pixel. `tools/shots.mjs normalized` merges
   the old nodes before each shot, masks the build's commit, and writes each shot's text, so a
   comparison holds the words and their pixels apart from that.
6. **Budgets beside a value**: measure the label beside the widest value the row can show (a
   size of "999 MB", the input's name at its cap, "Between Home and Noisy"), not the value a local
   build happens to show: the label wraps first, and the narrowest state is the budget.
7. **Run the whole app suite once after adding tests.** The Licenses walk's notices fixture gave
   the app's license as the version-3-only id, and the walk passed alone; the whole suite failed
   it in `scripts/app-license.test.mjs`, which refuses that id in every file the phone build
   reads, tests included. The fixture now says `AGPL-3.0-or-later`, as the app and
   `LicensesScreen.notice.test.tsx` do, folded into the walk commit.

## Noticed and left alone

- Part B's words read by part A's screens: `ACCOUNT_ROW`, `KEEP` (Settings), `STORAGE_COPY`,
  `takesLine` (Storage), imported unchanged from `account-copy.ts`, so part B's move needs no edit
  here as long as it keeps those names.
- Cloud's own surfaces on these screens, a later phase: `CloudGroup` (Settings) and
  `KaraokeSongsGroups` (the Karaoke screen's songs group and its strings).
- Other surfaces' names shown here: the themes' (`THEME_INFO`, `THEME_SOURCE_INFO`), the
  sensitivity scale's (Quiet, Home, Noisy, "Between X and Y"), the lyrics' sizes
  (`KARAOKE_LYRICS_SIZE_LABELS`), the latency routes' (`LATENCY_ROUTE_NAMES`), `SYSTEMS` (Android,
  Windows), `MicLatencyWizard`'s words.
- The privacy notice quotes "Share anonymous counts" in English; a translated row's name will not
  match it until the notice is translated.
- The input's name falls back to "Microphone" when facts are read, and keeps that word until the
  screen reads them again, so a language changed while the screen is open shows it in the old
  language until then.
- `tv-choice.ts`'s console lines (`[tv] ...`) stay English, as logs do.
- This phone's Audio value "Starts with the first sound" is cut by its slot in English today
  (above).
- `build-native.sh`, adapted from phase 2's copy, removed each bundle copy before writing it with
  an `rm -rf` of a variable path; it ran so for the base builds (only ever on paths under
  `bundles/`). It now refuses a name already used instead and removes nothing.
