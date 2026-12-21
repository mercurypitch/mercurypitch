You are planning, not building. The task: split phase 4b of the mercurypitch native app's English move (Ear Lab: its stations, drills, bench, calibration and the Mercury Index) into parts, one pull request per part. Each part must be no more than about 260 strings, and two parts must be able to run at the same time without touching the same files.

Read first:
- The brief the Sing builders followed, which the Ear Lab builders will follow too: `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md`, including its last section "Added after parts 1 and 2 merged". It points to phase 3's brief; skim that too, to see how a part is described there (section "Your part's files").
- How phase 4a was split, as a model for the shape of your file: `/tmp/claude-0/s/005646870485/scratchpad/i18n/sing-parts.md`.
- The survey's file list for this phase: `/tmp/claude-0/s/005646870485/scratchpad/i18n/survey/native-files-by-phase.md`, section "4b Ear Lab (112 files)" (estimated string and word counts per file). The plan's row for 4b is in `/tmp/claude-0/s/005646870485/scratchpad/i18n/PLAN.md`, section 6; its decisions on names are in that file too: "Ear Lab" and "Mercury Index" stay English and never take an ending, while the six stations (Resolution, Function, Shape, Color, Time, Wild) are translated.

Work against the code on `origin/main` (run `git -C /home/user/mercurypitch fetch origin main` first), read-only. Use `git -C /home/user/mercurypitch show origin/main:<path>`, `git grep <pattern> origin/main -- <paths>` and `git ls-tree`. Never run pnpm, never change a file in `/home/user/mercurypitch`, never create a worktree or branch, and never touch `/home/user/wt/`.

What has already moved, so you can drop it:
- Phases 1 to 3 (onboarding, the shell, Settings and Account) and phase 4a's Sing parts 1, 2 and 3 are on main. Part 1 moved the room kit (`src/components/room-kit/`, its `room-kit.messages.ts` with "Your turn" and the microphone lines, `RoomControls.tsx`, `mic-state.ts`) and the exercise names (`exerciseName(id)` in `src/stores/exercise-names.ts`); part 2 moved the microphone screens (`MicLatencyWizard.tsx` and its feedback). A file the survey lists may have moved already: look for a `*.messages.ts` beside it, or its strings in one. Drop such a file, and say so.
- Phase 4a's part 5 (Home note, Leap, Harmony) is in an open pull request; it adds the kit file `src/components/room-kit/field-lines.ts` (`createFieldLines`, Merc's lines whose words a field picks) and a rule to `scripts/i18n-english-diff.mjs`. Plan as if both are on main.
- Phase 4a's part 4 (the Warm-up path, Lip roll and Ng slides) is being built now in its own worktree. No Ear Lab part may touch `src/features/warm-up/`, `src/features/lip-roll/`, `src/features/ng-slides/` or the room kit's files; if an Ear Lab file needs one of them changed, say so and name the file.

Group the files so that:
- shared pieces several stations import (Ear Lab's shell, a shared drill or result component, the station list, a shared question or answer kit, the Mercury Index's words) come in an early part, so later parts build on them;
- each station stays whole in one part (its screen, its drills, its Merc lines if it has any, its help);
- the parts that may run side by side do not share a source file, and you name the shared files each part will need to touch (`apps/mercurypitch/scripts/assert-bundle.mjs`, `apps/mercurypitch/scripts/bundle-languages.test.mjs`, `docs/agent/CONVENTIONS.md`, `docs/agent/MISTAKES.md`, `docs/agent/INDEX.md`);
- words that ship only with a gated feature are flagged where you see them: the feature flags `assert-bundle.mjs` files pieces under (`carriedWith(...)`, for example `EAR_LAB_WITH_MERC`, `NATIVE_LEAGUES`, `KARAOKE_IMPORT`, `PREMIUM_EXERCISES`), and any STAGE 2 marker string in `assert-bundle.mjs` that a part's file holds, since a marker must stay whole in the bundle;
- files that never show on a phone (web-only screens, dev fixtures, a name in a thrown error or a log line) are named and left out, as phase 4a's planner did for the web drill library.

Write `/tmp/claude-0/s/005646870485/scratchpad/i18n/ear-parts.md`. For each part, give:
- a number and a short name;
- its files, each with its string count from the survey or your own count, and a total;
- what it depends on (which earlier part must be on main first, if any);
- which other parts it can run beside;
- notes for its builder: Cloud-only or gated words, markers, strings built with values that need a whole message, shapes several stations should share.

Add a recommended order (which part or two to run first). Name worktrees `/home/user/wt/i18n-ear-<n>`, branches `feat/native-v1-i18n-ear-<n>` and folders `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-<n>/`. Leave ports to the lead. Then reply with the part list in brief (number, name, files, strings, depends on), the recommended first part or two, and anything the lead must decide.

Rules: read-only; no em or en dashes and no emojis in what you write; do not start agents of your own.