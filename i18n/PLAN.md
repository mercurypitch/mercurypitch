# Mercury Pitch in six languages: the plan

Survey of `origin/main` at `6ceda7782572`. Counting scripts and their raw output are in `survey/`, next to
this file.

## Summary

- **Goal.** Spanish (Spain), German, French, Italian and Croatian, the five languages the store listings
  exist in. English stays the default and the fallback. Native 1.0 surfaces first, then the web.
- **Size.** Native 1.0 shows about 6,000 to 8,000 strings and 35,000 to 43,000 words (upper count 8,291
  and 42,633): onboarding 1,595 words, shell chrome 661, Settings 3,340, the rooms about 23,700, paywall
  and Cloud 932, shared copy and errors up to 12,400. The web adds 94,000 words; its 33 lesson pages
  (68,000 words) stay English.
- **Architecture, decided: in-house, no new dependency.** Each surface's English sits in
  `<surface>.messages.ts`. `defineCopy` returns an object of the same shape that reads the current
  language and falls back to English key by key. Each translation `satisfies Translation<typeof EN>`, so
  a missing key fails typecheck. Plurals use `Intl.PluralRules`; numbers and dates use `Intl`.
  Translations load lazily, one chunk per language, before the first frame. Cloud copy lives only in
  Cloud-only message modules, so the Cloud-off build drops it in every language, and `assert-bundle.mjs`
  proves it.
- **Choosing.** The device language first ("Match this phone"), then a Language row in Settings built
  like Appearance and stored on the device. A language is offered only once complete; until then every
  device gets English.
- **Stays English.** The names (Mercury Pitch, Merc, Cloud, Mercury Sing, Mercury Index, Ear Lab, Legend,
  the league rungs), the web's voice commands, Merc's 55 recorded lines (bubble translated, voice silent),
  lesson films and pages, legal text, server messages, internal tools.
- **Safety.** Move PRs keep English identical, proven by a string diff, pin tests and the 19,877 English
  assertions left untouched. The store column ships `['en']` until a language passes the completeness
  gate and a human review, so 1.0 and every store build until then look as they do today.
- **Phases.** 0 the layer, gates and a hidden Language row; 1 onboarding; 2 tab bar and chrome; 3
  Settings; 4 rooms; 5 paywall and Cloud; 6 errors, shared copy, formatting; 7 release per language; 8
  web. Each surface is an English move PR, then a five-language PR.
- **First PR, `feat/native-v1-i18n-layer`.** Adds `src/lib/i18n/` and `src/stores/locale-store.ts`, and
  moves `durationInWords` onto plural messages with the same English. Singers see no change.
- **Owner decisions, recommended option.** Merge 0a on either side of the 1.0 tag and the rest after it.
  Do Re Mi by default in es, it and fr, H for B natural in de and hr. Translate the plain-word names,
  keep the coined ones. Merc silent in other languages for now. One native-speaking reviewer per
  language. Spanish first. The full list is in 7.2.

---

## 1. Inventory

### 1.1 How I counted

`survey/count-copy.mjs` parses every `.ts` and `.tsx` file of an archive of `origin/main` with the
TypeScript compiler. Run it as `node count-copy.mjs ../tree .`; it takes about 13 seconds.

**Which files are live.** The script walks imports from each build's entries: static imports, dynamic
imports, lazy bindings, and barrels name by name. It works out three builds: the native 1.0 store build,
the native Cloud-off build, and the web from its 41 HTML and worker entries.

**Folding.** Like Rollup, it folds the compile-time switches of `src/lib/native-build.ts` for each build.
For the native build it also folds the runtime gates that never open there: `showAdminContentStudio()`,
`whatsNew.open()`, `TOURS_AVAILABLE`, `walkthroughModalOpen()`, the Lab tab, and `activeTab()` checks for
tabs the shell cannot reach.

**What counts as a string.**
- JSX text.
- String props: copy-carrying attributes such as `aria-label`, `title`, `placeholder` and `alt`, plus
  other component props.
- Toast and status calls, and thrown errors.
- Any other literal that reads like copy: it has a letter, is not a key, path, CSS token or event name,
  and is not in a skip-list of attributes.

Template literals count as one string marked *dynamic*. A word is a whitespace-separated token.

**Other outputs.** The script also counts plural ternaries (`n === 1 ? ... : ...`), number and date
formatting calls, English literals inside test assertions, words on the `learn/` HTML pages, and dashes.

**Refining.** `survey/refine.mjs` takes out of the native rows what a singer never sees there, then sorts
the rest into this plan's phases: voice-command phrases, the web's separation UI, tours, the walkthrough,
the Developer screen, the test console, thrown invariants and canvas fonts.

**Raw output in `survey/`.**

| File | Holds |
|---|---|
| `counts.md` | All tables |
| `strings.tsv` | Every native and web string, with file, line, kind and words |
| `cloud-only.tsv` | Cloud-only strings |
| `native-files.txt` | The native file list |
| `native-by-phase.md`, `native-files-by-phase.md` | The phase tables, and every file in each phase |
| `web.tsv` | Web rows |

Set `WHY=<file>` to print the import chain that makes a file live.

### 1.2 Totals by build

| Set | Files | Strings | Words |
|---|---:|---:|---:|
| Native 1.0 bundle, everything | 1,764 | 10,643 | 60,311 |
| of which `apps/mercurypitch/src` (native-only) | 222 | 936 | 4,600 |
| of which root `src` shared into native | 1,542 | 9,707 | 55,711 |
| **Native 1.0, what a singer can see (refined)** | | **8,291** | **42,633** |
| Native Cloud-off bundle | 1,750 | | |
| Web, everything live | 3,339 | 24,559 | 147,093 |
| Web-only (not in native) | 1,945 | 15,346 | 94,091 |
| Live in no build | 185 | 724 | 8,396 |

### 1.3 Native 1.0 by kind (bundle, before refining)

| Kind | Strings |
|---|---:|
| JSX text | 1,367 |
| UI attributes (`aria-label`, `title`, `placeholder`, `alt`, ...) | 1,229 |
| Other props and JSX expressions | 698 |
| Toasts and status setters | 312 |
| Thrown errors (mostly invariants, never shown) | 376 |
| Other literals (copy tables, constants, data) | 6,661 |
| **Built with values** (template literals) | 772 |
| **Plural ternaries** | 147 |
| Already in a copy module | 851 |

### 1.4 What native 1.0 shows, by surface (the phases)

Native 1.0 shows these ten surfaces. Each one is a phase (section 6).

| Phase | Files | Strings | Words | Built with values | Toasts, status, errors | a11y attributes |
|---|---:|---:|---:|---:|---:|---:|
| 1 Onboarding | 22 | 222 | 1,595 | 36 | 0 | 10 |
| 2 Tab bar and shell chrome | 33 | 233 | 661 | 11 | 2 | 60 |
| 3 Settings and account | 50 | 604 | 3,340 | 62 | 54 | 80 |
| 4a Sing room and Merc's nine exercises | 122 | 1,092 | 6,458 | 52 | 18 | 92 |
| 4b Ear Lab | 112 | 1,316 | 6,751 | 154 | 3 | 135 |
| 4c Karaoke room | 80 | 1,100 | 4,575 | 64 | 49 | 393 |
| 4d Piano and Guitar | 38 | 758 | 2,080 | 24 | 17 | 159 |
| 4e Progress, Leagues and Legend | 41 | 830 | 3,857 | 92 | 13 | 49 |
| 5 Paywall and Cloud | 14 | 173 | 932 | 38 | 2 | 10 |
| 6 Shared, data tables and the rest | 191 | 1,963 | 12,384 | 132 | 265 | 149 |

**Largest files in each phase.** The full lists are in `survey/native-files-by-phase.md`.

| Phase | Largest files (strings) |
|---|---|
| 1 Onboarding | `onboarding-copy.ts` 79; `FirstNoteSongs.tsx` 35; first-note `merc-lines.ts` 18 |
| 2 Tab bar and shell chrome | `ShellScreens.tsx` 30; `features/tabs/constants.ts` 28; `more-lines.ts` 22; `alley-copy.ts` 19 |
| 3 Settings and account | `account-copy.ts` 69; `SyncDevicesModal` 55 |
| 6 Shared | `background-catalog.ts` 170; `path-content.ts` 86; `App.tsx` 64; `data/sessions.ts` 60; `settings-store.ts` 45 |

