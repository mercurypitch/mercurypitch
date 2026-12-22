## Why

The Ear Lab is the largest surface still written in the code. It moves to the language layer in eight
parts, and this is the first: what every drill shares. That is the two drill shells (the staircases and
the naming drills), the kit they draw with, the room's settings, the lit ladder, and the sentence about
a lesson's set. The stations' own words follow in later parts.

Nothing a person sees changes. Every English string reads as it did, and the screens compared below
match before and after, to the pixel.

## What moves

6 messages modules, 69 keys, 112 strings (a plural's forms and a select's cases counted one by one).

- **A verdict is one whole sentence with the answer in it.** The shells had glued "Yes. " and "That was "
  to a name the station wrote for the middle of a sentence, and upper-cased its first letter in code. A
  station can now hand over the answer in both forms (`revealName` inside a sentence, `revealTitle` on
  its own). `revealTitle` is optional, so no station changes here.
- **How the singer answered is a case, not a word**: "You named", "You tapped" and "You sang" are three
  whole sentences.
- **A count in words is a case of the sentence that holds it.** "Only P4, TT, P5 and P8 this time, four
  of the twelve." is one message for each pair of counts a set can ask, and a `plural` in digits for any
  other. A number agrees with what it counts in many languages, so there is no shared list of number
  words.
- **The next level** ("Gap holds at 12.0¢", "Track B · Gap 12.0¢ → 9.0¢") is four whole messages where
  the code joined a track, a caption, two values and a unit.
- The lists the settings read (the two ways to answer, The Grid's clicks) keep their shape; each label
  is read where it is drawn.

Both shapes are written down at the end of section 9 in `docs/agent/CONVENTIONS.md`, for the parts that
follow.

Left in English on purpose: the older bench's words, which no build that ships draws; the number words
in The Chart's and Gravity's own sentences, until those drills move; solfège, Roman numerals and units.

## How the English is held

- Pin tests came first and pass against the code before the move: 44 tests over both shells, the kit and
  every count of a set. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held", 95 static strings the
  same on both sides, and each string it lists as built with values has a pin.
- One existing test changes: the em dash sweep now reads the whole of `src/lib/ear`, where it read one
  file. It found none.
- Both shells, the kit and the set's sentences are walked in the pseudo-language, each word left in
  English named. All 21 walks fail on the code before the move.
- Tight slots got budgets, each measured at 390 by 844 in a store build, beside whatever joins its row
  later in the run.

## Proof

| Gate | Result |
| --- | --- |
| `pnpm check` | 0 |
| `pnpm run metrics:check` | 0 |
| `pnpm run test:scripts` | 0, 398 pass |
| `npx vitest related --run` on the changed files | 0, 394 tests |
| The tests that read source as text | 0, 477 tests |
| `npx vitest run src/lib/i18n` | 0, 139 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| App: `pnpm check`, `npx vitest run`, the catalogs | 0, 3,247 tests |
| Native builds with `assert-bundle`: store, all contents, without Cloud, Android and iOS store binaries | 0 each |
| Web `build:e2e` | stops at the Glassworks Git LFS step, as on `main`; its seven asserts pass one by one |

- **Screenshots**, before against after: 26 native states at 390 px, 7 web states at 390 px and 9 at
  1440 px, all identical to the pixel, and every word and spoken name the same.
- **Sizes**: the native main chunk grows by 4,784 bytes and the web's first paint by 4,773, 923,159 under
  its ceiling. Drum Night's first paint does not change (527,424 of 528,000).

## Left for later

- "first slip at note 6" under the last of six beads runs about 8 px past the edge of a 390 px screen, in
  English, before and after this change.
- The rack's Room panel moved with the kit, though no build opens it today: its slots get budgets once
  one does.
- A phrase drill saves a missed phrase as text in the player's record. That text stays as it is saved;
  the parts that move those drills show it through a message.
