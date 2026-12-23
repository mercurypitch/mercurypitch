## Why

The app's words are moving into messages, one surface at a time, so each can be translated. This part is what no single room owns: the notices the engines and stores raise over whatever is open, the crash screen, and small names many screens read, such as the scales a library starts with. The English stays as it is, but for one notice on a phone.

## What moves

92 messages (102 strings) in ten new modules.

| Module | What it holds | Messages | Strings |
| --- | --- | ---: | ---: |
| `src/lib/app-notices.messages.ts` | the notices about the sound, the microphone and what could not be saved | 8 | 8 |
| `src/lib/lrclib-record.messages.ts` | why the lyrics picked from LRCLIB did not come | 8 | 8 |
| `src/stores/voice-rest.messages.ts` | the voice rest: its pill and its two notices | 10 | 10 |
| `src/features/voice-constellation/constellation-curtain.messages.ts` | the card while the constellation loads, or when it cannot | 6 | 6 |
| `src/components/crash.messages.ts` | the crash screen and the log it opens | 22 | 22 |
| `src/stores/theme-names.messages.ts` | the names of the appearances | 10 | 10 |
| `src/lib/sensitivity-names.messages.ts` | Quiet, Home, Noisy, and between two of them | 4 | 4 |
| `src/features/backgrounds/room-pictures.messages.ts` | the cards of the room pictures a phone lists | 8 | 17 |
| `src/components/control-names.messages.ts` | names of small controls that are a symbol alone | 7 | 8 |
| `src/lib/saved-names.messages.ts` | the names the app saves: its scales, "Examples", "Unknown" | 9 | 9 |

No message of a module that was on `main` is added, changed or removed.

**Saved names.** The scales a library starts with, the group of the example songs and the word for a song without a name are saved in English, and found, synced and searched by that text. It never changes. `shownMelodyName`, `shownGroupName` and `shownSongName` (`src/lib/saved-names.ts`) turn it into the app's language where a screen draws it, and hand every other name back as it is.

**The crash screen** imports nothing of a room, and draws its English if no language has loaded. What it copies for support is English in every language.

**The room pictures.** The eight rooms a phone lists take their line from the messages. The website lists many more; those stay in the catalog until its own turn.

**The curtain over a loading constellation** was part of `App.tsx`. It is a component of its own now, with its own stylesheet, in a commit that changes no word. `App.tsx` is 91 lines shorter.

**One notice of English changes on purpose, in the app alone.** When a phone's microphone does not open, the Sing room and Karaoke said the website's sentences, which speak of a browser and its tabs. They now say what Merc's rooms already say of the same thing:

| What went wrong | The website, unchanged | The app |
| --- | --- | --- |
| refused | "Microphone access was denied. Allow microphone access in your browser to continue." | "Merc needs the microphone to hear you. Allow it in Settings." |
| in use, not there, or anything else | "The microphone is in use by another app or browser tab.", "No microphone was found." and their like | "The microphone did not open. Check that no other app is using it, then try again." |

The kind of failure travels with the sentence, and the app writes its own words for the kind, so no page of the website loads them for this. A microphone that goes away while it is open says what it said, in both.

## How the English is held

- **Pins first.** Eleven files, 104 tests, hold every string to the letter, by making each thing happen. They pass on the code before the move. After it only the app's half of the microphone's pins changed, with the notice above, and two cases came with it.
- **Walks.** Each screen is opened in English, turned to the pseudo-language as it stands, and searched for a word left in English. Every message is read by one of them.
- **They can fail.** 88 mistakes a move like this can make were put in one at a time, and each turned a test red.
- **Every slot was measured** in the font it is drawn in, at 390 px and at 320, and each limit was then drawn at its full length.
- **`scripts/i18n-english-diff.mjs` ends 0**: the static English is the same on both sides. It asks for the pin of each string that one side builds from values:

| Lines | Held by |
| --- | --- |
| "Reload App", "Report Bug", "Reset App Data", which stood after a symbol in the old code | `crash-english.test.tsx` |
| "{} Major Scale", "{} Major Scale ({})", "{} Minor Scale", "{} Pentatonic", "{} Dorian", which the old code wrote out as whole names | `seeded-names-english.test.tsx`, all forty names |

## Proof

| Gate | Result |
| --- | --- |
| `scripts/i18n-english-diff.mjs` | ends 0, see above |
| The pins, under an English and a German locale | 106 tests in 11 files pass |
| The walks and the tests nearest the change | 360 tests in 29 files pass |
| `vitest related` over the changed sources | 13,501 tests in 993 files pass, and 1,386 in the app's 120 |
| `src/lib/i18n`, the app's catalogs | pass |
| `test:scripts` | 422 pass |
| Typecheck, root and app | clean |
| ESLint and prettier on the changed files | clean |
| Layers, index | no new import that the metrics forbid, up to date |
| Builds and their asserts | the store's contents and all contents pass; the website's seven asserts pass |

**Screenshots.** Every state, `main`'s own build against this one.

- A phone in English, 35 pictures at 390 px and 21 at 320: the same to the pixel but for the two that show the microphone's notice.
- The website, 21 pictures: the same but for live values, the second on the crash screen's clock and the microphone's own reading.
- A phone in the pseudo-language, 35 pictures: what stays plain is songs, lyrics, files, the rooms' names, sizes and dates.

**Sizes.** The native main chunk grows by 4,477 bytes. On the website Drum Night gets 421 bytes lighter (527,228 of its 528,000), Voice Mirror's four pages grow by 28 (453,792 of 454,656), the main page by 5 KB of 5,400, and Piano Night by 2.7 KB of 375. Every lesson is as it was.

## Tests changed

- `microphone-pseudo`, `settings-pseudo`, `settings-cloud-pseudo` and `sing-room-pseudo` no longer let the names of the settings, the count-in's button and the room pictures pass in English.
- `session-save-failure`, `PremiumBackgroundPicker`, `piano-mobile-stage-pseudo`, `guitar-tab-3d-pseudo`, `shared-pseudo`, `sing-room-pseudo`, `karaoke-sing-pseudo`, `UvrLibraryElsewhere.native` and `MoreSheet.pseudo` have new cases.

## Noticed, and left as it is

- With its log open the crash card is taller than a phone and nothing scrolls: its heading and two of its buttons are off the screen until the log is folded again.
- Where the clipboard is missing, the crash screen's Copy does nothing: its way round looks for a class the stylesheet no longer writes.
- In a phone's Sing room the button of the voice rest lies under "Exercises" and cannot be pressed.
- "Seek to 1 seconds", "(1 notes)" and "1 minutes off" are kept to the letter. Each is a plural now, so another language can say it right.
- A song that came from another device without a name is saved as "Unknown", and a few screens outside this part draw the saved word.

## Left for later

The Spanish of these ten modules. The website's half: the sentences of `mic-errors.ts`, the other room pictures, the footer's legal links. Numbers, times and percentages, which stay as the code writes them until their own part. Progress still names a scale by its saved text.
