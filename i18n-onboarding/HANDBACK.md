# Hand-back: the first English move (onboarding, First note, Merc's lines, First note's songs)

- Worktree: `/home/user/wt/i18n-onboarding`
- Branch: `feat/native-v1-i18n-onboarding`, 10 commits on `origin/main` at `14f609519`. Not pushed.
- Rebased: `git fetch origin main && git rebase origin/main` exited 0 with "Current branch feat/native-v1-i18n-onboarding is up to date." (main had not moved). No merge commits.
- Identity: every commit is authored and committed as the repository's identity (`aetheris007`), with no trailers and nothing that names Claude.
- Scratch root for everything below: `/tmp/claude-0/s/005646870485/scratchpad/i18n-onboarding/` (logs in `logs/final/` and `logs/base/`, screenshots in `shots/`, tools in `tools/`).

## Summary

1. The English of the native onboarding, First note's room, Merc's First note lines and First note's songs now lives in 8 `*.messages.ts` modules: 208 messages, 258 English sentences. The Cloud-only words are in `first-note-songs.cloud.messages.ts`, read only in the `KARAOKE_IMPORT` branch and filed under `carriedWith('PREMIUM_EXERCISES', 'KARAOKE_IMPORT')`.
2. Pin tests came first, in 3 commits. They pass against the base surface code (75 tests) and no later commit touches them. The English diff says the static English held (144 strings), and each string it lists is matched to its pin test below.
3. Merc's lines now read their words from messages each time a line is picked, and keep their ids. So his English recording plays while his bubble shows a translation. 5 tests with a Spanish fixture catalog prove it (3 of them fail against the old lines).
4. Every gate exits 0 on the final tree, and five native builds pass `assert-bundle.mjs`. The 12 screenshots at 390x844 are pixel-identical before and after. In the pseudo-language, every moved word is marked.
5. One exception: `pnpm run build:e2e` exits 1 in this container, on base too, because the Glassworks assets are Git LFS pointers here. Its seven asserts pass on the bundle Vite wrote, `assert-first-paint-budgets.mjs` included, and the first-paint table matches base exactly.

## Commits

| Commit | Title | What |
| --- | --- | --- |
| `eed6f8607` | test(i18n): Pin the English of onboarding and First note before it moves | `onboarding-english.dom.test.ts` (app), `first-note-english.test.tsx`, and the room's "says it in English, word for word" block in `FirstNoteRoom.test.tsx` |
| `bd2d7aa18` | feat(i18n): Let a select's sentences take placeholders | `copy.ts`: `select` cases may hold `{name}`, read as `COPY.key(case, values)`. 6 tests in `copy.test.ts` |
| `a9ddf6a61` | feat(i18n): Let the English diff name a static string the other side builds | `scripts/i18n-english-diff.mjs` lists static strings that the other side builds from a template, so each `select` case or `plural` form that replaced a template gets a pin. Tests in `scripts/i18n-english-diff.test.mjs` |
| `99a3a69cb` | test(i18n): Pin First note's band line with its words, and a result with misses | more pins in `FirstNoteRoom.test.tsx` |
| `729eca331` | test(i18n): Pin the steps to the import on a phone with no song of its own | whole-text pin of the no-songs block (the diff listed its step texts as built, and the old tests held them with `toContain`) |
| `ab26a30ae` | feat(i18n): Move the native onboarding's English into its messages | `onboarding.messages.ts`, `skip-ask.messages.ts`, `onboarding-copy.ts`, `reveal-share.ts`, `onboarding.messages.test.ts` |
| `5ea87a1b3` | feat(i18n): Move First note's English into its messages, Cloud's apart | First note's 5 messages modules and 11 source files, `assert-bundle.mjs` filing, `bundle-languages.test.mjs` repo-state test, `first-note.messages.test.ts` |
| `630e7fed4` | feat(i18n): Merc says his English line while his bubble shows it translated | `merc-lines.messages.ts`, `merc-lines.ts`, `merc-lines.test.ts`, docs in `room-kit/merc-speech.ts`, `room-kit/room-lines.ts`, `merc-spoken.ts` |
| `a8bb3a2c1` | test(i18n): Walk onboarding and First note in the pseudo-language | pseudo walks in `FirstNoteRoom.test.tsx`, `FirstNoteHelp.test.tsx`, `NativeOnboarding.dom.test.tsx`, `MicRefused.dom.test.tsx` |
| `0b41863d5` | docs(agent): Write down what the first English move taught | CONVENTIONS section 9, regenerated `docs/agent/INDEX.md` |

`729eca331` went in before the move commits after they were written: I branched at `99a3a69cb`, committed the pin, cherry-picked the four later commits and moved the branch. The branch was never pushed, so the old hashes appear nowhere else.

Diff: 42 files, 3031 insertions, 499 deletions. 28 source files (8 of them new messages modules), 12 test files, 2 docs.

## What moved, file by file

Messages modules (counts from `tools/count-messages.mjs`, `logs/final/message-counts.txt`):

