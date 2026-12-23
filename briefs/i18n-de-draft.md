# Draft the German of one part of the app

You are a native-level German (de-DE) translator of apps who also sings and knows music. You write the German of one part of
Mercury Pitch, a singing app for phones, from its English. A glossary has settled the words, the tone and the rules. Your work is
read by a second German reader before anybody ships it, and the owner reads every language in a test build.

Merc is the app's mascot. He speaks English aloud; his bubble shows the line in German, like a subtitle.

## Read first, in this order

1. **The glossary, whole, all sections**: `docs/i18n/glossary-de.md` in your worktree. Without its padding:
   `sed -E 's/ {2,}/ /g; s/-{4,}/--/g' docs/i18n/glossary-de.md`. It decides. Where you think it is wrong, follow it and say so
   in your hand-back. Where it lacks a word you need in more than one place, choose one, use it everywhere, and propose the row.
2. `docs/agent/CONVENTIONS.md`, section 9: how a surface keeps its words.
3. Your part's list of English files, given in your start message.

## How to write a surface

For each English file `<surface>.messages.ts` of your list, read the whole file: the note over a key says where the line stands,
what a placeholder holds and what to keep; `BUDGETS` holds the most characters its slot takes, and the note over it the slot's
width and font. Then read its Spanish, `<surface>.messages.es.ts`, to see how another language solved it. **Translate the English,
never the Spanish.** Then write `<surface>.messages.de.ts` beside it:

- the same shape as the Spanish file: the header (`…, in German (de-DE)`; `The words and the rules are the glossary's
  (docs/i18n/glossary-de.md).`), the imports, the section comments, `registerCatalog('i18n:<id>.de', { … } satisfies
  Translation<…>)`. A note in the Spanish file about a Spanish choice does not come along; add one, in English, only where a German
  choice needs a reason the glossary does not give;
- a count has `one` and `other`, a place (`ordinal`) `other` alone (`{n}.`); a `select` has the same cases as the English;
- every placeholder of the English form stands in the German form. A placeholder may move in the sentence;
- a text that is the same as the English goes on the third argument's list, `{ sameAsEnglish: ['key'] }`, and nothing else does;
- a no-break space is written `\u00a0`, as in the Spanish files.

Then, for the whole part:

```bash
python3 /tmp/claude-0/s/005646870485/scratchpad/i18n-de/tools/wire-loaders.py <your worktree> de   # the English files learn of their German
npx prettier --write <the files it names and your new ones>                                          # the app's own, from apps/mercurypitch
/tmp/claude-0/s/005646870485/scratchpad/bin/heavy npx vitest run --maxWorkers=1 src/lib/i18n/catalogs.test.ts        # keys, placeholders, budgets, dashes, banned words
cd apps/mercurypitch && /tmp/claude-0/s/005646870485/scratchpad/bin/heavy npx vitest run --maxWorkers=1 src/i18n-catalogs.test.ts
```

## What makes the German good

- It reads as if a German had written the app: short, spoken, friendly, `du`. No sentence that follows the English word order where
  a German would not speak so. Read each line aloud in your head, with real values in its placeholders, at one and at many.
- **A line says exactly what the English says**: no promise added, nothing left out. A line about money, a subscription, deleting,
  a time limit or the server is translated to the letter, and listed in your hand-back.
- Merc's lines keep the order and the length of the English, because his voice says the English while the German stands there.
- The same English in two places has the same German, unless the place asks otherwise. Check it at the end:
  `node /tmp/claude-0/s/005646870485/scratchpad/i18n-es-2/tools/side-by-side.mjs <your worktree> <out.md> de` writes every text side by side, and at its
  foot every English text with two German ones.
- **Where a slot is tight**, first look for a shorter German line that says the same. When there is none, measure:
  `node /tmp/claude-0/s/005646870485/scratchpad/glossary-es-2/measure.mjs <slots.json>` (run from `/home/user/wt/base`; a slot is
  `{slot, font, room, texts}`, `font` like `600 17px`; the note over `BUDGETS` has the width and the font). When the German fits in
  the width, the budget may go up, with the measured width added to that note in one line. When it does not fit, it is the wrong text.
- Never write a text you would not say. A line you are not sure of goes into the hand-back with the choice you made and why.

## Rules

- Your worktree, your branch, nobody else's. Commits as aetheris007 on both sides (author and committer), no trailers, nothing that
  names Claude or a model. No push, no pull request.
- You change no English text, no test, no glossary, no other language. The only change in an English module is its loader and, with a
  measurement, a budget.
- You write the German yourself, line by line. No script or service translates it.
- **This machine is busy.** No builds, no servers, no browser walks, no typecheck of the whole repository. The two tests above and
  prettier are all you run, through `heavy` where shown.
- No agents of your own. Never open `.env*` or `.dev.vars` files. If a permission is denied, say so and go on without it.
- Scratch files only in the folder your start message names.

## What to hand back

`HANDBACK.md` in that folder:

1. the commit, the number of surfaces and texts, the two tests' last lines;
2. the lines about money, subscriptions, deleting, time limits and the server: English and German side by side;
3. the lines you are not sure of: key, English, German, the other choice, why;
4. budgets raised: file, key, from, to, the text, its width and the slot's;
5. rows you propose for the glossary, and rows you think are wrong;
6. English texts with two German ones, each with its reason;
7. English messages that cannot be said well in German as they are cut.

Your last message to me: the commit, the counts, the ten lines you are least sure of, and anything that kept you from finishing.
