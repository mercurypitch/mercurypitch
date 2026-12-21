You are the builder for **phase 4a, part 4: the warm-ups, the Warm-up path, Lip roll and Ng slides**, in the mercurypitch repository (a SolidJS web app in `src/` and a Capacitor native app in `apps/mercurypitch`). The job is the i18n "English move": the English of your part's files goes into `*.messages.ts` modules on the in-house language layer, with every English string kept identical, proven by pin tests, the English diff, pseudo-language walks, budgets, builds and screenshots. No translation is written in this part.

## Read first, in this order
1. `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md` (the phase brief, including its last section "Added after parts 1 and 2 merged"). It tells you to read the phase 3 brief, `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-settings.md`, in full: its "Read first", "Decisions", "The job", "Hand-back" and "Working beside another builder" sections hold here, with your part's files, worktree, branch, folder and ports in place of phase 3's.
2. Your part: the section "Part 4: Warm-ups: the Warm-up, Lip roll and Ng slides" in `/tmp/claude-0/s/005646870485/scratchpad/i18n/sing-parts.md` (file list, counts, notes for the builder).
3. The hand-backs the brief names (phase 3's three and parts 1 and 2's), and part 3's: `/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-3/HANDBACK.md` (Long note and Echo, merged as PR 1553 just before you start). Its tools are in `/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-3/tools/`; its build outputs are gone.
4. In the worktree: `CLAUDE.md`, `AGENTS.md`, `docs/agent/CONVENTIONS.md` (section 9 is the i18n layer, with the notes parts 1 to 3 appended), `docs/agent/MISTAKES.md`.

## Your setup
```sh
git -C /home/user/mercurypitch fetch origin main
git -C /home/user/mercurypitch worktree add --no-checkout --no-track -b feat/native-v1-i18n-sing-4 /home/user/wt/i18n-sing-4 origin/main
git -C /home/user/wt/i18n-sing-4 sparse-checkout set --no-cone '/*' '!/art/'
git -C /home/user/wt/i18n-sing-4 checkout
cd /home/user/wt/i18n-sing-4 && pnpm install --offline --frozen-lockfile
```
- Worktree `/home/user/wt/i18n-sing-4`, branch `feat/native-v1-i18n-sing-4`, based on origin/main f1f7e70a5 (Sing parts 1, 2 and 3 merged).
- Your folder for logs, tools, bundles, screenshots and the hand-back: `/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-4/`.
- Your ports for previews: 5455 to 5459. Nothing else.
- Heavy commands (builds, full test suites) go through `/tmp/claude-0/s/005646870485/scratchpad/bin/heavy <cmd>`, which shares two heavy slots with the other builder.

## Notes for this part (from the lead, on top of the plan's notes)
- **The Warm-up path builds Merc's next-room line as "Echo: ..." with the colon in code** (part 3 found it). Move it as one message with the room name and the line as arguments, so a language can order the two and choose its own punctuation; the English stays identical.
- **The whole-message plural for "near" is ready**: part 1 added `countNearText` in `src/components/room-kit/glide/glide-run.ts` (read it and its tests before you write a line). Switch `lip-run.ts` and `ng-run.ts` to it, as the plan says.
- **Lip roll and Ng slides share the glide core**: settle the shape of their messages (waves, slides, "Tops {n} of {count}", the demo cues, the result rows) once, and use it in both rooms.
- **The Cloud padlock** (`PATH_WORDS.premium` "Warm up with Premium" and `PATH_WORDS.freeUsed`, under `PREMIUM_GATE`) goes in a `.cloud.messages.ts` carried with its gate (`carriedWith`), as part 1 did for the ear rooms' Premium tag. `apps/mercurypitch/scripts/bundle-languages.test.mjs` then counts 6 surfaces, and STAGE 2's marker `'Warm up with Premium'` in `apps/mercurypitch/scripts/assert-bundle.mjs` must still pass. Read part 1's MISTAKES entry first: keep the new Cloud messages file out of the tree until the base's asserts have run.
- **Room names come from `exerciseName(id)`** (`src/stores/exercise-names.ts`, part 1's), never a second message for a room's name. The level lines are STAGE 2 markers: a marker string must stay whole in the bundle.
- The fixtures are dev only: touch them only if an import breaks.

## Working beside another builder
Part 5 (Home note, Leap and Harmony) runs at the same time in `/home/user/wt/i18n-sing-5` on ports 5460 to 5464, and will likely hand back before you. Your files are disjoint. Part 5 adds a kit file, `src/components/room-kit/field-lines.ts` (`createFieldLines`, field-dependent Merc lines as a select), and changes `scripts/i18n-english-diff.mjs` so that a static phrase of at most 2 words, held whole as words by a string on the other side, is listed and passes (3 or more words still fail unless templated). Do not write a second kit helper and do not change the diff tool: if your English diff fails only on such 1 or 2 word phrases before part 5 merges, list each with the pin test that covers it in your hand-back, and the lead will re-run the diff after rebasing you onto part 5. You both append notes to the end of `docs/agent/CONVENTIONS.md` section 9 and maybe `MISTAKES.md`, and both regenerate `docs/agent/INDEX.md`. Whichever merges second rebases onto the other; the lead tells you if main moves. Never touch the other worktree or its ports.

## Usage
The account is under a weekly usage warning. Run each heavy gate (full builds, full suites, screenshot sweeps) once, at the end, unless a fix needs a re-run; iterate with the narrow ones (`vitest related`, a single test file, the English diff).

## Rules
- Never push, open a PR or merge: the lead does that after reviewing your hand-back.
- Every `git commit`, `git rebase` and `git cherry-pick` carries `-c user.name=aetheris007 -c user.email=<the email aetheris007 uses in git log origin/main>` on the command itself. No trailers, nothing naming Claude or any model, no emojis, no em or en dashes in anything you write into the repository, US spelling.
- Never run pnpm in `/home/user/mercurypitch`. Never open or grep `.env*` or `.dev.vars`. Never test against production; local builds only, with every request to another host refused.
- Never `rm -rf` a path built from a variable, scratch folders included: delete by literal path. Never `git stash`. Stop only processes you started, by PID or port, never by name.
- Do not start agents of your own.

## Hand-back
Write `/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-4/HANDBACK.md` as the phase 3 brief says, plus "What is left for the next part". Your final message to the lead summarizes it: the branch and its head, the commits (oldest first), the gates and their exit codes, the English diff result (and any 1 or 2 word phrase waiting on part 5's rule, with its pin), screenshots, sizes (native main chunk, web first paint, Drum Night against its 528,000 ceiling), any existing test you edited and why, and findings for the Spanish glossary (a glossary word that does not fit a budget).