| Module | Id | Messages | Kinds | Read by |
| --- | --- | --- | --- | --- |
| `apps/mercurypitch/src/onboarding/onboarding.messages.ts` | `i18n:onboarding` | 83 | 67 plain, 6 with values, 4 plural, 6 select (120 sentences) | `onboarding-copy.ts` (ONBOARDING_COPY and its helpers) |
| `apps/mercurypitch/src/onboarding/skip-ask.messages.ts` | `i18n:onboarding-skip-ask` | 4 | plain | `ONBOARDING_COPY.skipAsk` (the web intro's words, so a translator writes them the same way twice) |
| `src/features/first-note/first-note.messages.ts` | `i18n:first-note` | 32 | 20 plain, 3 with values, 9 plural | room, controller, run, stage, level, AirPlay notice |
| `src/features/first-note/first-note-help.messages.ts` | `i18n:first-note-help` | 16 | 15 plain, 1 plural | `FirstNoteHelp.tsx`, the room's help label |
| `src/features/first-note/first-note-songs.messages.ts` | `i18n:first-note-songs` | 44 | 20 plain, 10 with values, 13 plural, 1 select (57 sentences) | `FirstNoteSongs.tsx`, `first-note-left-out.ts` |
| `src/features/first-note/first-note-songs.cloud.messages.ts` | `i18n:first-note-songs-cloud` | 7 | plain | `FirstNoteSongs.tsx`, inside the `KARAOKE_IMPORT` branch only |
| `src/features/first-note/demo/demo-cues.messages.ts` | `i18n:first-note-demo` | 5 | plain | `demo/demo-cues.ts` |
| `src/features/first-note/merc-lines.messages.ts` | `i18n:first-note-merc` | 17 | 14 plain, 3 with `{note}` | `merc-lines.ts` |

No function leaf was needed. Each module carries a TRANSLATOR NOTE (what the surface is, words that translate badly, names kept in English, note names never translated).

Source files:

- `apps/mercurypitch/src/onboarding/onboarding-copy.ts`: `ONBOARDING_COPY` is now the messages' getters plus `skipAsk`. Its functions (`lineScoreText`, `lineVerdict`, note named with a/an, range span in words, range line, voice-type headline, device promise, share line) build whole sentences from messages, with no fragments. Number words go through a `select` keyed by the count's digits up to ten, and digits past that.
- `apps/mercurypitch/src/onboarding/reveal-share.ts`: `shareLine(twin, low, high)` takes the two notes, so "My range is {low} to {high}." is one sentence.
- `src/features/first-note/FirstNoteRoom.tsx`: mic names at each phase, the live region lines ("Entry {index} of {n}: {title}. Listen to the band." with and without "Your line: {line}"), the words label, Change the songs, Hear the band again, Sing on in Karaoke, Sing on, "By song", the result line, the help label.
- `src/features/first-note/FirstNoteSongs.tsx`: the Songs sheet and pill (sources, counts of songs ready, reading progress, "The words show"), left-out lines, why a song sits out. The no-songs steps and "Sing your own songs" are read from the Cloud module, only in the `KARAOKE_IMPORT` branch.
- `src/features/first-note/FirstNoteHelp.tsx`: title, lead, the four steps, "Where a song can stop" and its three needs, "A song needs at least {n} such places..." (a plural), Close.
- `src/features/first-note/FirstNoteLevel.tsx`: the three level lines, as getters.
- `src/features/first-note/FirstNoteAirPlayNotice.tsx`: the AirPlay line (`AIRPLAY_PLAYS_NOTHING` removed).
- `src/features/first-note/first-note-run.ts`: "All {n} found", "{found} of {n} found", each with ", at {level}" as its own sentence (`ON_NOTE_DETAIL` removed).
- `src/features/first-note/first-note-stage.ts`: On the note, Came in low, Came in high.
- `src/features/first-note/useFirstNoteController.ts`: Entry chip, Your turn, "First note: {note}", "It was {note}".
- `src/features/first-note/first-note-controller-contract.ts`: `YOUR_TURN` removed (now a message).
- `src/features/first-note/first-note-left-out.ts`: the reasons a song sits out, one and more, as whole sentences.
- `src/features/first-note/demo/demo-cues.ts`: the demo's five tooltips.
- `src/features/first-note/merc-lines.ts`: see the Merc section.
- `src/lib/i18n/copy.ts`: `select` with placeholders (`SelectCopy<Cases>`, `selectReader(name, values = {})`).
- `scripts/i18n-english-diff.mjs`: names static strings built on the other side.
- `apps/mercurypitch/scripts/assert-bundle.mjs`: files `i18n:first-note-songs-cloud` under `carriedWith('PREMIUM_EXERCISES', 'KARAOKE_IMPORT')` in `KARAOKE_STAGE_2`.
- Docs only: `src/components/room-kit/merc-speech.ts`, `room-kit/room-lines.ts`, `first-note/merc-spoken.ts`.

## Pin tests

- `apps/mercurypitch/src/onboarding/onboarding-english.dom.test.ts` (12 tests), `src/features/first-note/first-note-english.test.tsx` (10), and in `src/features/first-note/FirstNoteRoom.test.tsx` the block "says it in English, word for word" (9).
- They pass against the base surface code. At `729eca331` (base surface code; only `copy.ts` and the diff script differ from main), the root pins ran 2 files, 63 tests, exit 0 (`logs/final/pins-on-base-root.log`; the count is the whole `FirstNoteRoom.test.tsx` at that commit), and the app pins ran 12 tests, exit 0 (`logs/final/pins-on-base-app.log`). The import-steps pin also ran alone against base code: 10 tests, exit 0 (`logs/pin-import-steps-on-base.log`).
- No later commit touches them. The move commits add only new test files. `a8bb3a2c1` appends a separate pseudo-language describe and two imports to `FirstNoteRoom.test.tsx`, with no line of the pin block changed. Per-commit numstat is in the section on changed tests.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD`, on the final tree, exit 0 (`logs/final/english-diff-final.log`; identical to the run before the rebase apart from the head hash):

```
i18n-english-diff: origin/main (forked at 14f609519) to HEAD (0b41863d5)
Read 18 changed files at the fork and 26 at the head, and the English of 1 messages module besides at the head.

Static English: the same on both sides (144 strings), but for the strings one side builds with values, listed below.

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: "Good start. Some notes sat flat. Sing them {}higher."  apps/mercurypitch/src/onboarding/onboarding-copy.ts:221
  only at the fork: "Good start. Some notes sat sharp. Sing them {}lower."  apps/mercurypitch/src/onboarding/onboarding-copy.ts:223
  only at the fork: "Your voice stays on {}."  apps/mercurypitch/src/onboarding/onboarding-copy.ts:247
  only at the fork: "{}. That's your range today."  apps/mercurypitch/src/onboarding/onboarding-copy.ts:285
  only at the fork: "My range is {}."  apps/mercurypitch/src/onboarding/onboarding-copy.ts:339
  only at the fork: "Your line: {}"  src/features/first-note/FirstNoteRoom.tsx:328
  only at the fork: "Entry {} of {}: {}. Listen to the band.{}"  src/features/first-note/FirstNoteRoom.tsx:328
  only at the fork: "{} of {} on the note. {}. {}"  src/features/first-note/FirstNoteRoom.tsx:337
  only at the fork: "Left out: too long for {} to read"  src/features/first-note/FirstNoteSongs.tsx:129
  only at the fork: "Left out: only {} clear {}, it needs {}"  src/features/first-note/FirstNoteSongs.tsx:151
  only at the fork: "Songs: {}{}. Reading {}: {}%"  src/features/first-note/FirstNoteSongs.tsx:173
  only at the fork: "{}Pick a song from Files"  src/features/first-note/FirstNoteSongs.tsx:453
  only at the fork: "{}Our servers take the voice out"  src/features/first-note/FirstNoteSongs.tsx:459
  only at the fork: "{}Come in on its first note, here"  src/features/first-note/FirstNoteSongs.tsx:465
  only at the fork: "{}Sing your own songs"  src/features/first-note/FirstNoteSongs.tsx:479
  only at the fork: "only {} {} a clear place to come in"  src/features/first-note/first-note-left-out.ts:124
  only at the fork: "Of its {}, {}. A song needs at least {}."  src/features/first-note/first-note-left-out.ts:125
  only at the fork: "{} {} straight after the line before, with no pause where the band plays alone."  src/features/first-note/first-note-left-out.ts:130
  only at the head: "That's a {}."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:94
  only at the head: "That's an {}."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:94
  only at the head: "{} to {}. That's your range today."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:118
  only at the head: "{} to {} · {}"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:172
  only at the head: "My range is {} to {}."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:185
  only at the head: "{} song ready"  src/features/first-note/first-note-songs.messages.ts:38
  only at the head: "Songs: {}"  src/features/first-note/first-note-songs.messages.ts:43
  only at the head: "Songs: {}. The words show"  src/features/first-note/first-note-songs.messages.ts:45
  only at the head: "Songs: {}. Reading {}: {}%"  src/features/first-note/first-note-songs.messages.ts:47
  only at the head: "Songs: {}. The words show. Reading {}: {}%"  src/features/first-note/first-note-songs.messages.ts:49
  only at the head: "{} entry"  src/features/first-note/first-note-songs.messages.ts:74
  only at the head: "Left out: only {} clear entry, it needs {}"  src/features/first-note/first-note-songs.messages.ts:79
  only at the head: "Left out: only {} clear entries, it needs {}"  src/features/first-note/first-note-songs.messages.ts:80
  only at the head: "{} line"  src/features/first-note/first-note-songs.messages.ts:101
  only at the head: "{} lines"  src/features/first-note/first-note-songs.messages.ts:101
  only at the head: "Of its {}, none is a clear place to come in. A song needs at least {}."  src/features/first-note/first-note-songs.messages.ts:106
  only at the head: "Of its {}, only {} is a clear place to come in. A song needs at least {}."  src/features/first-note/first-note-songs.messages.ts:108
  only at the head: "Of its {}, only {} are a clear place to come in. A song needs at least {}."  src/features/first-note/first-note-songs.messages.ts:110
  only at the head: "{} comes straight after the line before, with no pause where the band plays alone."  src/features/first-note/first-note-songs.messages.ts:114
  only at the head: "{} come straight after the line before, with no pause where the band plays alone."  src/features/first-note/first-note-songs.messages.ts:116
  only at the head: "{} starts with no clear note: the voice slides, rasps or wavers into it."  src/features/first-note/first-note-songs.messages.ts:119
  only at the head: "{} start with no clear note: the voice slides, rasps or wavers into it."  src/features/first-note/first-note-songs.messages.ts:121
  only at the head: "{} settles on its note too late after the voice comes in."  src/features/first-note/first-note-songs.messages.ts:124
  only at the head: "{} settle on their note too late after the voice comes in."  src/features/first-note/first-note-songs.messages.ts:125
  only at the head: "{} has a first note we could not pin down: two ways of hearing it disagree."  src/features/first-note/first-note-songs.messages.ts:128
  only at the head: "{} have a first note we could not pin down: two ways of hearing it disagree."  src/features/first-note/first-note-songs.messages.ts:130
  only at the head: "{} is sung a little out of tune."  src/features/first-note/first-note-songs.messages.ts:133
  only at the head: "{} are sung a little out of tune."  src/features/first-note/first-note-songs.messages.ts:134
  only at the head: "{} starts far from the rest of the song's notes."  src/features/first-note/first-note-songs.messages.ts:137
  only at the head: "{} start far from the rest of the song's notes."  src/features/first-note/first-note-songs.messages.ts:138
  only at the head: "Entry {} of {}: {}. Listen to the band."  src/features/first-note/first-note.messages.ts:51
  only at the head: "Entry {} of {}: {}. Listen to the band. Your line: {}"  src/features/first-note/first-note.messages.ts:56
  only at the head: "All {} found, at {}"  src/features/first-note/first-note.messages.ts:83
  only at the head: "{} of {} found, at {}"  src/features/first-note/first-note.messages.ts:85

Static strings the other side builds with values. Name the pin test that covers each one in the pull request:
  only at the fork: "1 song ready"  src/features/first-note/FirstNoteSongs.tsx:110  (the head builds it: "{} song ready")
  only at the fork: ". The words show"  src/features/first-note/FirstNoteSongs.tsx:170  (the head builds it: "Songs: {}. The words show")
  only at the fork: "starts with no clear note: the voice slides, rasps or wavers into it."  src/features/first-note/first-note-left-out.ts:78  (the head builds it: "{} starts with no clear note: the voice slides, rasps or wavers into it.")
  only at the fork: "start with no clear note: the voice slides, rasps or wavers into it."  src/features/first-note/first-note-left-out.ts:79  (the head builds it: "{} start with no clear note: the voice slides, rasps or wavers into it.")
  only at the fork: "settles on its note too late after the voice comes in."  src/features/first-note/first-note-left-out.ts:82  (the head builds it: "{} settles on its note too late after the voice comes in.")
  only at the fork: "settle on their note too late after the voice comes in."  src/features/first-note/first-note-left-out.ts:83  (the head builds it: "{} settle on their note too late after the voice comes in.")
  only at the fork: "has a first note we could not pin down: two ways of hearing it disagree."  src/features/first-note/first-note-left-out.ts:86  (the head builds it: "{} has a first note we could not pin down: two ways of hearing it disagree.")
  only at the fork: "have a first note we could not pin down: two ways of hearing it disagree."  src/features/first-note/first-note-left-out.ts:87  (the head builds it: "{} have a first note we could not pin down: two ways of hearing it disagree.")
  only at the fork: "is sung a little out of tune."  src/features/first-note/first-note-left-out.ts:89  (the head builds it: "{} is sung a little out of tune.")
  only at the fork: "are sung a little out of tune."  src/features/first-note/first-note-left-out.ts:89  (the head builds it: "{} are sung a little out of tune.")
  only at the fork: "starts far from the rest of the song's notes."  src/features/first-note/first-note-left-out.ts:91  (the head builds it: "{} starts far from the rest of the song's notes.")
  only at the fork: "start far from the rest of the song's notes."  src/features/first-note/first-note-left-out.ts:92  (the head builds it: "{} start far from the rest of the song's notes.")
  only at the fork: "none is a clear place to come in"  src/features/first-note/first-note-left-out.ts:123  (the head builds it: "Of its {}, none is a clear place to come in. A song needs at least {}.")
  only at the head: "Your voice stays on this phone."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:87  (the fork built it: "Your voice stays on {}.")
  only at the head: "Your voice stays on this iPad."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:88  (the fork built it: "Your voice stays on {}.")
  only at the head: "Your voice stays on this tablet."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:89  (the fork built it: "Your voice stays on {}.")
  only at the head: "about two octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:131  (the fork built it: "about {} octaves")
  only at the head: "about three octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:132  (the fork built it: "about {} octaves")
  only at the head: "about four octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:133  (the fork built it: "about {} octaves")
  only at the head: "about five octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:134  (the fork built it: "about {} octaves")
  only at the head: "about six octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:135  (the fork built it: "about {} octaves")
  only at the head: "about seven octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:136  (the fork built it: "about {} octaves")
  only at the head: "about eight octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:137  (the fork built it: "about {} octaves")
  only at the head: "about nine octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:138  (the fork built it: "about {} octaves")
  only at the head: "about ten octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:139  (the fork built it: "about {} octaves")
  only at the head: "about two and a half octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:145  (the fork built it: "about {} and a half octaves")
  only at the head: "about three and a half octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:146  (the fork built it: "about {} and a half octaves")
  only at the head: "about four and a half octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:147  (the fork built it: "about {} and a half octaves")
  only at the head: "about five and a half octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:148  (the fork built it: "about {} and a half octaves")
  only at the head: "about six and a half octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:149  (the fork built it: "about {} and a half octaves")
  only at the head: "about seven and a half octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:150  (the fork built it: "about {} and a half octaves")
  only at the head: "about eight and a half octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:151  (the fork built it: "about {} and a half octaves")
  only at the head: "about nine and a half octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:152  (the fork built it: "about {} and a half octaves")
  only at the head: "about ten and a half octaves"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:153  (the fork built it: "about {} and a half octaves")
  only at the head: "You're a bass"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:163  (the fork built it: "You're {} {}")
  only at the head: "You're a bass-baritone"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:164  (the fork built it: "You're {} {}")
  only at the head: "You're a baritone"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:165  (the fork built it: "You're {} {}")
  only at the head: "You're a tenor"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:166  (the fork built it: "You're {} {}")
  only at the head: "You're an alto"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:167  (the fork built it: "You're {} {}")
  only at the head: "You're a mezzo-soprano"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:168  (the fork built it: "You're {} {}")
  only at the head: "You're a soprano"  apps/mercurypitch/src/onboarding/onboarding.messages.ts:169  (the fork built it: "You're {} {}")
  only at the head: "All none. Clean."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:220  (the fork built it: "All {}. Clean.")
  only at the head: "All one. Clean."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:221  (the fork built it: "All {}. Clean.")
  only at the head: "All two. Clean."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:222  (the fork built it: "All {}. Clean.")
  only at the head: "All three. Clean."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:223  (the fork built it: "All {}. Clean.")
  only at the head: "All four. Clean."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:224  (the fork built it: "All {}. Clean.")
  only at the head: "All five. Clean."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:225  (the fork built it: "All {}. Clean.")
  only at the head: "All six. Clean."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:226  (the fork built it: "All {}. Clean.")
  only at the head: "All seven. Clean."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:227  (the fork built it: "All {}. Clean.")
  only at the head: "All eight. Clean."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:228  (the fork built it: "All {}. Clean.")
  only at the head: "All nine. Clean."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:229  (the fork built it: "All {}. Clean.")
  only at the head: "All ten. Clean."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:230  (the fork built it: "All {}. Clean.")
  only at the head: "Good start. Some notes sat flat. Sing them a little higher."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:245  (the fork built it: "Good start. Some notes sat flat. Sing them {}higher.")
  only at the head: "Good start. Some notes sat flat. Sing them higher."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:246  (the fork built it: "Good start. Some notes sat flat. Sing them {}higher.")
  only at the head: "Good start. Some notes sat sharp. Sing them a little lower."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:248  (the fork built it: "Good start. Some notes sat sharp. Sing them {}lower.")
  only at the head: "Good start. Some notes sat sharp. Sing them lower."  apps/mercurypitch/src/onboarding/onboarding.messages.ts:249  (the fork built it: "Good start. Some notes sat sharp. Sing them {}lower.")
  only at the head: "Left out: too long for this phone to read"  src/features/first-note/first-note-songs.messages.ts:84  (the fork built it: "Left out: too long for {} to read")
  only at the head: "Left out: too long for this iPad to read"  src/features/first-note/first-note-songs.messages.ts:85  (the fork built it: "Left out: too long for {} to read")
  only at the head: "Left out: too long for this tablet to read"  src/features/first-note/first-note-songs.messages.ts:86  (the fork built it: "Left out: too long for {} to read")

Strings written a different number of times (one message read in several places is one string):
  "How First note works": 3 at the fork, 1 at the head
  "Songs": 2 at the fork, 1 at the head
  "Show the words": 2 at the fork, 1 at the head
  "I'll play a song and stop the band where the singer comes in. Sing their first note.": 2 at the fork, 1 at the head

i18n-english-diff: the static English held.
```

The different counts are the same sentence written once instead of several times: the help label and title, the sheet's heading, the words toggle, and Merc's opening line, which `intro-stop` and the Warm-up's `routine-stop` now share as `introStop` (both play the same recording, as before).

### Each listed string and its pin test

Onboarding, in `apps/mercurypitch/src/onboarding/onboarding-english.dom.test.ts`:

| Strings | Pin test |
| --- | --- |
| "Good start. Some notes sat flat/sharp. Sing them {}higher/lower." and the head's four sentences with and without "a little" | "says each band and trend in its own words, a hair or more off" |
| "All {}. Clean." and the head's "All none..." to "All ten. Clean." | "says all of them in words, up to ten, and in digits past it" (also pins "All 11. Clean.", "All 12. Clean.") |
| "Your voice stays on {}." and the head's phone, iPad, tablet sentences | "names a phone, an iPad or a tablet" |
| "That's a {}." / "That's an {}." | "takes "a" or "an" by how its letter is said, with the sharp sign" |
| "{}. That's your range today." / "{} to {}. That's your range today." | "names its two notes, as Merc says it" |
| "about {} octaves", "about {} and a half octaves" and the head's static spans | "says how wide it is in octaves, in words up to ten and digits past it" |
| "{} to {} · {}" | "says what the two pins mean, and the reveal puts both on one line" |
| "You're {} {}" and the head's seven voice types | "heads the card with every voice type the Mirror names, or the voice" |
| "My range is {}." / "My range is {} to {}." | "shares the twin, or the range with the sharp sign" |

First note, in `src/features/first-note/first-note-english.test.tsx` and `src/features/first-note/FirstNoteRoom.test.tsx` ("says it in English, word for word"):

| Strings | Pin test |
| --- | --- |
| "Your line: {}", "Entry {} of {}: {}. Listen to the band.{}" and the head's two Entry sentences | FirstNoteRoom: "says the band, the turn and a landing in the live region", "says the band with the words of the line, when the singer has them shown", "names the mic for each phase of a run" |
| "{} of {} on the note. {}. {}" | FirstNoteRoom: "says a run of six at its result: the count, the notes found and the line", "says a run with misses at its result, at Learning", "counts the entries on the note at a result with misses, on the card and by song" |
| "All {} found, at {}", "{} of {} found, at {}" | first-note-english: "says the notes found, all or some, and at which level" |
| "Songs: {}{}. Reading {}: {}%", the head's four "Songs: ..." sentences, ". The words show" | FirstNoteRoom: "names the songs on the pill, the words and a read in progress" |
| "1 song ready", "{} song ready" | first-note-english: "says what each choice holds, the songs ready counted" |
| "Left out: only {} clear {}, it needs {}", the head's entry and entries sentences, "{} entry" | first-note-english: "says what a song of the singer's own is, under its name" |
| "Left out: too long for {} to read" and the head's phone, iPad, tablet sentences | first-note-english: "names the device in hand for a song too long to read" |
| "only {} {} a clear place to come in", "Of its {}, {}. A song needs at least {}.", "none is a clear place to come in", "{} line(s)", the head's three "Of its {}..." sentences | first-note-english: "heads it with the lines looked at and the places found, one and more" |
| "{} {} straight after the line before...", the fork's static reason fragments, the head's ten reason sentences | first-note-english: "counts each reason, one and more, and says what works best" |
| "{}Pick a song from Files", "{}Our servers take the voice out", "{}Come in on its first note, here", "{}Sing your own songs" | first-note-english: "says what a song of your own is, step by step, and the way to one" (pins the whole text of each line, step numbers included) |

## Changed tests (`git diff origin/main -- '*.test.*'`)

Numstat (`logs/final/test-diff-numstat.txt`): 11 test files have only added lines. One changed:

- `apps/mercurypitch/scripts/bundle-languages.test.mjs` (+8 -3, in `5ea87a1b3`): the test "pass in the repository today, which has no Cloud messages module yet" is about the repository's own state, which this move changes on purpose. It is now "pass in the repository today, First note's Cloud messages filed under Cloud's switch". It expects `[{ file: 'src/features/first-note/first-note-songs.cloud.messages.ts', id: 'i18n:first-note-songs-cloud' }]` and the label "(1 surface in *.cloud.messages.ts)", where it had expected `[]` and "(0 surfaces ...)". No English assertion changed.

Per commit, after the pins: `ab26a30ae` adds `onboarding.messages.test.ts`. `5ea87a1b3` adds `first-note.messages.test.ts` and makes the repo-state change above. `630e7fed4` adds `merc-lines.test.ts`. `a8bb3a2c1` adds 18, 66, 16 and 74 lines to the four component tests, with nothing removed.

## Merc: his English recording, the bubble in the app's language

- The room kit already found a recording by the line's id (`FIRST_SPOKEN` in `merc-spoken.ts`, `speakingLines` in `room-kit/merc-speech.ts`). The old line tables held English `text`, so a translated line had nowhere to come from.
- `merc-lines.ts` now builds each line as `line(id, () => FIRST_NOTE_MERC.<key>)`, where `text` is a getter read each time the line is picked. The id never changes, so the same English recording is found in every language. The `{note}` lines are read with `{ note: '{note}' }`, which leaves the field for the room kit's `fillLine` to fill as before. `routine-stop` reads the same `introStop` message as `intro-stop`.
- Docs: `room-kit/merc-speech.ts` now says his recordings are English and a line's id is the same in every language. Its rule now reads "What he says is the line the bubble shows: in English, whatever language the bubble shows it in." `room-kit/room-lines.ts` documents `MercLine.id` and `text` the same way, and so does the header of `merc-spoken.ts`.
- `src/features/first-note/merc-lines.test.ts` (5 tests) uses a fake running clock and decoder, plus a Spanish fixture catalog (`introStop`, `allOn` and `missedWas: 'Era {note}. Escúchala, y luego cómo entra quien canta.'`, typed `satisfies Partial<Translation<FirstNoteMercMessages>>`):
  1. "in English, shows the line he says and plays his recording of it" (`intro-stop` and `all-on`: what the bubble shows, what is read and played, which ids are said)
  2. "in another language, shows the translation while his English recording of the same line plays"
  3. "fills the note into a translated line he has no recording of, and stays quiet" (E3 filled into the Spanish line, nothing read)
  4. "reads a line in English where its translation is missing, and still plays his recording of it" (`resultNone` falls back to English and plays `none-learning`)
  5. "reads its words each time, and keeps its id, so its recording, in every language" (pseudo-language: ids unchanged, every text marked, the `{note}` lines are `missed-was`, `missed-listen` and `silent-sing`, English again afterwards)
- Against the old `merc-lines.ts`, tests 2, 3 and 5 fail and 1 and 4 pass (`logs/merc-test-on-base-lines.log`).
- His sung notes, the "ooh" demonstrations and the recordings themselves are untouched.

## Gates

All of these ran on the final tree, `0b41863d5`, which the rebase left unchanged.

| Gate | Exit | Result | Log |
| --- | --- | --- | --- |
| root `pnpm check` | 0 | no file changed; the warnings are in files this branch does not touch | `logs/final/root-pnpm-check.log` |
| root `pnpm run metrics:check` | 0 | "No regressions against docs/agent/code-metrics.baseline.json." | `logs/final/metrics-check.log` |
| root `pnpm run test:scripts` | 0 | 391 pass | `logs/final/test-scripts.log` |
| root `npx vitest related --run <the 42 changed files>` | 0 | 62 files, 869 tests | `logs/final/vitest-related.log`, list in `logs/final/changed-files.txt` |
| `node scripts/gen-agent-index.mjs --check` | 0 | "docs/agent/INDEX.md is up to date." | `logs/final/agent-index-check.log` |
| app `pnpm check` | 0 | tsc, eslint, prettier | `logs/final/app-pnpm-check.log` |
| app `npx vitest run` (whole suite) | 0 | 274 files, 2955 tests | `logs/final/app-vitest-run.log` |
| checkCatalogs sweeps, root (`src/lib/i18n/catalogs.test.ts`, `catalog-rules.test.ts`) | 0 | 2 files, 18 tests | `logs/final/catalogs-sweep-root.log` |
| checkCatalogs sweep, app (`apps/mercurypitch/src/i18n-catalogs.test.ts`) | 0 | 4 tests | `logs/final/catalogs-sweep-app.log` |
| `node scripts/i18n-english-diff.mjs origin/main HEAD` | 0 | "the static English held" | `logs/final/english-diff-final.log` |
| `pnpm pr:validate` | 0 | index up to date, 41 files formatted, 36 linted, no whitespace errors | `logs/final/pr-validate.log` |
| `git fetch origin main && git rebase origin/main` | 0 | up to date | `logs/final/rebase.log` |
| native builds and asserts | 0 each | see Builds | `logs/final/after-*-{build,assert}.log` |
| web `pnpm run build:e2e` | **1** | Vite's bundle is written, then the Glassworks staging step stops on a Git LFS pointer; the same on base | `logs/final/web-build-e2e.log`, `logs/base/web-build-e2e.log` |
| build:e2e's seven asserts, run one by one on the bundle Vite wrote | 0 each | piano night, drum night, **first-paint budgets** ("52 documents weighed, 38139 KB of JavaScript and 10238 KB of CSS"), no portable console, Glassworks listing, draft lessons, experimental features | `logs/final/web-asserts-after.log` |
| first-paint table, before and after | identical | `--report` on both bundles, 52 rows the same | `logs/base/first-paint-report-base.txt`, `logs/final/first-paint-report-after.txt` |

About build:e2e: `tools/glass-game-assets.ts` copies 255 Glassworks files from `apps/beside-cue/public/games/` after the bundle is written. In this container, 52 of them are Git LFS pointers (215 MB once pulled), and the local LFS store is empty. CI hydrates them from its Actions cache (`.github/actions/lfs-pull`). I did not pull them: LFS bandwidth is billed per byte, and the repository says the organization's budget has run out before. Where the assets are present, `pnpm run build:e2e` is the command to run. Nothing on this branch touches those files or the plugin.

## Builds, asserts and chunk lists

Each build ran as the PR Gate runs it, with the same environment for the build and its assert (`tools/build-native.sh`, `tools/build-rest.sh`):

| Build | Shape line | Steps, all exit 0 |
| --- | --- | --- |
| store contents (`after-store`) | store contents, dev worker, KARAOKE_IMPORT=on; Languages: en, en-XA | build, assert |
| all contents (`MERCURYPITCH_CONTENTS=all`) | all contents; Languages: en, es, en-XA | build, assert ("offers es, being translated: a catalog for 0 of its 9 surfaces, not yet for i18n:duration-words, i18n:first-note, ... i18n:onboarding (+1 more)") |
| without Cloud (`MERCURYPITCH_OFF=KARAOKE_IMPORT`) | store contents less KARAOKE_IMPORT | build, `cap sync android`, assert on dist and the Android assets ("says none of Cloud's words (35 words, 25 in English, 125694 strings read)"), `assert-native-plugins.mjs` |
| Android store binary (production worker, platform android, mock purchases off, test store off) | Portable console out; Languages: en | build, `cap sync android`, assert on dist and Android assets ("cannot show the pseudo-language, as its languages say"), `assert-no-portable-console.mjs --store-binary` on both |
| iOS store binary (same, platform ios) | Portable console out; Languages: en | build, assert, `assert-no-portable-console.mjs --store-binary` |

The assert now prints "Cloud's messages are filed under KARAOKE_IMPORT in KARAOKE_STAGE_2 (1 surface in *.cloud.messages.ts)". The builds with Cloud also print "carries the Sing exercises and the Warm-up with the Karaoke import and Mercury Pitch Cloud (1 piece, PREMIUM_EXERCISES=on and KARAOKE_IMPORT=on)". The build without Cloud prints "carries no the Sing exercises and the Warm-up with the Karaoke import and Mercury Pitch Cloud, as PREMIUM_EXERCISES=on and KARAOKE_IMPORT=off says", in the assert's existing wording.

Where each surface lands (every build with Cloud, and the one without):

- `i18n:onboarding` and `i18n:onboarding-skip-ask`: the `onboarding-copy` chunk
- `i18n:first-note`, `-help`, `-demo` and `-merc`: the `FirstNoteScreen` chunk
- `i18n:first-note-songs`: the `first-note-own-songs` chunk
- `i18n:first-note-songs-cloud`: the `FirstNoteScreen` chunk in every build with Cloud, and in no file of the build without it. "Our servers take the voice out" and "Split a song in the Karaoke room first" are absent from that build too.

Chunk lists, before and after:

- Store contents (`logs/final/store-chunks-compare.txt`, lists in `logs/base/base-store-chunks.txt` and `logs/final/after-store-chunks.txt`): 273 files before and after, none added or removed. 9 changed size, +6,955 bytes in all: FirstNoteScreen +2,488, onboarding-copy +2,510, first-note-own-songs +1,896, index +89, first-note-controller-contract -21 (lost "Your turn"), NativeOnboarding -12, SyncTransferChip +5, ear-entry +5, shared-voiceprint -5.
- Without Cloud (`logs/final/nocloud-chunks-compare.txt`, lists in `logs/base/base-nocloud-chunks.txt` and `logs/final/after-nocloud-chunks.txt`): 269 files before and after, none added or removed. 8 changed size, +6,671 bytes: FirstNoteScreen +2,212, onboarding-copy +2,510, first-note-own-songs +1,896, index +97, first-note-controller-contract -21, NativeOnboarding -12, CoachLayer -6, lip-roll-store -5.
- Literals (`tools/literals-diff.mjs`; `logs/final/store-literals-small.txt`, `nocloud-literals-small.txt`): in the chunks that changed by a few bytes, no string changed. `index` changed only the build stamp (`14f609519` to `0b41863d5`) and gained `"select"`. The contract chunk lost "Your turn", which is now a message. The three chunks that grew lost English fragments and gained whole-sentence messages, and Solid templates whose text is now inserted dynamically (`store-literals-moved.txt`, `nocloud-literals-moved.txt`; bundle-wide in `store-literals-global.txt`).
- After-only lists: `logs/final/after-all-chunks.txt` (277 files), `after-android-chunks.txt` and `after-ios-chunks.txt` (246 each).

## Screenshots

- Method: store contents bundles served with `vite preview` on 127.0.0.1 (base `bundles/base-store` on 5450, after `bundles/after-store` on 5451). Full Chromium at 390x844 (device scale 2), dark scheme, reduced motion, seeded `Math.random`, a fake microphone playing a 220 Hz A3, the console handle hidden. Every request to a host other than 127.0.0.1 was refused and counted: `api-dev.mercurypitch.com (14)` in each run, nothing else (`tools/shots.mjs`, `tools/serve.sh`). The servers are stopped.
- Before: `shots/base/*.png`. After: `shots/after/*.png`. 12 screens each.
- Compared on decoded RGB pixels (`tools/compare-shots.py`, `logs/shots-compare.log`): "12 compared, 0 different", each with its pixel hash. The 12 hashes are all different from each other, so no two screens are the same image.
- Screens: `onb-01-first-note-ask` (Merc's first ask, the mic and its promise), `onb-02-skip-ask` (the skip question), `onb-03-note-named` ("That's an A3."), `onb-04-range-ask` (Find my range while it listens, an A3 on the ladder), `onb-05-range-held-note` (the range step at rest after the second tap stopped the listening; the name is from the plan), `onb-06-line-ask` (after Skip for now: the sung line), `onb-07-mic-refused`, `onb-08-note-named-range-kept` (a range kept on this phone: See my voice), `onb-09-reveal` (bass-baritone, E2 to G4, about two octaves, the voice twin), `fn-01-room` (First note at rest), `fn-02-songs-sheet` (the Songs sheet with no song of one's own: the three steps), `fn-03-help-sheet`.
- Merc's line on each screen is identical in both runs (`shots/base/log.txt`, `shots/after/log.txt`).
- Pseudo-language from a test build: nothing at boot applies the language choice on main yet (`applyLanguageChoice` has no caller; that is the boot builder's work), so a built app cannot be switched. I copied both test bundles (they offer en, en-XA) and set the starting language in the copy to `en-XA`: one occurrence, `[gUr,Edi]=z("en")` to `z("en-XA")`. I served them on 5452 and 5453 and ran the same flows (`tools/shots-pseudo.mjs`, which finds the help button by its test id).
  - After: `shots/after-pseudo/*.png`, and the onboarding on one sheet in `shots/after-pseudo-onboarding-sheet.png`. Every moved word is marked. Merc's lines read, for example, "⟦Ţĥàţ'š àñ A3.····· ·⟧", with the note name kept. Left in English: the note names, Paul Robeson, the sung line "Open the window, let the morning in", "Open Settings" (room kit), and in First note's room the title "First note" (the shell's screen titles), "Singer" (room kit level control), "Tap the mic to start." and "See how it works" (demo kit). Nothing overflows at 390 wide. The longer text wraps in the bubbles, the sheets and the reveal headline.
  - Base: `shots/base-pseudo/*.png` is pixel-identical to the base English screenshots (`logs/shots-compare-base-vs-base-pseudo.log`): before the move, the pseudo-language changed nothing on these screens.
- In the component tests, the same walk runs in `a8bb3a2c1` with `untranslatedText`, and each leftover is named in the expectation. Room at rest: `['Level: Singer', 'Singer', 'Tap the mic to start.', 'Tap the mic to start.']`. During a run: `[]`. The turn: `['Listening. Tap to stop']`. The result: `['Level: Singer', 'Singer', 'Again', 'Done']`. Help: `['See how it works']`. Onboarding beats: `[]`. The reveal: `['Constellation portrait of Paul Robeson']`, with Paul Robeson as a name. Mic refused: `['Open Settings']`. `expectFullyTranslated` did not fit a whole screen, because every one of these screens holds some room kit or demo kit words. The skip question is the one piece with nothing left in English, and its test asserts that `untranslatedText` of the dialog is empty.

## Decisions where the brief left a choice

- The whole phase in one branch: 23 product files (15 changed, 8 new messages modules) and 208 messages, near the line of about 22 files and 220 strings. So I did not stop after onboarding and the room.
- Number words stay words. "All ten. Clean." and "about two octaves" are a `select` keyed by the count's digits up to ten, with a `plural` for counts past it ("All {n}. Clean.", "about {n} octaves"). Translators get whole sentences, and the English is unchanged.
- "a" or "an", and the device in hand, are a `select` whose cases carry placeholders (`heard: select({ a: "That's a {note}.", an: "That's an {note}." })`). That needed `bd2d7aa18`, a small extension to `copy.ts` with its own 6 tests, rather than a function leaf. No function leaf was added anywhere.
- Counts the English says the same way at every number ("Entry {index} of {n}", "{hit} of {n} notes on pitch", "All {n} found") are a `plural` with `other` alone. English stays as it was ("1 of 1 notes on pitch" included), and a language that inflects can add its forms.
- "All none. Clean." is kept. It is what the app said for a count of 0, so the English stays identical, but the line always has ten notes and it is never shown. Dropping it would change the English, so it belongs in a pull request that is allowed to.
- The help's "1.6 seconds" and "0.6 seconds" stay literal inside their sentences, as they were.
- The onboarding's sung line ("Open the window, let the morning in") is music: Merc sings it and it shows syllable by syllable. It stays as it is, as the brief says of his sung notes.
- The skip question is its own module (`i18n:onboarding-skip-ask`), because its words are the web intro's and should be translated the same way on both. `ONBOARDING_COPY` keeps its shape by copying the messages' getters and adding `skipAsk`, so the components that read it did not change.
- Cloud filing: the Cloud module is filed beside First note's own switch, `carriedWith('PREMIUM_EXERCISES', 'KARAOKE_IMPORT')`. It is read only inside `IS_NATIVE_BUILD && !KARAOKE_IMPORT ? ... : ...` branches, which fold out of the build without Cloud.
- Merc's line words are getters on the line objects, so the room kit's `LineTable` and `speakingLines` did not change.
- The English diff script now also lists static strings that the other side builds from a template (`a9ddf6a61`). Without that, a `select` case replacing "about {} octaves" would pass with no pin named.
- The extra pin (`729eca331`) went in before the moves rather than after, so "pins first, untouched by every later commit" holds for it too.

## Notes for the next move

These are in CONVENTIONS section 9 now: pin blocks whose words follow an element by their whole text; name a pin for each static string the diff lists as built on the other side; walk the moved surface in the pseudo-language in its component tests; `select` by sound or kind, with placeholders; number words as `select` plus `plural`; `plural` with `other` alone; Cloud ids beside the surface's own switch; Merc's line getter keeps its id. These are not rules:

- The words left in English that these walks name come from shared surfaces: the room kit (RoomControls "Again", "Done", "Open Settings"; the mic state "Listening. Tap to stop"; LevelControl "Level: Singer" and the level names), the demo kit (`DEMO_WORDS`: "Tap the mic to start.", "See how it works", "Skip"), the Mirror's `LegendCaricature` alt "Constellation portrait of {legend}", the shell's screen titles (`apps/mercurypitch/src/shell/ShellScreens.tsx`, "First note"), and the Keep and account-offer sheets. When those move, the leftover lists in `FirstNoteRoom.test.tsx`, `FirstNoteHelp.test.tsx`, `NativeOnboarding.dom.test.tsx` and `MicRefused.dom.test.tsx` shrink. That is an expected change to those tests, to explain in that pull request. Once they are empty, `expectFullyTranslated` fits whole screens.
- Once boot applies the language choice, pseudo screenshots can come from a test build through the Developer screen. Until then, setting the starting language in a copy of the bundle, as above, works.
- A messages module lands in the chunk of its first reader. `first-note-left-out.ts` reads First note's songs messages, so `first-note-own-songs` grew by 1.9 KB, and the Developer screen's read panel loads that chunk too. Check the chunk list for a shared chunk that grows.
- Merc's recordings are keyed by line id. If a line's English changes, its recording no longer matches the words, so re-record it or give the line a new id. A translation never needs a recording.
- Environment, for whoever runs these proofs next. The worktree's Playwright (1.60.0) expects chromium-1223, and the container has `/opt/pw-browsers/chromium-1243`, so pass `executablePath`. The headless shell's fake microphone fails with NotSupportedError, and full Chromium works. When comparing screenshots with Pillow, compare in RGB: an RGBA difference of two opaque images has alpha 0, and `getbbox` reads alpha alone, so it calls every pair identical.

## Noticed and left alone

- `pnpm run build:e2e` needs the Glassworks LFS assets (see Gates). CI has them, and this container does not.
- `docs/agent/INDEX.md`: the regenerated row for `first-note-own-songs.ts` moved up when its size changed (8.3k to 8.7k). It carries that file's own header text, which has an em dash, unchanged.
- `src/features/first-note/merc-spoken.ts`: the header's note on how the recordings were made and that they are placeholders is unchanged. Only its first sentence changed.
- Words a singer does not read were not moved: the diagnostics labels ("First note", "Onboarding"), logs and errors in the entry rules, own-song reads, the song players and the demo band and script, and the Developer screen's First note read panel.
- The level names, song titles and credits, the legends' names and the Mirror's portrait alt are other surfaces.
- Gitignored build outputs in the worktree are from the last proofs: root `dist` holds the base web build, `apps/mercurypitch/dist` holds the base build without Cloud, and the Android assets hold the Android store binary. Rebuild before using them.
