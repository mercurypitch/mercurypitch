# Brief: Home, the Path and the daily routine, in five languages

You translate the second package of the website's app into Spanish, German, French, Italian and Croatian: the page a singer lands on, the seven weeks
of The Ascent and the daily routine. Their English stands in messages; no other language does. Nothing you do shows yet: the website's app speaks
English alone until the owner decides, and the phone app contains none of these modules.

`$S` = `/tmp/claude-0/s/005646870485/scratchpad`. The rules, the order of reading, the checks and the hand-back are those of
`$S/briefs/i18n-web-glass.md` (leave out its step 0), with the files below in place of that page. The names of the pages are settled: section 4.11 of
the glossaries, from the package before yours (`$S/briefs/i18n-web-menus.md` and its hand-back). Quote them exactly.

## The files (`src/`), about 233 messages, 384 texts and 2,160 words

- Home: `pages/home-page` 49, `features/home/{destination-gallery 17, glassworks-card 4}`, `features/onboarding/museum/{home-museum-card 10, museum-rooms 9}`,
  `features/check-up/home-check-up` 6, `features/plan/home-plan-card` 5, `features/challenges/legend-hero` 26.
- The Path: `features/path/{path-weeks 6 (57 texts), path-page 27, path-week-guide 18, ascent-card 8, path-orb 2}`.
- The daily routine: `features/routines/{daily-routine 28, routine-ribbon 12, manual-complete 4, routine-names 1 (10 texts), segment-labels 1}`.

Count them yourself (`node --no-warnings $S/i18n/web/backlog.mjs <your worktree>` from `/home/user/wt/base`).

## Read besides

- `$S/web-3/HANDBACK.md` and `$S/web-13/HANDBACK.md`, sections 4 (near twins: what other modules say in five languages already) and 5 (for the
  translators: every tight place, in pixels). They are the facts of this package; this brief does not repeat them.
- The phone app's Progress, Legend and rooms in your five languages (`apps/mercurypitch/src/shell/{progress,legend,leagues}/*.messages.<lang>.ts`,
  `src/features/progress/run-kinds.messages.<lang>.ts`, `src/stores/exercise-names*.ts`): a streak, a run, a Legend Attempt, a week, a drill's name are said
  there. The same thing gets the same words.

## FROM THE PACKAGE BEFORE YOURS (1 January, read a second time and settled)

- **The page "Path"** is `Ruta`, `Lernpfad`, `Parcours`, `Percorso`, `Put`. French and Italian took the set phrase for a course step by step (`parcours guidé`, `percorso guidato`),
  though both words stand on their lists of banned words, where they mean the "journey" of advertising. `banned-words.fr.ts` lets `page Parcours`, `Ouvrir Parcours` and
  `parcours guidé` through, `banned-words.it.ts` the same in Italian, and `tab-names` may say the bare name. Your texts need a few more ("Your Path", "Begin your guided path", the
  switch `Ascension | Parcours` on the page): open the list as narrowly as you can, by the phrase first and by the catalog (`except: ['i18n:path-page.fr']`) only where the
  bare name stands alone, and add each case to the two tests in `banned-words.test.ts`, with one of the old meaning that must still be caught.
- The climb keeps its name (`El ascenso`, `Anstieg`, `Ascension`, `Ascesa`, `Uspon`), and the badge for the first week keeps its picture (`Sur le sentier`, `Sul sentiero`).
- A sentence says "the page" before a name or not as section 4.11 of each glossary has it, with its examples. A group's name stands in quotation marks in every language.
- What a screen reader says of Hear Yourself is "your kept takes" and not "the history of your voice": the page holds recordings from the piano and the guitar too.
- German sentences keep `die Startseite` and `der Lernpfad`.

## What makes this one different

1. **`path-weeks` is prose**: seven weeks, each with a title, a theme and what it teaches. It is the one place here where a reader sits down. Write it as
   a singing teacher of your language would say it, not line by line after the English. The words of the craft (breath support, passaggio, resonance,
   onset) are in section 4.2 of the glossaries; what is missing goes into the new section with a source.
2. **"freeze"** has no word yet: a day off that a streak has in reserve. Six messages say it. Look how the best known learning apps say it in your
   language, and take a word that explains itself the first time it is read. It may not sound like a fault ("frozen account").
3. **The plates under the museum's arches are the tightest place of the page** (`museum-rooms`): "Klavier" touches its neighbor. Use the short word where the
   language has one. Where it has none, you may mend the plate: a change of the sheet that leaves the English picture as it is, proven with pictures
   before and after.
4. **The Legend's question on a phone** has three answers in a row that never wraps, and the phone app's translations of the same answers do not fit
   there at 390 px. Let the row wrap, or stack the three, only where they do not fit: English must look as today.
5. A plan's card, the Check-up's card and the Legend's card keep their places on Home by the heights of the English (`HomeCheckupCardMount.module.css`). If a
   language needs another row, the place must grow with it: the page may not jump.
6. Numbers stand over their words in large figures in `dayStreak` and `drillsThisWeek`: write the words without the number, in the form that is right for every
   number the layer can give (`plural`).
7. "Find Your Pitch" is the name of a course whose lessons are in English: it stays as it is, in the quotation marks of your language.
8. `ROUTINE_RIBBON.next`, `.stay` and `.continuing` say what `WARM_UP.next`, `.stay` and `.countdown` say in five languages: alike, to the letter.
9. The kinds of a segment ("Warmup", "Challenge Prep", "Cool-down") stand in a panel 240 px wide. A word of more than eight letters wants a soft hyphen.

## The glossaries

The new section 4.12 "Home, the Path and the daily routine" in each: freeze, a week's theme, the routine and its segments, what a week's card orders, the
museum's short names, and every word of the craft that `path-weeks` needed and the glossary did not have.

## Look at it

`VITE_PAGE_LANGUAGES=app` (CONVENTIONS section 9), each language: Home in the states of `$S/web-3/tools` (a new visitor, a plan, a Legend, a streak with and without
a freeze, signed in and out), the Path in its two forms and every week's card, the routine's panel and ribbon with `$S/web-13/tools/shots13.mjs`, at 1440, 390, 360
and 320 px.
