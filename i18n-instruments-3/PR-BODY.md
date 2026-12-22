## Why

Piano and Guitar move to the language layer in three parts. This is the last: the Guitar's 3D view, the tuner, the riff
tracker, the drum machine, and the panel with the audio devices.

Nothing a person sees changes. Every English string reads as it did, and the app's screens match before and after, to
the pixel.

## What moves

2 messages modules, both new, with 106 keys and 141 strings (a plural's forms and a select's cases counted one by one).

- **The 3D view** (`guitar-3d.messages.ts`): the bar and its switches, the panel of the loop, the dial in the corner, the
  monitor of the input, the card with a run's score, what a screen reader says of the view, and the marks the canvas
  writes beside a bent string ("pre full", "hold 1.5 st"). A view at rest is painted again when the language changes.
- **The Guitar's tools** (`guitar-tools.messages.ts`): the riff tracker, the drum machine, the tuner, the devices, and the
  three stops that show where the guitar's sound goes.
- **Words that are on `main` already** are read from there: play, pause, the tempo and the zoom from the other views' bar,
  the bar's grip, and "Complete" on the card. The headings "Tuner" and "Riff Tracker" are the names of those two modes,
  so the panels read them from the list of modes.
- **A count and its words** ("Recorded (5 notes)", "100 pts") were put together from pieces. Each is one message now, so
  that another language can have a singular and an order of its own.

What only the website draws in these files stays as it is until the website is translated: the word "NOW" on Guitar
Night's canvas. The names of notes and strings, the tunings named by their notes, and the signs of tablature are the same
in every language, and stay too.

## How the English is held

- 78 pin tests in four files came first and pass against the code before the move. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD` exits 0, "the static English held". The strings it lists as built
  with a value all read the same once drawn, and each has a pin.
- Two test files walk the screens in the pseudo-language, with the screen open while the language changes: 38 tests. One
  message at a time was put back as plain English, at each of the 137 places that read one: every one of them fails a
  walk.
- Tight slots got budgets, each measured at 390 by 844 in a store build, and were then drawn with their words at full
  length.
- No existing test changes.

## Proof

| Gate | Result |
| --- | --- |
| `npx vitest run src/lib/i18n` | 0, 151 tests |
| Tests related to the changed files | 0, 625 tests |
| Tests that read source as text | 0, 1,236 tests |
| The app's catalogs test | 0, 4 tests |
| Root and app typechecks, and ESLint and prettier on the changed files | 0 |
| `node scripts/i18n-english-diff.mjs` | 0 |
| Native builds with the store's contents and with all contents, each with its assert | 0 |
| The web build's seven asserts | 0 |

All of these ran on these commits before a last rebase, which brought in #1608 (Piano's song list) and changed none of
them; the web build ran two rebases earlier. The root's lint in full, `metrics:check`, the app's own check and tests, and
the other builds are this pull request's own checks.

- **Screenshots**, before against after, in a store build, upright, sideways and at a tablet's size: 228 of 228 are
  identical to the pixel, and so is every word, those the canvas writes included. The 83 upright ones were taken again
  just before the last rebase, with the same result. Guitar Night, which draws the same view, in the web build: 6 of 6. 139 of the 141
  strings are in a picture; pins and walks hold the other two.
- **Sizes**: the native main chunk grows by 5.3 KB. Drum Night's and Piano Night's first paints do not change by a byte
  (Drum Night 527,760 of 528,000). Guitar Night's grows by 2.1 KB, to 1,482 KB of its 1,800.

## Noticed, and left as it is

All of these are on `main` today, in English. Pull requests of their own follow for all but the "1 notes".

- The riff tracker writes most notes twice, first as the note before, and a riff recorded after another can begin with the
  last note of the one before, which the score counts. Seen with generated tones in place of the microphone's sound, and
  not yet tried on a guitar.
- While a riff is recorded its time stands at 0.0s and its notes are not to be seen, and once it is scored they do not take
  their green and red.
- The tuner's string buttons never show which string is meant, and its last reading stays after a change of tuning.
- "1 notes" in the riff tracker and on the 3D view's card.
- The lists and sliders of the drum machine and the devices have no name for a screen reader.
- The panels over the 3D view cover one another on a phone, and the tuner and the riff tracker cannot be scrolled to their
  end with the phone held sideways.

## Left for later

- Percentages, speeds, times and pitches are still written the English way. Numbers move in one change for every language.
- The word "NOW" on Guitar Night's canvas, with the rest of the website.