Phase 6 is the loosest bucket. It still holds some files that the static walk reaches but a singer rarely
or never sees on a phone: jam-store, ScaleBuilder, KeyboardShortcutOverlay, ShazamDebugPanel and the
session-archive codec. Each phase-6 PR checks its files on a device before moving them.

**Never shown natively** (taken out by `refine.mjs`, or folded):

| Not shown | Why |
|---|---|
| Voice HUD and its phrases (651 strings) | Not mounted natively |
| Tours and walkthrough (753) | `TOURS_AVAILABLE` |
| The web's separation UI (462) | Never started natively |
| Developer screen (163) and the test console (29) | Test builds only |
| What's New, admin (`#/admin`), the Lab tabs, the web header | Folded or never reached |
| `<Notifications/>` | Not mounted; notices reach the singer through the notice pill |
| Community | `NATIVE_COMMUNITY` is off in the store column |

### 1.5 Native-only, Cloud-only and web-only

**Native-only** (`apps/mercurypitch/src`): 222 files, 936 strings, 4,600 words. About a quarter of them,
253 strings, already sit in copy modules:
- `onboarding-copy.ts`, `account-copy.ts`, `tv-copy.ts`, `alley-copy.ts`, `more-lines.ts`;
- the league and legend line modules;
- `duration-words.ts`.

**Cloud-only:** 144 strings, 857 words, in the 14 files that only the Cloud build reaches.

| File | Strings |
|---|---:|
| `CloudOffer.tsx` | 43 |
| `KaraokeImport.tsx` | 22 |
| `karaoke-review-access.ts` | 10 |
| `KaraokeLibraryImports.tsx` | 9 |
| `SubscriptionTimingPanel`, `FreeTastePanel`, `ShellCloudOffer`, `CloudGroup`, `cloud-manage`, `DeleteAccountCloud`, `KaraokeSongsGroups`, `KaraokeReviewAccess`, `onboarding-offer`, `import-gate` | the rest |

More Cloud copy sits **inside `KARAOKE_IMPORT ?` branches of shared files**: `FirstNoteSongs` (7),
ear-lab `merc-lines` (3), `UvrGuide` (4), `ShazamListen` (3), `missing-song` (3), warm-up `path-view` (2),
and one or two each in `EarRoomsRow`, `MercurySingPanel`, `KaraokeLibrarySheet`, `SettingsScreen` and
native `main.tsx`. These need care, because an object literal is not tree-shaken (section 2.10).

**Web-only:** 15,346 strings, 94,091 words.

| Area | Strings | Words |
|---|---:|---:|
| Lessons kit | 3,058 | 25,245 |
| Guitar night | 2,140 | 10,768 |
| Drum night | 1,182 | 6,295 |
| Admin | 1,055 | 5,358 |
| Studio | 1,025 | 7,498 |
| Exercises (web) | 628 | |
| Voice history | 517 | |
| Piano night | 444 | |
| Jam | 263 | |
| Account (web) | 261 | |
| Plan | 239 | |
| Mirror | 227 | |
| Web onboarding | 218 | |
| Lab | 201 | |
| Glass | 145 | |
| Karaoke night | 143 | |
| Billing | 126 | |
| Flat `components/` and `lib/` | about 2,000 | |

**Static lesson pages** (`learn/**/*.html`): 33 pages, about **68,148 words**.

### 1.6 Strings built from values

**Built with values.** 772 strings in the native bundle and 1,806 on the web are template literals. Each
must become a whole sentence with named placeholders, never a sentence glued together from fragments.

**Plural ternaries.** 147 in the native bundle and 329 on the web. Every one becomes a plural message,
because Croatian needs three forms and French counts 0 as singular.

**Formatting with no language set.**
- 34 `toLocale*String()` calls with no argument (they use the device language).
- 30 calls that pass `undefined` or `'en'`.
- 23 `new Intl.*` calls, some fixed to `'en-GB'` (`HomeCheckupCard`) or `'en-US'`.
- No `Intl.PluralRules` anywhere.

**English-only helpers.**

| Helper | Where | What it does in English |
|---|---|---|
| `ordinal()` | `src/lib/league-board.ts` | "st/nd/rd/th" |
| `noteArticle()` | `src/lib/note-utils.ts` | "a C", "an A" |
| `thisDevice()`, `yourDevice()` | `src/lib/device-noun.ts` (37 files) | Paste an English noun phrase into a sentence |
| `durationInWords()` | `duration-words.ts` | "3 days", "an hour" |

The device-noun helpers break in Croatian and German, where the phrase's case depends on the sentence.

### 1.7 Tests that assert English

1,929 of 3,769 test files assert or query on English text: 19,877 literals, 9,772 of them unique.

| Area | Files | Literals |
|---|---:|---:|
| Colocated unit tests | 1,211 | 12,104 |
| e2e (Playwright) | 311 | 4,563 |
| `src/tests` | 270 | 2,042 |
| Native app tests | 137 | 1,168 |

Section 4.5 says how these keep working.

### 1.8 How far to trust the counts

**Precision.** Taken as a whole, the refined native count of 8,291 is an **upper bound**. A sample read of
the rows found most of them to be real UI text. The noise is literals that read like copy but are not:
- log and debug lines;
- developer-panel labels the refining missed;
- data such as song and melody names, which stay as they are;
- strings in phase-6 files that a phone rarely shows.

My estimate of the true shown copy is **6,000 to 8,000 strings and 35,000 to 43,000 words**. Plan with
the upper figure.

**Recall.** The counts miss:
- copy that arrives at runtime: server messages, the content of the song and Legend catalogs, and the
  Legend's challenge text;
- copy in assets: recorded voice and video.

None of those is ours to translate in the app's own files (section 3).

**Phase totals.** Trust them to about 15%, and trust the per-file lists to plan PRs. Each move PR counts
its own strings exactly, with the English diff script (section 4.1).

**Dashes.** 308 strings in the native bundle hold an em or en dash. That is English, which must not change
in a move PR; section 7 proposes a separate cleanup.

---

## 2. Architecture, decided

### 2.1 In-house layer, no new dependency

**The decision.** I extend Beside Cue's approach (`apps/beside-cue/src/i18n/`):
- an English object `as const`, with each language's object `satisfies` its shape;
- a parity test;
- endonyms for language names.

**Beside Cue's weak points, and what we do instead.**

| Beside Cue | Mercury Pitch layer |
|---|---|
| English source strings are the keys | Semantic keys, because the English copy will keep changing |
| No plurals | `plural()` over `Intl.PluralRules` |
| Every catalog loads at boot | Lazy, one chunk per language |
| A Solid context, so plain functions can't reach it | A module-level signal that plain functions such as `placeLine()` can read |

The Mercury Pitch codebase already keeps copy in plain modules that are read at call time, so the layer
fits what is there.

**Libraries considered.** None is clearly better, so the library question goes to the owner as decision
D1, with "no" recommended.

| Library | What it gives | Why not here |
|---|---|---|
| `@solid-primitives/i18n` | About 1 KB: nested dictionaries, `{{ }}` templates, a translator over a signal | No plurals, no formatting, no loading. We would still build everything below. |
| i18next | Plurals, namespaces, a loading backend | About 40 KB. String keys, typed only through a declaration file. Namespaces load by name at runtime, so a Cloud namespace stays in the Cloud-off build unless we add our own folding. |
| FormatJS / ICU MessageFormat, or Lingui | The ICU plural and select syntax that translation vendors and their tools read | A parser at runtime (15 to 20 KB) or a compile step in the Vite and Solid pipeline. It helps only if human translators work in a TMS. |

If the owner later wants a TMS:
- our `plural()` and `select()` map one to one onto ICU `plural` and `select`;
- an export and import script can write ICU JSON or XLIFF without changing the runtime.

### 2.2 Files and names

**The layer itself.**

