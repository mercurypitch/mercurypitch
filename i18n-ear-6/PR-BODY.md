## Why

The Ear Lab moves to the language layer in eight parts. This is the sixth by number and the third to be ready:
Home, Gravity and The Pull, the Field Book's page, and its three drills on a singer's own songs.

Nothing a person sees in English changes. Every string reads as it did, and the screens compared below match
before and after, to the pixel.

## What moves

13 messages modules, 117 keys, 147 strings (a plural's forms and a select's cases counted one by one).

- **Whole sentences where the code glued pieces.** A sung verdict was "Yes. ", a degree and ", 12¢ sharp"; it is
  four messages now. "Which of the two was that?" is one message with a case for each size a lesson's set can have.
  A tile's line on the Field Book's page was a count, a noun from a table and a rating; it is one message for each
  drill.
- **A reason is kept as its kind.** Why a song could not be read was stored as an English sentence, and so was a
  refused microphone. Both are kept as what happened and put into words where they are drawn.
- **The three drills on a song** take their names from messages, read each time. The table was built by a spread
  that would have kept them in the language the app started in.

### How a degree is written

English names the third of a key Mi, and a drill says "Mi (3)". In Spanish, French and Italian Do Re Mi are the
names of the notes themselves: Mi is E in every key, so the third of D major called Mi would name a note that is not
sounding. In those languages a degree is its number alone, and a phrase is "1 3 5".

`src/lib/ear/degree-words.ts` decides it in one place, and these screens read a degree through it. The drills that
follow will too. English is the same to the letter.

What a player's record keeps does not follow the language: a phrase answered wrong is still saved in syllables, and
the screen makes its own words from that.

## How the English is held

- 71 pin tests came first and pass against the code before the move. No later commit touches them, and no existing
  test changes.
- `node scripts/i18n-english-diff.mjs origin/main HEAD` **exits 1**, on one string it finds only before the move:
  "root motions". The code before the move kept that noun in a table (`FieldBookView.tsx`) and put it into the tile's
  line while it ran, so the script sees a string that is gone. The line itself, "1 root motions · unrated", is pinned
  in `wild-drills-english.room.test.tsx`, by a test that passes on the commit before the move and after it.
- Every other string the script lists as built with a value is pinned.
- 15 tests walk every screen of this part in the pseudo-language and once more in Spanish, where no syllable may be
  left. 33 English words and syllables put back into the code one at a time were all caught.
- Tight slots got budgets, each measured at 390 by 844 in a store build.

## Proof

| Gate | Result |
| --- | --- |
| Root `pnpm check`, `pnpm run metrics:check`, `pnpm run pr:validate` | 0 |
| Tests related to the changed files | 0, 615 tests |
| `npx vitest run src/lib/i18n`, the tests that read source as text | 0, 145 and 221 tests |
| `pnpm run test:scripts` | 0, 410 tests |
| App: `pnpm check`, `npx vitest run` | 0, 3,329 tests |
| Native builds with the store contents and with all contents, each with its assert | 0 |

They ran before the rebase onto the newest `main`, which conflicted in the generated index alone. After it, this
part's own tests and the catalog checks ran again: 115 tests, all passing. The other native builds and the website's are this
pull request's own checks.

- **Screenshots**, before against after, in a store build: 48 of 48 states of the seven screens at 390 by 844 and
  10 of 10 at 1024 by 1366 are identical to the pixel, and so is every word they draw or say.
- **Sizes**: the native main chunk grows by 9,246 bytes, about 6 KB of it this part's; the rest came with `main`.
  No small page of the website loads any of these files.

## Left for later

- In English, a song with one of a kind still reads "1 landings", "1 phrases" and "1 root motions", as before.
- "The Field Book" under each song on Wild's sheet is a string in the code until the bench's part moves.
- When the network fails, the page shows the browser's own words ("Failed to fetch"), as before.
