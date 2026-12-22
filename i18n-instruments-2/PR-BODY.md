## Why

Piano and Guitar move to the language layer in three parts. This is the second: the Guitar page, its practice modes, and
the notes that come along the strings in the Practice view.

Nothing a person sees changes. Every English string reads as it did, and the app's screens match before and after, to
the pixel.

## What moves

2 messages modules, both new, with 86 keys and 142 strings (a plural's forms and a select's cases counted one by one).

- **The Guitar room** (`guitar-room.messages.ts`): the song bar's own controls, the sheet of options on a phone, the
  line for a Guitar Pro file, the cover over the view while a file is dragged there, the notices, the two buttons under
  a run's score, and what the canvas writes (the four judgments, the count-in, the pause, the end). The line for a
  Guitar Pro file was kept as a string, so it would have stayed in the language it was said in. What says it is kept
  instead.
- **The practice modes** (`guitar-modes.messages.ts`): the lists of modes, keys' scales and chords, and the row each mode
  draws over the neck.
- **Words that Piano's part already moved** are read from there: the microphone's notice, and a run's grades and counts.
  The Guitar page had its own table of grades, which is gone.
- **A chord of the key** ("II (D Minor)") is one message for each quality, since in other languages the word agrees with
  the noun.
- **A tab in which no part has a note** is refused with an error of its own class. The page knows it by that and says it
  in the app's language. Guitar Night, the Lab and Drum Night's worker keep the English text they draw today.

What only the website draws in these files stays as it is until the website is translated: the doors to Guitar Night.

## How the English is held

- 63 pin tests in four files came first and pass against the code before the move. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD` exits 0, "the static English held". The strings it lists as built
  with a value all read the same once drawn, and each has a pin.
- Three test files walk the screens in the pseudo-language, with the screen open while the language changes: 53 tests.
  One message at a time was put back as plain English, at each of the 110 places that read one: every one of them
  fails a walk.
- Tight slots got budgets, each measured at 390 by 844 and 844 by 390 in a store build, and each row was then drawn with
  its words at their full length.
- One existing test changes by one line. `guitar-mode-hud-dock.test.ts` looked for three mode names in the source text of
  the page, and looks for them where they are read now.

## Proof

| Gate | Result |
| --- | --- |
| `npx vitest run src/lib/i18n` | 0, 151 tests |
| Tests related to the changed files | 0, 371 tests |
| Tests that read source as text | 0, 1,233 tests |
| The app's catalogs test | 0, 4 tests |
| `pnpm run test:scripts` | 0, 410 tests |
| Root typecheck, and ESLint and prettier on the changed files | 0 |
| `node scripts/i18n-english-diff.mjs` | 0 |
| Native builds with the store's contents and with all contents, each with its assert | 0 |

All but the builds ran again after the rebase onto the newest `main`, whose only overlap was one of the docs. The root's
lint in full, `metrics:check`, the app's own check and tests, and the other builds are this pull request's own checks.

- **Screenshots**, before against after, in a store build, upright and sideways: the bar and the options, the neck with
  its lists, every practice mode in the states the app comes to, five Guitar Pro files, a file dragged over the canvas,
  a run from its count-in to its score, and no microphone. 110 of 110 are identical to the pixel, and so is every word,
  those the canvas writes included. 11 of the 142 strings are in no picture; pins and walks hold them.
- **Sizes**: the native main chunk grows by 4.4 KB. No web page's first paint grows but that of the website's own app,
  which has the layer already.

## Noticed, and left as it is

All of these are on `main` today, in English. A pull request of their own follows for the practice modes.

- The Sing mode never hears a note: it waits for a value the pitch detector does not give.
- "Load Audio" in Transcribe does nothing until the app has made a sound.
- The Note Quiz counts places on the neck while its round counts pitches, and its bonus is never given.
- "Stop" in Progressions starts the progression over.
- The neck names its open strings upside down, and the chord list can show another chord than the one picked.
- On a phone held upright the rows of Melody, and of Transcribe with a recording loaded, are fuller than the screen is
  wide. The Spanish brings a layout that lets both take a second line.
- Five strings are drawn by code the app never comes to: "Start", "Find {note}", "Found!" and "Ready" in two modes.
  They moved too, so that they are not left in English when the modes are mended.

## Left for later

- Percentages, speeds and times in the modes' rows are still written the English way. Numbers move in one change for
  every language.
- The rest of the Guitar room: the 3D view, the tuner, the riffs, the drums and the audio devices.
