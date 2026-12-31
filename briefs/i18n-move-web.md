# The website's own words: how a part moves (31 December)

You lift the English that only the website draws out of the code into messages. Nothing a visitor sees changes, to the letter: the website ships
`['en']` until the owner says otherwise. Read in this order, then your part:

1. `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md`, the phase 3 brief it points to, and `i18n-move-4cde.md` beside it: how a move is
   built, pinned, checked and handed back. They hold here except where this file says otherwise.
2. `docs/agent/CONVENTIONS.md` section 9 in your worktree (the rule today), `docs/agent/TESTING.md`, and in `docs/agent/MISTAKES.md` what it says about messages.
3. `/tmp/claude-0/s/005646870485/scratchpad/i18n/web-parts.md`: section 1, section 7, your part in section 8, sections 10 and 11. Its counts come from scripts,
   not from a browser: the code is the truth.

## What is different from December's moves

- **Main has five languages now** (es, de, fr, it, hr). A new key in a module that has catalogs needs all five translations in the same pull request. So a new
  sentence of yours goes into a **module of its own that has no catalogs yet**: `defineCopy('i18n:<name>', EN)`, as `src/features/ear-quiz/ear-quiz.messages.ts` and
  `src/lib/ear/quiz-offer.messages.ts` on main do. Look in `src/lib/i18n/copy.ts` how such a module names its length limits.
- **First read what is there already.** A sentence that is on main as a message with the same meaning and the same words is used, not written a second time. Where
  the website's English differs from the app's by a word, keep the website's words in your module and list the pair in the hand-back: the owner may want one of the
  two. Never change a sentence to make it fit a message.
- **Your module must not reach the phone.** `apps/mercurypitch` mounts the website's `src/App.tsx`, and its build demands a catalog in every language for each module
  it carries (222 today). So a build of the app after your move must still carry exactly the same modules: build the store contents with
  `/tmp/claude-0/s/005646870485/scratchpad/bin/native-build <worktree> <out> <name>` and read in its assert log "each of its 222 surfaces". If one of yours is in it,
  the phone draws your words or the bundler cannot fold them away: find out which. Words the phone draws belong in a module with all five languages: tell the lead
  before you write any. Words it does not draw stand behind `IS_NATIVE_BUILD` (`src/lib/native-build.ts`) or in a file that only the website loads.
- **First paint.** `node scripts/assert-first-paint-budgets.mjs dist --report` on a website build of your fork and on one of your last commit. Voice Mirror's four
  pages have about 850 bytes left, the lessons 01 to 06 between 130 and 930, Drum Night 12.5 KB, the Ear Quiz about 12 KB. First ask whether the words must be in the
  first paint at all: what opens on a tap loads its module with it (the rule: a surface's messages are imported by the surface that draws them, not by a store or a
  service that every page loads). Only then raise a ceiling, by the measured bytes, with the reason in the file's own note, and say so in the hand-back.
- **Files over 800 lines may not grow**, `src/App.tsx` (5,208), `AuthModal.tsx` (1,194) and their like not by one line. A move usually makes them shorter.
- **Notices** (`showNotification`) are said in the language of the moment. A sentence kept to be read later is a function, not a string.
- **Errors**: a component that reads another's English to decide something is a trap in every language but one. Hand on the kind, not the sentence.
- Dates, months and numbers go through `src/lib/i18n/format.ts` as section 9 says; the English must stay as it is to the letter.
- Notes for translators stand over the keys as in every module: who says it, where it stands, how much room it has, what a value may be. Kept names (Mercury Pitch,
  Merc, Mercury Pitch Cloud, Mercury Sing, Mercury Index, Ear Lab, Karaoke, Legend, Voice Mirror, the league rungs, venue names, Founder) are named in the note where
  they stand.
- Dashes in today's English stay as they are in a move, and the hand-back lists them: taking them out changes what a visitor reads.

## Checks before the hand-back (on your last commit, each with its log)

Types (root and app), `vitest related` on your files and every test that reads one of them as text (grep `src`, `apps/mercurypitch/src` and `scripts` for the files'
names), the i18n and catalog tests, lint of the changed files, prettier, `gen-agent-index --check`, `validate`, the English diff (`node scripts/i18n-english-diff.mjs
origin/main`; what it cannot follow is listed with the pin that holds it; the script itself is never edited), `metrics-cheap.mjs --check`, `layers.mjs`, `scan-added.py`,
the website's build with the first-paint report before and after, the app's store build with its assert, and the app's suite (`bin/app-suite.sh`) if the app's bundle
draws one of your files. The browser specs that touch your screens (`bin/web-spec`, a few files, not the whole suite). Use the lead's `bin/branch-gates.sh` lanes where they fit.

Then look at every screen of yours in a browser on the website's build, before and after, at 390 x 844 and 1440 x 900 (pixel for pixel the same, apart from what
moves by itself), and once in the pseudo-language if the website's build can show it: what stays without brackets is a word you missed.

Working rules: commit in working steps with the repository's identity (the lead's setup block), never push, never open a pull request, no agents of your own, no
`pnpm` in `/home/user/mercurypitch`, literal paths in every `rm`, background commands for anything over a minute, never `.env*` or `.dev.vars`, never the production
host, no dashes, no emojis and no word about AI in anything you commit. A denied permission is reported, not worked around.

**A test file may not end while something it started is still loading.** Code that fires `void import(...)` behind the page (`logout` in `auth-service.ts` does it twice) leaves an
"EnvironmentTeardownError ... after the environment was torn down" when the file ends first: every test passes, the run fails, and only on a busy machine. Mock what your
screens load that way, and at the end run each of your new tests alone: `$S/web-gates/each-alone.sh <worktree> <log folder> <test file>...` in the background (about 6 s a test).

Hand-back: `HANDBACK.md` in your scratch folder (what moved, by file; counts; pairs of near twins; what stayed English and why; traps for the translators; first
paint before and after; gates with their numbers; what is left), `COMMIT.txt`, `merge-message.txt`, `PR-BODY.md` (Why / What changes / How it was checked / Left for
later; plain words, no scratch paths, US spelling), all commits squashed into one.
