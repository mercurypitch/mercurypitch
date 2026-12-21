## Why

The first part of moving the Sing room and Merc's nine exercises to the language layer: the pieces
every room shares go first, so the later parts move one room each. That covers the room kit (the
mic button and its states, the level control, the routine's stop and skip), the glide rooms' shared
words, the demo's words, the way in to the exercises (the Sing screen's pill, the picker, the Ear
Lab's cards, the Warm-up's chip) and Long note's best on the way in.

Nothing a person sees changes. Every English string reads as it did, and the screens compared below
match before and after.

## What moves

6 messages modules, 62 messages:

| Module | Id | Messages |
| --- | --- | --- |
| `src/components/room-kit/room-kit.messages.ts` | `i18n:room-kit` | 21 |
| `src/components/room-kit/glide/glide.messages.ts` | `i18n:glide` | 3 |
| `src/components/demo-kit/demo-words.messages.ts` | `i18n:demo-words` | 12 |
| `src/features/premium-exercises/exercises.messages.ts` | `i18n:exercises` | 24 |
| `src/features/premium-exercises/ear-rooms.cloud.messages.ts` | `i18n:ear-rooms-cloud` | 1 |
| `src/features/long-note/long-note-entry.messages.ts` | `i18n:long-note-entry` | 1 |

- A word written in several places is one message now: "Level" and "Exercises" twice each, "Best
  {} of {}" five times, "Best {}% lit" twice.
- The nine exercises' names are not copied again. The shell already titles each room
  (`screen-titles.messages.ts`), so it now hands the way in each name beside the opener it registers
  (`exerciseName` on the shell's API). `src/stores/exercise-names.ts` reads it, and keeps the
  web's English names until the web's pages move. The names read exactly as before.
- The Ear rooms' Premium tag is Cloud's: it is in `ear-rooms.cloud.messages.ts`, filed under
  `carriedWith('KARAOKE_IMPORT')` in `assert-bundle.mjs`, and the build without Cloud carries none of
  it.
- Every export the rooms read keeps its name and shape, so the rooms' own files need no edit until
  their parts.
- Left in English on purpose: the levels' names (Settings' accuracy tiers), the free taste's lines,
  the days of the week on the Warm-up's dots and the result's percent (later phases), the web's room
  names and Warm-up line (the web's move), and a word in a thrown error and a media query, which are
  not copy.

## How the English is held

- Pin tests came first and pass against the code before the move. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held", and each string
  it lists as built with values has a pin.
- Existing tests that changed, none to a different English:
  - three pseudo-language walks (`MicRefused.dom.test.tsx`, `FirstNoteHelp.test.tsx`,
    `FirstNoteRoom.test.tsx`) listed the room kit's and the demo's words as still English; those
    words move here, so the walks now expect them in the pseudo-language;
  - `bundle-languages.test.mjs` lists the Premium tag's Cloud module ("5 surfaces").
- 27 tight slots got budgets, each measured at 390 by 844 in a store build.

## Proof

| Gate | Result |
| --- | --- |
| `pnpm check` | 0 |
| `pnpm run metrics:check` | 0 |
| `pnpm run test:scripts` | 0, 396 pass |
| `npx vitest related --run` on the changed files | 0, 490 files, 5,858 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| `checkCatalogs` in both projects | 0 |
| `apps/mercurypitch`: `pnpm check`, `npx vitest run` | 0, 0 (312 files, 3,247 tests) |
| `pnpm pr:validate` | 0 |
| Native builds with `assert-bundle.mjs`: store, all contents, without Cloud, Android store binary, iOS store binary | 0 each |
| Web `build:e2e` | stops at the Glassworks staging step, which needs Git LFS assets (the same on main without them); its seven asserts, run one by one on the bundle Vite wrote, 0 each |

- Native: two new chunks, `room-kit.messages.js` (1,015 bytes, read by every room) and
  `exercise-names.js` (315 bytes). The main chunk grows 183 bytes and gains no word.
- Web: first paint grows 51 bytes (a preload entry), under every budget. Piano Night and Drum Night
  are unchanged to the byte; Drum Night keeps its 576 bytes under its ceiling.
- Screens at 390 by 844, device scale 2, from a store build: the Sing screen's pill, the picker with
  and without bests, the Warm-up's pill and path, the Ear rooms row, the demo playing, its card and
  end card, a room at rest, the Level sheet, a result's actions and the refused microphone. 24
  compared: 23 pixel-identical. The 24th, the demo's whole end screen, differs only in the sparkles
  the clock draws on the stage behind the card; its card alone is identical, and two runs of the
  same base differ the same way.

## Left for later

- The rooms' own words: Long note and Echo, the warm-ups, Home note, Leap and Harmony each come in
  their own part. A few kit words are still written in those rooms' files ("Your turn", the mic's
  opening and listening lines) and switch to the kit's messages there.
- The glide rooms' count of near misses still glues a room's noun to a count; it becomes a plural
  message when the warm-ups move.
- A build without the exercises (`MERCURYPITCH_OFF=PREMIUM_EXERCISES`), which the PR Gate does not
  build, already fails its STAGE 2 check on main over five pieces that are not this part's (the
  Warm-up's plate and four storage keys). The branch carries the same five.
