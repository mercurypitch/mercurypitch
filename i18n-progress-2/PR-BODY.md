## Why

Progress, the Leagues and the Legend room move to the language layer in four parts. This is the second by number and
the third to be ready: the phone's Progress page, "What counts where", and the Voice constellation with its 31
singers.

Nothing a person sees in English changes. Every string reads as it did.

## What moves

Five new messages modules, 134 keys, 180 strings (a plural's forms and a select's cases counted one by one), and two
more forms of the six voice names in the module that is on `main` already.

- **The Progress page** (`progress-page.messages.ts`): its cards, sheets and states, and what each week's bar says to a
  screen reader, which is whole sentences now.
- **What counts where** (`what-counts.messages.ts`), which the phone's sheet, the website's modal and the Learn chapter
  all read.
- **Voice constellation** (`voice-constellation.messages.ts`): the map, the readout and a portrait's details.
- **The singers' nicknames** (`legend-epithets.messages.ts`), each asked for by the singer's id.
- **What the page says when a read fails** (`progress-status.messages.ts`).
- **The voice names** get a form for a name on its own and one for a list. They come with their Spanish, as that
  module has Spanish on `main`; nothing on screen reads those two in Spanish before this page is translated.

### Four choices that read an English label

The page picked a picture, a tag, a figure and the phone-or-cloud mark by comparing what a label said. In any other
language each of them would have gone wrong without an error. The record now hands on what the choice is about, beside
the label: the moment's kind, whether a stop is named by its kind, the week's two counts, and whether a run is kept on
this device. 21 tests hold those choices, and one draws the page in two languages and compares what it picked.

## How the English is held

- 68 pin tests came first and pass against the code before the move. Two assertions became stricter since (they compare
  the words whole), and both files passed again on the code before the move.
- `node scripts/i18n-english-diff.mjs origin/main HEAD` exits 0. It lists 13 strings that one side builds with values,
  and each has a pin.
- 28 tests walk every surface in the pseudo-language. Each is held to its module: a message no state came to fails the
  test unless it is named there with a reason. 24 faults put back into the code one at a time were all caught.
- Four existing test files and helpers change, and none expects different English on a screen: one helper is gone with
  its tests, one constant became a message, one string left a list of what was still untranslated, and one helper now
  hands on a shared one.
- Tight slots got budgets, each measured at 390 by 844 in a store build.

## Proof

| Gate | Result |
| --- | --- |
| Root `pnpm check`, `pnpm run metrics:check`, `pnpm run pr:validate` | 0 |
| `npx vitest run src/lib/i18n`, the tests that read source as text | 0, 145 and 104 tests |
| `pnpm run test:scripts` | 0, 410 tests |
| App: `pnpm check`, every test | 0, 3,379 tests |
| Tests related to the changed files | 1: 6,458 of 6,466 pass |
| Native builds with the store contents, with all contents and without the Progress page, each with its assert | 0 |
| The website's build, its seven asserts | 0 each |

The eight tests that did not pass ran out of time on a loaded machine. They play two singing rooms' demos in real time
(`LongNoteDemo`, `LipDemo`), draw no word of this part, and pass when run alone.

These ran before the rebase onto the newest `main`, which conflicted in the generated index and in the voice names,
where both sides stand. After it, the typecheck, this part's own tests, the catalog checks, the metrics and the app's
`pnpm check` ran again and pass. One more change reached `main` since then, in the Ear Lab's own files, and this pull
request's checks run with it. They also make the native builds not named above.

- **Screenshots**, before against after, in a store build at 390 by 844: 75 of 79 are identical to the pixel. In the
  other four one word changes shade by 85 to 131 pixels: a voice's name was a text of its own inside a sentence, and is
  part of it now. On the website 31 of 33 are identical, and the other two show the same.
- **Sizes**: the native main chunk grows by 2,396 bytes. Drum Night's first paint does not change by a byte.
- **One ceiling goes up.** `mirror.html` and its three doors load the nicknames, so they load the language layer for the
  first time: 448,731 to 452,794 bytes of first paint. Their ceiling moves from 440 to 444 KB, which leaves them the
  room they had.

## Left for later

- On the phone the page's own "Opening your progress record." never shows, on `main` and here alike: the app draws a
  skeleton in its place, with no words for a screen reader.
- With the runs unread, the note counts "13 calendar weeks" as something that failed, as before.
- Dates, and "and" between the voice names in a list, still follow the machine's language. They move with the numbers
  and dates, in one change for every language.