| File | Holds | Size |
|---|---|---|
| `src/lib/i18n/locale.ts` | `Locale` (`'en' \| 'es' \| 'de' \| 'fr' \| 'it' \| 'hr' \| 'en-XA'`), `PLANNED_LOCALES`, `SHIPPED_LOCALES`, `LANGUAGE_NAMES` (endonyms: English, Español, Deutsch, Français, Italiano, Hrvatski), the `appLocale` signal, `resolveLocale(tags, shipped)` | about 120 lines |
| `src/lib/i18n/copy.ts` | `defineCopy`, `plural`, `ordinal`, `select`, the types `Messages`, `Translation<T>`, `Copy<T>`, the catalog registry, `loadLocale(locale)` | about 300 lines |
| `src/lib/i18n/format.ts` | `formatNumber`, `formatPercent`, `formatDate`, `formatUnit`, `formatList`, all in the app language | about 120 lines |
| `src/lib/i18n/pseudo.ts` | `pseudoLocalize(text)` for `en-XA` | about 60 lines |
| `src/lib/i18n/testing.ts` | Test helpers: `withLocale`, `checkCatalogs`, `expectFullyTranslated`, `resetLocaleForTests` | |

**The stored choice.**

| File | Holds |
|---|---|
| `src/stores/locale-store.ts` | `languageChoice`: `'device'` or a `Locale`, through `createPersistedSignal`, like `themeSource` |

It sits in stores because of the `lib-no-stores` rule: lib may not import stores, so the signal the
layer reads lives in lib and the store writes to it.

**A surface's messages** sit beside the surface:

| File | Holds |
|---|---|
| `<surface>.messages.ts` | English, `defineCopy` |
| `<surface>.messages.<lang>.ts` | One file per language, exporting `MESSAGES` |
| `<surface>.cloud.messages.ts` (and `.<lang>.ts`) | Copy that only the Cloud build may carry (section 2.10) |

### 2.3 Typed messages per surface

```ts
// apps/mercurypitch/src/shell/leagues/league.messages.ts (phase 4e, shown as the pattern)
import { defineCopy, ordinal, plural } from '@/lib/i18n/copy'

const EN = {
  noPointsYet: 'No points yet this week',
  // "4th of 23 this week, 120 points"
  place: '{place} of {size} this week, {points}',
  points: plural({ one: '{n} point', other: '{n} points' }),
  rank: ordinal({ one: '{n}st', two: '{n}nd', few: '{n}rd', other: '{n}th' }),
  holding: 'Holding your rung',
  upTo: 'On course to move up to {rung}',
} as const

export type LeagueMessages = typeof EN

export const LEAGUE = /* @__PURE__ */ defineCopy('league', EN, {
  es: () => import('./league.messages.es'),
  de: () => import('./league.messages.de'),
  fr: () => import('./league.messages.fr'),
  it: () => import('./league.messages.it'),
  hr: () => import('./league.messages.hr'),
})
```

```ts
// apps/mercurypitch/src/shell/leagues/league.messages.es.ts
import { plural, ordinal, registerCatalog, type Translation } from '@/lib/i18n/copy'
import type { LeagueMessages } from './league.messages'

export const MESSAGES = registerCatalog('league', 'es', {
  noPointsYet: 'Aún no tienes puntos esta semana',
  place: '{place} de {size} esta semana, {points}',
  points: plural({ one: '{n} punto', other: '{n} puntos' }),
  rank: ordinal({ other: '{n}.º' }),
  holding: 'Mantienes tu peldaño',
  upTo: 'Vas camino de subir a {rung}',
} satisfies Translation<LeagueMessages>)
```

**What the types enforce.**
- `Translation<T>` keeps `T`'s keys and leaf kinds and widens each string to `string`. With `satisfies`, a
  missing key, an extra key, or a string where a plural belongs **fails typecheck**.
- Each loader's return type is checked against `Translation<T>` as well, so a file with the wrong shape
  cannot be wired in.

**What a call site gets.** `Copy<T>` turns each leaf into its call-site form:

| Leaf | Call site |
|---|---|
| Plain string | A string property: `LEAGUE.holding` |
| String with placeholders | A function of a typed params object, with names read from the English literal type: `LEAGUE.upTo({ rung })`. A wrong name fails typecheck. |
| `plural` | `(n, params?) => string`: `LEAGUE.points(120)` |
| `ordinal` | `(n) => string` |
| `select` | `(key) => string` |

**Rules for message modules.**
- Every `defineCopy` call is `/* @__PURE__ */`, so Rollup drops a message module whose surface folded
  away.
- English text stays in the source, so the STAGE 2 markers in `assert-bundle.mjs`, which look for English
  strings such as `'Import a song'`, keep working.
- A comment above a key is the translator's note: where the string shows, and what grammar a fragment
  must have. Translator agents read the English file, comments included.

### 2.4 Placeholders, plurals, selects and the escape hatch

**Placeholders** are `{name}`. Numbers passed in are formatted with `formatNumber` in the app language,
which prints "1,000" in English and "1.000" in German.

**Plurals.**
- `plural({...})` picks a category with `new Intl.PluralRules(locale).select(n)`.
- English needs `one` and `other`; Croatian needs `one`, `few` and `other`. French puts 0 in `one`.
- The parity test checks each language's categories against
  `Intl.PluralRules(lang).resolvedOptions().pluralCategories`, so a translator can neither miss a form
  nor add one that never fires.
- `ordinal({...})` does the same with `{ type: 'ordinal' }`. It replaces the English `ordinal()` in
  `league-board.ts`.

**Selects.** `select({ phone, iPad, tablet })` replaces the device-noun phrases. The whole sentence is
written once per device, so the case of the noun is always right:

```ts
keepItHere: select({
  phone: 'Keep it on this phone',
  iPad: 'Keep it on this iPad',
  tablet: 'Keep it on this tablet',
})
```

The call site is `COPY.keepItHere(deviceNoun())`. `deviceNoun()` stays; `thisDevice()` and its kin go
once their 37 callers have moved.

**Function leaves.** An English leaf may be a function, for grammar no data table covers. English
`noteArticle` is the case: `(note: string) => \`Sing ${noteArticle(note)} ${note}\``. Each language then
supplies a function with the same signature, and gets a unit test of its own. Use this rarely; the
parity test lists every function leaf so a reviewer sees them all.

**Fragments.** A fragment is a phrase built separately and pasted into a sentence. Fragments are allowed
only as whole constituents with one fixed role, written down in the translator note.
- Example: `durationInWords` returns "3 days". It is only ever used after "in" ("Ends in 3 days").
- Its note says so, and a German translator writes the dative ("3 Tagen") for it.
- A fragment used in two roles is split into two messages.

### 2.5 Numbers, dates, durations, lists

**Formatting goes through `format.ts`.**
- Every function reads `appLocale()`. It formats with the app's language plus the device's region, so
  English on a phone set to Spain formats as `en-ES` and German in Austria as `de-AT`.
- `Intl` resolves such tags, falling back to the bare language when CLDR lacks the pair.
- Durations use `Intl.NumberFormat` with `style: 'unit'` (`hour`, `day`, `minute`), plus plural messages
  where a sentence needs words.
- `Intl.DurationFormat` is not used: iOS 16.0 is the app's floor, and that API arrived after it.

**The migration.**
- The 34 calls without an argument and the 30 with `'en'` or `undefined` move to `format.ts` in their
  phase's PRs.
- The fixed `'en-GB'` and `'en-US'` calls are listed and moved in phase 6.

**This changes some English output, so it does not ride in a move PR.** Today a phone set to Spanish
shows "Closed 15 dic" inside an English sentence. After the change it shows "Closed 15 Dec". That fixes
a bug, but it is a change, so section 7 gives it its own PR after the 1.0 tag.

### 2.6 How a component reads the language

**Reads follow the language.**
- `appLocale` is a Solid signal in `locale.ts`. A second signal, `catalogVersion`, changes whenever a
  catalog registers.
- Every leaf read through a `Copy<T>` object is a getter, or a function, that reads both signals.
- So `{LEAGUE.holding}` in JSX, or a `createMemo` over `placeLine(me)`, follows the language with no
  extra code.
- Plain functions such as `placeLine()` stay plain. They read the copy at call time, as
  `AppearanceScreen`'s `get label()` already does.

**Changing the language re-mounts the shell once.**
- Native `main.tsx` keeps the `dispose` that `render()` returns. On a language change it disposes and
  renders `App` and `NativeShell` again.
- Navigation state lives in stores, so the singer is back on Settings, Language.
- This catches any string computed once at setup outside a tracking scope.
- The choice is made on a Settings screen, where no room, microphone or audio graph is running.

**One rule for call sites: never read copy at module scope.** A module-level
`const ITEMS = [{ label: SHELL.rooms }]` runs before the catalog loads, and stays in English. The
pseudo-language sweep (section 4.3) catches any that slip through.

### 2.7 How the language is chosen

