## Why

The Ear Lab moves to the language layer in eight parts. This is the second: the words its screens share as
data. That is the five faculties, the names of the eighteen drills, the units a reading is written in, the
interval, chord and rhythm names on the answer pads, and what a station's card says about its number. The
drills' own screens follow.

Nothing a person sees changes. Every English string reads as it did, and the screens compared below match
before and after, to the pixel.

## What moves

4 messages modules, 158 keys, 162 strings (a plural's forms and a select's cases counted one by one).

- **The tables keep their shape and their order; each word is a getter**, read where a screen draws it, so it
  follows the app's language. A drill's name is one message now, where it was written in two or three files.
- **Two switches no longer read a word.** How a reading is rounded hung on its unit ("ms", "notes"), and the
  note value a rhythm rating clears on its English name. In another language The Grid's "34 ms" would have
  read 34.2. Both have a field of their own, and every English reading is the same.
- **"from Hairline", "from 2 drills" and "3 songs read"** are whole messages with a value or a plural, where
  the code had glued them.
- **`src/lib/i18n/copy.ts` can load outside a build.** The store shots' fixtures read the drills table in
  Playwright's Node, which has no `import.meta.env`, so their suite would have listed no tests. A script test
  now lists that suite too. The pseudo-language is still in no web chunk and in neither store binary.

Left in English on purpose: solfège, Contour's labels (a number and a sign), and the words only the older
bench draws, which no build ships.

## How the English is held

- Pin tests came first and pass against the code before the move: 23 tests over every table, item by item, and
  every kind of reading a card shows. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held", 145 static strings the same
  on both sides. The four strings it lists as built with values are pinned: the songs read (0, 1, 2 and 12)
  and "from 2 drills".
- One existing test file changes: `scripts/playwright-list.test.mjs`, which now lists two suites.
- 17 walks in the pseudo-language cover the tables, the cards, the sheets' rows and the pads. Each fails on
  some English word put back into the code.
- Tight slots got budgets, each measured at 390 by 844 in a store build: a card's title and cast, a sheet's
  row beside its number, the pads, and the report's columns.

## Proof

| Gate | Result |
| --- | --- |
| Root `pnpm run typecheck`, ESLint and Prettier on the changed files | 0 |
| `npx vitest run src/lib/i18n src/features/ear-lab src/lib/ear` | 0, 1,065 tests |
| `pnpm run test:scripts` | 0, 399 tests |
| The tests that read source as text | 0, 197 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| App: `pnpm check`, `npx vitest run`, the catalogs | 0, 3,247 tests |
| Native builds with `assert-bundle`: store, all contents, without Cloud, Android and iOS store binaries | 0 each |
| Web `build:e2e` | stops at the Glassworks Git LFS step, as on `main`; its seven asserts pass one by one |

- **Screenshots**, before against after, in a store build at 390 px: the bench with nothing measured and with
  every kind of number, Today, all six sheets, the Ear Report with two plates, and Leap's and Stack's pads.
  23 of 23 are identical to the pixel, and every word and spoken name is the same.
- **Sizes**: the native main chunk grows by 7,563 bytes and the web's first paint by 7,557, 4,502 KB of its
  5,400. Drum Night's first paint does not change (527,424 of 528,000).

## Left for later

- Two spreads read a drill's words once, as a file loads, and would keep them in that moment's language: the
  Desk's own table and Wild's. The parts that move those drills change them.
- Leap and Stack turn a name on a pad into the middle of a sentence by cutting up the English. Each needs its
  own messages, in the parts that move them.
- Some words that moved are drawn by no screen today (a unit in full, the drills' answer lines, Contour's,
  Pulse's and Echo's names). Their notes say so. They are better deleted with their fields, in a change that
  may touch code.
