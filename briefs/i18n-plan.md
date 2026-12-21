# Brief: a plan to translate the Mercury Pitch app (i18n)

## The job

The owner wants the app translated. Today Mercury Pitch is English only: no locale files, no language
setting. The store listings already exist in Spanish (Spain), German, Italian, Croatian and French, so
those five are the target languages, with English the default. Write the plan that the builders will
follow, and propose the first pull request precisely enough to start it tomorrow.

- Output: `/tmp/claude-0/s/005646870485/scratchpad/i18n/PLAN.md` (make the folder). Put any counting
  scripts and their raw output next to it in `i18n/survey/`.
- You work alone and read-only on the repository. Do not commit, push, open a pull request, or post on
  GitHub. Do not run pnpm anywhere. Do not open or grep `.env` files or `.dev.vars` (exclude them in
  every `git grep`: `-- ':!*.env*' ':!**/.dev.vars*'`). No network.

## Read main without a checkout

The main checkout at `/home/user/mercurypitch` is on an old branch. Read main through git:
`git -C /home/user/mercurypitch show origin/main:<path>`, `git ... grep -n <pattern> origin/main --
<paths>`, `git ... ls-tree -r --name-only origin/main -- <dir>`. If you need a tree to run a counting
script over, `git -C /home/user/mercurypitch archive origin/main src apps/mercurypitch/src | tar -x -C
<scratchpad>/i18n/tree` (leave out `art/`, it is large). Start with `docs/agent/INDEX.md` (a module
map), then `docs/agent/CONVENTIONS.md` and `docs/agent/TESTING.md`.

The app: a SolidJS web app in the root `src/`, and the native iPhone and Android app, a Capacitor shell
in `apps/mercurypitch` that reuses the root `src/`. Build flags in `src/lib/native-build.ts`:
`IS_NATIVE_BUILD`, and `KARAOKE_IMPORT` (the build carries Mercury Pitch Cloud). Cloud-only code is
reached through a plain conditional on the flag so the bundler folds it out of the Cloud-off build;
`apps/mercurypitch/vite.config.ts` lists the Cloud-only modules (`KARAOKE_STAGE_2`) and
`apps/mercurypitch/scripts/assert-bundle.mjs` checks the built bundles, including a scan that the
Cloud-off bundle carries none of a list of English Cloud words.

There is prior art in the same repository: Beside Cue, another app, has its own small translation layer
in `apps/beside-cue/src/i18n/` (a locale context, typed copy objects, a language selector, tests). Read
it closely. Also look for copy modules Mercury Pitch already has (for example `account-copy.ts`,
`karaoke-playlist-titles.ts`, `tv-copy.ts`, `lesson-copy.ts`) and how tests assert on English text.

## What the plan must answer

1. Inventory. Where the user-visible English lives, counted by surface and folder: JSX text, string
   props (`aria-label`, `title`, `placeholder`, `alt`), toasts and errors shown to people, copy modules,
   native-only strings (`apps/mercurypitch/src`), Cloud-only strings, web-only strings (Night rooms,
   the static lesson pages under `learn/`), strings built by concatenation or with numbers, and
   strings that tests assert on. Mark which surfaces the native 1.0 build shows. Say how you counted
   and how far to trust the counts.
2. Architecture, decided, with the reasons. My default is an in-house layer in the style of Beside
   Cue's, with no new dependency, because a new library is a stack change that is the owner's call. If
   you think a library is clearly better, say why, and the cost, as a decision for the owner, and still
   write the in-house plan. Cover: typed messages per surface module (each language object must satisfy
   the English type, so a missing key fails the typecheck); placeholders; plurals with
   `Intl.PluralRules`; numbers, dates and durations with `Intl`; how a component reads the current
   language reactively; how the language is chosen (device language on first run, then a Language row
   in Settings, stored like other settings); fallback to English; lazy loading per language so the
   first paint budget (`budgets.mjs`) does not grow by four languages; and how Cloud-only messages stay
   inside the Cloud-only modules so the Cloud-off bundle still carries no Cloud words in any language
   (and how `assert-bundle.mjs`'s scan should grow to cover the five languages).
3. What stays English, and why: the names (Mercury Pitch, Merc, Mercury Pitch Cloud, Mercury Sing,
   Mercury Index) and anything else you find that should; voice commands
   (`docs/agent/VOICE-COMMANDS.md`), Merc's recorded voice lines, the lesson films, the static lesson
   pages. Say what a singer in Spanish meets on each of those, and what we do about it.
4. Testing: English output must stay the same, string for string, in every pull request that moves
   copy (how to prove it); key and placeholder parity across languages; a pseudo-language (accented and
   about 35 % longer) to find strings left behind and layouts that break; checks that no translation
   carries an em dash; how existing tests that assert English keep working.
5. The translation workflow: one translator agent per language (as for the listings), a glossary built
   from the five listing files in `/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-<code>.md`
   (they kept app names in English because the app was English only; say which names change once the
   app is translated, and that the listings' first line, which says the app is in English, must then go),
   length checks for buttons and tabs at 390 px wide, and who reviews each language.
6. Phases, in order, each one pull request or a few: phase 0 the layer, the Language row (hidden until a
   language is complete) and the pseudo-language; then the native 1.0 surfaces in order of how often a
   singer sees them (onboarding, the tab bar, Settings, the rooms, the paywall, errors); then the web.
   For each phase: files, a size estimate, and its gates. Say how a half-translated app never reaches a
   singer.
7. Risks and the owner's decisions, each with a recommended option. One I know of: the 1.0 store build
   is about to be tagged from main, so say how this work lands on main without changing what 1.0
   shows (for example: every pull request keeps English identical and the Language row stays hidden
   until the owner turns it on).
8. The first pull request, precisely: branch name `feat/native-v1-i18n-<part>`, the files it adds or
   changes, the tests it adds, the gates it runs, and what the owner sees (nothing, if it is the hidden
   layer).

## Rules for any copy you write

No em dashes or en dashes. US spelling in English. Never "calm" or its forms. No filler (seamless,
unlock, journey, powerful, crucial). Never say the app uses AI. The repository is public: the plan
will become a document in it, so no release dates, internal plan paths, people's names or email
addresses.

Keep `PLAN.md` readable: a one-screen summary first, then the sections above. When done, reply with
the path, the summary, the decisions for the owner, and the first pull request in five lines.
