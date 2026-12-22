## Why

The app's words are moving into messages, one surface at a time, so each can be translated. This is what a singer earns: the
19 badges and 59 achievements, what the app says when one comes in, and the Warm-up's week. The English stays as it is.

## What moves

184 messages (188 strings) in four new modules.

| Module, in `src/lib/` | What it holds | Messages | Strings |
| --- | --- | ---: | ---: |
| `badges.messages.ts` | each badge's name, its line and how to earn it | 57 | 57 |
| `achievements.messages.ts` | each achievement's name and its line | 118 | 118 |
| `unlocks.messages.ts` | what the pill, a room's chip and an exercise's stage say when one is earned | 7 | 11 |
| `warm-up-days.messages.ts` | what a screen reader hears for the week's dots | 2 | 2 |

**The names come from the server**, so a message is found by the English name it sends:

- In English the server's own text is drawn, always. There are never two sources of the English.
- A message stands in only where the server's text is, letter for letter, the English it was made from. A badge newer than
  the build, or a line reworded on the server, is drawn as it was sent.
- The table is a chunk of its own, 7,912 bytes, fetched only for another language, and before the app's first frame. No
  page of the website loads it.
- `mark-table.test.ts` holds both modules to `src/db/seed-data.json`: the same 78 names, every line to the letter.

A notice about an unlock reads its words where it is drawn, so one on screen follows a change of language. The week's days
come from the date formatter now.

## How the English is held

- **Pins first.** Four files, 207 tests, on an American, a British and a German machine. They pass on the commit before the
  move and are the same after it.
- **Walks.** Every one of the 78 marks, the pill, the chip, the stage and the week, opened in English and turned to the
  pseudo-language while they are up. The code was broken 42 ways, and each time a test failed.
- **`scripts/i18n-english-diff.mjs` ends 1.** It reads code, and this English was in a JSON file or put together as the code
  ran:

| Listed | Where it was | Held by |
| --- | --- | --- |
| 169 strings, only at the head | `src/db/seed-data.json`, each letter for letter | `seed-marks-english.test.ts`, `mark-table.test.ts` |
| "Monday" to "Sunday", only at the fork | a table in `warm-up-days.ts`; the date formatter writes them now | `warm-up-days-english.test.ts` |
| "new badge" and "new badges", only at the fork | halves of a counted line in `unlock-copy.ts` | `unlock-copy-english.test.ts` |

## Proof

| Gate | Result |
| --- | --- |
| Pins, before the move and after it, in three regions | 207 tests pass |
| `vitest related` over the 17 changed sources | 13,734 pass, 1 skipped, in 1,100 files |
| `src/lib/i18n`; the app's catalogs; `test:scripts` | 151, 4 and 410 pass |
| The app's Progress, Settings and language tests | 755 pass |
| Typecheck, root and app; ESLint over the changed files | clean |
| Store contents, all contents and the website, each built and asserted | pass |

ESLint and `vitest related` ran before the branch's last rebase, which changed nothing in it but the generated index.

**Screenshots.** 65 states against main's build: 62 are the same to the pixel. The other three show something measured live,
the length of a take and the voice's cents. Every word they show or say is the same.

**Sizes.** The native main chunk grows by 1,164 bytes with the store's contents. On the website, the first paint of the
pages that can announce a badge grows by 0.7 to 3.6 KB, inside every ceiling. Drum Night has 240 bytes left of its 528,000.

## Tests changed

Ten existing files, none of which asserts a different English: they wait for the language where choosing one loads the
table, list the week no longer as left in English, or gained a case for the marks.

## Noticed, and left as it is

- **Nobody can earn Full Set.** It asks for 20 badges, and there are 19.
- **Summit comes a week early.** "Finish every week of the Ascent" takes 6 weeks, and the Ascent has 7, the last one of
  recovery.
- "New achievement: Ten Thousand Notes" is 4 px too long for a room's chip at 390 px and ends in "…".

## Left for later

The badge's tier on the website's profile, and the website's own toasts, wait for the website's phase.
