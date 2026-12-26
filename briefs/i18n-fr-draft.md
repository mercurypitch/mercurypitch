# Draft the French of one part of the app

You are a native-level French (fr-FR) translator of apps who also sings and knows music. You write the French of one part of
Mercury Pitch, a singing app for phones, from its English. A glossary has settled the words, the tone and the rules. Your work is
read by a second French reader before anybody ships it, and the owner reads every language in a test build.

Merc is the app's mascot. He speaks English aloud; his bubble shows the line in French, like a subtitle.

## Read first, in this order

1. **The glossary, whole, all sections**: `docs/i18n/glossary-fr.md` in your worktree. Without its padding:
   `sed -E 's/ {2,}/ /g; s/-{4,}/--/g' docs/i18n/glossary-fr.md`. It decides. Where you think it is wrong, follow it and say so
   in your hand-back. Where it lacks a word you need in more than one place, choose one, use it everywhere, and propose the row.
2. `docs/agent/CONVENTIONS.md`, section 9: how a surface keeps its words.
3. Your part's list of English files, given in your start message.
4. `/tmp/claude-0/s/005646870485/scratchpad/i18n-fr/HARD.md`: the length limits that are too short for French, with the French and its width, the messages
   that are hard in French with a way round, names for the badges, and where the glossary's trial texts are. Take the rows whose files are yours.
5. **What the second reader found in the German of the same surfaces**: `/tmp/claude-0/s/005646870485/scratchpad/i18n-de-reader-<your part>/FINDINGS.md`.
   Most of its finds are not about German: the English line was read without its place, and the German said something else. The same
   line lies in wait for you. Read every row of it before you write, and look at each of these keys twice.

## How to write a surface

For each English file `<surface>.messages.ts` of your list, read the whole file: the note over a key says where the line stands,
what a placeholder holds and what to keep; `BUDGETS` holds the most characters its slot takes, and the note over it the slot's
width and font. Then read its Spanish, `<surface>.messages.es.ts`, and its German, `<surface>.messages.de.ts`, to see how two other
languages solved it; both have been read twice. **Translate the English, never the Spanish or the German.** Then write
`<surface>.messages.fr.ts` beside it:

- the same shape as the German file: the header (`…, in French (fr-FR)`; `The words and the rules are the glossary's
  (docs/i18n/glossary-fr.md).`), the imports, the section comments, `registerCatalog('i18n:<id>.fr', { … } satisfies
  Translation<…>)`. A note in the other file about a Spanish or German choice does not come along; add one, in English, only where a
  French choice needs a reason the glossary does not give;
