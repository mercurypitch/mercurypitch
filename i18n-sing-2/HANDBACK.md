# Hand-back: Part 2, the Sing room, its take card, the microphone and the practice session (the English move, phase 4a)

Branch `feat/native-v1-i18n-sing-2` in `/home/user/wt/i18n-sing-2`, rebased
onto origin/main f7a61481e (#1549, Part C) with `--force-rebase` under the
repository identity. Not pushed. Everything named below as `logs/`,
`tools/`, `bundles/` or `shots/` is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-2/`.

## Commits, oldest first

Author and committer aetheris007 on every one, no trailer, nothing that
names a tool or a model (`git log --format=%B origin/main..HEAD` checked).

| # | Commit | Subject |
| --- | --- | --- |
| 1 | a2951b88a | test(i18n): Pin the Sing room's and the microphone's English built with values |
| 2 | 7767f927e | feat(i18n): Move the Sing room's English into messages |
| 3 | 2dcc1b3c7 | feat(i18n): Move the Sing room's options sheet's English into messages |
| 4 | 1989a6416 | feat(i18n): Move the Sing room's take card's and takes list's English into messages |
| 5 | 7142a7bc7 | feat(i18n): Move the microphone latency wizard's English into messages |
| 6 | f9ebb6c62 | feat(i18n): Move the microphone's notices' English into messages |
| 7 | 84789f0b5 | test(i18n): Walk the Sing room, its takes and the microphone in the pseudo-language |
| 8 | 6ac67fdf2 | feat(i18n): Give the Sing room's, its takes' and the microphone's tight slots character budgets |
| 9 | 554b86190 | docs(i18n): Note what the Sing room's move taught about budgets, kept words and source-reading tests |
| 10 | 51cf7ad36 | test(i18n): Walk the microphone chip's four states in the pseudo-language |

### The rebase onto Part C

Commits 1 to 8 were made on 4ce0edd6d. Part C merged as f7a61481e while
they were in their proof; the branch was rebased with
`git -c user.name=aetheris007 -c user.email=... rebase --force-rebase origin/main`,
every commit replayed under the repository identity. No conflict: Part C
touched none of this part's files. Commit 9 was written after the rebase,
so its notes sit after Part C's at the end of CONVENTIONS section 9, as
the coordinator asked. Commit 10 came out of the final proof: it walks the
microphone chip's four states, which the first walk reached two of.

The first gates run found a type error in commit 7's walk (Gates). Its fix
was made as a commit of its own, 69f2d402a, and every gate ran on it; then
it was folded into commit 7 as a fixup (`git rebase -i origin/main` under
the identity, its sequence written by `tools/fold-seq.sh`, nothing asked),
so no commit carries the error. The fold changed no file of the final
tree: 69f2d402a and the head 51cf7ad36 have the same tree hash,
bf132651c. Commit 7 typechecks on its own after the fold (Gates).

Hashes from before the fold, in logs and below where a run is named by its
commit: a1b334550 is now 84789f0b5 (commit 7), c02eab946 is 6ac67fdf2 (8),
cee743f8b is 554b86190 (9), f836ca445 is 51cf7ad36 (10), and 69f2d402a,
gated, has the head's tree.

Everything below (diff, builds, chunk lists, screenshots) was run against
f7a61481e. The builds and screenshots are of cee743f8b, commit 9 before
the fold: its tree differs from the head's only in
`sing-room-pseudo.test.tsx`, which no build reads, and the gates' builds
of the final tree match its chunk lists byte for byte. The
first round, on 4ce0edd6d, is kept in `logs/base`, `shots/base` and
`shots/base2`, and says the same.

## What moved, file by file

Five messages modules, 152 keys and 181 English strings (a plural's forms
and a select's cases counted one by one; `tools/count-keys.mjs`), 72 keys
with budgets. None has a catalog yet, so no build carries a language more
than before: the store build still offers `en, en-XA` ("the store build
carries no catalog in a language it does not offer", `assert-bundle`).

### The Sing room (`src/features/sing-room/`)

- **`sing-room.messages.ts`** (`SING_ROOM`, `i18n:sing-room`, 46 keys, 68
  strings): the room at rest, the screen before the microphone is asked
  for (with its illustration's name), the refused microphone and its demo
  line, the trace's two names, the coach mark, the pitch pill and its
  spoken line, the key chip, the microphone's chip in its three words and
  its three names, the melody's chip, the melody's sheet, the room's sheet,
  and the room visibility slider with its four stops.
- **`SingRoomStage.tsx`**: the rest, priming and refused screens, the demo
  chip, Explore the rooms, and the song chip's two fallbacks ("The
  melody", "Pick a song"). The song picker's hint "the track you sing
  against" was already a message (`MIDI_PICKER.scoreSing`,
  `src/components/shared/midi-picker.messages.ts`) and is read from there,
  not moved twice.
- **`SingRoomHud.tsx`**: the names of the pitch pill, the key chip and the
  melody's chip, each one whole message.
- **`hud-signals.ts`**: the pill with nothing heard ("No voice", two
  getters over one message), how far off a note is (`pitchWords`, a select
  on in tune, flat and sharp, the cents written in code), the spoken line
  (`heard`), the key chip's words (`keyName`, a select with a case for each
  of the 13 scales in `SCALE_DEFINITIONS`; a scale the singer built keeps
  its own name through `ownScale`), and the microphone chip's words and
  names.
- **`SingTrace.tsx`**: the silent and demo traces' names, and the priming
  illustration's.
- **`sing-room-settings.ts`**: `SING_COACH_MARK` keeps its shape, its title
  and body now getters over two messages.
- **`SingSongSheet.tsx`**: the sheet's name and its three buttons.
- **`SingRoomPicker.tsx`**: the sheet's name, its heading and caption, the
  announcement of the room picked, and the slider's label, tip and note.
- **`sing-glass.ts`**: the four stops' words, a select over the stop's kind
  (`focused`, `soft`, `clear`, `open`, kept inside the file), and the
  slider's value line with its percent.

### The options sheet

- **`sing-options.messages.ts`** (`SING_OPTIONS`, `i18n:sing-options`, 36
  keys, 36 strings): the sheet's name, eight section headings, every row's
  label, the four scale names the select offers, the octave stepper's two
  names, the switches' names, and the buttons (Run, Skip, End, Open). The
  tempo, the melody volume and the metronome's row keep their numbers in
  placeholders (`{bpm}`, `{volume}`).
- **`SingRoomOptions.tsx`**: every word above. The Exercises section is
  still folded out by its `PREMIUM_EXERCISES` ternary, and its words stay
  in this module, which every build carries (CONVENTIONS 9: a shared
  surface's messages stay in every build; no Cloud module needed).

### The take card and the takes list

- **`sing-take.messages.ts`** (`SING_TAKE`, `i18n:sing-take`, 23 keys, 26
  strings): the card's heading and caption, the four stats' labels, the
  count of takes (a plural), the range, the line that sums a take up (with
  and without a range), the line against the last kept take (with and
  without a range), Discard and Keep, where Keep stores a take (a select by
  device: phone, iPad, tablet), the list's heading, its empty line,
  a row's date and time, its stats, its spoken line (with and without a
  range), and Remove with its name.
- **`take-summary.ts`**: the count, the range and the sentence. Durations,
  cents, dates and clock times stay formatted in code, each in a
  placeholder (brief point 6).
- **`SingTakeSheet.tsx`**: the heading, caption, labels, history line,
  buttons and Keep's line. Keep's line reads `deviceNoun()` and picks its
  whole sentence, where it used to build "on {thisDeviceLower()}".
- **`SingTakesSheet.tsx`**: the heading, the empty line, Remove and its
  name.
- **`take-list.ts`**: a row's date and time, and its spoken line.

### The microphone (`src/features/mic-feedback/`)

- **`mic-latency.messages.ts`** (`MIC_LATENCY`, `i18n:mic-latency`, 36 keys,
  38 strings): the wizard's name, title and close button, its introduction
  (a plural on the number of clicks), the speakers line and the TV's note,
  the number in use (three sentences: for this input, on a route, not yet
  measured on a route), Start, Clear offset, Listening, the round trip, the
  clicks matched (a plural, with and without a spread), Use this, Measure
  again, Try again, eleven lines for a run that went wrong (three errors
  and eight failures, four of them a TV's or a speaker's), the too-late
  line (a select by route), and the four notices.
- **`MicLatencyWizard.tsx`**: every word above. The delay in bold inside a
  sentence is drawn in its slot (`slots` and `withSlots`). A failed run now
  keeps its error as a kind (`RunError`) and `errorCopy()` and
  `phoneFailureCopy()` put it in words where it is drawn, so a language
  change under a shown error redraws it.
- **`latency-route-copy.ts`**: the route words for a failed run, and the
  too-late line. `TV_RUN_NOTE` stays exported (below, Decisions).
- **`mic-feedback.messages.ts`** (`MIC_FEEDBACK`, `i18n:mic-feedback`, 11
  keys, 13 strings): the three notices while a melody plays, the nudge and
  its Enable mic, the noise warning (two forms), its title and its button,
  and the room-noise check's two notices (the second a select on the
  setting it picked).
- **`useMicInsights.ts`**: `MIC_INSIGHT_MESSAGE` keeps its shape, each line a
  getter.
- **`usePlaybackMicNudge.ts`**, **`signal-quality-advisor.ts`**,
  **`auto-calibrate.ts`**: their notices, titles and buttons.

### Left in English, on purpose

- Note names (C to B with octave numbers, "C♯3"), never translated.
- Numbers with their units written in code: "+8 cents", "12 sec", "3 min",
  a take's date and clock time, "25 ms" inside the wizard's bold. Their
  formatting is phase 6's.
- "Mercury Pitch" inside the noise notice, the app's name.
- Words the room draws but does not own (see Screenshots, the
  pseudo-language).

### Shared files

`docs/agent/CONVENTIONS.md` (section 9, after Part C's notes),
`docs/agent/MISTAKES.md` (one entry), `docs/agent/INDEX.md` (regenerated).
No other shared file changed. The four app-level files of this part are
not moved (What is left for the next part).

## Pin tests (commit a2951b88a)

Three files, 29 tests, committed before any move, each rendering or calling
with sample values and holding the whole English:

- `src/features/sing-room/sing-room-english.test.tsx` (10): the pitch pill
  sharp, flat, with no voice and with no octave, shown and spoken; the key
  chip in each of the app's scales, in a scale the singer built, and its
  name; the song chip's name; the visibility slider's four stops and its
  value line; the options sheet's tempo and melody volume rows.
- `src/features/sing-room/sing-take-english.test.tsx` (10): the end card's
  caption, the count of one take and of more, the range and the hyphens,
  the sentence for a first take in seconds, Keep's line on a tablet and on
  a phone; the takes list's row with and without a range, seen and heard, a
  broken timestamp, a row of seconds.
- `src/features/mic-feedback/mic-feedback-english.test.tsx` (9): a run
  answered (round trip with its spread, without, on a TV, a run on the
  phone that kept nothing), the set and cleared notices on the phone and on
  a TV over AirPlay, and the room-noise check's notice for each of its
  three settings.

They pass at commit 1, on the code before any move: 3 files, 29 tests
(`logs/pins-at-a2951b88a.log`), and no later commit changes them. The
existing tests the diff's strings also answer to are named with each
string below.

## Existing tests edited

One: `src/features/sing-room/sing-room-copy.test.ts`, 13 lines, in commits
2 and 4. It reads source files as text for three sentences ("The microphone
stays off until you tap.", "Only you can hear you.", Keep's line). The
first two moved into `sing-room.messages.ts`, so it reads that file now,
with the words unchanged. The third was a template in `SingTakeSheet.tsx`
(`Keep stores it on {thisDeviceLower()}.`) that the messages write out once
per device, so it now looks for the phone's case whole in
`sing-take.messages.ts`: `phone: 'Keep stores it on this phone.'`. The
rendered sentence on a phone and on an iPad stays held by
`SingTakeSheet.test.tsx:143` and `:163`, unchanged. Every other change
under `*.test.*` is an added file (`git diff origin/main --stat -- '*.test.*'`).

## English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD`, exit 0, at the head
(`logs/english-diff-head.txt`; the gates' run on 69f2d402a,
`logs/gates/english-diff.log`, and the run on cee743f8b,
`logs/english-diff-final.txt`, say the same but for their head line):

```text
i18n-english-diff: origin/main (forked at f7a61481e) to HEAD (51cf7ad36)
Read 19 changed files at the fork and 24 at the head, and the English of 49 messages modules besides at the head.

Static English: the same on both sides (127 strings), but for the strings one side builds with values, listed below.

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: "for this input on {}."  src/features/mic-feedback/MicLatencyWizard.tsx:204
  only at the fork: "for this input, not yet measured on {}. A run now keeps one for {} alone."  src/features/mic-feedback/MicLatencyWizard.tsx:205
  only at the fork: "Your device takes a moment to play a sound and another to capture one. Over that gap a note you sing lands late against the reference, and scoring blames you for it. This plays{}{} clicks through your speakers, listens for them coming back, and measures the gap."  src/features/mic-feedback/MicLatencyWizard.tsx:411
  only at the fork: "Currently set to {}{}"  src/features/mic-feedback/MicLatencyWizard.tsx:431
  only at the fork: "Matched {} of {} clicks{}. A wide spread means the room was noisy and the run is worth repeating."  src/features/mic-feedback/MicLatencyWizard.tsx:487
  only at the fork: ", spread {} ms"  src/features/mic-feedback/MicLatencyWizard.tsx:489
  only at the fork: "Mic sensitivity set to \"{}\" (room noise)."  src/features/mic-feedback/auto-calibrate.ts:36
  only at the fork: "{} plays the sound about {} s after the phone sends it, too late to sing along with, so no number was kept. {}"  src/features/mic-feedback/latency-route-copy.ts:39
  only at the fork: "{}{}, {}. {}. Tap for your takes"  src/features/sing-room/SingRoomHud.tsx:88
  only at the fork: "Against your own history: on {} you touched {} and held within {}."  src/features/sing-room/SingTakeSheet.tsx:38
  only at the fork: "Keep stores it on {}."  src/features/sing-room/SingTakeSheet.tsx:136
  only at the fork: "{}, {}{}, held within {}"  src/features/sing-room/take-list.ts:58
  only at the fork: "held within {}"  src/features/sing-room/take-summary.ts:412
  only at the head: "Your device takes a moment to play a sound and another to capture one. Over that gap a note you sing lands late against the reference, and scoring blames you for it. This plays {} clicks through your speakers, listens for them coming back, and measures the gap."  src/features/mic-feedback/mic-latency.messages.ts:40
  only at the head: "Currently set to {} for this input."  src/features/mic-feedback/mic-latency.messages.ts:50
  only at the head: "Currently set to {} for this input on {}."  src/features/mic-feedback/mic-latency.messages.ts:51
  only at the head: "Currently set to {} for this input, not yet measured on {}. A run now keeps one for {} alone."  src/features/mic-feedback/mic-latency.messages.ts:53
  only at the head: "Matched {} of {} clicks, spread {} ms. A wide spread means the room was noisy and the run is worth repeating."  src/features/mic-feedback/mic-latency.messages.ts:67
  only at the head: "Matched {} of {} clicks. A wide spread means the room was noisy and the run is worth repeating."  src/features/mic-feedback/mic-latency.messages.ts:71
  only at the head: "{} plays the sound about {} s after the phone sends it, too late to sing along with, so no number was kept. If only the sound goes to the TV, use Screen Mirroring instead: it sends the picture with the sound, and much sooner."  src/features/mic-feedback/mic-latency.messages.ts:108
  only at the head: "{} plays the sound about {} s after the phone sends it, too late to sing along with, so no number was kept. Turn on the TV's game mode, if it has one, and try again."  src/features/mic-feedback/mic-latency.messages.ts:109
  only at the head: "{} plays the sound about {} s after the phone sends it, too late to sing along with, so no number was kept. Use the phone's own speaker, or a wired one, instead."  src/features/mic-feedback/mic-latency.messages.ts:111
  only at the head: "{} flat"  src/features/sing-room/sing-room.messages.ts:79
  only at the head: "{} sharp"  src/features/sing-room/sing-room.messages.ts:80
  only at the head: "{}, {}. {}. Tap for your takes"  src/features/sing-room/sing-room.messages.ts:87
  only at the head: "{} major"  src/features/sing-room/sing-room.messages.ts:91
  only at the head: "{} natural minor"  src/features/sing-room/sing-room.messages.ts:92
  only at the head: "{} harmonic minor"  src/features/sing-room/sing-room.messages.ts:93
  only at the head: "{} melodic minor"  src/features/sing-room/sing-room.messages.ts:94
  only at the head: "{} dorian"  src/features/sing-room/sing-room.messages.ts:95
  only at the head: "{} phrygian"  src/features/sing-room/sing-room.messages.ts:96
  only at the head: "{} lydian"  src/features/sing-room/sing-room.messages.ts:97
  only at the head: "{} mixolydian"  src/features/sing-room/sing-room.messages.ts:98
  only at the head: "{} locrian"  src/features/sing-room/sing-room.messages.ts:99
  only at the head: "{} pentatonic major"  src/features/sing-room/sing-room.messages.ts:100
  only at the head: "{} pentatonic minor"  src/features/sing-room/sing-room.messages.ts:101
  only at the head: "{} blues"  src/features/sing-room/sing-room.messages.ts:102
  only at the head: "{} chromatic"  src/features/sing-room/sing-room.messages.ts:103
  only at the head: "{} take"  src/features/sing-room/sing-take.messages.ts:43
  only at the head: "{} takes"  src/features/sing-room/sing-take.messages.ts:43
  only at the head: "{} · {} · {} to {} touched · held within {}"  src/features/sing-room/sing-take.messages.ts:49
  only at the head: "Against your own history: on {} you touched {} to {} and held within {}."  src/features/sing-room/sing-take.messages.ts:53
  only at the head: "{}, {}, {} to {} touched, held within {}"  src/features/sing-room/sing-take.messages.ts:75
  only at the head: "{}, {}, held within {}"  src/features/sing-room/sing-take.messages.ts:76

Static strings the other side builds with values. Name the pin test that covers each one in the pull request:
  only at the fork: "for this input."  src/features/mic-feedback/MicLatencyWizard.tsx:202  (the head builds it: "Currently set to {} for this input.")
  only at the fork: "If only the sound goes to the TV, use Screen Mirroring instead: it sends the picture with the sound, and much sooner."  src/features/mic-feedback/latency-route-copy.ts:29  (the head builds it: "{} plays the sound about {} s after the phone sends it, too late to sing along with, so no number was kept. If only the sound goes to the TV, use Screen Mirroring instead: it sends the picture with the sound, and much sooner.")
  only at the fork: "Turn on the TV's game mode, if it has one, and try again."  src/features/mic-feedback/latency-route-copy.ts:30  (the head builds it: "{} plays the sound about {} s after the phone sends it, too late to sing along with, so no number was kept. Turn on the TV's game mode, if it has one, and try again.")
  only at the fork: "Use the phone's own speaker, or a wired one, instead."  src/features/mic-feedback/latency-route-copy.ts:31  (the head builds it: "{} plays the sound about {} s after the phone sends it, too late to sing along with, so no number was kept. Use the phone's own speaker, or a wired one, instead.")
  only at the head: "Mic sensitivity set to \"quiet\" (room noise)."  src/features/mic-feedback/mic-feedback.messages.ts:53  (the fork built it: "Mic sensitivity set to \"{}\" (room noise).")
  only at the head: "Mic sensitivity set to \"home\" (room noise)."  src/features/mic-feedback/mic-feedback.messages.ts:54  (the fork built it: "Mic sensitivity set to \"{}\" (room noise).")
  only at the head: "Mic sensitivity set to \"noisy\" (room noise)."  src/features/mic-feedback/mic-feedback.messages.ts:55  (the fork built it: "Mic sensitivity set to \"{}\" (room noise).")

Strings written a different number of times (one message read in several places is one string):
  "Show accuracy on the target line": 2 at the fork, 1 at the head
  "Open": 3 at the fork, 2 at the head
  "Room visibility": 2 at the fork, 1 at the head
  "Remove": 1 at the fork, 2 at the head
  "Your take": 2 at the fork, 1 at the head
  "Your takes": 2 at the fork, 1 at the head
  "{} · {} · held within {}": 1 at the fork, 2 at the head
  "No voice": 2 at the fork, 1 at the head

i18n-english-diff: the static English held.
```

Each listed string and its pin:

| String | Pinned by |
| --- | --- |
| "Currently set to {}{}", "for this input." (fork) and "Currently set to {} for this input." (head) | `src/tests/mic-latency-wizard.test.tsx:295`, `:308` (existing) |
| "for this input on {}." (fork) and "Currently set to {} for this input on {}." (head) | `src/tests/mic-latency-wizard.test.tsx:341` (existing) |
| "for this input, not yet measured on {}. A run now keeps one for {} alone." (fork) and "Currently set to {} for this input, not yet measured on {}. ..." (head) | `src/tests/mic-latency-wizard.test.tsx:318` (existing) |
| The introduction, "This plays{}{} clicks" (fork) and "This plays {} clicks" (head) | `src/tests/mic-latency-wizard.test.tsx:196` (existing) |
| "Matched {} of {} clicks{}. ..." and ", spread {} ms" (fork), the two "Matched" sentences (head) | `mic-feedback-english.test.tsx`, "a run, answered": with the spread (`:158`), without (`:167`), on a TV (`:178`) |
| "Mic sensitivity set to \"{}\" (room noise)." (fork), its three cases (head) | `mic-feedback-english.test.tsx:260`, "names the room noise it picked, in quotes, for each of the three" |
| The too-late line, "{} plays the sound about {} s ... {}" and its three endings (fork), its three cases (head) | `src/features/mic-feedback/latency-route-copy.test.ts:32`, `:38`, `:41` and `src/tests/mic-latency-wizard.test.tsx:402` (existing) |
| The pill's name, "{}{}, {}. {}. Tap for your takes" (fork) and "{}, {}. {}. Tap for your takes" (head); "{} flat", "{} sharp" (head) | `sing-room-english.test.tsx`, "the pitch pill": sharp (`:57`), flat (`:67`), No voice (`:77`), no octave (`:89`) |
| The 13 scales, "{} major" to "{} chromatic" (head) | `sing-room-english.test.tsx:96`, "names the key in each of the app's scales", and `:114` for a scale the singer built; `sing-room-pseudo.test.tsx:247` holds a case for every scale |
| "Against your own history: on {} you touched {} and held within {}." (fork) and "... you touched {} to {} and held within {}." (head) | `src/features/sing-room/SingTakeSheet.test.tsx:98`, `:104` (existing) |
| "Keep stores it on {}." (fork), now a case per device | `sing-take-english.test.tsx:105` (a tablet, an Android tablet) and `:118` (a phone, as the footer whole); `SingTakeSheet.test.tsx:143` (phone) and `:163` (iPad) (existing) |
| A row's spoken line, "{}, {}{}, held within {}" (fork), and "{}, {}, {} to {} touched, held within {}", "{}, {}, held within {}" (head) | `sing-take-english.test.tsx`, "the takes list": with a range (`:143`), without (`:156`), a broken timestamp (`:165`), seconds (`:173`); `src/features/sing-room/take-list.test.ts:38` (existing) |
| "held within {}" (fork); "{} take", "{} takes" and "{} · {} · {} to {} touched · held within {}" (head) | `sing-take-english.test.tsx`: the count (`:79`), the range (`:88`), the first take in seconds (`:95`); `src/features/sing-room/take-summary.test.ts:255`, `:267` (existing) |

The recounts are one key read in two places, or two keys for two slots of
different widths (Decisions, "One key for one thing"): "Show accuracy on
the target line" (the row's label and its switch's name), "Room
visibility" (the slider's label and its name), "Your take" and "Your
takes" (a sheet's heading and its name), "No voice" (the two fields of the
pill with nothing heard), "Open" (the options' two rows read `open`; the
visibility stop "Open" is the glass select's case), "Remove" (the melody's
sheet and a take's row, 37 and 17), and "{} · {} · held within {}" (a row's
stats and a take's sentence without a range, two shapes alike).

## Pseudo-language walks (commits 84789f0b5 and 51cf7ad36)

Three files, 27 tests, each rendering in `en-XA` and sweeping with
`plainEnglish` (and `plainEnglishAcross` where a sentence has a bold slot):

- `sing-room-pseudo.test.tsx` (11): the key chip's select has a case for
  every scale in `SCALE_DEFINITIONS` (a scale added there without its case
  fails here), and names a known scale and a built one; the room at rest,
  before the microphone is asked for, refused with its demo line, and in a
  run with its chips and coach mark; a note heard sharp; the microphone's
  chip in each of its four states with what a tap does; the melody's
  sheet, the room's sheet (the photographs' picker aside), and the options
  sheet with a session's rows.
