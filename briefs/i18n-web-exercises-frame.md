# Brief: the exercises' frame and the practice advice, in five languages

You translate the fourth package of the website's app into Spanish, German, French, Italian and Croatian: the menu of the exercises, the frame every drill stands in,
its results, the notices about a take, and the advice about what to practice. Their English stands in messages; no other language does. Nothing you
do shows yet, and the phone app contains none of these modules: it has Merc's rooms instead, whose words are finished.

`$S` = `/tmp/claude-0/s/005646870485/scratchpad`. The rules, the order of reading, the checks and the hand-back are those of
`$S/briefs/i18n-web-glass.md` (leave out its step 0), with the files below in place of that page. Names of pages: section 4.11 of the glossaries.

## The files (`src/`), about 150 messages, 260 texts and 1,180 words

`stores/exercise-titles` 1 (21 texts), `features/exercises/{exercise-menu 22 (76 texts), exercise-shell 43, exercise-result 19}`,
`features/exercises/rooms/web-room` 4, `features/exercises/stage/take-notice` 15, `components/exercise-pitch-tracker` 2,
`features/practice-intelligence/{practice-suggestions 24, practice-activity 6}`, `features/practice-intelligence/components/run-cards` 15.

## Read besides

- `$S/web-9/HANDBACK.md` sections 5 and 6 (near twins and tight places), `$S/finds-7/COMMIT.txt`: since #1946 one drill has one name on every list, read from
  `exercise-titles` or, for Merc's nine, from `exercise-names` (which has five languages).
- The rooms of the phone in your languages: `src/components/room-kit/room-kit.messages.<lang>.ts`, `src/features/*/…-lines.messages.<lang>.ts`, and sections 3.3, 3.6, 4.1 to 4.3
  of the glossaries. A take, a run, a best, a level, in tune, high, low, hold are settled there.

## What makes this one different

1. **The names of 21 older drills** (`exercise-titles`: "Siren / Range Explorer", "Call Response", "Long Note Practice" and the rest) are the heart of it.
   Merc's rooms cover some of the same ground under names of their own (Long note, Echo): the older drill keeps a name that tells the two apart, as in
   English. Look at each drill before you name it. A name stands in a row at 320 px, in the head of the drill beside Back and the level, and inside sentences.
2. **The level's names** (Learning, Singer, Professional) are in `src/stores/exercise-level.messages.ts` in five languages.
3. A guided drill never sounds like medical advice, and never promises a voice.
4. **The advice is built from numbers** ("your weakest notes run from G4 to C5", "3 of your last 5 runs"): every count through `plural`, every range and sign as the
   layer formats it. Note names never change (C D E F G A B with their octaves).
5. Intervals by their short names (m3, P5) are written the way a lesson in your language writes them: the glossaries' section 5 and `src/lib/ear/degree-words.ts`
   say what is settled.
6. "Hear Yourself" in `TAKE_NOTICE.keptLine` is the page's name.
7. The head of a drill holds Back, the name and the level on one line at 390 px.

## The glossaries

The new section 4.14 "The older exercises": the 21 names with the sentence each stands in, the kinds of drills, a target, a hint, a guide tone, a mode, and what the
advice calls a strength and a weakness.

## Look at it

`VITE_PAGE_LANGUAGES=app`, each language: the menu, the frame in every state of `exercise-shell.fixture.tsx`, a result, the advice on Singing and on Progress, with
`$S/web-9/tools`, at 1440, 390, 360 and 320 px.
