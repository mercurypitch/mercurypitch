## Why

The app's words are moving into messages, one surface at a time, so each can be translated. This is the last of Mercury Pitch Cloud on the phone: importing a song into Karaoke, the queue it waits in, and the review access Google's reviewers use on Android. Some of these lines say what is used up and what is not, so not one character of the English changes.

## What moves

74 messages (94 strings) in three new modules in `src/features/karaoke-room/`. All three are Cloud's: a build without Cloud carries none of their words.

| Module | What it holds | Messages | Strings |
| --- | --- | ---: | ---: |
| `karaoke-import.cloud.messages.ts` | the import's button, the sheet that asks before a song is sent, and the one that says no songs are left | 15 | 20 |
| `karaoke-queue.cloud.messages.ts` | every state of a song on its way, why a song cannot be sent, the notice of a song that is ready | 45 | 59 |
| `review-access.cloud.messages.ts` | Settings, Karaoke, App review, and each answer to a code | 14 | 15 |

- A sheet that is open, a refusal and an answer keep what happened and read their words as they are drawn, so they follow a change of language.
- A sentence that names the device is written whole for a phone, an iPad and a tablet, and the four that say how long sending takes are whole as well.
- The queue writes its percentages with `formatPercent`, as the studio's card does. English reads "45%" on every device, as before, and Spanish will read "45 %".
- What the app saves with a song that was not sent stays in English in every language, because the queue tells the cases apart by that text at the next launch. The row draws a message chosen by the reason.
- Review access is folded out of an iOS build, so its words are filed in the Android list of `assert-bundle.mjs`, and the check on Cloud's modules reads both lists.

## How the English is held

- **Pins first.** Three files, 73 tests, hold every line to the letter: the sheet for one song and for several on each device, each refused file at its limits, every row in every state, every whole percent, every answer to a code. They pass on the commit before the move and are the same after it.
- **Every state.** The old code and the new were asked for the same lines over every state, percent, size, length and count, on five devices and in two regions: 76,127 lines a side, the same byte for byte.
- **Walks.** Two files, 51 tests, open each state, change to the pseudo-language with the screen open, and look for a word left in English. One launches the queue in another language over what was saved in English.
- **They can fail.** A letter added at either end of each of the 94 strings: 188 of 188 caught. Each of the 77 places that read a message put back in English: 77 of 77 caught. 30 mistakes made by hand: 30 caught.
- **`scripts/i18n-english-diff.mjs` ends 1**, on five strings, and the English is the same. The script compares string literals, and the old code built these when it ran, from the template at `KaraokeImport.tsx:376` and `sendEstimate` at `:75`:

| Only at the head | Held by (`karaoke-import-english.test.tsx`) |
| --- | --- |
| "Keep Mercury Pitch open while it is sent, about half a minute." | "reads for one song", "says how long %s takes" |
| "Keep Mercury Pitch open while it is sent, about a minute." | "says how long %s takes" |
| "Keep Mercury Pitch open while they are sent, about half a minute." | "reads for several", "says how long %s takes" |
| "Keep Mercury Pitch open while they are sent, about a minute." | "says how long %s takes" |

"about half a minute" is the one string only at the fork.

## Proof

| Gate | Result |
| --- | --- |
| `scripts/i18n-english-diff.mjs` | ends 1, see above |
| `src/features/karaoke-room` and `src/lib/i18n` | 1,013 tests in 56 files pass |
| The app's Settings, its catalogs and the bundle scripts' tests | 696 tests in 81 files pass |
| Layers, index | no new import that the metrics forbid, up to date |

Those ran on this head. Before the rebase onto `main`, where only a count in a test and the index had to be settled:

| Gate | Result |
| --- | --- |
| `vitest related`, the root and the app | 764 and 333 tests pass |
| `test:scripts` | 410 pass |
| Typecheck, root and app | clean |
| ESLint and prettier on the changed files | clean |
| Builds and their asserts | the store's contents, all contents, without Cloud, and an iOS store build pass |

**Screenshots.** 94 states against main's build: the button, the sheet that asks, every reason a song cannot be sent, the queue in each state, review access, on a phone at 390 and 320 px, an iPad and an Android tablet, light and dark. 92 are the same to the pixel. In the other two a few letters of one line stand a fraction of a pixel aside, because the line is one piece of text now and was three. Every word they show or say is the same.

**Sizes.** The native main chunk grows by 3,513 bytes, 320 of them limits that #1607 has left out of the builds since, and the import's own chunk by 1,064. The build without Cloud has the same 272 files, each of main's size.

## Tests changed

`assert-bundle.test.mjs` and `bundle-languages.test.mjs`: the new ids, the Android list, and 16 Cloud surfaces.

## Noticed, and left as it is

- The studio's card draws the error saved with a song as it is, so "This song could not be sent. Nothing was used." will stand there in English in every language. The room's row says it in the singer's.
- After a launch, a song that is being saved can say "Waiting for a studio slot" until it is saved.
- `node scripts/probe-bundle.mjs --karaoke-only`, which no workflow runs, stops at the tap on Import on `main` too: it waits for the phone's picker where a fresh install is shown the offer. Handed its file, it passes the same 24 steps from import to playback on both.
- "Not enough space on this phone" takes two lines at 390 px.

## Left for later

The Spanish. 13 of these messages say what is used up or not, and are marked for a reader before they ship in another language.
