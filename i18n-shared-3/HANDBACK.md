# Phase 6, shared part 3: the notices, the crash screen, and small names many screens read: hand-back

Branch `feat/native-v1-i18n-shared-3`, worktree `/home/user/wt/i18n-shared-3`, on origin/main **092bcc5cf** (#1631).
Head **f51e89a35**, ten commits. The tree is clean. aetheris007 is author and committer of every commit; no trailers.
I pushed nothing.

Paths that are not in the repository are under `/tmp/claude-0/s/005646870485/scratchpad/i18n-shared-3/`.

**Done.** 92 messages (102 strings) in ten new modules. In English a singer reads what they read before, but for the one
native microphone notice you asked to change: of 35 pictures of a phone, 33 are the same to the pixel, and the other two
are that notice. No permission was denied.

**After you read the code** the commits changed twice, and the code did not. I folded the two fixups: `git diff 0ba8f2674 314c766d5` is
empty. Then #1631 (the sync's fix) was merged at 02:30, and I rebased onto it: `git range-diff 4b3d60e1c..314c766d5 092bcc5cf..f51e89a35`
calls all ten commits the same, and only `INDEX.md` was written again, by its script. The container's restart at 01:44 UTC had stopped the
lint, the pictures of the website and the pseudo-language set; all three ran again from the start.

**Look at these first:**

1. **The microphone's new words, in the app alone** (The microphone). The website's sentences and the app's stand there side by
   side, as in the pull request's text. `micStartWords(kind)` is the one place that chooses.
2. **The Spanish of ten modules is what waits.** Your drafts in `/home/user/wt/i18n-es-12` have every key and no other.
   14 strings of nine keys are over the limits (What is left for the next part), because the limits came after your base.
3. **The website's tight pages**: Voice Mirror's four have 864 of their 454,656 bytes left (main had 892), and Drum Night 772 of its
   528,000 (main had 351: this part takes 421 away).
4. **`src/App.tsx` is 91 lines shorter** (5,239 to 5,148). The curtain over a loading constellation is a component of its own now,
   with its own stylesheet, in a commit without words (`e7b354da2`).
5. **The crash card does not fit a phone while its log is open**, on main as here (Noticed, 1). It is worth a small fix: the
   heading and two of the ways out are off the screen until Hide Logs is pressed.

## Commits, oldest first

| Commit | What | Files | Lines |
| --- | --- | ---: | --- |
| `8120fad78` | test(i18n): Hold the English of the notices, the crash screen and the names many screens read | 20 | +1,563 -5 |
| `e7b354da2` | refactor(constellation): Give the curtain over a loading constellation a file of its own | 6 | +273 -198 |
| `0d34ef9eb` | feat(i18n): Move the notices of the engines and stores, the voice rest and the constellation's curtain to messages | 19 | +470 -66 |
| `3ff213741` | feat(i18n): Move the crash screen and the log it opens to messages | 4 | +218 -31 |
| `63f9ca92b` | feat(i18n): Move the names of small controls, the appearances and the noise settings to messages | 18 | +382 -78 |
| `65fded8e1` | feat(i18n): Move the pictures of a phone's rooms to messages | 8 | +257 -49 |
| `24744dcec` | feat(i18n): Draw the names the app saves, its scales, Examples and Unknown, in the language of the app | 32 | +595 -71 |
| `9034fba9e` | feat(i18n): Say why a phone's microphone did not open in the words of Merc's rooms | 7 | +152 -24 |
| `a4df5c62e` | feat(i18n): Hold the notices, the crash screen and the small names to their slots | 10 | +264 -9 |
| `f51e89a35` | docs(agent): Say how a saved name, an engine's notice and the crash screen are translated | 1 | +23 -2 |

102 files, +4,164 -500; the tests and their stages are 43 of them, +2,745 -67.

## What moved, file by file

| Module | Keys | Strings | Holds |
| --- | ---: | ---: | --- |
| `src/lib/app-notices.messages.ts` (`APP_NOTICES`) | 8 | 8 | what the audio engine, the practice engine, the stores and App.tsx say in a notice |
| `src/lib/lrclib-record.messages.ts` (`LYRICS_PICK`) | 8 | 8 | why the lyrics picked from LRCLIB did not come |
| `src/stores/voice-rest.messages.ts` (`VOICE_REST`) | 10 | 10 | the voice rest: its pill, its button and its two notices |
| `src/features/voice-constellation/constellation-curtain.messages.ts` (`CONSTELLATION_CURTAIN`) | 6 | 6 | the card while the constellation loads, and when it cannot |
| `src/components/crash.messages.ts` (`CRASH`) | 22 | 22 | the crash screen and the log it opens |
| `src/stores/theme-names.messages.ts` (`THEME_NAMES`) | 10 | 10 | Dark, Light, the seven other appearances and "Time of day" |
| `src/lib/sensitivity-names.messages.ts` (`SENSITIVITY_NAMES`) | 4 | 4 | Quiet, Home, Noisy, "Between {a} and {b}" |
| `src/features/backgrounds/room-pictures.messages.ts` (`ROOM_PICTURES`) | 8 | 17 | the cards of the room pictures a phone lists |
| `src/components/control-names.messages.ts` (`CONTROL_NAMES`) | 7 | 8 | names of small controls: the dots of a rest, the count-in, the mic's button, the skip link |
| `src/lib/saved-names.messages.ts` (`SAVED_NAMES`) | 9 | 9 | the scales a library starts with, "Examples" and "Unknown" |

**No key of a module that is on main was added, changed or removed.** Two of them have a new line in their note to the
translator (`appearance.messages.ts`, `room-noise.messages.ts`): it says where the names now stand.

- **Notices.** `audio-engine.ts`, `practice-engine.ts`, `session-service.ts`, `melody-store.ts`, `lrclib-record.ts`, `practice-timer-store.ts` and
  App.tsx read the message as they raise the notice, so it is in the language of the moment. `SESSION_SAVE_FAILURE_MESSAGE` had no other
  reader and is gone.
- **The voice rest.** The pill follows a change of language; its two notices do not, as every notice.
- **The curtain.** App.tsx drew it. It is `ConstellationCurtain.tsx` now, and its rules went with it from `App.module.css` into
  `ConstellationCurtain.module.css`. A phone has a screen of its own for the constellation, so only the website draws the curtain today.
- **The crash screen** imports `crash.messages.ts` and the layer, and nothing of a room. With no language loaded it draws its English,
  which a test holds with a catalog that never comes. What it copies for support is English in every language: the error's
  stack, or "No stack trace available" with what is known of the error. The log's lines are English too.
- **Appearances.** `theme-store.ts` keeps its table of presets, with getters where the labels stood. **All nine presets move, and "Time of
  day"**, for a phone can draw each: Settings sync brings a theme chosen on the website, and the phone's Appearance screen lists it
  ("Cyberpunk, Chosen on the web"). "Manual", "System" and the lines under the presets are the website's alone and stay.
- **Room pictures.** The eight rooms a phone lists take their line from `ROOM_PICTURES.line`, by the room's id. The catalog lost those lines, so
  no room has two. The website lists many more rooms: theirs stay in the catalog. `descriptionFor` still builds "Included stage" for
  the editions a phone does not list, and has a note that says so.
- **Saved names.** `src/lib/saved-names.ts` has `shownMelodyName`, `shownGroupName`, `shownSongName` and `shownMatchName`. Each finds its message by
  the saved text and hands any other name back as it is. Only what draws a name calls them. What is saved, searched, compared,
  written into a file's name or edited in a field is the saved text. `EXAMPLES_GROUP_NAME` moved to `example-session.ts`, so that a screen
  can ask for it without the feature that seeds the songs; `examples-library.ts` hands it on.

| Name | Drawn through a message at |
| --- | --- |
| a scale | `MidiSongSelectModal.tsx:111` (the list of Sing, Piano and Guitar), `MidiSongStatusBar.tsx:99`, `use-midi-song-picker.ts:195`, `PianoMobileStage.tsx:109`, `SingRoomStage.tsx:768`, `Tab3DHud.tsx:197`, the app's `MoreSheet.tsx:200`, `ShazamListen.tsx:1129`, `ShazamResults.tsx:118` |
| "Examples" | `SessionGroupTabs.tsx:143`, `GroupDeleteConfirmDialog.tsx:35`, `KaraokeStudio.tsx:106`, `UvrSessionResult.tsx:109` and `679`, `KaraokePlaylistEditor.tsx:74` to `587`, `SyncDevicesModal.tsx:672` |
| "Unknown" | `KaraokePlaylistEditor.tsx:66`, `521`, `606`, `612`, `UvrSessionResult.tsx:105`, `UvrLibraryElsewhere.tsx:94` |

`Loaded "{name}" ({n} notes)` never names a scale of ours: a scale that is picked returns before the notice. Only a file the singer
brought raises it (`Loaded "canon" (8 notes)`).

**"Enable microphone" is a message of its own.** I looked in the room kit first, as you asked. Its button is named by what the mic is
doing ("Microphone off", "Listening. Tap to stop"). `MicButton.tsx` says what a press does, "Enable microphone" and "Disable
microphone", and no message had that. The pair is in `CONTROL_NAMES`.

**`LegalLinks` is never drawn on a phone.** `legal-links.ts` stays as it is and waits for the website.

**No seam was needed.** I looked where each sentence loads before it moved, and again in the website's build. No page draws one it did not load
before: the microphone's sentences stay in `pitch-core`, on the same 17 pages, and the crash words are in the chunk of the floating
console.

## The microphone

`mic-errors.ts` keeps its English: it is in the first load of 17 pages. Each failure has a `kind` beside the sentence, and the kind
now travels with it: `onMicStateChange?: (active, error?, kind?)`. The app writes its own words for the kind at its end of the
call: `usePracticeController.ts:176` and `useStemMixerMicController.ts:401`, both behind `IS_NATIVE_BUILD`, so no page of the
website loads them for it.

| What went wrong | The website, unchanged | The app, before: the same. Now |
| --- | --- | --- |
| refused | "Microphone access was denied. Allow microphone access in your browser to continue." | "Merc needs the microphone to hear you. Allow it in Settings." |
| in use | "The microphone is in use by another app or browser tab." | "The microphone did not open. Check that no other app is using it, then try again." |
| none there | "No microphone was found." | the same |
| the page cannot ask | "This browser cannot use a microphone." | the same |
| held in another tab | "Another Mercury Pitch tab is using your microphone. Use it here instead to move it over." | the same |
| let go before it opened | "The input changed before it opened." | the same |
| anything else | the browser's own words, or "The microphone is unavailable." | the same |
| the engine was told nothing, or threw | "The microphone could not start. Check browser permission and the selected input device.", or what was thrown. Karaoke's stage: "Microphone unavailable" | the same |
| it went away while open | "Microphone disconnected. It may have been unplugged or taken by another app." | unchanged, and a message now (`APP_NOTICES.micLost`) |

Both new lines are the room kit's (`ROOM_KIT.micRefusedSettings`, `ROOM_KIT.micFailed`), and their Spanish is on main already.

- **Where a phone draws it:** in the Sing room as a notice (the practice engine), and in Karaoke as a notice over the stage (the mixer). In
  Merc's rooms the engine's microphone is not used, and a refusal draws the room's own line alone.
- In the Sing room the notice comes over the room's "The microphone is off, so this is a demo line, not yours.", as before.
- `shots/sheet-mic.png` has both rooms before and after. The notice was three lines there and is two.

## The pin tests

Written first (`8120fad78`), on the code before the move. **94 in ten files, and 10 in the app's one, pass on that code** (a tree of
its own, `tools/pins-before.sh`) and on the head.

