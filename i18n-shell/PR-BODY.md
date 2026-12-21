## Why

The second move of the native app's English into messages, after the onboarding and First note. This
one is the shell's chrome, the words around every room: the tab bar, the top bars, the transport, the
Keep alert, the paused pill, the More sheet, every pushed screen's title, the alley and its doors, and
the shared controls the rooms draw (the control bar, the loop rails, the MIDI pickers). Spanish can
then be written against them once its glossary is approved.

Nothing a person sees changes. Every English string reads as it did, and the 38 screens compared below
are pixel-identical before and after.

## What moves

12 messages modules, 185 messages (546 words of English):

| Module | Id | Messages |
| --- | --- | --- |
| `apps/mercurypitch/src/shell/shell.messages.ts` | `i18n:shell` | 26 |
| `apps/mercurypitch/src/shell/more.messages.ts` | `i18n:more` | 37 |
| `apps/mercurypitch/src/shell/more-community.messages.ts` | `i18n:more-community` | 7 |
| `apps/mercurypitch/src/shell/screen-titles.messages.ts` | `i18n:screen-titles` | 31 |
| `apps/mercurypitch/src/shell/room-volume.messages.ts` | `i18n:room-volume` | 2 |
| `apps/mercurypitch/src/alley/alley.messages.ts` | `i18n:alley` | 17 |
| `apps/mercurypitch/src/alley/alley.cloud.messages.ts` | `i18n:alley-cloud` | 1 |
| `src/components/shared/control-bar/control-bar.messages.ts` | `i18n:control-bar` | 11 |
| `src/components/shared/loop-rail.messages.ts` | `i18n:loop-rail` | 13 |
| `src/components/shared/midi-picker.messages.ts` | `i18n:midi-picker` | 36 |
| `src/components/shared/turnstile.messages.ts` | `i18n:turnstile` | 3 |
| `src/components/shared/melody-library.messages.ts` | `i18n:melody-library` | 1 |

- Each module opens with a translator note: what the surface is, the words that would translate
  badly ("Sing" is a room, never the verb; "Room noise" is the noise of the room the singer is in;
  "Keep" means store, never continue), and the names kept in English (`sameAsEnglish`): Ear Lab,
  Karaoke, Legend and the mark's name.
- Counts built in code are now `plural` messages. The league place is an `ordinal`
  (`{rung}, {n}st of {size}` and its three other endings), picking the same ending as the league
  board for every place from 1 to 1,000. "This phone" and "Keep stores it on this phone." are a
  `select` by device with whole sentences, where the code joined "this" to a noun. The percent sign
  sits inside its message, so a language can write it its own way.
- A screen reader's name that holds visible words holds them as a message: the paused pill's name is
  `{room} {state}. Parked and silent. Return to it`, filled with the state's own message, so a
  translation keeps the pill's words inside its name. Each door's name and title hold the room's name
  and line the same way, so a room is translated once.
- The Karaoke door's line with Cloud ("Sing your favorite songs.") is in `alley.cloud.messages.ts`,
  read only in the `KARAOKE_IMPORT` branch and filed under `carriedWith('KARAOKE_IMPORT')` in
  `assert-bundle.mjs`. Community's row has a module of its own, listed in `KARAOKE_STAGE_2`'s
  side-effect-free modules, so a build without Community drops it with the row.
- `formatElapsed` moved from `run-shell-store.ts` to `elapsed-time.ts` (re-exported), so the store
  stays under its 800-line ratchet (794 lines).
- `cloud-words.mjs` allows `{n} song of yours` and `{n} songs of yours`: the More sheet's Guitar row
  counts the MIDI files a singer imported, which every build has.

Each tight slot has a character budget, measured at 390 px wide in a store build from the slot's own
box: the tab labels (10), the paused pill's state (18), the Keep alert's buttons (16), the More
sheet's headings, row names and lines (38, 28, 37), a pushed screen's title (36), Merc's room titles
(13; Warm-up 20; Harmony 8), Legend's title (33), each door's name beside its venue (8 to 18), a
door's line (60), Enter (22) and the room volume hint (38). The Spanish glossary's names fit all of
them. Armonía is cut at the Professional level, where "Harmony" is already cut in English today.

## How the English is held

- Pin tests came first, in their own commits, and pass against the code before the move:
  `shell-english.test.tsx`, `more-lines-english.test.ts`, `alley-english.test.ts`,
  `midi-english.test.tsx` and `loop-seek-english.test.tsx` (28 tests). No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held" (139 strings).
  Each string it lists as built on one side only has a pin:

  | Strings the diff lists | Pin |
  | --- | --- |
  | "Keep stores it on {}." and its three sentences | `shell-english.test.tsx`, the Keep alert on a phone, an iPad and an Android tablet |
  | "This phone", "This iPad", "This tablet" | `shell-english.test.tsx`, This phone's title on each device |
  | the paused pill's name | `shell-english.test.tsx`, the parked run's pill |
  | "{} of yours", "1 song on its way", "1 new song to sing" and their plurals | `more-lines-english.test.ts`, the Guitar and Karaoke lines |
  | the league place's four endings | `more-lines-english.test.ts`, places 1 to 4, 10 to 14, 21 to 24, 30, 101 to 103, 111 to 113 and 121 |
  | Community's melodies and results | `more-lines-english.test.ts`, the Community line |
  | a song's and a melody's facts in the song list | `midi-english.test.tsx`, the song list ("1 notes" included, as the English stands) |
  | the track picker's legend and counts | `midi-english.test.tsx`, the track picker |

