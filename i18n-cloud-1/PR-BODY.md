## Why

The app's words are moving into messages, one surface at a time, so each can be translated. This is Mercury Pitch Cloud on
the phone: the offer, the subscription, the month's songs and the free runs. These are the lines a singer reads before
paying, so not one character of the English changes.

## What moves

82 messages (102 strings) in four new modules. All four are Cloud's: a build without Cloud carries none of their words.

| Module | What it holds | Messages | Strings |
| --- | --- | ---: | ---: |
| `src/features/karaoke-room/cloud-offer.cloud.messages.ts` | the offer: its title, three steps, price, waits, and what follows a yes | 43 | 54 |
| `src/features/karaoke-room/karaoke-songs.cloud.messages.ts` | the month's songs: what is left, what an import uses, when more come, how the subscription stands | 28 | 35 |
| `src/lib/free-taste.cloud.messages.ts` | the free runs on the cards | 5 | 7 |
| `apps/mercurypitch/src/shell/settings/cloud-group.cloud.messages.ts` | the group in Settings and on Delete account | 6 | 6 |

- Each message says in its note what it promises. 24 of them say what money buys, or what deleting an account does not do,
  and are listed for a reader before they ship in another language.
- A sentence that names the device or the store is written whole for each, instead of being put together.
- One thing drawn changes, and in Spanish only: the last day of the launch gift reads "23 de octubre" on Save your progress,
  where it read "23 October".

## How the English is held

- **Pins first.** Six files, 92 tests, hold every line to the letter, in five regions and time zones. They pass on the
  commit before the move and are the same after it.
- **Every state.** The old functions and the new ones were asked for the same line over 352,063 states: songs left, plan,
  day, device. The answers are the same, byte for byte.
- **Walks.** Four files, 47 tests, open each state, change to the pseudo-language with the screen open, and look for a plain
  letter. The code was broken 33 ways, and each time a walk failed.
- **`scripts/i18n-english-diff.mjs` ends 0.**

## Proof

All on the head of this branch, which stands on main:

| Gate | Result |
| --- | --- |
| `scripts/i18n-english-diff.mjs` | ends 0, "the static English held" |
| `vitest related`, the root | 560 files, 6,594 tests pass |
| `vitest related`, the app | 157 files, 1,673 tests pass |
| `src/lib/i18n` and the app's catalogs | 151 and 4 tests pass |
| The bundle scripts' tests | 57 pass, 12 Cloud surfaces counted |
| `test:scripts` | 410 pass |
| Typecheck, root and app | clean |
| ESLint on the 32 `.ts` and `.tsx` files changed | no warning |
| Layers | no new import that the metrics forbid |
| Builds and their asserts | the store's contents and the build without Cloud pass on this head, all contents on the same commits before the last rebase |

**Screenshots.** 76 states against main's build: the offer on an iPhone, an iPad and Android phones and a tablet, light and
dark, 390 and 320 px wide; 17 states of the store; what follows a yes; Settings, Delete account, the import, the free runs.
All 76 are the same to the pixel, and so is every word they show or say.

**Sizes.** The native main chunk grows by 5,102 bytes with the store's contents, measured before the last rebase. The build
without Cloud is main's size to the byte, and none of the 82 strings of three words or more is in it.

## Tests changed

- `CloudOffer.test.tsx`, `cloud-offer-store.test.ts` and `karaoke-songs.test.ts` read a message, or the literal, where they
  read a constant that is gone.
- `free-taste.test.ts` loses the test of a function that moved to the offer, whose pins hold the nine rooms' lines.
- `premium-exercises-pseudo.test.tsx` let the free runs' line pass in English, and asks for the message now.
- `AccountOffer.pseudo.test.tsx` names the day as the language writes it, and `AccountOffer.test.tsx` has the day in Spanish.
- `bundle-languages.test.mjs` lists the four new Cloud surfaces.

## Noticed, and left as it is

- The Warm-up says "You've used your free warm-up.", the offer "You've had your free warm-up.".
- On an iPhone with a notch, a status line of two rows makes the offer scroll a little.
- `KaraokeStudio.tsx` and `KaraokeRoomOptions.tsx` join a name and its value for a screen reader outside a message.

## Left for later

The import, its queue and review access are the next part. Counts and prices move with the numbers.
