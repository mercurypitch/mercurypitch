## Why

The app's words are moving into messages, one surface at a time, so each can be translated. This is the Karaoke studio:
its songs, its groups and its playlists. A phone shows and says the same English as before.

## What moves

The English of 13 files is now 153 messages (171 strings) in five new modules, 87 of them with a budget.

| Module | What it holds | Messages | Strings |
| --- | --- | ---: | ---: |
| `src/components/karaoke-studio.messages.ts` | the bar, the options, the list of songs, the groups, the songs on other devices | 42 | 48 |
| `src/lib/karaoke-song-card.messages.ts` | a song's card in every state | 53 | 64 |
| `src/lib/karaoke-studio.cloud.messages.ts` | a card whose song can be sent again | 7 | 7 |
| `src/components/karaoke-playlists.messages.ts` | the playlists and their editor | 48 | 49 |
| `src/components/confirm-dialog.messages.ts` | the dialog's own three lines | 3 | 3 |

- What only the website draws stays in the code for the website's own phase, most of `UvrPanel.tsx` with it.
- The third module is Cloud's: it is filed under `KARAOKE_IMPORT`, and a build without Cloud carries none of it.
- "All songs deleted" reads its words where it is drawn, so it follows a change of language while it is up.

## How the English is held

- **Pins first.** Seven files, 73 tests, hold every line of these screens to the letter. They pass on the commit before
  the move and are the same to the byte after it.
- **Walks.** Four files, 50 tests, open each state, change to the pseudo-language with the screen open, and look for a
  plain letter. With any one of the 163 places that read a message put back into plain English, a walk fails.
- **`scripts/i18n-english-diff.mjs` ends 1**, for four strings only at the head and none only at the fork. The old code
  built them as it ran, so the script cannot find them there:

| String at the head | Built at the fork from | Held by |
| --- | --- | --- |
| "Vocal replaced", "Instrumental replaced", "Vocal added", "Instrumental added" | one template of two choices, `UvrSessionResult.tsx:124` | `song-card-english.test.tsx`, lines 271 to 274, which passes on both sides |

## Proof

| Gate | Result |
| --- | --- |
| Pins, before the move and after it; walks | 0, 0, 0 |
| `vitest related` over the 19 changed source files, 140 files, 1,691 tests | 0 |
| `src/lib/i18n`; the app's catalog test; the bundle script's tests; `test:scripts` | 0 |
| Typecheck of the root and of the app; ESLint and Prettier over the changed files | 0 |
| Store contents, all contents and without Cloud, each built and asserted | 0 |

These ran on the branch before its last rebase, over a one-commit change of copy that touches none of its files. After it, the
part's own tests, `src/lib/i18n`, the bundle script's tests and the English diff ran again, with the same results.

**Screenshots.** 43 states at 390 x 844 against main's build: 28 are identical. The other 15 differ by a letter or two in
lines with a count, whose noun is one run of text with it now. Cut into the runs main has, all 43 are identical.

**Sizes.** The native main chunk grows by 7,040 bytes with the store's contents, 7,034 with all, 6,764 without Cloud.

## Tests changed

- `KaraokeStudio.test.tsx` holds its one sentence itself. It read the constant, which is a message now.
- `bundle-languages.test.mjs` lists the eighth Cloud surface.

## Noticed, and left as it is

The same on main, for a small fix of their own:

- The notice "All songs deleted" and the guide's Next button stand behind the phone's tab bar.
- "Delete all" takes the example songs off the studio's list until the app starts again, though its question says they stay.
- A playlist goes on counting songs that were deleted.
- The button for a new group is drawn as a flat ellipse, and the heading over the other devices' songs stands at the wrong
  end of its row.
- "Delete group & sessions" calls songs sessions; "Cancelled" is the British spelling.

## Left for later

The room itself, finding a song by singing, and the guide are the next part. Sizes, percents and dates move with the
numbers.