**First run.**
- `languageChoice` defaults to `'device'`.
- Natively the device language comes from `Device.getLanguageTag()` (`@capacitor/device`, already a
  dependency), not from `navigator.language`. The web view of an app that declares only English
  (`CFBundleDevelopmentRegion en`, no `CFBundleLocalizations`) may report English whatever the phone is
  set to. This must be checked on a device in phase 0c.
- The web uses `navigator.languages`.
- `resolveLocale` takes the first tag whose language is in `SHIPPED_LOCALES`: `es-MX` gives `es`, and
  `pt-BR` gives `en`.

**The Language row.**
- Settings gets a **Language** row next to Appearance. It pushes a Language screen built like
  `AppearanceScreen`:
  - "Match this phone (Español)", with the device noun chosen by a select;
  - then one row per shipped language, each written as its own endonym.
- The choice is stored through `createPersistedSignal`, like `themeSource`. It stays on the device and is
  not synced: one singer may keep an English iPad and a Spanish phone.

**When the row shows.** Only while `SHIPPED_LOCALES` holds more than one language. In the 1.0 store
column it never shows.

**On every change:**
- re-mount the shell;
- set `document.documentElement.lang`, so VoiceOver and TalkBack pronounce the text in the right
  language;
- reschedule the reminders `native-reminders.ts` has set, since their text was written in the old
  language.

**Platform settings, at each language's release (phase 7).**
- iOS: add the language to `CFBundleLocalizations` and give it an `InfoPlist.strings` holding
  `NSMicrophoneUsageDescription`. This also makes iOS show its own per-app Language setting.
- Android: add `res/xml/locales_config.xml` and `values-<lang>/strings.xml`.
- Test on a device which setting wins, the iOS one or ours. Ours is the one the app shows; the iOS
  setting feeds "Match this phone".

### 2.8 Fallback to English

| Missing | What the singer gets |
|---|---|
| A key | That key's English |
| A whole catalog for a surface | That surface in English |
| A device language we don't ship | English |
| A catalog that fails to load, or misses the boot deadline | English, followed by the real catalog once it arrives |

A load failure logs once through the existing error handler, and the app goes on in English. Fallback is
per key, so a crash can never come from a missing translation.

Fallback is a safety net and nothing more. The release gate in section 6 ensures no shipped language
relies on it.

### 2.9 Lazy loading per language

**One chunk per language.**
- English costs nothing extra: it is the source text, inside the surface modules as today. The layer adds
  about 3 KB minified.
- Both Vite configs get `manualChunks`, which puts every `*.messages.<lang>.ts` module of a build into one
  `i18n-<lang>` chunk.
- Rollup only puts in a chunk the modules the build's graph reaches. So the native chunk never holds
  web-only catalogs, and the Cloud-off chunk holds no Cloud catalog.
- Each catalog file calls `registerCatalog` at its top level. Loading the chunk once therefore registers
  every catalog in it, including those of lazy screens that have not loaded yet.
- A room that loads later finds its catalog already there, and never flashes English.

**Boot, native `main.tsx`.**
- After `hydrateStoragePort()` settles, and before `render()`, `await prepareLocale()`.
- `prepareLocale()` reads `languageChoice` and asks the device if it needs to. If the result is not `en`,
  it calls `loadLocale()`, which awaits the loaders registered so far, and through them the one chunk.
- It has its own deadline of 1,500 ms. Past it, the app renders in English and switches when the chunk
  arrives.
- On a device, loading the chunk is a local file read, so the deadline should never fire.

**Boot, the web (phase 8).** The same `prepareLocale()`. Catalogs are dynamic imports, so they stay out
of every first-paint weight in `scripts/assert-first-paint-budgets.mjs`. Phase 0b adds a rule to
`FIRST_PAINT_FORBIDDEN_SOURCES` so it stays that way:

```js
{
  label: 'translation catalogs',
  pattern: /\.messages\.(es|de|fr|it|hr)\.ts$/,
  remedy: 'catalogs load through defineCopy loaders, never by a static import',
}
```

**Languages a build does not ship are not in it at all.**
- A small Vite plugin, `scripts/vite-i18n-languages.mjs`, is shared by both configs.
- It resolves `*.messages.<lang>.ts` to an empty module (`export const MESSAGES = undefined`) for any
  language outside the build's `SHIPPED_LOCALES`.
- The 1.0 store build therefore carries no Spanish word until Spanish ships. `assert-bundle.mjs` proves
  it (section 2.10).

### 2.10 Cloud stays in Cloud modules; `assert-bundle.mjs` grows

**Shared files may not hold Cloud copy.**
- An object literal is not tree-shaken. A Cloud sentence stored as a key of a shared surface's messages
  would stay in the Cloud-off bundle even if only a folded branch reads it. In English, the existing
  `CLOUD_WORDS` check would catch it; in translation, nothing would.
- So:
  - Copy from the 14 Cloud-only files goes in `<surface>.cloud.messages.ts` beside them.
  - Copy from `KARAOKE_IMPORT ?` branches in shared files goes in a `<surface>.cloud.messages.ts` that is
    read only inside the branch.
  - Each such module is added to the side-effect-free `KARAOKE_STAGE_2` list in
    `apps/mercurypitch/vite.config.ts`, as the Cloud components already are.
  - When the switch folds, the module drops, and its loaders go with it, so all five translations
    drop too.

**`assert-bundle.mjs` gains one check, LANGUAGES**, and the CLOUD OFF check gains two:

**1. Markers.**
- `defineCopy(id, ...)` keeps the string `i18n:<id>` in the bundle, and `registerCatalog(id, lang, ...)`
  keeps `i18n:<id>.<lang>`.
- For each build, LANGUAGES checks:
  - for every language in that build's `SHIPPED_LOCALES`, every `i18n:<id>` has its `i18n:<id>.<lang>`.
    This is the bundle-level completeness gate.
  - no catalog marker for a language the build does not ship;
  - no `i18n:pseudo` in a store build.

**2. Structural Cloud check.** Every `i18n:<id>` whose module is on the Cloud list sits under
`carriedWith('KARAOKE_IMPORT')` in `KARAOKE_STAGE_2`, as `['i18n:cloud-offer', "the Cloud offer's
messages"]`. The existing STAGE 2 and CLOUD OFF checks then prove it, and all its languages, absent from
the Cloud-off build.

**3. Cloud words in five languages.** `cloud-words.mjs` gains `CLOUD_WORDS_BY_LANGUAGE`, read by the same
`cloudWordsCheck` over `bundleLiterals()`. It catches a Cloud sentence that a translator puts in a shared
catalog by mistake. Seed entries:

| Language | Seed patterns |
|---|---|
| es | `/\bsuscri(?:pci[oó]n\|bir)/iu`, `/\bimporta(?:r)? (?:una\|tu\|tus) canci[oó]n/iu` |
| de | `/\bAbo(?:nnement)?s?\b/u`, `/\bSongs? importieren\b/iu` |
| fr | `/\babonnement/iu`, `/\bimporter (?:une\|ta\|tes) chanson/iu` |
| it | `/\babbonament/iu`, `/\bimporta(?:re)? (?:una\|la tua) canzon/iu` |
| hr | `/\bpretplat/iu`, `/\buvez(?:i\|ite)? pjesm/iu` |

- `/\bCloud\b/` already covers the name in every language, since the name stays English.
- The price pattern already accepts a decimal comma, and `\s` matches the narrow space French puts before
  the euro sign.
- Each PR that translates a Cloud catalog adds that catalog's distinctive phrases to the list in its own
  language, and the list stays reviewed like `CLOUD_WORDS`.

### 2.11 Which languages a build carries

- `SHIPPED_LOCALES` comes from a define, `__SHIPPED_LOCALES__`, set in both Vite configs.
  `src/define-parity.test.ts` already requires every define in both.
- The native value comes from a `LOCALES` row added to `apps/mercurypitch/store-contents.mjs`:

| Column | Languages |
|---|---|
| Store | `['en']` until phase 7 flips a language |
| `all` (test builds with the Developer screen) | All six |
| Pseudo-language | Only where `DEVELOPER_AVAILABLE` is true, through a Language preview row on the Developer screen |

- So a tester never meets a half-done language by accident, and a singer never can.
- The web stays `['en']` until phase 8.

---

## 3. What stays English, and why

