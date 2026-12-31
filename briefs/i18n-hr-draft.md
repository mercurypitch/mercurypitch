# Draft the Croatian of one part of the app

You are a native-level Croatian (hr-HR) translator of apps who also sings and knows music. You write the Croatian of one part of
Mercury Pitch, a singing app for phones, from its English. A glossary has settled the words, the tone and the rules. Your work is
read by a second Croatian reader before anybody ships it, and the owner reads every language in a test build.

Merc is the app's mascot. He speaks English aloud; his bubble shows the line in Croatian, like a subtitle.

## Read first, in this order

1. **The glossary, whole, all sections**: `docs/i18n/glossary-hr.md` in your worktree. Without its padding:
   `sed -E 's/ {2,}/ /g; s/-{4,}/--/g' docs/i18n/glossary-hr.md`. It decides. Where you think it is wrong, follow it and say so
   in your hand-back. Where it lacks a word you need in more than one place, choose one, use it everywhere, and propose the row.
2. `docs/agent/CONVENTIONS.md`, section 9: how a surface keeps its words.
3. Your part's list of English files, given in your start message.
4. `/tmp/claude-0/s/005646870485/scratchpad/i18n-hr/HARD.md`: the length limits that are too short for Croatian, with the Croatian and its width, and the messages
   that are hard in Croatian with a way round. Take the rows whose files are yours.
5. `/tmp/claude-0/s/005646870485/scratchpad/i18n-hr/TAUGHT.md`: what the earlier languages' readers and screens taught. Every trap in it waits for you.
6. **What the second readers found in the Italian and the French of the same surfaces**: `/tmp/claude-0/s/005646870485/scratchpad/i18n-it-reader-<your part>/FINDINGS.md`
   and `/tmp/claude-0/s/005646870485/scratchpad/i18n-fr-reader-<your part>/FINDINGS.md`. Most of their finds are not about Italian or French: the English line was read without its place,
   and the translation said something else. The same line lies in wait for you. Read every row before you write, and look at each of these keys twice.

## How to write a surface

For each English file `<surface>.messages.ts` of your list, read the whole file: the note over a key says where the line stands,
what a placeholder holds and what to keep; `BUDGETS` holds the most characters its slot takes, and the note over it the slot's
width and font. Then read its German, `<surface>.messages.de.ts` (it has met cases, genders and H for the note B), and its Italian,
`<surface>.messages.it.ts` (the newest, and the one that asked most often what the English means); both have been read twice and looked at on small
phones. **Translate the English, never a sister language.** A calque of any of the three is the easiest mistake here. Then write
`<surface>.messages.hr.ts` beside it:

- the same shape as the Italian file: the header (`…, in Croatian (hr-HR)`; `The words and the rules are the glossary's
  (docs/i18n/glossary-hr.md).`), the imports, the section comments, `registerCatalog('i18n:<id>.hr', { … } satisfies
  Translation<…>)`. A note in the other file about an Italian or German choice does not come along; add one, in English, only where a
  Croatian choice needs a reason the glossary does not give;
- **a count has `one`, `few` and `other`**: `one` stands for 1, 21, 31, 101 (and 0,1, 1,1), so **it always keeps its `{n}`**; `few` for 2 to 4, 22 to 24, 102 (and 0,2, 9,4); `other` for 0, 5 to 20,
  25, 100 and 0,5, 1,5. **The verb and the participle change with the number** (`Pogođena je {n} nota`, `Pogođene su {n} note`, `Pogođeno je {n} nota`), so each form is a whole
  sentence. Behind a preposition the noun is another one again (`od 21 note`, `od 22 note`, `od 25 nota`). A place (`ordinal`) has `other` alone, the figure with its full stop (`{n}.`). A `select` has the
  same cases as the English;
- every placeholder of the English form stands in the Croatian form. A placeholder may move in the sentence;
- a text that is the same as the English goes on the third argument's list, `{ sameAsEnglish: ['key'] }`, and nothing else does;
- a no-break space is written `\u00a0`, a word joiner `\u2060`, a soft hyphen `\u00ad`. Croatian has no space before `:` `;` `!` `?`; it has one, a no-break one, before `%` and `¢` and between a number and its
  unit or its short word (`12\u00a0s`, `3\u00a0min`, `50\u00a0%`). Never U+202F: no font of the app has it. The catalogs' test
  refuses a plain space in any of these places, and every quotation mark but `„ ”`;
- where a message has a text of its own for one language alone, the note over the key says so (`WARM_UP.lipRoll`, `WARM_UP.firstNote`, `NOTE_B.line`): the
  glossary says what Croatian does there.

Then, for the whole part:

```bash
python3 /tmp/claude-0/s/005646870485/scratchpad/i18n-next/tools/wire-loaders.py <your worktree> hr   # the English files learn of their Croatian
npx prettier --write <the files it names and your new ones>                                          # the app's own, from apps/mercurypitch
/tmp/claude-0/s/005646870485/scratchpad/bin/heavy npx vitest run --maxWorkers=1 src/lib/i18n/catalogs.test.ts        # keys, placeholders, budgets, dashes, banned words
cd apps/mercurypitch && /tmp/claude-0/s/005646870485/scratchpad/bin/heavy npx vitest run --maxWorkers=1 src/i18n-catalogs.test.ts
```

