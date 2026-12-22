## Why

The Ear Lab moves to the language layer in eight parts. This is the fourth: Merc's bench and its glass, the room every
drill runs in, the plates a run ends on, and the Ear Report.

The move itself changes nothing a person sees in English. One commit after it, on its own, mends two lines of Merc's,
described below.

## What moves

7 messages modules, 142 keys, 206 strings (a plural's forms and a select's cases counted one by one). No key of a
module that is on `main` was added, changed or removed, so its Spanish fits as it stands.

- **The bench and the glass** (`bench.messages.ts`, `mercury-index.messages.ts`), and the headline over them, which the
  website's bench shares (`ear-headline.messages.ts`).
- **The drill room** (`drill-room.messages.ts`): the run's line, the captions over a judged pad, the row after an answer,
  the sheets. "Your phrase" and "Your roots" stood in the stylesheet; the room hands them to it now.
- **The plates** (`plate.messages.ts`) and **the Ear Report** (`report.messages.ts`). A caption that counts seals is a
  whole sentence for each count to twelve, where code built it from a list of number words, a capital and an "s".
- **Contour's three directions** have a module of their own, so that the drill's pads can read them next.
- What a run counts ("Round", "Call", "Chart") is an id now, and each has a sentence of its own.

The older bench, which the app never draws, stays in English until the website is translated.

## One change to the English

Merc's line over a plate names the mix-up made most often, and it took the answer from the pad, capital and all: "The
second slipped to The first twice." It says "The second slipped to the first twice." now, and in Contour "Up slipped to
down twice." The rows on the plate keep the pad's name. Four tests follow a miss from the drill to that line.

## How the English is held

- 78 pin tests in six files came first and pass against the code before the move.
- `node scripts/i18n-english-diff.mjs origin/main HEAD` **exits 1**, on 41 strings: one it finds only before the move and
  40 only after it. The English on screen is the same; the old code built those words as it ran, or kept them where the
  script does not look:

  | The script's line | Where it was before | Held by |
  | --- | --- | --- |
  | 39 captions, "No seals in the last four weeks." to "Twelve seals so far." | built by `sealsCaption` and its table of number words, `merc/report-lines.ts:24` to `68` | `report-english.test.tsx`, every count from 0 to 14 over each of the three ranges |
  | "Your roots" | `content` in the stylesheet, `merc/room.module.css:631` | `room-english.test.tsx`, which reads the rule the element gets |
  | "· about 3 min" | the end of "0 of 3 · about 3 min", `merc/MercBench.tsx:358` | `bench-english.test.tsx` |

  Those tests pass on the commit before the move and after it.
- Four test files walk every screen in the pseudo-language, open in English and turned as they stand: 84 tests. 144 times
  one message was put back into English: two have no reader, and every other one fails a walk.
- Tight slots got budgets, each measured at 390 by 844 in a store build. The three buttons after a miss were measured
  again on twelve phones from 320 to 430 px, after #1588 changed their row.

Tests that change: the walks of four earlier parts lose their excuses for this part's words, `merc-lines-english.test.ts`
reads three messages where it read three constants, and `report-lines.test.ts` loses the test of a function that is gone.

## Proof

| Gate | Result |
| --- | --- |
| Root typecheck; ESLint over the changed files, no warning allowed | 0 |
| The Ear Lab's tests and `src/lib/ear` | 0, 1,395 tests |
| `npx vitest run src/lib/i18n` | 0, 151 tests |
| Tests related to the changed files | 0, 869 tests |
| Tests that read these files as text | 0, 143 tests |
| The app's catalogs test | 0, 4 tests |
| `pnpm run test:scripts` | 0, 410 tests |
| Native builds with the store's contents and with all contents, each with its assert | 0 |

All of it ran on this head. The root's lint in full, `metrics:check`, the app's own check and tests, and the other builds
are this pull request's own checks.

- **Screenshots**, before against after, in a store build: 105 of the bench, the room, the plates and the report. Not one
  word differs. 93 are identical to the pixel. The other twelve differ by a running clock, by a chord caught one step
  later, or by a digit that stands a fraction of a pixel over, because a line that is one message is cut into other text
  nodes; each became identical, or matched on another take, once that cause was taken away. 45 were taken again on
  the newest `main`: only the two lines mended above differ in words.
- **Sizes**: the native main chunk grows by 631 bytes, and Merc's room, which loads with the Ear Lab, by 8.5 KB.

## Noticed, and left as it is

- "Provisional: settling for 1 more answers" counts one as many.
- The report says "Up slips to Down the most.", with the capital in its middle; Contour's own part has the names a sentence
  needs.
- "Fa♯" is read out as "Fasharp".

## Left for later

- Numbers, and a value joined to its unit by a space, are still written the English way.
- The words of the drills themselves: Hairline, Leap, Echo and the others of the parts to come.