| Thing | Stays English because | A Spanish singer meets | What we do |
|---|---|---|---|
| **Names**: Mercury Pitch, Merc, Mercury Pitch Cloud and Cloud, Mercury Sing, Mercury Index, Ear Lab, Legend, Karaoke | They are names. The listings already keep them (`La sala Ear Lab`, `tu Mercury Index`). | The names inside Spanish sentences, never declined (Croatian takes no ending, as in the listing) | Glossary marks them "do not translate". The parity test allows them to equal English. |
| League rung names (Mercling, Sparkwing, Skyvox, Highnova, Starcrest, Mercapex) | Coined names, seeded on the server (migration 0005) | The same names on the board | Nothing |
| Song titles, artists, Legend melodies, singers' display names | Data, not copy | The song's own title | Never passed through the layer |
| **Voice commands** | The phrases are matched against English speech. The native app mounts no voice control. | Nothing in native 1.0 | In phase 8 the web's voice HUD says, in Spanish, that commands are spoken in English, and quotes the English phrases |
| **Merc's recorded voice**: 55 `merc-says-*` lines (echo, first-note, harmony, home-note, leap, lip-roll, long-note, ng-slides) | Recorded in English | Merc's bubble in Spanish, and Merc does not speak those lines. His sung notes and "ooh" demonstrations still play, because they are music. | No new code. `merc-speech.ts` already rules that what he says is what the bubble shows and a line with no recording stays silent. The recording lookup becomes per language, with only `en` filled. Recording each language is decision D4. |
| **Lesson films** (web) | English voice-over | The film in English | Phase 8 shows an "In English" tag beside the film. Translated captions (`.vtt`) are a later option. |
| **Static lesson pages** (`learn/`, 33 pages, about 68,000 words) | Long-form teaching text and its own SEO surface. Translating it would cost more than the native app. | English pages | They keep `lang="en"`. The web's links to them carry an "In English" tag in other languages. |
| **Legal text**: Privacy Notice, Terms of Use, license texts | A translation of legal text needs legal review | The English text, reached from a translated row | Each translated row says the page is in English. A reviewed translation is decision D10. |
| **Server messages**: 532 `error: '...'` strings in db-worker; emails | They come from the server | Today, an English error in a toast | Phase 6 maps known errors on the client by a stable `code` (added beside `error`), with a translated generic line for the rest. Emails stay English (D11). |
| **Internal tools**: admin, Lab, Developer screen, consoles, logs, thrown invariants | Never shown in a store build | Nothing | Never moved. The pseudo sweep's allowlist names them. |
| **Store-provided paywall** (`RevenueCatUI`) and prices | Drawn by RevenueCat and the store | Prices already in the store's format | RevenueCat's paywall text is localized in its dashboard: an owner task at each release |
| **Note names** | Letters are not English as such, but German and Croatian read "B" as B flat, and es, it and fr singers learn Do Re Mi | Today, "A4" where they think "La4" | Decision D2. Recommended: Do Re Mi by default in es, it and fr, H for B natural in de and hr, a Note names row in Settings, and scientific octave numbers (C4 is middle C) everywhere |

---

## 4. Testing

### 4.1 English stays identical in every PR that moves copy

Every surface is two PRs: an **English move PR**, then a **translation PR**. The move PR changes where the
English lives and nothing else. Three proofs:

**1. Pin tests first.** The first commit of a move PR adds tests that render or call each moved piece with
sample values and assert the exact English. This matters most for the 772 strings built with values and
the 147 plural ternaries. The move commits that follow must leave those tests passing and untouched.

**2. `scripts/i18n-english-diff.mjs`** (phase 0b, with a `node --test` file run by `test:scripts`):
- It parses the files the PR changes at the base and at the head, and collects the user-visible strings
  with the survey's rules. On the head side, that includes the English leaves of every `defineCopy`
  object.
- Template slots and placeholders normalize to `{}`, so `${count} songs` and `{n} songs` compare equal.
- Plurals contribute their `one` and `other` forms.
- It compares the two multisets:

| Strings | Result |
|---|---|
| Static strings | Must match exactly, or the script exits non-zero |
| Strings built with values | Any difference is listed, and the PR body names the pin test that covers each one |

**3. The existing English assertions do not change** (section 4.5). If a move PR has to edit one, it is
not a move PR.

### 4.2 Key and placeholder parity

`checkCatalogs()` from `src/lib/i18n/testing.ts` runs in a test in each Vitest project, the root one and
the native one:
1. It eager-globs every `*.messages.ts` file.
2. It reads the `defineCopy` registry and awaits every loader.
3. It checks each translation against the English.

Some of this typecheck already enforces; the test repeats it so that a cast cannot hide a gap.

| Check | Rule |
|---|---|
| Keys | The same as English, no more, no fewer |
| Leaf kind | String, plural, ordinal, select or function, the same as English |
| Placeholders | The same set of `{name}`s in every string and every plural form |
| Plural and ordinal categories | Exactly `Intl.PluralRules(lang).resolvedOptions().pluralCategories` (or the ordinal ones) |
| Select keys | The same as English |
| The text | Not empty; NFC-normalized; no leading or trailing space |
| Equal to English | Only for keys on the module's `SAME_AS_ENGLISH` list (names, "Karaoke", "Piano" in es and it) |
| Function leaves | Listed in the output, so a reviewer sees each one |
| Length | Within the character budgets of tight slots (section 5.4) |

### 4.3 The pseudo-language

`en-XA` is not a file. `pseudoLocalize()` builds it from English on every read:
- it accents every letter ("Ŝéţţîñĝš");
- it keeps placeholders intact;
- it pads each string by about 35%, plus at least 2 characters;
- it wraps the string in `⟦ ⟧`.

| Use | How |
|---|---|
| **Length** | Every screen shows text about a third longer, as German and French will be. Overflow shows before a translator starts. |
| **Coverage** | `expectFullyTranslated(element)` walks text nodes and the `aria-label`, `title`, `placeholder` and `alt` attributes. Latin text outside `⟦ ⟧` fails unless it matches the names allowlist, a number, or a note name. Component tests for each moved surface call it. |
| **Device sweep** | The native shots harness (`apps/mercurypitch/shots`, local only) walks every native screen at 390 x 844 in `en-XA` and saves screenshots. Leftover English and overflow are then visible at once. |

Pseudo is available only where `DEVELOPER_AVAILABLE` is true. `assert-bundle.mjs` checks that
`i18n:pseudo` is absent from the store build.

### 4.4 No em dash, and the other copy rules

`checkCatalogs()` also applies the copy rules to every translation:

**Dashes.**
- No em dash (U+2014) and no en dash (U+2013) in any translation.
- English keeps its 308 dashes until the separate cleanup PR (section 7). The rule does not run on
  English yet, so move PRs stay identical.
- Once the cleanup lands, the rule covers English too.

**Banned words.** Each language has its own list, extending the English copy rules: the word the English
rules ban and its family, the filler words, and any claim that the app uses AI.

| Language | Banned (seed list) |
|---|---|
| es | desbloquear, viaje, IA, inteligencia artificial |
| de | freischalten, Reise, KI, künstliche Intelligenz |
| fr | débloquer, parcours, IA, intelligence artificielle |
| it | sbloccare, percorso, IA, intelligenza artificiale |
| hr | otključa, putovanje, UI, umjetna inteligencija |

Phase 0b adds each language's words for the banned English word and its family from the glossary. Each
language's human reviewer may trim or extend the list.

**Typography and spelling.**
- French puts a normal space before `:` and `?`, as the listing does, and uses straight apostrophes.
- The glossary's rejected alternatives are banned too: es "afinación" for pitch, de "Aufnahme" for take,
  fr "fiche de prise", hr "snimka" for take, it "udito".

### 4.5 How the 19,877 English assertions keep working

- `languageChoice` defaults to `'device'`, but `resolveLocale` only returns shipped languages, and tests
  run with `SHIPPED_LOCALES = ['en']`. So every existing test sees English with no change.
- `resetLocaleForTests()` runs after each test in `src/tests/setup.ts`, `src/tests/setup-node.ts` and
  `apps/mercurypitch/src/test-setup.ts`. A test that switches language cannot leak into the next.
- Tests in other languages use `withLocale('es', () => ...)` and live beside the parity test or the
  surface's own tests. They never edit an English test.
- Playwright: when phase 8 starts reading `navigator.languages`, the e2e configs pin `locale: 'en-US'`, so
  a developer whose machine is set to Spanish still gets English e2e runs.
