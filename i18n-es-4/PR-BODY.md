## Why

The fourth part of the Spanish: what the Ear Lab, Progress, the Leagues and Legend hold as messages so far. The first
three parts are merged.

Nobody sees it yet. The Language row stays hidden in the store build, and the store build and the website carry no
Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **18 catalogs, 721 texts**, each beside the English file it translates:
  - the Ear Lab's drills, stations and banks (intervals, chords, scales, rhythms), its room, its calibration, the
    ladder, and what every drill shares;
  - the Progress record: its moments, paths, badges, league and history;
  - the Leagues and their ladder, the Legend's room and card, the result of a challenge;
  - the six voice types.
- **The glossary's terms for these rooms**, with the reason where a word could have gone two ways: a drill's round is a
  `pregunta`, a run is a `ronda`, an attempt at a Legend is an `intento`, a rung is a `peldaño`.
- A budget in the English file is two characters wider (`clearedValue`, 12), for `semicorcheas`. Nothing else in the
  English files changes but the line that loads the Spanish.

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- `scripts/i18n-english-diff.mjs`: the static English held.
- The screens walked on a phone in both languages, 168 states at 390 px wide and 186 at 320, on a build with every
  content. Every text was compared with the English for being cut, covered or pushed off the screen, and every Spanish
  picture at 320 px was looked at. Nothing is lost. Some lines take one row more. Six lines were shortened after that
  build was made, so their final words were measured by their budgets and not seen on a screen.
- The pictures hold 454 of the 721 texts. The others are what a screen reader says, plural forms the data did not ask
  for, and states the walk did not set up, such as a calibration stopped half way or a badge of the highest tier.

| Gate | Result |
| --- | --- |
| Tests of these screens, the shared parts and the language layer | 0, 1,425 tests |
| App tests | 0, 3,329 tests |
| Typecheck | 0 |
| The app's `pnpm check` (types, lint, format) | 0 |
| `pnpm run test:scripts` | 0 |
| `pnpm run metrics:check` | 0, no regressions |
| `pnpm run pr:validate` | 0 |

The native builds, each with its assert, run on this pull request.

## Left for later

- These screens still mix the two languages. Merc's lines, each drill's own words, the report, the older half of the
  Progress page and the badges' names have not been moved out of the code yet, so they are in English.
- At 320 px a station's drills are cut on the Ear Lab's bench, and Echo's keys run off both edges, in English as in
  Spanish. That is a fix of the layout, in a pull request of its own.
- Dates, decimals and percents that code writes still use the English form.
