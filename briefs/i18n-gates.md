# Brief: the translation gates (phase 0b, one pull request)

## Why

The language layer (`src/lib/i18n/`, `src/stores/locale-store.ts`) is on main. Next, screens move
their English into `*.messages.ts` modules, then get translated, Spanish first. Before the first move,
the checks that keep this safe must exist, so that:

- a move pull request provably leaves every English string as it was;
- a translation cannot miss a key, drop a placeholder, break a plural, or slip a dash or a banned word
  past review;
- a store build carries only the languages it ships, and never a half-done one;
- no Cloud sentence reaches the build without Cloud in any language;
- catalogs never land in a first-paint chunk;
- message files do not trip the per-file size ratchet.

This pull request adds those checks and the plumbing they need. It changes nothing a singer sees: the
store column ships English only, and the web stays English.

## Read first

1. The plan, which specifies each piece: `/tmp/claude-0/s/005646870485/scratchpad/i18n/PLAN.md`,
   sections 2 (above all 2.3, 2.4, 2.9, 2.10, 2.11), 4 (4.1 to 4.5), 5.4 and 6 ("Phase 0b, the
   gates"). Section 8 describes the layer that is now on main.
2. The layer itself on main: `src/lib/i18n/*.ts` with its tests, `src/stores/locale-store.ts`,
   `apps/mercurypitch/src/shell/duration-words.messages.ts` (the first consumer).
3. `CLAUDE.md`, `AGENTS.md`, `docs/agent/INDEX.md`, `docs/agent/CONVENTIONS.md`,
   `docs/agent/TESTING.md`, `docs/agent/METRICS.md`.

**Decisions taken since the plan was written** (they win over the plan):

- **One language at a time, Spanish first.** The glossaries are not part of this pull request (the
  Spanish one is being written separately; others come later, one per language). Do not write any.
- **Note names are universal**: C D E F G A B with octave numbers in every language. No Do Re Mi, no
  H, no Note names row. The phase N in the plan is dropped. The pseudo coverage check must accept note
  names as it does today.
- **Merc speaks English only**; his bubble will show the translated line, like a subtitle. Nothing in
  this pull request depends on it, but do not build anything that assumes a silent Merc.
- **The English cleanup has landed**: shown native copy has no em or en dashes and "Mercury Pitch" is
  two words. So the dash rule in `checkCatalogs()` covers English as well as every translation (the
  plan's 4.4 said English would join once the cleanup landed).
- **The metrics exemption (D15) is taken**: `*.messages*.ts` files are exempt from the per-file size
  ratchets in `scripts/code-metrics.mjs`.

## The job

What phase 0b lists, minus the glossaries, each with tests:

1. **`scripts/i18n-english-diff.mjs`** and its `node --test` file, run by `test:scripts` (plan 4.1,
   item 2). It compares the user-visible English of the changed files at the base and the head,
   including the English leaves of every `defineCopy` object on the head side; placeholders and
   template slots normalize to `{}`; plurals contribute their forms; static strings must match exactly
   (non-zero exit otherwise), strings built with values are listed. Usable locally as
   `node scripts/i18n-english-diff.mjs <base> <head>` and in CI on a pull request. Decide whether the
   PR Gate runs it now (it would pass trivially on pull requests that move no copy) and say what you
   decided.
2. **`checkCatalogs()` tests in both Vitest projects**, the root one and the native one (plan 4.2 and
   4.4): eager-glob every `*.messages.ts`, read the registry, await every loader, check keys, leaf
   kinds, placeholders, plural and ordinal categories, select keys, text hygiene, `SAME_AS_ENGLISH`,
   function leaves listed, budgets, the dash rule (English included), banned words per language (the
   plan's seed list for es, de, fr, it, hr; the Spanish list grows from the glossary later), and the
   stale-key rule from the plan's risks if it is cheap. Use what `src/lib/i18n/testing.ts` already has;
   add only what is missing. With one English module and no translation yet, the test passes and
   proves each rule with fixtures (a fixture catalog per rule that must fail).
3. **The `__SHIPPED_LOCALES__` define** in both Vite configs and every config `src/define-parity.test.ts`
   requires, and the **`LOCALES` row** in `apps/mercurypitch/store-contents.mjs` (plan 2.11). The store
   column is `['en']`. The test-build column carries `['en', 'es']` for now (the language in progress),
   pseudo only where `DEVELOPER_AVAILABLE` is true. `resolveLocale` keeps returning only shipped
   languages; tests keep running with English only.
4. **`scripts/vite-i18n-languages.mjs`** shared by both configs (a language outside the build's list
   resolves to an empty module), and **`manualChunks`** that put each language's catalogs in one
   `i18n-<lang>` chunk (plan 2.9). Check how both configs already set `manualChunks` and extend them
   without changing any chunk that exists today: compare the chunk list and sizes of the store build
   before and after and report the difference (it should be none, or a few bytes of layer code).
5. **`assert-bundle.mjs`**: the LANGUAGES check (markers `i18n:<id>` and `i18n:<id>.<lang>`, the store
   build fails on any gap or on a marker for a language it does not ship; a test build may carry an
   in-progress language and only lists its gaps; no `i18n:pseudo` in a store build), the structural
   Cloud check for `*.cloud.messages.ts` modules, and `CLOUD_WORDS_BY_LANGUAGE` in `cloud-words.mjs`
   with the plan's seed patterns, read by the same check (plan 2.10). If the layer does not yet keep
   the `i18n:<id>` strings in the bundle, add that in the layer with a test, and confirm with a real
   store build that the marker is there.
6. **`FIRST_PAINT_FORBIDDEN_SOURCES`** in `scripts/assert-first-paint-budgets.mjs` gains the
   translation catalogs rule (plan 2.9).
7. **`scripts/code-metrics.mjs`**: exempt `*.messages*.ts` from the per-file size ratchets (D15), with
   a test, and say in `docs/agent/METRICS.md` that they are exempt and why.
8. **An i18n section in `docs/agent/CONVENTIONS.md`**: how a surface moves its copy (pin tests first,
   `defineCopy`, English identical, the English diff), whole sentences not fragments, plurals and
   selects, function leaves as the last resort, Cloud copy only in `*.cloud.messages.ts`, never read
   copy at module scope, note names never translated, names kept in English, the dash and banned-word
   rules, how to run each gate. Short, with one example. Add a line to `docs/agent/MISTAKES.md` only
   if you hit a trap worth recording.

If a piece turns out larger than the plan says or needs a decision, do the rest, write down what you
found, and stop on that piece rather than guess.

## Set up

Start only from the main that has the layer on it (`git log origin/main --oneline -5` shows "The
language layer").

```sh
git -C /home/user/mercurypitch fetch origin main
git -C /home/user/mercurypitch worktree add --no-checkout --no-track -b feat/native-v1-i18n-gates /home/user/wt/i18n-gates origin/main
git -C /home/user/wt/i18n-gates sparse-checkout set --no-cone '/*' '!/art/'
git -C /home/user/wt/i18n-gates checkout
cd /home/user/wt/i18n-gates && pnpm install --offline --frozen-lockfile
```

Work only in that worktree. Never run pnpm in `/home/user/mercurypitch`, and never touch another
worktree under `/home/user/wt/`.

## How to work

- Tests first where a test can fail first; keep raw logs in
  `/tmp/claude-0/s/005646870485/scratchpad/i18n-gates/logs/`.
- A test must assert what the code returns or reports, not only that something exists: the
  code-metrics ratchet counts tests that check presence alone, and complexity per function.
- Run memory-heavy commands (tsc, eslint, vite build, vitest over many files) through
  `/tmp/claude-0/s/005646870485/scratchpad/bin/heavy <command...>`: the container allows two at once,
  shared with others.
- Gates before you hand back, all exit 0, on the final tree after
  `git fetch origin main && git rebase origin/main` (never merge main in): root `pnpm check`; root
  `pnpm run metrics:check` (if a file crosses 800 lines, move a self-contained piece out rather than
  updating the baseline); root `pnpm run test:scripts`; root `npx vitest related --run <changed
  files>`; `node scripts/gen-agent-index.mjs --check`; in `apps/mercurypitch`, `pnpm check` and the
  whole app suite (`npx vitest run`); the store build and the build without Cloud with
  `assert-bundle.mjs` on each, as `apps/mercurypitch/package.json` and the PR Gate workflow run them;
  the web build with `scripts/assert-first-paint-budgets.mjs`; `pnpm pr:validate` if it exists.
- Prove each new check catches what it is for: break it on purpose in a scratch copy (a missing
  catalog marker, a Spanish catalog in the store build, a Cloud sentence in a shared Spanish catalog,
  a static import of a catalog, a changed English string under the diff script) and record the failing
  output, then restore.
- Never call a production or dev server. Local previews only, on a port from 5450 to 5459.
- Commit with the repository's identity only:
  `git -c user.name=aetheris007 -c user.email="$(git log origin/main -200 --format='%an|%ae' | grep '^aetheris007|' | head -1 | cut -d'|' -f2)" commit`.
  No `Co-Authored-By`, nothing that names Claude. Conventional commit titles, as `git log` shows, one
  commit per piece where that reads well.
- The repository is public: no personal names, release dates or paths outside the repository in
  commits, code, comments or docs. Do not cite the plan's file path; describe the rule itself.
- Copy rules for anything a person reads, comments and docs included: no em or en dashes; US spelling
  except "theatre"; never "calm"; no filler; never say the app uses AI.
- Do not push, open a pull request or start agents of your own. Do not open or grep `.env` files or
  `.dev.vars` (exclude them in every `git grep`: `-- ':!*.env*' ':!**/.dev.vars*'`). No bare
  `git stash`. No `rm -rf` with a variable. Stop only processes you started, by PID.

## Hand-back

Write `/tmp/claude-0/s/005646870485/scratchpad/i18n-gates/HANDBACK.md`: per piece, what you added
and why, file by file; how each check was proven to fail on purpose; the store chunk list before and
after; every gate with its exit code; what you decided where the plan left a choice; anything you
noticed and left alone. Then reply with the branch, the commits and a five-line summary.