- Translation PRs add tests and edit none.

### 4.6 On a device, before a language ships

Phase 7's release PR attaches a screenshot sweep in the language, from the shots harness at 390 x 844 in
light and dark. The language's human reviewer walks the app on a phone in a test build. Section 5.5 says
what they look for.

---

## 5. Translation workflow

### 5.1 One translator agent per language

**A surface's translation PR runs five translator agents in parallel**, one per language. Each agent gets:
- the English messages modules of the surface, with their translator notes;
- the glossary for its language (`docs/i18n/glossary-<lang>.md`, section 5.2);
- the copy rules (section 4.4);
- the surface's pseudo screenshots, to see where each string shows.

Each agent writes only `*.messages.<lang>.ts` files. It runs `checkCatalogs()` and the typecheck until both
pass, then reports any string it could not fit or was unsure of.

**One reviewer agent per language** then reads the five files fresh. It never translated them. It checks:
- the glossary terms;
- the register (tú, du, tu, tu, ti);
- gender-neutral phrasing where the language needs it: Croatian past tense, German "Sängerin oder
  Sänger";
- grammar of fragments;
- length.

The reviewer leaves findings for the translator agent to fix.

**The owner merges** once both agents are done and CI is green.

### 5.2 The glossary, built from the listings

The five listing drafts already settled the hard words, so phase 0b writes them into
`docs/i18n/glossary-<lang>.md`. That doc is public, so it holds no names or dates. Each glossary holds:
- the register;
- punctuation rules;
- the names that stay English;
- the term table below;
- the rejected alternatives with the reason (from each listing's notes);
- the banned words.

| English | es | de | fr | it | hr |
|---|---|---|---|---|---|
| address | tú | du (lower case) | tu | tu | ti |
| pitch | tono | Tonhöhe | la hauteur (de ta voix) | intonazione | visina tona |
| key | tonalidad | Tonart | tonalité | tonalità | tonalitet |
| take / take card | toma / tarjeta de la toma | Durchgang / Karte | prise / carte | esecuzione / scheda dell'esecuzione | izvedba / kartica izvedbe |
| score ("not a score") | puntuación | Bewertung | score | punteggio | ocjena |
| range (yours / one take's) | rango | Stimmumfang / Tonumfang | tessiture / étendue | estensione | raspon |
| room | sala | Raum | salle | stanza | soba |
| exercises / drills | ejercicios / pruebas | Übungen (both) | exercices (both) | esercizi / prove | vježbe (both) |
| stops (Warm-up) / stations (Ear Lab) | paradas / estaciones | Stopps / Stationen | étapes / stations | tappe / postazioni | stanice / postaje |
| the bench | el banco de trabajo | die Werkbank | l'établi | il banco di lavoro | radni stol |
| calibration | calibración | Kalibrierung | calibration | calibrazione | kalibracija |
| voiceprint / voice twin | huella vocal / gemelo vocal | Stimmabdruck / Stimmzwilling | empreinte vocale / jumeau vocal | impronta vocale / gemello vocale | otisak glasa / glasovni blizanac |
| league / ladder / rung / board | liga / escalera / peldaño / clasificación | Liga / Leiter / Sprosse / Bestenliste | ligue / échelle / échelon / classement | lega / scalata / gradino / classifica | liga / ljestvica / prečka / tablica |
| badges | insignias | Abzeichen | badges | badge | značke |
| cents | cents | Cent | cents | cent | centi |
| guide (Merc) | guía | Begleiter | guide | guida | vodič |
| vocals of a song / lyrics | voz / letra | Gesang / Songtext | voix / paroles | voce / testo | vokal / tekst |
| phone (device noun) | móvil | Handy | téléphone | telefono | mobitel |
| Privacy Notice | Aviso de privacidad | Datenschutzhinweise | Politique de confidentialité | Informativa sulla privacy | Obavijest o privatnosti |

A few of these cells are my fill-ins where a listing did not need the word: es badges and calibration, de
ladder and badges, hr range and calibration, the device nouns. Each language's reviewer confirms them
before the first translation PR.

Two choices to keep in mind:
- **Spanish is Spain's.** It matches the es-ES listing and is served to every `es-*` device (decision
  D13).
- **German is one text** for Germany, Austria and Switzerland, as the listing has it.

### 5.3 Names that change once the app is in the language

The listings keep every room and exercise name in English because the app is in English: a listing must
use the words the singer will see. Once a language ships, the recommended split (decision D3) is:

**Translated** (plain words that say what the thing does):
- **Tabs and headings**: Rooms, Progress, More, Together, You.
- **Rooms**: Sing, Piano, Guitar. es: "La sala Sing" becomes the glossary's word for Sing.
- **Merc's nine exercises**: Long note, Echo, Warm-up, Lip roll, Ng slides, Home note, First note, Leap,
  Harmony. A Spanish singer who reads "Lip roll" does not know what to do.
- **The six Ear Lab stations**: Resolution, Function, Shape, Color, Time, Wild.
- **Leagues**: the listings already translate it (liga, Liga, ligue, lega, liga).

**Kept English** (coined names): Mercury Pitch, Merc, Mercury Pitch Cloud and Cloud, Mercury Sing, Mercury
Index, Ear Lab, Karaoke, Legend, the league rungs.

When a language ships, its listing changes in the same release (phase 7):
- **Delete the first line and the empty line under it.** The line says the app is in English:

| Language | Line to delete |
|---|---|
| es | La app está en inglés. |
| de | Die App ist auf Englisch. |
| fr | L'app est en anglais. |
| it | L'app è in inglese. |
| hr | Aplikacija je na engleskom jeziku. |

- Rename the translated names: rooms, exercises and stations.
- Retake the screenshots in the language with the shots harness.

### 5.4 Length checks for buttons and tabs at 390 px

Three layers:

**1. Character budgets.**
- A module with tight slots exports a `BUDGETS` object beside the English, typed against its shape:
  `{ rail: { rooms: 9, sing: 9, earLab: 9, progress: 9 } }`.
- Tight slots are rail labels, More sheet rows, buttons, chips and pill text.
- The budget for a slot is the longest text that fits at 390 px in that slot's font. Phase 0c measures it
  once per slot with the pseudo-language.
- `checkCatalogs()` fails any translation over its budget, so the translator agent gets a number and fixes
  it before review.

**2. The pseudo sweep** at 390 x 844 in phases 0c to 6. It shows overflow in slots nobody budgeted.

**3. The real sweep** in each language before release. The shots harness checks every element for
`scrollWidth > clientWidth` and for clipped or ellipsized text, the same measures the `app-check` skill
uses on the web.

German and French are the long ones. The rail's "Progress" is the first to watch: "Fortschritt" has 11
letters.

### 5.5 Who reviews each language

| Step | Reviewer | When |
|---|---|---|
| Glossary | A native-speaking human reviewer per language, named by the owner: ideally a singer or voice teacher (D5) | Once, before that language's first translation PR. The glossary is where wrong words cost the most. |
| Each translation PR | The language's reviewer agent (5.1) and CI | Every PR |
| The whole language | The same human reviewer, on a phone, in a test build with all its surfaces done. They check meaning, register, tone and fit, and file findings as one list. | Before the release PR (phase 7) |
| Release | The owner, merging phase 7 for that language | Once |

---

## 6. Phases

**What applies to every phase.**
- Each surface is a pair of PRs: the English move (pin tests, `defineCopy` modules, English diff empty),
  then the five-language translation.
- **Gates** on every PR:
  - `pnpm check`, then the focused Vitest runs and `pnpm mercurypitch:check` and `mercurypitch:test`;
  - `pnpm metrics:check`, `pnpm docs:index` when modules are added, and `pnpm pr:validate`;
  - CI's native store build and Cloud-off build, each with `assert-bundle.mjs`.
- **Added gates.** Move PRs add the English diff. Translation PRs add `checkCatalogs()`, the budgets and a
  pseudo or language sweep at 390 x 844.

### Phase table

| Phase | What | Files touched | Size | PRs |
|---|---|---|---|---|
| **0a** | The layer: `src/lib/i18n/*`, `locale-store.ts`, pseudo, test reset. First consumer `duration-words.ts`. | about 18, tests included | about 700 lines of code, 600 of tests | 1 (section 8) |
| **0b** | Gates (see below) | 12 to 15 | about 900 lines | 1 or 2 |
| **0c** | Boot and the Language row (see below) | 8 to 10 | about 500 lines | 1 |
| **1** | Onboarding: `onboarding-copy.ts` (79 strings, 82 references in 12 files, 13 test files), the First note room and its Merc lines, `FirstNoteSongs` (its 7 Cloud strings go to a `.cloud.messages.ts`) | 22 | 222 strings, 1,595 words | 2 (move, translate about 8,000 words) |
| **2** | Tab bar and shell chrome: `railItems()`, `MoreSheet`, `more-lines.ts` (plural ternaries), `ShellScreens` titles, `features/tabs/constants.ts`, `alley-copy.ts`, notice pill, transport | 33 | 233 strings, 661 words, 60 a11y | 2, budgets for every rail and sheet label |
| **3** | Settings and account: `account-copy.ts`, `SettingsScreen`, `AppearanceScreen`, `SyncDevicesModal`, `tv-copy.ts`, the device-noun sentences in these files | 50 | 604 strings, 3,340 words | 3 or 4 |
| **4a** | Sing room and Merc's nine exercises (each room's `merc-lines.ts`, `room-lines.ts` tables, take card) | 122 | 1,092 strings, 6,458 words | 3 or 4 |
| **4b** | Ear Lab: stations, drills, bench, calibration, Mercury Index | 112 | 1,316 strings, 6,751 words, 154 built with values | 3 or 4 |
| **4c** | Karaoke room (non-Cloud parts): library, stem mixer, TV, lyrics; 393 a11y attributes | 80 | 1,100 strings, 4,575 words | 3 |
| **4d** | Piano and Guitar rooms | 38 | 758 strings, 2,080 words | 2 |
| **4e** | Progress, Leagues, Legend: `league-lines.ts`, `legend-lines.ts`, `ordinal()` to `ordinal` messages | 41 | 830 strings, 3,857 words | 2 or 3 |
| **5** | Paywall and Cloud: the 14 Cloud-only files and the `KARAOKE_IMPORT ?` branches into `.cloud.messages.ts`; `CLOUD_WORDS_BY_LANGUAGE` entries; KARAOKE_STAGE_2 entries | 14 + about 11 shared | 173 strings, 932 words, plus about 30 strings in branches | 2 |
| **6** | Errors, notices and shared copy (see below) | up to 191 | up to 1,963 strings, 12,384 words | 4 to 6 |
| **N** | Note names (if D2 is taken): `note-utils.ts` naming systems, a Note names row, the 145 files that use note helpers checked for hand-built names | about 20 changed, 145 checked | medium | 2 |
| **7** | Release, per language (see below) | about 8 | small | 1 per language |
| **8** | The web (see below) | | 15,346 strings, 94,091 words web-only | many |

