# Phase 4b: the Ear Lab's English move (addendum to the Sing brief)

The Ear Lab builders follow `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md` (and
the phase 3 brief it points to) in full. This file adds what is particular to the Ear Lab: the
lead's decisions on the planner's questions, and the rules every Ear Lab part shares. The parts, their
files and their notes are in `/tmp/claude-0/s/005646870485/scratchpad/i18n/ear-parts.md`; the code
is the truth where they differ.

## The lead's decisions (19 Dec)

1. **The older bench stays English.** No shipped build draws it (`EAR_LAB_WITH_MERC` is on in every
   column of `store-contents.mjs` and on the web), so part 9 is not built in this phase. A part whose
   file holds words only the older bench or a folded branch draws leaves them in place and lists them
   in its hand-back.
2. **Solfege syllables stay data, like note names** (decision D2: note names are universal). They are
   not moved into messages. A line that glues a syllable into a sentence takes it as a value, as a
   note name is taken. Whether a language may use its own syllables (Spanish says "si" for "ti") is a
   question for the owner in the translation phase, not for this move.
3. **Coined names are one message each** (Hairline, Beat Hunt, The Grid, The Pull, the Desk,
   Calibration and the rest, the instruments' names too). Their translator note says: "A drill's
   coined name. The glossary says whether a language translates it or keeps it." Whether they are
   translated is the owner's call in the translation phase. "Ear Lab" and "Mercury Index" stay
   English and never take an ending (decision D3); the six stations (Resolution, Function, Shape,
   Color, Time, Wild) are translated.
4. **Keycap names drawn on screen are messages** ("Space", "Backspace" where a keycap shows its name).
   Translator note: "The key's name as keyboards in your language print it." A `StageKey` id or any
   other key name the code matches on is not copy and stays as it is.
5. **Part 3's Cloud lines go in one `.cloud.messages.ts` outside `merc/`**, filed under
   `carriedWith('KARAOKE_IMPORT')` in `apps/mercurypitch/scripts/assert-bundle.mjs`, as Sing part 1
   did for the ear rooms' Premium tag; `bundle-languages.test.mjs` gains one surface. Read Sing part
   1's MISTAKES entry first: keep a new Cloud messages file out of the tree until the base's asserts
   have run.
6. **A gated messages module that does not fold may go on the native side-effect-free list**
   (`KARAOKE_STAGE_2` in `apps/mercurypitch/vite.config.ts`), with a comment naming its switch, as
   `more-community.messages.ts` is for `NATIVE_COMMUNITY`. Only after a build with the switch off
   shows the module still carried; in a commit of its own; and the STAGE 2 marker check must prove
   the words gone from that build. Say so in the hand-back.
7. **Part 1 widens the em dash sweep** in `src/tests/visible-copy-em-dash.test.ts` from
   `src/lib/ear/desk.ts` to the folder `src/lib/ear`, in a commit of its own. If the wider sweep finds
   an em dash in a string, keep the file entry, and report it.

## Rules every Ear Lab part shares

- **Ids start `i18n:ear-`.** The plain ids `i18n:echo`, `i18n:leap`, `i18n:home-note` and their
  `-merc` forms belong to Sing's rooms, and `i18n:ear-rooms-cloud` is taken.
- **The Ear Lab's Leap and Echo drills are not Sing's rooms**: never read their names through
  `exerciseName(id)`.
- **Merc speaks English only** (decision D4): his lines keep their ids and recordings; only the words
  on screen are messages.
- **Numbers keep their code formatting** until phase 6; the number words ("one" to "fifteen") follow
  the shape part 1 settles and writes in CONVENTIONS.
- **`src/features/ear-lab/merc/fold.test.ts`** reads the line `StageRoom | undefined =
  EAR_LAB_WITH_MERC ?` in five drill files: keep that line's text as it is. The test is no part's to
  edit.
- Under vitest the switch is off: sweep in the `.room.test.tsx` style, with the switch mocked on.
- `scripts/i18n-english-diff.mjs` and `src/lib/i18n` change only in a commit of their own, after
  telling the lead. Main's diff tool already passes a static phrase of one or two words that a string
  on the other side holds whole, as words, not beside a slot; name the pin behind each phrase it lists
  that way.
- **A file a Node harness loads** (the store screenshots' `apps/mercurypitch/shots/fixtures.ts`, a script under
  `scripts/`) runs without Vite, where `import.meta.env` does not exist. Ear Lab part 2 guards the layer for that
  and lists the shots suite in `scripts/playwright-list.test.mjs`. If a file of yours is loaded that way, run that
  test before and after your move. Never write `import.meta.env?.VITE_...`: with the key undefined, as on the
  web, it does not fold, and the branch it guards ships.
