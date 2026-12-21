# Brief: move the tab bar and shell chrome's English into messages modules (phase 2, the English move, one pull request)

## Why

Each surface is translated in two pull requests: first its English moves into `*.messages.ts` modules
with every English string exactly as it was, then the translation. Phase 1 (onboarding, First note,
Merc's First note lines) is on main and set the pattern. This is phase 2: what a singer sees on every
screen, the tab bar (the rail), the More sheet, the screen titles, the rooms alley and its doors, the
notice pill, the transport and the shared control bar.

Nothing a singer sees changes, in any build. That is the whole point, and the proof is the core of
the pull request.

## Read first

1. The plan: `/tmp/claude-0/s/005646870485/scratchpad/i18n/PLAN.md`, sections 2.3 to 2.6, 3, 4.1,
   4.2, 4.3, 4.5 and 6 (phase 2's row). The files of the phase, with estimated counts:
   `/tmp/claude-0/s/005646870485/scratchpad/i18n/survey/native-files-by-phase.md`, section "2 Tab bar
   and shell chrome" (33 files; the code is the truth, and a file may have moved since). Where the
   plan disagrees with this brief, this brief wins.
2. How phase 1 did it, which this move copies:
   - its hand-back, `/tmp/claude-0/s/005646870485/scratchpad/i18n-onboarding/HANDBACK.md`, sections
     "Decisions where the brief left a choice" and "Notes for the next move";
   - on main: `docs/agent/CONVENTIONS.md` section 9, `src/lib/i18n/` (`copy.ts`, `testing.ts`,
     `catalog-rules.ts`), `apps/mercurypitch/src/onboarding/onboarding.messages.ts` and
     `onboarding-copy.ts`, `src/features/first-note/first-note-songs.cloud.messages.ts` and how
     `assert-bundle.mjs` files it, `scripts/i18n-english-diff.mjs`, `docs/agent/MISTAKES.md`.
3. Boot and the Language row (phase 0c) is on main too: `main.tsx` now loads the language before the
   first frame and draws the app again on a change, there is a Language screen, and the Developer
   screen can preview every language of a test build, the pseudo-language included. Read how
   `main.tsx` and `ShellScreens.tsx` look now before moving their words, and leave the Language
   screen's own messages as they are.
4. The list of English constructions a translator cannot follow, with file and line: section "English
   that would translate badly" of `/tmp/claude-0/s/005646870485/scratchpad/glossary-es/HANDBACK.md`.
   Fix the ones in this phase's files as part of the move, English unchanged.
5. The Spanish glossary (pull request #1542, not merged): `git show
   origin/feat/native-v1-glossary-es:docs/i18n/glossary-es.md`. Read its names and its measured
   widths. Nothing here depends on its open questions.
6. The working rules of the gates brief, which all hold here ("Set up", "How to work"):
   `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-gates.md`. Use the worktree
   `/home/user/wt/i18n-shell`, the branch `feat/native-v1-i18n-shell` and the logs folder
   `/tmp/claude-0/s/005646870485/scratchpad/i18n-shell/logs/` instead.

## Decisions (they win over the plan)

- **Note names never change** with the language: C D E F G A B with octave numbers everywhere. Leave
  every note name and every helper that builds one as it is. The plan's Do Re Mi and H are dropped.
- **Which names translate.** Translated in every language: the tabs Rooms, Progress and More; the doors
  Sing, Piano and Guitar; Merc's nine exercises; the Ear Lab's six stations; the word "Leagues". Kept
  in English in every language, and never given a grammatical ending: Mercury Pitch, Merc, Mercury
  Pitch Cloud, Mercury Sing, Mercury Index, Ear Lab, Karaoke, Legend, the league rungs (Mercling,
  Sparkwing, Skyvox, Highnova, Starcrest, Mercapex) and the venue names in
  `src/features/rooms/room-names.ts`. In this English move nothing changes on screen. A label that is a
  kept name is still a message, so the screen reads every label one way, and each module's translator
  note names which of its keys are kept names, for the catalog's `sameAsEnglish` list.
- **Merc speaks English only.** Where a line of his in these files is said aloud, keep its id, so his
  English recording plays while his bubble shows the translation, as First note's lines do.

## The job

1. **Pin tests first**, in their own commits, before any copy moves: for every string this phase
   moves that is built with values (templates, plurals made in code, the ternaries in
   `more-lines.ts`, a/an, ordinals, joins), a test that renders or calls it with sample values and
   asserts the exact English. They must pass against the code before the move and stay untouched by
   every later commit.
2. **Move** each surface's English into `<surface>.messages.ts` modules with `defineCopy`, and Cloud-only
   copy into `<surface>.cloud.messages.ts`, read only inside the `KARAOKE_IMPORT` branch and filed as
   CONVENTIONS section 9 says. Whole sentences, not fragments; English plurals built in code become
   `plural` messages; a/an and number words become `select` (cases may hold placeholders now) or
   `select` plus `plural`, as phase 1 did; a function leaf only as the last resort, with its own test.
   Never read copy at module scope. Accessible names (`aria-label`, `title`, `alt`) move with the
   visible words. The English that results must be identical, string for string.
3. **Budgets.** Every key shown in a tight slot (each rail label, each More sheet row, each pushed
   screen title, the alley's door labels, chips, the notice pill, the transport and control bar
   buttons) gets a character budget in `defineCopy`'s options: the longest text that fits that slot at
   390 px in its font, counted as written. Measure each slot in a store-contents build at 390 x 844,
   write down how each budget was reached (slot width, font, the advance used), and check the
   glossary's Spanish names against them (Salas, Progreso, Más, Canto, Piano, Guitarra, Ligas). A
   Spanish name that does not fit is a finding for the hand-back, not something to fix here.
4. **Proof**:
   - `node scripts/i18n-english-diff.mjs origin/main HEAD` exits 0, its output quoted in the
     hand-back, and every string it lists (built with values, or built on the other side) named with
     its pin test;
   - no existing English assertion edited (`git diff origin/main -- '*.test.*'` shows only added
     tests, or say exactly why one changed);
   - `checkCatalogs` sweeps green in both projects;
   - the store build, the all-contents build, the build without Cloud and both store binaries with
     `assert-bundle.mjs`; the chunk list before and after, and a word on any shared chunk that grows;
   - screenshots at 390 x 844 before and after, pixel-identical: the rail on each tab, the More sheet,
     the alley with its doors, each pushed screen's title bar, the notice pill and the transport, from
     a store-contents build served locally (vite preview on a port from 5450 to 5459, every request to
     another host refused);
   - the same screens in the pseudo-language from a test build, switched on the Developer screen, to
     show nothing in this phase is still hard-coded; `expectFullyTranslated` in the moved surfaces'
     component tests where it fits, and each word left in English named where it does not.
5. **Every gate** of the gates brief, all exit 0, on the final tree after
   `git fetch origin main && git rebase origin/main`.
6. **Notes for the next move**: what worked, what the layer was missing, any trap, in the hand-back
   and, if it is a rule, in `docs/agent/CONVENTIONS.md` section 9 or `docs/agent/MISTAKES.md`.

`apps/mercurypitch/src/shell/run-shell-store.ts` sits at exactly 800 lines, the size ratchet's limit.
Moving its words must not leave it longer; if it would, move a self-contained piece out first, as the
gates brief says, rather than updating the baseline.

If the phase turns out much larger than about 33 files or 240 strings, move the rail, the More sheet,
the screen titles and the alley first, write down what is left, and stop there rather than make one
huge pull request.

## Hand-back

Write `/tmp/claude-0/s/005646870485/scratchpad/i18n-shell/HANDBACK.md`: what moved, file by file; the
pin tests; the English diff output; the budgets and how each was measured; every gate with its exit
code; the build proofs and chunk lists; the screenshots; decisions where this brief left a choice;
notes for the next move; anything noticed and left alone. Then reply with the branch, the commits and
a five-line summary.