- One existing test changed: `bundle-languages.test.mjs` checks the repository's own state and now
  lists the alley's Cloud module beside First note's. No English assertion changed.
- Each moved surface is walked in the pseudo-language in its component tests (45 tests in
  `shell-pseudo.test.tsx`, `MoreSheet.pseudo.test.tsx`, `alley-pseudo.dom.test.tsx` and
  `shared-pseudo.test.tsx`), and each word still in English is named in its assertion: a venue, the
  singer's own song, melody and track names, the Developer screen's words, and words that belong to
  later moves (the Account row's signed-out line, a running Legend's "Ends in"). A hard-coded "Stop"
  put back into the transport fails four of them.
- `src/tests/helpers/pseudo-sweep.ts` (`plainEnglish`, with its test) reads a message held inside
  another's placeholder, which the layer's `untranslatedText` reads flat.

## Proof

| Gate | Result |
| --- | --- |
| `pnpm check` | 0 (13 lint warnings, all in files this change does not touch) |
| `pnpm run metrics:check` | 0 |
| `pnpm run test:scripts` | 0, 392 pass |
| `npx vitest related --run` on every changed file | 0, 148 files, 1,745 tests |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| `npx vitest run src/lib/i18n` (`checkCatalogs` over every messages module) | 0, 134 tests |
| `apps/mercurypitch`: `pnpm check`, `npx vitest run` | 0, 0 (288 files, 3,087 tests) |
| `pnpm pr:validate` | 0 |
| Native builds with `assert-bundle.mjs`: store, all contents, without Cloud, Android store binary, iOS store binary | 0 each, and the console and native-plugin checks 0 |
| Web `build:e2e` | stops at the Glassworks staging step, which needs Git LFS assets (the same on main without them); its seven asserts, run one by one on the bundle Vite wrote, 0 each |

- In every native build the only chunk that changes is the app's entry: +7,198 bytes in the store
  build (0.16 percent), +7,465 with all contents, +7,124 without Cloud. No chunk is added or removed.
  The store build carries 19 Cloud pieces (18 before, the alley's Cloud line); the build without Cloud
  "says none of Cloud's words"; the all-contents build's Spanish now counts 23 surfaces to translate
  (11 before).
- Screens at 390 by 844, device scale 2, from a store build: 38 compared, 0 different. The rail on
  each tab, the alley's five doors, the More sheet, the transport, the paused pill, and the title bars
  of Leagues, Legend, Account, Settings and its screens, Karaoke, About, Licenses and credits and
  Merc's nine rooms. The base was shot twice first, 0 different, so the comparison is stable.
- In the pseudo-language, every word of this move is bracketed on those screens.

## The Drum Night ceiling

The seek and loop rails, the stepper and the control bar are shared with the web, so the web pages
that draw them now load the language layer's chunk (1,737 bytes) on first paint. Every first-paint
budget holds (Drum Night 515 KB of 640, Guitar Night 1,477 KB of 1,800, the main app's pages 4,483 KB
of 5,400). Drum Night's own byte ceiling did not: 527,058 bytes against 525,000, from 524,785 on main.
It moves to 528,000 in its own commit, with a note in the form of the four before it. The other way was
to leave the rails' words in English on the phone.

## Left alone

- Of the 33 files surveyed, nine are unchanged: the web's tab labels (`src/features/tabs/constants.ts`,
  read by the native app only in crash diagnostics, and imported by plain Node scripts), the
  Developer screen's words (a test build's screen), log lines, a CSS selector, a media query, a px
  template, `duration-words.ts` (already messages), and `BusyLink`'s "Opening…" default: all 18
  callers pass their own words, and reading the default from a message would put the layer on the
  first paint of five light web pages, one of them 1 KB under its budget.
- Words of other surfaces stay with them for their own move: the Account row's signed-out line, the
  Legend's closing line, the score hint a room passes the track picker.

## For the next move

Also in CONVENTIONS section 9 and MISTAKES:

- The English diff reads only the files a change touches. A template on the other side, in a file the
  move leaves alone, goes unseen, so bring that file into the change (here `src/lib/device-noun.ts`,
  which gains a note on how a surface names the device in hand).
- A shared component's messages put the layer on the first paint of every web page that draws it. Run
  `build:e2e`'s seven asserts, not only the first-paint budgets, before moving a shared surface.
- A new Cloud surface is a `*.cloud.messages.ts`, an entry under `carriedWith('KARAOKE_IMPORT')`, and
  one more entry in `bundle-languages.test.mjs`'s repository test. `CLOUD_WORDS_ALLOWED` takes one
  regex per word it excuses; an alternation fails its own test.
- The track picker's legend keeps its colon in code (`Score: ...`). French wants a space before it, so
  a message `{score}: {hint}` would let a translator place it.

Noticed and left alone: on a phone, the Tracks chip's accessible name is its count alone ("3"), since
its label is hidden under 768 px and it has no `aria-label`. In the Piano and Guitar rooms entered
through their doors, the rail's second tab reads Sing, as on main.
