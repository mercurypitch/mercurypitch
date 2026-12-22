## Why

The app's words are moving into messages, one surface at a time, so each can be translated. This is the Ear Lab's Resolution
and Shape: Hairline, Beat Hunt, Leap, Contour, Echo and Span, with the instruments they draw. The English stays as it is, but
for one line.

## What moves

78 messages (153 strings) in eleven new modules beside their code.

| Module, in `src/features/ear-lab/` | What it holds | Messages | Strings |
| --- | --- | ---: | ---: |
| `leap-drill.messages.ts` | Leap: its lines, each interval inside a sentence, and how far a wrong answer was off | 9 | 62 |
| `contour-drill.messages.ts`, `merc/lit/lit-trace.messages.ts` | Contour, and the pen that draws its two tones | 18 | 28 |
| `hairline-drill.messages.ts`, `merc/room-loupe.messages.ts` | Hairline, and its loupe | 13 | 17 |
| `beat-hunt-drill.messages.ts`, `beat-rate.messages.ts`, `merc/lit/lit-strings.messages.ts` | Beat Hunt, how fast a pair beats, and its two strings of light | 18 | 25 |
| `echo-drill.messages.ts`, `span-drill.messages.ts` | Echo and Span | 13 | 13 |
| `merc/lit/lit-dial.messages.ts` | Leap's dial | 7 | 8 |

- **A verdict is a whole sentence** for each tone or pair, right and missed. Each was glued from "Right. The", "first" and
  the rest. An interval's name was cut out of another by string surgery ("Perfect 5th" to "fifth"), and is a message of its
  own now.
- **The drills read their names, faculties and units from the shared catalogue**, so no line of Merc's holds an English word
  that another language would keep.
- **What the record keeps of a wrong answer is unchanged**, and is read back into the app's language for the screen.
- The website's lessons say how fast two tones beat in English, as before: they share the figure, not the words.

**One line changes on purpose**, in a commit of its own. Merc's line over the Ear Report writes the answer given as a
sentence has it: "Same slips to up the most.", where it said "to Up the most."

## How the English is held

- **Pins first.** Four files, 62 tests. They pass on the commit before the move and are the same after it.
- **Walks.** All six drills are opened in English and turned to the pseudo-language in each of their scenes, with every line
  a screen reader gets; Echo and Span also in Spanish, where a degree of the scale is its number. Each of the 78 messages was
  put back into English, one at a time, and a test failed for 77 of them; no screen draws the last one, and its English is
  pinned.
- **`scripts/i18n-english-diff.mjs` ends 1**, on five strings the old code built as it ran: "minor second", "major second",
  "tritone", "minor seventh" and "major seventh", which `spokenInterval` in `LeapDrill.tsx` cut out of the pads' names.
  `shape-drills-english.room.test.tsx` reads all twelve intervals in both places and passes on the commit before the move.

## Proof

| Gate | Result |
| --- | --- |
| Typecheck, the root's and the app's | exit 0, exit 0 |
| ESLint over the 41 changed code files, prettier over every changed file but the generated index | exit 0, exit 0 |
| `vitest related` over every changed source | exit 0: 143 files, 1,365 tests |
| The Ear Lab, `src/lib/ear` and the i18n layer again, on today's main | exit 0: 179 files, 1,634 tests |
| The app's catalog test, the bundle scripts' tests, `test:scripts` | exit 0: 4, 64 and 410 tests |
| The module map, the layering count | up to date; no new import it forbids |
| Two native builds, store contents and all contents, each with its assert | exit 0, four times |
| `i18n-english-diff.mjs` | exit 1, the five strings above |

**Screenshots.** Main's store build against this one, state by state, with the same clock, draws, answers and microphone on both sides, and
every word a state shows or says to a screen reader logged beside its picture. Of 62 pictures at 390 by 844, 59 are identical;
of 50 at 1440 by 900, 44. One of the nine that differ is the report's line. The other eight are captions such as "1 semitone"
and "Up · 200¢", whose letters stand a fraction of a pixel over, because the old code drew them from several text nodes: with
main's nodes put back and no letter changed, all 26 pictures of Leap and Contour match. The words are the same in every state
but the report's. In the pseudo-language's build, 62 pictures show none of these strings in plain English.

**Sizes.** The native main chunk grows by 4,599 bytes with the store's contents, and the chunk of Merc's room by 1,671. On the
website one chunk that six app pages and one lesson load grows by 130 bytes, far inside their ceilings.

## Tests changed

Three existing files: the report's line, on purpose; three helpers of the Time drills' walk moved to its fixture, which three
walks share now; and one new case for the saved phrases.

## Noticed, and left as it is

- A screen reader hears "1 semitones" of a minor second and "magnified 1 times" at a wide gap. Both are a word away from
  right, once the English may change.
- When the microphone is refused, Echo and Span go on with tapped answers and say so to nobody: the run has begun by then.

## Left for later

Color is the Ear Lab's last part. What only the website's older bench draws ("Listen…", "first slip at note 2") waits for the
website's phase.