- `sing-take-pseudo.test.tsx` (4): the card with and without a range,
  against a kept take with and without one; the list's rows, spoken lines
  and Remove; the empty list.
- `mic-feedback-pseudo.test.tsx` (12): the wizard's first screen with the
  delay in bold, a TV's note and a number not yet measured there, a run
  listening, the round trip and the clicks matched, a run that kept nothing
  with and without its reason, the notices with and without a route, every
  route's words for a failed run, and the microphone's notices (what it
  misses while a melody plays, the offer to turn it on, the noise warning
  with its title and button, the room-noise check and its setting).

What each walk still finds in English is named where it is asserted: a
number with its unit written in code, a melody's title, and the words of
what the room draws but does not own (the precount button's name, the
photographs' picker).

## Budgets, and how they were measured (commit 6ac67fdf2)

72 keys in the five modules. `tools/measure-sing.mjs` drove the store
build at 390 x 844 in Chromium (port 5460, every other host refused; only
`api-dev.mercurypitch.com` was asked for, 12 times, and refused), opened
each surface, read each slot's box and its font from the page itself, and
measured the widest English the slot shows and a Spanish sample in that
font. A budget is the slot's width over the wider of the English and
Spanish average advance per character, rounded down, in code points as
written. Results in `logs/budgets.json` and `logs/budgets-run.txt`; each
module writes its fonts and widths over its `BUDGETS`, so the next
language can be held to them. The layout is the one the move leaves pixel
for pixel as it was (Screenshots), so the base's store build was measured.

| Module | Keys | Slot | Width | Font (advance) | Budget |
| --- | --- | --- | --- | --- | --- |
| sing-room | singNote, continueMelody, primingContinue, openSettings | the capsule, 358 less its padding | 314 px | 600 17px (8.45) | 37 |
| sing-room | exploreRooms | the link | 342 px | 500 15px (7.47) | 45 |
| sing-room | demoChip | the demo chip | 334 px | 500 13px (6.48) | 51 |
| sing-room | keyName, ownScale | the key chip beside "Listening" | 197.5 px | 500 13px (6.48) | 30 |
| sing-room | listening, paused, micOff | the microphone chip beside "C♯ pentatonic minor" | 129.4 px | 500 13px (6.48) | 19 |
| sing-room | noVoice | the pitch pill, less its note and mark | 272.8 px | 500 13px (6.48) | 42 |
| sing-room | coachTitle | the coach mark's 230 px cap, less padding | 204 px | 600 12px (6.03) | 33 |
| sing-room | coachBody | the same, two lines | 2 x 204 px | 400 13px (6.42) | 63 |
| sing-room | theMelody, pickerTitle | a sheet's heading | 358 px | 600 20px (9.85) | 36 |
| sing-room | pickSong | the options' Melody button, beside its label | 260.4 px | 500 14px (6.97) | 37 |
| sing-room | playAgain, changeSong, removeSong | the melody sheet's capsules | 314 px | 600 17px (8.45) | 37 |
| sing-room | glass | the slider's label | 328 px | 500 12px (5.98) | 54 |
| sing-room | glassStop | the stop's 7ch box at the slider's end | 58.7 px | 500 13px (6.48) | 9 |
| sing-options | keySection, setup, whatYouHear, mic, session, perNote, exercises, more | a section's heading, in capitals | 350 px | 600 11.2px, 0.14 em apart (8.41) | 41 |
| sing-options | row labels | a row's 350 px less a 12 px gap and its control as drawn: key 281 px, scale 204 (beside "Harmonic Minor"), octave 206, melody 235.1 (beside "Pick a song"), tempo and melodyVolume 198 (a 140 px slider), speed 262, precount 302, metronomeRow, micOnArrivalRow and showAccuracy 294 (a switch), autoCalibrate 286.1 (beside Run), allExercises and allSettings 276 (beside Open), sessionUnnamed 223.4 (beside Skip and End) | 198 to 302 px | 400 14.72px (7.27) | key 38, scale 28, octave 28, melody 32, tempo 27, melodyVolume 27, speed 36, precount 41, the three switches 40, autoCalibrate 39, allExercises 37, allSettings 37, sessionUnnamed 30 |
| sing-options | major, naturalMinor, harmonicMinor, melodicMinor | the scale select, capped at 170 px | 128 px | 500 12px (5.98) | 21 |
| sing-options | run | beside "Auto-calibrate sensitivity" | 138.7 px | 500 14px (6.97) | 19 |
| sing-options | open | beside "All exercises" (224.6) and "All settings" (235.5): the narrower | 224.6 px | 500 14px (6.97) | 32 |
| sing-options | skip, end | half of what "Session" leaves | 111.7 px | 500 14px (6.97) | 16 |
| sing-take | title, listTitle | a sheet's heading | 358 px | 600 20px (9.85) | 36 |
| sing-take | duration, thisSession, rangeTouched, heldWithin | a stat's label | 143 px | 400 12px (5.93) | 24 |
| sing-take | takes | a stat's number | 143 px | 600 24px (12.13) | 11 |
| sing-take | range | a stat's number, 11 drawn and 5 given back | 143 px | 600 24px (12.13) | 16 |
| sing-take | discard, keep | half the pair, less a capsule's padding | 129 px | 600 17px (8.45) | 15 |
| sing-take | remove | half a row, less padding and glyph | 113 px | 500 13px (6.48) | 17 |
| mic-latency | title | beside the close button | 320 px | 700 13.6px (6.88) | 46 |
| mic-latency | start, clear, tryAgain, useThis, measureAgain | half the actions row | 140.2 px | 600 12.8px (6.43) | 21 |
| mic-feedback | enableMic, openMicSettings | a notice's button, at most half the pill | 148 px | 650 14px (7.06) | 20 |

How the choices were made, where the layout left one:

- **Two slots in one row.** The key chip and the microphone chip never
  shrink (`flex: 0 0 auto`), and the melody's chip wraps to a line of its
  own when they leave it less than its 96 px floor
  (`sing-room.module.css`, `.hud`). So the two share the row's 358 px:
  each gets the row less an 8 px gap, the other chip at its widest English
  (the key at "C♯ pentatonic minor", 172.6 px; the microphone at
  "Listening", 104.5 px), and its own padding and icon (48 px). The
  melody's chip takes nothing from either budget.
- **A control that caps itself.** The scale select is `max-width: 170px`
  (`OptionsSheet.module.css`), so its words are measured to its cap less
  its padding and arrow, not to the room beside it.
- **Placeholders as written.** `checkCatalogs` counts `{low}` as five
  characters. A range's values are note names of at most three ("C♯3"), so
  `range` gets the difference back: 11 drawn, 16 as written, said over
  `BUDGETS`. `{key}` (a key's name, "C♯") and `{bpm}`, `{volume}` are
  longer as written than any value, and are counted as written.
- **Two lines where the English takes two.** The coach mark's body already
  wraps to two lines in English, so its budget is two lines, as phase 3's
  precedent did.
- **Halves.** Where two buttons share a row (Discard and Keep, the wizard's
  pairs, Skip and End) each gets half. A notice's button never shrinks
  (`flex: none`), so it gets at most half the pill and leaves the notice's
  words the rest.
- **One key, two slots.** `open` is drawn on two rows (All exercises and
  All settings) and takes the narrower, 32 of 32 and 33.

**The glossary's Spanish, checked against the budgets**
(`git show origin/feat/native-v1-glossary-es:docs/i18n/glossary-es.md`,
saved as `logs/glossary-es.md`; each measured in the slot's font):

| English | Spanish (glossary words) | Width | Slot | Fits |
| --- | --- | --- | --- | --- |
| Continue / Sing a note / Open Settings | Continuar / Cantar una nota / Abrir Ajustes | 80.3 / 129.8 / 106 px | 314 px | yes |
| Explore the rooms | Explora las salas | 119.1 px | 342 px | yes |
| C♯ pentatonic minor | C♯ pentatónica menor | 136.5 px | 197.5 px | yes |
| Listening / Paused / Mic off | Escuchando / En pausa / Micrófono apagado | 76.6 / 56.9 / 121.1 px | 129.4 px | yes |
| Your take / Your takes / Your room | Tu toma / Tus tomas / Tu sala | 76.2 / 97.7 / 66.8 px | 358 px | yes |
| 21 takes / D3 to A4 | 21 tomas / D3-A4 | 108.9 / 80.6 px | 143 px | yes |
| This session / Range touched | Esta sesión / Rango alcanzado | 64.5 / 97.8 px | 143 px | yes |
| Discard / Keep | Descartar / Guardar | 80.4 / 65.8 px | 129 px | yes |
| Remove (a take) | Eliminar | 49.5 px | 113 px | yes |
| Play again / Change song | Reproducir otra vez / Cambiar canción | 159.1 / 137.5 px | 314 px | yes |
| Per-note results / Mic / Key | Resultados por nota / Micrófono / Tonalidad | 163.2 / 83.9 / 79.7 px | 350 px | yes |
| Skip / End | Omitir / Terminar | 40.4 / 59.6 px | 111.7 px | yes |
| Run | Calibrar | 52.7 px | 138.7 px | yes |
| Microphone latency | Latencia del micrófono | 151.2 px | 320 px | yes |
| Start / Clear offset / Measure again / Try again | Empezar / Borrar ajuste / Medir otra vez / Reintentar | 54.3 / 79.6 / 88.7 / 63.7 px | 140.2 px | yes |
| Enable mic | Activar micrófono | 121.8 px | 148 px | yes |
| **Open mic settings** | **Abrir ajustes del micrófono** | **183.9 px, 27 characters** | **148 px, 20** | **no** |

**Finding:** the notice's "Open mic settings", in the glossary's words
("Abrir", "Ajustes", and "micrófono", since the glossary bans "micro"), is
27 characters against the button's 20. The button does not shrink, so
nothing would clip: it would take about 214 px of the pill's 356 and
squeeze the warning's words into more lines. A shorter Spanish label for
the same place ("Abrir ajustes", 13) fits. Left for the translator, not
fixed here.

One more, not a glossary word: a visibility stop's box is `min-width: 7ch`
(58.7 px) and grows with its word. "Enfocado", a sample for "Focused", is
8 characters, within the budget of 9, and draws 59 px, 0.3 px past the
box as drawn: the box grows and the slider gives way, so nothing clips.

## Builds

Every native build the PR Gate runs, on main (f7a61481e, built detached
in this worktree by `tools/main-builds.sh`: `logs/main`,
`bundles/main-*`) and on the branch (cee743f8b: `logs/final`,
`bundles/head-*`), one after another, each asserted before the next
overwrote `dist`:

| Build | Main: build, assert | Branch: build, assert | Also |
| --- | --- | --- | --- |
| Store contents | 0, 0 | 0, 0 | 84 checks "ok" on both |
| All contents | 0, 0 | 0, 0 | |
| Without Cloud (`MERCURYPITCH_OFF=KARAOKE_IMPORT`), synced to Android | 0, 0 | 0, 0 | cap sync 0, native plugins 0 |
| Android store binary (production target), synced | 0, 0 | 0, 0 | cap sync 0; no portable console in dist and in assets: 0, 0 |
| iOS store binary (production target) | 0, 0 | 0, 0 | no portable console: 0 |
| Store contents again, for the screenshots | 0, 0 | 0, 0 | |

Every `assert-bundle.mjs` run ends "every check passed". The production
target only names the binary's server; nothing was called.

**Chunk lists before and after** (`logs/main/main-*-chunks.txt`,
`logs/final/head-*-chunks.txt`, compared by `tools/compare-chunks.py` in
`logs/final/compare-chunks-*.txt`; literals by `tools/literals-diff.mjs`
in `logs/final/literals-store.txt`):

- Every build has the same files before and after: no chunk added or
  removed (274, 278, 270, 247, 247 and 274).
- One chunk grows in each: `index.js`, the main chunk, by 8,061 bytes
  (8,063 in the all-contents build). The room, its sheets, the take card,
  the wizard and the microphone's notices were already in it, and still
  are; their words now sit in five messages modules, each with its id, its
  keys and its budgets (893 bytes of the growth), and the selects and
  plurals write some sentences out whole once per case (the 13 scales,
  Keep's three devices, the too-late line's three routes, the room-noise
  check's three settings). The main chunk loses 91 literals and gains 144:
  the fragments the sentences were built from go ("Key: ", ". Tap to
  change it", " touched", "held within "), and whole sentences come; the
  song picker's "the track you sing against" goes, read from its existing
  message instead. The build's commit name changes as well.
- No lazy chunk changes: every file of this part is in the main chunk.

**The web** (`pnpm run build:e2e`, then its seven asserts one by one on the
bundle Vite wrote, as its Glassworks staging step needs Git LFS assets
this container does not have: "Glassworks source asset is a Git LFS
pointer: glass3d/merc-v2-meshopt.glb", on main and on the branch alike):

| Assert | Main | Branch |
| --- | --- | --- |
| `build:e2e` | 1 (Glassworks LFS) | 1 (Glassworks LFS) |
| `assert-piano-night-bundle.mjs` | 0 | 0 |
| `assert-drum-night-bundle.mjs` | 0 | 0 |
| `assert-first-paint-budgets.mjs` | 0 | 0 |
| `assert-no-portable-console.mjs` | 0 | 0 |
| `assert-glassworks-listing.mjs --listed` | 0 | 0 |
| `assert-draft-lessons.mjs --shown` | 0 | 0 |
| `assert-experimental-features.mjs --on` | 0 | 0 |

- **First paint** (`tools/first-paint-bytes.mjs`,
  `logs/final/first-paint-bytes.txt`): six pages (index, ear-lab, jam,
  jam-rooms, pitch-training, studio-night) go from 4,594,713 to 4,597,041
  bytes (+2,328) against their 5,529,600 budget; every other page is
  unchanged, the learn pages, glass, the karaoke pages and the cast
  receiver included.
- **Room ceilings**: Drum Night 527,424 bytes before and after (35 static
  chunks), under its 528,000 ceiling with the 576 bytes still left: this
  part adds nothing to its first paint, so its ceiling does not move.
  Piano Night 307,686 before and after (29 static chunks).
- **Web chunks** (`logs/final/compare-chunks-web.txt`): `index.js` +1,439
  bytes (`i18n:mic-latency`, the latency wizard's messages; the web draws
  the wizard too) and `StemMixer.js` +889 (`i18n:mic-feedback`, the
  microphone's notices, which the web shows too); 718 files before and
  after. The Sing room's, options' and take card's modules are not in the
  web bundle at all.

`apps/mercurypitch/scripts/probe-bundle.mjs` (`checkNativeCopy`) looks for
three sentences in the native bundle, one of them "Keep stores it on". It
was not run (it walks the bundle in a browser), but its static part was
checked by hand on `bundles/head-store`: all three are there, in one chunk
each as on main, and the word "upload" appears 257 times, as on main.

## Screenshots

`tools/shots-sing.mjs` in `normalized` mode, 390 x 844 at scale 2 in
Chromium, every request to a host other than 127.0.0.1 aborted and every
WebSocket refused (only `api-dev.mercurypitch.com` was asked for, and
refused), the clock fixed at 2 September 2026, 9:38. Normalized: the text
nodes of lines the old code built from several are merged, the live line's
canvas and the run's clock are hidden, and a run's seconds and cents are
written as fixed numbers, so a run on main and one on the branch compare
their words' pixels alone. Each shot's visible text and every element's
name are written beside it.

**Main against the branch** (main's store build, `bundles/main-store2` on
port 5462; the branch's, `bundles/head-store2` on 5460):

- 16 shots, `shots/main` against `shots/head`: identical, pixel for pixel
  (`shots/main-vs-head.txt`): the room at rest, before the microphone is
  asked for, refused with its demo line, a live run with its chips and
  coach mark, the options sheet at rest, during a run and at its end, the
  room with a melody loaded, the melody's sheet, the room's sheet, the take
  card, the takes list, the room-noise check's notice, and the latency
  wizard from Settings, Microphone, before a run, listening, and after a
  run that heard nothing.
- 4 more, `shots/main-extra` against `shots/head-extra`: the microphone
  chip muted and paused, the nudge notice with its Enable mic (a melody
  played from the options with the microphone muted), and the notice after
  Clear offset: identical.
- All 22 text dumps are identical, every name included; the room-noise
  check's two notices ("Calibrating. Stay quiet for a moment…" and "Mic
  sensitivity set to "noisy" (room noise).") are read from the notice pill
  as shown.
- The first round, base 4ce0edd6d against the branch, said the same: the
  base's second run against the branch is identical in all 16
  (`shots/base2-vs-head.txt`). Its first run differed from the branch in
  two small boxes of the two live shots (`shots/base-vs-head.txt`), the
  same boxes in which the base's two runs differ from each other
  (`shots/base-vs-base2.txt`): a run's moving part, not a word.

**Not reachable in a local build, so held by component tests:** a run that
measures (the round trip, the clicks matched, Use this and its notice: no
click comes back to a headless microphone), a run over a TV or a
Bluetooth speaker and its too-late line, the noise warning (it needs a
noisy room), the microphone notices while a melody plays (the web's
`MicInsightHint`), and the session's rows. They are held by
`src/tests/mic-latency-wizard.test.tsx`,
`src/features/mic-feedback/latency-route-copy.test.ts`,
`mic-feedback-english.test.tsx`, `mic-feedback-pseudo.test.tsx`,
`src/tests/signal-quality-advisor.test.ts` and `sing-room-pseudo.test.tsx`
(the options sheet "a session's rows with them").

**The pseudo-language** (the all-contents build, `bundles/head-all` on
port 5461, switched to the brackets on the Developer screen, the same
steps in `pseudo` mode): all 20 screens in `shots/pseudo`, each with its
text. Every word of this part's is bracketed. What is left in English
belongs to others, by owner:

- "Skip to main content" (the shell), "Show the portable console" (the
  Developer tool).
- "Exercises", the exercise row's pill on the stage
  (`src/features/premium-exercises/ExerciseRow.tsx`, part 1's exercise
  menu).
- "Precount: Off", the precount button's name
  (`src/components/PrecCountButton.tsx`); its row label is this part's,
  and bracketed.
- The photographs' picker inside the room's sheet: its own name "Choose
  your Sing room" (`src/features/backgrounds/PremiumBackgroundPicker.tsx:86`,
  beside the sheet's name, which is this part's and bracketed), "Available
  backgrounds" (`:402`), "Selected", and the rooms' names (Retro Analog
  Studio, Workshop, Nocturne Studio, Broadway Theater, Alpine Lodge); their
  descriptions are bracketed.
- A melody's title, "C Major Scale (C4)".
- "Quiet", the Microphone screen's room noise
  (`src/lib/sensitivity-scale.ts:189`).
- Numbers with their units, written in code: "+8 cents", "12 sec", "8
  cents", "42 ms", and a take's date and time ("2 September 2026, 9:38").

## Gates, on the final tree

`tools/gates.sh`, every heavy step through `bin/heavy`, each log in
`logs/gates/`, codes in `logs/gates/exit-codes.txt`. They ran on
69f2d402a, on origin/main f7a61481e (fetched first). The fold that
followed (The rebase onto Part C) left the tree as it was: 69f2d402a and
the head 51cf7ad36 have the same tree, bf132651c. So these are the
final tree's gates.

| Gate | Exit | Result |
| --- | --- | --- |
| `pnpm check` (typecheck, lint with fixes, format with writes) | 0 | 13 lint warnings, all in files this branch does not change |
| Tree clean after it | 0 | it wrote nothing |
| `pnpm run metrics:check` | 0 | No regressions against the baseline |
| `pnpm run test:scripts` | 0 | 396 pass, 0 fail |
| `npx vitest related --run` on every added or changed file | 0 | 131 files, 1,131 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 | INDEX.md is up to date |
| `node scripts/i18n-english-diff.mjs origin/main HEAD` | 0 | as quoted above |
| `npx vitest run src/lib/i18n` (`checkCatalogs`) | 0 | 8 files, 139 tests |
| `pnpm check` in the native app | 0 | |
| `npx vitest run` in the native app | 0 | 312 files, 3,245 tests |
| `npx vitest run src/i18n-catalogs.test.ts` in the native app | 0 | 4 tests |
| `pnpm pr:validate` | 0 | format, lint and whitespace on the 33 changed files |
| Store build, `assert-bundle.mjs` | 0, 0 | chunk list the same as cee743f8b's, file for file and byte for byte |
| No-Cloud build, `assert-bundle.mjs` | 0, 0 | the same |
| Web `build:e2e`, then its seven asserts | 1, then 0 x 7 | the Glassworks LFS step, as on main (Builds); Piano Night 307,686 and Drum Night 527,424 bytes; first-paint report and web chunks the same as cee743f8b's |
| Tree clean after the builds | 0 | |

Also on the final tree, outside `gates.sh`:

- The tests that read this part's files as text, which `vitest related`
  does not find, run by name with both folders' own tests: 35 files, 554
  tests, exit 0 (`logs/source-readers.log`; Notes for the next move).

Before the move and at the fold:

- The pins pass at commit 1, a2951b88a, on the code before any move: 3
  files, 29 tests, exit 0 (`logs/pins-at-a2951b88a.log`). No later
  commit touches them (`git diff a2951b88a HEAD` on the three is empty).
- At commit 7, 84789f0b5, after the fold: `pnpm run typecheck` exit 0
  (`logs/tsc-at-84789f0b5.log`), and the three walks pass, 26 tests
  (`logs/walks-at-84789f0b5.log`).

The first gates run, on the unfolded branch, failed its first gate:
`pnpm check` exit 2, TS2322 in `sing-room-pseudo.test.tsx`, where the
walk's cover stub answered `resolvedStyle` with `{}`, which the type of a
resolved style refuses. That run was stopped by its PIDs during the
metrics check, the stub given the four stage variables the picker's own
test gives it, and every gate run again from the start.

## Decisions

Where the brief left a choice:

- **Units.** On the take card and in its list, every number with its unit
  is formatted in code and passed in a placeholder (`{duration}`,
  `{cents}`, `{date}`, `{time}`), as brief point 6 says. Elsewhere a unit
  stays where the old code wrote it: in the sentence, beside a plain
  number, where the old sentence had it there ("spread {spread} ms", "set
  to {number} ms", "about {seconds} s"; the translator note asks for the
  language's own units), and in code where one element held the number
  with its unit ("25 ms" inside the wizard's bold, "+8 cents" in the
  pill). A percent follows main's precedent (`'Packing {pct}%'`):
  `{percent}%`, `{volume}%`.
- **Selects for words a value picks.** The key chip's scale (`keyName`, a
  case for each of the 13 scales in `SCALE_DEFINITIONS`, since a scale's
  name and its place beside the key change by language; a scale outside
  them keeps its own name through `ownScale`), how far off a note is
  (`pitchWords`: in tune, flat, sharp), a visibility stop (`glassStop`),
  the room-noise setting picked (`calibrated`, which used to put the
  setting's id into the sentence), the too-late line by route
  (`tooLate`), and Keep's line by device (`keepWhere`, phase 3's way with
  a sentence that names the device in hand). `tooLate` keeps `{from}`
  ("The TV", "The speaker") as a value, as the old line was built; a
  translation must keep it (`catalog-rules.ts` holds placeholders to the
  English), and it is always the sentence's subject.
- **Plurals.** The count of takes (`takes`), and the click count in the
  introduction and in the clicks matched (`intro`, `matched`,
  `matchedNoSpread`): always 8 today, but a language may inflect "clicks"
  for 8.
- **One key for one thing.** Where the old code wrote the same words twice
  for one thing (a heading and its sheet's name, a label and its control's
  name, the two fields of the pill with nothing heard), one key is read
  twice. Where the same English names two slots of different widths, each
  has its own key and budget: Remove on the melody's sheet (37) and on a
  take's row (17); Continue at rest and before the microphone; Session as
  a heading and as the unnamed session's row. This is the diff's recounts.
- **Exported shapes kept.** `SING_COACH_MARK`, `MIC_INSIGHT_MESSAGE` and
  hud-signals' pill with nothing heard keep their exports and fields;
  each field is a getter over its message, so every reader gets the
  language in use. `SingGlassLabel` stays
  exported, now `string` (a stop's word); the stops' kinds are kept
  inside `sing-glass.ts`.
- **`TV_RUN_NOTE` stays exported**, as `MIC_LATENCY_ENGLISH.tvNote`: an
  English constant at module scope, which is what it is for, since the
  only reader is the wizard's test looking for the English
  (`src/tests/mic-latency-wizard.test.tsx:381`, `:386`). The wizard reads
  `MIC_LATENCY.tvNote` when it draws. The test stays as it was.
- **A failed run keeps its error as a kind** (`RunError`), put in words
  where it is drawn (CONVENTIONS note below).
- **Keep's line reads `deviceNoun()`** and picks a whole sentence, where it
  used to build "this {device}" with `thisDeviceLower()`; that helper
  stays exported for its many other readers.
- **"the track you sing against"** is read from `MIDI_PICKER.scoreSing`,
  the message an earlier phase made for the same hint, not moved twice.
- **The Exercises section's words** stay in `sing-options.messages.ts`,
  in every build, with the section still folded out by its
  `PREMIUM_EXERCISES` ternary (`entry-fold.test.ts` passes).
- **`sing-room-copy.test.ts` edited** (above), the one existing test
  changed.

## Notes for the next move

Written into the docs in commit 9:

- **CONVENTIONS section 9**, after Part C's notes: two slots that share a
  row each get the row less the other at its widest English, and a slot
  the layout wraps takes nothing; a control that caps its own width is
  measured to its cap; a budget counts a placeholder as written and gives
  back the difference when every value is shorter, saying so over
  `BUDGETS`; words shown later are kept as a kind and read where drawn,
  since a string kept in a signal stays in the language it was read in.
- **MISTAKES**, "Point a test that reads source for its English at the
  messages module": `sing-room-copy.test.ts` failed with the English
  unchanged, as it read `SingRoomStage.tsx` and `SingTakeSheet.tsx` as
  text.

And for whoever moves next:

- `vitest related` does not find a test that reads a file as text. Before
  the gates, grep the tests for `readFileSync`, `readdirSync` and `?raw`
  naming the files moved, and run them by name. Here they were
  `entry-fold.test.ts`, `premium-exercises-copy.test.tsx`,
  `sing-room-palette.test.ts`, `sing-room-chips.test.ts`,
  `sing-glass.test.ts`, `dark-stage.test.ts` and
  `signal-quality-advisor.test.ts`, run with both folders' own tests: 35
  files, 554 tests, all passing (`logs/source-readers.log`).
- A select whose cases follow a data table (the 13 scales) needs a test
  that every row has its case, or the next scale added shows nothing:
  `sing-room-pseudo.test.tsx`, "has a case for every scale the app ships".
- Read a row's CSS before measuring its slots: which items shrink, which
  wrap and which cap themselves decides the budget more than the boxes as
  drawn.
- The English diff lists a select's cases as strings "only at the head"
  and the old template as "only at the fork"; each pair answers to one pin.
- The agent index now names `sing-room.messages.ts` and
  `mic-feedback.messages.ts` as their features' entry points (Noticed and
  left alone).

## Noticed and left alone

- **The agent index's entry points.** `scripts/gen-agent-index.mjs`
  (`entryOf`) scores any file whose name starts with its folder's name 5,
  and breaks ties by lines, so `sing-room.messages.ts` (over
  `sing-room-store.ts`) and `mic-feedback.messages.ts` (over
  `MicLatencyWizard.tsx`) became their features' entry points in INDEX.md.
  Main had no messages module as an entry point. A one-line fix, scoring a
  messages module 0 (`if (/\.messages\.ts$/.test(b)) return 0` first in
  `score`), would give both back (tests are not counted, and
  `sing-room-store.ts`, 203 lines, and `MicLatencyWizard.tsx`, 523, are
  then the largest of their score); it is a shared tool, so it is left to
  the lead, and every later part that adds `<folder>.messages.ts` will meet
  it.
- **"grey"** in the priming illustration's name ("a dotted grey line"):
  British spelling, kept, as the English must not change in this move.
- **"High Noise"** in the noise warning names a setting that is now called
  Noisy (Quiet, Home and Noisy, `src/lib/sensitivity-scale.ts`). Kept as
  written; its translator note says it names the setting for the noisiest
  rooms.
- **"Remove the take from "** with nothing after it: a row whose timestamp
  does not parse has an empty date, as on main (pinned by "reads a broken
  timestamp as nothing").
- **`probe-bundle.mjs`'s comment** (`checkNativeCopy`) still names Keep's
  line as the template "Keep stores it on {thisDeviceLower()}." in
  `KeepAlert.tsx` and `SingTakeSheet.tsx`; both now pick whole sentences.
  Its check still holds (Builds).
- **Other parts' English on this part's screens**, named under Screenshots.

## What is left for the next part

In this part's files, not moved, and why:

- **The four app-level files.** They are reached through `App.tsx`, which
  the native shell renders, but none of their lines shows on a phone:
  - `src/features/practice-timer/PracticeTimerPill.tsx` (lines 26 to 27,
    65 to 66, 70 to 71, 74): the pill draws only behind the web's
    switch, which the native shell never turns on.
  - `src/features/playback/usePlaybackController.ts` (318, 337 to 338: the
    session mode's lines; 522, "Practice Run"; 650 and 652, "Play All"
    and "User", transient names): a session never starts natively, and the
    names are not shown.
  - `src/features/session/useSessionSequencer.ts` (162, "Session item";
    355, the skip notice; 409, "That melody was deleted."): sessions only.
  - `src/stores/practice-session-store.ts` (207, "Session complete!
    Score: {score}%"; 212; 214): sessions only.
  Natively, a session never starts, and the options' Skip and End with no
  session stop the run without a notice. They move with the web. The skip
  notice, "Skipping {n} items whose melodies were deleted.", is a plural
  made by a ternary and becomes a `plural` when it moves.
- **Numbers, units, dates and clock times** (phase 6): a take's
  `MONTHS` and clock, "sec" and "min", "cents", "ms" in the wizard's bold,
  the percent and the BPM in the options' rows.
- **A new scale** in `SCALE_DEFINITIONS` needs its case in `keyName`; the
  pseudo walk fails until it has one.

## Housekeeping

- Preview servers started for this part (ports 5460, 5461, 5462) are
  stopped by their PIDs. No other port was used.
- The first gates run was stopped by its PIDs after `pnpm check` failed
  (exit 2, the walk's stub); nothing of another worktree's was touched,
  and part 1's gates (PID 26329) were left running.
- The fold's sequence editor is `tools/fold-seq.sh`; its dry run on a
  sample list is `logs/todo-test.txt`.
- `bundles/` holds every build compared above.
- Nothing was pushed, and no pull request was opened.
