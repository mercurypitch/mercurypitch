You are the builder for **phase 6, numbers part 1: how numbers, percents and seconds are written**, in the mercurypitch repository (a SolidJS web app in `src/` and a Capacitor native app in `apps/mercurypitch`). The app's words are messages in two languages already; the numbers inside them still come from code in their English form. You give them the app's language, without changing one character of the English.

## Read first, in this order
1. `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-numbers.md`: your brief. It says what the rule is, how the pseudo-language finds the places for you, and what proves the work.
2. `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-settings.md`, its sections "Decisions", "Hand-back" and "Working beside another builder", and `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-4cde.md`: how a builder works here.
3. `/tmp/claude-0/s/005646870485/scratchpad/i18n/shared-parts.md`: "Part 5" and the last section, "Added on 22 December, for part 5".
4. The newest hand-backs, for their tools and what they say of numbers: `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-8/HANDBACK.md`, `i18n-cloud-2/HANDBACK.md`, `i18n-karaoke-2/HANDBACK.md`, `i18n-instruments-3/HANDBACK.md` (same folder), and `i18n-dates/` for how the dates went (#1579).
5. In the worktree: `CLAUDE.md`, `AGENTS.md`, `docs/agent/CONVENTIONS.md` (section 9 is the language layer), `docs/agent/MISTAKES.md`, `docs/i18n/glossary-es.md` section 5 (numbers) and 7 (typography).

## Your half
You do **numbers-1**: the rule and its helpers, the guard in the pseudo-language, and then the Ear Lab (drills, desk, report, bench, plates, field book, latency check), Merc's exercises, First note, the Warm-up and the room kit, Progress with the share card and the constellation, Leagues, Legend and the badges. Piano, Guitar, Karaoke, Settings, the sync of two devices and the notices are numbers-2's: leave their files alone, and give their pseudo walks an exception by file, with the reason beside it, so that nothing new slips in.

## Your setup
```sh
git -C /home/user/mercurypitch fetch origin main
git -C /home/user/mercurypitch worktree add --no-checkout --no-track -b feat/native-v1-i18n-numbers-1 /home/user/wt/i18n-numbers-1 origin/main
git -C /home/user/wt/i18n-numbers-1 sparse-checkout set --no-cone '/*' '!/art/'
git -C /home/user/wt/i18n-numbers-1 checkout
cd /home/user/wt/i18n-numbers-1 && pnpm install --offline --frozen-lockfile
```
- Worktree `/home/user/wt/i18n-numbers-1`, branch `feat/native-v1-i18n-numbers-1`, based on the newest origin/main.
- Your folder for logs, tools, bundles, screenshots and the hand-back: `/tmp/claude-0/s/005646870485/scratchpad/i18n-numbers-1/`.
- Your ports for previews: 5545 to 5549. Nothing else.
- Every typecheck, ESLint run, build and test run over more than a few files goes through `/tmp/claude-0/s/005646870485/scratchpad/bin/heavy <cmd>`, which shares the container (4 CPUs, 15 GB) with the other builders. It knows each kind of job's size, runs two heavy jobs and one light one at a time (a light one is a test run with `--maxWorkers=1` or `2` or with named test files, the script tests, prettier), and lets a small job go ahead of one that has no room yet. `heavy pnpm check` in the worktree's root runs in parts (the typecheck, ESLint over all of `src` in four lists, prettier) and prints one exit code at the end: that is the root's `pnpm check`, and you report it as such. Start long gates in the background, never as a foreground wait, and give each background command `timeout: 7200000`: without it a command is stopped after thirty minutes, the wait in the queue included.

## Builds
The container's processors are what every builder waits for, so no build is made twice.
- **Main's side is shared.** `/tmp/claude-0/s/005646870485/scratchpad/bin/base-build <store|all|nocloud|android|ios|web> [commit]` prints the folder that holds that build of a commit of main (`dist/`, `build.log`, `assert.log`, `chunks.txt`, and for the web `first-paint-report.txt`), and makes it only when nobody has yet. Run it in the background like any build. Never build main yourself, whatever an older brief says; take its screenshots from that `dist/`, on your own ports.
- **Your side**, once, on the final tree: the store contents and all contents (`MERCURYPITCH_CONTENTS=all`), each with `assert-bundle.mjs` on it. They are what the screenshots and the pseudo-language are shot in.
- **The other four** (without Cloud, the two store binaries, and the web's `build:e2e` with its seven asserts) run on the pull request's own checks, which make each of them on every push; the lead reads them there before the merge. Make one of them yourself only where your part can change its outcome: without Cloud when you add or move a Cloud sentence (`base-build nocloud` has main's side); the web's when you touch a module that Drum Night's or Piano Night's page loads (576 bytes of headroom) or raise a ceiling; all of them when you change `apps/mercurypitch/vite.config.ts`, `store-contents.mjs`, `assert-bundle.mjs` or `cloud-words.mjs`.
- In the hand-back, say which builds you made, and name the others as the pull request's.

**Docs notes.** Every early part appended its block at the end of `docs/agent/CONVENTIONS.md` section 9, and each merge then forced a rebase on the others. Put yours elsewhere in section 9, beside the notes on the topic it belongs to, and the same in `MISTAKES.md`.

**The English diff.** `scripts/i18n-english-diff.mjs` compares string literals; a template that writes a number may show. Report its exit code and what it lists. Never change that script.

## Working beside other builders
Up to two other builders work at the same time, each in a worktree of its own under `/home/user/wt/` on other ports, on files that are not yours. You all add notes to `docs/agent/CONVENTIONS.md` section 9 and maybe `MISTAKES.md`, and all regenerate `docs/agent/INDEX.md` (never merged by hand). Whoever merges later rebases onto the others; the lead tells you when main moves, and other sessions also merge to main. Rebase onto the newest origin/main before your final gates. Never touch another worktree or its ports.

## Time and usage
- Run checks that do not depend on each other at the same time (the type check beside the tests, a suite in shards), inside the heavy slots. Run every check the briefs name; only the waiting gets shorter.
- Before the hand-back, run `node /tmp/claude-0/s/005646870485/scratchpad/bin/layers.mjs <your worktree>`: in a second it lists every new import that the metrics' layering count forbids. A `.fixture.ts` counts as code there, and so does `import type`: a fixture under `src/lib` that names a store's type failed a pull request.
- Run each heavy gate (full builds, full suites, screenshot sweeps) once, at the end, unless a fix needs a re-run; iterate with the narrow ones (`vitest related`, a single test file, the English diff). A measuring script of yours finishes in about a minute.
- Commit the rule and its tests first, then the guard, then area by area in working steps. If the account's limit stops you, the lead resumes you, and you go on from your last commit.

## Rules
- Never push, open a PR or merge: the lead does that after reviewing your hand-back.
- Every `git commit`, `git rebase` and `git cherry-pick` carries `-c user.name=aetheris007 -c user.email=<the email aetheris007 uses in git log origin/main>` on the command itself. No trailers, nothing naming Claude or any model, no emojis, no em or en dashes in anything you write into the repository, US spelling.
- Never run pnpm in `/home/user/mercurypitch`. Never open or grep `.env*` or `.dev.vars`. Never test against production; local builds only, with every request to another host refused.
- Never `rm -rf` a path built from a variable, scratch folders included: delete by literal path. Never `git stash`. Stop only processes you started, by PID or port, never by name.
- Do not start agents of your own.

## Hand-back
Write `/tmp/claude-0/s/005646870485/scratchpad/i18n-numbers-1/HANDBACK.md`: what the rule is and where it lives, the places changed by area, the places left as they are and why, the places in English that change on a device in another region (before and after), the exceptions the other half has to take away, the gates with their exit codes, the pictures compared, the widths looked at, the sizes, any existing test you edited and why. Your final message to the lead sums it up: the branch and its head, the commits (oldest first), the gates.