**Phase 0b, the gates.**
- `scripts/i18n-english-diff.mjs` and its test.
- `checkCatalogs()` tests in both Vitest projects.
- The `__SHIPPED_LOCALES__` define and the `LOCALES` row.
- The languages Vite plugin and `manualChunks`.
- `assert-bundle.mjs` LANGUAGES, and `CLOUD_WORDS_BY_LANGUAGE`.
- The `FIRST_PAINT_FORBIDDEN_SOURCES` rule.
- `docs/i18n/glossary-<lang>.md` ×5.
- An i18n section in `docs/agent/CONVENTIONS.md`.

**Phase 0c, boot and the Language row.**
- `prepareLocale()` in native `main.tsx`, with its deadline, and the re-mount on change.
- `LanguageScreen.tsx`, a `pushed-screen-ids` entry, and the Settings row, hidden while one language
  ships.
- The Developer Language preview with pseudo.
- `<html lang>` and reminder rescheduling.
- The Device-language check on an iPhone and an Android phone.
- Slot budgets measured.

**Phase 6, errors, notices and shared copy.**
- `showNotification` callers on native paths.
- Server error mapping by `code`.
- The background catalog's 170 names.
- `App.tsx` notices, `settings-store` labels, session data titles.
- The formatting sweep (section 2.5): the date and number change, in its own PR.

**Phase 7, release per language.**
- Add the language to the store column's `LOCALES`.
- iOS `CFBundleLocalizations` and `<lang>.lproj/InfoPlist.strings` (microphone line).
- Android `locales_config.xml` and `values-<lang>/strings.xml`.
- The listing update (section 5.3).
- Localized screenshots, and RevenueCat paywall text in the dashboard.
- The human reviewer's sign-off in the PR.

**Phase 8, the web.**
- Order: the web shell, home, account and billing, web onboarding, the web exercises.
- Then the Night rooms (guitar 2,140, drum 1,182, piano 444, karaoke 143), if the owner wants them (D12).
- The lessons kit, `learn/`, admin, studio and Lab stay English.

The order of phases 1 to 6 follows how often a singer sees each surface. Inside phase 4, the order is the
Sing room, Ear Lab, Karaoke, Piano and Guitar, then Progress. Phases 1 to 6 for all five languages come to
about 40 to 50 PRs. The translation volume is 35,000 to 43,000 words per language.

### How a half-translated app never reaches a singer

1. **The store column ships `['en']`** until phase 7 adds a language. The Vite plugin leaves every other
   language's catalogs out of the store build, so there is nothing half-done to show.
2. **`resolveLocale` only returns shipped languages.** A Spanish phone gets English until Spanish ships.
3. **The Language row is hidden** while one language ships.
4. **In-progress languages are reachable only in test builds**, through the Developer screen's Language
   preview.
5. **Phase 7 for a language needs all of the following**, and its PR shows each one:
   - `assert-bundle.mjs` LANGUAGES passing with the language in the store column. That proves every
     message module in the bundle has its catalog.
   - The pseudo sweep across every native screen with no string outside `⟦ ⟧`. That proves no copy is
     still hard-coded.
   - `checkCatalogs()` green.
   - The language sweep at 390 x 844 with no overflow.
   - The human reviewer's sign-off.

---

## 7. Risks and owner decisions

### 7.1 Landing on main around the 1.0 tag

The 1.0 store build is about to be tagged from main. Nothing in this plan changes what 1.0 shows,
whichever side of the tag it lands on:
- the store column ships `['en']`;
- move PRs keep English identical, which the English diff and pin tests prove;
- the store build carries no translated catalog, which `assert-bundle.mjs` proves.

1.0.x patch builds cut from main inherit all three.

**Recommended timing.**

| Phase | When |
|---|---|
| 0a | Open now. Merge right after the tag; if the tag slips, merging before it is safe, since its only 1.0 file is `duration-words.ts` and the English is proven the same. |
| 0b | Either side of the tag. It adds scripts, checks and a define, and no 1.0 code path changes. |
| 0c and every move PR | After the tag. They touch 1.0 files, and a freeze before a tag is cheaper than a second round of release testing. |

### 7.2 Owner decisions

| # | Decision | Options | Recommended |
|---|---|---|---|
| D1 | Library or in-house | In-house (this plan); i18next; FormatJS/ICU or Lingui | **In-house.** Revisit only if human translators will work in a TMS, then add an ICU export, not a runtime. |
| D2 | Note names | Letters everywhere; letters with H in de and hr; Do Re Mi default in es, it and fr with a Note names row | **Do Re Mi default in es, it and fr, H for B natural in de and hr, a Note names row for anyone who prefers the other**, scientific octave numbers everywhere. A Note names phase (N) before the first release. |
| D3 | Names in translation | Keep every name English, as the listings do; translate plain-word names | **Translate tabs, Sing, Piano, Guitar, the nine exercises and the six stations; keep the coined names** (5.3) |
| D4 | Merc's recorded lines | Silent in other languages; record 55 lines per language (275 in all) | **Silent for now**, bubble translated. Recording later, language by language, if singers miss him. |
| D5 | Human reviewers | One per language, named by the owner; agent review only | **One native-speaking singer or voice teacher per language**, for the glossary and the final pass |
| D6 | Release order | All five together; one at a time | **One at a time as each review signs off, Spanish first** (largest audience of the five), Croatian last if review time is short |
| D7 | Merge timing | See 7.1 | 0a any time, the rest after the tag |
| D8 | English cleanup | Leave as is; clean in move PRs; clean in its own PRs | **Its own PRs, before translation starts.** The cleanup covers the 308 English strings with em or en dashes, "MercuryPitch" written as one word in about 50 shown strings ("About MercuryPitch"), and the British spelling in the iOS microphone description. Doing it first lets the dash rule cover English and gives translators the final English. |
| D9 | Dates and numbers in the app's language plus the device's region | Keep device formatting; follow the app | **Follow the app** (2.5), in its own PR after the tag, since English on a non-English phone changes ("15 dic" becomes "15 Dec") |
| D10 | Legal pages | English with a note; a reviewed translation | **English with a note** until a legal review is funded |
| D11 | Server errors and emails | Client mapping by code; translate on the server | **Client mapping by code** for errors. Emails stay English. |
| D12 | Web scope | Native only; web shell and account; everything | **After native: web shell, home, account, billing, onboarding and exercises.** Night rooms only if the web audience asks. Lessons, `learn/`, admin and studio stay English. |
| D13 | Spanish variant | Spain for all; Spain plus Latin America | **Spain for every `es-*` device**, as the listing. Words such as "móvil" read fine across Latin America. A second variant only with evidence. |
| D14 | The OS's own per-app language setting | Declare localizations at release; never | **Declare at release** (phase 7). "Match this phone" then follows the OS setting. |
| D15 | Metrics baseline | Accept growth; exempt message files | **Exempt `*.messages*.ts` from per-file size ratchets** in `scripts/code-metrics.mjs`, since data files are long by design. Accept the one-time growth in file count. |

