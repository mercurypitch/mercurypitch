# Conventions — MercuryPitch

Derived by measuring the current tree, not aspirational. Each rule shows the
count that justifies it, so you can tell a real convention from one file's
habit. Where the codebase is genuinely split, the rule is marked **OPEN** and
listed in [QUESTIONNAIRE.md](QUESTIONNAIRE.md) rather than guessed at.

Companion docs: [INDEX.md](INDEX.md) for the module map,
[MISTAKES.md](MISTAKES.md) for recurring failures.

---

## 1. Naming

| Thing             | Convention                                     | Evidence                        |
| ----------------- | ---------------------------------------------- | ------------------------------- |
| Component files   | `PascalCase.tsx`                               | 121 / 124 in `src/components/`  |
| Library files     | `kebab-case.ts`                                | 117 / 125 in `src/lib/`         |
| Store files       | `<domain>-store.ts`                            | 25 / 26 in `src/stores/`        |
| Hooks             | `useThing.ts`, one hook per file               | 41 in `src/features/`           |
| Controllers       | `use<Feature><Concern>Controller.ts`           | 6 in `src/features/stem-mixer/` |
| Props interfaces  | `interface <Component>Props`                   | 195 vs 0 using `type`           |
| Module constants  | `SCREAMING_SNAKE_CASE`                         | 180 exported                    |
| Internal handlers | `handleThing`                                  | 251 distinct                    |
| Callback props    | `onThing`                                      | 266 distinct                    |
| CSS modules       | `<Component>.module.css`, beside the component | 120 files                       |

Tab identifiers come from `src/features/tabs/constants.ts` (`TAB_SINGING`,
`TAB_KARAOKE`, …). Never write a raw tab string.

## 1a. Exports

New components use `export function Foo(props: FooProps)`. **No default
exports.** Named exports keep grep and auto-import honest.

This is a rule for new code. The 108 existing files using `export const` or
`export default` are fine as they are — do not migrate them opportunistically.

## 1b. Where new code goes

New user-facing surfaces go in `src/features/<name>/`. `src/components/` is for
genuinely cross-feature, reusable UI only — `ConfirmDialog`, `Skeleton`,
`icons`.

Direction for new work, not a migration mandate. `src/components/` still holds
325 files including the largest in the repo; see
[REFACTOR-PLAN.md](REFACTOR-PLAN.md) for what moves and when.

## 2. Imports

Use the `@/` alias for anything outside the current directory — 2458 uses
versus 204 relative `../` imports. Relative imports are for siblings only
(`./types`, `./demo-song`).

Import order follows the Prettier plugin already configured; let the once-per-
work-item `pnpm pr:prepare` pass sort changed files rather than sorting by hand.

## 3. SolidJS

**Never destructure props.** 35 components take `props`, zero destructure it.
Destructuring reads the value once and severs reactivity.

```tsx
// wrong
export function Card({ title }: CardProps) {
  return <h2>{title}</h2>
}
// right
export function Card(props: CardProps) {
  return <h2>{props.title}</h2>
}
```

**Read accessors synchronously.** Calling a signal inside an async callback
detaches it from the owner and warns about computations created outside a root.

```tsx
// wrong
onClick={() => { void (async () => { await del(activeTrack().id) })() }}
// right
onClick={() => { const t = activeTrack(); void (async () => { await del(t.id) })() }}
```

**`<For>` recreates rows on store commits.** A commit mid-gesture cancels an
in-flight drag. Buffer gesture state locally and commit on release.

**Resetting a value-bound signal clobbers `currentTarget.value`** if you read
the event target after the reset. Capture the value first.

## 4. State

| Scope                     | Use                                            | Where                                   |
| ------------------------- | ---------------------------------------------- | --------------------------------------- |
| Component-local           | `createSignal`                                 | in the component                        |
| Shared across one feature | a controller hook returning an object          | `src/features/<name>/use*Controller.ts` |
| App-wide                  | a store module of exported signals + functions | `src/stores/<domain>-store.ts`          |
| Persisted                 | `createPersistedSignal` from `@/lib/storage`   | any store                               |

Stores export bare signal pairs and plain functions — there is no store class
or context wrapper. Clamp in the exported setter, not at every call site (see
`transport-store.ts`).

A store that persists must have an entry in `DEFAULT_SETTINGS` or its own
default; a persisted signal with no default reads `undefined` for every
existing user on upgrade.

## 5. Styling

- **Component-scoped:** `<Component>.module.css` next to the component. 120 files.
- **Feature-global:** a plain `.css` in the feature dir. Only 3 exist — prefer a module.
- **App-global:** `src/styles/*.css`. 10 files, several 40–90 KB. Add here only
  for cross-cutting tokens or shared surface styling.
- **Themes:** adding a preset requires all three of `THEME_PRESETS`,
  `THEME_INFO`, and a `body[data-theme='x']` block in `app.css`.

Never `<header>` or `<footer>` for page content — global rules target those
tags. Pages inside `.main-content` need `flex-shrink: 0`.

**Shared controls own their chrome.** A wrapper breaks direct-child selectors
such as `.roomTools > button`; use a component-owned style or explicit shared
control class, not an assumed ancestor rule. Verify computed border/background,
focus and disabled states in the production build, including the closed trigger
in each host at phone/tablet widths. Run the host's responsive tests as well as
the new dialog's tests; a visible class name is not a styling check.

## 5a. Playback surfaces

On any surface whose primary object is a running transport (Guitar Night room,
karaoke stage, song practice), **Space toggles play/pause — always**. A focused
mute chip, slider or panel button must not steal the key; only real typing
surfaces (text inputs, textareas, selects, contenteditable) and modifier
chords keep it. Install
[`installSpacePlaybackToggle`](../../src/lib/space-playback.ts) from the
component that owns the transport, for exactly its lifetime — do not hand-roll
per-page Space handlers. It listens in the capture phase and suppresses the
focused button's own Space activation (Enter still works for keyboard users).
The main-app tab shell already routes Space via
`useKeyboardShortcuts` — this rule is for standalone entries and new surfaces.

## 5b. Audible envelopes

Anything audible — every start, stop, pause, seek, and live volume write —
follows [.claude/memory/audio-pop-free-playback.md](../../.claude/memory/audio-pop-free-playback.md):
exponential attack from the 1e-4 floor (Studio's run start is the one
exception: a 10 ms raised cosine, `openRunEnvelope`), release via
`setTargetAtTime(0, now, len/5)` with the source stopped only after
`len + slack`, linear dips only inside continuous material (seeks). Use the
existing implementations — `createPreviewPlayer` for media elements, the
audio-engine release/bus primitives for synth voices, the stem-mixer
transport for multi-track buffers — rather than hand-rolling a shape. This
pop has shipped, and been re-fixed, more than once; the full history is in
[MISTAKES.md](MISTAKES.md#release-audio-with-settargetattime-and-stop-after-the-tail--never-a-linear-ramp-to-zero).

## 6. Tests

| Kind              | Location                                            | Runner             |
| ----------------- | --------------------------------------------------- | ------------------ |
| Unit, algorithmic | `src/tests/` (197 files)                            | Vitest             |
| Unit, colocated   | `<module>.test.ts` beside source (38 in `src/lib/`) | Vitest             |
| End-to-end        | `src/e2e/` (34 files)                               | Playwright         |
| Behavioural specs | `docs/specs/*.ears.md`                              | prose, EARS format |

**New unit tests are colocated** — `<module>.test.ts` beside the source.
`src/tests/` keeps cross-module and integration tests. A colocated test moves
and dies with its subject, which matters during
[the refactor](REFACTOR-PLAN.md). The 197 existing files in `src/tests/` stay
where they are.

Pointer-driven controls (drag, scrub, swipe) need a real-mouse Playwright spec
that fails before the fix and passes after, tagged `@smoke`. Synthetic events
pass against broken code.
Touch-enabled controls also need native touch swipes starting on their real
child targets, followed by tap and cancel paths. Resizing a mouse viewport does
not exercise implicit touch capture; see `session-drummer-touch.spec.ts`.

## 7. Comments and file headers

Every module gets a banner header — 581 files use this exact form:

```ts
// ============================================================
// Name — one line saying what it is
// ============================================================
//
// Optional body: why it exists, the invariant that is easy to break, the
// gotcha that cost someone an afternoon. Skip if there is nothing to say.
```

The header is load-bearing: `scripts/gen-agent-index.mjs` harvests the first
sentence into [INDEX.md](INDEX.md). A file with no header shows up there as
`_(no header comment)_`. Falls back to a JSDoc block directly above the first
export.

Document **why**, not what. The signature already says what.

**This is a convention, not a gate.** CI does not fail on a missing header —
enforcing it would only produce filler headers, which read as documentation
while saying nothing, and those are worse than an honest blank. The rule is:

> Adding a module to `src/features/`, `src/lib/`, `src/stores/`, or
> `workers/` — give it a header. Substantially reworking one — check the
> header still describes what the file does.

The `_(no header comment)_` entries in the index are the worklist. If they
start accumulating, that is the signal to do a pass, not to add a CI rule.

## 8. Formatting

CI is the affected-code formatting authority. PR Gate checks the generated
index and diff whitespace before installing dependencies, then runs
non-mutating changed-file Prettier and ESLint plus the typecheck, tests, and
builds for each affected workspace. Root `pnpm check:ci` remains available as
the equivalent non-mutating syntax gate for the main app. Once per work item,
before its first PR push, run `pnpm pr:prepare`; it regenerates the index and
applies Prettier and ESLint fixes only to files changed from `origin/main`. Run
the relevant workspace typecheck separately, also once. `pnpm check` remains
available as a full-tree local fix pass, but it is not a per-commit gate. Do
not hand-format; do not argue with the formatter.

No emojis anywhere — code, UI, logs, commits, PR text. Use an SVG icon
component from `src/components/icons`. Most draw at 24 px unless given a size,
and none shrinks in a flex row (`src/styles/icon-size.css`): in a smaller box,
size it.

## 9. Copy and languages

The app's words go through the language layer in `src/lib/i18n` (the header
of `copy.ts` explains its parts). A surface moves its copy in two pull
requests: the English move, then the translation.

