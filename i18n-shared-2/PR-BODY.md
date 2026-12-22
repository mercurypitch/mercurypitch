## Why

The app's words are moving into messages, one surface at a time, so each can be translated. This part is about two screens that speak at once: two of a singer's devices sending songs to each other, and a phone with a TV. Each can speak another language, or run an older app. The English stays as it is, but for two lines on a TV beside an iPad or a tablet.

## What moves

75 messages (93 strings) in five new modules.

| Module | What it holds | Messages | Strings |
| --- | --- | ---: | ---: |
| `src/lib/sync/sync-reason.messages.ts` | why a song did not cross, one sentence for each code | 55 | 61 |
| `src/lib/sync/sync-session.messages.ts` | the session's notices | 7 | 7 |
| `src/lib/sync/device-label.messages.ts` | what one device calls the other | 1 | 7 |
| `src/stores/sync-summary.messages.ts` | the session in one line, on the chip and on the website's card | 6 | 8 |
| `src/lib/tv-stage/tv-stage.messages.ts` | the six lines the TV's stage writes by itself | 6 | 10 |

No message of a module that was on `main` is added, changed or removed.

**Two devices.** One device finds out why a song did not cross and tells the other in a finished English sentence. The sentence still goes, for an older app. Beside it goes a new optional field, `why`: the sentence's code and its values, sizes as numbers of bytes and a device by its kind.

- A device that knows the code writes the sentence of its own language.
- With no code, or one it does not know, English draws the sentence as it came. Any other language says a general sentence of its own.
- A session keeps the reason and not the line, so a failed row, the error over the buttons and the chip follow a change of language.
- What a frame brings is checked: a size that is no number, or a part nobody has, counts as no code.

**The TV.** The page on the TV does not know the phone's language, so the phone sends the six lines with a song and with idle, in a new optional field, `words`. Where they are missing the page paints its own English. It loads nothing of the language layer.

- A phone in English sends no words, so its messages are what they were.
- The native app says idle in its language before a Karaoke room is open, because a TV shows the stage as soon as it connects.
- A Cast receiver keeps the last phone's lines on the idle screen it shows once that phone has gone.

Neither protocol's number changes.

**Two lines of English change on purpose**, in a commit of their own. Beside an iPad the TV says "Press play on your iPad to start" and "Choose a song on your iPad", and beside a tablet "your tablet". It said "your phone" on all three.

## How the English is held

- **Pins first.** Seven files, 108 tests, hold every sentence to the letter, with the frames it goes in. They pass on the commit before the move and are the same after it.
- **All four pairings**, with the real frames: new to new in two languages, new to old, old to new, and old to old as today. 41 tests run two whole sessions, a language each. The same pairings also ran against `main`'s own older code, and in two real browsers linked to each other.
- **Walks.** The dialog, the chip and the stage are turned to the pseudo-language as they stand, and searched for a word left in English.
- **They can fail.** 59 mistakes a move like this can make were put in one at a time, and each turned a test red. Then a letter was changed at each end of every English string, 204 runs. One change went unseen, in "Encoding produced no output.", whose English stands in two places; the last commit adds the test that holds the two equal.
- **`scripts/i18n-english-diff.mjs` ends 1**, on "Preparing", which the old code wrote through a table inside a template (`sync-ui-store.ts:60`; held by `sync-summary-english.test.ts`), and on the four new lines for an iPad and a tablet (`tv-stage-words.test.ts`). It also asks for the pin of each line the old code built from values:

| Lines | Held by |
| --- | --- |
| no room for a part, a part not saved, a part not intact | `portable-bundle-english.test.ts` |
| "That device has about ..." | `sync-store-english.test.ts` |
| "Packing", "Sending", "Receiving", "Preparing", "Sync ready: ...", "... more queued" | `sync-summary-english.test.ts` |

## Proof

| Gate | Result |
| --- | --- |
| `scripts/i18n-english-diff.mjs` | ends 1, see above |
| `src/lib/sync`, the two-device walk and the pins | 258 tests in 12 files pass |
| Typecheck, root | clean |
| Layers, index | no new import that the metrics forbid, up to date |

Those ran on this head. One commit before it, which differs by one test:

| Gate | Result |
| --- | --- |
| `vitest related` over the changed sources | 2,754 tests in 211 files pass |
| `src/lib/i18n`, the app's catalogs, its TV and infrastructure tests | 321 tests in 31 files pass |
| `test:scripts` | 416 pass |
| Typecheck, app; prettier on the changed files | clean |
| Of the same code before the last rebase: ESLint on the changed files | clean |
| Of the same code before the last rebase: builds and their asserts | the store's contents and all contents pass; the website's seven asserts pass |

**Screenshots.** Two real browsers, linked to each other as two devices, and the pages a TV and a Chromecast load, each against `main`'s own build. In English all are the same to the pixel: 11 of the two devices, 6 of the TV's page, 6 of the Cast page, and the 24 of the repository's own `probe-tv-stage.mjs`. `main`'s pages, sent the new words, draw what they drew without them. In the pseudo-language each of two linked devices writes the same reason in its own language, with the same sizes.

**Sizes.** The native main chunk grows by 7,525 bytes. On the website the main page's first paint grows by 6 KB of 5,400 and the Karaoke pages' by 1 KB of 440. Drum Night (527,760 bytes) and Piano Night do not change. The page on the TV loads nothing of the language layer.

## Tests changed

- `pause-screen.test.ts` reads the stage's English from where it is now.
- `sync-devices-pseudo.test.tsx` no longer lets a failure's sentence pass in English.
- `receiver.test.ts` has one new case.

## Noticed, and left as it is

- Some reasons say "this device" and are read on the other one too, as before: "This device has about 50 B free for the app ..." on the phone that sent the song. The code makes that a small fix now.
- A join given up while it is still starting can later say "No answer for that code" over a newer session.
- Drive's backup and the jam room still draw the same errors in English. They carry their codes now.

## Left for later

The Spanish of these five modules. Sizes, percentages and times, which stay as the code writes them until the numbers' own part. On a device: an iPhone in another language beside a TV, before and after a Karaoke room opens.