| File | Tests | Holds |
| --- | ---: | --- |
| `src/tests/app-notices-english.test.ts` | 7 | the notices of the engines and of the melody store, by making each happen: a sound that is blocked (three places), one that is cut off, a microphone that goes away, melodies over a full storage and a broken one |
| `src/tests/mic-notices-english.test.ts` | 38 | eight failures of a microphone, and the odd ones, at the practice engine and at the Karaoke stage, on the website and in the app |
| `src/tests/lyrics-pick-english.test.ts` | 6 | each way a pick from LRCLIB fails, for a song with an artist, without one, and with an artist it calls "Unknown" |
| `src/tests/seeded-names-english.test.tsx` | 4 | the forty names a library starts with, as they are saved, and as the list and the bar draw them |
| `src/components/__tests__/crash-english.test.tsx` | 8 | the crash screen and its log, the copy button's three states, and what it hands to support |
| `src/components/__tests__/control-names-english.test.tsx` | 6 | the dots of a rest, the count-in, the microphone's button |
| `src/features/backgrounds/phone-rooms-english.test.tsx` | 9 | the pictures of Karaoke, the Ear Lab and Sing: at rest, while one loads, when it failed |
| `src/features/practice-timer/voice-rest-english.test.tsx` | 4 | the pill and both notices, also after a rest of one minute |
| `src/features/karaoke-room/examples-group-english.test.tsx` | 10 | "Examples" and "Unknown" in each place a phone draws them |
| `src/features/voice-constellation/constellation-curtain-english.test.tsx` | 4 | the two cards of the curtain. It came with the component, before the words moved |
| `apps/mercurypitch/src/shell/settings/appearance-names-english.test.tsx` | 10 | the nine appearances and "Time of day", in the list and in the row |

