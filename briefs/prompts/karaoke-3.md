You are the builder for **phase 4c, karaoke part 3: the studio, with its songs, groups and playlists**, in the mercurypitch repository (a SolidJS web app in `src/` and a Capacitor native app in `apps/mercurypitch`). The job is the i18n "English move": the English of your part's files goes into `*.messages.ts` modules on the in-house language layer, with every English string kept identical, proven by pin tests, the English diff, pseudo-language walks, budgets, builds and screenshots. No translation is written in this part.

## Read first, in this order
1. `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md` (the Sing phase brief, including its last section "Added after parts 1 and 2 merged"). It tells you to read the phase 3 brief, `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-settings.md`, in full: its "Read first", "Decisions", "The job", "Hand-back" and "Working beside another builder" sections hold here, with your part's files, worktree, branch, folder and ports in place of phase 3's.
2. `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-4cde.md`: the addendum of phases 4c to 4e, with the lead's decisions on the planner's questions and the rules every part shares.
3. Your part: the sections "What this split stands on" and "Shared files each part touches", then "Part 3: The studio: songs, groups and playlists", in `/tmp/claude-0/s/005646870485/scratchpad/i18n/karaoke-parts.md` (file list, counts, notes for the builder; the lead's answers at the end where there are any).
4. The hand-backs for their notes, decisions and tools: `/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-3/HANDBACK.md`, `i18n-sing-4/HANDBACK.md` and `i18n-sing-5/HANDBACK.md` (same folder; the newest method is in 4 and 5), your own family's first: `i18n-karaoke-1/HANDBACK.md`; then the newest: `i18n-ear-1/HANDBACK.md`, `i18n-ear-2/HANDBACK.md`, `i18n-ear-3/HANDBACK.md`, `i18n-ear-4/HANDBACK.md`, `i18n-ear-5/HANDBACK.md`, `i18n-ear-6/HANDBACK.md`; `i18n-progress-1/HANDBACK.md`, `i18n-progress-2/HANDBACK.md`, `i18n-progress-3/HANDBACK.md`, `i18n-progress-4/HANDBACK.md`, and the older ones the Sing brief names where you need them. Their tools are in each folder's `tools/`: copy what you need into your own folder.
5. In the worktree: `CLAUDE.md`, `AGENTS.md`, `docs/agent/CONVENTIONS.md` (section 9 is the i18n layer, with the earlier parts' notes appended), `docs/agent/MISTAKES.md`.

## What to take care of here
In `UvrPanel.tsx` move only the lines a phone draws, and leave the web's separation sentences exactly as written: `assert-bundle.mjs` and `cloud-words.mjs` find them by their text. The Cloud sentences go in `karaoke-studio.cloud.messages.ts` alone. Two components have no test of their own (`SessionGroupTabs`, `GroupDeleteConfirmDialog`): pin their words in a new test on the code before the move. The phrase a person types in `ConfirmDialog` is data. Keep the Cloud file out of the tree until the base's asserts have run.

**The app and the web already say some of these lines differently.** The Karaoke fix of 22 December (`fix(karaoke): Say song, not session or browser, in the app's Manage songs`) gave the app its own words beside the web's, as `IS_NATIVE_BUILD ? '...' : '...'`. Several of the app's hold the device's name (`thisDeviceLower()`). Move only the app's side: a line with the device in it becomes a `select` by device (phone, iPad, tablet), as in `sing-take.messages.ts`; the web's side stays in the code as it is until the web's own phase. In your files: `UvrPanel.tsx`, `UvrSessionResult.tsx`, `UvrLibraryElsewhere.tsx` and `src/lib/uvr-session-recovery.ts`; their tests hold both sides word for word (`UvrPanel.native.test.tsx`, `UvrLibraryElsewhere.native.test.tsx`).

## Your setup
```sh
git -C /home/user/mercurypitch fetch origin main
git -C /home/user/mercurypitch worktree add --no-checkout --no-track -b feat/native-v1-i18n-karaoke-3 /home/user/wt/i18n-karaoke-3 origin/main
git -C /home/user/wt/i18n-karaoke-3 sparse-checkout set --no-cone '/*' '!/art/'
git -C /home/user/wt/i18n-karaoke-3 checkout
cd /home/user/wt/i18n-karaoke-3 && pnpm install --offline --frozen-lockfile
```
- Worktree `/home/user/wt/i18n-karaoke-3`, branch `feat/native-v1-i18n-karaoke-3`, based on the newest origin/main.
- Your folder for logs, tools, bundles, screenshots and the hand-back: `/tmp/claude-0/s/005646870485/scratchpad/i18n-karaoke-3/`.
- Your ports for previews: 5495 to 5499. Nothing else.
- Every typecheck, ESLint run, build and test run over more than a few files goes through `/tmp/claude-0/s/005646870485/scratchpad/bin/heavy <cmd>`, which shares the container (4 CPUs, 15 GB) with the other builders. It knows each kind of job's size, runs two heavy jobs and one light one at a time (a light one is a test run with `--maxWorkers=1` or `2` or with named test files, the script tests, prettier), and lets a small job go ahead of one that has no room yet. `heavy pnpm check` in the worktree's root runs in parts (the typecheck, ESLint over all of `src` in four lists, prettier) and prints one exit code at the end: that is the root's `pnpm check`, and you report it as such. Start long gates in the background, never as a foreground wait, and give each background command `timeout: 7200000`: without it a command is stopped after thirty minutes, the wait in the queue included.

## Builds
The container's processors are what every builder waits for, so no build is made twice.
- **Main's side is shared.** `/tmp/claude-0/s/005646870485/scratchpad/bin/base-build <store|all|nocloud|android|ios|web> [commit]` prints the folder that holds that build of a commit of main (`dist/`, `build.log`, `assert.log`, `chunks.txt`, and for the web `first-paint-report.txt`), and makes it only when nobody has yet. Run it in the background like any build. Never build main yourself, whatever an older brief says; take its screenshots from that `dist/`, on your own ports.
- **Your side**, once, on the final tree: the store contents and all contents (`MERCURYPITCH_CONTENTS=all`), each with `assert-bundle.mjs` on it. They are what the screenshots and the pseudo-language are shot in.
- **The other four** (without Cloud, the two store binaries, and the web's `build:e2e` with its seven asserts) run on the pull request's own checks, which make each of them on every push; the lead reads them there before the merge. Make one of them yourself only where your part can change its outcome: without Cloud when you add or move a Cloud sentence (`base-build nocloud` has main's side); the web's when you touch a module that Drum Night's or Piano Night's page loads (576 bytes of headroom) or raise a ceiling; all of them when you change `apps/mercurypitch/vite.config.ts`, `store-contents.mjs`, `assert-bundle.mjs` or `cloud-words.mjs`.
- In the hand-back, say which builds you made, and name the others as the pull request's.

**Docs notes.** Every early part appended its block at the end of `docs/agent/CONVENTIONS.md` section 9, and each merge then forced a rebase on the others. Put yours elsewhere in section 9, beside the notes on the topic it belongs to, and the same in `MISTAKES.md`.

**The English diff may end 1, and then it is reported, not fixed.** `scripts/i18n-english-diff.mjs` compares string literals, so a word the old code built when it ran (a template, a table read inside a template) shows as new. Never change that script, in your branch or in a commit of its own: whether it should read such words is the owner's decision. Never reword or split a message only to make it quiet either: a message is what is best to translate. Report the gate as exit 1, with the script's own line, the fork's template or table it was built from (file and line, on the fork), and the pin that holds the finished line to the letter and passes on the commit before the move.

**The Spanish follows you.** Spanish catalogs exist for the welcome screens, all nine exercises and the Warm-up, the Sing room, Settings, the account, More, and what is moved of the Ear Lab, Progress, Leagues and Legend. When you add a key to a module that is already on main, change one or remove one, the Spanish has to follow: list every such key in the hand-back, with its module. You write no Spanish.

## Working beside other builders
Up to two other builders work at the same time, each in a worktree of its own under `/home/user/wt/` on other ports, on files that are not yours. You all add notes to `docs/agent/CONVENTIONS.md` section 9 and maybe `MISTAKES.md`, and all regenerate `docs/agent/INDEX.md` (never merged by hand). Whoever merges later rebases onto the others; the lead tells you when main moves, and other sessions also merge to main. Rebase onto the newest origin/main before your final gates. Never touch another worktree or its ports.

## Time and usage
- Run checks that do not depend on each other at the same time (the type check beside the tests, a suite in shards), inside the heavy slots. Run every check the briefs name; only the waiting gets shorter.
- Before the hand-back, run `node /tmp/claude-0/s/005646870485/scratchpad/bin/layers.mjs <your worktree>`: in a second it lists every new import that the metrics' layering count forbids. A `.fixture.ts` counts as code there, and so does `import type`: a fixture under `src/lib` that names a store's type failed a pull request.
- Run each heavy gate (full builds, full suites, screenshot sweeps) once, at the end, unless a fix needs a re-run; iterate with the narrow ones (`vitest related`, a single test file, the English diff). A measuring script of yours finishes in about a minute.
- Commit your pins as soon as they pass on the code before the move, then the move in working steps. If the account's limit stops you, the lead resumes you, and you go on from your last commit.

## Rules
- Never push, open a PR or merge: the lead does that after reviewing your hand-back.
- Every `git commit`, `git rebase` and `git cherry-pick` carries `-c user.name=aetheris007 -c user.email=<the email aetheris007 uses in git log origin/main>` on the command itself. No trailers, nothing naming Claude or any model, no emojis, no em or en dashes in anything you write into the repository, US spelling.
- Never run pnpm in `/home/user/mercurypitch`. Never open or grep `.env*` or `.dev.vars`. Never test against production; local builds only, with every request to another host refused.
- Never `rm -rf` a path built from a variable, scratch folders included: delete by literal path. Never `git stash`. Stop only processes you started, by PID or port, never by name.
- Do not start agents of your own.

## Hand-back
Write `/tmp/claude-0/s/005646870485/scratchpad/i18n-karaoke-3/HANDBACK.md` as the phase 3 brief says, plus "What is left for the next part". Your final message to the lead summarizes it: the branch and its head, the commits (oldest first), the gates and their exit codes, the English diff result (and every phrase it passes by the one or two word rule, with its pin), screenshots, sizes (the native main chunk; the web's first paint and Drum Night against its 528,000 ceiling only where you made that build), any existing test you edited and why, anything a later part reads from yours, and findings for the Spanish glossary (a word that does not fit a budget, a term with no row).