**The English move changes where the English lives, and nothing else.**

1. Pin tests first: render or call each piece with sample values and assert
   the exact English, a count's one and other included. Later commits leave
   those tests passing and untouched. Pin a block whose words follow an
   element (a step's number, an icon) by its whole text: the English diff
   reads those words as built with values, and a `toContain` holds only part
   of them.
2. Put the English in `<surface>.messages.ts` and read it through
   `defineCopy` where the words were (`LIBRARY.title`, `LIBRARY.left(count)`):

   ```ts
   const EN = {
     title: 'Your library',
     left: plural({ one: '{n} song left', other: '{n} songs left' }),
   } as const
   export const LIBRARY = /* @__PURE__ */ defineCopy('i18n:library', EN)
   ```

3. Run `node scripts/i18n-english-diff.mjs origin/main` and quote what it
   prints in the pull request. It must say the static English held; name the
   pin test behind each string built with values that it lists, and behind
   each static string it lists as built on the other side: a `select` case
   or a `plural` form the other side built from a template, a sentence made
   of a template and a fallback phrase of the same files, or a one-word
   `select` case that is its own key (`gold: 'gold'`), which the old code
   may have drawn from an id. The pin behind that last one reads the word on
   the screen that draws it, since no string of the old code holds it. The
   script reads only the files the change touches: a static string it lists
   as only on one side may come from a template in a file the change left
   alone, which then belongs in the change ([MISTAKES.md](MISTAKES.md)).
4. Walk the surface in the pseudo-language in its component tests
   (`setAppLocale('en-XA')`, then `untranslatedText`): assert that nothing
   is left in plain English but names and other surfaces' words, each named.
   Where a message fills another's placeholder (a room's name in a door's),
   sweep with `plainEnglish` (`src/tests/helpers/pseudo-sweep.ts`), which
   reads the nested brackets that `untranslatedText` reads flat.
5. Ask of each line: does it draw a number? A decimal, a percentage and a
   count that can pass 9,999 are written by `src/lib/i18n/format.ts`, never
   by `toFixed` or a `%` in code ("A number", below). The walk of step 4
   reports one written by hand.

**The messages.**

- Whole sentences, one message each, with `{name}` placeholders. A sentence
  built from fragments cannot be translated: word order differs.
- A count is `plural`, a place `ordinal`, a choice between sentences
  `select`. A function leaf is the last resort, for what none of them says.
- A choice by a value's sound or kind (a or an before a note, the device in
  hand, a voice type) is a `select`, and a case may carry placeholders:
  `heard: select({ a: "That's a {note}.", an: "That's an {note}." })`, read
  as `COPY.heard('an', { note })`.
