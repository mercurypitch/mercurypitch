# Phase 4c, part 1: the Karaoke stage, the score, adding lyrics, the key: hand-back

Branch `feat/native-v1-i18n-karaoke-1`, worktree `/home/user/wt/i18n-karaoke-1`, eleven commits on
origin/main dfe33512e (#1577). Head **eead4fbbe**, tree clean. Not pushed. aetheris007 is author and committer
of all eleven; no trailers. Main has moved to 0ffdc6496 (#1579) since; I stayed on my base, as you wrote. A merge
with it, tried in memory (`git merge-tree`), is clean; `gen-agent-index --check` is still to run after your rebase.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-karaoke-1/`.

**Six things to know first**

1. **One commit is new since you read the branch: eead4fbbe**, three lines for five in one pin test. While I wrote
   this I took the metrics' cheap counts, and `tests.presenceOnlyBlocks` stood at 333 against its baseline of
   332: my pin of the ribbon's name only asked whether an image of that name was there. The pull request's
   "Code health ratchet" would have failed on it. The pin compares the name now, and the count is 332.
2. **The English diff exits 0.** Every string it lists is named below with its pin.
3. **One English letter changes, in the app and on the website.** Find my key's voice picker said
   "Mezzo-Soprano"; it reads the shared voice names now, as decision 11 and your message of the merge ask,
   and they write "Mezzo-soprano". It is a commit of its own (5048e86ab), so it can be taken out alone. The
   English diff does not list it, because the picker's old word stood in `settings-store.ts`, which this
   branch does not touch. The website's Settings and its range test keep "Mezzo-Soprano": they read
   `VOCAL_RANGES[...].label`, which stays.
4. **One budget changes in a module that was on main:** `VOICE_NAMES.name`, 20 to 17. Its Spanish is on main
   and fits (the longest is "Mezzosoprano", 12), so nothing is left to translate or change there.
5. **What the phone never draws stayed where it is.** The list is long, because three of these files are
   mostly the website's. See "Left in place".
6. **Not every gate ran here.** On your word I stopped my last jobs in the queue once the website's build was
   through. "Gates" says what ran, what was killed for memory, and what the pull request has to show. The one to
   look at first there is the **root's typecheck**: mine was killed on the final commit.

## Commits, oldest first

| Commit | What |
| --- | --- |
| 0f259f718 | test(i18n): Pin the Karaoke stage, its score card, adding lyrics and the key in English. Six pin files, 61 tests, with their fixtures; no product file |
| 735789b6f | feat(i18n): Move the Karaoke stage and its notices into messages |
| bdb29298a | feat(i18n): Move the Karaoke score card into messages |
| e01e278cc | feat(i18n): Move the lyrics search and uploader into messages |
| 5652e7b03 | feat(i18n): Move the key's stepper, voice picker and notices into messages |
| fd738845d | test(i18n): Walk the Karaoke stage, its score card and adding lyrics in the pseudo-language |
| 5048e86ab | feat(i18n): Read the voice picker's names from the shared voice names (the one English letter) |
| 6a3d7af96 | test(i18n): Walk the key's controls and notices in the pseudo-language |
| 82a7d459b | feat(i18n): Give the Karaoke messages their budgets |
| 591b73282 | docs(agent): Note a screen the website draws too, and a probe that widens the page |
| eead4fbbe | test(i18n): Pin the ribbon's name word for word (new since you read the branch) |

## Messages of other parts that I changed

| Key | Was | Is now |
| --- | --- | --- |
| `VOICE_NAMES.name`, in `src/lib/voice-names.messages.ts` (`i18n:voice-names`) | budget 20: the card over a famous singer's name | **budget 17**: the buttons of "Which is your voice?" are the narrower slot, 120.5 px of Inter 500 at 13.6 px |

No key was added, renamed or removed in a module that was on main, and no English changed in one. In
`voice-names.messages.ts` two comments also name the picker now. The Spanish of `name` is on main and fits.

## What moved, file by file

Four new modules, 123 messages and 141 English strings (a plural's forms and a select's cases counted one by
one, `tools/count-messages.mjs`):

| Module | Messages | Strings |
| --- | ---: | ---: |
| `src/components/karaoke-stage.messages.ts` (`KARAOKE_STAGE`, `i18n:karaoke-stage`) | 45 | 53 |
| `src/lib/karaoke-score.messages.ts` (`KARAOKE_SCORE`, `i18n:karaoke-score`) | 25 | 33 |
| `src/components/add-lyrics.messages.ts` (`ADD_LYRICS`, `i18n:add-lyrics`) | 22 | 23 |
| `src/components/key-shift/key-shift.messages.ts` (`KEY_SHIFT`, `i18n:key-shift`) | 31 | 32 |

- **`KaraokeMobileStage.tsx`** (1,571 lines, now 1,575): the loading card, the song's line, the finder's three
  lines, the sing pill, the microphone, the music level, the transport and the card's two buttons. The
  percent of "Reading the vocal to find the notes" is drawn with `withSlots`.
- **`StemMixer.tsx`** (7,635, now 7,631): the two notices the plan names and nothing else, "Your phone's noise
  cancelling ..." and "Voice take kept in Hear Yourself on this device."
- **`StemMixerScoreModal.tsx`**: whole. `GRADE_LABEL` was a table at module scope; it is a `select` by the
  grade, `KARAOKE_SCORE.verdict(grade)`.
- **`use-karaoke-voice-capture-controller.ts`**: the line about the replay was a string in a signal. The
  controller keeps which line it is (`ReplayNote`), and `replayLine` reads it where the card draws it, so an
  open card follows the language. The web's two sentences stand beside it as strings.
- **`LyricsUploader.tsx`**: the same for what went wrong (`UploadError`, `errorLine`), with the web's two.
  Everything the app draws of the box moved.
- **`LyricsSongPicker.tsx`**: the search box, its button and tip, "{n} matches" (a `plural`), the "LRC" mark.
- **`ZenPitchRibbon.tsx`**: its name to a screen reader.
- **`KeyShiftControl.tsx`**: whole. `KEY_SHIFT_STRETCH_NOTE` stays an export for the web's key chip and reads
  the English object (`KEY_SHIFT_ENGLISH.stretched`), so that file needed no edit and stays in English.
  "{n} semitones fits your voice" is a `plural`, in English one form for one and for more, as today.
- **`VoiceTypePicker.tsx`**: the question, the app's line under it, the two lines that say a key already fits
  (each a whole sentence now), the two buttons, and the six names from `VOICE_NAMES.name`.
- **`useStemMixerKeyController.ts`**: every notice of Find my key, and the key's name ("B♭ major").
- **`stem-memory.ts`**, **`streamed-vocal-samples.ts`**: too big and too long, a `select` by the device in
  hand. The head and the way out are two messages joined in code.
- **`useStemMixerAudioController.ts`** (2,655, now 2,654): the stems that did not come, the loader's own
  error, the music that stopped and the key that cannot be changed. `LOST_SOUND_NOTICE` is gone; its message
  is `KARAOKE_STAGE.musicStopped`. The error card's line can be the text of a thrown error, so no list of
  kinds covers it: the controller keeps a reader of the line, `{ read: () => string }`, and the card follows
  the language.
- **`useStemMixerMicController.ts`**, **`useStemMixerLyricsController.ts`**: two lines and one.

A notice is read once, when it is raised, as in every earlier part.

## The pin tests (commit 0f259f718)

61 tests in six files, all of them mounted as the phone mounts them (`IS_NATIVE_BUILD` on, the props the
native room gives):

| File | Tests | What it holds |
| --- | ---: | --- |
| `src/components/__tests__/karaoke-stage-english.test.tsx` | 16 | the stage as the room hosts it: the loading card in each phase, the card of a song that cannot play, the finder, every control's name and tip on a phone, an iPad and a tablet |
| `src/components/__tests__/karaoke-score-english.test.tsx` | 10 | the card in each grade and each state of the replay, and the controller's ten lines, on the three devices |
| `src/components/__tests__/add-lyrics-english.test.tsx` | 7 | the search, the box and what goes wrong in it |
| `src/components/key-shift/key-shift-english.test.tsx` | 12 | the stepper, the voice picker, every notice of Find my key, the key's name |
| `src/features/stem-mixer/song-notices-english.test.ts` | 12 | too big and too long on four devices, and the eight things its controllers say while a song loads and plays |
| `src/components/__tests__/hosted-mixer-english.test.tsx` | 4 | the two notices of `StemMixer.tsx`, from the whole mixer as the room hosts it |

`tools/pins-before-after.sh` ran them on 0f259f718, the commit before the move, and on the moved code: 6 files,
61 passed, both times (`logs/pins-before-after.log`). Two commits edited a pin since. 5048e86ab is the one letter:
'Mezzo-Soprano' becomes 'Mezzo-sopranoA3-A5' in one line of `key-shift-english.test.tsx`, and the file's head says
so. eead4fbbe is the ribbon's name in `karaoke-stage-english.test.tsx`, asked for by its name before and compared
with it now, the same words. The new pin also passes on 0f259f718 (`logs/pin-ribbon-before.log`).

**Existing tests I edited:**

- `src/tests/mixer-music-level.test.ts` read the source of `StemMixer.tsx` for the words of the noise
  cancelling notice. It checks that the effect reads `KARAOKE_STAGE.micQuietens(deviceNoun())`, and makes its
  four checks on the words in the message, on each of the three devices.
- `src/features/stem-mixer/useStemMixerAudioController.streaming.test.ts` imported `LOST_SOUND_NOTICE`. It
  holds the sentence itself now, so it also pins it.
- `src/components/key-shift/VoiceTypePicker.test.tsx`: 'Mezzo-sopranoA3-A5', the one letter.
- `src/tests/helpers/stem-mixer-audio-harness.ts` takes `deps`, a test's own stand-ins over the inert ones.
  Nothing else in it changed.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main`, **exit 0** (whole output: `logs/english-diff.log`):

```
i18n-english-diff: origin/main (forked at dfe33512e) to HEAD (eead4fbbe)
Read 16 changed files at the fork and 20 at the head, and the English of 124 messages modules besides at the head.

Static English: the same on both sides (185 strings), but for the strings one side builds with values, listed below.
[...]
i18n-english-diff: the static English held.
```

It names no phrase it passes by the one or two word rule. What it lists, each with its pin. Each pin passes on
the commit before the move and on the head.

| Listed | Pin |
| --- | --- |
| "Reading the vocal to find the notes:{}{}%" (fork), "... {}" (head) | `karaoke-stage-english`: "says how far the reading of the vocal has got" |
| "Music level: drag to turn the backing track back up if {} quietened it" and its three devices | `karaoke-stage-english`: "names a phone (an iPad, an Android tablet) as what quietened the music" |
| "{}Paste lyrics" (an icon, then the words) | `add-lyrics-english`: "asks for a file, and offers the clipboard and LRCLIB" |
| "{} noise cancelling turns the backing track down ..." and its three devices | `hosted-mixer-english`: "says why the music got quieter, the first time the mic goes on", on each device |
| "{}{}notes hit", "{}{}samples in tune", "{}{}avg deviation" (an icon, a number, then the words) | `karaoke-score-english`: "names itself, its cross and each number" |
| "{}, sung an octave lower than written", "... higher ..." (fork), "{} semitones fits your voice, sung an octave ..." (head) | `key-shift-english`: "offers the key that fits, and says how it is sung there", at one semitone and at more |
| "{} already fits your voice. Pick another voice to try a different key.", "The song's own key" (fork), the two whole sentences (head) | `key-shift-english`: "says when the song already fits, in its own key and in another" |
| "Key {} fits", "The song's own key fits", "{} your voice. You moved the key meanwhile, so it stays where you put it." (fork), the two whole sentences (head) | `key-shift-english`: "leaves a key the singer moved meanwhile, and says the one that fits" |
| "This song is too big for {} to play in one piece." and its three devices; "{} {} 26 or later streams it: ...", "{} An updated Android System WebView streams it: ...", "{} Choose another song." | `song-notices-english`: "says so on an iPhone (an iPad, an Android tablet, a system it does not know), and what would help" |
| "This song is too long for {} to find its notes. ..." and its three devices | the same four tests |
| "Pitch scoring worked, but {} cannot prepare an audio replay.", "Your score is safe, but the replay could not be prepared on {}." and their three devices each | `karaoke-score-english`: "names a phone (an iPad, an Android tablet) where it cannot make one" |
| "{} match", "{} matches" (head; the fork built "match" and "es") | `add-lyrics-english`: "counts one match, and more" |

Written a different number of times, one message now where the code had two: "Pause", "Play", "Next song",
"Open LRCLIB", "Find my key" and "The take could not be kept. Your temporary replay is still ready."

## The pseudo-language walks (commits fd738845d and 6a3d7af96)

77 tests in six files beside the pins: the stage in each state, the score card in each grade and each state of
its replay, the search and the box, the whole mixer as the room hosts it (the stage, the loading card, the
card of a song that cannot play, each on the phone's props), the notices, the key. Each file ends with a test
that every message of its module was asked for (`neverAsked`), so a new message that no walk draws fails.

- A state that stands while the language can change (the score card's line, the uploader's complaint, the
  stage's error card) is opened in English and turned while it stands, so a line read once at the mount fails.
- Allowed by name, one word: "Playback position" (`src/components/mobile/Scrubber.tsx:75`), which
  Instruments part 1 owns.
- **Proof that they can fail**, neither run touching the worktree: each of the 123 messages, left in English by
  itself, turns at least one walk red (`logs/walks-can-fail.log`; 73 of the 77 failed at least once, the other
  four are the `neverAsked` tests); and each of eight changed sources (a line frozen at its mount, the web's
  half drawn in the app, a value written outside its message) turns its walk red (`logs/walks-once.log`).

## Budgets, and how they were measured (commit 82a7d459b)

At 390 by 844 on main's store-contents build, each slot read in its own state on the phone's page
(`tools/measure-mine.mjs`, numbers in `logs/measure-*.json`): its width in its own font, over the wider of an
English and a Spanish sample's average character. Then **every budget was drawn at its full length in its own
slot**, two that share a row together, in English, in Spanish and with the likely Spanish word
(`tools/budgets-hold.mjs`): an average promised one character too many in four places (the verdict, the first
button's four, the deviation, "Paste lyrics" and "Open LRCLIB"), and those budgets came down by one. The
comment over each `BUDGETS` gives the font and the width.

| Messages | Budget | The room |
| --- | ---: | --- |
| `KARAOKE_STAGE.curtain`, `almostReady` | 39 | the loading card's headline: 320 px of Inter 600 16 px |
| `reaching`, `downloading`, `downloaded`, `decoding` | 49 | under its bar: 320 px of Inter 500 13.12 px |
| `tryAgain`, `chooseSong` | 13, 21 | the card's two buttons side by side, 237.6 px of Inter 600 13.76 px for the two |
| `untitled` | 40 | the song's line, 328.5 px of Inter 700 16 px |
| `noLyrics` | 37 | the finder's heading, 318 px of Inter 600 16.8 px |
| `orAdd` | 30 | between two rules in spaced capitals, 250.8 px |
| `findingNotes` | 54 | over the lyrics (342 px at 10.88 px) and under the notes' switch in the room's options (294 px at 12 px); the smaller, with 5 back for `{percent}` |
| `KARAOKE_SCORE.verdict` | 27 | under the letter, Inter 600 16.8 px in capitals, 300.6 px |
| `accuracy` | 42 | under the percentage, 300.6 px of Inter 400 14.4 px |
| `notesHit`, `inTune`, `deviation` | 24, 22, 24 | a pill's 238.2 px beside the number at its widest ("128/140", "1240/2600", "±1200¢") |
| `preparing`, `keep`, `keeping`, `kept`, `notNow`, `close` | 32 | the two buttons, 255.8 and 253.8 px of Inter 700 14.72 px. Within 22 the first keeps its width as its words change |
| `replayHeading` | 33 | 266.6 px of Inter 750 10.88 px in spaced capitals |
| `ADD_LYRICS.searchHint`, `search` | 19, 10 | the field and its button, 224 px for the two |
| `timed` | 6 | the mark on a match; every character is taken from the artist and the title |
| `chooseFile`, `chooseFileHint` | 39, 51 | the file field's two lines, 283 px. The hint's English is 51 characters and fits, where the average allows 49 |
| `paste`, `openLrclib` | 18 | two equal buttons, 130.6 px of Inter 500 13.6 px after the icon |
| `pasteTitle`, `readClipboard` | 23, 23 | the box's heading beside its button, 297.2 px for the two |
| `cancel`, `useLyrics` | 13, 22 | the box's two buttons, 242 px for the two |
| `KEY_SHIFT.findMyKey`, `tryKey` | 20, 23 | one button beside the stepper, 154.8 px of Inter 400 15.2 px; `tryKey` with 3 back for `{key}` |
| `keyName` | 50 | a line of its own, 350 px, with 4 back for `{note}` |
| `voiceTitle` | 37 | the question on one line, 301 px of Inter 700 16 px |
| `backToOriginal`, `cancel` | 23, 10 | the picker's two buttons side by side, 225 px for the two |
| `VOICE_NAMES.name` | 17 | the picker's buttons, two to a row, 120.5 px of Inter 500 13.6 px |

**Without a budget:** the sentences (they wrap), every name to a screen reader, and every tip (a phone shows
none).

## Gates

The final commit is **eead4fbbe**. It differs from **591b73282** in one test file only, so what ran on 591b73282 ran
on the same product code. Logs are in `logs/` and `logs/gates/`.

**Ran:**

| Gate | On | Result |
| --- | --- | --- |
| The six pin files | eead4fbbe | exit 0, 61 tests |
| The same pins before the move and after | 0f259f718, and the moved code on today's base | exit 0 both times, 61 tests |
| The English diff | eead4fbbe | exit 0 |
| The pins, the walks, the tests that mount these files or read them as text, and all of `src/lib/i18n` and `src/components/key-shift` (`tools/named-tests.sh`) | 591b73282 | exit 0, 83 files, 890 tests, the 77 walks among them |
| The app's `src/i18n-catalogs.test.ts` | 591b73282 | exit 0, 4 tests |
| Each walk can fail (123 messages, 8 changed sources) | the moved code, before the budgets | 123 of 123 and 8 of 8 turn a walk red |
| `test:scripts` | eead4fbbe | exit 0, 410 tests |
| `gen-agent-index --check`, `git diff --check`, prettier over the changed files (all but the generated INDEX.md, as `pr:validate` does) | eead4fbbe | exit 0 each |
| Store contents and all contents, each with `assert-bundle` | 591b73282 | exit 0, exit 0 |
| `build:e2e` | 591b73282 | **exit 1**, as on main: "Glassworks source asset is a Git LFS pointer". Its seven asserts, one by one on the bundle Vite wrote: exit 0 each |

**Ran in part:**

| Gate | What ran, and what did not |
| --- | --- |
| Typecheck | **Not whole on the final commit**: that run was killed for memory (137). The whole tree exits 0 at c2fee0a47, on the base of that hour (7f4171f59). Of my files, six code files differ since: the five messages modules, which exit 0 alone on 591b73282, and the pin of eead4fbbe, which no typecheck has read |
| ESLint | Three of the root's four parts on 591b73282, 0 errors; they hold 42 of my 45 code files. Part 4 filled its 5 GB heap (134), and I stopped its second run in the queue; it holds the other three, in `src/tests`, which exit 0 on their own and have not changed since. The pin of eead4fbbe is not linted since its change |
| `metrics:check` | Not whole. Its counts of size, escape hatches, layering and the tests' shape, taken alone on eead4fbbe (`tools/metrics-cheap.mjs`): **each is exactly its baseline**. Its complexity lint over the 41 changed files it would read: 10 functions over 15 at the fork and 10 here, none over 50. Import cycles: nothing my new imports reach leads back to a changed file, so they close none |

**Left to the pull request, not run here:** the root's whole typecheck, the last part of its ESLint, `fmt` over the
whole of `src`, `pr:validate` and `metrics:check` as they stand, the root's whole Vitest run, `vitest related`, all
of `src/features/stem-mixer`, `src/features/karaoke-room` and `src/components/__tests__`, the app's `pnpm check` and
its whole Vitest run, the builds without Cloud, for Android and for iOS, the production build with its sitemap
check, and every Playwright suite.

## Builds and sizes

I made three builds, once each: the **store contents**, **all contents** and the **web's `build:e2e`**. They are of
591b73282; the one commit after it changes a test file, which no build holds. The build without Cloud, the Android
one and the iOS one are the pull request's: no Cloud sentence moved, and `vite.config.ts`, `store-contents.mjs`,
`assert-bundle.mjs` and `cloud-words.mjs` are not touched. Main's side is the shared builds of dfe33512e.

| Build | Exit | `assert-bundle` |
| --- | --- | --- |
| store contents | 0 | 0, "every check passed" |
| all contents | 0 | 0, "every check passed" |

**The native main chunk**, store contents: 4,572,680 before, **4,579,731** after, +7,051 bytes. All contents:
4,579,660 before, 4,586,723 after, +7,063. That is the four modules: 123 keys, their small functions and their
budgets, beside words that were there already.

**Chunks** (`logs/compare-store-chunks.txt`, `logs/compare-all-chunks.txt`): 276 files before, 275 after in the
store build. No new one. `voice-names.messages.js` was a chunk of its own, read by the constellation screens; the
picker in the main chunk reads it now, so it is part of that, and the five small chunks that import it change by
5 to 47 bytes. The whole build grows by 6,317 bytes (store) and 6,078 (all).

**The website** (`logs/first-paint-bytes.txt`, `logs/compare-web-chunks.txt`):

- **Karaoke Night** and the three pages beside it (`karaoke`, `karaoke-app`, `vocal-remover`) do not change by a
  byte, 394,531 of 450,560, and have no language layer on their first paint, before or after.
- **Drum Night: 527,591 of its 528,000, not a byte more.** Piano Night, Guitar Night, the mirror's pages, Glass and
  every lesson are the same to the byte too.
- **Six pages grow by 7,334 bytes**, 4,627,357 to 4,634,691 of 5,529,600: `index`, `ear-lab`, `jam`, `jam-rooms`,
  `pitch-training`, `studio-night`, the pages of the whole app. It is one chunk, `StemMixer.js` (666,248 to
  673,581), which had these words already. The language layer was on those six before.
- 719 files before and after, no new chunk. `VoiceConstellationSurface.js` is 497 bytes smaller: the voice names
  are in the mixer's chunk now, which it imported already.

## Screenshots

At 390 by 844, two pixels to one, from the store builds of dfe33512e and of the head, with the same script
(`tools/shots-mine.mjs`), clock, random numbers, fake microphone and song, every request to another host refused:
29 states (`shots/base-store`, `shots/mine-store`; the words of each in its `log.txt`).

- **24 of the 29 are the same to the pixel** (`logs/compare-store-pixels.txt`).
- `picker`, `picker-moved` and `picker-own-key` differ in one box of 108 by 26 pixels, 1,419 of them: the name
  "Mezzo-soprano".
- `score-ready` and `score-kept-notice` differ over the whole picture, by a blur: Chromium paints the stage behind
  the card with its blur in some runs and without it in others. Main's own two runs differ from each other in the
  same way. Each of the two is the same to the pixel as main's in another run (`shots/base-store-again`,
  `shots/mine-store-again`).
- The words shown and said are the same in every state (`logs/compare-store-words.txt`), but for "Mezzo-soprano",
  "matches", which is one text node now where the code had "match" and "es", and the stage's clock ("0:01" and
  "0:02").

Some things are held still so that two runs compare: the score's numbers and the reading's percent are written over
with fixed ones before the picture.

**On the website**, from the two `build:e2e` bundles (`tools/web-shots.mjs`, a tone for a song, main's own two runs
the same to the pixel): the lyrics panel, its paste box, the search, the key's panel and the voice picker at 1280 by
800, and the phone's stage, its key sheet, the search and the score card at 390 by 844 (`shots/web-base`,
`shots/web-mine`). **9 of the 10 are the same to the pixel**; the picker differs in the word "Mezzo-soprano" alone.

**In the pseudo-language**, from the all-contents build, switched on the Developer screen: the same 29 states
(`shots/mine-pseudo`; sheets of them in `shots/pseudo-1.png` to `pseudo-6.png`). Nothing of mine stands in plain
English there (`logs/pseudo-mine.txt`). What does belongs to others: the room's options round the key's row
(part 2), "Playback position" (Instruments part 1), "Rest countdown" and "Seek to {n} seconds" (phase 6 part 3),
the notice that the servers cannot be reached (phase 6 part 1), and a test build's own "Karaoke audio settings".
No slot clips a word but the one built to, a song's title. The pseudo-language is about a third longer than
English, and at that length three slots give way as the design lets them: "Mezzo-soprano" takes two lines in its
button, "Back to original key" and "Cancel" go one under the other, and so do the two buttons on the card of a
song that did not load.

**What no picture of the phone shows**, and the pins and the walks do: 88 of the 123 messages are in the pictures.
The other 35 need a device that fails, an iPad or a tablet, or a song of another kind:

- stage: "Almost ready…", "Downloading", "Decoding audio", "Failed to load stems", "Stem loading failed: ...",
  "Your song", "Lines timed to the singing", the two lines about a newer system, too long, and the four notices
  "Microphone unavailable", "Microphone was disconnected.", "The music stopped playing. ..." and "Changing the key
  is not available right now, ...";
- score: "Preparing replay", "Keeping take", their two lines, and the six lines for a replay that failed. Of the
  verdicts the phone's pictures show "Keep practicing" and the website's "Superb";
- adding lyrics: "Reading file…" and "Couldn't read that file. Try another.";
- key: the two octave lines, a minor key, the key that cannot be changed, and what Find my key says without a
  melody in hand or after the singer moved the key.

## Decisions

- **The voice names** come from `VOICE_NAMES.name`, with one letter changed in English (above). `VOCAL_RANGES`
  keeps its label for the website's Settings and its range test.
- **Where a line is `IS_NATIVE_BUILD ? app : web`, only the app's side moved.** In the two files that keep a
  kind (`errorLine`, `replayLine`) the web's side is a string in the same function, so the website's phase has
  one place to change.
- **Where the app and the website draw the same line**, it is one message and the website reads it in English:
  the web's lyrics panel, its search, its key panel, its score card and its phone stage. The pictures of the
  website under "Screenshots" show the same English there.
- **`LyricsUploader`'s heading stayed.** The plan has "No lyrics found{ for "{suggestion}"}" as two messages to
  move. The code draws it only where the surface does not pass `compact`, and the only such surface is the
  website's lyrics panel (`StemMixerLyricsPanelBody.tsx:1283`); the phone's stage passes it. By decision 10 it
  waits, with "Add your own to sing in time." and "Skip for now".
- **"Key" is written once for the phone**, `KEY_SHIFT.key`: the stepper's name to a screen reader. The stage's
  round button and its sheet say "Key" too, and only the website draws them (`keyControl` is not passed when
  the room hosts the mixer), so they stay.
- **"+1 semitones fits your voice"** stays word for word, as a `plural` whose English has one form. The Spanish
  can have two.
- **The error card's line is kept as a reader**, because one of its reasons is the text of a thrown error. The
  note in CONVENTIONS says how and why an object holds it.
- **`KEY_SHIFT_ENGLISH`** is exported for the web's `KeyChip.tsx`, which reads the stretch note at module
  scope. Nothing in the app reads it.

## Left in place, and why

**No screen draws them** (decision 4):

- `KaraokeMobileStage.tsx:946` to `955`, "No synced lyrics for this song yet.", "The music still plays. Sing it
  your way." and its "Add lyrics" button, with the sheet of that name (1521): they need `props.songMatches` to
  be missing, and `StemMixer.tsx:2871`, the only caller, always passes it.
- `KaraokeMobileStage.tsx:768` and on, "Up next: {title}" inside the app: a playlist is started only in the
  studio, whose runner hands the song to the room and stops the playlist in the same run.

**Only the website draws them** (decision 10):

- `KaraokeMobileStage.tsx`: its own header, the playlist card, the round key button and its sheet (1282 to 1286,
  1416 to 1438), More, the song sheets, "Go back" (1337, 1401), the stage's name `Karaoke: {title}` (1569).
  "Karaoke audio settings" (1392) opens the Developer screen, which only a test build has.
- `StemMixer.tsx`: every other word, among them the desktop mixer's own loading line (271, 272, 301), which
  says "Downloading", "Decoding audio" and "Reaching the song library" as the stage does.
- `LyricsSongPicker.tsx`: everything the panel variant alone draws, "Paste lyrics from clipboard", "Open LRCLIB"
  and "Cancel" among them (125, 151, 188).
- `LyricsUploader.tsx`: "Drop a .lrc or .txt, or browse" (193), its two web errors (51, 53), the heading above.
- `VoiceTypePicker.tsx`: the hint with Voice Mirror (105) and "Measure my range".
- `use-karaoke-voice-capture-controller.ts:51` and `56`, the two lines about this browser.
- `useStemMixerAudioController.ts`: the extra stems' line and the MIDI line. `useStemMixerKeyController.ts:518`:
  "Pitch Studio plays the song in its own key".
- `stem-mixer-voice-commands.ts:258`, `JamRoomKey.tsx:25` and `JamSongStage.tsx:138` say one of my sentences
  or nearly. Voice control is off in the app and its shell has no door to Jam. So does
  `KaraokeNightApp.tsx:956`, "Raising the curtain…", on the website's Karaoke Night.

**Only a test build draws it:** `stem-memory.ts:197`, the sentence about the Developer screen's "Force the
no-streaming path".

**An error's own text:** `useStemMixerPitchAnalysisController.ts` was left, as the plan says, but one path of it
can reach a phone in English. See "Noticed and left alone".

**Other parts own them**, and the stage draws them: `src/lib/mic-errors.ts` (what a refused microphone says),
`src/lib/lrclib-record.ts`, `src/components/RestCountdownDots.tsx` ("Rest countdown", "Seek to {n} seconds")
and `PremiumBackgroundPicker.tsx` are phase 6 part 3's; `src/components/mobile/Scrubber.tsx:75` ("Playback
position") is Instruments part 1's.

`src/lib/device-noun.ts`: `yourDevicePossessive` has no caller left but its test (`thisDevicePossessive` had none
before either). `yourDevice` is still read by `CloudOffer.tsx` and `karaoke-import-queue.ts`. I left the file as
it is: the parts that empty it can take them out together.

## What is left for the next part

Nothing of this part's list. What part 2 (the room, finding a song, the guide) reads from here:

- `KARAOKE_STAGE.findingNotes({ percent: '43%' })` for the line under the notes' switch in the room's options
  (`notesRowSub`). Its budget already counts that slot, the narrower of the two.
- `KEY_SHIFT.key` for the row "Key" in `KaraokeRoomOptions.tsx`.
- `KARAOKE_STAGE.nextSong`, `play` and `pause` where the room says the same; "Add lyrics" in `UvrGuide.tsx:394`
  is the guide's own heading.
- The hosted mixer's fixture (`src/components/__tests__/hosted-mixer.fixture.tsx`) mounts the whole mixer as the
  room does, and `karaoke-stage.fixture.tsx` the stage alone.

## For phase 6: numbers and sizes these files format themselves

Kept as the code writes them, each handed to a message as a finished piece:

- a percentage: "43%" in `findingNotes`, "{n} percent" for a screen reader (`musicPercent`), and the score's big
  number, which is a number and a smaller "%" beside it in the markup of `StemMixerScoreModal.tsx`;
- a file's size, `formatBytes` ("3.2 MB of 6.1 MB", with a decimal point);
- "128/140" and "±23¢" on the score's pills;
- a signed number of semitones, `formatKeyShift` ("+2", "−3").

## Notes for the next move

The two that are rules went into the documents: CONVENTIONS section 9, "A screen the website draws too", and a
line more under "Words a component shows later"; MISTAKES, "Keep a measuring probe from widening a phone's page"
and one more sentence on `.fixture.ts` names (the layering check counts a fixture's imports, so keep it in the
feature it mounts). Beside those:

- **Read the caller before calling a word drawn.** The plan's list for this part names a few words that no phone
  can draw (the uploader's heading, the stage's "Add lyrics" sheet), and only the props the callers pass show it.
- **Draw each budget at its full length, in its slot.** The average was one too generous in four places.
- **A blur behind a card is not the same in every run.** Chromium painted the stage behind the score card with
  and without its blur, from run to run, on main as here. Compare a picture that differs everywhere at once with
  a second run before looking for a cause.
- **A pin that only finds its words counts as a test of presence.** `expect(getByRole(..., { name })).toBeTruthy()`
  does pin the name, but the metrics count it, and their baseline has no room. Compare the text instead.
  `tools/metrics-cheap.mjs` takes the counts that need no lint, in seconds, on any tree (`METRICS_ROOT`).
- **Tools to copy** from `tools/`: `budgets-hold.mjs` (every budget at its full length in its slot), `web-shots.mjs`
  (the website's mixer on a seeded song), `compare-words.py` (what two runs showed and said), `shot-coverage.mjs`
  (the messages no picture reaches) and `walks/` (leaves one message at a time in English and counts red walks).

## Noticed and left alone

**For the owner, from you:** the score card's "Keep in Hear Yourself" keeps a take that the phone app has no
screen to open (the shell never names the Hear Yourself page). The words stay as they are. Five messages name it:
`KARAOKE_SCORE.keep` and `kept` (the button, before and after), `replayKeeping` and `replayKept` (the card's
lines) and `takeKept` (the notice).

**Copy, unchanged by the move:**

- "+1 semitones fits your voice": the English says "semitones" for one as well.
- "Stem loading failed: Failed to load stems" says it twice, when the loader gives no reason. With a reason, the
  reason is a thrown error's own English.
- "Back to original key" (the picker) beside "Back to the original key" (the stepper's tip).
- The card of a song that is too big ends its sentence with "Choose another song." over a button "Choose another
  song".
- The key's name is written "F# major" with a hash beside "B♭ major" and "E♭ major" with a real flat.

**Behavior:**

- With "Play the next song automatically" on, which is the default, the next song's mixer takes the place of the
  score card. In the app the card shows only with that switch off, or after the library's last song
  (`songEnded`, `src/features/karaoke-room/KaraokeRoomStage.tsx:309`).
- The round vocals pill lies partly over "Open LRCLIB" with matches listed, over "Use these lyrics" with the box
  open, and over the end of the red line, until the finder is scrolled.
- After "Back to original key", and after stepping to +5, the line under the key still says "Key −4 already fits
  your voice."
- Where the vocal is analyzed on the device, a failure can say "Analysis failed", "No vocal stem loaded" or a
  thrown error's own text in English on a phone: Find my key raises `outcome.message` as a notice
  (`useStemMixerKeyController.ts:289`, from `useStemMixerPitchAnalysisController.ts:543` and `631`). The plan
  leaves that file, since the room runs it quietly; this one path is not quiet.

## Findings for the Spanish glossary

I wrote no Spanish into the repository. I measured the likely words in the slots.

- **Two that do not fit.** "Encontrar mi tonalidad" (22 characters, 161.2 px) is over Find my key's 154.8 px and
  drops the button under the stepper; "Buscar mi tonalidad" (19) fits. "Volver a la tonalidad original" (30) is
  over `backToOriginal`'s 23; "Tonalidad original" (18) or "Volver a la original" (20) fits.
- Every other likely Spanish I tried fits its budget, "Mezzosoprano" in the picker among them.
- **"Hear Yourself" has no row**, though it stands in a button, two of the card's lines and a notice. It is not
  among the names kept in English either.
- **Terms of these files with no row:** "Find my key"; "fits your voice" (of a key); the five verdicts ("Superb",
  "Great take", "Good take", "Getting there", "Keep practicing"); "notes hit", "samples in tune" and "avg
  deviation"; "pitch accuracy" (`afinación` is banned, so it needs a word); "replay" and "dry" (the voice alone);
  "guide vocals" ("vocals" has `la voz`); "synced lyrics"; "the ribbon"; "match" for a search result (the row is
  Echo's); "clipboard"; "the backing track" has `acompañamiento`, but "the music" and "the music button" beside it
  do not.
- "Settings, General, Software Update" must be Apple's own words in each language: the note in the module says so.
