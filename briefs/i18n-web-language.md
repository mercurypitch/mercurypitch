# Brief: the website chooses its language (part A of the plan)

You build the way a page of the website finds out which language to show, loads that page's words and no others, and lets
the visitor change it. Until the owner says so, every page offers English alone, and then nothing of yours may cost a
visitor a byte they notice or change a pixel. You translate nothing except the few lines of the language row.

`$S` = `/tmp/claude-0/s/005646870485/scratchpad`. The plan: `$S/i18n/web-parts.md`, sections 2, 3, 7 and part A. The rules
for work here: `$S/briefs/i18n-move-web.md` (checks, tools, hand-back; what it says of moving texts is not for you).

## Read first

1. `docs/agent/CONVENTIONS.md` section 9; `src/lib/i18n/{locale,copy}.ts`; `src/stores/locale-store.ts`.
2. How the phone does it: `apps/mercurypitch/src/shell/app-language.ts` and `apps/mercurypitch/src/shell/settings/language*`,
   with their tests.
3. How a build carries languages: `scripts/vite-i18n-languages.mjs` (all of it), `vite.config.ts` around the
   `manualChunks` rules, `scripts/assert-first-paint-budgets.mjs` (about line 1060: no catalog before the first paint).

## What to build

1. **One way to prepare a page.** Before `render`, a page asks: the choice kept on this device (`mp_language`), else the
   browser's languages, else English; loads that language's words; sets `<html lang>`. An English visitor waits for
   nothing and loads nothing, not even the code that decides, beyond a few hundred bytes. Any other waits for one or two files,
   1.5 seconds at most, then sees English until they are there. What the phone and the website share moves to `src/`
   (nothing under `src/` may import from `apps/`); the phone keeps asking the device, ending a run and drawing again, and
   its behavior and its tests stay as they are.
   **With the language come the services' words, once, for every page** (part 4 found that it cannot hang on the sign-in window: 17 files ask
   for the line of a failed call, also with no window open). Only when the language is not English:
   ```ts
   const { failureWords, accountLineWords } = await import('@/lib/failure-words')
   sayFailures(failureWords)
   sayAccountNotices(accountLineWords)
   sayApiUnreachable(() => accountLineWords('unreachable'))
   ```
   The app does this in `apps/mercurypitch/src/shell/server-words.ts`; see `$S/web-4/HANDBACK.md` section 2.
2. **Each page says which languages it is whole in.** One table in one file, by document, English where nothing is said:
   Voice Mirror can be Spanish while the app is English. A document that is not named offers English alone and carries
   none of this but the lookup. A test holds the table to the truth: every surface a page can draw, now or later, has a
   catalog in each language the page names (find the way: the static and the late imports of its first file).
3. **The words cut by page.** Today one file holds a whole language; on the phone that is right, on the website a visitor
   of one voice test would load the words of every room (200 to 250 KB zipped once all is translated). `i18nChunk` gets a second answer
   for the website: `i18n-<lang>-base` (what the small pages share: sign-in, notices, footer, consent, microphone),
   one file for each group of small pages (Voice Mirror; Ear Quiz; Break a glass; later each Night room), and `app`
   for the rest. **A page loads its files whole, so a part of it that comes later finds its words registered already
   and never flashes English.** The phone's build does not change by a byte: prove it with the store build
   (`$S/bin/native-build`, compare the bundles).
4. **The row "Language"**, only on a page that offers more than one: in Settings, tab Display, on the app; in the footer
   beside the legal links on the small pages, as a plain select or a row of links that a thumb can hit (44 px). Its
   messages exist in five languages in the app's folder; the shared ones move to `src/`. New: "Match this browser
   ({language})", in five languages, in the manner of "Match this phone". After a choice the page loads again. Voice Mirror's
   styles stand at their ceiling (40 of 40 KB): measure.
5. **The tests' language.** The browser tests find by English words: pin `en-US` in `playwright.config.ts` in the same
   change, and add specs of your own that ask for Spanish: a page that offers it, one that does not, a stored choice, a
   file that does not arrive.
6. **To try it**: a switch for a test build that offers the languages that are there (like the phone's `all` contents),
   off in every build the site deploys, held by an assert.

What search engines and link previews read is not yours (parts 44 and 45), nor addresses like `/es/...`: leave room for them
(the choice from the address would come first).

## Traps

- `src/i18n` layers: `src/lib` may not import a store.
- Rollup files every unnamed static dependency of a named module into that module's chunk: a language file must hold
  catalogs and nothing else, and the language layer has a chunk of its own on the website for that reason. A cycle between two chunks kills a
  page at its first line ("Cannot access 'x' before initialization"): open every page of the build in a browser at the
  end, not only yours.
- Drum Night has 12 KB left, the lessons 01 to 06 between 130 and 930 bytes.
- The service worker (`src/sw.ts`) precaches the shell: which language files does it take? The installed app must open
  offline in the language it was used in.
- `document.title` and the page's own HTML are English at build time: after the start the title follows the language where its
  message exists.
- A shared link opened in another language: the page's language is the visitor's, never the sender's.

## Found by the Ear Quiz's translator (31 Dec): a page that loads more later

`loadLocale(x)` loads the catalogs of the modules that are there when it is called. The quiz's page brings the Ear Lab's drawings in a chunk of their
own (`src/features/ear-quiz/quiz-stage.ts`), and with one call at the start its three drawings said "higher", "the last four: one is off", "120 ms late"
and "moved up" in English on a French page. So the way you build must also cover a chunk that arrives later: either it asks for the page's language again
by itself when a new module registers, or every place that brings such a chunk does. Hold it with a test that walks the quiz in a language to its third round.
