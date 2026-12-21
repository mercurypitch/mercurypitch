# Brief: move the onboarding's English into messages modules (phase 1, the English move, one pull request)

## Why

Each surface is translated in two pull requests: first its English moves into `*.messages.ts` modules
with every English string exactly as it was, then the translation. This is the first move, for what a
singer meets first: onboarding, the First note room with Merc's lines, and the First note songs. It
sets the pattern every later move copies, so do it carefully and write down what the next move should
know.

Nothing a singer sees changes, in any build. That is the whole point, and the proof is the core of
the pull request.

## Read first

1. The plan: `/tmp/claude-0/s/005646870485/scratchpad/i18n/PLAN.md`, sections 2.3 to 2.6, 2.10, 4.1,
   4.2, 4.5, 6 (phase 1's row). The files of the phase, from the survey:
   `/tmp/claude-0/s/005646870485/scratchpad/i18n/survey/native-files-by-phase.md` and
   `/tmp/claude-0/s/005646870485/scratchpad/i18n/survey/native-by-phase.md` (counts are estimates; the
   code is the truth). Where the plan disagrees with this brief, this brief wins.
2. On main: `src/lib/i18n/` (`copy.ts`, `testing.ts`, `catalog-rules.ts`), the first moved surface
   `apps/mercurypitch/src/shell/duration-words.messages.ts` and how `duration-words.ts` reads it,
   `docs/agent/CONVENTIONS.md` section 9 (how a surface moves its copy and how to run each gate),
   `scripts/i18n-english-diff.mjs`, `docs/agent/MISTAKES.md`.
3. The list of English constructions a translator cannot follow, with file and line (fragments glued
   into sentences, English plurals built in code, a/an chosen in code, ordinals, one word for two
   things): section "English that would translate badly" of
   `/tmp/claude-0/s/005646870485/scratchpad/glossary-es/HANDBACK.md`. Fix those in this phase's files
   as part of the move, English unchanged. The Spanish glossary itself (pull request #1542,
   `docs/i18n/glossary-es.md` on `feat/native-v1-glossary-es`) is not merged yet; nothing here depends
   on it.
4. The working rules of the gates brief, which all hold here ("Set up", "How to work"):
   `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-gates.md`. Use the worktree
   `/home/user/wt/i18n-onboarding`, the branch `feat/native-v1-i18n-onboarding` and the logs folder
   `/tmp/claude-0/s/005646870485/scratchpad/i18n-onboarding/logs/` instead.

## Decisions (they win over the plan)

- **Merc speaks English only; his bubble shows the line in the app's language, like a subtitle.** Today
  `merc-speech.ts` ties what he says to what the bubble shows, and a line with no recording stays
  silent. Change the lookup so his recording is found from the line's English (or its message key),
  whatever language the bubble shows: in English nothing changes; in another language the bubble
  shows the translation while his English recording of the same line plays. Test both, with a
  fixture catalog for the second. His sung notes and "ooh" demonstrations are music and are not
  touched.
- **Note names never change** with the language: leave every note name, octave number and helper that
  builds them as it is.
- Names kept in English (Mercury Pitch, Merc, Mercury Pitch Cloud, Mercury Sing, Mercury Index, Ear Lab,
  Karaoke, Legend, the league rungs, venue names) stay as they are in the English; nothing to do
  beyond keeping them whole inside sentences.

## The job

1. **Pin tests first**, in their own commit, before any copy moves: for every string this phase
   moves that is built with values (templates, plurals made in code, a/an, ordinals, joins), a test
   that renders or calls it with sample values and asserts the exact English. They must pass on the
   base and stay untouched by every later commit.
2. **Move** each surface's English into `<surface>.messages.ts` modules with `defineCopy` (and
   `<surface>.cloud.messages.ts` for Cloud-only copy, such as the First note songs' Cloud strings, read
   only inside the `KARAOKE_IMPORT` branch and filed as `docs/agent/CONVENTIONS.md` section 9 says).
   Whole sentences, not fragments; English plurals built in code become `plural` messages; a/an and
   ordinals become what the layer offers (`select`, `ordinal`) or, as the last resort, a function
   leaf with its own test. Never read copy at module scope. The English that results must be
   identical, string for string.
3. **Merc's lookup** as decided above.
4. **Proof**:
   - `node scripts/i18n-english-diff.mjs origin/main HEAD` exits 0, with its output quoted in the
     hand-back, and every string it lists as built with values named with its pin test;
   - no existing English assertion edited (`git diff origin/main -- '*.test.*'` shows only added
     tests, or say exactly why one changed);
   - `checkCatalogs` sweep green in both projects;
   - the store build and both store binaries with `assert-bundle.mjs`, the build without Cloud
     included; the chunk list before and after;
   - screenshots at 390 x 844 of onboarding's screens and the First note room, before and after,
     identical, from a store-contents build served locally (vite preview on a port from 5450 to 5459,
     every request to another host refused);
   - the same screens in the pseudo-language from a test build, to show nothing in this phase is
     still hard-coded (`expectFullyTranslated` in the moved surfaces' component tests where it fits).
5. **Every gate** of the gates brief, all exit 0, on the final tree after
   `git fetch origin main && git rebase origin/main`.
6. **Notes for the next move**: what worked, what the layer was missing, any trap, in the hand-back
   and, if it is a rule, in `docs/agent/CONVENTIONS.md` section 9 or `docs/agent/MISTAKES.md`.

If the phase turns out much larger than about 22 files or 220 strings, move onboarding and the First
note room first, write down what is left, and stop there rather than make one huge pull request.

## Hand-back

Write `/tmp/claude-0/s/005646870485/scratchpad/i18n-onboarding/HANDBACK.md`: what moved, file by
file; the pin tests; the English diff output; the Merc lookup change and its tests; every gate with
its exit code; the build proofs and chunk lists; the screenshots; decisions where this brief left a
choice; notes for the next move; anything noticed and left alone. Then reply with the branch, the
commits and a five-line summary.
