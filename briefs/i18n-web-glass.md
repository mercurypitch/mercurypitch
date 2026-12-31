# Brief: Break a glass, and what the small pages share, in five languages

You translate the website's page "Break glass with your voice" (`/glass` and its three other addresses) into Spanish, German, French,
Italian and Croatian, and with it the seven small modules that every small page of the website shares. Their English stands in messages; no
other language does. You also put the page's words into the five glossaries. Nothing you do shows yet: the website offers English alone until
the owner decides, and the phone app contains none of these modules.

`$S` = `/tmp/claude-0/s/005646870485/scratchpad`.

## The files

| Module (`src/`) | Messages | What it is |
| --- | ---: | --- |
| `features/glass/glass-room.messages.ts` | 32 | finding the singer's note, the coach over the glass, the readouts, the foot of the page |
| `features/glass/glass-results.messages.ts` | 18 | the results |
| `features/glass/glass-mic.messages.ts` | 15 | the panel about the microphone |
| `features/glass/glass-landing.messages.ts` | 14 | the first page and "How it works" |
| `features/glass/glass-takes.messages.ts` | 13 | the row of takes, the notices after Keep |
| `features/glass/glass-card.messages.ts` | 9 | the painted card and the text it is sent with |
| `features/glass/glass-effects.messages.ts` | 8 | the panel of effects |
| `lib/glass/glass-since.messages.ts` | 4 | the line about the last visit |
| `lib/voice-fx.messages.ts` | 2 | the three effects, the four ready-made rooms |
| `components/{consent-banner,legal-links,sign-up-legal,notifications}.messages.ts`, `components/shared/store-chips.messages.ts`, `lib/{card-share,mic-errors}.messages.ts` | about 44 | cookies, the legal row, the store buttons, what sharing and copying answer, what a browser says of a microphone |

Count them yourself; the code is the truth. Each language is one file beside the English one and a loader in the English module, as in every
module on main (`docs/agent/CONVENTIONS.md` section 9). `features/ear-quiz/ear-quiz.messages.<lang>.ts` is the newest model, for files, head
comments and tone. Never add a module to a phone build: the store build's asserts say "each of its 222 surfaces" before and after.

## Step 0, before you translate: one set of words for the microphone panel

Break a glass (`glass-mic.messages.ts`, 15 messages) and Voice Mirror (`src/features/mirror/mirror-run.messages.ts`, "The microphone") ask for the
microphone with the same panel. 13 messages say the same: title, waiting, checking, listening to, hears little, picked, Microphone, Test again,
Continue anyway, denied, not opened, Try again, Back to start. Make one module of them that both pages read, `src/lib/mic-ask.messages.ts` or a better
name, English to the letter as today, in a commit of its own:

- `picked` stays two whole sentences (`named`, `unnamed`), as Break a glass has it: a language must be able to bend "a default input". Voice Mirror's
  bold name stays bold. One placeholder name for the microphone in all.
- The length limits: for each message the smaller one of the two pages.
- What only one page says stays there: `here` and `quietWays` in Break a glass, `quietAdvice` in Voice Mirror ("in your phone's browser settings").
- The tests that hold each page's English (`glass-room-english`, `mirror-run-english`, both `*-pseudo`) must pass; change only where they read a
  module by name. Weigh the first paint of both pages, the Ear Quiz and Karaoke Night on a build (`node scripts/assert-first-paint-budgets.mjs <dist>
  --report`): the module must not ride along on pages that never show it (`vite.config.ts` files `src/lib/mirror` and `src/lib/glass` into `pitch-core`).
- When that commit stands and its tests pass, send me its hash in one line (SendMessage to "main") and go on: the writer of Voice Mirror's languages starts from it.

## Read first

