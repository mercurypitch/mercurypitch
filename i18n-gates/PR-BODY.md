## Why

The language layer is on main. Next, screens move their English into `*.messages.ts` modules and then
get translated, Spanish first. Before the first move, the checks that keep that safe have to exist:

- a pull request that moves copy leaves every English string as it was;
- a translation cannot miss a key, drop a placeholder, break a plural, run over a tight slot, or slip
  a dash or a banned word past review;
- a store build carries only the languages it ships, and never a half-done one;
- no Cloud sentence reaches the build without Cloud, in any language;
- no catalog lands in a page's first paint;
- message files do not trip the file size ratchets.

Nothing a singer sees changes. The store build ships English alone, and the web stays English.

## What it adds

- **`checkCatalogs()` rules** (`src/lib/i18n/catalog-rules.ts`) and a sweep over every surface in both
  Vitest projects: banned words per language, keys allowed to read as their English
  (`sameAsEnglish`), character budgets per key (`defineCopy(..., { budgets })`), the dash rule for
  English as well as every translation, and stale keys (read in English at runtime, listed while a
  language is in progress, failing once it ships). Each rule has a failing fixture.
- **The languages each build carries**: a `LOCALES` row in `apps/mercurypitch/store-contents.mjs`
  (store `['en']`, test builds `['en', 'es']`, the pseudo-language only beside the Developer screen)
  and a `__SHIPPED_LOCALES__` define in every config, read by `src/lib/i18n/locale.ts`. Builds print
  a `Languages:` line.
- **`scripts/vite-i18n-languages.mjs`**: a catalog in a language the build does not offer loads as an
  empty module, so none of its words are in the bundle, and each language's catalogs share one
  `i18n-<lang>` chunk.
- **`assert-bundle.mjs` LANGUAGES**: from the `i18n:<id>` and `i18n:<id>.<lang>` markers, a store build
  fails on a missing catalog for a language it ships, on a catalog for a language it does not offer,
  on a catalog whose surface is not in the bundle, and on the pseudo-language. A test build lists
  the gaps of a language being translated. `*.cloud.messages.ts` modules must be filed under
  `KARAOKE_IMPORT`, and `CLOUD_WORDS_BY_LANGUAGE` finds Cloud's words in es, de, fr, it and hr.
- **First paint**: `FIRST_PAINT_FORBIDDEN_SOURCES` refuses a translation catalog.
- **Metrics**: `*.messages*.ts` files are exempt from the file size ratchets (their lines still count
  in the totals), with the reason in `docs/agent/METRICS.md`.
- **`scripts/i18n-english-diff.mjs`**: compares the English of the changed files at the fork and at
  the head, including the English leaves of every `defineCopy` object. A static string must match
  exactly, or it exits 1 naming each one; strings built with values are listed for their pin tests.
  The PR Gate does not run it yet: most pull requests change English on purpose, and nothing marks a
  pull request as a pure move. A move pull request runs it and quotes the result.
- **`docs/agent/CONVENTIONS.md` section 9**: how a surface moves its copy, the message rules, and how to
  run each gate.

## A trap found on the way

With one Spanish catalog in a test build, Rollup filed `copy.ts` and the Solid runtime into `i18n-es`,
and the entry chunk imported it statically: every launch would have loaded Spanish. The native config
now sets `onlyExplicitManualChunks` (the Rollup 5 default), and the web config names the layer's own
`i18n` chunk. `docs/agent/MISTAKES.md` records it.

## Proof

- Store build: the same 273 files and names as main; the main chunk grew by 152 bytes. Both store
  binaries report `Languages: en`, with no `i18n:pseudo`.
- Each check fails when broken on purpose: the store column set to ship Spanish with no catalog; a
  Spanish catalog in the store build with the plugin off; a Cloud sentence in a shared Spanish
  catalog in the build without Cloud; a static import of a catalog on the web; changed English
  under the diff script (a pure move passes, the same move with one capital changed fails).
- Gates, all exit 0: root `pnpm check`, `pnpm run metrics:check` (no regressions),
  `pnpm run test:scripts` (386 tests), related Vitest (137 tests), the agent index check,
  `pnpm pr:validate`; in the app, `pnpm check` and the whole suite (2,933 tests); the store build, the
  test build, the build without Cloud and both store binaries, each with `assert-bundle.mjs`; first
  paint on the web build.
