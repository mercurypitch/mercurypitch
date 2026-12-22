## Why

The app's words are moving into messages, one surface at a time, so each can be translated. This is the last of the Ear Lab: its Color station, with the mixing desk and its three drills (Color, Weight, Critique), Stack's chords, and the progressions of Cadence and Bassline. Not one character of the English changes.

## What moves

74 messages (125 strings) in nine new modules.

| Module | What it holds | Messages | Strings |
| --- | --- | ---: | ---: |
| `src/lib/ear/desk.messages.ts` | the bands, the faults of a mix, and the names of the desk's drills | 8 | 33 |
| `src/features/ear-lab/desk-view.messages.ts` | the desk's page, and each step while a song is made ready | 12 | 12 |
| `src/features/ear-lab/desk-drills.messages.ts` | Color, Weight and Critique | 23 | 28 |
| `src/features/ear-lab/stack-drill.messages.ts` | Stack | 8 | 28 |
| `src/features/ear-lab/cadence-drill.messages.ts` | Cadence | 4 | 4 |
| `src/features/ear-lab/bassline-drill.messages.ts` | Bassline | 5 | 5 |
| `src/features/ear-lab/merc/lit/lit-desk.messages.ts` | the desk as it is drawn | 6 | 7 |
| `src/features/ear-lab/merc/lit/lit-discs.messages.ts` | the chord's discs | 5 | 5 |
| `src/features/ear-lab/merc/lit/lit-orbs.messages.ts` | the chords of a progression | 3 | 3 |

- The desk's page kept a finished sentence about its source. It keeps the kind of the step now and writes the sentence as it draws, so an open page follows a change of language.
- The tables of bands, faults and drills are built once. Their words are read each time instead of being copied when the file loads.
- A chord in a sentence is a message of its own in each place, where the old code lowered the case of its name and turned "4th" into "fourth". A language can give it an article or another form.
- Each of Weight's two answers is a whole sentence. The words under the desk's two strips, which are 60 px apart, are messages apart from the ones on the pads, because another language has no room for its article there.
- What the record keeps of a wrong answer is a pair of ids, as before.

No message of a module that was on `main` is added, changed or removed.

## How the English is held

- **Pins first.** Four files, 67 tests, hold every line to the letter: the desk's page in each state, each band, render and fault right and missed, the six chords, both progressions, the plate, a pair practice, the "?" sheets and what the record keeps. They pass on the commit before the move and are the same after it.
- **Walks.** 14 tests open each drill, turn it to the pseudo-language as it stands and look for a word left in English. All 74 messages are asked for.
- **They can fail.** Each of the 74 messages put back in English turns a test red, and so does each of 27 places made to read a word once and keep it.
- **`scripts/i18n-english-diff.mjs` ends 1**, on six strings, and the English is the same. The script compares string literals, and `StackDrill.tsx` built these when it ran: the bank's names in lower case at 153 and 155, and `spokenChord` at 38 to 50.

| Only at the head | Held by (`harmony-drills-english.room.test.tsx`) |
| --- | --- |
| "diminished", "augmented", "suspended 4th", "dominant 7th" | "says what a set of its chords asks" |
| "the suspended fourth chord", "the dominant seventh chord" | "names the chord, right and missed, and for Compare" |

## Proof

| Gate | Result |
| --- | --- |
| `scripts/i18n-english-diff.mjs` | ends 1, see above |
| `src/lib/i18n`, `src/lib/ear`, the pins, the walks and the instruments' tests | 671 tests in 73 files pass |
| Layers, index | no new import that the metrics forbid, up to date |

Those ran on this head. Before the rebase onto `main`, where only a paragraph of the conventions and the index had to be settled:

| Gate | Result |
| --- | --- |
| `vitest related` over the changed sources | 1,281 tests in 132 files pass |
| `src/features/ear-lab` and `src/lib/ear`, whole | 1,564 tests in 175 files pass |
| The bundle scripts' tests, `test:scripts` | 64 and 416 pass |
| Typecheck, root and app; ESLint and prettier on the changed files | clean |
| Builds and their asserts | the store's contents and all contents pass |

**Screenshots.** 70 states against `main`'s build at 390 by 844, and the same 70 at 1440 by 900: the station, the desk's page in each of its states, every drill asked, right and missed, the plates, the pair practices, the "?" sheets, the report. All 140 are the same to the pixel, and so is every word they show or say.

**Sizes.** The native main chunk grows by 4,509 bytes and Merc's room by 781. No page of the website that has a first-paint budget loads these files.

## Tests changed

- `function-wild-languages.room.test.tsx`: three words of the chord orbs that it let pass are messages now, so the exception is gone.
- `merc/time-drills.fixture.tsx`: it can read a page that opens other drills, such as the desk's.

## Noticed, and left as it is

- After an answer in Critique three of the six lines written over the desk run off a phone's screen: "Mud: a build-up around 250 Hz" on the left, "Pumping: a compressor breathing on the beat" and "Narrow: the stereo folded to the middle" on the right. Merc's bubble says each whole. A fix is ready and follows on its own.
- In Weight a screen reader hears "the The first playing". It goes with the next small copy fix.
- A verdict's tick stands on the last letter of "Sibilance" and "Pumping" on Critique's pads.

## Left for later

The Spanish of these nine modules, which is written and follows. The words that only the older bench draws stay in the code.
