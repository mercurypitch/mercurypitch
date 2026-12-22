## Why

Progress, the Leagues and the Legend room move to the language layer in four parts. This is the last by
number and the second to be ready: the Leagues screen, the Legend room, and what the rest of the app says
about both.

Nothing a person sees changes. Every English string reads as it did, and the app's screens match before and
after, to the pixel.

## What moves

6 messages modules, 120 keys, 148 strings (a plural's forms and a select's cases counted one by one).

- **The Legend room** (`legend-room.messages.ts`): the door with its board and past Legends, the consent to the
  public board, the take and its result. It loads with the room.
- **The Legend as the shell names it** (`legend-card.messages.ts`): the row on the More sheet and the card in the
  Sing room. It loads with the app. A small file of its own (`legend-close.ts`) reads it, so the shell no longer
  reaches into the room's lines, and the room's sentences stay out of the main chunk.
- **The Leagues screen** (`leagues.messages.ts`): the standings, moving up and down, the ladder.
- **What both boards share** (`league-board.messages.ts`): a place ("4th", 11th to 13th included), a count of
  points, the ladder's last rung.
- **A Legend's result** (`challenge-result.messages.ts`), which the website's result card reads as well.
- **The six voice types** (`voice-names.messages.ts`), as they stand inside a sentence. Karaoke and the Voice
  constellation read them next.

Two things were drawn straight from what the server sends and are messages now: the Founder's row on the board and
the hidden rung. The row's own flag picks the message, never the name it came with. A singer's name, a Legend's
title and the rungs' names stay as they are sent.

The consent to the public board says exactly what it said.

## How the English is held

- 52 pin tests came first and pass against the code before the move. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD` **exits 1**, on seven strings it finds only after the move:
  "The Founder" and the six voice types ("soprano" to "bass"). Each was on screen before, drawn from a value (the
  name the server sends, a voice's id) rather than from a string in the code, which is all the script can compare.
  `legend-door-english.test.tsx` and `legend-lines-english.test.ts` pin all seven, and passed before the move.
- Every other string the script lists as built with a value is pinned: the counts at one and more, the notes missed
  and which way, the range above and below for each voice, the lines while a take runs.
- 25 tests walk both screens in the pseudo-language, in every state. All of them fail on the code before the move.
- Tight slots got budgets, each measured at 390 by 844 in a store build. The kit's "Again" and "Done" go from 19 to
  17 characters, since the Legend's result has the narrower pair of buttons.
- Three existing test files change. The More sheet's walk said the Legend's closing time was still in English; it no
  longer is, so that test is gone and the lines are swept with the rest. `legend-card-wiring.test.ts` gains a test,
  and `challenge-period-neutral.test.ts` reads the three modules its words moved to.

## Proof

| Gate | Result |
| --- | --- |
| Root `pnpm check`, `pnpm run metrics:check`, `pnpm run pr:validate` | 0 |
| Tests related to the changed files | 0, 1,369 tests |
| `npx vitest run src/lib/i18n`, the tests that read source as text | 0, 139 and 276 tests |
| `pnpm run test:scripts` | 0, 398 tests |
| App: `pnpm check`, `npx vitest run` | 0, 3,320 tests |
| Native build with all contents, and its assert | 0 |
| The website's build, its seven asserts | 0 each |

They ran before the rebase onto the newest `main`, which conflicted in two documentation files alone. The other
native builds are this pull request's own checks.

- **Screenshots**, before against after, in a store build at 390 px with the app's API answered inside the browser: the
  door signed in and out, loading, failed and with no Legend, the range for each voice, the consent, seven kinds of
  take from the count-in to the result, the microphone refused, and the Leagues in sixteen states. 77 of 77 are identical
  to the pixel, and so is every word. That build came before the budgets, and nothing since changes what a screen draws.
- **Sizes**: the native main chunk is 2 KB smaller, as the room's sentences left it. The website's first paint and Drum
  Night's do not change by a byte.

## Left for later

- Percentages, points and the date a Legend ended are still written the English way. Numbers and dates move in one
  change for every language.
- "More about {name}", what a screen reader hears on the "..." beside a singer, is still English in the code.
- The website's own leaderboard keeps its English until the website is translated.
