## Why

The second of phase 3's three parts, after the Settings screens (#1547): the English of Account and
signing in goes into messages modules, so Spanish can be written against it once its glossary is
approved. That covers the Account screen and its name, the sign-in sheet, Keep, the voiceprint ask,
Delete account, and the account notices and reset page the web shares.

Nothing a person sees changes. Every English string reads as it did, and the 16 screens compared
below are pixel-identical before and after.

## What moves

9 messages modules, 204 messages:

| Module | Id | Messages |
| --- | --- | --- |
| `apps/mercurypitch/src/shell/settings/account.messages.ts` | `i18n:account` | 69 |
| `apps/mercurypitch/src/shell/settings/sign-in.messages.ts` | `i18n:sign-in` | 41 |
| `apps/mercurypitch/src/shell/settings/keep.messages.ts` | `i18n:keep` | 9 |
| `apps/mercurypitch/src/shell/settings/keep.cloud.messages.ts` | `i18n:keep-cloud` | 5 |
| `apps/mercurypitch/src/shell/settings/voiceprint-ask.messages.ts` | `i18n:voiceprint-ask` | 8 |
| `apps/mercurypitch/src/shell/settings/delete-account.messages.ts` | `i18n:delete-account` | 19 |
| `src/components/account/local-progress.messages.ts` | `i18n:local-progress` | 16 |
| `src/components/account/verify-email.messages.ts` | `i18n:verify-email` | 10 |
| `src/components/account/reset-password.messages.ts` | `i18n:reset-password` | 27 |

- Each module opens with a translator note. Kept names: Mercury Pitch, Mercury Pitch Cloud, Apple,
  Google, mercurypitch.com and The Ascent; "Sign in with Apple" is written as Apple gives it in the
  language.
- Every line that names the device in hand is a `select` by phone, iPad and tablet; no line is built
  from "this {device}" any more.
- Counts are `plural` messages. A sentence said only for one is a `select` case or a message of its
  own, since a translated plural form must hold `{n}` when any English form does. "Is" or "are" in
  the notice about practice left on the device is a `select` by one and more, as the English decides
  it.
- Keep's Cloud lines are in `keep.cloud.messages.ts`, read only in the `KARAOKE_IMPORT` branch and
  filed under `carriedWith('KARAOKE_IMPORT')` in `assert-bundle.mjs`. The build without Cloud carries
  none of them.
- Every name the Settings screens import from `account-copy.ts` still works, now as getters over the
  messages.
- Left in English on purpose: the Developer screen's sign-in panel and the native sign-in's
  diagnostics (no singer sees them), errors that arrive from the server or the browser (a later
  phase; each fallback a screen writes itself moved), a server text the reset page compares and
  never shows, and the `device:` and `account:` id lines of the note a singer sends the team. Keep's
  gift day keeps its date format.

## Layer and tooling

- `src/lib/i18n/rich-text.ts` (new): `slots` and `withSlots` draw an element inside a message, a link
  or a bold value, so a sentence with a link stays one message a translator can reorder. Tests in
  `rich-text.test.tsx`. `src/tests/helpers/pseudo-rich.ts` (`plainEnglishAcross`) sweeps such a line
  whole in the pseudo-language.
- `scripts/i18n-english-diff.mjs`:
  - reads a JSX entity (`&apos;`) as the page shows it, so `we&apos;ll` in JSX and "we'll" in a
    message compare as the same English;
  - passes a sentence that a line on the other side held whole (a line split at a sentence's end
    into two messages), and the words a line drew beside a leading or trailing element.
  
  Each such string is listed for a pin, as before. New tests show a sentence changed as its line
  split still fails the diff.

## How the English is held

- Pin tests came first and pass against the code before the move (root 4 files, 10 tests; app 4
  files, 26 tests). No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held" (138 strings), and
  each string it lists as built with values, or built on the other side, has a pin.
- Existing tests that changed, none to a different English:
  - `MoreSheet.pseudo.test.tsx` (phase 2's walk) asserted that the Account row's signed-out line,
    "Sign in to keep your runs", was still English. It moves here, so the walk now expects it in the
    pseudo-language and its name says so. The English stays pinned in three other tests.
  - `AccountScreen.signed-in.test.tsx` compared the relay note with a removed constant; it now reads
    the message, with the same English (the diff finds the string on both sides).
  - `verify-email-chip-css.test.ts` found the close button in the source by its `aria-label` text,
    which is now a message; it finds it by its class.
  - `bundle-languages.test.mjs` lists Keep's Cloud module ("4 surfaces").
- Each moved surface is walked in the pseudo-language in its component tests, each word left in
  English named.

## Proof

| Gate | Result |
| --- | --- |
| `pnpm check` | 0 |
| `pnpm run metrics:check` | 0 |
| `pnpm run test:scripts` | 0, 396 pass |
| `npx vitest related --run` on the changed files | 0, 23 files, 133 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| `checkCatalogs` in both projects | 0 |
| `apps/mercurypitch`: `pnpm check`, `npx vitest run` | 0, 0 (308 files, 3,214 tests) |
| `pnpm pr:validate` | 0 |
| Native builds with `assert-bundle.mjs`: store, all contents, without Cloud, Android store binary, iOS store binary | 0 each |
| Web `build:e2e` | stops at the Glassworks staging step, which needs Git LFS assets (the same on main without them); its seven asserts, run one by one on the bundle Vite wrote, 0 each |

- Native: the same chunk files before and after. The entry grows 12,110 bytes (0.27 percent).
- Web: `ResetPasswordPage.js` grows 1,287 bytes. On first paint, the six main-app pages grow 1,548
  bytes and Drum Night and Guitar Night 366 (`withSlots` in the language layer's chunk); every
  first-paint budget and room ceiling holds. Drum Night is now 576 bytes under its 528,000 ceiling,
  so the next change that adds to its first paint moves that ceiling or finds the bytes (an
  exception for `rich-text.ts` in the chunk rule would give these 366 back). The Karaoke doors, the
  Voice Mirror pages, Piano Night and the lesson pages are unchanged to the byte.
- Screens at 390 by 844, device scale 2, from a store build, signed out: the More sheet, the Account
  screen, the sign-in sheet's ways in, its email and password panes and their offline notes,
  Settings, Keep with and without a voiceprint, Storage and its voiceprint question, and the reset
  page's two forms and their failures. 16 compared, 0 different. States a local build cannot reach
  (signed in, a code sent) are shown by component tests.

## Left for later

- Still English, in no part's list: Cloud's group on Delete account (`DeleteAccountCloud.tsx`, the
  Cloud phase), the reset page's password requirements (`PasswordRequirements.tsx`) and the web's
  launch gift toast.
- The note a singer sends the team moves with its sentences, so the team will read it in the
  singer's language. Whether it should always reach the team in English is a call for the
  translation.
- `assert-bundle.mjs` still labels two of its checks by the files their words were in before the
  moves; the checks read the English in the bundle and hold. A one-line label change later.
- The Settings walks still pass this part's words as names; they now match nothing, and can go.
