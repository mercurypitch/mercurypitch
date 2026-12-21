# Brief: the language layer (first i18n pull request)

## The job

Mercury Pitch will be translated into Spanish (Spain), German, French, Italian and Croatian. Nothing
of that exists yet. This first pull request adds the layer that all later translation work stands on,
and moves exactly one small piece of copy onto it: `durationInWords` in
`apps/mercurypitch/src/shell/duration-words.ts`. Singers see no change in any build. No translation is
written in this PR.

The full plan is in `/tmp/claude-0/s/005646870485/scratchpad/i18n/PLAN.md`. Read its sections 2.1 to
2.9 and 8 before you start; section 8 is this PR. That file is a private working note: never copy its
path, phase numbers or decision numbers into code, comments, commits or anything tracked. The repo is
public. Explain the layer in its own module header comments instead.

Commit locally. Do not push, do not open a pull request, do not post on GitHub: the lead reviews,
pushes and opens the PR.

## Set up

```sh
git -C /home/user/mercurypitch fetch origin main
git -C /home/user/mercurypitch worktree add --no-checkout --no-track -b feat/native-v1-i18n-layer /home/user/wt/i18n-layer origin/main
git -C /home/user/wt/i18n-layer sparse-checkout set --no-cone '/*' '!/art/'
git -C /home/user/wt/i18n-layer checkout
cd /home/user/wt/i18n-layer && pnpm install --offline --frozen-lockfile
```

Work only in that worktree. Never run pnpm in `/home/user/mercurypitch`. Another builder works in
`/home/user/wt/native-leftovers` at the same time: never touch it. Read `CLAUDE.md`, `AGENTS.md`,
`docs/agent/INDEX.md`, `docs/agent/CONVENTIONS.md` and `docs/agent/TESTING.md` first.

## What to build

As in the plan's section 8, with these points settled:

1. **Files added**: `src/lib/i18n/locale.ts`, `copy.ts`, `format.ts`, `pseudo.ts`, `testing.ts`;
   `src/stores/locale-store.ts`; `apps/mercurypitch/src/shell/duration-words.messages.ts`. Each new
   module opens with the banner header comment that `docs:index` reads. Keep `src/lib/i18n` free of
   store imports (the `lib-no-stores` rule in `.dependency-cruiser.cjs` and `scripts/code-metrics.mjs`).
2. **`durationInWords`** keeps its signature, its branches and its English exactly. All three callers
   put it after "in" ("The next cut is in 3 days", "Ends in an hour"); say so in the translator note on
   the messages module. `duration-words.test.ts`, the league line tests and the legend line tests stay
   untouched and green: they are the proof the English did not move.
3. **Markers that survive a build.** The plan has a later bundle check look for `i18n:<id>` (and
   `i18n:<id>.<lang>`) as literal strings in the built JavaScript. Make sure such a literal is present
   in the minified output: build the native store bundle and grep it for `i18n:duration-words`. A
   marker assembled at runtime (`'i18n:' + id`) does not count.
4. **No pseudo-language code in a store build.** `en-XA` is for test builds only. Reach the pseudo
   transform only behind a condition the bundler folds to false in a store build (native test builds
   are the ones with `import.meta.env.VITE_PORTABLE_CONSOLE === 'true'`; see `MoreSheet.tsx`), while
   unit tests can still exercise it. Prove it: grep the store bundle for a token only `pseudo.ts`
   carries (its accent table or the `⟦` bracket) and show it is absent, and present in a build with
   `VITE_PORTABLE_CONSOLE=true`.
5. **Bundle weight.** Report the store bundle's size before and after (the main entry chunk and the
   total). The plan expects under 4 KB minified for the layer. Say if it is more, and why.
6. **Tests** as listed in the plan's section 8, colocated with the code. Include the `@ts-expect-error`
   test that a translation missing a key fails `satisfies Translation<...>`, the plural categories for
   en, fr (0 is `one`) and hr (21 `one`, 22 `few`, 25 `other`), English ordinals 1st to 21st, and a
   `createRoot` test that a memo over a copy leaf re-runs when the language changes.
7. **Test setup**: `afterEach(resetLocaleForTests)` in `src/tests/setup.ts`, `src/tests/setup-node.ts`
   and `apps/mercurypitch/src/test-setup.ts`.
8. **Not in this PR**: loading translations, the Vite plugin and `manualChunks`, the `assert-bundle.mjs`
   check, the `__SHIPPED_LOCALES__` define, the Language row, boot changes, and any other copy moving.
   If a gate forces one of these in, stop and say why in the hand-back.

If something in the plan proves wrong when you meet the code (a type that cannot be expressed, a
Solid reactivity problem, a Rollup behavior), choose the simplest design that keeps English
identical and the store build unchanged, and explain the change in the hand-back.

## How to work

- Tests first where a test can fail first; keep the raw logs in
  `/tmp/claude-0/s/005646870485/scratchpad/i18n-layer/logs/`.
- Run memory-heavy commands (tsc, eslint, vite build, vitest over many files) through
  `/tmp/claude-0/s/005646870485/scratchpad/bin/heavy <command...>`: the container allows two at once,
  and the other builder shares those two slots.
- Gates before you hand back, all exit 0:
  - root `pnpm check`;
  - root `npx vitest run src/lib/i18n src/stores/locale-store` and
    `npx vitest related --run <every changed file>`;
  - in `apps/mercurypitch`: `pnpm check` and the whole app suite (`npx vitest run`, about 265 files);
  - `pnpm metrics:check`, `pnpm arch`, `pnpm docs:index` then `node scripts/gen-agent-index.mjs --check`,
    `pnpm pr:validate`, `pnpm test:scripts`;
  - the native store and Cloud-off builds with `assert-bundle.mjs` on each, as
    `apps/mercurypitch/package.json` and the PR Gate workflow run them.
- Never call a production or dev server. Nothing in this PR needs the network.
- Commit with the repository's identity only:
  `git -c user.name=aetheris007 -c user.email="$(git log origin/main -200 --format='%an|%ae' | grep '^aetheris007|' | head -1 | cut -d'|' -f2)" commit`.
  No `Co-Authored-By`, nothing that names Claude. Conventional commit titles, as `git log` shows.
  The planned title is `feat(i18n): the language layer, with plural messages for time left`.
- Do not open or grep `.env` files or `.dev.vars` (exclude them in every `git grep`:
  `-- ':!*.env*' ':!**/.dev.vars*'`). No bare `git stash`. No `rm -rf` with a variable. Stop only
  processes you started, by PID.

## Copy rules

No user-visible copy changes in this PR. In comments and test names: no em dashes or en dashes, US
spelling, no filler words.

## Hand-back

Write `/tmp/claude-0/s/005646870485/scratchpad/i18n-layer/HANDBACK.md`: what you built, file by file;
every place you departed from the plan and why; the marker and pseudo proofs from the builds; the
bundle sizes before and after; every gate with its exit code; anything you noticed and left alone.
Then reply with the branch, the commits, and a five-line summary.
