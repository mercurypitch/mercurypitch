## Why

The third move of the native app's English into messages, after the onboarding and First note, and
the shell's chrome. Phase 3 (Settings and Account) is about 600 strings, so it goes in three parts.
This is the first: Settings and its screens (Microphone, Room noise, Storage, This phone, Appearance,
About, Licenses and credits, Karaoke) and the TV chooser. Spanish can then be written against them
once its glossary is approved.

Nothing a person sees changes. Every English string reads as it did, the 21 screens compared below
show the same text before and after, and their pixels match once two known differences are set
aside (below).

## What moves

11 messages modules, 190 messages (232 English strings, counting each plural form and select case):

| Module | Id | Messages |
| --- | --- | --- |
| `apps/mercurypitch/src/shell/settings/settings.messages.ts` | `i18n:settings` | 18 |
| `apps/mercurypitch/src/shell/settings/settings.cloud.messages.ts` | `i18n:settings-cloud` | 4 |
| `apps/mercurypitch/src/shell/settings/microphone.messages.ts` | `i18n:microphone` | 37 |
| `apps/mercurypitch/src/shell/settings/room-noise.messages.ts` | `i18n:room-noise` | 6 |
| `apps/mercurypitch/src/shell/settings/storage.messages.ts` | `i18n:storage` | 39 |
| `apps/mercurypitch/src/shell/settings/this-phone.messages.ts` | `i18n:this-phone` | 26 |
| `apps/mercurypitch/src/shell/settings/appearance.messages.ts` | `i18n:appearance` | 4 |
| `apps/mercurypitch/src/shell/settings/about.messages.ts` | `i18n:about` | 8 |
| `apps/mercurypitch/src/shell/settings/licenses.messages.ts` | `i18n:licenses` | 14 |
| `apps/mercurypitch/src/shell/settings/karaoke-settings.messages.ts` | `i18n:karaoke-settings` | 13 |
| `apps/mercurypitch/src/shell/tv/tv.messages.ts` | `i18n:tv` | 21 |

- Each module opens with a translator note: what the screen is, the words that would translate badly
  ("Room noise" is the noise of the room the singer is in, never an app room; a voiceprint is the
  voice measured at one moment, never a recording), and the names kept in English (`sameAsEnglish`):
  Karaoke, Mercury Sing, Mercury Pitch, and MercuryPitch as one word on About, as written.
- Storage's own `plural()` is gone: every count is a `plural` message. Each sentence that named the
  device by joining "this" to a noun is a `select` by device with whole sentences. Where a fixed
  phrase filled a slot ("Remember for this TV", "Forget A TV with no name"), the slot stays and the
  phrase is its own message, so the English reads as before.
- The peak's name for a screen reader is three `plural` messages (at, minus, below) rather than a
  sign joined in code, so a language can say "minus" its own way.
- Units and formats stay in code, each in a placeholder: ms, kHz, sizes, the decibel sign, the
  latency's day. That change is a later phase's.
- Cloud's words on these screens (the Karaoke row's "Songs on this phone, lyrics" and the imported
  songs' count) are in `settings.cloud.messages.ts`, read only in the `KARAOKE_IMPORT` branch and
  filed under `carriedWith('KARAOKE_IMPORT')` in `assert-bundle.mjs`. The build without Cloud
  carries none of them.
- Legal text and data stay English: the app's notice, the AGPL paragraphs, each library's name,
  version and license, the license texts. The words around them move: group titles, the source line,
  a song's credit (now one sentence, `{name} by {by}, {license}.`), the link rows and the failed note.
- The Account row, the offer to save progress and the takes' line are read from `account-copy.ts`
  with their names unchanged, for the part of this phase that moves Account.
- `tv-choice.ts` is unchanged: its words are console lines, never shown.

Each tight slot has a character budget, measured at 390 px wide in a store build, in the slot's
narrowest state (beside the widest value its row can show): row labels, values, group titles,
buttons, the TV sheet's heading, choices and chips. Each module says how each budget was reached.

## How the English is held

- Pin tests came first, in their own commits, and pass against the code before the move:
  `settings-english.test.tsx`, `settings-cloud-english.test.tsx`, `microphone-english.test.tsx`,
  `microphone-refused-english.test.tsx`, `storage-english.test.tsx` and `tv-english.test.tsx`
  (46 tests). No later commit touches them.
- `node scripts/i18n-english-diff.mjs origin/main HEAD`: "the static English held". Each string it
  lists as built with values has a pin: the sentences by device in the Settings, Appearance,
  Storage, Microphone and TV pins; the counts in the Storage and Cloud pins; the peak, the latency
  rows and the input's line in the Microphone pin; the version, the source line, Copy details' block
  and a song's credit in the Settings pin; the refused Microphone screen in its own pin.
