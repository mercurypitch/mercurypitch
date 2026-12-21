## Why

The third part of moving the Sing room and Merc's nine exercises to the language layer, after the
room kit and the exercise menu (#1550) and the Sing room itself (#1551): the two pitch rooms, Long
note and Echo, move whole. That covers each room's screen, Merc's lines, its level sheet and help,
and its demo's tooltips.

Nothing a person sees changes. Every English string reads as it did, and the screens compared below
match before and after.

## What moves

6 messages modules, 132 keys, 180 strings (a plural's forms and a select's cases counted one by one).

- Merc speaks English only: every line of his keeps its id and its recording, and only the words on
  screen are messages, like a subtitle. Echo's sung calls are music and stay as they are.
- A note in a sentence is a `select` whose cases hold the placeholder; note names never change.
- Echo's place in the phrase ("the second note") is a number in the code now, and the words come
  from a `select`, so a translation can say it its own way. Counts are `plural` messages.
- The rooms read the kit's "Your turn" and microphone messages instead of their own copies.
- Left in English on purpose: the levels' names (Settings' accuracy tiers), numbers and times as the
  code writes them (a later phase formats them), and a room's name in a thrown error or a log line,
  which are not copy.

## How the English is held

- Pin tests came first and pass against the code before the move. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held", and each string
  it lists as built with values has a pin.
- Existing tests that changed, none to a different English:
  - `EchoRoom.test.tsx`: the chip's check read the room's own `YOUR_TURN` constant, which is gone
    (the kit's message replaces it), so it asserts "Your turn"; a place in the phrase is now a
    number, so the flat-note test asserts its two sentences whole.
  - `merc-lines.test.ts`: the helper that named a place ("second") is gone, so the places are
    asserted as whole sentences, the same words as before.
  - `echo-run.test.ts` and `demo/demo-script.test.ts`: a place in the phrase is passed as 2, 3 and 4
    instead of "second", "third" and "fourth".
- Each room is walked in the pseudo-language, each word left in English named.
- Tight slots got budgets, each measured at 390 by 844 in a store build.

## Proof

| Gate | Result |
| --- | --- |
| `pnpm check` | 0 |
| `pnpm run metrics:check` | 0 |
| `pnpm run test:scripts` | 0, 396 pass |
| `npx vitest related --run` on the changed files | 0, 53 files, 718 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| `checkCatalogs` in both projects | 0 |
| `apps/mercurypitch`: `pnpm check`, `npx vitest run` | 0, 0 (312 files, 3,247 tests) |
| `pnpm pr:validate` | 0 |
| Native builds with `assert-bundle.mjs`: store, all contents, without Cloud, Android store binary, iOS store binary | 0 each |
| Web `build:e2e` | stops at the Glassworks staging step, which needs Git LFS assets (the same on main without them); its seven asserts, run one by one on the bundle Vite wrote, 0 each |

- Native: the main chunk is the same size to the byte. The two rooms' own chunks grow,
  `EchoScreen` by 4,038 bytes and `LongNoteScreen` by 2,644.
- Web: first paint is unchanged on every page. Piano Night and Drum Night are unchanged to the byte.
- Screens at 390 by 844, device scale 2, from a store build, both rooms from rest through a run, the
  result, the level sheet, the help and the demo: 46 compared, 45 pixel-identical. The 46th, Long
  note's result, differs only inside the lantern, whose light is animated; two runs of the same base
  differ there the same way, and the result card and its line shot on their own are identical.

## Left for later

- The Warm-up shows each stop's result with the room's name and a colon built in code; that moves
  with the warm-ups.
- A demo tooltip can wrap a line early when its width rounds down to a whole pixel; it does the same
  on main.