- A number the English writes in words ("All ten. Clean.", "about two
  octaves") stays in words: a `select` keyed by the count's digits up to the
  last one written out, and a `plural` for the counts past it. A count the
  English says the same way at every number ("Entry {index} of {n}") is a
  `plural` with `other` alone, so a language that inflects can add its
  forms.
- Never read copy at module scope (`const ITEMS = [{ label: LIBRARY.title }]`).
  That runs once, before a translation loads, and stays in English. Read it
  in JSX, a memo or a function. The function child of a `<Show>` or a
  `<Match>` runs once too, as it mounts, so a string it returns stays in the
  language it opened in: give it JSX, or a fragment around its words
  ([MISTAKES.md](MISTAKES.md)).
- Copy that only a build with Cloud shows goes in
  `<surface>.cloud.messages.ts`, read only inside the `KARAOKE_IMPORT`
  branch, and its id goes under `carriedWith('KARAOKE_IMPORT')` in
  `KARAOKE_STAGE_2` (`apps/mercurypitch/scripts/assert-bundle.mjs`), beside
  the surface's own switch where it has one (First note's:
  `carriedWith('PREMIUM_EXERCISES', 'KARAOKE_IMPORT')`). Copy that an iOS
  build folds away as well (Play's review access) goes under the same heading
  in `KARAOKE_STAGE_2_ANDROID` there: in the first list, every iOS build
  would fail for want of it. A shared surface's messages stay in every build,
  folded branch or not. The repository test in
  `apps/mercurypitch/scripts/bundle-languages.test.mjs` lists every Cloud
  surface by file, so a new one is one more entry there.
- Note names (C D E F G A B, with octave numbers) are never translated. The
  names stay in English in every language: Mercury Pitch, Merc, Cloud, Ear
  Lab, Legend, Karaoke. A famous singer's nickname ("The King of Rock and
  Roll") is a message, and its note asks for the one a language already has,
  or the English where it has none (`legend-epithets.messages.ts`). Merc
  speaks English only; his bubble shows the translated line, as a subtitle.
  A room's line reads its words in a getter,
  `line('intro-stop', () => MERC.introStop)` (First note's merc-lines.ts),
  and keeps its id, which names his English recording in every language.
- No em or en dash in any language, English included, and none of a
  language's banned words (`src/lib/i18n/banned-words.ts`).

**The gates.**

| Gate              | What it holds                                                                                                        | How to run it                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| English diff      | A move keeps the English                                                                                             | `node scripts/i18n-english-diff.mjs origin/main`                                                |
| `checkCatalogs()` | Each catalog against its English: keys, placeholders, plural forms, budgets, dashes, banned words, stale keys        | `npx vitest run src/lib/i18n`, and `npx vitest run src/i18n-catalogs.test.ts` in the native app |
| LANGUAGES         | A bundle carries the languages its build offers: a catalog for every surface in a language the store ships, no other | `node apps/mercurypitch/scripts/assert-bundle.mjs apps/mercurypitch/dist` after a native build  |
| Cloud             | Cloud's messages filed under its switch, and none of Cloud's words, in any language, in a build without Cloud        | The same, on a build with `MERCURYPITCH_OFF=KARAOKE_IMPORT`                                     |
| First paint       | No catalog loads before a page's first frame                                                                         | `pnpm run build:e2e`                                                                            |
| Pages             | A page of the website offers a language once it is whole in it, and no build the site deploys offers more            | `npx vitest run tools/page-words.test.ts`; `node scripts/assert-page-languages.mjs dist`        |

The languages a build carries are the LOCALES row of
`apps/mercurypitch/store-contents.mjs`; the pseudo-language comes with the
Developer screen and never reaches a store binary. A language joins the
store column together with the lists the phones read themselves
(`CFBundleLocalizations` and a `<lang>.lproj/InfoPlist.strings` on iOS,
`locales_config.xml` on Android): `apps/mercurypitch/src/store-languages.test.ts`
holds them to the column. Message files are exempt from the file size
ratchets ([METRICS.md](METRICS.md)).

**More patterns.**

- A count in a sentence that names the device in hand ("{n} songs could not
  be removed. They are still on this iPad.") is one `plural` per device,
  picked in code by `deviceNoun()`, since a `select` case cannot hold a
  `plural` (`songsStuckLine` in
  `apps/mercurypitch/src/shell/settings/imported-songs-copy.ts`).
- A list built at module scope keeps its shape and reads each word in a
  getter (`get title(): string { return LICENSES.libraries }` in
  `licenses-list.ts`). Spreading an item reads its getters, so spread it
  only where the list is shown.
- A function in a file every build carries may read Cloud's messages when
  only Cloud's code calls it (`importedSongsValue`, which only the Karaoke
  screen's Cloud groups call): a build without Cloud drops the function and
  its messages, and `assert-bundle.mjs` on that build proves it.
- A walk names the words of a surface that moves in a pull request of its
  own (`plainEnglish(container, { names: ACCOUNT_WORDS })`) rather than
  listing them as left in English: a list fails once those words move, and
  a name holds on either side of that move.

**Lines with elements, names other files read, and Cloud's getters.**

- A sentence with an element inside it (a link, an address in bold) is one
  message with a placeholder where the element goes. Read it with its slots
  left as written and draw it with `withSlots` (`src/lib/i18n/rich-text.ts`):
  `withSlots(SIGN_IN.accept(slots('terms', 'privacy')), { terms: () => <a href={TERMS_URL}>{SIGN_IN.terms}</a>, ... })`.
  Its walk reads the block as the one line a singer reads, with
  `plainEnglishAcross(root, 'p')` (`src/tests/helpers/pseudo-rich.ts`).
- Split a block into messages at its sentences, never inside one. The
  English diff passes a sentence that a template on the other side holds
  whole, and the words beside an element at a template's start or end; it
  reads a JSX entity (`&apos;`) as the page shows it.
- A sentence the English says only for one, with no number in it ("A
  voiceprint made on this phone before signing in..."), is a message or a
  `select` case of its own, beside a `plural` with `{n}` in every form for
  the counts: each form of a translated plural holds every placeholder its
  English forms hold, so a form without `{n}` cannot stay without it in
  another language (`voiceprint-ask.messages.ts`). A sentence that agrees
  with a count it does not show (is or are) is a `select` by `one` and
  `more`.
- An exported constant another file reads (`ACCOUNT_ROW.label`,
  `KEEP.notNow`) keeps its name and shape as getters over the messages, as
  a list built at module scope does (above), so the reading file needs no
  edit and reads the copy where it draws it.
- A getter or a function that code in every build reads (`KEEP.freeSong`,
  which Keep reads in every build) returns Cloud's words only behind the
  switch, tested in its own body:
  `IS_NATIVE_BUILD && !KARAOKE_IMPORT ? '' : KEEP_CLOUD.freeSong`. A
  caller's `<Show when>` is decided as the app runs, and an object's
  getters stay with the object, so only that test leaves Cloud's module out
  of a build without Cloud.
- A slot's budget is its width at 390 by 844 in a store-contents build over
  the wider average character advance of its English and the glossary's
  Spanish, in the slot's font. Write the font and the width over `BUDGETS`,
  so the next language can be held to it, and give a message two slots
  share the smaller budget, naming both.
- Words that never wrap (the import's button, `white-space: nowrap`) leave
  their box on the narrowest phone first, so their budget is the slot's width
  at 320 px (`importSong` in `karaoke-import.cloud.messages.ts`).
- Two slots with one English word are two messages where the wide one wants a
  longer word than the narrow one can take, each with its own budget. Weight's
  answers stand on two pads and, small, under the desk's two strips
  (`weightPad` and `weightStrip` in `desk-drills.messages.ts`): "The first" and
  "The second" fit both, and Spanish has room for its article on a pad alone.
- An average is a guess until it is drawn. Put a text of the budget's length
  in the slot, in the built app, once in English and once in Spanish, with
  the other texts of its row at the length of theirs, and shorten the budget
  of whatever wraps, is cut or leaves its box. Seven of the Karaoke studio's
  budgets were too long by a character or two (`karaoke-studio.messages.ts`,
  `karaoke-playlists.messages.ts`, `karaoke-song-card.messages.ts`). Fill a
  slot that takes one word with letters alone, since a space is narrower than
  any letter: with one in the text, a stop of the Guitar's signal flow, 62 px
  wide, passed at 10, and a word of 10 is 64 px (`guitar-tools.messages.ts`).
- Budgets cost a phone nothing: the tests read them and a build leaves them
  out (`withoutLimits` in `scripts/vite-i18n-languages.mjs`). It knows
  `{ budgets: BUDGETS }` and a table written in its place, and fails the
  build on any other form.
- A translation costs a page in English alone nothing either: the app's build
  leaves out the loaders of the languages it does not offer, and the
  website's all of them, as its pages load their words by the page
  (`withoutLoaders`, in the same file). Write one as
  `{ es: () => import('./x.messages.es') }`, in the call to `defineCopy`. The
  build fails on any other form.

**Words another part still reads, a lazy component's words, and slots no local
build opens.**

- A plain string that another part's screen still reads (`BLOCK_WORDS`,
  which the Community result screen draws) has no shape to keep as
  getters, and a read of the messages at module scope breaks the rule
  against it. Export it from the English object (`SINGER_SHEET_ENGLISH` in
  `singer-sheet.messages.ts`) and name its reader in its doc comment: that
  screen keeps its English, unedited, until its own move reads the
  messages.
- A function that says a figure in words, read by a surface that stays in
  English as well (`beatWord` in `src/lib/ear/beat.ts`, "a beat every 1.4 s",
  which the website's lessons say too), is cut at the figure. The arithmetic
  and which way of saying it stay in the library (`beatFigure`), with the
  English beside them for that reader. The moved screen says the same figure
  from messages in a file of its own (`beat-rate.ts`), so a lesson's page
  still loads no language layer. A test holds the two to one English
  (`beat-rate.test.ts`).
- A messages module that a lazy component and a file in the main chunk
  both read is bundled whole into the main chunk. The singer sheet's own
  words load with the app since its move, as `singer-sheet-copy.ts`, which
  the Blocked singers screen keeps in the main chunk, reads the same
  module. Say so beside the chunk list, and where the bytes matter, give
  the lazy component's own words a module of their own.
- A slot no local build opens (a screen that waits on an account's answer,
  a lazy sheet nothing in that build opens) is measured in the
  store-contents build all the same: draw its markup in a page of that
  build with the classes the build carries, a global class inside the
  screen that hosts it, a CSS module's from the names its chunk holds
  (`_name_hash_line`) with the chunk's stylesheet added, in a box as wide
  as its container at 390 px.
- A screen over what the phone keeps opens in a local build with rows of its
  own: write them into the app's database from a page of that build
  (`MercuryPitchDB`: songs, their files, groups, playlists) and load it again.
  A song of the import's queue goes on from where it was: name it in the
  queue's own list too (`karaoke-room-imports` in the browser's storage) and
  answer the song server in the page. The app marks any other song still
  being split as interrupted when it starts, so
  only a component test draws that one's lines.
- A screen that listens (the Karaoke room's finder, the studio's Sing view)
  opens in a local build too. Chromium plays a WAV into the microphone
  (`--use-fake-device-for-media-stream` with
  `--use-file-for-fake-audio-capture=<file>`): write a song into the database
  whose fingerprint holds the WAV's own tune, and the screen finds it. A
  silent WAV brings up what it says when it hears nothing. How sure it is
  follows the moment of the picture, so compare two builds there by their
  words, not by their pixels.
- A lazy module may read its messages once, as an error is built
  (`piano-project-import.messages.ts`): a language's catalogs are one chunk,
  so the module's own is there before the module is. The error keeps the
  language it was built in, and the line drawn around it follows a change.

**A screen the website draws too.**

- The app and the website draw the same Karaoke stage, score card and
  lyrics uploader. The app's phase moves the words the app draws and leaves
  the rest: where a line is `IS_NATIVE_BUILD ? app : web`, the app's side is
  a message and the web's stays a string beside it, until the website's own
  phase (`errorLine` in `LyricsUploader.tsx`, `replayLine` in
  `use-karaoke-voice-capture-controller.ts`). A line both draw is one
  message, and the website reads it in English.
- Pin and walk such a screen with `IS_NATIVE_BUILD` mocked on and the props
  the native room gives it, so a web line the app would draw is listed as
  left in English. Read the caller before calling a word drawn: the stage
  says "No synced lyrics for this song yet." only without a prop that the
  mixer always passes. Read the stylesheet too: "Options" stands in the
  Guitar room's phone button, which is drawn only at the widths where a chip
  hides its label. The pull request lists the words only the website draws,
  and the words no screen draws.
- In a file whose words are nearly all the website's (`UvrPanel.tsx`, the list
  of songs in the app's Karaoke studio), the words to move are the ones a
  phone draws. Pin and walk the native screen with the real file in it
  (`karaoke-studio-pseudo.test.tsx`), so a word left behind is listed
  whichever file holds it. Leave the website's as they are written:
  `assert-bundle.mjs` looks for the website's pages in the app's bundle by
  strings of theirs (`SONG_PAGES`: "Processing Audio" and "Back to Upload" in
  this file), and a messages module the app carries would bring those in.

**A page of the website in another language.**

- The website is translated page by page. `src/lib/i18n/page-languages.ts`
  names each page's first file and what it offers besides English: all five
  languages on the Ear Quiz, Break a glass and Voice Mirror, and nothing yet
  on the others. To switch a page on, write the languages into its line,
  `languages: ['es', 'de']`: the browser's language, the row "Language" and
  the files of words all follow from that table.
- A page is whole in a language or does not offer it. It is asked for every
  surface that its first file imports, now or later (`tools/page-reach.ts`),
  and a build stops at the first page that has no catalog for one, naming the
  surface. So once a page offers Spanish, a messages module that it comes to
  import brings its Spanish along, in the same pull request. English that
  still stands in a page's code is not seen there: it moves into messages
  first.
- A page's first file draws inside `inPageLanguage(page, draw, title)`
  (`src/lib/i18n/page-language.ts`). English is drawn at once and loads
  nothing. Any other language waits for its words, 1.5 seconds at most; after
  that the page is drawn in English and changes where it stands. What a page
  paints once, as it opens, keeps the language it was painted in. What stands
  outside the page's own tree asks `pageWordsPending()` first, as the cookie
  banner does (`ConsentBanner.tsx`).
- The words come in `i18n-<lang>-base`, for what small pages share, and
  `i18n-<lang>-<page>` (`tools/page-words.ts`). A page loads its files whole
  before its first frame, so a part that comes in a late chunk finds its words
  there and never shows in English first. A catalog imports the layer and
  nothing else, or the build stops.
- To read a page in the languages there are before its line says so, build it
  with `VITE_PAGE_LANGUAGES=mirror` (names with commas between them, or
  `all`). What has no catalog yet stays in English there, and the build lists
  it. `build:e2e` sets the switch for the pages whose specs read Spanish, and
  no build the site deploys may (`scripts/assert-page-languages.mjs`). The dev
  server cuts the words as it starts, so start it again after a page gets a
  new messages module.
- A choice in the row (`LanguageRow.tsx`, in the foot of a small page and in
  the app's Settings) is kept on the device and loads the page again, since
  much of what is drawn read its words once. So a small page has the row where
  a new load loses nothing: `LegalLinks` takes `languages={false}` for a
  screen where somebody sings, or has a result that is kept nowhere.
- The browser specs read the site in US English (`locale` in the three
  Playwright configs), whatever the machine speaks. A spec of another language
  says so: `test.use({ locale: 'es-ES' })`, as in `page-language.spec.ts`.

**Names another package owns, and a kit the rooms read.**

- A word that already moved is read where it lives, never made a second
  message. Merc's nine exercises are named by their rooms' titles
  (`screen-titles.messages.ts`, in the app package, which nothing under
  `src/` imports): code under `src/` reads them with `exerciseName(id)`
  (`src/stores/exercise-names.ts`), which the shell fills from those titles
  through its API (`exerciseName` on `NativeShellApi`), as the Legend card's
  words cross the same seam.
- A kit's words that rooms read keep working while each room moves in a
  pull request of its own. Add the whole-message form beside the helper
  that glues words together, keep the old export as it was until the last
  room that reads it moves, then remove it (`countNearText` in
  `glide-run.ts` took over from `countNear` once Lip roll and Ng slides
  moved), and put a word several rooms write in the kit once
  (`ROOM_KIT.yourTurn`): each room switches, and drops its own copy, when
  it moves.
- What an engine or a store says in a notice is in
  `src/lib/app-notices.messages.ts`, read as the notice is raised: any room
  may be open under it. Look on which pages the file loads before it reads a
  message. `mic-errors.ts` is in the first paint of pages that draw none of
  its sentences, so it keeps its English and gives each failure a `kind`,
  which travels with the sentence (`onMicStateChange` in
  `practice-engine.ts`). The app writes its own words for a kind, the ones
  Merc's rooms use, at its own end of the call (`micStartWords` in
  `src/components/room-kit/mic-start-words.ts`), behind `IS_NATIVE_BUILD`, so
  no page of the website loads them for it.
- The crash screen reads its own module and nothing of a room's
  (`src/components/crash.messages.ts`): it opens when something is broken,
  and with no language loaded it says its English. What it copies for support
  is English in every language.
- Piano and Guitar name the same control from one module, `INSTRUMENT_BAR`
  (`src/components/shared/control-bar/instrument-bar.messages.ts`): both
  bars read it, and so does a phone's stage, which has no bar. The notice
  both rooms give when the microphone does not open stands there too
  (`micUnavailable`). A finished run is `RUN_SCORE.name`, its first line
  `RUN_SCORE.complete`, `runGrade(percent)` and `runFacts(notes, maxCombo)`
  (`src/components/shared/run-score-copy.ts`): a page hands them its numbers
  and keeps no grades of its own. The Guitar's 3D view reads the bar's words
  as well, but its card's English is another ("Keep practicing!", "12×
  combo"), so past `RUN_SCORE.complete` that card has its own words
  (`guitar-3d.messages.ts`). What one room alone says goes in that
  room's module (`PIANO_ROOM`, `GUITAR_ROOM`), and so do the words on a text
  button of its own that the bar has a symbol for: Play, Pause and Stop
  share a full row in Transcribe (`playAudio` in `guitar-modes.messages.ts`),
  which has no room for what a symbol's name may take. Measure a word they
  share in both: the Guitar room draws the song bar and its status line on a
  phone held upright too, where Piano has two chips of its own.
- A module lives where its reader may import it. Nothing under `src/lib` may
  read one under `src/components`, so the song picker's status lines, which
  a hook in `src/lib` writes, are in `src/lib/midi-picker-status.messages.ts`
  beside the hook, and not in the picker's own `midi-picker.messages.ts`.

**Slots that share a row, placeholders longer than their values, and words
kept for later.**

- Two slots in one row where neither shrinks (the Sing room's key chip and
  microphone chip) each get the row less the other at its widest English.
  A slot the layout moves to a line of its own when it does not fit (the
  melody's chip, which wraps under them) takes nothing from either budget.
  A control that caps its own width (a `<select>` at `max-width: 170px` in
  the options sheet) is measured to its cap, not to the room beside it.
- A row that scrolls sideways cuts no word off, however long: the bar over
  the Guitar's 3D view is 1,272 px wide in a window of 338. Its limits keep
  what a player reads together inside the window at once: three switches, the
  speed beside its three choices, a step beside the button that starts the
  loop (`BUDGETS` in `guitar-3d.messages.ts`).
- A line that may wrap is a tight slot where its second line pushes
  something off. On a sheet with its buttons at the foot, the Cloud offer,
  that line comes out of the empty room over them. Measure the room with a
  phone's insets as well as without: the offer has 111 px at 390 by 844, and
  30 px on an iPhone of that size, so its titles are held to one line. A
  sheet takes the insets in with the theme as it opens
  (`src/components/portal-skin.ts`): set `--safe-top` and `--safe-bottom` on
  the root before that.
- A budget counts a placeholder as written. Where every value a placeholder
  takes is shorter than its name (`{low}` and `{high}`, note names of at
  most three characters), the budget gives the difference back and says so
  over `BUDGETS` (`range` in `sing-take.messages.ts`), or the English is
  over its own slot.
- A budget leaves out the three marks that take no room: a word joiner
  (`\u2060`, no break here, as after the hyphen of `E-Mail`), a zero-width
  space (`\u200b`, a break may come here, as in `Singen/Spielen`) and a soft
  hyphen (`\u00ad`, a long word may part here, as in `Erscheinungsbild`).
  Write them as escapes. The bundled Inter has no non-breaking hyphen
  (U+2011).
- Words a component shows later, such as an error after a run fails, are
  kept as a kind and read where they are drawn (`RunError` and
  `errorCopy()` in `MicLatencyWizard.tsx`). A string kept in a signal stays
  in the language it was read in. Where one of the reasons is the text of a
  thrown error, no list of kinds holds them all: keep a reader in an object,
  `{ read: () => string }` (`loadErrorLine` in
  `useStemMixerAudioController.ts`), since a Solid setter handed a bare
  function calls it.
- An object handed on with its words (an import's refusal, `{ title, body }`,
  which a sheet keeps while it is open) keeps its shape and reads them in
  getters, made by one helper over the messages (`refusing` in
  `src/features/karaoke-room/karaoke-import-checks.ts`). Its readers stay as
  they were, and its values (a file's size, a song's length) stay those of
  the moment it was made. What keeps one word of it keeps a function,
  `why: () => refusal.title`: the word itself stays in one language.
- A status line that many places write, each with values of its own, is kept
  as a function: `say(() => MIDI_PICKER_STATUS.loaded(notes, { song, track }))`
  in `src/lib/use-midi-song-picker.ts`, whose `importStatus()` still gives
  its readers a string. The values stay as they were when it was said, and
  the sentence follows the language.
- An error of the app's own whose English other screens still draw gets a
  class (`NoPlayableTracksError` in `src/lib/tab/gp-import.ts`). A screen that
  has moved knows the error by it and writes a message of its own
  (`tabRefusedLine` in `GuitarPage.tsx`), and the text the error carries
  stays in English for the others: Guitar Night, the Lab, and a worker, whose
  answer holds the text and not the class.
- A sentence that one device tells another goes over in English, as it always
  has, for an older app, and beside it go its code and its values (`why` on
  the sync session's frames, `src/lib/sync/sync-protocol.ts`). The code is the
  message's key, so a key of `sync-reason.messages.ts` keeps its name. Keep
  that pair, not the line: `syncFailureLine` (`src/lib/sync/sync-words.ts`)
  writes it where it is drawn, the English as it came in English, and in any
  other language the code's sentence, or a general one for a code this app
  does not know. Take nothing off the wire on trust: `BRINGS` there names the
  values each code needs. A size inside the English sentence is English in
  every language of the sender (`bytesInEnglish`,
  `src/lib/fetch-progress.ts`), and goes beside it in bytes, for the reader's
  own words and marks (`formatBytes`). Test it with two copies of the app, a
  language each, over a wire of text, and again with the new fields taken off,
  as an older app does (`src/stores/sync-two-devices.test.ts`).
- Words that a page on another screen paints are sent by the app that knows
  the language (`words` on the TV stage's messages,
  `src/lib/tv-stage/stage-words.ts`). The page keeps its own English for an
  app that sends none, so it loads nothing of the language layer, and a phone
  in English sends none, so its messages stay as they were. Compare what is
  sent by what it says before sending it again: each part of a language that
  arrives has every message read once more (`phone-words.ts` beside it). A
  sign the page sets beside a figure is one of the words (`percent`, after a
  song's score): new ones go last, so an older page passes them over and an
  older phone leaves the page its own. Look for what the page shows before the
  first message, too: a TV shows the stage before any room is open
  (`native-tv-stage.ts` in the native app).

**Lines whose words turn on a value, and objects of getters.**

- A line whose words change with a value its moment gives (a note's place,
  a count) is written whole for each case and read with the values when it
  is said. Code passes the value as it is, a place as its number from 1,
  never an English word built from it: Echo's lines carry `write(fields)`
  beside their `text`, which reads a `select` on the place (a case for each
  place the English names in words, `other` with `{nth}` for the rest) or a
  `plural` on the count (`src/features/echo/merc-lines.ts`).
- An object of getters over messages (`DEMO_WORDS`) is copied with its
  getters, never spread: a spread reads each word once, at module scope in
  English, and keeps it. Copy its property descriptors instead
  (`Object.defineProperties` over `Object.getOwnPropertyDescriptors`), as
  `DEMO_COPY` does in `src/features/long-note/demo/demo-cues.ts`.
- What code builds once and a screen keeps reads its words in getters too,
  or the screen keeps the language it was built in. The Progress model
  builds each moment with its `headline` in a getter, and the ranking that
  takes a key off it copies the rest by its descriptors (`momentOf` in
  `src/features/progress/model.ts`): the spread it used before would have
  read every word there and then. A notice that waits its turn is the same:
  an unlock's `message` is a getter over what was earned (`sayingUnlocks` in
  `src/stores/notifications-store.ts`).
- A row kept in a signal, one field of which changes later, is built again by
  the function that built it (`libraryEntry` in
  `src/features/mercury-sing/mercury-sing-engine.ts`). `{ ...row, ready: true }`
  is a spread like any other, and keeps the name in the language of that
  moment.
- A list that a function builds for `<For>` keeps its words in getters as
  well (`cloudSteps` in `src/features/karaoke-room/CloudOffer.tsx`). Words
  read as the list is built follow the language too, but in a new list, and
  `<For>` draws every row of it again, its entrance with it. No sweep sees
  that: hold the rows to the same elements while the language turns
  (`cloud-offer-pseudo.test.tsx`).

**A run's rounds, a phrase in a sentence, a line picked by a field, and a
value beside words.**

- A round of a run ("Line {index} of {n}", "Key {index} of {n}") is a
  `plural` with `other` alone, as the kit's `stopOf`, so a language with
  more forms adds them.
- A phrase that stands alone and also sits inside a sentence is two
  `select`s with the same cases (`task` and `taskInLine` in
  `harmony.messages.ts`; `leap` and `leapInLine` in `leap.messages.ts`,
  whose cases carry the English article, `up-a` and `up-an`), never a word
  lowercased or glued on in code. The six voice types have three, for a name
  on its own, in a list and inside a sentence (`name`, `nameInList` and
  `nameInLine` in `src/lib/voice-names.messages.ts`), read by the type's id,
  which nothing draws. State keeps the case, not the words:
  Leap's lamp keeps the leap's kind and reads its name as it draws it.
- What a room's live region says is whole messages, each a sentence,
  joined by code with ". " in the order they are said (`HarmonyRoom.tsx`).
  No message is a piece of a sentence.
- A line of Merc's whose words turn on a field of its moment (which way
  the note went: "then E4 above it", "up to D4") is a `select` whose case
  the field picks as the line is drawn. `createFieldLines`
  (`src/components/room-kit/field-lines.ts`) builds a room's table over
  the fields of the line being drawn; the ids, the picking and the filling
  stay the kit's (`src/features/leap/merc-lines.ts`). Echo's lines pick
  theirs in the room, with `write(fields)` (above).
- A number is written in the app language's marks ("9,4", "88 %" and
  "10.000" in Spanish) by `src/lib/i18n/format.ts`, whether a message takes
  it or it stands alone: `formatFixed(seconds, 1)` for a decimal,
  `formatHundredths(88)` for a percentage, `formatPlain(count)` for a count
  that can pass 9,999, `formatSigned(change)` for one with its sign ("+2",
  "−12": the minus sign, never the hyphen `toFixed` writes),
  `percentSign()` for a sign drawn apart from its figure, and
  `localizeFigures(text)` for a text that was stored with its number in it,
  as it is drawn (`merc/TodayDone.tsx` in the Ear Lab). They keep the digits
  `toFixed` and `String` write and change the marks alone, so
  the English stays the same to the character and the rounding stays the
  code's (MISTAKES says why). Markup that has `{score}%` becomes
  `{score}{percentSign()}`, two texts as before: as one text the browser sets
  the sign a hair to the side, and the English pictures differ
  (`legend/LegendDoor.tsx`). A `plural` writes its count as plain digits, so
  hand it the figure as well:
  `LEAGUES.points(points, { n: formatPlain(points) })`.
  A whole number that stays under 10,000 goes in as it is, and a rating and
  the Mercury Index are plain digits in every language. A clock time, a
  version, a note, a bar with its beat ("3.2"), a price the store writes,
  and what is stored, compared or copied for support are no numbers here.
- A unit that is a word is a message with its figure, "12 cents"
  (`cents` in `sing-take.messages.ts`, a `plural` with `other` alone: Spanish
  has a singular for it). One that every language writes alike (s, ms, Hz, dB,
  st) stays where the message has it, with the space it has, and code sets it
  behind its figure with `withUnit(figure, 'ms')`: the space between them is a
  no-break one, so a line never ends in the figure. A size is
  `withSizeUnit(figure, 'MB')`, since French counts in octets ("14,3 Mo"), and
  the cents' sign is `centSign()`, which English alone sets with no space
  ("12.5¢", "12,5 ¢"). What is stored, or copied for support, has a plain
  space.
- `toLocaleString()` with no language writes a number as the phone's region
  does, "20.971.520 bytes" inside an English sentence on a German phone. A
  sentence that stays in English, as a worker's answer does, takes
  `toLocaleString('en')`, which loads nothing of the language layer
  (`src/features/piano-project/parse-midi-project.ts`).
- In the pseudo-language a number has marks no code types ("9٫4", "88٪",
  "10٬000"), a message's own too, so each sweep reports one that code wrote by
  hand, inside a message's brackets as well. What only looks like one (a
  version, a bar with its beat) the walk names, as it names a singer, so the
  rest of the screen's numbers are still held. `numbers-by-hand.ts`
  (`src/tests/helpers/`) lets a whole walk off, which is for a number none of
  our code writes: the store's price is the one there is. A message keeps its
  own percent sign ("{pct}% lit"), and code writes one only where no message
  has it. An area's test in Spanish reads its real screens with
  `englishNumbersIn` (`src/tests/helpers/english-numbers.ts`).
- A list a screen reader hears is joined by code with ", ", as the
  Storage screen's bar is, and its translator note says so
  (`chordsSaid` in `home-note.messages.ts`).
- A day or a list of names is written by `formatDate`, `formatDay` or
  `formatList` (`src/lib/i18n/format.ts`), never by `toLocaleDateString` or
  an `Intl` of your own: those write in the device's language, inside a
  sentence in the app's ("Sellado el Dec 17"). `formatDay` is the day a
  sentence says, "21 September 2026" in English on every device. A day the
  code wrote in a fixed `'en-US'` keeps that in English and takes `formatDate`
  in the other languages (`dayOf` in
  `src/features/progress/progress-share-model.ts`): `formatDate` alone writes
  "9 Aug 2026" on a phone set to British English, where the card said "Aug 9,
  2026". Run a pin that holds a day with `LC_ALL=en_GB.UTF-8` as well. A
  list whose English never had a comma before "and" takes `formatPlainList`
  of the same file ("Perfect, Imperfect and Plagal"): `formatList` writes one
  on a phone set to American English.
- Where the base drew a value beside JSX text
  (`Keys found at {props.level}`, `{row.landed} of {row.notes.length}`),
  read the message with its slots left as written and draw the value
  with `withSlots`, so the line keeps the base's runs of text and its
  screenshot stays the same pixel for pixel (`linesAt` and `rowCount` in
  `HarmonyResult.tsx`). Its walk reads the line whole with
  `plainEnglishAcross`.
- The English diff passes a phrase of a word or two that a string of the
  other side holds whole, among its words, and lists it with that string
  ("Up" in "Up a {size}"; "a third below" in a level's line). A phrase
  beside a slot is a line that took a value, and still fails.

**A name joined to a value, labels that grow from where they hang, and
another surface's word in a placeholder.**

- A line that joins a name and a value with punctuation in code ("Lip
  roll: 86% lit") is one message with both as placeholders
  (`card: '{name}: {line}'` in `warm-up.messages.ts`), so a language orders
  the two and chooses its own punctuation. A name read with its state
  ("Lip roll, next") is a `select` on the state with `{name}` in every case
  (`stopSaid`).
- A label that never wraps and grows away from where it hangs (a stop's
  name and line on the Warm-up's path) is measured from that edge to the
  screen's 16 px margin at every place the message is drawn, and gets the
  narrowest. Words centered on a zone as wide as the screen are held to the
  same margins ([MISTAKES.md](MISTAKES.md)).
- A message that holds another surface's word in a placeholder (a room's
  title in `next: 'Next: {name}'`) counts it at the longest English it
  holds there, and the comment over `BUDGETS` says what a longer one does
  (the button cuts it short with "…").

**What a server's refusal says, and a call that fails.**

- A refusal a phone's call can meet says a `code` beside its `error`:
  `answer(code)` in `workers/db-worker/src/answer-codes.ts`, where each
  sentence stands once. The website, older apps and an app in English draw
  the sentence. In another language the app goes by the code, which names
  the reason and not the sentence. So a code once released is never renamed
  or put to another use, and a sentence is reworded together with the app's
  line. That line has the code for its key
  (`src/lib/server-answers.messages.ts`); `failure-words.test.ts` holds the
  two together and names the codes no screen draws. A number the sentence is
  built with is a field of its own (`retryAfter`).
- The worker is released with the website and the app through the stores, so
  either may be the older one. Test a screen against the sentence alone and
  against the sentence with its code, in English and in the pseudo-language
  (`account-answers-english.test.tsx`, `account-answers-pseudo.test.tsx`).
- A call about the account throws an `AccountError`
  (`src/lib/account-error.ts`), whose message is the English a screen draws
  and whose `own` is the key of the call's line
  (`account-errors.messages.ts`). The English stands in the service as well:
  many of the website's pages load these services before they paint, and in
  English the messages would only add weight there. `account-lines.test.ts`
  makes each call and holds the two together, so reword both.
- A screen keeps the error and asks `failureLine(error, fallback)`
  (`src/lib/no-answer-copy.ts`) where it draws the line. In English that is
  the error's own text, or that the servers could not be reached where the
  call reached nobody: what `fetch()` throws without a network is the
  browser's own line ("Load failed" on an iPhone), which no screen draws. In
  another language it is the words the native shell hands in
  (`installServerWords` in `apps/mercurypitch/src/shell/server-words.ts`), or
  a page of the website with its own words (`src/lib/service-words.ts`):
  the server's reason, else the call's line, else the screen's `fallback`,
  and never the server's English. What decides by an error's text reads its
  `message`, which stays English (`RESET_LINK_DEAD` in
  `ResetPasswordPage.tsx`), or its `code`.

**A name the server sends for one of the app's own, and words that a shell
and a lazy room both say.**

- The app writes the name of a thing of its own from a message, even where
  the server sends one with the row: the Founder on a Legend's board
  (`entry.isFounder` in `LegendDoor.tsx`) and the ladder's last rung, which
  arrives as "???" (`rung.isMystery` in `league-lines.ts`). The row's flag
  picks the message, never the name it came with, and the pin draws the row
  with the name the server sends today. A singer's name and the six rungs'
  names stay as they are sent.
- A badge and an achievement come with their English name and lines, seeded
  from `src/db/seed-data.json`, and are drawn through `markName`, `markLine`
  and `markHow` (`src/lib/mark-words.ts`), which find the message by that
  name. The grant engine, the records and a notice keep the server's, so
  only what draws a mark reads these. In English each hands the server's
  text back. The table of the 78 for the other languages is a chunk of its
  own, and a read never asks for it: whoever loads a language awaits
  `loadMarkWords()` first (`loadLanguage` in
  `apps/mercurypitch/src/shell/app-language.ts`, `sayServiceWords` on the
  website), and so does a test that reads a mark in one. A message stands in
  only for the English it was translated from, so a line reworded on the
  server alone is drawn as it was sent. Reword the seed and the message
  together: `mark-table.test.ts` holds one to the other, and is the pin of
  the strings the English diff lists for these two modules, since the script
  reads no JSON.
- A Legend comes the same way: its title and its line are drawn through
  `legendTitle` and `legendDescription` beside those three, from
  `src/lib/legends.messages.ts`, by the English title it is sent with. The
  board, a take and a saved run keep the server's. The website's card on
  Home reads them the same way; its past Legends and the stage stay in
  English until their words move. So a row added to
  `scripts/legend-queue.mjs` needs its two messages in every language, which
  `mark-table.test.ts` asks for, before it is posted: a build without them
  draws that Legend in English.
- A room that loads on demand, and what speaks of it outside the room (the
  More sheet's row, a card in the Sing room), take a messages module each:
  `legend-card.messages.ts` loads with the app, and
  `legend-room.messages.ts` stays in the room's chunk. The shell reads its
  own through a file that reads nothing of the room's (`legend-close.ts`): a
  lines file over both modules would bring the room's into the main chunk.
  A build's chunks show it.
- A button whose English already runs into its padding has that English's
  length for its budget, no more, and the comment over `BUDGETS` says so
  (`back` in `legend-room.messages.ts`).
- A walk opens the screen in English, turns the app to the pseudo-language
  with the screen open, and sweeps then (`leftInEnglish` in
  `legend-pseudo.test.tsx`). A word read once, as the screen mounted, stays
  in English and is listed; a walk that mounts the screen in the
  pseudo-language passes it. It counts the lines it swept too, so a state
  that drew nothing fails. `turned(root, names)`
  (`src/tests/helpers/language-turned.ts`) does the three for a bar of
  symbols: the lines before the turn, the lines after it, and those that
  still hold a plain letter. Name to it only what this screen writes plain:
  "Hz", named out of habit, hid a tip left in English whose one word it was
  (`guitar-tools-pseudo.test.tsx`). A sheet drawn through a `Portal` stands beside
  the test's container, so a walk of a screen that has one sweeps
  `document.body` (`src/features/ear-lab/merc/bench-pseudo.test.tsx`).
- What a screen keeps in `localStorage` (a list closed, a view chosen) is
  still there in the walk's next state, which then draws less and passes.
  Clear it before each state.
- A walk shows that what it opened is moved, and says nothing of a message
  no state of it drew. Hold it to its module: mock the module with
  `noteAsked` and end with `neverAsked(id)`
  (`src/tests/helpers/messages-asked.ts`), which lists each message, and each
  case of a `select`, that the walk never came to. Open the state that draws
  it, or name it in the test with the reason
  (`voice-constellation-pseudo.test.tsx`). It says that a message was asked
  for once, not in every place that draws it: a notice asked for "Untitled
  song" while the sync chip and the dialog's row still drew the stored one.
  Put the English back in each place in turn, and see the walk fail.

**The Ear Lab: what a station hands the two drill shells, and a count in
words.**

- A messages module of the Ear Lab has an id that starts `i18n:ear-`:
  `i18n:leap`, `i18n:echo` and `i18n:home-note` belong to Sing's rooms. The
  Ear Lab's Leap and Echo are drills of its own, so `exerciseName(id)` never
  names them.
- A station hands a drill shell (`ThresholdDrillView` for a staircase,
  `IdentificationDrillView` for naming) its words as props, and reads each
  from its own messages where it draws the shell (`prompt={GRID.prompt}`),
  so the shell reads it again each time it draws it. A prop that is a
  function (`revealName`, `revealLine`, `slipNote`) reads its message when
  it is called. A list the station builds for the shell (`choices`,
  `lessonSet`) is built in a function or a memo: a constant in the
  component keeps the language it opened in.
- A verdict is one whole sentence of the shell's, with the station's answer
  in its placeholder: `right` is "Yes. {answer}." and `wrong` is "That was
  {answer}. Listen again." (`identification-drill.messages.ts`). The
  station gives the answer in two forms: `revealName` as it reads inside a
  sentence ("the first, Ti leaning to Do′"), and `revealTitle` as it stands
  alone, after "Yes." and on a round's mark ("The first, Ti leaning to
  Do′"). They are two `select`s with the same cases, as Harmony's `task`
  and `taskInLine` are (above), even where the English writes both alike:
  another language may want an article or a small letter in the sentence.
  Without `revealTitle` the shell writes the first letter of `revealName`
  in upper case, which is a rule of English, so only names that are data
  (solfege, Roman numerals, meters) leave it out.
- A pad's label stands alone, on the pad and in the rows of the plate. Where
  a sentence writes the name otherwise, the choice gives that form too, as
  `inLine`, and Merc's line over the plate reads it: "The second slipped to
  the first twice." (`PULL_DRILL.inLine`, held by
  `slip-names.room.test.tsx`). The Ear Report's line has the same two places
  and reads the drill's `inLine` too (`report-data.ts`): "Same slips to up
  the most."
- A move writes no translation, so it adds no message to a module that has
  one already: typecheck fails until somebody writes the words. A form such a
  module lacks (Contour's "The same" and "the same", beside the pad's "Same"
  in `contour-directions.messages.ts`) goes into the drill's own messages
  (`alone` and `inLine` in `contour-drill.messages.ts`), and the notes of the
  two name each other.
- A name that code cut out of another ("the fifth" and "fifth" out of
  "Perfect 5th", for the button that compares two) is a `select` by the
  item's id for each place it stands in (`compareAnswer` and `comparePick` in
  `leap-drill.messages.ts`).
- How the singer answered is a case the station names
  (`answerVerb="tapped"`), and the shell's `answered` holds a sentence for
  each: a station never hands over the verb. A new way to answer is one
  more case there.
- A staircase's lines (`levelMoves` in `threshold-drill.messages.ts`: "Gap
  12.0¢ → 9.5¢") take the station's `levelCaption` as a heading names a
  quantity, and each level with its unit as code writes it. The caption has
  16 characters at 390 px, beside a level of 8 in the run line.
- A count the English writes in words is written inside the sentence that
  says it, never read from a list of number words: in many languages a
  number changes with what it counts. A sentence with two counts names each
  case by both, `'4/12'` for "Only {list} this time, four of the twelve.",
  and a `plural` beside it writes any other pair in digits (`setLine` and
  `setLineMany` in `src/lib/ear/subsets.messages.ts`). Only the counts that
  can happen get a case, and `caseOf` in `subsets.ts` reads which those are
  off the English, as the guide's lines do (below).
- A sentence that names what it counts ("four of the five meters") is a
  message with cases of its own (`setLineMetres`), picked by a typed
  argument (`subsetLine(asked, of, 'metres')`), never a noun in a
  placeholder. A drill whose set is told by something else than its items
  (The Chart's, by the notes it leaves out) has the sentences in its own
  messages and picks them with the same `caseOf` (`setLineWithout` in
  `chart-drill.messages.ts`).
- A number the code fixes (Drift's train of eleven clicks, the first five of
  them steady) stands in a plain sentence as the English writes it, with no
  placeholder and no case. A test holds the sentence to the constant
  (`DRIFT_TIMING` in `lit-time-english.test.tsx`), so changing one fails
  until the other follows.
- A list in a sentence is joined by code with ", " up to its last word, and
  the last by a whole message for each conjunction (`listAnd` is "{list}
  and {last}"; `listOr`), read through `listWords`.
- The older bench stays in English. `EAR_LAB_WITH_MERC` is on in every build
  that ships and off under vitest, so a word that only the older bench or a
  folded branch draws stays where it is and the pull request lists it, and
  a walk mocks the switch on, as the `.room.test.tsx` files do. What such
  files share stands inside `merc/` (`time-drills.fixture.tsx`): only a test
  may import from there (`fold.test.ts`). Its `walksThrough` takes a list of
  scenes through the languages, and its `linesNow` reads every line a station
  gives the shells, those included that no element holds yet (the plate's
  names, Compare's). A stage that opens other drills (the Desk's page) hands
  over no `room`: of that one it reads the `mode` and the `status`, which
  Merc's room draws under the title and as Merc's words. Before calling a
  word undrawn, look at 1440 x 900 as
  well as at 390 px (a phone's width hides the console's notes and a tap
  pad's keycap) and at the room at rest, as the Desk's and the Field Book's
  drills open in every build. A shell's walk is given the station's words
  through `pseudoLocalize`, so what it finds is the shell's own
  (`drill-shells-pseudo.test.tsx`).

**The Ear Lab's guide: counts read off the English, a word kept in storage,
and a number between two values.**

- Which counts a sentence has in words is read off its English, never
  listed a second time: `countedLine` (`src/features/ear-lab/merc/merc-lines.ts`)
  takes the `select`'s case where the English object has one for the count,
  and the `plural` beside it, in digits, for any other.
- A table by id whose readers index it (`TASK[drillId] ?? answer`) stays an
  object over one `select`, with a getter for each case of the English
  (`wordsByCase` in the same file). An id without a case then reads
  `undefined` and the fallback holds, where a `select` read with a case it
  lacks gives an empty string.
- An English word the app keeps in storage is a key from then on
  (`'rating, settling'`, what kind of number a drill's run left on the day).
  A type lists what can be there (`MoveCaption` in
  `src/features/ear-lab/merc/session.ts`), a `select` with the same cases
  draws it, and a comment on both says the stored word stays as it is: a
  phone that changes its language keeps the day it began.
- Whose number a sentence names comes in parts: a practice's plate carries
  `owner: { drill, set }` beside its `source`, a line of its own ("Leap
  rating on this set"), and the sentence is one message for a drill, another
  for a lesson's set, and two more for the voice's own rating (`untouched`,
  `untouchedSet`, `untouchedVoice`, `untouchedVoiceSet`). A sentence that
  took the line whole would start a second one in its middle in Spanish.
- Two values a screen draws with a sign between them and a screen reader
  hears as a sentence ("11.2 ¢ to 9.4 ¢", drawn with an arrow) are one
  message drawn with `withSlots`: its values keep their elements, and its
  words go to the reader's (`TodayDone.tsx`). The arrow points from the
  first, so the translator note says which value stands first.
- A word drawn inside an instrument (an SVG `text`) neither wraps nor moves
  what stands beside it. At 390 px the drawing stands at its own size, so its
  slot runs to the next thing drawn, or to the screen's edge, at the
  narrowest place the word can stand: "80 ms late" over the sixth of The
  Grid's rods ends at the edge itself, and "The second, higher" in the round
  glass of Hairline's loupe has the least room at the widest gap, near the
  glass's top (`room-loupe.messages.ts`). Draw a long word there and look at it,
  and say over `BUDGETS` what it does past the slot: it is cut off
  (`lit-rods.messages.ts`), or it crosses a faint line
  (`lit-rhythm.messages.ts`).

**A table a whole room reads, an id drawn as a word, and files Playwright
loads.**

- A table many screens read (the Ear Lab's catalogue, its banks, its
  instruments and its stations) moves in one pull request with its shape,
  its ids and its order kept, each word a getter over a messages module
  beside it (`src/lib/ear/drills.ts` over `drills.messages.ts`), so no
  reader changes. Its pin reads every word by the id it stands under: the
  English diff compares words, and passes two names that changed places.
  Then find the readers that spread an entry or read a word at module scope
  or once as they mount. Each keeps the language it read in, so the pull
  request lists them for the parts that own them.
- Where two tables hold one name, the second reads it from the first's
  messages (an instrument's name is its drill's, `EAR_DRILLS.hairline`), so
  a translator meets it once. A name the screen spells two ways ("The desk",
  "The Desk") is two messages, and the note says a language may give both
  the same words.
- An id that code drew as a word (`quarters`, after Pulse's rating) stays an
  id where it is declared, with a comment that says so, and a `select` with
  the ids for its cases gives the words (`clearedValue` in
  `src/features/ear-lab/instruments.messages.ts`). What stood around it is
  a message that takes the word as a value (`cleared: '· {value}'`).
- A sweep passes whatever stands inside a message's brackets, a plain word
  handed in as a value too: Pulse's row stayed green with the raw id
  `eighths` in it. The pseudo-language accents every letter of a message, so
  a walk over a line that takes a word as a value also asserts that no plain
  letter is left in it (`not.toMatch(/[a-z]/iu)`, as in
  `src/features/ear-lab/instruments-pseudo.test.ts`). `plainIn(root, names)`
  (`src/tests/helpers/plain-letters.ts`) asserts it of a whole screen, names,
  tips, descriptions and spoken values included, which are all a bar of
  symbols says. A message that is only marks around its values (`station` in
  `src/features/ear-lab/merc/bench.messages.ts`, a card's whole name) has no
  letter of its own to find plain: left in English, the line looks moved.
  Hold it by its brackets, with nothing but space in `outsideMessages(name)`
  (`src/tests/helpers/pseudo-sweep.ts`). Inside another message, that one's
  brackets stand round it and hide it: read it where it stands alone as well,
  or take the outer pair off first (Color's "+24.0 dB · low-mid", in the
  drawing's name, in `color-station-pseudo.room.test.tsx`).
- A word a stylesheet draws (`content: 'Your phrase'`) is a message like any
  other. The component that has the element, or one around it, hands the word
  over as a custom property, in the quotes CSS wants
  (`'--strip-empty': JSON.stringify(word)` in `MercDrillRoom.tsx`), and the
  rule draws `content: var(--strip-empty)`. The English diff reads no
  stylesheet, so it lists the word as only at the head: say so in the pull
  request, with the pin that reads the property. No sweep reads it either, so
  the walk takes the property on its own.
- Words drawn on a canvas are in no element, so a pin and a walk read what
  the canvas was asked to draw: `readableCanvas()`
  (`src/components/falling-notes-canvas.fixture.ts`) gives jsdom's canvases a
  context that keeps each `fillText`. Read the message in the frame, so the
  next one follows the language, and measure its budget with `measureText`
  in the canvas's own font. What stays for some frames (the judgment that
  flies up in `GuitarFretboardCanvas.tsx`) keeps its kind, never its word.
- A canvas that paints only when something changes has no next frame, and at
  rest it keeps the language it was painted in. The effect that asks for a
  paint reads a message the canvas draws beside the rest of what it follows
  (`void GUITAR_3D.fullBend` in `GuitarTab3DView.tsx`), and a test turns the
  language with nothing else moving and waits for a paint. Of what stands
  beside a note there, the signs of tablature (H, P, PM, ½) are data, as the
  names of notes are, and what the app shortens for itself ("pre", "rel",
  "hold") is a message.
- A canvas that lays its own words out needs more than one line's width. The
  share card (`src/features/progress/share-card.ts`) wraps a claim, cuts its
  last line with "…" and draws a long figure smaller. Its room was measured
  by drawing: the real renderer, bundled for a page that has the app's fonts,
  drew natural runs of words of each length until one was cut, and the
  budget is the longest of which a thousand stood whole (`BUDGETS` in
  `progress-moment.messages.ts`). `recordingContext()`
  (`src/lib/tv-stage/recording-context.fixture.ts`) lets jsdom wrap and pin
  the lines. The pixels prove the move: one record drawn by the build before
  and the build after, in every shape.
- A word a table carries that no screen draws moves with the table, and its
  translator note says so ("No screen draws these today"). It has no slot,
  so it has no budget.
- A file Playwright loads into Node may read messages: the store shots'
  `apps/mercurypitch/shots/fixtures.ts` reads the Ear Lab's drills, and
  `pseudo.ts` asks for the build's env before it reads it
  ([MISTAKES.md](MISTAKES.md)). No pull request runs the shots, so
  `scripts/playwright-list.test.mjs` lists them, and it is what catches a
  break. A script that plain `node` runs still cannot load a messages
  module: Node finds neither `@/` nor an import without its extension.

**A degree of the scale, what the record keeps, and words that ride a
switch.**

- A screen writes a degree through `src/lib/ear/degree-words.ts`, never as
  the syllable the data holds. English says "Fa (4)". In Spanish, French and
  Italian Do Re Mi are the names of the notes themselves, so a degree there
  is its number alone: `4`, and a phrase `1 3 5`. Each shape has a function
  (`degreeInFull`, `numberAndSyllable`, `scaleDegreeWord`, `phraseWords`),
  and a syllable drawn on a line of its own under its number goes through
  `syllableUnder`, which gives no line there. The translator note of a
  message that takes a degree says that it may be a bare number, so no
  article and no ending leans on it (`src/lib/ear/tendency.messages.ts`).
  A walk over such a screen runs in Spanish as well, and finds no syllable
  (`src/features/ear-lab/function-wild-languages.room.test.tsx`).
- What the player's record keeps stays as it was saved. A phrase answered
  wrong is saved in syllables, and "nothing the mic could hear" in English,
  in every language. The drill's `nameOf` makes the screen's words from the
  saved ones as it draws them: it reads the degrees back out of the
  syllables (`degreesOfSolfege` in `src/lib/ear/wild.ts`, `degreesOfSaved`
  in `src/lib/ear/phrase.ts`) and compares the
  English with its constant (`NOTHING_HEARD`), whose message it returns. Pin
  the saved key before the move, and read it in another language after it.
- An error the app saves with a song, and tells apart by its text at a later
  launch, stays in English in every language, a constant whose comment says so
  (`NOT_SENT` in `src/features/karaoke-room/karaoke-import-queue.ts`). The
  screen draws a message chosen by the reason read out of it
  (`importRowLine`), never the saved text. Test it in another language: what
  is saved, the line drawn over it, and a launch in that language over what
  was saved in English (`relaunch` in `karaoke-import-pseudo.test.tsx`). Only
  that launch finds the constant taken from the messages, since a test loads
  its modules in English.
- A name the app gives a thing of the singer's ("New playlist") is a message,
  read as the thing is made. The record keeps it as text in the language of
  that day, as it keeps a name the singer types, and the translator note says
  so (`newName` in `src/components/karaoke-playlists.messages.ts`). A name the
  code finds by its English ("Examples", the group of the example songs, and
  the scales a library starts with) or writes for one that is missing
  ("Unknown") stays data, and is translated where it is drawn:
  `shownMelodyName`, `shownGroupName`, `shownSongName` and `shownArtistName`
  (`src/lib/saved-names.ts`) find its message by the saved text, and hand any
  other name back as it is. A run on Progress goes through `shownRunName`
  (`src/features/progress/run-name.ts`), which also knows the names the app
  saves for an exercise ("Exercise: Long Note Lantern", drawn as its room's
  name) and for a challenge. Only what draws a name calls them. A search, a
  key, a file's name and the field a singer edits the name in take the saved
  text, and the pins hold each saved name to the letter: reword one, and the
  libraries that have it already keep the old one, untranslated. What draws a
  name and hands it on keeps both: a song of the Karaoke room has a `title`
  for its screens and a `savedTitle` for the mixer, which looks the lyrics up
  by it (`karaoke-room-library.ts`). In the daily routine a row draws
  `drillName` (`src/stores/drill-name.ts`) and `shownRoutineName`
  (`src/features/routines/routine-names.ts`), while a run is saved under `exerciseRecordName` (`src/lib/exercise-record-name.ts`)
  and a link carries the routine's stored name.
- A line that only a folded branch draws has a messages module of its own,
  read in that branch and nowhere else: the refused microphone's
  (`mic-refused.messages.ts`) leaves the bundle with Merc's room when
  `EAR_LAB_WITH_MERC` is off. Beside the drill's other words it would stay,
  since a module's English is one object. A build with the switch off
  (`MERCURYPITCH_OFF=EAR_LAB_WITH_MERC`) and `assert-bundle.mjs` prove it.

**The four kinds of run, a word drawn from an id, and a row two translations
share.**

- The four kinds of run are named in one place,
  `src/features/progress/run-kinds.messages.ts`, by where the name is read:
  `RUN_KIND_WORDS.pill(kind)` beside a count or over what the kind is,
  `run(kind)` for what one run was, `group(kind)` for the runs of a kind
  together, and `blurb(kind)` for what the kind is. A stored run's `source`
  goes through `runKindOf(source)` first, as the oldest rows have none. A
  place that none of the four suits gets a message of its own in that
  module, never a name lowercased or joined to a noun in code.
- Code that chooses by what a label says goes wrong in every other language,
  and no English test shows it. The view hands on what the choice is about
  beside the label: an id (a moment's `kindId`, for its picture), a flag (a
  run's `onThisDevice`, for a phone or a cloud; a path stop's `namedByKind`,
  for the tag its name makes needless), or the figure itself (a week's
  `activeDays`, never read back out of "3 active days"). A test holds it by
  drawing the page in English and in the pseudo-language and comparing what
  it picked (`picked` in `progress-page-pseudo.test.tsx`).
- A stored value drawn as its own word (a badge's `tier`, "gold") is English
  that no string in the code holds, so a search for strings misses it, and
  the English diff can only list the message that takes its place. Look for
  one wherever a view hands a stored value to a screen. Give it a `select`
  by the value, and pin the screens that draw it before it moves.
- A sentence with two counts ("3 scored attempts across 2 active days.") is
  one message with a placeholder for each count, and a `plural` of its own
  for each number with its noun (`attemptsAcross`, `attemptsCounted` and
  `daysCounted` in `progress-record.messages.ts`). Keep those apart from the
  same words standing alone on a tile (`weekDays`), as a language may bend
  them inside the sentence.
- Two messages that share a row and are both translated split the row
  between their two budgets. Taking only the other's English off each, as
  above for two chips, lets a pair pass that wraps: the Progress moment's
  chip and its period had room for 25 and 23 characters that way, and a
  Spanish pair of 22 and 18 wrapped both.
- A screen that waits on an account's rows opens in a local build once its
  answers come from inside the browser. The store shots do it:
  `apps/mercurypitch/shots/stand-in-api.ts` answers the dev worker's tables
  and refuses every other host. Give the tables made-up rows and the
  Progress page draws a full record to measure and compare. Draw markup by
  hand, as above, only for a state no row brings up.
- A screen that waits on the store opens in a local build as well. That
  build has no store key: give it one as the page loads its main chunk
  (`VITE_REVENUECAT_IOS_KEY:void 0`), name the platform in
  `window.CapacitorCustomPlatform`, and answer the `Purchases` plugin through
  `window.Capacitor.nativePromise`. The bundle then draws the offer with a
  price, and what follows each answer the store can give.

---

## Private paths in public docs

This repo is public. When a doc references the owner's private material
(archived plans, ops notes, backups), write the location as
`<user-dotfiles>/…` — e.g. `<user-dotfiles>/mercurypitch/archive-2026-07/`.
The token stands for the private notes root the owner (and agents, via
private instructions) can resolve; never write a real home-directory path.

## Open questions

Settled 2026-07-28: exports (§1a), where new code goes (§1b), test placement
(§6), CI enforcement (§8), header comments as convention not gate (§7), spec
location (§6 — `docs/specs/*.ears.md`, `tests/ears/` retired).
Settled 2026-08-01: real D1 migrations (Q8) — the tracked chain in
`workers/db-worker/migrations/` landed with the 2026-07 integration train
(#374); applied files are never edited, new DDL gets a new numbered file.

Still open — see [QUESTIONNAIRE.md](QUESTIONNAIRE.md):

| #   | Question          | Current state                                                                |
| --- | ----------------- | ---------------------------------------------------------------------------- |
| 4   | File size ceiling | 24 files over 1.2k LOC (recounted 2026-08-01); refactor pass tracked in #379 |
| 5   | Global CSS growth | `uvr.css` 88 KB, `vocal-analysis.css` 79 KB; split tracked in #379           |
