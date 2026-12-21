# Brief: boot and the Language row (phase 0c, one pull request)

## Why

The language layer and its gates are on main. This pull request lets a build actually run in another
language: the app loads the right catalogs before its first paint, a singer (or, for now, a tester)
can choose a language, and everything that depends on the language follows a change. It changes
nothing in the store build: the store column of `LOCALES` is English alone, so no row shows and the
app boots as today.

## Read first

1. The plan: `/tmp/claude-0/s/005646870485/scratchpad/i18n/PLAN.md`, sections 2.6, 2.7, 2.8, 2.9 (the
   boot part), 4.3, 4.5 and 6 ("Phase 0c"). Where it disagrees with this brief, this brief wins.
2. What is on main: `src/lib/i18n/` (above all `locale.ts`, `copy.ts`, `pseudo.ts`),
   `src/stores/locale-store.ts`, `apps/mercurypitch/store-contents.mjs` (the `LOCALES` row),
   `scripts/vite-i18n-languages.mjs`, `docs/agent/CONVENTIONS.md` section 9, and
   `docs/agent/MISTAKES.md` (the chunk trap).
3. The working rules of the gates brief, which all hold here ("Set up", "How to work"):
   `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-gates.md`. Use the worktree
   `/home/user/wt/i18n-boot` and the branch `feat/native-v1-i18n-boot` instead, and the logs folder
   `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/logs/`.

## Decisions (they win over the plan)

- **"Match this phone" only follows the device into a complete language**: one in the store column of
  `LOCALES`, in every build. A language still being translated (in a test build's column but not the
  store's) is reached only by choosing it by hand. So a tester whose phone is set to Spanish never
  meets half-done Spanish by accident. The build has to know which of its languages are complete:
  give it that (a second define, or one structured define; your call, tested in both configs and in
  `src/define-parity.test.ts`).
- **The Settings Language row** shows when the build offers more than one language besides the
  pseudo-language. Today that is test builds only (English and Spanish); in the store build it never
  shows, so nothing changes there. A language that is not complete is marked as in progress on its
  row, in words a tester understands.
- **The pseudo-language** is reached only from the Developer screen's Language preview, which exists
  only where the Developer screen does.
- **Note names never change** with the language (C D E F G A B with octave numbers).
- **Merc's voice stays English**; nothing here touches it.
- The Language screen's own copy lives in a `*.messages.ts` module from the start (English only, by
  `defineCopy`). Each language's row is its endonym from `LANGUAGE_NAMES`, which is data, not copy.

## The job

1. **Boot.** In the native `main.tsx`, after storage hydrates and before `render()`, await
   `prepareLocale()`: read the stored choice, ask the device if the choice is "Match this phone"
   (`Device.getLanguageTag()` from `@capacitor/device` natively, `navigator.languages` otherwise),
   load the chosen language's catalogs, and give up after 1,500 ms (render in English and switch when
   the catalogs arrive). A load failure logs once through the existing error handler and the app goes
   on in English. In the store build this costs nothing measurable at launch: show it.
2. **Change.** On a language change: re-mount the shell once (keep `render()`'s `dispose`, render
   again; navigation state lives in stores, so the singer lands back on the Language screen); set
   `document.documentElement.lang`; reschedule the reminders `native-reminders.ts` has set, since
   their text was written in the old language. Prove that nothing running (a room, the microphone,
   audio) can be on screen when the change happens, or guard it.
3. **The Language screen and row**: a pushed screen built like `AppearanceScreen`, a
   `pushed-screen-ids` entry, the Settings row beside Appearance, shown by the rule above. "Match this
   phone (<endonym>)" first, then one row per offered language as its endonym. The choice is stored on
   the device like `themeSource` and is not synced.
4. **The Developer screen's Language preview**: English, each offered language, and the
   pseudo-language, for test builds.
5. **Tests**: boot with each choice and device language (complete, in progress, not offered),
   the deadline, a load failure, the re-mount, `lang`, the reminders, the row's visibility by build
   column, the in-progress mark, the Developer preview only where the Developer screen is. Assert
   what a person sees.
6. **Proof on builds**: the store build and both store binaries unchanged in what a singer sees (no
   row, English, `Languages: en`), chunk list and sizes before and after; the test build shows the row
   and switches to the pseudo-language from the Developer screen. Screenshots at 390 x 844 of the
   test build: Settings with the row, the Language screen, one screen in the pseudo-language, served
   locally (vite preview on a port from 5450 to 5459, every request to another host refused).
7. **What only a phone can tell**: whether `Device.getLanguageTag()` reports the phone's language in a
   web view that declares only English. Write down exactly what a tester should check on an iPhone and
   an Android phone in the next test build; do not guess the answer.

Out of scope: character budgets for tight slots (they come with the surfaces that own those slots),
any translation, the store listing, platform localization files (they come when a language ships).

## Hand-back

Write `/tmp/claude-0/s/005646870485/scratchpad/i18n-boot/HANDBACK.md`: per item, what you added and
why, file by file; the tests with red and green logs; every gate with its exit code; the build proofs
and chunk lists; the screenshots; the device checks for a tester; decisions where this brief left a
choice; anything noticed and left alone. Then reply with the branch, the commits and a five-line
summary.
