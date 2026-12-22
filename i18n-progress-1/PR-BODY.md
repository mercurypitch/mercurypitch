## Why

Progress, the Leagues and the Legend room move to the language layer in four parts. This is the first: the
words of the Progress record itself, which its page, the moment's card and its share sheet all read. The page
and the card follow.

Nothing a person sees changes. Every English string reads as it did, and the phone's page matches before and
after, to the pixel.

## What moves

2 messages modules, 132 keys, 228 strings (a plural's forms and a select's cases counted one by one).

- **`progress-record.messages.ts`**: what the page says about a singer's record. The moments and why each was
  picked, the weeks, the rhythm, the skill threads, the voice, the paths, the marks and the shelves they stand
  on, the league, the history and how much of it is loaded.
- **`run-kinds.messages.ts`**: the four kinds of run, named once, by where the name is read: beside a count, for
  one run, or for all the runs of a kind.
- **Sentences the code glued together are whole now.** A count and its noun, a sentence around a run's name,
  and "Karaoke performances is your most recent recorded path act." for each of the seven acts. The helper that
  added an "s" is gone.
- **A badge's tier** ("gold") was drawn straight from the stored value. It is a message by that value.

**The English diff learned three things** (`scripts/i18n-english-diff.mjs`, a commit of its own with 11 tests).
This move kept its English and the check failed it, in three shapes that later moves have too: a sentence made
of a template and a fallback phrase, a noun handed to a helper with its count, and a stored value drawn as its
own word. Everything the new rules let through is still listed, so that its pin gets named. Over the eleven
moves already on `main`, the old script and the new one give the same exit code.

## How the English is held

- Pin tests came first and pass against the code before the move: every moment, count and state at 0, 1 and 2,
  and the four tiers as the web's cabinet and the phone's draw them. No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held", 131 static strings the same
  on both sides. It lists 59 more that one side builds with values or draws from an id, and each has a pin.
- Two existing test files change. `src/tests/challenge-period-neutral.test.ts` now reads the two modules too,
  as the words it checks moved there. `scripts/i18n-english-diff.test.mjs` has the new rules' tests.
- A walk in the pseudo-language builds 20 records and moments and asks for every key and every case but five,
  each named with its reason.
- Tight slots got budgets, each measured at 390 by 844 in a store build over a full record.

## Proof

| Gate | Result |
| --- | --- |
| Root `pnpm check`, `pnpm run metrics:check` and `pnpm run pr:validate` | 0 |
| `npx vitest run src/lib/i18n src/features/progress` | 0, 304 tests |
| `pnpm run test:scripts` | 0, 409 tests |
| The tests that read source as text | 0, 89 tests |
| Tests related to the changed files | 1,947 pass. One that reads the whole source tree ran out of time while other jobs shared the machine, and passed twice alone |
| App: `pnpm check`, `npx vitest run`, the catalogs | 0, 3,248 tests |
| Native builds with `assert-bundle`: store, all contents, without Cloud, Android and iOS store binaries | 0 each |

- **Screenshots**, before against after, in a store build at 390 px over made-up records: the page in five
  states and signed out, every moment, four weeks' sheets, the history's filters, the cabinet to its end, What
  counts where and the share sheet. 42 of 42 are identical to the pixel, and the words and spoken names of
  every screen are the same.
- **Sizes**: the native main chunk grows by 672 bytes and the Progress page's own by 7,071. No other chunk
  changes.

## Left for later

- Four places on the phone's page choose a picture or a tag by comparing a label with its English. They work
  today and would go wrong in another language, so the part that moves the page changes them.
- Dates, percentages and durations are still written the English way. Numbers and dates move in one change for
  every language.
- A few English lines read oddly and were kept to the letter: "2 recorded melodys", "2 recorded week
  completeds", "You kept a 3 days practice streak." A small fix of its own.
- The league's own moment is built by nothing today, so its seven strings stay in code, with a comment.
