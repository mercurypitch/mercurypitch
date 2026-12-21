## Why

The last of phase 3's three parts, after the Settings screens (#1547) and Account and signing in
(#1548): the English of moving practice between devices and of keeping singers apart goes into
messages modules, so Spanish can be written against it once its glossary is approved. That covers
the sync dialog and its chip, the device link dialog, the Devices screen, the singer sheet and the
Blocked singers list.

Nothing a person sees changes. Every English string reads as it did, and the five screens compared
below are pixel-identical before and after.

## What moves

6 messages modules, 165 keys, 177 strings (a plural's forms and a select's cases counted one by one):

| Module | Id | Keys | Strings |
| --- | --- | --- | --- |
| `src/components/sync/sync-devices.messages.ts` | `i18n:sync-devices` | 56 | 57 |
| `src/components/sync/sync-chip.messages.ts` | `i18n:sync-chip` | 1 | 1 |
| `src/components/account/device-link.messages.ts` | `i18n:device-link` | 17 | 17 |
| `apps/mercurypitch/src/shell/settings/devices.messages.ts` | `i18n:devices` | 16 | 18 |
| `src/components/moderation/singer-sheet.messages.ts` | `i18n:singer-sheet` | 44 | 53 |
| `src/components/moderation/blocked-list.messages.ts` | `i18n:blocked-list` | 31 | 31 |

- The device link request is drawn with `withSlots` (#1548), so the sentence with the code in it
  stays one message a translator can reorder.
- Lines that were built from fragments are whole sentences now; counts are `plural` messages.
- Every name another file imports from `singer-sheet-copy.ts` and `blocked-list-copy.ts` still
  works, now as getters over the messages.
- Left in English on purpose:
  - names (songs, groups, singers, each device as the server or the other device gives it) and room
    codes;
  - what goes to the contact form, as a message to support;
  - why a transfer did not finish, the chip's summary label and errors the auth services throw (a
    later phase);
  - units and number formats, as the code writes them;
  - `BLOCK_WORDS`, which the Community result screen draws, and `BLOCKED_ABOUT`, `BLOCKED_EMPTY`
    and `BLOCKED_LOADING`, which the web's Blocked singers list draws. A plain string another
    screen reads cannot become a getter, so these stay the English object's until those screens
    move. Neither reader is edited.

## How the English is held

- Pin tests came first and pass against the code before the move (root 5 files, 26 tests; app 2
  files, 12 tests). No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held" (119 strings),
  and each string it lists as built with values has a pin.
- No existing test changed.
- Each moved surface is walked in the pseudo-language (5 files, 57 tests), each word left in English
  named.
- Budgets measured at 390 by 844 in a store build. The screens a local build cannot open (they wait
  on an account, or are lazy chunks nothing opens there) were drawn from their own classes inside a
  real screen.

## Proof

| Gate | Result |
| --- | --- |
| `pnpm check` | 0 |
| `pnpm run metrics:check` | 0 |
| `pnpm run test:scripts` | 0, 396 pass |
| `npx vitest related --run` on the changed files | 0, 29 files, 224 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| `checkCatalogs` in both projects | 0 |
| `apps/mercurypitch`: `pnpm check`, `npx vitest run` | 0, 0 (312 files, 3,245 tests) |
| `pnpm pr:validate` | 0 |
| Native builds with `assert-bundle.mjs`: store, all contents, without Cloud, Android store binary, iOS store binary | 0 each |
| Web `build:e2e` | stops at the Glassworks staging step, which needs Git LFS assets (the same on main without them); its seven asserts, run one by one on the bundle Vite wrote, 0 each |

- Native: the same chunk files before and after. The main chunk grows about 4.2 KB. About 300 bytes
  of that are the singer sheet's own words: the sheet and `singer-sheet-copy.ts`, which is already
  in the main chunk, read one messages module.
- Web: on first paint, six main-app pages grow from 4,484 to 4,488 KB, under their 5,400 KB budget.
  Piano Night and Drum Night are unchanged to the byte; Drum Night keeps its 576 bytes under its
  ceiling.
- Screens at 390 by 844, device scale 2, signed out: the device link dialog signed out and offline,
  on the phone and the web, and the web's sync preview. 5 compared, 0 different. States a local
  build cannot reach (signed in, a device list, a blocked singer) are shown by component tests.

## Left for later

- The Community result screen and the web's Blocked singers list should read the messages when
  they move, then drop the plain strings kept for them.
- `SyncDevicesModal.tsx` stays over 800 lines (847 before, 863 after); the count of files over 800
  holds.
- The sync dialog's "5-15 MB" keeps its hyphen; a translation should too.
