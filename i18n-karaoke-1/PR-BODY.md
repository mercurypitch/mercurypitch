## Why

Karaoke moves to the language layer in three parts. This is the first: the stage a song is sung on, the score at its
end, adding lyrics, and finding a key for the singer's voice.

One letter changes for the reader, on purpose (see below). Every other English string reads as it did.

## What moves

Four new messages modules, with 123 keys and 141 strings (a plural's forms and a select's cases counted one by one).

- **The stage** (`karaoke-stage.messages.ts`): the loading card, the song's line, the finder's lines, the singing pill,
  the microphone, the music's level, the transport, and the notices that songs, stems and the microphone raise. A
  message that names the device has a case for a phone, an iPad and a tablet.
- **The score** (`karaoke-score.messages.ts`): the five verdicts, the numbers under them, and the replay's ten lines.
- **Adding lyrics** (`add-lyrics.messages.ts`): the search and the box to paste into.
- **The key** (`key-shift.messages.ts`): the stepper, "Which is your voice?", and everything "Find my key" answers.

A line that stands while the language can change (what went wrong with a song, with a file of lyrics, with the replay)
was kept as a string. What it says is kept now, and the words are read where they are drawn.

What only the website draws in these files stays as it is until the website is translated: the desktop mixer, the
stage's own header, the round key button and its sheet.

**The one letter.** The voice picker said "Mezzo-Soprano". It reads the six voice names the rest of the app shares, and
they say "Mezzo-soprano". That is a commit of its own. The website's Settings keep their spelling.

## How the English is held

- 61 pin tests in six files came first and pass against the code before the move. Two later commits touch them: the
  letter above, and one pin that asked whether a name is there and compares it now.
- `node scripts/i18n-english-diff.mjs origin/main HEAD` exits 0, "the static English held": 185 strings are the same on
  both sides. The ones it lists as built with a value each have a pin.
- 77 tests in six files walk the screens in the pseudo-language, and a state that can stand while the language changes
  is changed while it stands. Each of the 123 messages was left in English by itself, and each time a walk failed.
- Tight slots got budgets, measured on a 390 px phone in a store build. Then each budget was drawn at its full length
  in its own slot, which brought four of them down by one.

## Proof

| Gate | Result |
| --- | --- |
| Typecheck and ESLint over the changed files, on the newest `main` before #1580 | 0 |
| The stage's and the mixer's pins and walks, after the last rebase | 0, 39 tests |
| `node scripts/i18n-english-diff.mjs`, after the last rebase | 0 |
| The pins, the walks and every test that mounts these files or reads them as text | 0, 890 tests |
| The app's catalogs test | 0 |
| `pnpm run test:scripts` | 0, 410 tests |
| Native builds with the store's contents and with all contents, each with its assert | 0 |
| The seven asserts of the web build | 0 |

The last five ran before the rebase, whose only conflicts were two notes in the docs. The whole suites, the lint in
full, `metrics:check`, the app's own check and the other builds are this pull request's own checks.

- **Screenshots**, before against after, in a store build: 29 states of the stage, the finder, the key and the score. 24
  are identical to the pixel. Three differ in the word "Mezzo-soprano" alone. Two differ by a blur behind the score
  card, which also differs between two runs of `main`. On the website 9 of 10 are identical, and the tenth is the same
  word. 35 of the 123 messages are in no picture, because they need a device that fails, a tablet, or another kind of
  song; component tests draw them.
- **Sizes**: the native main chunk grows by 7 KB. Karaoke Night's and Drum Night's first paint do not change by a byte.

## Noticed, and left as it is

- With one semitone, "Find my key" says "+1 semitones fits your voice".
- After "Back to original key" the line under the key still names the key that fitted.
- The round vocals button covers part of "Use these lyrics" until the finder is scrolled.
- A failed analysis of the vocal can show the text of a thrown error on a phone.

## Left for later

- Percentages, file sizes and a key's "+2" are still written the English way. Numbers move in one change for every
  language.
- The room around the stage, finding a song by singing, the guide, and the studio with its lists.