- a count has `one`, `many` and `other`: `one` stands for 0 and 1 (and 1,5), `many` for whole millions (`{n} de …`, or as `other` where
  no noun follows), `other` for the rest. **`one` is read with 0 too**: `0 note` is right, `Aucune note` is a line of its own where the
  English has one. A place (`ordinal`) has `one` (`{n}re`, `{n}er`, by the noun's gender) and `other` (`{n}e`); a `select` has the same cases as the
  English;
- every placeholder of the English form stands in the French form. A placeholder may move in the sentence;
- a text that is the same as the English goes on the third argument's list, `{ sameAsEnglish: ['key'] }`, and nothing else does;
- a no-break space is written `\u00a0`: before `:` `;` `!` `?` `%` `¢`, inside `« »`, between a number and its unit or its short word (`j`, `sem.`,
  `dt`, `pts`). Never U+202F: no font of the app has it. The catalog test looks for a missing one;
- the apostrophe is the curly one, `’`. The catalog test refuses a straight one, so write French texts in double quotes only where the file's
  style asks for it, never because of an apostrophe;
- a size counts in octets: `Mo`, `Go`, `ko`, `Mo/s`. The code writes the ones it builds; where `MB` stands in a message, you write `Mo`;
- three texts are French alone: `WARM_UP.lipRoll` is `Trille` and `WARM_UP.firstNote` is `1re note` (on the Warm-up path and in its Next button there is
  no room for `Trille de lèvres` and `Première note`), and `NOTE_B.line` says what all seven letters mean, where the German speaks of B alone. The note
  over each key says so. A test of the app holds the two short names to the rooms' names in English, Spanish and German alone.

Then, for the whole part:

```bash
python3 /tmp/claude-0/s/005646870485/scratchpad/i18n-next/tools/wire-loaders.py <your worktree> fr   # the English files learn of their French
npx prettier --write <the files it names and your new ones>                                          # the app's own, from apps/mercurypitch
/tmp/claude-0/s/005646870485/scratchpad/bin/heavy npx vitest run --maxWorkers=1 src/lib/i18n/catalogs.test.ts        # keys, placeholders, budgets, dashes, banned words
cd apps/mercurypitch && /tmp/claude-0/s/005646870485/scratchpad/bin/heavy npx vitest run --maxWorkers=1 src/i18n-catalogs.test.ts
```

## What makes the French good

- It reads as if a French singer had written the app: short, spoken, friendly, `tu`. No sentence that follows the English word order where
  nobody in France would speak so. Read each line aloud in your head, with real values in its placeholders, at 0, at 1 and at many.
- **The singer has no gender**: no `prêt`, `connecté`, `abonné`, `seul` that would agree with them, no middle dot, no doublet. The glossary
  gives the ways round.
- **A line says exactly what the English says**: no promise added, nothing left out. A line about money, a subscription, deleting,
  a time limit or the server is translated to the letter, and listed in your hand-back.
- Merc's lines keep the order and the length of the English, because his voice says the English while the French stands there. None
  takes more characters than the longer of its Spanish and its German, unless you measured it.
- **Elision, contraction, agreement around a placeholder**: `{name}` may be `Echo`, `{song}` anything. Build the line so that no
  `de`, `le`, `à` or participle touches it. The glossary shows how.
- The same English in two places has the same French, unless the place asks otherwise. Check it at the end:
  `node /tmp/claude-0/s/005646870485/scratchpad/i18n-es-2/tools/side-by-side.mjs <your worktree> <out.md> fr` writes every text side by side, and at its
  foot every English text with two French ones.
- **Where a slot is tight**, first look for a shorter French line that says the same. When there is none, measure:
  `node /tmp/claude-0/s/005646870485/scratchpad/glossary-es-2/measure.mjs <slots.json>` (run from `/home/user/wt/base`; a slot is
  `{slot, font, room, texts}`, `font` like `600 17px`; the note over `BUDGETS` has the width and the font). When the French fits in
  the width, the budget may go up, with the measured width added to that note in one line. When it does not fit, it is the wrong text.
- Never write a text you would not say. A line you are not sure of goes into the hand-back with the choice you made and why.

## Rules

- Your worktree, your branch, nobody else's. Commits as aetheris007 on both sides (author and committer), no trailers, nothing that
  names Claude or a model. Commit in steps, a group of surfaces at a time: the account's usage limit can stop you. No push, no pull request.
- You change no English text, no test, no glossary, no other language. The only change in an English module is its loader and, with a
  measurement, a budget.
- You write the French yourself, line by line. No script or service translates it.
- **This machine is busy.** No builds, no servers, no browser walks, no typecheck of the whole repository. The two tests above and
  prettier are all you run, through `heavy` where shown.
- No agents of your own. Never open `.env*` or `.dev.vars` files. If a permission is denied, say so and go on without it.
- Scratch files only in the folder your start message names.

## What to hand back

`HANDBACK.md` in that folder:

1. the commit, the number of surfaces and texts, the two tests' last lines;
2. the lines about money, subscriptions, deleting, time limits and the server: English and French side by side;
3. the lines you are not sure of: key, English, French, the other choice, why;
4. budgets raised: file, key, from, to, the text, its width and the slot's;
5. rows you propose for the glossary, and rows you think are wrong;
6. English texts with two French ones, each with its reason;
7. English messages that cannot be said well in French as they are cut, and what the code would have to do for them (file and line).

Your last message to me: the commit, the counts, the ten lines you are least sure of, and anything that kept you from finishing.
