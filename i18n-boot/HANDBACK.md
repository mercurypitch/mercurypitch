# Hand-back: boot and the Language row (phase 0c)

Branch `feat/native-v1-i18n-boot` in `/home/user/wt/i18n-boot`, on
`origin/main` 14f609519 (fetched again at the end: main had not moved, so the
rebase was a no-op). Four commits, repository identity only, no trailers, not
pushed:

| Commit    | Title                                                                                       |
| --------- | ------------------------------------------------------------------------------------------- |
| 11ffaca66 | feat(i18n): Follow a phone only into a complete language                                    |
| 95a1337fc | feat(native): Load the language before the first frame, and draw the app again on a change |
| 9ea53596f | feat(native): A Language screen, and its Settings row where there is a choice to make       |
| 7d256701f | feat(native): Preview every language of a test build on the Developer screen               |

Round 2 (the lead review) adds two commits, 6c680d242 and 1b4e19ed8: the
Language screen, its row and the pseudo-language's words folded out of a
build that offers English alone. See the last section.

All logs are under `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/logs/`
(called LOGS below), screenshots under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/` (SHOTS).

---

## The decision first: "Match this phone" follows only into a complete language (commit 11ffaca66)

The build now knows which of its languages are complete through a second
define, `__COMPLETE_LOCALES__` (my call: a second define, not one structured
define, so `__SHIPPED_LOCALES__` and everything that reads it, the i18n Vite
plugin and assert-bundle included, stay exactly as they are).

- `apps/mercurypitch/store-contents.mjs`: `completeLocales()`, the store column
  of `LOCALES` in every build (today `['en']`), with its doc comment.
- `apps/mercurypitch/vite.config.ts`: defines `__COMPLETE_LOCALES__` from
  `completeLocales()`. The shots config inherits it from the base config.
- `vite.config.ts` (web): `__COMPLETE_LOCALES__` is `WEB_LOCALES` (English).
- `src/lib/i18n/locale.ts`: `COMPLETE_LOCALES`, read through the same `typeof`
  guard as `SHIPPED_LOCALES` (English alone under a unit test).
- `src/stores/locale-store.ts`: the rule lives here, the one writer of the app
  language. New: `followedLocale` (what "Match this phone" shows: the device's
  first language that ships complete, else English), `choiceInForce` (a stored
  language the build does not offer falls back to the phone),
  `deviceDecides` (does any complete non-English language ship, so that asking
  the device could change anything), `choiceNeedsDevice`, `wantedLocale`.
  `applyLanguageChoice` is now `setAppLocale(wantedLocale(...))`.
- `docs/agent/INDEX.md`: regenerated (locale-store moved size bucket).
- Tests: `src/lib/i18n/locale.test.ts`, `src/stores/locale-store.test.ts`,
  `apps/mercurypitch/src/store-contents.test.ts`,
  `apps/mercurypitch/src/store-contents-build.test.ts` (the all-contents build
  compiles shipped `en, es, en-XA` and complete `en`; a store binary complete
  `en`), `apps/mercurypitch/src/define-parity.test.ts` (both configs).
- The only existing assertions edited: two cases in `locale-store.test.ts`
  that followed a phone into Spanish now pass `['en', 'es']` as the complete
  list (one title gained "complete"). Their expected values are unchanged; the
  brief's rule is what made the third argument necessary.

## 1. Boot (commit 95a1337fc)

- `apps/mercurypitch/src/infrastructure/device-language.ts` (new):
  `deviceLanguageTags()` is `Device.getLanguageTag()` on a phone and
  `navigator.languages` elsewhere; a plugin that throws falls back to the web
  view and warns once. `nativeLanguageTag()` and `webViewLanguages()` are also
  what the Developer readout prints.
- `apps/mercurypitch/src/shell/app-language.ts` (new): `prepareLocale()`.
  - Fast path: where the choice needs no device and wants English (every
    store build, and today's test builds unless a language was chosen by
    hand) it sets English and `<html lang="en">` and returns: no timer, no
    device call, no load.
  - Otherwise it reads the choice, asks the device only if the choice follows
    the phone and the device can change the answer, loads the wanted
    language, and races that against `LOCALE_DEADLINE_MS` = 1,500 ms.
  - Late: the first frame is English, one warning says so, and when the
    catalogs arrive the app switches (unless a later choice was made, or the
    language turned out English): drawn again when no run is held, switched
    in place when one is (a slow catalog must never end a run).
  - Load failure: `loadLocale` (copy.ts, unchanged) never rejects and warns
    once (`[i18n] N of M "xx" catalogs did not load; those surfaces stay in
    English`). That `console.warn` is what `initGlobalErrorHandlers()` hooks
    (it feeds the developer console and `__consoleLogs`), which is the
    existing handler's route for a handled failure. The words read English by
    the layer's per-key fallback ("English, followed by the real catalog
    once it arrives").
  - The device plugin failing: the web view's languages are used, one
    warning (device-language.ts). Asking failing outright (a source that
    rejects, which `deviceLanguageTags` itself never does): English, one
    warning.
- `apps/mercurypitch/src/main.tsx`: `await prepareLocale()` after the storage
  port has hydrated and before `render()`; the header lists both additions.
  The header's new lines are worded around the word `render(`: two existing
  source tests take its first appearance in main.tsx as the call and check
  that the installs come before it.

The store build costs nothing measurable at launch:

- Unit proof (`app-language.test.tsx`, "asks nothing, loads nothing and waits
  for nothing (en)" and "(en, en-XA)"): `vi.getTimerCount()` is 0, the device
  and the loader are never called, the result is English.
- Measured, headless Chromium, navigation to `#root.loaded`, 15 launches per
  build, two rounds in opposite order (LOGS/timing-summary.log):

  | Build                    | Before, round 1 / 2 | After, round 1 / 2 |
  | ------------------------ | ------------------- | ------------------ |
  | store contents (test)    | 567 / 534 ms        | 532 / 531 ms       |
  | iOS store binary         | 457 / 445 ms        | 455 / 462 ms       |

  After minus before: store contents -35 and -3 ms, iOS binary -2 and
  +17 ms. The same build measured twice moves by up to 33 ms, so none of
  these is a cost that can be measured here. Round 1 ran base before after,
  round 2 after before base.
- Console at launch, from navigation to two seconds after `#root.loaded`,
  base against after, in the store contents and the all contents builds:
  the same 8 lines, timestamps aside, and the same 2 refused requests
  (LOGS/console/*.json; driver
  `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/bin/console-compare.mjs`).
- Bytes: see item 6 (main chunk +5,442 B raw, +1,914 B gzip -9 in the iOS
  binary).

## 2. Change (commit 95a1337fc)

- `apps/mercurypitch/src/main.tsx`: keeps `render()`'s `dispose`, and wires
  `followLanguageChanges({ redraw, reminders })`: `redraw` disposes and
  renders the same tree again; `reminders` (only where `EAR_LAB_WITH_MERC`)
  imports the reminder module and calls `relayReminders(isSprintComplete())`.
- `app-language.ts` `chooseLanguage(choice)`: stores the choice, asks the
  device if needed, loads, then `redrawIn`: end runs, show the language, set
  `document.documentElement.lang`, draw once, hand the focus to the chosen
  row (`takeChoiceFocus`), lay the reminders out. Nothing is drawn again for
  the language already shown, and a later quick choice overtakes an earlier
  one (a turn counter).
- `src/features/ear-lab/merc/reminder.ts`: `relayReminders(todayDone)` forgets
  the in-memory "already laid out today" key and renews: the same ids are
  scheduled again with the words of the language now shown. Off means
  nothing is touched. Today the reminder's words are plain English in
  `merc-lines.ts` (`REMINDER`), which this branch does not touch (Merc's
  speech), so a change sets the same English words again until they move
  onto the layer; the test mocks them onto it to prove the words then
  follow.
- `apps/mercurypitch/src/shell/run-shell-store.ts`: `endRunsForRedraw()`
  (8 lines; the file is now 798 lines, so it stays out of the metrics'
  "files over 800 lines" count).

Proof that nothing running is left on screen, or the guard:

- Settings, so the Language screen, CAN be reached mid-run: the run's corner
  column has More, and a room's options end with All settings
  (`pushSettingsSection`). `pushScreen` does not park. So it is guarded.
- Guard: before disposing, the run on screen ends as Stop ends it
  (`finishRun`: Keep alert and column closed, the room's `stop()`), and any
  run the shell still holds (parked, or an ended take) is let go of
  (`releaseRun`). The pushed stack is kept, so the singer lands back.
- Then `dispose()` unmounts every room and runs every cleanup in the tree.
  Rooms the shell's run machine does not drive (the Ear Lab, Piano, Guitar)
  are not under the guard: they rely on their own cleanups (the Ear Lab's
  drills release the microphone in theirs, for one). I did not walk each of
  them with a sound playing; the device check (item 7) asks for it.
- Tests: `app-language.test.tsx` "ends a run on screen as Stop does, before
  the app is drawn again" (order `['stop', 'redraw while browsing']`), "lets
  go of a parked run" (no stop, parked false, owner null);
  `run-shell-store.redraw.test.ts` (active, paused, parked, ended take,
  stack kept, nothing held touches nothing). Mutation check: with the
  guard's `finishRun` line and the boot's fast path both taken out, 5 tests
  turn red, the three guard tests and the two no-cost boot tests
  (LOGS/tests/mutation-3.log); restored, they pass.
- In the browser (test build): choosing Español from the Language screen and
  the pseudo-language from the Developer screen both came back on the same
  screen, chosen row checked and focused (item 6).

## 3. The Language screen and its row (commit 9ea53596f)

- `apps/mercurypitch/src/shell/settings/language.messages.ts` (new):
  `defineCopy('i18n:language', EN)`, English only, translator note on top:
  title, "Match this phone ({language})" and its iPad and tablet forms,
  "Translation in progress. Some screens are still in English.",
  "Pseudo-language", "Chosen on the Developer screen".
- `apps/mercurypitch/src/shell/settings/language-choices.ts` (new): one list
  for both screens. `offeredLanguages` (no pseudo), `languageRowShown` (more
  than one offered language), `languageName` (endonym from `LANGUAGE_NAMES`,
  or "Pseudo-language"), `matchLabel` (phone, iPad, tablet), `languageRows`
  (the in-progress sub on each language not in the complete list).
- `apps/mercurypitch/src/shell/settings/LanguageScreen.tsx` (new): built like
  `AppearanceScreen`, a radiogroup of `SettingsChoice` rows; "Match this phone
  (<endonym>)" first, then each offered language as its endonym. Kept by
  place (`Index`) so a row under a finger stays while its words change. If
  the pseudo-language was chosen on the Developer screen it shows as a
  checked row of its own, marked so, and is not chosen here. The choice is
  the device-local `mp_language` key, as before (not synced, like the theme).
- `pushed-screen-ids.ts`: `'language'` (a Settings child).
- `ShellScreens.tsx`: the route, and the title from `LANGUAGE.title`.
- `SettingsScreen.tsx`: the row right under Appearance, inside
  `<Show when={languageRowShown()}>`, its value the endonym of the language
  shown; header comment says when it exists.
- `icons.tsx`: `LanguageIcon` (monoline globe, house style).
- `apps/mercurypitch/scripts/probe-bundle.mjs`: its Save-your-progress order
  check now accepts Language as the last row of the phone's group.

## 4. The Developer screen's Language preview (commit 7d256701f)

- `apps/mercurypitch/src/shell/LanguagePreview.tsx` (new): "Match this phone",
  each offered language (Spanish marked in progress), and the
  pseudo-language where the build ships it, with a line saying what it is.
  A choice is the same `chooseLanguage` as the Language screen. Below it,
  "What the phone says": `Device.getLanguageTag()` (or "Not on a phone",
  "Asking", or "No answer: the plugin failed") and `navigator.languages`, for
  the device check in item 7.
- `DeveloperScreen.tsx`: a "Language" section of its own after Welcome. The
  Developer screen is a lazy import behind `DEVELOPER_AVAILABLE`
  (NativeShell.tsx), so a store binary carries none of it (checked: no
  "Language preview", no "What the phone says", no `i18n:pseudo` in either
  binary).

## 5. Tests

Red first, then green; raw logs in LOGS/tests/.

| Log                       | Result                                                     |
| ------------------------- | ---------------------------------------------------------- |
| red-1-locale.log          | 1 failed, 13 passed                                        |
| red-1-defines.log         | 5 failed, 46 passed (3 files)                              |
| green-1-locale.log        | 14 passed                                                  |
| green-1-defines.log       | 51 passed                                                  |
| red-2-locale-store.log    | 10 failed, 13 passed                                       |
| green-2-locale-store.log  | 149 passed (8 files)                                       |
| red-3-native.log          | 9 of 10 files fail (modules missing), 10 failed, 40 passed |
| red-3-reminder.log        | 2 failed                                                   |
| green-3-native.log        | 98 passed (10 files)                                       |
| green-3-reminder.log      | 2 passed                                                   |
| mutation-3.log            | guard and fast path removed: 5 failed (as they should)     |
| green-final-native.log    | 160 passed (15 files, on the committed tree)               |
| green-final-root.log      | 413 passed (48 files, on the committed tree)               |

What the brief asked for, and where it is (each asserts what a person sees
or what the code returns: words, checked rows, focus, `<html lang>`, calls):

- Boot with each choice and device language: `app-language.test.tsx`
  "follows a phone set to a complete language" (Hola), "keeps a phone set to
  a language still being translated in English, without asking it", "shows a
  language still being translated to a singer who chose it", "gives English
  to a phone set to a language the build does not offer", "follows the phone
  where the stored language is one the build no longer offers", "shows the
  pseudo-language where it was chosen".
- Deadline: "starts in English past the deadline, and switches when the words
  arrive" (first frame Hello, one warning, then Hola, drawn again once,
  lang es); "switches in place ... while a run is going, and draws nothing
  again"; "leaves a choice made while the words were late to decide".
- Load failure: "goes on in English when the words fail to load, and says so
  once"; device failure: "starts in English when the phone will not say".
- Re-mount and lang: "draws the app again once, in the new language", "tells
  VoiceOver and TalkBack the language, on <html lang>", "draws nothing again
  for the language already shown", "takes the later of two quick choices",
  "hands the focus to the row that was chosen"; and
  `LanguageScreen.test.tsx` "after a change of language: is on screen again,
  with the new choice marked and focused" (real ShellScreens, real redraw).
- Reminders: `app-language.test.tsx` "lays the reminders out again" and
  `src/features/ear-lab/merc/reminder-language.test.ts` (same ids, English
  before, pseudo-language words after; nothing while off).
- Row visibility by build column: `language-choices.test.ts` (from the real
  `shippedLocales` of each column, with and without the Developer screen),
  `SettingsScreen.language.test.tsx` (row right after Appearance, value
  "English" then "Español", pushes `language`; absent with en and en-XA),
  `SettingsScreen.test.tsx` (absent in the default English-only setup).
- In-progress mark: `LanguageScreen.test.tsx` rows, exact text;
  `language-choices.test.ts`; no mark once Spanish is complete.
- Developer preview only where the Developer screen is:
  `DeveloperScreen.test.tsx` ("the Language preview" section under Welcome),
  `LanguagePreview.test.tsx` (rows, pseudo switch, no pseudo where the build
  lacks it, the plugin readout on a phone and off one), and the store binary
  walks and string checks in item 6.
- Pseudo sweep: the Language screen in pseudo is fully on the layer but the
  endonyms (`expectFullyTranslated`), and its first row reads
  `⟦Ṁàţçĥ ţĥîš þĥöñé (English)···⟧`.

## 6. Proof on builds

Built from this tree with `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/bin/build-shape.sh`,
which sets the env as the PR Gate does and runs `assert-bundle.mjs` (plus
`--android-assets` after `cap sync android`, and
`assert-no-portable-console.mjs --store-binary` for the binaries). Base =
this worktree at origin/main, built before the first edit; after = the
committed tree (every after build ran later than the last edit). Logs:
LOGS/builds/{base,after}-<shape>-{build,sync,assert,console}.log,
chunk lists `-chunks.txt`, summaries `-summary.md`, diff
LOGS/builds/chunk-diff.txt.

| Shape                         | Build | Sync | assert-bundle | console check | Languages line      | Files before / after |
| ----------------------------- | ----- | ---- | ------------- | ------------- | ------------------- | -------------------- |
| store contents (dev)          | 0     |      | 0             |               | `en, en-XA`         | 273 / 274            |
| iOS store binary              | 0     |      | 0             | 0             | `en`                | 246 / 247            |
| Android store binary          | 0     | 0    | 0             | 0, 0          | `en`                | 246 / 247            |
| all contents (test)           | 0     |      | 0             |               | `en, es, en-XA`     | 277 / 278            |
| store less KARAOKE_IMPORT     | 0     | 0    | 0             |               | `en, en-XA`         | 269 / 270            |

Base builds: same exit codes, LOGS/base-builds.log.

Chunk changes, hashes stripped (full list in chunk-diff.txt):

- Every shape: the main chunk (the largest `index-*.js`) grows by 5,442 B
  (both binaries) to 5,577 B (all contents). That is the boot code, the
  device module, the store rule, and the Language screen with its row,
  which a store build carries but never shows (see Decisions).

  | Shape                | Main chunk raw, before to after  | gzip -9          | gzip -6          |
  | -------------------- | -------------------------------- | ---------------- | ---------------- |
  | iOS store binary     | 4,492,383 to 4,497,825 (+5,442)  | +1,914           | +2,560           |
  | Android store binary | 4,494,979 to 4,500,421 (+5,442)  | +2,622           | +2,608           |
  | store contents       | 4,510,385 to 4,515,957 (+5,572)  | +1,608           | +1,641           |
  | all contents         | 4,514,947 to 4,520,524 (+5,577)  | +2,365           | +2,001           |
  | less KARAOKE_IMPORT  | 4,441,623 to 4,447,185 (+5,562)  | +2,496           | +1,852           |

- Every shape: one new chunk, `reminder-*.js` (10,794 B; 10,747 B in the
  build without Karaoke import): the reminder module and Merc's lines,
  split out of the Ear Lab's `entry-*.js` (-9,644 B; -9,597 B) because
  main.tsx now imports it dynamically for the relay. It loads with the Ear
  Lab, as before, or on a change of language; nothing at launch. Whole
  dist: binaries +6,592 B, store contents +8,105 B, all +8,115 B, less
  KARAOKE_IMPORT +8,072 B.
- Test builds only: `DeveloperScreen-*.js` +1,366 to +1,370 B (the preview).
- A handful of chunks move by 1 to 6 bytes: renamed imports between chunks.
  None in the binaries, whose only changes are the three above.

What a singer sees in the store binaries, checked in a browser
(LOGS/shots-ios.log, shots-android.log, shots-base-ios.log; ports 5453,
5454, 5455): boots with `lang="en"`, More is exactly `karaoke, piano,
guitar, leagues, legend, account, settings` (no Developer), Settings rows
exactly `account, microphone, storage, this-phone, appearance,
save-progress, cloud-status, cloud-plan, cloud-restore, rooms-sing,
rooms-karaoke, usage-counts, about`, before and after. The iOS binary's
Settings screenshot before and after is byte-identical
(`/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/base-ios/binary-settings.png`,
`/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/ios/binary-settings.png`;
Android: `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/android/binary-settings.png`).
A binary names the production API host; its 2 requests per walk were
refused inside the browser, so nothing reached it.
Store contents test build (LOGS/shots-store.log, port 5452): no Language
row; the Developer preview offers Match this phone (English), English,
Pseudo-language
(`/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/store-settings.png`,
`/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/store-developer-language-preview.png`).

Strings in the builds (files containing each, out of every file in the
dist):

| String                           | iOS binary before | iOS / Android after | store contents before / after |
| -------------------------------- | ----------------- | ------------------- | ----------------------------- |
| `Language preview`               | 0                 | 0 / 0               | 0 / 1                         |
| `What the phone says`            | 0                 | 0 / 0               | 0 / 1                         |
| `i18n:pseudo`                    | 0                 | 0 / 0               | 1 / 1                         |
| `i18n:language`                  | 0                 | 1 / 1               | 0 / 1                         |
| `Match this phone`               | 0                 | 1 / 1               | 0 / 1                         |
| `Translation in progress`        | 0                 | 1 / 1               | 0 / 1                         |
| `Pseudo-language`                | 0                 | 1 / 1               | 0 / 1                         |
| `Chosen on the Developer screen` | 0                 | 1 / 1               | 0 / 1                         |

In the binaries, the five found come with the Language screen's messages in
the main chunk; none of them can be on screen there (see Noticed).

Test build, all contents, served by `vite preview` on 127.0.0.1:5451 with
every request to another host refused (3 refused, all to the dev API
host), 390 x 844 at device scale 2 (LOGS/shots-test.log, all 13 checks
pass; driver `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/bin/shots.mjs`):

- `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/01-settings-language-row.png`:
  Settings, Language right under Appearance, value English.
- `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/02-language-screen.png`:
  Match this phone (English) checked, English, Español with the
  in-progress line.
- `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/03-language-screen-espanol-chosen.png`:
  after choosing Español: drawn again, back on Language, Español checked
  and focused, `lang="es"` (the words stay English: no Spanish catalog
  exists yet).
- `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/04-developer-language-preview.png`:
  the Developer screen's Language section.
- `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/05-developer-in-pseudo.png`:
  after choosing the pseudo-language there: the Developer screen again,
  `lang="en-XA"`, the moved words in brackets, the endonyms and the
  Developer screen's own English plain.
- `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/06-settings-in-pseudo.png`:
  Settings in the pseudo-language: only the Language row is on the layer so
  far, which is what the pseudo-language is for. The readout in the browser
  printed `Not on a phone` and `en-US`; no console line naming i18n or the
  language came up during the walk.
- Then a reload: the first frame was already `lang="en-XA"` (stored choice
  read before the first render).

Web build: `pnpm run build:e2e` stops in the Glassworks `writeBundle` step
because this worktree's 428 Git LFS files are pointers
(`glass3d/merc-v2-meshopt.glb`), after every page and chunk is written
(LOGS/web-build-e2e.log). Every assert of `build:e2e` was then run on that
output, all exit 0 (LOGS/web-asserts.log), first paint included
(`node scripts/assert-first-paint-budgets.mjs dist`, report in
LOGS/web-first-paint-report.log).

## 7. What only a phone can tell (for the next test build)

What the plugin does, read from `@capacitor/device` 8.0.3: iOS returns
`Locale.preferredLanguages[0]`, Android `Locale.getDefault().toLanguageTag()`,
the web `navigator.language`. Whether iOS and Android report the phone's own
language inside a web view of an app that declares English alone is the open
question. Do not assume either way; write down what the screen prints.

Where to read it: the test build (all contents), More, Developer, section
Language, group "What the phone says": two lines, `Device.getLanguageTag()`
and `navigator.languages`. Note both exactly, with capitals and region.

iPhone:

1. With the phone in English: open the readout, write down both lines.
2. Settings, General, Language and Region: add Español and make it the
   iPhone Language. Open the app again (from the app switcher if it was
   open, and once more after closing it fully): write down both lines and
   the first row of the section ("Match this phone (...)").
3. Settings, Mercury Pitch: say whether a Language entry appears, and what
   it offers.
4. Preferred languages English first, Español second: both lines again.
5. Put the phone back in English.
6. Optional, the change while running: start a run in Sing, open the corner
   column, More, Settings, Language, Español. Say whether the run stopped,
   whether the orange microphone dot went off, whether any sound went on,
   and which screen the app came back to. Then the same from the Ear Lab
   with a drill playing, and from Piano with a note held: say whether any
   sound or the microphone dot stayed on after the change.
7. Optional: with Español chosen by hand, turn VoiceOver on over a Settings
   row and say whether it reads with a Spanish or an English voice (this is
   what `<html lang>` should change).

Android:

1. With the phone in English: both lines.
2. Settings, System, Languages: add Español and drag it to the top. Go back
   to the app without closing it: say whether it restarted, then write down
   both lines; close it fully, open it, both lines again.
3. Android 13 and later: Settings, Apps, Mercury Pitch, Language. Say
   whether it exists and what it offers; if it does, set the app to Español
   with the phone in English and write down both lines.
4. Español second, English first: both lines.
5. Put the phone back in English.
6. The same optional run check (green microphone dot) and a TalkBack check.

What it decides: if both platforms print the phone's language, "Match this
phone" can follow a complete language as built. If either prints English
while the phone is in Spanish, that platform needs its own localization
files (out of scope here) before "Match this phone" can follow it there.

---

## Gates (final tree, exit codes)

| Gate                                                                     | Exit | Log                                                      |
| ------------------------------------------------------------------------ | ---- | -------------------------------------------------------- |
| root `pnpm check` (typecheck, lint:fix, fmt:write; tree clean after)     | 0    | LOGS/root-check.final.log                                |
| root `pnpm run metrics:check` (no regressions against the baseline)      | 0    | LOGS/metrics-check.final.log                             |
| root `pnpm run test:scripts` (386 pass)                                  | 0    | LOGS/test-scripts.log                                    |
| root `npx vitest related --run <36 changed files>` (37 files, 326 tests) | 0    | LOGS/root-related.log                                    |
| `node scripts/gen-agent-index.mjs --check`                               | 0    | LOGS/gen-agent-index-check.final.log                     |
| `apps/mercurypitch` `pnpm check` (tsc, eslint, prettier)                 | 0    | LOGS/app-check.try4.log                                  |
| `apps/mercurypitch` `npx vitest run` (279 files, 2,998 tests)            | 0    | LOGS/app-suite.log                                       |
| five native builds with assert-bundle (and console, sync)                | 0    | LOGS/builds/after-*.log                                  |
| web build asserts incl. first paint (on the written output, see 6)       | 0    | LOGS/web-asserts.log                                     |
| `pnpm pr:validate` (index, format of 36 files, lint of 33, whitespace)   | 0    | LOGS/pr-validate.final.log                               |

Earlier runs that failed and were fixed before the commits: app check
(lint: an `import()` type and a `void` type in tests, import order;
prettier on five files), metrics (a test block whose only assertion was a
helper the counter cannot see: an explicit `expect` added), the app suite
(two existing tests read the first `render(` in main.tsx, which my header
comment had become: reworded).

## Decisions where the brief left a choice

- A second define, `__COMPLETE_LOCALES__`, over one structured define (above).
- The device is asked only where its answer can change the language
  (`deviceDecides`): today no build asks it at launch, so the store build's
  launch has no plugin call at all.
- A stored language the build does not offer means "Match this phone", on
  the screen and at launch.
- Catalogs past the deadline while a run is held switch the language in
  place rather than draw again: a slow file must not end a run.
- A redraw ends the run on screen as Stop does instead of parking it: the
  redraw throws away the room state a paused run would come back to (the
  Sing room's run state lives in its component), so a parked run could only
  come back broken. A parked run elsewhere is let go of, as when another
  room's run takes over.
- The Settings row's value is the language shown (an endonym), not the
  choice ("English" while following an English phone).
- The pseudo-language, once chosen on the Developer screen, shows on the
  Language screen as its own checked row, marked "Chosen on the Developer
  screen", so the screen never reads as if nothing were chosen; it cannot
  be chosen there.
- The Developer preview also has "Match this phone" (the store-contents
  test build has no Language row, so this is its way back) and the plugin
  readout for item 7.
- The reminders are re-laid through a dynamic import from main.tsx, so a
  change also fixes reminders set in an earlier launch, at the cost of one
  split chunk. A registry filled by the Ear Lab would avoid the split but
  miss those.
- The Language screen is compiled into every build. Folding it out of store
  builds needs a third build constant ("offers more than one language"),
  since `languageRowShown()` is a filter over the define's list, which the
  minifier does not fold. For a part of the 5.4 KB (the boot code is the
  rest) I chose not to add one; it is a small change if wanted.

## Noticed and left alone

- Total load failure keeps the chosen language as the app language: the
  words read English (per-key fallback, and the real catalog would show if
  it arrived), but `<html lang>`, number and date formats and the Settings
  row name the chosen language. Making it fully English needs `loadLocale`
  to report failure; its return type is pinned by an existing test.
- `installChunkLoadRecovery()` reloads the page once on `vite:preloadError`,
  so a catalog chunk that fails to load on a phone would reload the app
  once before the fallback above applies.
- Reminders laid out in an earlier launch keep their words if the language
  changes between launches through the phone (not through the app) until
  the Ear Lab opens; only possible once a second language is complete.
- The store binaries carry the Language screen's English copy, including
  "Pseudo-language" and "Chosen on the Developer screen", which cannot
  appear there (the pseudo-language itself, `i18n:pseudo`, is not there).
- In the pseudo-language the Settings Language row's value ("Pseudo-language"
  padded) is cut off with an ellipsis at 390 px; real endonyms are short.
  Character budgets are out of scope here.
- The rooms the run machine does not drive (the Ear Lab, Piano, Guitar) are
  left to their own cleanups on a redraw; not walked with a sound playing
  (item 2, and step 6 of the device check).
- A tester who replays the onboarding and then changes the language with
  the Sing tab under the stack may get the onboarding opened by the redraw,
  since what opens it runs again on mount (read in the code, not
  reproduced). Onboarding files are not mine to touch here.
- The repository's `@playwright/test` 1.60 has no installed browser here; the
  walks used the machine's Playwright 1.63 from a scratch script, not the
  repository's probes.

---

## Round 2: nothing of the Language screen in a store binary

The lead review asked for one change: a store binary carries nothing a
phone cannot reach. Two commits on top of the four, same branch, base still
`origin/main` 14f609519 (fetched before the gates and again at the end: main
had not moved, so the rebase was a no-op). Repository identity only, no
trailers, not pushed.

| Commit    | Title                                                                               |
| --------- | ----------------------------------------------------------------------------------- |
| 6c680d242 | feat(native): Compile the Language screen out of a build that offers English alone |
| 1b4e19ed8 | feat(native): Hold each bundle to the Language screen its languages call for       |

### What changed, file by file

- `scripts/vite-i18n-languages.mjs` (and `.d.mts`): `PSEUDO_TAG` and
  `offersLanguageChoice(locales)`, more than one language besides the
  pseudo-language: the one rule both configs compile.
- `vite.config.ts` (web) and `apps/mercurypitch/vite.config.ts`: the third
  constant, `__LANGUAGE_CHOICE__`, from that rule over the build's own
  languages. Web `false`; store binary `false`; the store column's test
  build (`en, en-XA`) `false`; all contents `true`.
  `apps/mercurypitch/shots/vite.config.ts` forces the store column's value,
  as it does its languages.
- `src/lib/i18n/locale.ts`: `LANGUAGE_CHOICE`, guarded by `typeof` like the
  other two; false under a unit test.
- `SettingsScreen.tsx`: the row is `{LANGUAGE_CHOICE ? <SettingsRow …/> : null}`.
  The Round 1 `<Show when={languageRowShown()}>` kept it in every bundle.
- `ShellScreens.tsx`: the route `LANGUAGE_CHOICE ? <LanguageScreen /> : null`
  and the title `LANGUAGE_CHOICE ? LANGUAGE.title : ''`.
- `run-shell-store.ts`: `pushScreen` refuses `language` without a choice,
  beside Developer, Leagues, Community and Voice Constellation.
  `pushed-screen-ids.ts` is types only (a union), so nothing of it reaches
  a bundle and there is nothing to fold.
- `pseudo-row.messages.ts` (new): "Pseudo-language" and "Chosen on the
  Developer screen" as their own surface, `i18n:pseudo-row`, moved out of
  `language.messages.ts`, which keeps the title, the three "Match this …"
  and the in-progress mark. `language-choices.ts` and `LanguageScreen.tsx`
  reach it only behind `PSEUDO_AVAILABLE` (`VITE_PORTABLE_CONSOLE === 'true'`,
  the Developer screen's constant, or a unit test). `languageRowShown()` is
  gone; the tests use `offersLanguageChoice`.
- `bundle-languages.mjs` (`languageScreenChecks`, `languageScreenPhrases`,
  `surfacePhrases`) and `assert-bundle.mjs`: two LANGUAGES checks per
  bundle root (dist, and the Android assets after a sync):
  - a build with a choice must carry the screen (`language-screen`) and
    `i18n:language`;
  - English alone, with the Developer screen: no screen; its words are
    allowed, for the preview;
  - English alone, without it (both store binaries): no screen, no
    `i18n:language`, and not one phrase of `language.messages.ts`, read from
    the source. One-word messages are left to the id, since the base binary
    already carries "Language" for another use;
  - `i18n:pseudo-row` exactly where the pseudo-language is offered, and
    none of its phrases where it is not.
- `run-shell-store.ts` is now exactly 800 lines by the ratchet's count (the
  limit is more than 800): I shortened my own `endRunsForRedraw` comment to
  make room. The next line added there needs a piece moved out first.

### Tests, red then green

New: `run-shell-store.language.test.ts` (Language refused without a
choice, lands over Settings with one); `define-parity.test.ts` "the
language choice constant" (three builds, with their languages);
`vite-i18n-languages.test.mjs` (the rule over five lists, and the tag);
`locale.test.ts` (false under a unit test; `PSEUDO_TAG` equals
`PSEUDO_LOCALE`); `bundle-languages.test.mjs`, 8 tests (every pass and
every failure of both checks on stand-in bundles). The Settings and
Language screen suites now compute `LANGUAGE_CHOICE` from the same rule
over their stand-in languages; the routes and redraw suites run as a build
with a choice.

| Log (LOGS/r2/tests/)                | What it shows                                                                                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| red-r2-assert-round1-ios.log        | the new assert on the Round 1 iOS binary: exit 1, only the two new checks fail (the screen, the three "Match this …", the in-progress mark; then the pseudo words)  |
| red-r2-assert-round1-android.log    | the same on the Round 1 Android binary                                                                                                                                |
| red-r2-push-guard.log               | guard removed: `expected [ 'settings', 'language' ] to deeply equal [ 'settings' ]`                                                                                   |
| red-r2-define-left-out.log          | app define left out: 3 failed, the existing parity test among them                                                                                                    |
| red-r2-row-unfolded.log             | row unfolded: "is not there in a build that offers English and the pseudo-language alone" fails                                                                      |
| green-r2-app-try1.log               | 15 files, 176 tests                                                                                                                                                   |
| green-r2-root-try1.log, -node-…     | 2 files, 19 tests; `node --test` 9                                                                                                                                    |

Each mutation was restored and compared byte for byte; the tree is clean.

### Proof on builds (label r2, LOGS/builds/r2-\*)

| Shape                 | Build | Sync | assert-bundle       | Console | Languages     | The new checks say                                                       |
| --------------------- | ----- | ---- | ------------------- | ------- | ------------- | ------------------------------------------------------------------------ |
| iOS store binary      | 0     |      | 0                   | 0       | `en`          | none of the Language screen; none of the pseudo-language's words         |
| Android store binary  | 0     | 0    | 0 (dist and assets) | 0, 0    | `en`          | the same, in both roots                                                  |
| store contents (dev)  | 0     |      | 0                   |         | `en, en-XA`   | no screen, its words only for the preview; names the pseudo-language     |
| all contents (test)   | 0     |      | 0                   |         | `en, es, en-XA` | carries the screen; names the pseudo-language                          |
| less KARAOKE_IMPORT   | 0     | 0    | 0 (dist and assets) |         | `en, en-XA`   | as store contents                                                        |

Main chunk (the largest `index-*.js`), bytes: base, Round 1, Round 2, and
Round 2 against base and against Round 1. gzip with the gzip tool, as in
Round 1.

| Shape                | Raw                                    | gzip -9                              | gzip -6                              |
| -------------------- | -------------------------------------- | ------------------------------------ | ------------------------------------ |
| iOS store binary     | 4,492,383 / 4,497,825 / 4,495,466 (+3,083, -2,359) | 1,440,647 / 1,442,561 / 1,441,912 (+1,265, -649) | 1,442,735 / 1,445,295 / 1,443,924 (+1,189, -1,371) |
| Android store binary | 4,494,979 / 4,500,421 / 4,498,062 (+3,083, -2,359) | 1,441,423 / 1,444,045 / 1,442,622 (+1,199, -1,423) | 1,443,482 / 1,446,090 / 1,445,340 (+1,858, -750) |
| store contents       | 4,510,385 / 4,515,957 / 4,514,015 (+3,630, -1,942) | 1,447,425 / 1,449,033 / 1,448,555 | 1,449,428 / 1,451,069 / 1,450,661 |
| all contents         | 4,514,947 / 4,520,524 / 4,520,457 (+5,510, -67)    | 1,448,546 / 1,450,911 / 1,450,880 | 1,450,612 / 1,452,613 / 1,452,644 |
| less KARAOKE_IMPORT  | 4,441,623 / 4,447,185 / 4,445,253 (+3,630, -1,932) | 1,423,315 / 1,425,811 / 1,425,421 | 1,426,133 / 1,427,985 / 1,427,575 |

In the binaries every other chunk is byte for byte Round 1's; the whole
binary dist is +4,233 B over base (Round 1: +6,592). In the two test
builds of the store column, `DeveloperScreen-*.js` grows by 855 B: the
Language screen's words and the language names now live where that build
reaches them, the preview. All contents keeps the screen, so it barely
moves.

Exact string literals in the binaries' main chunk (assert-bundle's own
reader), base / Round 1 / Round 2, iOS and Android alike: "Language"
1 / 2 / 1 (the base's own other use); "Match this phone ({language})",
"Match this iPad ({language})", "Match this tablet ({language})",
"Translation in progress. Some screens are still in English.",
"Pseudo-language", "Chosen on the Developer screen", "i18n:language",
"English", "Español": 0 / 1 / 0 each; "i18n:pseudo-row" 0 / 0 / 0;
`language-screen` anywhere in the assets: 0 / 1 / 0.

### Walks (headless Chromium, 390 x 844, every other host refused)

Ports 5455 to 5458: another builder held 5450 to 5453.

- Test build (all contents), 14 checks, all pass (LOGS/r2/shots-test.log,
  SHOTS/r2-test/): the row under Appearance; the screen; Español chosen,
  the singer kept there, the focus back on its row; the Developer preview
  with every language and the pseudo-language; the switch to it; Settings
  in it; new this round, the Language screen in the pseudo-language ending
  with its checked row in its own words
  (`/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/shots/r2-test/07-language-screen-in-pseudo.png`);
  and a reload that draws its first frame in it. Screenshots 01 to 06 match
  Round 1's pixel for pixel but for the console's count badge (at most 130
  pixels, in one 17 x 17 box).
- Store contents test build: no row; the preview offers English and the
  pseudo-language (LOGS/r2/shots-store.log).
- Both binaries: English, no Developer in More, no Language row; the
  Settings screenshot is byte for byte the base iOS binary's
  (LOGS/r2/shots-ios.log, shots-android.log).
- Launch console, store contents and all contents: the same lines as base
  and as Round 1, apart from the clock (LOGS/console/r2-\*.json).

### Gates (final tree, exit codes)

| Gate                                                                                  | Exit | Log (LOGS/r2/)                             |
| ------------------------------------------------------------------------------------- | ---- | ------------------------------------------ |
| root `pnpm check` (13 warnings, none in this branch; tree clean after)                | 0    | root-check.final.log                       |
| root `pnpm run metrics:check`                                                         | 0    | metrics-check.final.log                    |
| root `pnpm run test:scripts` (387 pass)                                               | 0    | test-scripts.final.log                     |
| root `npx vitest related --run <46 changed files>` (37 files, 328 tests)              | 0    | root-related.log                           |
| `node scripts/gen-agent-index.mjs --check`                                            | 0    | gen-agent-index-check.final.log            |
| `apps/mercurypitch` `pnpm check`                                                      | 0    | app-check.final.log                        |
| `apps/mercurypitch` `npx vitest run` (280 files, 3,011 tests)                         | 0    | app-suite.log                              |
| five native builds with assert-bundle (and sync, console)                             | 0    | ../builds/r2-\*, r2-builds.log one level up |
| web asserts incl. first paint, on the written output (build:e2e stops in the Glassworks LFS step, as in Round 1) | 0 | web-asserts.log, web-build-e2e.log |
| `pnpm pr:validate` (45 files formatted, 35 linted, whitespace)                        | 0    | pr-validate.log                            |

Fixed on the way: prettier on three test files, and on
`scripts/vite-i18n-languages.d.mts`, which no `pnpm check` formats (root
formats `src`, the app its own folder); `pr:validate` would have caught it.

### Superseded, and noticed

- Two Round 1 notes no longer hold: "The Language screen is compiled into
  every build" (Decisions) and "The store binaries carry the Language
  screen's English copy" (Noticed).
- The pseudo-language's words are a surface of their own now, so the
  all-contents build lists `i18n:pseudo-row` among Spanish's gaps (3
  surfaces, not 2). When Spanish joins the store column, its test build
  will want `pseudo-row.messages.es.ts` (two short lines, for testers)
  beside `language.messages.es.ts`; the binaries will not carry it.
- About 2 KB of the 3,083 B a binary still adds is boot code that a build
  offering English alone never runs past its first check: the rest of
  `prepareLocale` after `!choiceNeedsDevice() && wantedLocale([]) === 'en'`
  (414 B: the deadline and the late switch), the redraw it can call and
  its wiring in `main.tsx` (which is also what splits `reminder-*.js` out
  of the Ear Lab's chunk), the device ask (`device-language.ts`) and the
  catalog loader (`loadLocale`, 364 B). Measured on the minified chunk,
  not built. A fourth constant ("offers a language besides English", the
  pseudo-language included) with an early return in `prepareLocale` and a
  conditional around the wiring would fold it. I left it: it changes the
  boot you accepted, so it is your call.

---

## Rebase (round 3): onto main c00c2fe0a (#1544)

New head `ccbf165c3`: seven commits on `origin/main` c00c2fe0a, fetched again
at the end (unmoved). Author and committer are the repository identity on
all seven, no trailers, not pushed. Logs for this round: LOGS/r3/.

| Commit    | Title                                                                                       |
| --------- | ------------------------------------------------------------------------------------------- |
| 80d80e46f | feat(i18n): Follow a phone only into a complete language                                    |
| 5c45ed5fc | feat(native): Load the language before the first frame, and draw the app again on a change |
| 63339511f | feat(native): A Language screen, and its Settings row where there is a choice to make       |
| 589194332 | feat(native): Preview every language of a test build on the Developer screen               |
| 067947145 | feat(native): Compile the Language screen out of a build that offers English alone         |
| bd471f053 | feat(native): Hold each bundle to the Language screen its languages call for               |
| ccbf165c3 | test(native): Pin the Language screen's first row on an Android tablet (new, see below)    |

### Conflicts

None stopped the rebase. Git applied all six commits on its own, since #1544
and this branch change different hunks of the three files. `git range-diff`
shows every commit patch-identical to before. I checked each file anyway:

- `apps/mercurypitch/scripts/assert-bundle.mjs`: both sides are there.
  #1544's `carriedWith('PREMIUM_EXERCISES', 'KARAOKE_IMPORT')` with
  `i18n:first-note-songs-cloud` is in KARAOKE_STAGE_2, and the Language
  screen checks (import, `languageScreenPhrases`, `languageScreenChecks`) are
  in LANGUAGES.
- `apps/mercurypitch/scripts/bundle-languages.test.mjs`: both. #1544's
  repo-state test expects First note's Cloud module filed under Cloud's
  switch ("1 surface in *.cloud.messages.ts"), and my describe block for the
  Language screen and the pseudo-language row follows it.
- `docs/agent/INDEX.md`: git merged the two hunks (#1544's First note size,
  my locale-store bucket). I regenerated it with
  `node scripts/gen-agent-index.mjs`: "already up to date", so the file is
  exactly the generator's output. `--check` exits 0.

One fix of my own: the plain rebase wrote the session's default identity as
committer. I replayed the six commits with `git rebase --force-rebase` under
the repository identity. Patches are unchanged, author and committer now
match.

### The new commit

`node scripts/i18n-english-diff.mjs` lists three strings built with a value,
and the PR must name a pin test for each. "Match this phone ({language})"
and "Match this iPad ({language})" were pinned word for word; "Match this
tablet ({language})" was not. `LanguageScreen.test.tsx` "names the tablet
on an Android tablet" pins it. It is red with the tablet's line swapped for
the phone's (LOGS/r3/tablet-pin-red.log), green on the code
(LOGS/r3/tablet-pin-green.log).

### Where the two meet

- **"Being translated" line:** the all-contents build's line now counts the
  new surfaces. It reads 0 of 11 surfaces: main's 9 (duration-words and
  #1544's eight modules) plus `i18n:language` and `i18n:pseudo-row`. Main
  alone reads 9; this branch before the rebase read 3
  (LOGS/builds/r3-all-assert.log, base3-all-assert.log).
- **Complete-locale rule and LANGUAGES checks:** both treat the eight modules
  like any other. The complete-locale rule reads the store column, never a
  surface. Both binaries carry exactly main's nine surface markers, English
  only, and pass every LANGUAGES check, the Language screen's included. The
  catalog checks (`i18n-catalogs.test.ts`, `src/lib/i18n/catalogs.test.ts`)
  pass.
- **The four pseudo-language walks** pass on this branch (verbose:
  LOGS/r3/walks-app.log, walks-root.log): `NativeOnboarding.dom.test.tsx`
  "in the pseudo-language" (2 tests), `MicRefused.dom.test.tsx`,
  `FirstNoteRoom.test.tsx` "in the pseudo-language" and
  `FirstNoteHelp.test.tsx`. NativeOnboarding prints ten "computations created
  outside a createRoot" warnings. Main prints the same ten
  (LOGS/r3/walks-app-on-main.log, the worktree at main for that one run), so
  they are not this branch's.
- **Onboarding reopening on a redraw:** it stays a note, in the PR body's
  last section.

### Builds against the new main (labels base3 and r3)

| Check | Result |
| --- | --- |
| Five native builds on main and on the rebased branch | build, sync, assert-bundle and console all exit 0 (LOGS/base3-builds.log, LOGS/r3-builds.log) |
| New check lines | as in round 2 |

The r3 builds ran at bd471f053. The commit after it touches only a test
file, which no bundle reads.

Main chunk sizes against main:

| Binary  | Raw                             | gzip -9 | gzip -6 |
| ------- | ------------------------------- | ------- | ------- |
| iOS     | 4,492,466 to 4,495,555 (+3,089) | +1,209  | +1,052  |
| Android | 4,495,068 to 4,498,151 (+3,083) | +1,230  | +1,874  |

The only other change in the binaries is the reminder chunk split, as
before. The whole binary is +4,239 B on iOS and +4,233 B on Android.

Browser walks (LOGS/r3/shots-*.log):

- The test build passes all 14 checks.
- Both binaries: English, no Developer screen, no Language row. Their
  Settings screenshot is byte for byte the one main's iOS binary draws.

### Gates on the final tree (head ccbf165c3)

| Gate                                                                                   | Exit | Log (LOGS/r3/)                     |
| -------------------------------------------------------------------------------------- | ---- | ---------------------------------- |
| root `pnpm check` (13 warnings, none in this branch; tree clean after)                 | 0    | root-check.try2.log                |
| root `pnpm run metrics:check`                                                          | 0    | metrics-check.final.log            |
| root `pnpm run test:scripts` (392 pass)                                                | 0    | test-scripts.log                   |
| root `npx vitest related --run` over the 85 files #1544 and this branch change (92 files, 1,083 tests) | 0 | root-related.log |
| `node scripts/gen-agent-index.mjs --check`                                             | 0    | gen-agent-index-check.final.log    |
| app `pnpm check`                                                                       | 0    | app-check.log                      |
| app `npx vitest run` (282 files, 3,034 tests)                                          | 0    | app-suite.log                      |
| five native builds with assert-bundle (and sync, console)                              | 0    | ../r3-builds.log, ../builds/r3-\*  |
| web asserts incl. first paint (build:e2e stops at the Glassworks LFS step, as before)  | 0    | web-asserts.log, web-build-e2e.log |
| `pnpm pr:validate` (45 files formatted, 35 linted)                                     | 0    | pr-validate.log                    |
| `node scripts/i18n-english-diff.mjs origin/main HEAD`                                  | 1    | english-diff.final.log             |

- **The first root check run died.** `root-check.log` shows exit 137: the
  kernel killed eslint for memory while I had the web build running beside
  it. Alone it passed (`root-check.try2.log`).
- **The English diff exits 1 by design.** Its own header says the PR Gate
  does not run it, since most pull requests change English on purpose, and
  this one adds English. It lists 0 strings only at main, so nothing existing
  changed. The 10 new static strings are the Language screen's, the
  pseudo-language's and the Developer screen's own English. The 3 new built
  strings are the "Match this" lines, each now pinned. No change can make it
  exit 0 short of removing the new screens' words.

### PR body

`/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/PR-BODY.md`, title on its
first line. It names no path outside the repository, no date, no name and no
attribution, and has no emoji or dash.
