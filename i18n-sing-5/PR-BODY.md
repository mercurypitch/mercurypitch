## Why

The fourth part of moving the Sing room and Merc's nine exercises to the language layer, after the
room kit and the exercise menu (#1550), the Sing room (#1551) and the pitch rooms (#1553): the three
ear rooms, Home note, Leap and Harmony, move whole. That covers each room's screen, Merc's lines,
its level sheet, its result card and what a screen reader hears there, and its demo's tooltips.

Nothing a person sees changes. Every English string reads as it did, and the screens compared below
match before and after.

## What moves

9 messages modules, 162 keys, 207 strings (a plural's forms and a select's cases counted one by one).

- Merc speaks English only: every line of his keeps its id and its recording, and only the words on
  screen are messages, like a subtitle.
- The three rooms share one shape, settled once:
  - a run's round is a `plural` ("Line {index} of {n}");
  - a phrase that stands alone and also sits inside a sentence is two `select`s with the same cases
    (Harmony's "A third below" and "a third below", Leap's "Up a fifth" and "up a fifth");
  - a result row a screen reader hears is one message.
- A line of Merc's whose words turn on which way a note went ("then E4 above it", "up to D4") is a
  `select` whose cases are whole sentences, picked by the line's field as it is drawn. The room kit
  gains `createFieldLines` for it (`src/components/room-kit/field-lines.ts`), a small wrapper over
  `createRoomLines`; nothing the kit already exports changes.
- State keeps a case, never words: Harmony's task is kept as its side and Leap's lamp as the leap's
  kind, and each is read in words where it is drawn.
- Numbers and lists keep the code's own formatting (seconds with one decimal, chords joined with a
  comma), and the translator notes say so; a later phase formats them.
- Left in English on purpose: the levels' names (Settings' accuracy tiers), the chord numerals I, IV
  and V, and Leap's song titles, which are names.

## A change to the English diff

`scripts/i18n-english-diff.mjs` gets one new rule, in its own commit with its tests. Moving a line
into a whole message can take in a word the old code glued on ("Up" in "Up a fifth"), or give whole
a phrase the old code built by changing a word ("a third below", lowercased from "A third below").
Both failed the diff before, though the English held.

- Now a static phrase of one or two words passes when a string in the other side's changed files
  holds it whole, as words, and the report lists it with that string.
- A phrase beside a value ("Your turn" in "Your turn: {n}") still fails, and so does anything of
  three words or more that no template builds.
- A word swapped for another still fails, since the new word would need a string on the other side
  that holds it.

Six phrases pass by the new rule here, each covered by a pin that asserts the whole sentence it ends
up in:

| Phrase | Held whole in | Pin |
| --- | --- | --- |
| "Up", "Down" | "Up a {size}", "Down a {size}" | Leap's `LEAP_NAMES` |
| "taking turns", "singing together" | "How to sing it: taking turns", "How to sing it: singing together" | Harmony's `TURNS_RUN.ways`, `TOGETHER_LINE.ways` |
| "a third away" | "{landed} of {n} notes a third away" | Harmony's `TURNS_RUN.sung`, `PROFESSIONAL_RUN.sung` |
| "a third below" | the Professional level line before the move | Harmony's `PROFESSIONAL_RUN.seen` ("Sing a third below Merc's line") |

## How the English is held

- Pin tests came first and pass against the code before the move. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held", 113 static
  strings the same on both sides, and each string it lists as built with values has a pin.
- Existing tests: `HarmonyRoom.test.tsx`, `LeapRoom.test.tsx` and `HomeNoteRoom.test.tsx` each gain a
  pseudo-language walk, and `i18n-english-diff.test.mjs` gains the new rule's cases. Lines are only
  added; none is changed or removed.
- Each room is walked in the pseudo-language, each word left in English named.
- Tight slots got budgets, each measured at 390 by 844 in a store build.
- A value drawn beside words keeps its own text node (`withSlots`), as before the move, so the result
  screens stay identical to the pixel.

## Proof

| Gate | Result |
| --- | --- |
| `pnpm check` | 0 |
| `pnpm run metrics:check` | 0 |
| `pnpm run test:scripts` | 0, 398 pass |
| `npx vitest related --run` on the changed files | 0, 32 files, 479 tests |
| The tests that read source as text | 0, 15 files, 289 tests |
| `npx vitest run src/lib/i18n` | 0, 139 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| `apps/mercurypitch`: `pnpm check`, `npx vitest run`, the catalogs test | 0, 0 (312 files, 3,247 tests), 0 |
| `pnpm pr:validate` | 0 |
| Native builds with `assert-bundle.mjs`: store, all contents, without Cloud, Android store binary, iOS store binary | 0 each |
| Web `build:e2e` | stops at the Glassworks staging step, which needs Git LFS assets (the same on main without them); its seven asserts, run one by one on the bundle Vite wrote, 0 each |

- Native: the main chunk is the same size to the byte. The three rooms' own chunks and a 214 byte
  shared chunk for `field-lines` grow the store build by 7,758 bytes in all.
- Web: first paint is unchanged on every page, and the `i18n` chunk is byte for byte the same. Drum
  Night is unchanged to the byte, 576 bytes under its ceiling.
- Screens at 390 by 844, device scale 2, from a store build, the three rooms from rest through a
  run, the result, the level sheet, the ways sheet and the demo: 21 compared, 21 pixel-identical. The
  Home note demo tooltip is shot while the band plays, so it was shot twice more on each side, and
  those pairs match too.

## Left for later

- Echo picks its field-dependent lines in the room; it can move onto `createFieldLines`.
- "Listen to Merc. Tap to stop", "Hear Merc again" and "It was {note}" read the same in more than
  one room and can move to the room kit's messages.
- Formatting the seconds and the chords' list for a language waits for the phase that formats
  numbers.