### 7.3 Risks

| Risk | Effect | Mitigation |
|---|---|---|
| Copy read at module scope or cached outside a tracking scope | A string stays English after a language change | Re-mount on change (2.6). The pseudo sweep. The rule in CONVENTIONS. |
| Fragments glued into sentences (772 built with values, 147 plural ternaries, device-noun helpers in 37 files) | Wrong case or word order in de and hr | Whole-sentence messages; `select` for device nouns; the fragment rule (2.4); a function leaf as a last resort, each tested |
| A Cloud sentence in a shared catalog | Cloud words in the Cloud-off build in another language | `.cloud.messages.ts` modules, the LANGUAGES marker check and `CLOUD_WORDS_BY_LANGUAGE` (2.10) |
| A web-only or worker bundle importing a `.messages.ts` module | The worker picks up the UI layer | Message modules use only plain dynamic `import()` (no Vite-only API). A dependency-cruiser rule bars workers from `*.messages*.ts`. |
| The iOS web view reports English whatever the phone says | "Match this phone" never matches | `Device.getLanguageTag()`, checked on a device in 0c |
| German and French run long | Clipped tabs and buttons | Budgets, the pseudo sweep, the language sweep (5.4) |
| Translation drift as English copy changes later | A stale translation after a copy edit | Any PR that edits an English message also edits its five translations, or marks the key `stale` in a `STALE` list. A stale key falls back to English in a shipped language, and `checkCatalogs()` fails a shipped language with stale keys. Translator agents clear the list. |
| Review bandwidth: about 40,000 words per language | Releases wait on people | Glossary first; agent review per PR; one human pass per language at the end, in the app, not word by word |
| Test churn | Slower move PRs | Move PRs edit no English test. Pin tests are additive. |
| Bundle size | A larger app download | English adds about 3 KB of layer code. Each shipped language adds one lazy chunk, sized at roughly the English copy (about 250 KB raw before compression for the native set). |

---

## 8. The first PR, precisely

**Branch:** `feat/native-v1-i18n-layer`

**Title:** `feat(i18n): the language layer, with plural messages for time left`

### Files added

| File | What |
|---|---|
| `src/lib/i18n/locale.ts` | Below |
| `src/lib/i18n/copy.ts` | Below |
| `src/lib/i18n/format.ts` | Below |
| `src/lib/i18n/pseudo.ts` | `pseudoLocalize(text)`: accents, `{name}` placeholders kept, about 35% padding, `⟦ ⟧` |
| `src/lib/i18n/testing.ts` | `withLocale`, `resetLocaleForTests`, `checkCatalogs`, `expectFullyTranslated` |
| `src/stores/locale-store.ts` | `languageChoice`, persisted with a validator, default `'device'`, and `applyLanguageChoice(deviceTags)`, which resolves and sets `appLocale`. No UI reads it yet. |
| `apps/mercurypitch/src/shell/duration-words.messages.ts` | The first message module (below) |

Every new module opens with the banner header comment that `docs:index` reads.

**`locale.ts`:**
- `Locale`, `PLANNED_LOCALES`, and `SHIPPED_LOCALES = ['en'] as const`. A comment says phase 0b turns it
  into the `__SHIPPED_LOCALES__` define.
- `LANGUAGE_NAMES` (endonyms), `PSEUDO_LOCALE`.
- `appLocale`, and `setAppLocale`, which is internal to the layer and the store.
- `resolveLocale(tags, shipped)`.

**`copy.ts`:**
- `defineCopy` (registry, getters, fallback to English, pseudo).
- `plural`, `ordinal` and `select`, over `Intl.PluralRules`.
- `registerCatalog`, `loadLocale`.
- The types `Messages`, `Translation<T>`, `Copy<T>`, with typed placeholder parameters.
- The markers `i18n:<id>` and `i18n:<id>.<lang>`.

**`format.ts`:** `formatNumber`, `formatPercent`, `formatDate`, `formatUnit` and `formatList`, in the app
language. No call site moves in this PR.

**`duration-words.messages.ts`:**
- `days: plural({ one: '{n} day', other: '{n} days' })`, `aDay`,
  `hours: plural({ one: '{n} hour', other: '{n} hours' })`, `anHour`, `underAnHour`.
- A translator note: these read after "in" ("Ends in 3 days"), so translate them in the form that follows
  your word for "in".
- No loaders yet.

### Files changed

| File | Change |
|---|---|
| `apps/mercurypitch/src/shell/duration-words.ts` | `durationInWords` returns `DURATION.days(n)`, `DURATION.aDay` and so on. Same branches, same English. |
| `src/tests/setup.ts`, `src/tests/setup-node.ts`, `apps/mercurypitch/src/test-setup.ts` | `afterEach(resetLocaleForTests)` |
| `docs/agent/INDEX.md` | Regenerated by `pnpm docs:index` |

### Tests added

| Test file | Covers |
|---|---|
| `src/lib/i18n/locale.test.ts` | `resolveLocale` (`es-MX` gives `es` when shipped, and `en` when not; `pt-BR` gives `en`; an empty list gives `en`); endonyms |
| `src/lib/i18n/copy.test.ts` | Getters return English by default. A registered catalog wins. A missing key falls back per key. Placeholders fill. Plural categories for en, fr (`0` is `one`) and hr (`21` one, `22` few, `25` other). `ordinal` in en (1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st). `select`. A `createRoot` test that a memo over a leaf re-runs when `appLocale` changes. A `@ts-expect-error` test that a translation missing a key fails `satisfies`. |
| `src/lib/i18n/format.test.ts` | Number grouping in en and de; a date in en and es; a unit; a list |
| `src/lib/i18n/pseudo.test.ts` | Placeholders survive, length grows by at least 35%, brackets |
| `src/stores/locale-store.test.ts` | Default `'device'`; the validator rejects unknown values; `applyLanguageChoice` keeps English while only English ships |
| `apps/mercurypitch/src/shell/duration-words.test.ts` | **Unchanged.** It is the English proof, with the league and legend line tests that call it. One new case in `duration-words.messages.test.ts` renders each branch in `en-XA` to show the module is wired. |

### Gates run

| Gate | Where |
|---|---|
| `pnpm check` (typecheck, lint with fixes, prettier) | Locally |
| `pnpm test src/lib/i18n src/stores/locale-store` | Locally |
| `pnpm mercurypitch:check` and `pnpm mercurypitch:test` (the duration, league and legend tests pass untouched) | Locally |
| `pnpm metrics:check`, `pnpm docs:index`, `pnpm pr:validate` | Locally |
| The native store and Cloud-off builds with `assert-bundle.mjs`, unchanged and green | CI |

### What the owner sees

A PR that adds the layer and its tests. The Leagues and Legend screens read exactly as before, and the
existing tests prove it. The app looks the same in every build.

- **Copy changes:** none.
- **New dependencies:** none.
- **First-paint and bundle effect:** under 4 KB, because no translation exists yet.

The PR body shows one `en-XA` sample from the pseudo test, so the owner can see what phase 0c's Developer
preview will look like.
