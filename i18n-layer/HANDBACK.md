# Hand-back: the language layer (`feat/native-v1-i18n-layer`)

- Worktree: `/home/user/wt/i18n-layer`
- Branch: `feat/native-v1-i18n-layer`, one commit on `origin/main` at `2b42f4c6c`
- Commit: `94aa335e816919896b8c49a5db0f7fa543ead384`
  `feat(i18n): The language layer, with plural messages for time left`
  (author and committer `aetheris007`, the repository's email; no attribution line)
- Not pushed. No pull request. Nothing posted.
- 19 files, +2,501 / -6. No user-visible copy changed. No dependency added.

**Second round, after the lead's review.** The first hand-back was commit
`049b04b0b` on `6ceda7782`. Since then:

1. A number in a placeholder goes in as plain digits, a count's `{n}`
   included (section 2, point 2). `durationInWords` calls
   `DURATION.days(...)` with no override.
2. The branch is rebased onto `origin/main` at `2b42f4c6c`. `INDEX.md` did not
   conflict, and `pnpm docs:index` found it up to date.
3. Still one commit, amended, same identity.
4. The gates in section 5 are this round's run on `94aa335e8`. The first
   round's run is kept under it for the gates and builds not asked for again.

No server was started in either round, so there was none to stop. The first
round's copy of this file is `HANDBACK.round1.md` beside it.

The title has a capital after the colon, as most titles on `main` do. The
brief's planned title has a small "the"; change it if you prefer that.

Raw logs: `/tmp/claude-0/s/005646870485/scratchpad/i18n-layer/logs/`.
Kept builds (JS, HTML and a size listing each):
`/tmp/claude-0/s/005646870485/scratchpad/i18n-layer/dist-<name>/`.

---

## 1. What was built, file by file

### Added

| File | Lines | What it holds |
|---|---|---|
| `src/lib/i18n/locale.ts` | 94 | `PLANNED_LOCALES` (en, es, de, fr, it, hr), `PlannedLocale`, `TranslationLocale`, `PSEUDO_LOCALE` (`en-XA`), `Locale`, `SHIPPED_LOCALES` (`['en']`), `LANGUAGE_NAMES` (endonyms), the `appLocale` signal, `setAppLocale`, `resolveLocale(tags, shipped)`, `intlTag(locale)` |
| `src/lib/i18n/copy.ts` | 470 | `defineCopy(id, english, loaders?)`, `plural`, `ordinal`, `select`, `messageKind`, `registerCatalog(key, messages)`, `loadLocale(locale)`; the types `Messages`, `Message`, `Translation<T>`, `Copy<T>`, `CopyId`, `CatalogId`, `Loaders<T>`, `CatalogModule<T>`; and three exports for the checks in `testing.ts` (`definedCopies`, `registeredCatalog`, `forgetCatalogs`) |
| `src/lib/i18n/format.ts` | 106 | `formatNumber`, `formatPercent`, `formatUnit`, `formatDate`, `formatList`, each in the app language, with formatters cached per language and shape. Nothing the app loads calls it yet, so a build drops it. |
| `src/lib/i18n/pseudo.ts` | 64 | `pseudoLocalize(text)`: every letter accented, `{name}` kept, padding of 35% and at least 2 characters in groups a line can wrap at, `⟦ ⟧` around it. Literals and functions only. |
| `src/lib/i18n/testing.ts` | 340 | `withLocale`, `resetLocaleForTests`, `checkCatalogs`, `untranslatedText`, `expectFullyTranslated`. Imports no test runner (the `not-to-dev-dep` rule). |
| `src/stores/locale-store.ts` | 64 | `languageChoice` (`'device'` or a locale, persisted under `mp_language` with a validator), `applyLanguageChoice(deviceTags, shipped?)`. No UI reads it. |
| `apps/mercurypitch/src/shell/duration-words.messages.ts` | 43 | The first message module: `days` and `hours` (plurals), `aDay`, `anHour`, `underAnHour`, under the id `i18n:duration-words`, with the translator note. No loaders. |

Tests, colocated: `locale.test.ts` (13), `copy.test.ts` (44), `format.test.ts`
(16), `pseudo.test.ts` (9), `testing.test.ts` (24), `locale-store.test.ts`
(12): 118 tests in the root suite. `duration-words.messages.test.ts` (5) in
the app suite.

Every new module opens with the banner header. `src/lib/i18n` imports no store
(`pnpm arch` names none of the new files).

### Changed

| File | Change |
|---|---|
| `apps/mercurypitch/src/shell/duration-words.ts` | `durationInWords` reads `DURATION.*`: `DURATION.days(Math.round(hours / 24))`, `DURATION.aDay`, `DURATION.hours(hours)`, `DURATION.anHour`, `DURATION.underAnHour`. Same signature, same five one-line branches, same English. Three header lines say where the words now are. |
| `src/tests/setup.ts`, `src/tests/setup-node.ts`, `apps/mercurypitch/src/test-setup.ts` | `afterEach(resetLocaleForTests)` |
| `docs/agent/INDEX.md` | Regenerated: one `i18n` row under Library subsystems, one `locale-store.ts` row under Stores |

`duration-words.test.ts`, `league-lines.test.ts` and `legend-lines.test.ts`
are untouched and pass.

### How it reads at a call site

```ts
const EN = {
  holding: 'Holding your rung',
  upTo: 'On course to move up to {rung}',
  points: plural({ one: '{n} point', other: '{n} points' }),
} as const
export type LeagueMessages = typeof EN
export const LEAGUE = /* @__PURE__ */ defineCopy('i18n:league', EN)

LEAGUE.holding          // string property (a getter)
LEAGUE.upTo({ rung })   // typed from the English literal: a wrong name fails typecheck
LEAGUE.points(120)      // "120 points"
LEAGUE.points(1250)     // "1250 points": plain digits
LEAGUE.points(1250, { n: formatNumber(1250) })   // "1,250 points"
```

A translation file: `export const MESSAGES = registerCatalog('i18n:league.es',
{ ... } satisfies Translation<LeagueMessages>)`.

---

## 2. Departures from the plan, and why

1. **The id is the marker, written in full.** `defineCopy('i18n:duration-words', EN)`
   and `registerCatalog('i18n:league.es', {...})`, where the plan has
   `defineCopy('league', ...)` and `registerCatalog('league', 'es', ...)`.
   A marker put together at run time (`'i18n:' + id`) would not be in the
   minified output as one string. The types (`` `i18n:${string}` `` and
   `` `i18n:${string}.${TranslationLocale}` ``) refuse an id without the prefix
   and a catalog key for a language that is not planned.

2. **Numbers in placeholders: plain digits by default (decided in review).**
   The plan (2.4) formats a number in a placeholder in the app language. The
   first round built that, and needed an override on the days count to keep
   "1000 days" from becoming "1,000 days". The lead decided the other way, and
   this is what the commit has now:
   - `fill` writes a number as `String(value)`, for a named placeholder and
     for a count's `{n}` alike, in every language.
   - Formatting is explicit. A caller that wants grouping passes
     `formatNumber(value)`, or `{ n: formatNumber(count) }` to a plural or an
     ordinal. The optional `n` in a count's values stays for that: the count
     still picks the form, and the value given is what prints.
   - `durationInWords` is `DURATION.days(Math.round(hours / 24))`, with no
     override and no comment about a separator.

   Why: a move PR keeps English identical with no per-call override, since
   `${count}` and `{n}` print the same digits; a year or a code in a
   placeholder is never grouped by accident; and whether counts are grouped by
   default is decided once, in the PR that moves the app to app-language
   formatting. The header of `copy.ts`, the docs of `PlaceholderValue` and
   `CountValues`, and the header of `format.ts` say so. Tests: plain digits
   in English and in German, a number the caller formatted in each, and a
   count whose printed value differs from the number that picks its form.

3. **The pseudo gate is `VITE_PORTABLE_CONSOLE === 'true' || MODE === 'test'`**,
   one module constant in `copy.ts`. The root Vitest projects do not set
   `VITE_PORTABLE_CONSOLE` (the app's does), and the layer's own tests live in
   the root suite, so the gate also opens under Vitest. Both sides are build
   constants. There is no literal `i18n:pseudo` in the code: nothing would keep
   such a string in a bundle except the code it marks. A later bundle check can
   look for `⟦` or the accent table, as the proofs below do.

4. **Messages are flat.** `Messages` is one level of keys. The plan's examples
   are flat too; nesting would have cost types and a path walk for no user yet.
   The English object must be `as const`; without it a message with a
   placeholder reads as an error type that says so.

5. **`format.ts` formats in the app language alone**, not the app language plus
   the device's region (plan 2.5). Nothing passes the device's region in yet,
   and no call site moves in this PR. It is one function to change
   (`formatter()` builds every tag) when the boot change brings the region.

6. **`checkCatalogs` is narrower than plan 4.2 and 4.4.** Built: keys, kind of
   message, placeholders in every string, form and case, plural and ordinal
   categories against `Intl.PluralRules`, select cases, text that is not empty,
   has no space at an edge, is NFC, and has no em or en dash, a list of every
   function message, and a `complete` option naming the languages every surface
   must have. Not built, because nothing can use them until a translation
   exists: `SAME_AS_ENGLISH` lists, length budgets, banned-word lists.

7. **`untranslatedText(root)` beside `expectFullyTranslated(root)`.** The first
   returns the strings found; the second throws with them. A test that calls
   only a helper has no literal `expect(`, which the metrics ratchet counts as
   a test without an assertion, so `expect(untranslatedText(root)).toEqual([])`
   is the form to use. The names allowlist is an option with an empty default.

8. **`ordinal` takes the same optional values as `plural`** (the plan has
   `(n) => string`). A superset, from sharing one reader.

9. **`SHIPPED_LOCALES` is `readonly Locale[]`**, not `['en'] as const`, so
   `resolveLocale` and `applyLanguageChoice` take another list in a test. Its
   comment says a build constant takes it over, without naming a phase.

10. **`applyLanguageChoice(deviceTags, shipped = SHIPPED_LOCALES)`**: the second
    argument is for tests. A chosen language the build does not ship falls back
    to the device's languages, then English. The key is `mp_language`, outside
    the `pitchperfect_` prefix the settings sync carries, so the choice stays on
    the device. A test pins that.

11. **`loadLocale` reports a failed catalog with one `console.warn`.** `src/lib`
    has no error handler to hand it to. It never rejects. The boot deadline and
    the wiring are not in this PR.

12. **`resetLocaleForTests` does not reset `languageChoice`.** `src/lib` may not
    import the store. `locale-store.test.ts` cleans up after itself, and nothing
    else writes the choice.

13. **English forms are picked by English rules when English stands in for a
    translation.** Found by a test: with Spanish showing and no Spanish catalog,
    the English ordinal for 2 came out "2th", because Spanish has one ordinal
    category. Not in the plan; fixed in `countReader`, with tests.

14. **A lint exception in `copy.ts`.** The four readers are returned functions
    that read a signal, which `solid/reactivity` reads as a lost subscription.
    One `eslint-disable` block around them says why (whatever calls the reader
    tracks it). The repository has 245 such exceptions. The new files add no
    lint warning.

15. **Banner headers use a colon** ("Copy: typed messages ...") where the house
    banner has an em dash, because the brief rules dashes out of comments.

16. **Sizes of the modules.** `copy.ts` is 470 lines against the plan's "about
    300", most of it types and comments; the bundle cost is below.

Nothing on the brief's "not in this PR" list came in: no translation loading
at boot, no Vite plugin or `manualChunks`, no `assert-bundle.mjs` check, no
`__SHIPPED_LOCALES__` define, no Language row, no boot change, no other copy.

---

## 3. Proofs

### English is identical

- `duration-words.test.ts`, `league-lines.test.ts` and `legend-lines.test.ts`
  pass untouched (`logs/b-app-duration-league-legend.log`, and the whole app
  suite below).
- Re-run for this round: a one-off comparison of the new `durationInWords`
  with `origin/main`'s (at `2b42f4c6c`) over
  730,163 inputs: every whole hour from 48 hours ago to 60 years ahead, every
  60 seconds across the first 50 hours, 200,000 values scattered over 50 years,
  and 14 odd ones (0, -0, NaN, both infinities, the largest numbers). 0
  differences (`logs/32-duration-old-vs-new.log`; the first round's is
  `05-`). The two temporary files are deleted.
- `duration-words.messages.test.ts` pins "999 days", "1000 days", "12345 days",
  each edge between two wordings, and NaN, a negative and `Infinity`.

### The marker survives a build, and no pseudo-language is in a store binary

This round, the iOS store binary built from `94aa335e8` with a clean tree
(`logs/build-f-binary-ios.log`, `logs/40-final-proofs-rebased.log`):

| Check | Result |
|---|---|
| Build log | "Portable console and Developer screen: out" |
| `i18n:duration-words` as one literal | once, in the entry chunk `index-CLCNd_3l.js`: `Q2=WUr("i18n:duration-words",qUr)` |
| Any other `"i18n:..."` literal | none |
| The bracket `⟦` | absent from every JS file |
| The accent table (`àƀçď...`) | absent |
| The escaped bracket (`u27e6`) | absent |
| Strings only `testing.ts` carries | absent |
| `assert-bundle.mjs` | "every check passed", exit 0 |
| `assert-no-portable-console.mjs --store-binary` | "clean, as a store binary", exit 0 |

The same build of `origin/main` at `2b42f4c6c` has no `i18n:` string at all.

The first round built all five PR Gate shapes from `049b04b0b`, the commit
before the plain-digits change and the rebase, and they were not built again
(`logs/20-final-proofs.log`):

| Build (first round) | Build log says | Marker | `⟦` and the accent table |
|---|---|---|---|
| iOS store binary | "Portable console and Developer screen: out" | 1 | absent |
| Android store binary | "... out" | 1 | absent |
| Store contents, dev worker | "... in (not a store binary)" | 1 | in the entry chunk |
| All contents | "... in (not a store binary)" | 1 | in the entry chunk |
| Store contents without Cloud | "... in (not a store binary)" | 1 | in the entry chunk |

`vite.config.ts` sets `import.meta.env.VITE_PORTABLE_CONSOLE` to `'true'` or
`'false'` itself and prints that line, so the three "in" builds are the builds
with `VITE_PORTABLE_CONSOLE=true`. In a store binary the gate folds, and the
function that would apply the pseudo-language is left as `return text`. The
gate and `pseudo.ts` did not change between the rounds.

### An unused surface's messages are dropped

A fixture outside the repository (`logs/06-treeshake-fixture.log`): two message
modules, one read and one never called, the second with plural, ordinal,
select and function messages and a Spanish loader. The production build keeps
`i18n:shake-used` and has no trace of the other: no id, no English, no
catalog. So `/* @__PURE__ */ defineCopy(...)` does what its comment says.

### What the types refuse

`copy.test.ts` has nine `@ts-expect-error` cases. With the directives taken
out, typecheck gives exactly nine errors, each the intended one
(`logs/04-type-errors-behind-expect-error.log`): a translation missing a key,
a string where a plural belongs, a key English does not have, a wrong
placeholder name, a message with placeholders read as a string, a plural call
that leaves a placeholder unfilled, a select case that does not exist, an id
without `i18n:`, a catalog key for an unplanned language.

---

## 4. Bundle sizes, before and after

The iOS store binary. Before is `origin/main` at `2b42f4c6c`; after is
`94aa335e8`; both with a clean tree. Bytes; gzip is `gzip -9` of the entry
chunk.

| | Entry chunk | Entry gzip | All JS | `dist` |
|---|---|---|---|---|
| before | 4,527,486 | 1,451,500 | 13,711,681 (184 files) | 137,775,134 (636 files) |
| after | 4,529,314 | 1,452,088 | 13,713,509 (184 files) | 137,776,962 (636 files) |
| change | **+1,828** | +588 | +1,828 | +1,828 |

The store binary grows by 1,828 bytes minified, all in the entry chunk: under
the 4 KB the plan expects. It is `locale.ts`, `copy.ts`, the messages and the
new `durationInWords`, less the old one. `format.ts` is no longer in a build:
nothing the app loads calls it since numbers stopped being formatted by
default. `loadLocale`, `registerCatalog` and the test exports are shaken out
too. No chunk was added or removed (184 JS files before and after).

For the record, the first round measured `049b04b0b` against `6ceda7782`,
with numbers formatted by default: +2,125 bytes (+692 gzip) in the iOS store
binary, and +2,743 in the store contents on the dev worker, where the extra
618 bytes are `pseudo.ts` and the branch that reaches it. The console-in
shapes were not measured again this round.

The web app is not affected: nothing it loads imports `src/lib/i18n` or
`locale-store.ts` yet (only the two test setups do), so its bundle was not
built or measured.

---

## 5. Gates

### This round, on commit `94aa335e8`, clean tree

| Gate | Exit | Log | Note |
|---|---|---|---|
| root `pnpm check` | 0 | `h2-root-check.log` | tsc, `eslint --fix`, `prettier --write`; left the tree clean; 13 warnings, none in a file of this branch. The first try was killed by the container's memory limit during `eslint --fix` (exit 137, `h-root-check.log`, typecheck had passed); it ran again alone and passed. |
| root `npx vitest run src/lib/i18n src/stores/locale-store` | 0 | `h-i18n-tests.log` | 6 files, 118 tests |
| root `npx vitest run` (the whole suite: every user of the two setup files) | 0 | `h-root-whole-suite.log` | 3,184 files, 39,288 tests passed, 1 skipped, 899 s |
| app `pnpm check` | 0 | `b-app-check.log` | tsc, eslint with no warning, prettier |
| app `npx vitest run` (the whole suite) | 0 | `b-app-suite.log` | 266 files, 2,850 tests |
| app `npx vitest run` on the duration, league-line and legend-line tests | 0 | `b-app-duration-league-legend.log` | 4 files, 27 tests; the three existing files untouched |
| old `durationInWords` against new, 730,163 inputs | 0 | `32-duration-old-vs-new.log` | 0 differences |
| root `pnpm metrics:check` | 0 | `h-metrics-check.log` | "No regressions against docs/agent/code-metrics.baseline.json" |
| root `node scripts/gen-agent-index.mjs --check` | 0 | `h-docs-index-check.log` | "docs/agent/INDEX.md is up to date" |
| root `pnpm pr:validate` | 0 | `h-pr-validate.log` | 18 changed source files: format, lint, whitespace |
| iOS store binary: `vite build` | 0 | `build-f-binary-ios.log` | "Portable console and Developer screen: out" |
| iOS store binary: `assert-bundle.mjs dist` | 0 | `assert-f-binary-ios.log` | "every check passed" |
| iOS store binary: `assert-no-portable-console.mjs dist --store-binary` | 0 | `console-f-binary-ios.log` | "clean, as a store binary" |
| iOS store binary: marker present, pseudo tokens absent | | `40-final-proofs-rebased.log` | section 3 |
| the same build of `origin/main` at `2b42f4c6c`, for the sizes | 0 | `build-base2-binary-ios.log`, `assert-base2-binary-ios.log` | built on a detached checkout, then back on the branch |

Heavy commands went through the heavy script. The tree was clean after every
step, and the branch is still one commit ahead of `origin/main`.

### First round, on commit `049b04b0b` (superseded where the table above has the gate)

| Gate | Exit | Log | Note |
|---|---|---|---|
| root `pnpm check` | 0 | `g-root-check.log` | 13 warnings, none in a file of this branch |
| root `npx vitest run src/lib/i18n src/stores/locale-store` | 0 | `g-i18n-tests.log` | 6 files, 116 tests |
| root `npx vitest related --run <the 18 changed .ts files>` | 0 | `g-vitest-related.log` | 6 files, 116 tests. See the note under the table. |
| root `npx vitest run` (the whole suite) | 0 | `21-root-whole-suite.log` | 3,183 files, 39,270 tests passed, 1 skipped |
| root `pnpm metrics:check` | 0 | `g-metrics-check.log` | |
| root `pnpm arch` | 0 | `g-arch.log` | 0 errors. Not run again this round. |
| root `pnpm docs:index` | 0 | `g-docs-index.log` | |
| root `node scripts/gen-agent-index.mjs --check` | 0 | `g-docs-index-check.log` | |
| root `pnpm pr:validate` | 0 | `g-pr-validate.log` | |
| root `pnpm test:scripts` | 0 | `g-test-scripts.log` | 362 tests. Not run again this round. |
| app `pnpm check` | 0 | `a-app-check.log` | |
| app `npx vitest run` | 0 | `a-app-suite.log` | 266 files, 2,850 tests |
| `licenses-gate.mjs` | 0 | `15-licenses-gate.log` | not asked for; the PR Gate runs it |

**`vitest related` does not follow a setup file.** Two of the changed files are
the root suite's setup files, which every root test runs under, but Vitest
4.1.6 took only the six test files that import a changed module. So that gate
says nothing about the other 3,177 files that now run
`afterEach(resetLocaleForTests)`. The whole root suite is what covers them; it
ran in both rounds.

### First round's builds, as the PR Gate's Mercury Pitch job runs them

`pnpm --filter @irchiinnuss/mercury-pitch-app exec vite build` with the job's
environment for each shape, then its asserts. All from commit `049b04b0b`,
before the plain-digits change and the rebase; only the iOS store binary was
built again this round (the table at the top of this section).
The tracked files were still clean after the two `cap sync android` runs.

| Shape | Step | Exit | Log |
|---|---|---|---|
| Store contents | build | 0 | `a-contents-build.log` |
| | `assert-bundle.mjs dist` | 0 | `a-contents-assert.log` |
| All contents (`MERCURYPITCH_CONTENTS=all`) | build | 0 | `a-all-build.log` |
| | `assert-bundle.mjs dist` | 0 | `a-all-assert.log` |
| Without Cloud (`MERCURYPITCH_OFF=KARAOKE_IMPORT`) | build | 0 | `a-cloudoff-build.log` |
| | `cap sync android` | 0 | `a-cloudoff-capsync.log` |
| | `assert-bundle.mjs dist --android-assets ...` | 0 | `a-cloudoff-assert.log` |
| | `assert-native-plugins.mjs` | 0 | `a-cloudoff-plugins.log` |
| Android store binary | build | 0 | `a-binary-android-build.log` |
| | `cap sync android` | 0 | `a-binary-android-capsync.log` |
| | `assert-bundle.mjs dist --android-assets ...` | 0 | `a-binary-android-assert.log` |
| | `assert-no-portable-console.mjs dist --store-binary` | 0 | `a-binary-android-console.log` |
| | the same on the Android copy | 0 | `a-binary-android-console-assets.log` |
| iOS store binary | build | 0 | `a-binary-ios-build.log` |
| | `assert-bundle.mjs dist` | 0 | `a-binary-ios-assert.log` |
| | `assert-no-portable-console.mjs dist --store-binary` | 0 | `a-binary-ios-console.log` |

Each `assert-bundle` log ends "every check passed".

Not run: `pnpm mercurypitch:check` and `pnpm mercurypitch:test` for the four
packages beside the app (pitch-engine, audio-io, mobile-runtime,
purchase-kit). None of them imports a changed file. The app's part of both
ran, above. No Playwright run: no page changed.

Earlier runs are in the logs too: the red run before the layer existed
(`01-red-*.log`), the first green (`02-green-*.log`), and for this round the
three tests that failed before `fill` changed (`30-red-plain-digits.log`) and
the green after (`31-green-*.log`).

---

## 6. Noticed and left alone

1. **Translators must write a `many` form for es, fr and it.** This Node (22,
   CLDR 48) gives Spanish, French and Italian the cardinal categories `one`,
   `many` and `other` (`many` covers exact millions). `checkCatalogs` holds a
   catalog to exactly the categories of the engine it runs on, so a plural in
   those three languages without `many` fails the check. A phone's older
   engine may not know `many`; the reader falls back to `other` when a form is
   not there, so nothing breaks either way. It belongs in the translator
   brief.

2. **The build reached the network once.** The first native build fetched the
   six Karaoke example stems (`.m4a`, git-ignored, sha256-pinned) from the
   public R2 bucket into the worktree's
   `apps/mercurypitch/native-only/karaoke/examples/`, as CI's cache step does.
   The brief says nothing in this PR needs the network; the build's own asset
   fetch does. No dev or production server was called.

3. **`defineCopy` does not notice a second surface with the same id.** Each
   copy object keeps its own English, so both would read correctly in English,
   but they would share one catalog key. A duplicate-id check fits
   `checkCatalogs` or the later bundle check. Not added.

4. **The first header line of `duration-words.ts` keeps its em dash.** It is
   the banner `docs:index` reads and was not mine to restyle in a move.

5. **A message read at module scope stays English** (the header of `copy.ts`
   says so). Nothing enforces it yet; the pseudo-language sweep is what will
   find one.

6. **`src/lib/i18n/testing.ts` sits in `src/lib` beside the code it tests
   with**, as the plan has it. It imports no test runner, nothing the app ships
   imports it, and none of its strings is in any of the five builds
   (`logs/20-final-proofs.log`).

7. **`Intl.ListFormat` and `Intl.NumberFormat` with `style: 'unit'`** are used
   by `format.ts` with no feature check. Both are in every engine the app
   supports (iOS 16), and no call site uses them yet.

8. **The root `pnpm check` prints 13 `solid/reactivity` warnings, all in files
   this branch does not touch.**

9. **`pnpm arch` prints 801 warnings (0 errors), none naming a new file.** The
   metrics ratchet passes, so the count did not grow.

10. **The memo tests read their memo outside its root.** A memo read
    inside `createRoot` in a test trips `solid/reactivity`; the tests return
    the memo from the root and read it after, which also lets them assert that
    the language change itself re-ran it (a run count of 2 before the read).
