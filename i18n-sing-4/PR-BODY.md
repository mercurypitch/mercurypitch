## Why

The last part of moving the Sing room and Merc's nine exercises to the language layer, after the room
kit and the exercise menu (#1550), the Sing room (#1551), the pitch rooms (#1553) and the ear rooms
(#1554): the warm-ups move whole. That covers the Warm-up path, its stops and its card, and the two
glide rooms, Lip roll and Ng slides, with Merc's lines, their level sheets and results, what a screen
reader hears there, and their demos' tooltips.

Nothing a person sees changes. Every English string reads as it did, and the screens compared below
match before and after.

## What moves

8 messages modules, 119 keys, 128 strings (a plural's forms and a select's cases counted one by one).

- Merc speaks English only: every line of his keeps its id and its recording, and only the words on
  screen are messages, like a subtitle.
- Lip roll and Ng slides are one room in two worlds, so their messages were settled once and used in
  both: the same keys in each room's module, each in the room's own nouns (waves, slides), and the
  glide kit's module for what the two say alike. The count near a note reads the kit's whole-message
  plural; the old helper that glued an "s" to a noun is removed, as nothing reads it now.
- The Warm-up's card is one message with the room's name and its line as placeholders ("Lip roll: 86%
  lit"), so a language can order the two and choose its own punctuation. The room's name comes from
  the shell's titles, never a second message.
- What a screen reader hears is whole sentences, never pieces glued in code: the countdown to the next
  stop is one plural on the seconds, a stop is a `select` on where it stands (waiting, next, done,
  skipped), and a glide room's result is its own sentence for the share, joined to the chips and
  Merc's line with ". ", as the conventions say.
- The Warm-up's padlock ("Warm up with Premium") is Cloud's, so it is a `.cloud.messages.ts` carried
  with its switch; the bundle check files it with the Cloud pieces and finds it gone from a build
  without Cloud.
- Numbers keep the code's own formatting ("86%"); a later phase formats them.
- Left in English on purpose: the levels' names (Settings' accuracy tiers) and note names.

## How the English is held

- Pin tests came first and pass against the code before the move. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held", 79 static strings
  the same on both sides, and each string it lists as built with values has a pin. No phrase passes
  by the one or two word rule.
- Existing tests that changed, none to a different English:
  - `glide-run.test.ts`: it compared the kit's whole-message count with the old helper, which is
    removed; the count's own cases stay, and each room's pins hold its English.
  - `bundle-languages.test.mjs`: it counts the Warm-up's padlock as a sixth Cloud surface.
- Each room and the path are walked in the pseudo-language, each word left in English named.
- Tight slots got budgets, each measured at 390 by 844 in a store build.

## Proof

| Gate | Result |
| --- | --- |
| `pnpm check` | 0 |
| `pnpm run metrics:check` | 0 |
| `pnpm run test:scripts` | 0, 398 pass |
| `npx vitest related --run` on the changed files | 0, 39 files, 463 tests |
| The tests that read source as text | 0, 9 files, 95 tests |
| `npx vitest run src/lib/i18n` | 0, 139 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| `apps/mercurypitch`: `pnpm check`, `npx vitest run`, the catalogs test | 0, 0 (312 files, 3,247 tests), 0 |
| `pnpm pr:validate` | 0 |
| Native builds with `assert-bundle.mjs`: store, all contents, without Cloud, Android store binary, iOS store binary | 0 each |
| Web `build:e2e` | stops at the Glassworks staging step, which needs Git LFS assets (the same on main without them); its seven asserts, run one by one on the bundle Vite wrote, 0 each |

- Native: the main chunk is 74 bytes smaller, as one small chunk folded into another, and the part's
  lazy chunks grow the store build by 3,723 bytes in all.
- Web: first paint is unchanged on every page. Drum Night is unchanged to the byte.
- Screens at 390 by 844, device scale 2, from a store build, the path and both glide rooms from rest
  through a run, the result, the level sheet and the demo: 53 compared, 53 pixel-identical.

## Left for later

- The Warm-up stores a stop's line as words on the device, so a stop sung in one language keeps that
  language's line on the path until it is sung again. Storing the numbers instead changes the stored
  day's shape, so it waits for the phase that formats numbers.
- Formatting the share ("86%") and the counts for a language waits for that phase too.
