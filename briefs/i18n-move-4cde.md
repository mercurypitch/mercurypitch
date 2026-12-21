# Phases 4e, 4d and 4c: the English move of Progress, Leagues, Legend, Piano, Guitar and Karaoke (addendum to the Sing brief)

The builders of these phases follow `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md`
(and the phase 3 brief it points to) in full. This file adds what these phases share: the lead's
decisions on the planner's questions, and the rules every part holds to. The parts, their files and
their notes are in `/tmp/claude-0/s/005646870485/scratchpad/i18n/progress-parts.md` (4e),
`instruments-parts.md` (4d) and `karaoke-parts.md` (4c), same folder. Where a plan and the code
differ, the code is the truth.

## The lead's decisions (21 Dec)

1. **Badge and achievement names, their descriptions and how to earn them stay data.** They come from the
   server's tables in English. Phase 6 gives the client a table of messages by badge id. No part waits
   on it.
2. **"Voice Mirror" is a kept name**, like Mercury Sing: it stays English in every language and never
   takes an ending. One note in the module says so. The other kept names: Mercury Pitch, Merc, Mercury
   Pitch Cloud, Mercury Sing, Mercury Index, Ear Lab, Karaoke, Legend, the six league rungs, the venue
   names. "Leagues" is translated.
3. **The singers' epithets are messages** ("The King of Pop"), each with the note: "A famous singer's
   nickname. Use the one your language already has; keep it in English where it has none."
4. **A string no screen draws stays where it is.** Do not delete it, do not move it: list it in the
   hand-back, with how you know nothing draws it.
5. **General MIDI and percussion names are data** in this move, with the names a song is saved with when
   its file has none ("Drums", "Unknown Instrument", "Track {n}", "Imported MIDI"). They are stored with
   the song and matched in English.
6. **A parser's own error details stay English** ("MIDI PPQ must be greater than zero."). The sentence
   round one moves, and takes the detail as a value.
7. **What the app writes for support stays in code, in English**: the first line it puts in the contact
   form, a block a singer copies for a message to support. The owner is asked whether that holds in
   every language (question 10 of the glossary). The button and the line on screen beside it move.
8. **What is stored or sent to the server stays English**: a record's `melodyName`, an id, an enum's
   value. Translate at the place that draws it, never where it is written.
9. **`SheetMusicView`, `SheetViewToggle`, `PracticeViewToolbar` and `guitar/chord-utils.ts`** belong to
   4d now, not to phase 6. `KaraokeMoreSheet.tsx` does not move in these phases: only the web draws it.
10. **What only the web draws waits for the web's own phase** (phase 8): the web's mixer above all, about 800
    strings. Nobody moves it on the way past.
11. **The six voice names** (soprano, mezzo-soprano, alto, tenor, baritone, bass) are one small module of their
    own, `src/lib/voice-names.messages.ts`, id `i18n:voice-names`, with a function that takes the preset's id
    and gives the name. 4e part 2 and 4c part 1 both draw them: whichever is built first writes the module,
    the other reads it. It imports nothing but the layer, so the mixer never pulls the constellation in.
    `VOCAL_RANGES[...].label` in the settings store stays: the web's range test matches it in English.

## Rules every part shares

- **Keep every export and every table's shape.** A word in a table built at module scope becomes a getter.
  Never spread an object of getters: a spread reads each one once and keeps its English.
- **Whole sentences.** A noun, a unit or a fallback word glued into a sentence in code becomes a whole
  message for each case (`plural`, `select`), never a message with a word added at the end.
- **A live region** says whole messages, joined in code with ". ", each a sentence or a label of its own.
- **Numbers, dates and lists keep the code's own formatting** until phase 6; list in the hand-back what you
  found that phase 6 must change.
- **Budgets are characters as written**, placeholders counted by their names: say in the comment over
  `BUDGETS` the slot's font, its width at 390 px and what the placeholders draw, and add back what they
  count over that. Leap's module on main (`src/features/leap/leap.messages.ts`) is the model.
- **The Spanish glossary** grew on 21 Dec: read it fresh with
  `git show origin/feat/native-v1-glossary-es:docs/i18n/glossary-es.md` (after `git fetch origin
  feat/native-v1-glossary-es`). Section 4.6 lists lines that need a shorter form, so a word that is too wide
  there is not a new finding. Report a glossary word that does not fit one of your slots, and a term your
  files repeat that has no row.
- **The English diff** (`scripts/i18n-english-diff.mjs`) passes a static phrase of one or two words that a
  string on the other side holds whole, as words, not beside a slot. Name the pin behind each phrase it
  lists that way. The script and `src/lib/i18n` change only in a commit of their own, after telling the lead.
- **Tests that read your files as text**: grep `src`, `apps/mercurypitch` and `scripts` for your files' names
  before you move anything, and point such a test at the messages module (MISTAKES has the entry).
- **A gated messages module that does not fold** may go on the native side-effect-free list
  (`KARAOKE_STAGE_2` in `apps/mercurypitch/vite.config.ts`) only after a build with the switch off shows the
  module still carried, in a commit of its own, with the STAGE 2 marker check proving the words gone.
- **A file a Node harness loads** (the store screenshots' `apps/mercurypitch/shots/fixtures.ts`, a script under
  `scripts/`) runs without Vite, where `import.meta.env` does not exist. Ear Lab part 2 guards the layer for that
  and lists the shots suite in `scripts/playwright-list.test.mjs`. If a file of yours is loaded that way, run that
  test before and after your move. Never write `import.meta.env?.VITE_...`: with the key undefined, as on the
  web, it does not fold, and the branch it guards ships.

## Time

- Run checks that do not depend on each other at the same time, in one call (the type check beside the tests,
  shards of a suite), inside the two heavy slots of `bin/heavy`. Run every check the briefs name; only the
  waiting gets shorter.
- A script you write to measure or compare finishes in about a minute. Load the page once and measure many
  slots in it.
- Each heavy gate (full builds, full suites, screenshot sweeps) runs once at the end on the final tree, plus the
  base runs a comparison needs. Iterate with the narrow ones: `vitest related`, one test file, the English
  diff.
- Commit your pins as soon as they pass on the code before the move, and the rest in working steps: a stopped
  session resumes from the last commit.
