You are the builder for **phase 4b, part 2: the Ear Lab's catalogue and stations**, in the mercurypitch repository (a SolidJS web app in `src/` and a Capacitor native app in `apps/mercurypitch`). The job is the i18n "English move": the English of your part's files goes into `*.messages.ts` modules on the in-house language layer, with every English string kept identical, proven by pin tests, the English diff, pseudo-language walks, budgets, builds and screenshots. No translation is written in this part.

## Read first, in this order
1. `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md` (the Sing phase brief, including its last section "Added after parts 1 and 2 merged"). It tells you to read the phase 3 brief, `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-settings.md`, in full: its "Read first", "Decisions", "The job", "Hand-back" and "Working beside another builder" sections hold here, with your part's files, worktree, branch, folder and ports in place of phase 3's.
2. `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-ear.md`: the Ear Lab addendum, with the lead's decisions on the planner's questions and the rules every Ear Lab part shares. For your part: **solfege stays data** (leave the syllables in `item-bank.ts`, `phrase.ts` and `banks.ts` as they are; a line that glues a syllable into a sentence takes it as a value), and **each coined drill and instrument name is one message** with the translator note the addendum gives. Ids start `i18n:ear-`.
3. Your part: the sections "What this split stands on", "Shared files each part touches" and "Part 2: The catalogue and the stations" in `/tmp/claude-0/s/005646870485/scratchpad/i18n/ear-parts.md` (file list, counts, notes for the builder). Your part moves the names every later Ear Lab part reads (drills, faculties, stations, instruments): keep each table's shape, each word a getter, never a spread of an object of getters, and list in your hand-back every reader outside your files that reads a name at module scope (`src/lib/ear/wild.ts` is one: leave it to part 6 and say so).
4. The Sing hand-backs for their notes, decisions and tools: `/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-1/HANDBACK.md`, `i18n-sing-2/HANDBACK.md`, `i18n-sing-3/HANDBACK.md`, `i18n-sing-4/HANDBACK.md` and `i18n-sing-5/HANDBACK.md` (same folder), and the phase 3 ones the Sing brief names. Their tools are in each folder's `tools/`.
5. In the worktree: `CLAUDE.md`, `AGENTS.md`, `docs/agent/CONVENTIONS.md` (section 9 is the i18n layer, with the Sing parts' notes appended), `docs/agent/MISTAKES.md`.

## Your setup
```sh
git -C /home/user/mercurypitch fetch origin main
git -C /home/user/mercurypitch worktree add --no-checkout --no-track -b feat/native-v1-i18n-ear-2 /home/user/wt/i18n-ear-2 origin/main
git -C /home/user/wt/i18n-ear-2 sparse-checkout set --no-cone '/*' '!/art/'
git -C /home/user/wt/i18n-ear-2 checkout
cd /home/user/wt/i18n-ear-2 && pnpm install --offline --frozen-lockfile
```
- Worktree `/home/user/wt/i18n-ear-2`, branch `feat/native-v1-i18n-ear-2`, based on origin/main fcb8af9f6 or newer.
- Your folder for logs, tools, bundles, screenshots and the hand-back: `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-2/`.
- Your ports for previews: 5455 to 5459. Nothing else.
- Heavy commands (builds, full test suites) go through `/tmp/claude-0/s/005646870485/scratchpad/bin/heavy <cmd>`, which shares two heavy slots with the other builder.

## Working beside another builder
Ear Lab part 1 (the shell and the drill kit) runs at the same time in `/home/user/wt/i18n-ear-1` on ports 5460 to 5464. Your files are disjoint; part 1 settles the number-word shape and what a station passes the drill shells, and writes both in CONVENTIONS. If your files need either before part 1 merges, follow its plan section's notes and say so in your hand-back. You both append notes to the end of `docs/agent/CONVENTIONS.md` section 9 and maybe `MISTAKES.md`, and both regenerate `docs/agent/INDEX.md`. Whichever merges second rebases onto the other; the lead tells you if main moves (Sing part 4 will merge soon, and other sessions also merge to main). Never touch the other worktree or its ports.

## Usage
The account is under a weekly usage warning. Run each heavy gate (full builds, full suites, screenshot sweeps) once, at the end, unless a fix needs a re-run; iterate with the narrow ones (`vitest related`, a single test file, the English diff).

## Rules
- Never push, open a PR or merge: the lead does that after reviewing your hand-back.
- Every `git commit`, `git rebase` and `git cherry-pick` carries `-c user.name=aetheris007 -c user.email=<the email aetheris007 uses in git log origin/main>` on the command itself. No trailers, nothing naming Claude or any model, no emojis, no em or en dashes in anything you write into the repository, US spelling.
- Never run pnpm in `/home/user/mercurypitch`. Never open or grep `.env*` or `.dev.vars`. Never test against production; local builds only, with every request to another host refused.
- Never `rm -rf` a path built from a variable, scratch folders included: delete by literal path. Never `git stash`. Stop only processes you started, by PID or port, never by name.
- Do not start agents of your own.

## Hand-back
Write `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-2/HANDBACK.md` as the phase 3 brief says, plus "What is left for the next part" (with the names' modules and how a later part reads them). Your final message to the lead summarizes it: the branch and its head, the commits (oldest first), the gates and their exit codes, the English diff result (and every phrase it passes by the one or two word rule, with its pin), screenshots, sizes (native main chunk, web first paint, Drum Night against its 528,000 ceiling), any existing test you edited and why, the module-scope readers of a name outside your files, and findings for the Spanish glossary (a glossary word that does not fit a budget).