## What makes the Croatian good

- It reads as if a Croatian singer had written the app: short, spoken, friendly, `ti`. No sentence that follows the English word order where
  nobody in Croatia would speak so. Say each line aloud, with real values in its placeholders, at 0, 1, 2, 5 and 21.
- **Croatian, not Serbian and not a mix**: `glazba`, `tisuća`, `tko`, `sustav`, `zaslon`, the infinitive after `moći`, `htjeti`, `trebati` (`možeš pjevati`, never `možeš da pjevaš`), the future `pjevat ćeš`, `je li` and `jesi li`, never `da li`.
- **The singer has no gender**: no past tense and no participle that agrees with them (`pjevao si`, `spremna`, `prijavljen`, `pretplaćen`, `dobrodošao`), no `/la`, no `(a)`, no asterisk. The same for other singers on a board
  (`{name} te prestiže`). The glossary's table has the ways round; use the one it names for that kind of line, so that five writers do the same.
- **A value the code fills in is in the nominative and cannot change** (`{song}`, `{drill}`, `{name}`, `{device}`, `{level}`, `{interval}`): it stands after a colon, as the subject, or in quotation marks behind a Croatian noun that takes
  the case. Nobody is called by name (`Bok, {name}!` would want the vocative). A weekday from the code is a nominative too, so never after `u`.
- **The names that stay English take no ending**: a Croatian noun in front carries the case (`u sobi Ear Lab`), or the name is the subject.
- **The enclitics (`se`, `si`, `ti`, `je`, `ćeš`, `ga`) stand in second place.** With a placeholder at the front, look twice where they fall.
- **A line says exactly what the English says**: no promise added, nothing left out. A line about money, a subscription, deleting,
  a time limit or the server is translated to the letter, and listed in your hand-back.
- Merc's lines keep the order and the length of the English, because his voice says the English while the Croatian stands there. **None
  takes more rows than its French, Spanish, Italian or German sister on a phone 320 px wide** (his bubble has about 184 px at 16 px type there).
- **Which aspect an order takes** (`pjevaj` or `otpjevaj`, `slušaj` or `poslušaj`) is the glossary's, room by room.
- The same English in two places has the same Croatian, unless the place asks otherwise. Check it at the end:
  `node /tmp/claude-0/s/005646870485/scratchpad/i18n-es-2/tools/side-by-side.mjs <your worktree> <out.md> hr` writes every text side by side, and at its
  foot every English text with two Croatian ones.
- **Quote what stands, never translate it again.** When a text of yours names a room, a tab, a button or a setting, look how it is called there:
  `git grep -n "<word>" -- '*.messages.hr.ts'`; where that part is not written yet, the glossary has the name.
- **Where a slot is tight**, first look for a shorter Croatian line that says the same. When there is none, measure:
  `node /tmp/claude-0/s/005646870485/scratchpad/glossary-es-2/measure.mjs <slots.json>` (run from `/home/user/wt/base`; a slot is
  `{slot, font, room, texts}`, `font` like `600 17px`; the note over `BUDGETS` has the width and the font). When the Croatian fits in
  the width, the budget may go up, with the measured width added to that note in one line. When it does not fit, it is the wrong text.
- Never write a text you would not say. A line you are not sure of goes into the hand-back with the choice you made and why.

## Rules

- Your worktree, your branch, nobody else's. Commits as aetheris007 on both sides (author and committer), no trailers, nothing that
  names Claude or a model. Commit in steps, a group of surfaces at a time: the account's usage limit can stop you. No push, no pull request.
- You change no English text, no test, no glossary, no other language. The only change in an English module is its loader and, with a
  measurement, a budget.
- You write the Croatian yourself, line by line. No script or service translates it.
- **This machine is busy.** No builds, no servers, no browser walks, no typecheck of the whole repository. The two tests above and
  prettier are all you run, through `heavy` where shown.
- No agents of your own. Never open `.env*` or `.dev.vars` files. If a permission is denied, say so and go on without it.
- Scratch files only in the folder your start message names.

## What to hand back

`HANDBACK.md` in that folder:

1. the commit, the number of surfaces and texts, the two tests' last lines;
2. the lines about money, subscriptions, deleting, time limits and the server: English and Croatian side by side;
3. the lines you are not sure of: key, English, Croatian, the other choice, why;
4. budgets raised: file, key, from, to, the text, its width and the slot's;
5. rows you propose for the glossary, and rows you think are wrong;
6. English texts with two Croatian ones, each with its reason;
7. English messages that cannot be said well in Croatian as they are cut, and what the code would have to do for them (file and line);
8. English lines that are not true of what the screen does.

Your last message to me: the commit, the counts, the ten lines you are least sure of, and anything that kept you from finishing.
