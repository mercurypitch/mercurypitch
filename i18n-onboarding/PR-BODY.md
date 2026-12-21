## Why

The language layer and its gates are on main. This is the first move: the English of the native
onboarding, First note's room, Merc's First note lines and First note's songs goes into
`*.messages.ts` modules, so Spanish can be written against them once its glossary is approved.

Nothing a person sees changes. Every English sentence reads as it did, and the 12 screens compared
below are pixel-identical before and after.

## What moves

8 messages modules, 208 messages (258 English sentences):

| Module | Id | Messages |
| --- | --- | --- |
| `apps/mercurypitch/src/onboarding/onboarding.messages.ts` | `i18n:onboarding` | 83 |
| `apps/mercurypitch/src/onboarding/skip-ask.messages.ts` | `i18n:onboarding-skip-ask` | 4 |
| `src/features/first-note/first-note.messages.ts` | `i18n:first-note` | 32 |
| `src/features/first-note/first-note-help.messages.ts` | `i18n:first-note-help` | 16 |
| `src/features/first-note/first-note-songs.messages.ts` | `i18n:first-note-songs` | 44 |
| `src/features/first-note/first-note-songs.cloud.messages.ts` | `i18n:first-note-songs-cloud` | 7 |
| `src/features/first-note/demo/demo-cues.messages.ts` | `i18n:first-note-demo` | 5 |
| `src/features/first-note/merc-lines.messages.ts` | `i18n:first-note-merc` | 17 |

- Each module opens with a translator note: what the surface is, words that translate badly, names
  kept in English, and note names never translated.
- Sentences are whole. "a" or "an" before a note, and the device in hand, are a `select` whose cases
  carry placeholders (`That's an {note}.`). Number words ("All ten. Clean.", "about two octaves") are a
  `select` up to ten with a `plural` past it. Counts English says the same way at every number are a
  `plural` with `other` alone, so a language that inflects can add its forms.
- The Cloud-only words (the steps to the import on a phone with no song of its own, "Sing your own
  songs") are in `first-note-songs.cloud.messages.ts`, read only in the `KARAOKE_IMPORT` branch and
  filed in `assert-bundle.mjs` under `carriedWith('PREMIUM_EXERCISES', 'KARAOKE_IMPORT')`. The build
  without Cloud carries none of them.
- The skip question has its own module because its words are the web intro's, so a translator writes
  them once for both.
- `src/lib/i18n/copy.ts`: a `select` case may hold `{name}` placeholders, read as
  `COPY.key(case, values)`. 6 tests in `copy.test.ts`.
- `scripts/i18n-english-diff.mjs` now also lists a static string that the other side builds from a
  template, so each `select` case or `plural` form that replaced a template has a pin named for it.

Left as they were: Merc's sung line and "ooh" demonstrations, note names, the help's "1.6 seconds" and
"0.6 seconds", and words a singer does not read (diagnostics labels, logs, the Developer screen's read
panel). The room kit, demo kit, shell titles and the Mirror's portrait alt are shared surfaces for a
later move.

## How the English is held

- Pin tests came first, in their own commits, and pass against the code before the move:
  `onboarding-english.dom.test.ts` (12), `first-note-english.test.tsx` (10), and the block "says it
  in English, word for word" in `FirstNoteRoom.test.tsx`. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held" (144 strings),
  and each string it lists as built on the other side has a pin.
- One existing test changed: `bundle-languages.test.mjs` checks the repository's own state, which
  this move changes on purpose. It now expects First note's Cloud module filed under Cloud's switch,
  where it expected no Cloud module. No English assertion changed.
- Each moved surface is walked in the pseudo-language in its component tests
  (`FirstNoteRoom`, `FirstNoteHelp`, `NativeOnboarding`, `MicRefused`), and each word still in English
  is named: all from the shared kits above, plus a legend's name.

## Merc

Merc speaks English only. His lines are now built as `line(id, () => FIRST_NOTE_MERC.key)`: the words
are read in the app's language each time a line is picked, and the id, which finds his recording,
never changes. So his English recording plays while his bubble shows the line translated, like a
subtitle. A translated line he has no recording of is shown and stays quiet; a missing translation
reads English and plays his recording.

`merc-lines.test.ts` (5 tests) proves it with a Spanish fixture catalog; three of them fail against the
old line tables. The room kit's docs (`merc-speech.ts`, `room-lines.ts`, `merc-spoken.ts`) now say
his recordings are English and a line's id is the same in every language.

## Proof

| Check | Result |
| --- | --- |
| root `pnpm check` | 0 |
| `pnpm run metrics:check` | 0, no regressions |
| `pnpm run test:scripts` | 0, 391 pass |
| `npx vitest related --run` on the 42 changed files | 0, 62 files, 869 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| app `pnpm check` | 0 |
| app `npx vitest run` | 0, 274 files, 2955 tests |
| catalog sweeps, root and app | 0 |
| `pnpm pr:validate` | 0 |
| native builds with `assert-bundle.mjs`: store contents, all contents, without Cloud (with `cap sync android`), Android and iOS store binaries | 0 each |

- Store contents: 273 files before and after, none added or removed, +6,955 bytes across 9 chunks.
  Without Cloud: 269 files before and after, +6,671 bytes. In the chunks that moved by a few bytes, no
  string changed.
- Each messages module lands in its first reader's chunk: onboarding in `onboarding-copy`, First note's
  in `FirstNoteScreen`, its songs in `first-note-own-songs`. The Cloud module is in `FirstNoteScreen`
  in every build with Cloud and in no file of the build without it.
- The web `build:e2e` stops locally where Glassworks assets are Git LFS pointers, on main as well. Its
  seven asserts pass on the bundle it wrote, and the first-paint table matches main row for row.
- 12 screens at 390x844 (onboarding from Merc's first ask to the reveal, the mic refused, First note's
  room, its Songs and help sheets) are pixel-identical before and after, and Merc's line on each is the
  same. In the pseudo-language every moved word is marked and nothing overflows at 390 wide.

## For the next move

Section 9 of `docs/agent/CONVENTIONS.md` now covers what this move taught: pins that follow an element
by its whole text, a pin for each string the diff lists as built on the other side, pseudo walks in the
component tests, `select` with placeholders, number words, Cloud ids beside the surface's own switch,
and Merc's line getters. If a line's English ever changes, its recording no longer matches: re-record
it or give the line a new id. A translation never needs a recording.