1. `docs/agent/CONVENTIONS.md` section 9 and the five glossaries `docs/i18n/glossary-{es,de,fr,it,hr}.md` in full (section 4.7 is the quiz's).
2. `$S/web-38/HANDBACK.md`, sections 4 (near twins: what other modules already say in five languages) and 5 (for the translators), and the
   English modules' own notes: they hold where each text stands and how long it may be.
3. `$S/web-2/HANDBACK.md` and `$S/web-4/HANDBACK.md`: what they say to translators of the shared modules.
4. `$S/i18n-hr/TAUGHT.md`, and `$S/web-quiz-reader-a/FINDINGS.md` and `$S/web-quiz-reader-b/FINDINGS.md`: what second readers found in the quiz.

## What makes this one different

1. **The glass is a pane.** Look at the page before you write: a sheet of glass stands before the singer, cracks and falls. It is no wine glass, and the
   word is the material's, one a singer says ("to break glass with your voice").
2. **"Glass", the room's name** (`GLASS_LANDING.name`, `GLASS_CARD.name`, the wordmark "MercuryPitch GLASS"). In German it reads like a misspelt "Glas", and in
   Croatian `glas` is the voice. Start from: the mark stays as it is, and no sentence uses it (say "before you leave" and not "before leaving Glass").
   Tell me per language if you see a better way.
3. **The coach speaks while somebody sings.** One line, 38 characters at 390 px and 34 at 320 px, read in the corner of an eye. The words for too high, too low, on
   the note, hold it are the rooms' (Long note, Home note, Echo): look them up, do not make new ones. "sharp" and "flat" are sung, not written.
4. **`onNote` and `farOff` have six characters.** The readout jumps if they grow.
5. **The card wraps nothing and stands in capitals.** Its headline has 22 characters. Capitals keep their accents (`É`, `Ñ`, `Č`); German has no `ß` there.
   The line about the last visit is four messages in one line.
6. **A rep, a take, a lock, resonance, integrity**: the glossaries have a rep and a take. The other three are the page's own readouts: physics that a child
   understands.
7. **The four ready-made rooms**: Dry, Starlight, Nebula, Supernova. "Dry" is the word of a recording studio; the notes say what each does to a voice.
8. **`mic-errors` and the microphone panel**: the phone app says the same things in five languages (`features/mic-feedback/*.messages.<lang>.ts`, the rooms' `micFailed`).
   The same thing gets the same words. The panel's words serve two pages, a glass and a mirror: nothing in them may name one of them.
9. **`card-share`** names the copy button of the page it stands on. The quiz's buttons say `Copiar enlace`, `Link kopieren`, `Copier le lien`, `Copia il link`, `Kopiraj`: the notices
   must be true under both pages' buttons.
10. **The cookie banner and the legal row are legal lines.** Say what the English says, nothing more and nothing less, in plain words, with the glossary's
   names for the Privacy Notice and the Terms of Use. The pages behind the links stay English. Hand back these lines in a list of their own, English beside
   each language: the owner reads them before a release.
11. Half of something is said in words (`medio semitono`), other parts as a fraction. A pronoun at the start of a sentence must have one possible noun
   before it. Two lines that stand under each other are read together: read them aloud as a pair.

## The glossaries

A new section 4.8 "Break a glass" in each: the pane, to break it, the page's name, a rep, resonance, integrity, a lock, to pour (your voice into it), the
ready-made rooms, in the manner of 4.7: the word, a note why, what not to say. `python3 -I $S/i18n-next/tools/glossary-rows.py` writes rows. Never run
prettier on `docs/agent/INDEX.md`.

## Checks

- `$S/bin/branch-gates.sh` from `/home/user/wt/base`, in the background: `W=<worktree> L=<log folder> BASE=origin/main` with `validate i18n related tsc`; results in
  `<log folder>/exits.txt`. It queues by itself (one type check at a time on this machine).
- Spelling: `$S/spell/` (`node --no-warnings texts.mjs <worktree> <lang> <out.json>`, `python3 -I spell.py <out.json> <lang>`).
- **Look at it**, in each language, at 390, 360 and 320 px, sideways and at 1280 px: every state of `$S/web-38/tools/walk.mjs` (53 states and 6 cards are steps there), and the
  shared modules on it: the cookie banner, the legal row, the notices. `$S/quiz-fix/look/serve.mjs` with `main.tsx` shows how to serve a page in a language from a
  dev server without touching the repository. Nothing may be cut, covered or jump. Own ports, always `127.0.0.1`, playwright from `/home/user/wt/base` with
  `/opt/pw-browsers/chromium`; your script blocks other hosts.
- First paint on a build of the website: Break a glass stood at 279,654 bytes with 27,546 left, the Ear Quiz at 249,934 with 11,186 left. Write before and after.
- The store build of the phone app: 222 surfaces, none of yours in it.
- Never test against production. No agents of your own. Never push. Never edit `scripts/i18n-english-diff.mjs`.

## Hand back

Two commits (step 0; the languages), and in your scratch folder `HANDBACK.md` (per language: the choices that were not obvious, every line you were unsure of with your two best
wordings, the legal lines side by side, what the second readers should look at first), `COMMIT.txt`, `merge-message.txt`, `PR-BODY.md` (Why / What changes / How it was
checked / Left for later; no dashes as punctuation, no scratch paths, no names of tools or assistants, no dates). End with a message of at most 35 lines.
