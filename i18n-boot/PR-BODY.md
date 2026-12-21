TITLE: feat(i18n): Boot in the chosen language, and a Language screen where a build offers a choice

## Why

The language layer and its gates are on main, and the onboarding's and First note's English now read through it. This pull request lets a build actually run in another language: the app loads the chosen language before its first frame, a tester can choose a language, and what depends on the language follows a change.

It changes nothing a singer sees today. The store column of `LOCALES` is English alone, so a store build offers no choice, has no Language row and boots in English as before.

## What it adds

- **"Match this phone" follows the device only into a complete language.** A second build constant, `__COMPLETE_LOCALES__`, names the store column's languages in every build. A language still being translated, in a test build's column but not the store's, is reached only by choosing it by hand, so a tester whose phone is set to Spanish never meets half-done Spanish by accident. The rule lives in `src/stores/locale-store.ts`.
- **Boot before the first frame.** `main.tsx` awaits `prepareLocale()` (`app-language.ts`) once storage has hydrated and before `render()`. It reads the stored choice, asks the device for its language only where the answer can change the language (`device-language.ts`: `Device.getLanguageTag()` on a phone, `navigator.languages` elsewhere), and loads that language's catalogs, so the first frame is already in it.
  - Where the choice needs no device and wants English, as in every store build, it asks nothing, loads nothing and sets no timer.
  - Past 1,500 ms the app starts in English and switches when the catalogs arrive.
  - A catalog that fails to load says so once, and its surface reads in English. Where the device plugin fails, the web view's languages answer instead.
- **The redraw on a change.** `chooseLanguage()` stores the choice, loads the language, then draws the app again once: `main.tsx` disposes what `render()` drew and renders it anew, so words a component wrote once are written again.
  - First the run on screen ends as Stop ends it, and any run the shell holds is let go of, so no microphone or sound outlives the old drawing.
  - Navigation lives in stores, so the singer is back on the screen the change was made on, with the focus on the chosen row.
  - `<html lang>` follows, for VoiceOver and TalkBack.
  - The Ear Lab's reminders are laid out again, so they take the new language once their words move onto the layer. Today those words are still English.
- **The Language screen and its Settings row**, under Appearance:
  - "Match this phone (English)" comes first ("iPad" on an iPad, "tablet" on an Android tablet), then each language the build offers in its own words.
  - A language still being translated is marked "Translation in progress. Some screens are still in English."
  - Its copy is in `language.messages.ts`, English only.
  - The choice stays on the device, as the theme's does.
- **The Developer screen's Language preview**, in test builds only: "Match this phone", each language and the pseudo-language. The pseudo-language is reached only here. Under them, "What the phone says" shows `Device.getLanguageTag()` and `navigator.languages`, for the device check below.
- **`LANGUAGE_CHOICE`**, a third build constant: whether the build offers more than one language besides the pseudo-language.
  - Both Vite configs compile it from one rule, `offersLanguageChoice` in `scripts/vite-i18n-languages.mjs`, and `define-parity.test.ts` holds its value in each build.
  - The Settings row, the screen's route and title, and `pushScreen` reach the Language screen only through a plain conditional on it. A build that offers English alone carries none of it.
  - The pseudo-language's own words ("Pseudo-language", "Chosen on the Developer screen") are a surface of their own, `pseudo-row.messages.ts`, reached only beside the Developer screen.
  - When a language joins the store column, the screen comes back with no other change.
- **`assert-bundle.mjs` LANGUAGES** holds each bundle to that:
  - a build that offers a choice carries the Language screen;
  - a build that offers English alone carries no screen, and without the Developer screen none of its words or the pseudo-language's.

## What a singer sees today

Nothing new. A store build offers English alone. It has no Language row, no Language screen and none of their words: the bundle check above proves it in both binaries, the Android assets included. It boots in English without asking the device or loading anything. The Settings screen of either binary is pixel for pixel what main draws.

## Store binary size

Main chunk (the largest `index-*.js`), in bytes, against main:

| Binary  | main      | this branch | Raw    | gzip -9 | gzip -6 |
| ------- | --------- | ----------- | ------ | ------- | ------- |
| iOS     | 4,492,466 | 4,495,555   | +3,089 | +1,209  | +1,052  |
| Android | 4,495,068 | 4,498,151   | +3,083 | +1,230  | +1,874  |

- **What the added bytes are:** the boot: reading the stored choice, the rule that picks the language, and what a change needs (the device ask, the catalog loader, the redraw). None of the Language screen, its row or its words is in either binary.
- **One new lazy chunk:** `reminder-*.js` (10,794 B) is split out of the Ear Lab's chunk, which shrinks by 9,644 B, because `main.tsx` imports it on a change. It still loads with the Ear Lab, as before.
- **Whole binary:** +4,239 B on iOS and +4,233 B on Android. Every other chunk is byte for byte main's.

## Proofs, red then green

- **The bundle check** fails, exit 1, on binaries built before the screen was folded out. It names the Language screen (`language-screen`, `i18n:language`, the three "Match this" lines, the in-progress line) and the pseudo-language's words. On this branch both binaries pass.
- **Each fold has a test that fails without it:**
  - Push guard removed: `run-shell-store.language.test.ts` gets `[ 'settings', 'language' ]` where it expects `[ 'settings' ]`.
  - Settings row unfolded: `SettingsScreen.language.test.tsx` fails for a build with English and the pseudo-language alone.
  - `__LANGUAGE_CHOICE__` left out of the app's config: `define-parity.test.ts` fails three tests, the existing parity test among them.
  - The tablet's line swapped for the phone's: `names the tablet on an Android tablet` fails.
