## Why

Piano and Guitar move to the language layer in three parts. This is the first: the Piano room, the control bar that
Piano and Guitar share, the sheet view, and the line that says what came of an import.

Nothing a person sees changes. Every English string reads as it did, and the app's screens match before and after, to
the pixel.

## What moves

8 messages modules, all new, with 110 keys and 128 strings (a plural's forms and a select's cases counted one by one).

- **The two control bars** (`instrument-bar.messages.ts`): one module for Piano's and Guitar's, whose names and tips
  are the same words.
- **The Piano room** (`piano-room.messages.ts`): its chips, options, track picker, drop zone and notices, and what the
  canvas writes (the score, the combo, the count-in, the pause).
- **A finished run's readout** (`run-score.messages.ts`): the five grades and the counts under them. The page had its
  own table of grades; `runGrade` and `runFacts` pick the words now, and Guitar's page can read them next.
- **What came of an import** (`midi-picker-status.messages.ts`, `piano-project-import.messages.ts`): the line under the
  song bar, and the three reasons a player can see. The line was kept as a string, so it would have stayed in the
  language it was said in. What says it is kept instead.
- **The sheet view** (`sheet-music.messages.ts`): its heading, its hints, its two modes, and what stands where a score
  cannot be drawn. The heading's scale was an id with its hyphens taken out; it is a message with a case for each
  scale, and a scale the singer built keeps its own name.
- **The two views of a song** (`practice-view.messages.ts`) and **the seek bar's name** (`scrubber.messages.ts`).

What only the website draws in these files stays as it is until the website is translated: the doors to Piano Night
and a hint for a desktop.

## How the English is held

- 73 pin tests in nine files came first and pass against the code before the move. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD` exits 0, "the static English held": 108 strings are the same on
  both sides. The nine it lists as built with a value all read the same once drawn, and each has a pin.
- Eight test files walk the screens in the pseudo-language, with the screen open while the language changes. One
  message at a time was put back as plain English, at each of the 162 places that read one: every one of them fails a
  walk.
- Tight slots got budgets, each measured at 390 by 844 and 844 by 390 in a store build: the song bar's line, the
  canvas's score and combo, the readout, the chips and the options.
- One existing test changes. `practice-selector-aria.test.tsx` looked for a label in the source text of Piano's bar.
  It draws the bar now, presses "Repeat loop" and checks which button is on.

## Proof

| Gate | Result |
| --- | --- |
| The branch's own tests and `npx vitest run src/lib/i18n`, after the rebase | 0, 315 tests |
| `node scripts/i18n-english-diff.mjs`, after the rebase | 0 |
| Tests related to the changed files | 0, 640 tests |
| Tests that read source as text or the catalogs | 0, 50 tests |
| The app's catalogs test | 0, 4 tests |
| `pnpm run test:scripts` | 0, 410 tests |
| Native builds with the store's contents and with all contents, each with its assert | 0 |

The rest ran before the rebase onto the newest `main`, which had no conflict. The root's lint in full, `metrics:check`,
the app's own check and tests, and the other builds are this pull request's own checks.

- **Screenshots**, before against after, in a store build, upright and sideways: Piano at rest, with its options, songs
  and tracks, a run from the count-in to all five grades, the sheet view, each reason an import was not kept, Guitar's
  bar, and Sing's song list. 56 of 56 are identical to the pixel, and so is every word, those the canvas writes
  included. 29 of the 128 strings are in no picture, most of them because the app never comes to them; component tests
  draw them.
- **Sizes**: the native main chunk grows by 6 KB, the sheet view's own chunk by 1.4 KB. No web page's first paint grows
  but that of the website's own app, which has the layer already.

## Noticed, and left as it is

- "Parsing..." stands under the song bar while the track picker is open, and stays there if it is closed without a
  song.
- On a phone held sideways the dock covers the lower half of the sheet view, with "Notation unavailable" and its reason.
- An import that fails shows the error's class name before its sentence.

## Left for later

- Percentages, speeds and times in the bar and the options are still written the English way. Numbers move in one
  change for every language.
- The Guitar room itself: its page, its practice modes, the 3D view, the tuner and the riffs.
