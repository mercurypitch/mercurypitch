# Brief: the Ear Quiz in five languages

You translate the website's Ear Quiz into Spanish, German, French, Italian and Croatian. It is the free test of the ear
that strangers open from a friend's link: three rounds, a result that says whose ear you have, a card to share. It has
its English in messages already; it has no other language. You also put its words into the five glossaries.

Nothing you do shows yet: the website offers English alone (`LOCALES` of the web build is `['en']`) until the owner
decides. The phone app does not contain the quiz.

## The files

| Module (`src/`) | Messages | What it is |
| --- | ---: | --- |
| `features/ear-quiz/ear-quiz.messages.ts` | 99 | the whole quiz, its results, its card, its share texts |
| `lib/ear/quiz-offer.messages.ts` | 4 | where other pages offer it |
| `features/ear-lab/merc/lit/lit-pair.messages.ts` | 4 | the two tones of round 1 drawn as lights |
| `features/ear-lab/merc/lit/lit-tune.messages.ts` | 7 | the tune of round 3 drawn as lights |

Count them yourself; the code is the truth. Each language is one file beside the English one (`ear-quiz.messages.es.ts`)
and a loader in the English module, as in every module on main (look at `features/ear-lab/merc/lit/` and its
neighbors, and at `docs/agent/CONVENTIONS.md` section 9).

## Read first

1. `docs/agent/CONVENTIONS.md` section 9 (messages, plurals, `select`, budgets, `sameAsEnglish`).
2. The five glossaries, `docs/i18n/glossary-{es,de,fr,it,hr}.md`: the names, the words of the Ear Lab, the forms of
   address, the banned words, the typography. **The Ear Lab's words are settled there: cents, semitone, tune, click,
   beat, pitch, reading, run.** Where the quiz says the same thing as a room of the Ear Lab, it says it with the same
   words: look the Ear Lab's catalogs up (`src/features/ear-lab/**/*.messages.<lang>.ts`) before you write.
3. The quiz itself: `src/features/ear-quiz/` (what stands where, how wide the boxes are, the card in
   `quiz-card.ts` or where it is drawn now), and its tests.
4. The hand-backs of the last language, for the manner of work: `$S/i18n-hr/TAUGHT.md`.

`$S` = `/tmp/claude-0/s/005646870485/scratchpad`.

## What makes this one different

1. **It is written for strangers.** They come from a message a friend sent. Short, plain, friendly, the glossary's form
   of address. No insider's word without its explanation: the English says "a piano step" for a semitone and explains
   it once ("one key to the next"). Do the same in each language, once, where the English does.
2. **Whose ear you have**: `earName`, `cardName`, `earWhy`, `cardWhy`: a piano tuner's, a drummer's, a mockingbird's, a
   bandleader's, a cat's. The mockingbird is an American bird that repeats what it hears: take the bird or animal that a
   reader of the language knows for that (a parrot repeats words, not tunes; think). `earName` has a line break as a
   decision of the layout: two lines that balance. None of the five says anything about the singer's sex.
3. **The songs are a measure, not decoration.** `song` gives a tune with exactly 3, 4, 5, 6, 7, 8 and 9 notes: "Three
   blind mice" is three notes, "Mary had a little lamb" is seven. Each language gets songs its readers sang as children,
   whose first line has exactly that many **notes as sung** (count the melody's notes, not the syllables of the text:
   elisions, melismas and upbeats change it). Write the solfège or the letters of each beside your choice in the
   hand-back so that a musician can check it. **Only songs whose tune and words are free**: folk songs, or authors who
   died more than 70 years ago; name the source in the hand-back. The names of Leap's songs are settled in each glossary:
   use the same title for the same song.
4. **`plural({ other: '1/{n} of a piano step' })`**: a fraction with a number that changes. See how each language says
   it with any number (`1/{n} de semitono`), and that the sentence around it reads aloud.
5. **`{ms}`, `{value}`, `{low}`, `{high}`, `{song}`** come in formatted by `format.ts`, with the unit's space. Do not set
   a second one. `song` comes with its own quotation marks: use the language's own, as `quoteProblems` in
   `catalog-rules.ts` demands.
6. **The card** is a picture painted on a canvas: its lines do not wrap by themselves everywhere. Find each line's room in
   the code and measure yours (section "Checks").
7. **The share texts** travel to other people: they must read well as a message from the sender, and hold the link.
8. "You" and "Them": the match against a friend. `They` is one person of unknown sex: find the words that say nothing
   about it (`Tu`, `Tu rival`...). `{you} to {them}` is a score: write it the way the language writes one.
9. "Free, no account": the glossaries have it.

## The glossaries

Add to each: the name (`Ear Quiz` stays English or not? Proposal: es, de, fr, it keep `Ear Quiz` like `Ear Lab`, with the
word for quiz beside it in sentences; Croatian has its row already: `Kviz za sluh`. The Ear Lab's own name is English in all five;
say in the hand-back if you see a reason against it), a round of the quiz, a piano step, the five ears, the songs' table.
Italian's reader proposed rows already: `$S/glossary-it-reader/FINDINGS.md` section 4. Keep to the glossary's manner:
the word, a note why, what not to say. Never run prettier on `docs/agent/INDEX.md`.

## Checks

- `$S/bin/branch-gates.sh` from `/home/user/wt/base` in the background: `W=<worktree> L=<log folder> validate i18n related
  tsc` with `BASE=origin/main`; results in `<log folder>/exits.txt`. Only one root type check at a time on this machine:
  the script queues by itself. The i18n tests hold spacing, banned words, plurals and lengths.
- Spelling: `$S/spell/` (hunspell; `node --no-warnings texts.mjs <worktree> <lang> <out.json>`, then `python3 -I spell.py
  <out.json> <lang>`).
- **Look at it.** `ear-quiz.html` in the browser in each language at 390, 360 and 320 px, light and dark if it has both,
  and once at 1280 px: the start, each round (question, right, wrong), the result for each of the five ears, a won, a
  lost and a drawn match, the card, the offer on another page. The website offers English alone: for the look, build with
  the languages switched on **in your scratch folder only** (see `scripts/vite-i18n-languages.mjs` and how the store
  build does it), or set the locale from a test page. Own ports, always `127.0.0.1`, playwright from
  `/home/user/wt/base` with `/opt/pw-browsers/chromium`; requests to other hosts are blocked by your script.
- First paint: `scripts/assert-first-paint-budgets.mjs` on a build of the website: the quiz's page has a ceiling of 255 KB,
  and the loaders cost about 300 bytes a module. Write before and after into the hand-back.
- Never test against production. No agents of your own. Never push. Never edit `scripts/i18n-english-diff.mjs`.

## Hand back

One commit (identity: see the start message), and in your scratch folder: `HANDBACK.md` (per language: the choices that
were not obvious, each song with its notes and its source, what you would ask the owner, what the second reader should
look at first), `COMMIT.txt`, `merge-message.txt`, `PR-BODY.md` (Why / What changes / How it was checked / Left for later;
no dashes as punctuation, no scratch paths, no names of tools or assistants, no dates). End with a message of at most 35
lines.
