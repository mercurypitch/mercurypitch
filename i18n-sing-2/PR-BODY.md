## Why

The second part of moving the Sing room and Merc's nine exercises to the language layer, beside the
room kit and the exercise menu (#1550): the English of the Sing room itself goes into messages
modules. That covers the room and its chips, its options sheet, the take card and the takes list,
the microphone latency wizard and the microphone's notices.

Nothing a person sees changes. Every English string reads as it did, and the 20 screens compared
below are pixel-identical before and after.

## What moves

5 messages modules, 152 keys, 181 strings (a plural's forms and a select's cases counted one by
one):

| Module | Id | Keys | Strings |
| --- | --- | --- | --- |
| `src/features/sing-room/sing-room.messages.ts` | `i18n:sing-room` | 46 | 68 |
| `src/features/sing-room/sing-options.messages.ts` | `i18n:sing-options` | 36 | 36 |
| `src/features/sing-room/sing-take.messages.ts` | `i18n:sing-take` | 23 | 26 |
| `src/features/mic-feedback/mic-latency.messages.ts` | `i18n:mic-latency` | 36 | 38 |
| `src/features/mic-feedback/mic-feedback.messages.ts` | `i18n:mic-feedback` | 11 | 13 |

- The key chip's name is a `select` with a case for every scale the app knows, so a translation can
  order the key and the scale its own way. A scale added to `SCALE_DEFINITIONS` without its case
  fails the pseudo-language walk.
- Keep's line on the take card is a whole sentence per device (phone, iPad, tablet), not "this
  {device}".
- Counts are `plural` messages.
- Left in English on purpose: note names (C to B with octave numbers), numbers with the units the
  code writes ("+8 cents", "12 sec", a take's date and time, "25 ms"), which a later phase formats,
  and "Mercury Pitch" in the noise notice.
- Not moved: the practice timer pill, the playback controller, the session sequencer and the
  practice session store. None of their lines shows on a phone (they belong to the web's sessions),
  so they move with the web.

## How the English is held

- Pin tests came first and pass against the code before the move (3 files, 29 tests). No later
  commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held", and each string
  it lists as built with values has a pin.
- One existing test changed, to the same English: `sing-room-copy.test.ts` reads three sentences
  from the source as text. Two moved into `sing-room.messages.ts`, so it reads that file; Keep's line
  is now written once per device, so it looks for the phone's sentence whole. The rendered sentence
  on a phone and an iPad stays held by `SingTakeSheet.test.tsx`, unchanged.
- Each moved surface is walked in the pseudo-language (3 files, 27 tests), each word left in English
  named.
- 72 tight slots got budgets, each measured at 390 by 844 in a store build.

## Agent index

`scripts/gen-agent-index.mjs` picks a feature's entry point by name first, so `sing-room.messages.ts`
and `mic-feedback.messages.ts` became the Sing room's and the microphone's entry points in
`docs/agent/INDEX.md`. A messages module now scores lowest, so the index names the store and the
wizard again, and every later move that adds a `<folder>.messages.ts` keeps its entry point.

## Proof

| Gate | Result |
| --- | --- |
| `pnpm check` | 0 |
| `pnpm run metrics:check` | 0 |
| `pnpm run test:scripts` | 0, 396 pass |
| `npx vitest related --run` on the changed files | 0, 131 files, 1,131 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| `checkCatalogs` in both projects | 0 |
| `apps/mercurypitch`: `pnpm check`, `npx vitest run` | 0, 0 (312 files, 3,245 tests) |
| `pnpm pr:validate` | 0 |
| Native builds with `assert-bundle.mjs`: store, all contents, without Cloud, Android store binary, iOS store binary | 0 each |
| Web `build:e2e` | stops at the Glassworks staging step, which needs Git LFS assets (the same on main without them); its seven asserts, run one by one on the bundle Vite wrote, 0 each |

- Native: the same chunk files before and after. Only the main chunk grows, by 8,061 bytes: every
  file of this part was already in it.
- Web: on first paint, six main-app pages grow 2,328 bytes, under their budget. Piano Night and Drum
  Night are unchanged to the byte; Drum Night keeps its 576 bytes under its ceiling.
- Screens at 390 by 844, device scale 2, from a store build: the room at rest, before the
  microphone is asked for, refused, a live run with its chips and coach mark, the options sheet at
  rest, during a run and at its end, a melody loaded and its sheet, the room's sheet, the take card,
  the takes list, the room-noise notice, the latency wizard before, during and after a run, the
  microphone chip muted and paused, the nudge notice and the notice after Clear offset. 20 compared,
  0 different. A live run's line and clock are hidden and lines the old code built from several
  text nodes are merged before comparing, so only words are compared. States a local build cannot
  reach (a run that measures, a TV or Bluetooth route, a noisy room) are held by component tests.

## Left for later

- "a dotted grey line" (British spelling) and "High Noise" (the setting is now called Noisy) stay as
  written, since this move keeps the English; both are for a copy fix.
- `probe-bundle.mjs` still describes Keep's line by its old template in a comment; its check holds.