- **The redraw's guard and the boot's fast path:** with both taken out, five tests fail. Three are the guard tests. The other two prove that a store build's launch asks nothing, loads nothing and waits for nothing.
- **Tests first where a test could fail first:** the locale rule, the defines, the native screens and the reminders each failed before their code and pass after it.
- **In a browser** (headless Chromium at 390 x 844, every request to another host refused):
  - The all-contents test build passes 14 checks: the row under Appearance; the screen; Español chosen, with the singer kept on the screen and the focus on its row; the preview with every language and the pseudo-language; the switch to it; the Language screen in the pseudo-language ending with its checked row; and a reload whose first frame is in it.
  - Both store binaries boot in English, with no Developer screen in More and no Language row.
- **Launch timing:** 15 launches per build, two rounds. Launch to first frame moved by -35 to +17 ms in the store-contents test build and the iOS binary. The same build moves by up to 33 ms between rounds, so this is no measurable cost.
- **The onboarding and First note walks** in the pseudo-language (`NativeOnboarding.dom.test.tsx`, `MicRefused.dom.test.tsx`, `FirstNoteRoom.test.tsx`, `FirstNoteHelp.test.tsx`) pass on this branch.

## English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` exits 1, as it does for any pull request that adds English. Nothing else is listed: no string is only at main, so no English changed or went away.

- **10 static strings are new:** the Language screen's and the pseudo-language's words, and the Developer screen's own English.
- **3 strings built with a value are new:** "Match this phone ({language})", "Match this iPad ({language})" and "Match this tablet ({language})". `LanguageScreen.test.tsx` pins each word for word, in `offers "Match this phone" first, then each language in its own words`, `names the iPad on an iPad` and `names the tablet on an Android tablet`.

## Device check for the next test build

Whether a phone reports its own language inside a web view of an app that declares English alone is a question only a phone answers.

1. On the test build (all contents), open More, then Developer, then Language, then "What the phone says".
2. Write down both lines exactly as shown, with capitals and region.

**On an iPhone:**

- With the phone in English.
- With Español as the iPhone Language: reopen the app, and again after closing it fully. Also note the first row, "Match this phone (...)".
- Say whether Settings, Mercury Pitch shows a Language entry.
- With English first and Español second.
- Then put the phone back in English.
- **Optional:** change the language in the middle of a run (Sing, an Ear Lab drill, a held Piano note). Say whether any sound or the microphone dot stays on, and which screen the app comes back to. With Español chosen, say which voice VoiceOver reads in.

**On an Android phone:** the same, through Settings, System, Languages. Say whether the app restarts when you come back to it. On Android 13 and later, also try the app's own Language setting under Settings, Apps, Mercury Pitch.

**What it decides:**

- If both platforms print the phone's language, "Match this phone" can follow a complete language as built.
- If one prints English while the phone is in Spanish, that platform needs its own localization files before it can.

## Gates

| Gate                                                                                                    | Exit |
| ------------------------------------------------------------------------------------------------------- | ---- |
| root `pnpm check`                                                                                       | 0    |
| root `pnpm run metrics:check`                                                                           | 0    |
| root `pnpm run test:scripts` (392 tests)                                                                | 0    |
| root `npx vitest related --run` over every file this branch and #1544 change (92 files, 1,083 tests)    | 0    |
| `node scripts/gen-agent-index.mjs --check`                                                              | 0    |
| `apps/mercurypitch` `pnpm check`                                                                        | 0    |
| `apps/mercurypitch` `npx vitest run` (282 files, 3,034 tests)                                           | 0    |
| five native builds with `assert-bundle.mjs`: store contents, all contents, without Cloud, iOS and Android binaries, with the sync and console checks the PR Gate runs | 0 |
| web build asserts, first paint included                                                                 | 0    |
| `pnpm pr:validate`                                                                                      | 0    |
| `node scripts/i18n-english-diff.mjs origin/main HEAD`                                                   | 1, additions only (above) |

## Commits

1. feat(i18n): Follow a phone only into a complete language
2. feat(native): Load the language before the first frame, and draw the app again on a change
3. feat(native): A Language screen, and its Settings row where there is a choice to make
4. feat(native): Preview every language of a test build on the Developer screen
5. feat(native): Compile the Language screen out of a build that offers English alone
6. feat(native): Hold each bundle to the Language screen its languages call for
7. test(native): Pin the Language screen's first row on an Android tablet

## Noted, not changed here

- **`run-shell-store.ts`:** it is at 800 lines, the size ratchet's limit. The next addition there needs a piece moved out first.
- **Spanish in the store column:** when Spanish joins it, its test build needs a Spanish catalog for `i18n:pseudo-row` too. The binaries will not carry it.
- **The onboarding on a redraw:** a tester who replays the onboarding, then changes the language with the Sing tab under the stack, may see the redraw open the onboarding again, since what opens it runs again on mount. This was read in the code, not reproduced.
