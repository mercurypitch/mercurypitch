## What

The layer that later translations stand on, with one small piece of copy moved onto it:

- `src/lib/i18n/`: typed messages per surface (`defineCopy`), plurals and ordinals over `Intl.PluralRules`, whole-sentence selects, English as the fallback key by key, translation catalogs that register when they load, number and date helpers, a pseudo-language for test builds, and test helpers that check a catalog against its English (keys, kinds, placeholders, plural categories, no em or en dash).
- `src/stores/locale-store.ts`: the language choice, kept on the device, following the device's language by default.
- `durationInWords` ("3 days", "an hour") now reads from `duration-words.messages.ts`, the first message module.

There is no translation, no Language row and no change at startup: every build shows English, exactly as before.

## Why

The app will be translated. Each screen's English moves into a messages module beside it, and each language then gets a file beside that. This PR adds the layer and proves it on one helper, so the moves that follow are mechanical.

## How

- A plain message is a getter and the rest are functions. Each looks up the app language when it runs, so text in JSX or in a memo follows a language change, and plain functions stay plain.
- A translation is checked with `satisfies Translation<typeof EN>`: a missing key, an extra key or the wrong kind of message fails typecheck. Placeholder names are typed from the English literal.
- A surface's id is its bundle marker (`i18n:duration-words`), spelled in full so it survives minification. `defineCopy` calls are `/* @__PURE__ */`, so a surface's messages leave a build with the surface.
- Numbers go into placeholders as plain digits, as the app prints them today. Grouping is explicit, through `formatNumber`.
- The pseudo-language is reachable only in test builds and unit tests; a store build folds it out.
- `afterEach(resetLocaleForTests)` in the three test setup files keeps one test's language from reaching the next.

## Tests

- 118 new tests for the layer and the store: plural categories for English, French and Croatian, English ordinals, fallback per key, a memo that re-runs when the language changes, and a translation missing a key failing typecheck.
- The duration, league-line and legend-line tests pass untouched, and the new `durationInWords` matches main's on 730,163 inputs.
- Root `pnpm check`, the whole root suite (3,184 files), the app's `pnpm check` and suite (266 files), `metrics:check`, the agent index check and `pr:validate` pass. The iOS store binary builds and passes `assert-bundle.mjs` and `assert-no-portable-console.mjs --store-binary`, with the marker present, no pseudo-language code, and 1.8 KB more minified JavaScript (0.6 KB gzipped) in the entry chunk.