- One existing test changed: `bundle-languages.test.mjs` checks the repository's own state and now
  lists this Cloud module beside the other two ("3 surfaces"); its title no longer names the
  surfaces, so the next one adds an entry without a rename. No English assertion changed.
- Each moved screen is walked in the pseudo-language in its component tests (25 tests in
  `settings-pseudo`, `settings-cloud-pseudo`, `storage-pseudo`, `microphone-pseudo` and `tv-pseudo`),
  and each word still in English is named in its assertion: other surfaces' words (the themes',
  the sensitivity scale's, the latency sheet shared with the web, the lyrics' sizes), data (the
  input's name, sizes, rates) and legal text. The Account words are passed as names, so the walks
  hold on either side of that move. A hard-coded "Storage" on Settings and "Takes" on Storage fail
  six of them.

## Proof

| Gate | Result |
| --- | --- |
| `pnpm check` | 0 (13 lint warnings, all in files this change does not touch) |
| `pnpm run metrics:check` | 0 |
| `pnpm run test:scripts` | 0, 392 pass |
| `node scripts/gen-agent-index.mjs --check` | 0 |
| `npx vitest run src/lib/i18n` (`checkCatalogs` over every messages module) | 0, 134 tests |
| `apps/mercurypitch`: `pnpm check`, `npx vitest run` | 0, 0 (299 files, 3,158 tests) |
| `pnpm pr:validate` | 0 |
| Native builds with `assert-bundle.mjs`: store, all contents, without Cloud, Android store binary, iOS store binary | 0 each, and the console and native-plugin checks 0 |
| Web `build:e2e` | stops at the Glassworks staging step, which needs Git LFS assets (the same on main without them); its seven asserts, run one by one on the bundle Vite wrote, 0 each |

- In every native build the only chunk that changes is the app's entry: +11,755 bytes in the store
  build (0.26 percent), +11,756 with all contents, +11,354 without Cloud. No chunk is added or
  removed. The store build carries 20 Cloud pieces (19 before, this Cloud module); the build without
  Cloud "says none of Cloud's words".
- The web bundle is the same file for file and byte for byte (718 files): nothing this part moves
  is drawn by the web, so no page's first paint or room ceiling changes.
- Screens at 390 by 844, device scale 2, from a store build: Settings, Microphone (closed, live, the
  latency sheet, refused), Room noise, Storage and Start fresh's question, This phone, Appearance,
  Karaoke, About, Licenses and credits with its groups, a song's credit and a library's text. 21
  compared; the text of all 21 is the same before and after. 16 are pixel-identical as shot. The
  other 5 differ in two known ways: the build's own commit on the source line (any two commits
  differ there), and two sentences the old code drew as several text nodes and the new code draws
  as one ("Kept by Mercury Pitch on this phone", a song's credit), which places the glyphs after the
  old boundary a fraction of a pixel differently. With the old nodes merged and the commit masked in
  both runs, 21 compared, 0 different.
- In the pseudo-language, every word of this move is bracketed on those screens. Screens a local
  build cannot reach (the TV chooser, Storage with takes and imported songs, a measured latency, an
  iPad or a tablet) are shown by the component tests.

## Left for later

- Words other surfaces own stay with them: the Account words (the next part), Cloud's own groups
  (`CloudGroup`, `KaraokeSongsGroups`), the themes' and the sensitivity scale's names, the lyrics'
  sizes, and the latency sheet's words (`MicLatencyWizard`, shared with the web).
- Copy details on This phone copies the rows as the screen shows them, so a singer in another
  language will paste their own language. Whether support wants that block in English is a call for
  the translation.
- The privacy notice quotes "Share anonymous counts" in English; a translated row's name will differ
  from it until the notice is translated.
- This phone's Audio value "Starts with the first sound" already ends in an ellipsis at 390 px in
  English.

## For the next move

Also in CONVENTIONS section 9 and MISTAKES:

- The English diff's list of strings built with values is the list of pins, and it exists only once
  the move does: write the move, run the diff, pin what it lists, then commit the pins first.
- Where a fixed phrase filled a slot, keep the slot; writing those sentences out whole fails the diff.
- A count in a sentence that names the device is three `plural`s picked in code: the layer has no
  `plural` inside a `select` yet.
- A sentence the old code drew as several text nodes moves its later glyphs by a fraction of a pixel
  when it becomes one; compare screenshots with the old nodes merged, and compare the text too.
- Measure a label's budget beside the widest value its row can show, not the value a local build
  happens to show.