After their own commit one of them changed: the app's half of `mic-notices-english.test.ts`, with the change of English
(`9034fba9e`), which also added two cases (96 on the head). The website's half is as it was.

The walks were written with the move, one beside each pin. They also hold what a pin cannot: that a saved name goes out and comes
back as it is, that a group is renamed by its saved name, that the crash screen draws English when its language never comes, and
that a phone's words for the microphone go by the kind and not by the sentence.

**Existing tests I edited.** None asserts another English than it did.

- Off the lists of what stays English, because they are messages now: the names of the noise settings and of the appearances in
  `microphone-pseudo`, `settings-pseudo` and `settings-cloud-pseudo` (the app's), the count-in's button and the pictures' picker in
  `sing-room-pseudo`.
- New cases: `session-save-failure`, `PremiumBackgroundPicker`, `piano-mobile-stage-pseudo`, `guitar-tab-3d-pseudo`, `shared-pseudo`,
  `sing-room-pseudo`, `karaoke-sing-pseudo`, `UvrLibraryElsewhere.native` and the app's `MoreSheet.pseudo`.

## The English diff

`node scripts/i18n-english-diff.mjs 092bcc5cf HEAD` **exits 0** (`logs/final/english-diff-f51e.log`; the same list as on 4b3d60e1c): "Static English: the same on both sides
(453 strings)." It asks for the pin of each string one side builds from values:

| Listed | On the fork | Pin |
| --- | --- | --- |
| only at the fork: "{}Reload App", "{}Report Bug", "{}Reset App Data" | `CrashModal.tsx:288`, `311`, `330`: a symbol, then the words | `crash-english.test.tsx`, "says what happened, and offers the ways out" |
| only at the head: "{} Major Scale", "{} Major Scale ({})", "{} Minor Scale", "{} Pentatonic", "{} Dorian" | whole names, in `melody-store.ts` | `seeded-names-english.test.tsx`, "are drawn under them in the list a song is picked from", all forty names |

The script passed no phrase by the rule of one or two words. The rest of its list is counts: a name the store saves is written once
more, in its message, and a sentence that stood in several places is written once.

## The pseudo-language walk

Each stage is opened in English, turned with it up, and swept for a word left in English. Each file also holds that every message of its
module was read.

| File | Tests | Walks |
| --- | ---: | --- |
| `src/tests/app-notices-pseudo.test.ts` | 10 | every notice, raised where it happens |
| `src/tests/mic-notices-pseudo.test.ts` | 17 | the app's words for each failure turn; the website's stay |
| `src/tests/lyrics-pick-pseudo.test.ts` | 7 | each way a pick fails |
| `src/tests/seeded-names-pseudo.test.tsx` | 13 | the forty names in the list, the bar and the pickers; that they are saved in English all the same |
| `src/components/__tests__/crash-pseudo.test.tsx` | 6 | the crash screen in each state, and in a language whose catalog never came |
| `src/components/__tests__/control-names-pseudo.test.tsx` | 7 | the small controls, and the link past the menus |
| `src/features/backgrounds/phone-rooms-pseudo.test.tsx` | 10 | the three pickers of a phone. Only the rooms' names stay |
| `src/features/practice-timer/voice-rest-pseudo.test.tsx` | 4 | the pill and both notices |
| `src/features/karaoke-room/examples-group-pseudo.test.tsx` | 13 | "Examples" and "Unknown" in every place; a group that is renamed by its saved name; a song that is called like a scale |
| `src/features/voice-constellation/constellation-curtain-pseudo.test.tsx` | 3 | the two cards |
| `apps/mercurypitch/src/shell/settings/setting-names-pseudo.test.tsx` | 14 | the Appearance and Room noise screens, with each choice in force |

**88 faults put into the code one at a time, 88 caught** (`tools/mutants.py`, `logs/mutants-1.log`), in a copy of the tree: a word
left in English, a line read once and not where it is drawn, a saved name translated where it is saved or compared, a wrong kind
of failure, a limit passed. One got through at first, a noise setting left in English: I had aimed it at the wrong test file, and
`microphone-pseudo` catches it.

## Budgets, and how they were measured

In a store-contents build of the code just before the limits were written (the curtain in the website's), at 390 and 320 px, each slot
in its own font (`tools/measure-1.mjs` to `measure-8.mjs`). Then every limit was drawn at its full length in its slot (`tools/hold-2.mjs` to
`hold-4.mjs`): all hold.

| Slot | Font | Room at 390 / 320 px | A character, English / Spanish |
| --- | --- | --- | ---: |
| A notice's pill | Inter 600, 14 px | 304 / 234 px a line: 84 drawn on two lines, 126 on three | 7.03 / 6.51 px |
| The voice rest's button | Inter 600, 11.52 px | 11 letters keep the pill to the left half of the screen | 5.78 / 5.35 |
| The crash card: title | Inter 700, 24 px | 176 px, two lines | 11.65 |
| ... its line | Inter 400, 14 px | 176 px, four lines, as the English has | 6.91 |
| ... its three buttons | Inter 600, 15 px | 207 px, one line | 7.53 |
| ... its two links | Inter 500, 13 px | 231 px for both, two lines each | 6.48 |
| ... the log's heading | Inter 700, 13.6 px | 94 px, two lines | |
| The end of the Appearance and Room noise rows | Inter 400, 14 px | 160 / 125 px, never wraps: 15 letters at 320 | 6.88 / 6.35 |
| A picture's line | Inter 400, 10.88 px | 219 / 149 px, two lines and cut: 80 / 54 characters | 5.37 |
| "Included" on a picture | Inter 650, 9.92 px | 28 characters at 320 | 5.0 |
| A song in the list | Inter 500, 14 px | 316 / 246 px: 45 / 34 characters | 6.97 |
| The open group in Manage songs | Inter 600, 15 px | 200 / 130 px, never wraps: 25 / 15 letters | 7.53 |
| A song on another device | Inter 400, 13.76 px | 321 / 251 px: 47 / 37 characters | 6.79 |
| The curtain (the website) | Inter 650, 16 px; Inter 400, 13.12 px | 176 px, two lines each | 8.07; 6.48 |

| Module | Limits |
| --- | --- |
| `app-notices` | `audioBlocked`, `audioInterrupted`, `micLost`, `melodiesNotSaved`, `takeSaving` 84; `runNotSaved`, `melodiesFull` 126; `songLoaded` 49 |
| `lyrics-pick` | `empty`, `instrumental`, `unreadable` 102; `http` 109; `timeout`, `offline` 84 |
| `voice-rest` | `due` 88; `over` 85; `rest`, `resume` 11 |
| `constellation-curtain` | `opening`, `failed` 42; `restoring`, `tryAgain` 52 |
| `crash` | `title` 22; `line` 94; `copy`, `copied`, `notCopied` 14; `version` 1; `time` 4; `showLogs`, `hideLogs`, `reload` 24; `report` 20; `reset` 22; `log` 24; `logCopy`, `logCopied`, `logNotCopied` 12; `logClear` 8 |
| `theme-names` | 15 each |
| `sensitivity-names` | the three names 15; `between` 19 |
| `room-pictures` | `line` 57; `included` 28; `selected` 8 |
| `saved-names` | `majorScale`, `minorScale`, `pentatonic`, `dorian` 35; `majorScaleAt` 39; `chromaticScale` 29; `ofBeats` 24; `examples` 15; `unknown` 37 |
| `control-names` | none: names to a screen reader and tips |

**Three texts whose English is over its slot already** have the English's length and no more, and their notes say so: `between` ("Between Quiet
and Home" is 168 px of the 160), `line` (57 characters where two lines hold 54 on a phone 320 px wide) and `http` (a fourth line beside a long
name).

## Gates

Four heads stand in the table. **f51e** is the head, `f51e89a35`. **314c** is `314c766d5`, the same change on 4b3d60e1c, before #1631. **0ba8** is
`0ba8f2674`, the tree of 314c with the fixups apart. After the rebase I ran again all that can depend on #1631, and not what reads my files
alone. Logs: `logs/on-1631/` and `logs/final/`, each with the exit codes.

| Gate | On | Exit | What it said |
| --- | --- | ---: | --- |
| The pins on the code before the move, in a tree of its own (`pins-before-*.log`) | the fork | 0, 0 | 94 passed in 10 files, 10 in the app's |
| The pins, `en_US` | f51e | 0, 0 | 96 passed in 10 files, 10 in the app's |
| The pins, `de_DE` | f51e | 0, 0 | the same |
| `npx tsc --noEmit`, the root | f51e | 0 | |
| `npx tsc --noEmit`, the app | f51e | 0 | |
| The walks, and the tests nearest my files | f51e | 0, 0 | 325 passed in 24 files, 35 in the app's 5 |
| The tests of everything that reads what I moved, and the app's catalogs | f51e | 0, 0, 0 | 830 passed in 49 files, 67 in the app's 9 |
| `src/lib/i18n` | f51e | 0 | 152 passed in 9 files |
| `vitest related`, every test that the files of #1631 reach, in four shards, and the app's | f51e | 0, 0 | 898 passed in 58 files; 134 in the app's 11 |
| `vitest related`, every root test my files reach, in six shards | 314c | 0 | 13,501 passed in 993 files, none failed; one is skipped, `melody-library.test.ts:600`, as on main |
| `vitest related`, the app's, in two shards | 314c | 0 | 1,386 passed in 120 files |
| `pnpm run test:scripts` | 314c | 0 | 422 passed |
| ESLint, `--max-warnings 0`, my files of `src` and of the app | 314c | 0, 0 | eight files a part. Again on f51e for the four that read from the sync: 0 |
| Prettier, my files | f51e | 0 | all but `INDEX.md`, which its script writes |
| `gen-agent-index.mjs --check`, `git diff --check` | f51e | 0, 0 | |
| `layers.mjs` | f51e | 0 | 0 new, 0 gone, over 102 files |
| `metrics-cheap.mjs --check` | f51e | **1** | only for the four counts it does not take; none it takes got worse |
| Those four, by hand (`tools/complexity.sh`) | 0ba8 | 0 | my files have 16 functions past 15 before and after, and none past 50; import cycles 0 errors and 38 circular, as the baseline has them |
| `scan-added.py` | f51e | 0 | four finds, all the `labelled` in `aria-labelledby` |
| `once-children.mjs` | f51e | 0 | one find, a `For` that returns an element |
| `i18n-english-diff.mjs` | f51e | 0 | above |
| The builds and their asserts | 0ba8 | | Builds and sizes |

**One test of main is near its time limit, here as there.** On `347bd0c16`, the head of 01:16, three tests failed while the machine was full
(the walks' and the readers' runs ended 1): one of `tour-selectors-exist` and one of `phone-room-pickers` ("the Ear Lab names no tier...")
ran past vitest's five seconds, and what the second left on the page failed the last test of its file. Alone, `tour-selectors-exist` passed. `phone-room-pickers` failed the same way
once more, and then passed. Both passed on 314c and on f51e, in the runs above. So I timed the second on both sides, in turn, three runs each at
a load of 11 to 13: 3.5 to 4.3 s on the code before the move, 3.4 to 5.0 s on the head (`logs/final/pair-ear-picker.log`). It loads the
Ear Lab's shell inside its own five seconds; this part adds three small modules to the 194 of main, 0.5% of the source
(`tools/static-graph.mjs`). If a check of the pull request fails on it, look at the time first. I left the file as it is.

**Left to the pull request**, as you said: the whole lint and format, `metrics:check` as a whole, both whole suites, `pr:validate`, and
the builds without Cloud, for Android and for iOS.

## Builds and sizes

Mine are of `0ba8f2674`, main's are `base-build`'s of 4b3d60e1c: both from before #1631. I built nothing again for it. What this part adds is
the same to the byte. On the website the files that #1631 changed are in one chunk, `sync-store`, which the main page and the five that share its
bundle load at once, and no other page: they have 838,861 bytes left. Drum Night and Voice Mirror's pages do not load it.

| Build | Exit | Asserts | Main chunk | All .js, .css and .html |
| --- | ---: | --- | --- | --- |
| store contents | 0 | `assert-bundle` 0, "every check passed" | 5,292,662 to 5,297,139 (+4,477) | 15,887,201 to 15,891,397 (+4,196), 275 files |
| all contents | 0 | `assert-bundle` 0, "every check passed" | 5,307,535 to 5,312,020 (+4,485) | 16,260,067 to 16,264,271 (+4,204), 280 files |
| the website | 1 | all seven, one by one: 0 | see below | 26,996,570 to 27,004,321 (+7,751), 776 files |

The website's build ends 1 at Glassworks' staging step, which needs Git LFS files this container does not have; main's own ends the
same way. Its bundle was made before that step.

| First paint of the website | Main | Mine | Ceiling | Left |
| --- | ---: | ---: | ---: | ---: |
| Drum Night | 527,649 | 527,228 (**-421**) | 528,000, its bundle's own | 772 |
| Voice Mirror's four pages | 453,764 | 453,792 (**+28**) | 454,656 | 864 |
| `glass.html` | 423,411 | 423,439 (+28) | 430,080 | 6,641 |
| Piano Night | 307,746 | 310,477 (+2,731) | 384,000 | 73,523 |
| Karaoke's four pages | 398,856 | 400,033 (+1,177) | 450,560 | 50,527 |
| Guitar Night | 1,517,274 | 1,518,394 (+1,120) | 1,843,200 | 324,806 |
| the main page and the five that share its bundle | 4,685,548 | 4,690,739 (+5,191) | 5,529,600 | 838,861 |
| the other 34 (the lessons, `glass-game.html`, the cast receiver) | | 0 | | as before |

- Drum Night is lighter because the pictures' lines left the background catalog, and it does not draw the picker they went to.
- The +28 is one name more in a list of chunks to load ahead (`developer-console-arming.js`): `saved-names.js` is a chunk of its own, 1,350
  bytes, on the main page alone.
- Piano Night loads the language layer now (2,164 bytes): the picker of the room pictures is in its first load and reads messages.
- Chunk lists: `logs/native/{store,all}-0ba8f2674-chunks.txt`, `web/0ba8f2674/chunks.txt`; the pages: `logs/first-paint-bytes.log`.

## Screenshots

In `shots/`, each picture with its words beside it in a `.txt`. The phone's are store-contents builds of main (4b3d60e1c) and of mine (0ba8f2674),
with the same clock and the same random numbers (`tools/shots-s3.mjs`); the website's are the two `build:e2e` bundles (`tools/web-s3.mjs`).
Nothing but the app's own files, a stand-in for LRCLIB and a "not found" from the app's servers was answered; no request left the browser.

| Set | What | Width | Against main's |
| --- | --- | ---: | --- |
| `before-390`, `after-390` | a phone, English: 35 pictures | 390 | 33 the same to the pixel; `mic-refused-sing` and `mic-refused-karaoke` differ, as they should |
| `before-320`, `after-320` | a phone, English: 21 of them | 320 | 19 the same to the pixel; the same two differ |
| `web-before`, `web-after` | the website, English: 21 pictures | 1440, 390 | 18 the same to the pixel; three differ in a live value: the second on the crash screen's clock (two), the microphone's own reading beside the voice rest (one) |
| `pseudo-390` | a phone, `en-XA`: 35 pictures | 390 | what stays plain is data: songs, lyrics, files, the singer's own groups, the rooms' names, sizes, dates, the error's text (`logs/plain-pseudo-390.log`) |

Four sheets to look at: `sheet-mic.png` (the changed notice, before and after), `sheet-english.png`, `sheet-pseudo-1.png`, `sheet-pseudo-2.png`.

## Decisions

1. **A saved name is translated where it is drawn, and found by the whole saved text.** The names are data: a group and a melody are found
   by them, and Settings sync carries them. A scale the singer renamed keeps the singer's name, and a group a singer calls "Examples"
   reads as ours, as the plan says.
2. **The scales are messages by meaning**: `{tonic} Major Scale ({note})`, not one sentence for each of the forty names. The shorter
   ones are one message more, `{scale} ({n} beats)`, which takes the scale's name as it stands. Ten scales and three lengths need seven
   keys.
3. **"Unknown" is what a screen draws for a song without a name**, whether the name is missing or was saved as that word by a list for
   another device. In the playlist editor a singer whose song is really called "Unknown" would read the translated word; nobody could
   tell the two apart.
4. **The room's words go by the kind, never by the sentence.** `MixerCapsule.tsx` still tells a refusal by looking for "denied" in the
   English. That holds on the website, where the sentence stays English; a comment there says what must change first.
5. **All nine appearances are messages**, though a phone offers two (What moved).
6. **The curtain went into a component** because App.tsx may not grow. It has its own stylesheet, for `App.module.css` is the app shell's.
7. **The lines of the pictures left the catalog** and do not stand twice. A new room for a phone needs its line in the messages:
   without one the picker draws the catalog's, and `phone-rooms-pseudo` fails.
8. **`select` for the eight pictures' lines**, so one limit holds for all of them and the picker asks by the room's id.

## Notes for the next move

- A notice raised in an engine: put it in `app-notices.messages.ts`, and look first which pages load the file (`tools/web-pages-with.mjs`).
- `mic-errors.ts`: before its sentences become messages, `MixerCapsule.tsx` needs the kind.
- `saved-names.ts` is the place for the next name the app saves in English. The pins hold every saved name to the letter: reword one and
  the libraries that have it keep the old one, untranslated.
- The notes are in `CONVENTIONS.md` section 9: two bullets on an engine's notice and the crash screen, and the rule for saved names.
- `tools/es-over.mjs <worktree>` holds a set of Spanish drafts of these modules against the limits without touching either tree.

## Noticed and left alone

1. **The crash card with its log open does not fit a phone, and nothing scrolls.** Measured in main's own bundle at 390 px
   (`tools/crash-height.mjs`): 1,081 px high on a screen of 844, from -118 to 963, with the heading over the top edge and "Report Bug"
   and "Reset App Data" under the bottom one, until Hide Logs is pressed. At 320 px it is 1,144 px, and the version's value and the
   log's Clear are cut as well.
2. **The crash screen's Copy does nothing where the clipboard is missing.** Its way round looks for `.crash-stacktrace-content`, a class
   the CSS module no longer writes.
3. A song that came from another device without a name is saved as "Unknown" (`portable-bundle-service.ts`). Screens that draw
   the saved title without asking `shownSongName` show the English word: `karaoke-room-library.ts:91`, `wild-store.ts:235`,
   `KaraokeMobileStage.tsx:1479`, `SyncDevicesModal.tsx` (714 to 724). The website's `UvrPanel.tsx:2887` and `3097` and
   `KaraokePlaylistOverlay.tsx:108` write the word themselves.
4. `lyrics-service.ts:295` and `301` write "Unknown" for a match of LRCLIB without an artist or a title, and the lyrics finder draws it.
5. **Progress draws a saved run's melody name** (`progress-view-model.ts`, `model.ts:907` and `977`), so "C Major Scale" stays English there.
   It is numbers part 1's file now: `shownMelodyName(name)` is all it needs.
6. `KARAOKE_ROOM.examples` and `SAVED_NAMES.examples` are one word in two modules, on two screens. A test holds their English equal; the
   Spanish must be "Ejemplos" in both.
7. The exercises of the website have a sentence of their own for a refused microphone (`use-base-exercise.ts:350`), and so has the falling
   notes' engine (`falling-notes-engine.ts:70`), which nobody reads. No phone draws either.
8. The Ear Lab's list of rooms opens in no build today, so its two lines and its name are drawn by tests alone.
9. **On a phone the voice rest's button cannot be pressed in the Sing room**, where it matters most: it lies under "Exercises", and that is
   what a finger presses (`tools/pill-reach.mjs`). In Piano, Guitar and Progress it is reached.

## Numbers the code still writes by hand

For the numbers' own part. None changed.

- The voice rest: "12:34" (`formatRemaining`), and the minutes in its notices, tips and names.
- The crash screen and its log: the time (`toLocaleTimeString()` in the device's language, not the app's), "v" and the version.
- The dots of a rest: the second, also with a fraction ("Seek to 12.34 seconds").
- `Loaded "{name}" ({n} notes)`; a scale's beats, 8, 12 and 16; LRCLIB's error number.
- A group's count, `${name} (${n})`, in the playlist editor; `{confidence}%` in the song finder.

## For the next copy pass

- "Seek to 1 seconds"; "(1 notes)" in the notice of a loaded song; "1 minutes off" after a rest of one minute.
- "browser storage" in the two melody notices, which a phone draws too. `mic-errors.ts` says "browser", and only the website draws it now.
- "Unknown" beside "Unknown song" in the playlist editor, and "Unable to copy" beside "No clipboard" on the crash screen.
- "Application error" and "Application Error" for the same card.

## What is left for the next part

- **The Spanish of these ten modules** (92 keys). Your drafts stand on the names as they are. Over the limits:

| Key | Written | Limit | What fits |
| --- | ---: | ---: | --- |
| `app-notices` `micLost` | 98 | 84 | two lines of the pill; 126 would be three |
| `lyrics-pick` `http` | 126 | 109 | three lines with a short song name |
| `lyrics-pick` `timeout`, `offline` | 93, 88 | 84 | two lines |
| `voice-rest` `due`: one, many, other | 97, 101, 98 | 88 | two lines, drawn |
| `crash` `notCopied` | 16 | 14 | the button beside the error |
| `crash` `logNotCopied` | 16 | 12 | the button over the log |
| `crash` `reset` | 26 | 22 | two lines beside "Report Bug" |
| `room-pictures` `line` of the Regulator Room, the Glasshouse Bench, the Retro Analog Studio, the Rehearsal Attic | 67, 66, 70, 67 | 57 | all are whole at 390 px (80 fit) and cut at 320, as the longest English is |

  `src/lib/i18n/catalogs.test.ts` will list the same. To bring the drafts onto this head: nine of the ten modules now end in
  `EN, {}, { budgets: BUDGETS }`, and your loader goes into the `{}`. `control-names` has no limits and takes your edit as it is.
- **"Unknown" and "Examples" outside the lists** (Noticed, 3 and 4), and Progress (5).
- **The website's side**: the curtain's words are ready; the microphone's sentences, the picker's other rooms, `LegalLinks`, "Manual"
  and "System", and what the plan lists for phase 8.

**For the Spanish glossary:**

- Quiet, Home and Noisy are listed "not measured" (`docs/i18n/glossary-es.md:170`). They are measured now: 15 letters at the end of the
  row. `mic-feedback.messages.es.ts` on main quotes them as «Silencioso», «En casa» and «Ruidoso», so the names must be those.
- "Selected" on a card has 8 letters: `Elegido` (7), as elsewhere, fits. "Included": the glossary's `incluido`.
- "Dark" and "Light": use the words of `appearance.messages.es.ts` ("Dark or light").
- A tonic stays a letter in every language: "C", never "Do". The note above the messages says so.
