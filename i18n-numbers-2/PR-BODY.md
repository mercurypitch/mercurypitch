## Why

The first part set the rule for how a number is written in the app's language, added a guard that finds one written by hand, and moved the Ear Lab, the exercises, Progress, Leagues and Legend. This second part moves the rest of the app: the Piano, the Guitar with its 3D view and tools, Karaoke, Settings, the sync of two devices and the TV's score. Spanish now writes "11,8 MB", "88 %" and "1,25×" there as well. The English does not change by a character, but for the two cases named below.

## What changes

**The numbers.** Each goes through the helpers of `src/lib/i18n/format.ts` from the first part. The code rounds as before, and the helper changes the marks alone.

- The Piano: score, zoom, speeds, the notes of a track or an import, what its canvas paints, what a screen reader hears of a loop's marker.
- The Guitar: scores, combos, the transcription's seconds and speed, the tuner, the riff tracker, the 3D view and the bends it paints.
- Karaoke: the stage, the search by singing, the score card, a song's card in the studio, the room's options, the size of a download.
- Settings: Storage, the sound check, This phone. What is copied for support stays English.
- The sync: sizes, speed, the reasons a song was refused.

**What goes to another device.** The sentence one device sends another stays English, sizes included, for an older app that shows it as it comes. The sizes go beside it in bytes, and the reader writes them in its own language. A TV gets the phone's percent sign with the lines it already gets from it: an older TV page passes it over, and an older phone leaves the page its own.

**"12 cents"** in the Sing room is a message now, so Spanish can say "1 cent" and German can say its own word.

**Names the app saved in English** are drawn in the app's language where they still were not. A song nobody named ("Unknown") is "Sin título" over the Karaoke stage, in the room's list, on the lock screen, in the sync's dialog and in the lyrics to choose from. The scales a library starts with have their Spanish name in Progress. What is saved, searched and compared keeps the saved name: the Karaoke room holds both, and looks the lyrics up by the saved one.

**The guard** has one exception left, the store's own price. Every other walk in the repository now fails if a number on its screen was written by hand.

## English that changes

**On a phone set to a region that is not an English one**, and nowhere else. These lines followed the phone's region inside an English sentence. They are the app's English now:

| Where | Before, on a phone set to German | Now |
| --- | --- | --- |
| A song's card in the Karaoke studio | 18.12.2026 10:00 | 12/18/2026 10:00 AM |
| An import that is too big, too slow or has too many notes | at most 20.971.520 bytes | at most 20,971,520 bytes |

A phone that speaks English in any region keeps its own way to write the day.

**One defect fixed**, in a commit of its own: a difference between two scores with decimals was written as the computer holds it, "4.400000000000006 points over your previous best", in Progress and on its share card. It is rounded to a tenth, as the figure beside it. The rooms save whole numbers, so nobody has seen it.

## How the English is held

- **The same by construction.** In English the helpers return what `toFixed` and `String` wrote (the first part's grid compares them over 200,000 values).
- **The pins** of the English sentences are untouched. The tests that changed are walks in the pseudo-language and their fixtures.
- `i18n-english-diff` finds the same static English on both sides.
- **The pictures.** 534 pictures of this build beside main's, at 390 px: 522 are the same to the pixel. The other twelve show what was measured while the walk ran (how far the notes of a song had been read, what the walk's microphone scored, the sync's speed and the address in its QR code), the build's own commit, and 22 pixels of one edge that differ by one step of 255.
- **It can fail.** 56 of the changed places put back to the old way, one at a time, per kind and per area: each turns a test red.

## Proof

| Gate | Result |
| --- | --- |
| Typecheck, root and app | clean |
| All 178 test files that walk a screen in the pseudo-language or in Spanish, root and app | 2,438 tests pass |
| The Piano, the Guitar, the pickers and the import | 775 tests in 85 files pass |
| Karaoke, the mixer, the sync, the TV and the Cast page | 3,441 tests in 268 files pass |
| The Sing room, Progress, the Ear Lab's rooms | 1,815 tests in 130 files pass; one more fails on some days of the calendar, and main has mended it since |
| The same areas again on this branch as rebased onto #1672, with the walks and both typechecks | 14,753 tests in 1,059 files pass, and the one that ran out of time beside them passes alone; the walks and the typechecks pass |
| `pr:validate` on this head | passes |
| The app's Settings, Progress, TV and shell | 1,036 tests in 105 files pass |
| `src/lib/i18n`, the walks' helpers, the app's catalogs | pass |
| `i18n-english-diff` | the static English is the same on both sides |
| ESLint and prettier on the changed files | no error; ESLint's one warning is on main as well |
| Layering and import cycles | nothing new |
| The metrics gate, the part that runs without the whole lint | nothing over its limit; the other four numbers are left to CI |
| Builds and their asserts | the store's contents and all contents pass. The website's build stopped at Glassworks, whose Git LFS files were not on the machine, as main's does there; its seven asserts pass |

**Spanish.** Each area has a test that draws its real screens in Spanish and finds no English mark on them. The built app was walked in Spanish at 390 and at 320 px, 834 pictures. Of the 18,720 texts read on the way, 5,027 hold a digit: no number has an English mark, and none is cut, but where a row scrolls sideways, as it does in English.

**Sizes.** The store build grows by 707 bytes (183 gzipped), the TV's page by 31, the Cast page by 43 and Guitar Night's by 46. The last two are far under their ceilings. Drum Night, Piano Night, Karaoke Night, the mirror and the lessons load no line of this change.

## Tests changed

- Walks that named or expected plain digits and have the pseudo-language's now: the Piano's (`instrument-bar`, `piano-page`, `falling-notes-canvas`, `use-midi-song-picker`, `shared`), the Guitar's (`guitar-tab-3d`, `guitar-fretboard-canvas`, `guitar-tools`, `guitar-page`, `guitar-modes`), Karaoke's (`karaoke-stage`, `karaoke-score`, `song-card`, `karaoke-studio`, `control-names`), Settings' (`microphone`, `settings`, `storage`, `karaoke-songs-group-languages`, `ThisPhoneScreen`), and the Sing room's for its cents (`sing-room`, `sing-take`, `sing-take-english`)
- The sync's (`sync-words`, `sync-two-devices`): a size in the reader's marks beside the English that is sent
- The TV's (`stage-words`, `tv-stage-words`): seven texts instead of six
- Cases added for the names and the rounded difference: `KaraokeRoomStage`, `karaoke-room-library`, `lyrics-pick`, `seeded-names`, Progress's `model`
- New: a test in Spanish for each of the five areas, `nameless-song-pseudo`, `scale-names-pseudo`

## Noticed, and left as it is

- A song that came from another device says "Compact copy" in English on its card, the toast "Song deleted" is English too, and Progress draws an exercise's run by the English name it was saved under ("Exercise: Long Note"). The next small change gives all three their messages.
- A negative number keeps the hyphen the code writes ("-12 cents"). The Spanish glossary asks for a minus sign.

## Left for later

The website's own pages, with the website's phase: Guitar Night, Piano Night, Drum Night, the website's Settings, the studio's older views, the playlists' cards, Mercury Sing's wheel.
