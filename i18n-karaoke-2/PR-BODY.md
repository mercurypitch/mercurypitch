## Why

The app's words are moving into messages, one surface at a time, so each can be translated. This is the last part of the
Karaoke room: its options and song list, its pictures and notices, finding a song by singing, and the studio's guide. The
English stays as it is.

## What moves

151 messages (173 strings) in six new modules beside their code.

| Module | What it holds | Messages | Strings |
| --- | --- | ---: | ---: |
| `src/features/karaoke-room/karaoke-room.messages.ts` | The options behind the gear and the one pinned beside it, the songs with their menu, the room's pictures, a song that has gone, one that stopped by itself, a song over AirPlay | 46 | 63 |
| `src/features/karaoke-room/karaoke-find.messages.ts` | Finding a song by singing, in the room | 24 | 24 |
| `src/components/karaoke-sing.messages.ts` | The studio's Sing view, and the songs it found | 23 | 26 |
| `src/components/karaoke-guide.messages.ts` | The guide's four steps as a phone has them | 37 | 37 |
| `src/components/karaoke-room.cloud.messages.ts` | What these screens say of a song the singer brings | 20 | 20 |
| `src/features/stem-mixer/lyrics-size.messages.ts` | The three sizes of the lyrics, which Settings and the website's mixer read too | 1 | 3 |

- **Cloud's lines stand in a module of their own**, filed under Cloud's switch. A build without Cloud carries none of them.
- **A line that names the device is one message** with a case for a phone, an iPad and a tablet.
- **What the app keeps is the kind of thing that happened, never its sentence**: the Sing view keeps what stopped it, and the
  engine that listens reads a song's name when it is drawn. Both follow a change of language now.
- The steps of the guide that only the website draws, its speech switch and the matcher's debug tools stay as they are.

## How the English is held

- **Pins first.** Six new files with 49 tests, and three existing ones that took their expected sentence from the code they
  test and hold it themselves now. All 200 tests pass on the commit before the move and after it.
- **Walks.** Every state is opened in English and turned to the pseudo-language with the screen open: the options, the songs,
  the pictures, the notices, the finder in each status, the Sing view, the guide with Cloud and without, on a phone, an iPad
  and an Android tablet where a line names the device. Each of the 202 places that read a message was put back into plain
  English, one at a time, and a test failed for every one.
- **`scripts/i18n-english-diff.mjs` ends 0.**

## Proof

| Gate | Result |
| --- | --- |
| Typecheck, the root's and the app's | exit 0, exit 0 |
| ESLint over the changed files, prettier over every changed file but the generated index | exit 0, exit 0 |
| `vitest related` over every changed source, the root's and the app's | exit 0: 141 files, 1,704 tests; 39 files, 317 tests |
| The pins and the walks again, on a British machine's settings | exit 0: 12 files, 116 tests |
| The i18n layer, the app's catalogs, the bundle scripts' tests, `test:scripts` | exit 0: 151, 4, 57 and 410 tests |
| The module map, the layering count | up to date; no new import it forbids |
| Three native builds (store contents, all contents, without Cloud), each with its assert | exit 0, six times |
| `i18n-english-diff.mjs` | exit 0, "the static English held" |

A wider run of 98 files failed on one test, `useHashRouter.test.tsx`'s "recognises the return traversal by its stamp", which
waits 20 ms and lost that race on a busy machine; alone it passes.

The three builds, the pictures and the widest test runs are from before the last rebases, over which the change stayed the same
to the byte. #1604 has since given a found song's name a line of its own on a phone, so the limits of the two marks above it were
measured again there, and the store build, the typecheck, the pins and the walks ran once more on the result.

**Screenshots.** Main's store build against this one, 31 states at 390 by 844, with every word a state shows logged beside its
picture. 24 are identical. Four differ in one line whose letters stand a fraction of a pixel over ("Your choice stays on this
phone."), because the device's name was a text node of its own: with main's nodes put back they match. The last three show what
the finder heard of a tune, which no two runs of one build show alike; their words are the same but for the percentages and the
order of the app's own melodies at the end of the list. Ten states without Cloud: seven identical, three with that same kind of
line. In the pseudo-language's builds, 37 pictures show none of these strings in plain English.

**Sizes.** The native main chunk grows by 6,985 bytes with the store's contents and by 5,558 without Cloud. The Sing view and its
results share one new file of 1.2 kB. On the website only the app itself loads these screens; no other page's first paint
changes.

## Tests changed

- `KaraokeRoomStage.test.tsx`, `karaoke-room-find.test.ts` and `sound-stopped.test.ts` hold their English themselves, changed
  before the move.
- `mercury-sing-engine.quiet.test.ts` has two new cases: a song keeps the name its host gives it as the language turns, and one
  without a name has one in the app's language.
- `bundle-languages.test.mjs` counts thirteen Cloud surfaces, and the walk of Settings no longer lists the three sizes as left in
  English.

## Noticed, and left as it is

- The Sing view says "Please allow mic access in your browser settings" in the app too, and the finder "Too long for this phone to
  find" on an iPad. Both can be put right in the next small copy fix.
- With the threshold open, "Import a song instead" stands behind the tab bar until the view is scrolled.
- The closed list beside the gear cuts two of its own choices, "Notes over the lyrics" and "The next song by itself".
- A song without a name keeps, among the closest songs, the title it had in the language of the day the finder learned it.

## Left for later

"Import a song", the sheet that asks before a song is used, and the queue are Cloud's second part. The pictures' own names
and lines ("Broadway Theater", "Included") come with the shared names.
