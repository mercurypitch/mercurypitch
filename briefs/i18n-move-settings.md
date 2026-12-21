# Brief: move the Settings and Account English into messages modules (phase 3, the English move, in three parts)

## Why

Each surface is translated in two pull requests: first its English moves into `*.messages.ts` modules
with every English string exactly as it was, then the translation. Phase 1 (onboarding, First note) and
phase 2 (the shell chrome: tab bar, More sheet, screen titles, alley, transport, shared controls) are on
main and set the pattern. This is phase 3: Settings and Account, about 50 files and 600 strings, too
many for one pull request, so it goes in three parts, one pull request each:

- **Part A, the Settings screens and TV**: what Settings and its screens say, and the TV choice.
- **Part B, Account and sign-in**: the Account screen, signing in, the account's name, deleting the
  account, and the shared account notices.
- **Part C, devices, sync and moderation**: linking and syncing devices, a singer's sheet, the blocked
  list.

The lead tells you which part is yours. Parts A and B run at the same time, each in its own worktree
by its own builder; part C comes later. Nothing a singer sees changes, in any build. That is the whole
point, and the proof is the core of each pull request.

## Your part's files

Paths as the survey found them; the code is the truth, and a file may have moved since. Counts are the
survey's estimates.

**Part A** (21 files, about 182 strings). In `apps/mercurypitch/src/shell/settings/`:
`SettingsScreen.tsx`, `MicrophoneScreen.tsx`, `StorageScreen.tsx`, `KaraokeSettingsScreen.tsx`,
`ThisPhoneScreen.tsx`, `licenses-list.ts`, `device-facts.ts`, `AboutScreen.tsx`, `level-check.ts`,
`RoomNoiseScreen.tsx`, `imported-songs-copy.ts`, `StorageImportedSongs.tsx`, `AppearanceScreen.tsx`,
`PrivacyGroup.tsx`, `SettingsAlert.tsx`, `LicensesScreen.tsx`, `storage-parts.tsx`. In
`apps/mercurypitch/src/shell/tv/`: `tv-copy.ts`, `tv-choice.ts`, `TvSettingsGroup.tsx`,
`TvChoiceSheet.tsx`.

**Part B** (17 files, about 229 strings). In `apps/mercurypitch/src/shell/settings/`: `account-copy.ts`,
`SignInSheet.tsx`, `AccountScreen.tsx`, `AccountNameScreen.tsx`, `AccountOffer.tsx`, `account-state.ts`,
`sign-in-flow.ts`, `DeleteAccountScreen.tsx`, `sign-in-landing.ts`, `account-actions.ts`,
`AccountFillNote.tsx`. In `src/features/account/`: `native-sign-in.ts`, `NativeSignInPanel.tsx`,
`local-progress-notice.ts`. In `src/components/account/`: `ResetPasswordPage.tsx`,
`VerifyEmailBanner.tsx`, `LocalProgressNotice.tsx`.

**Part C** (8 files, about 163 strings): `src/components/sync/SyncDevicesModal.tsx`,
`src/components/sync/SyncTransferChip.tsx`, `src/components/account/DeviceLinkModal.tsx`,
`apps/mercurypitch/src/shell/settings/DevicesScreen.tsx`,
`apps/mercurypitch/src/shell/settings/BlockedSingersScreen.tsx`,
`src/components/moderation/singer-sheet-copy.ts`, `src/components/moderation/blocked-list-copy.ts`,
`src/components/moderation/SingerSheet.tsx`.

Not in any part: the errors the auth services throw (`src/db/services/auth-*.ts`) belong to phase 6,
where errors are mapped by a code on the client. Where a screen of yours shows such an error as it
arrives, leave it as it arrives; the words the screen writes itself move. Every pushed screen's title
moved in phase 2 (`apps/mercurypitch/src/shell/screen-titles.messages.ts`): do not move a title again.

## Working beside another builder (parts A and B)

- Change only your part's files, plus the shared files a move needs (`assert-bundle.mjs`,
  `bundle-languages.test.mjs`, `cloud-words.mjs`, `vite.config.ts`'s side-effect-free lists,
  `docs/agent/CONVENTIONS.md`, `docs/agent/MISTAKES.md`, `docs/agent/INDEX.md`).
- Where a file of the other part reads words your part moves, keep the names it imports working (as
  phase 2 kept `alley-copy.ts`'s exports as getters over the messages), so the other part's files need
  no edit. If one truly must change, say so in the hand-back instead of changing it.
- Notes for CONVENTIONS section 9 and MISTAKES go at the end of the section, so the two pull requests
  rebase over each other cleanly. Do not change the exports of `src/tests/helpers/pseudo-sweep.ts`;
  add beside them if you must.
- Run every memory-heavy command through `/tmp/claude-0/s/005646870485/scratchpad/bin/heavy`. Part A
  serves previews on ports 5450 to 5454, part B on 5455 to 5459.
- The lead decides which pull request merges first; the other rebases onto it.

## Read first

1. The plan: `/tmp/claude-0/s/005646870485/scratchpad/i18n/PLAN.md`, sections 2.3 to 2.6, 3, 4.1, 4.2,
   4.3, 4.5 and 6 (phase 3's row). Where the plan disagrees with this brief, this brief wins.
2. How phase 2 did it, which this move copies: its hand-back,
   `/tmp/claude-0/s/005646870485/scratchpad/i18n-shell/HANDBACK.md`, above all "Budgets, and how each
   was measured", "Screenshots", "Decisions where the brief left a choice" and "Notes for the next
   move". Its tools are in `/tmp/claude-0/s/005646870485/scratchpad/i18n-shell/tools/` (the screenshot
   harness `shots.mjs`, the slot measure `measure2.mjs`, `compare-shots.py`, `compare-chunks.py`,
   `build-native.sh`, `web-build.sh`, `gates.sh`, `serve.sh`): copy what you need into your own
   folder and adapt it there; never edit phase 2's copies.
3. On main: `docs/agent/CONVENTIONS.md` section 9 and `docs/agent/MISTAKES.md` (phase 2's notes are in
   both), `src/lib/i18n/` (`copy.ts`, `testing.ts`, `catalog-rules.ts`), phase 2's modules
   (`apps/mercurypitch/src/shell/shell.messages.ts`, `more.messages.ts`, `screen-titles.messages.ts`,
   `apps/mercurypitch/src/alley/alley.messages.ts` and its `.cloud` module),
   `src/tests/helpers/pseudo-sweep.ts`, the note at the top of `src/lib/device-noun.ts`,
   `scripts/i18n-english-diff.mjs`.
4. The English constructions a translator cannot follow, with file and line: section "English that
   would translate badly" of `/tmp/claude-0/s/005646870485/scratchpad/glossary-es/HANDBACK.md`. Fix the
   ones in your part's files as part of the move, English unchanged.
5. The Spanish glossary (pull request #1542, not merged): `git show
   origin/feat/native-v1-glossary-es:docs/i18n/glossary-es.md`. Read its names and its measured widths.
   Nothing here depends on its open questions.
6. The working rules of the gates brief, which all hold here ("Set up", "How to work"):
   `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-gates.md`, with your part's worktree, branch
   and folder instead:

   | Part | Worktree | Branch | Folder (logs, tools, hand-back) |
   | --- | --- | --- | --- |
   | A | `/home/user/wt/i18n-settings` | `feat/native-v1-i18n-settings` | `/tmp/claude-0/s/005646870485/scratchpad/i18n-settings/` |
   | B | `/home/user/wt/i18n-account` | `feat/native-v1-i18n-account` | `/tmp/claude-0/s/005646870485/scratchpad/i18n-account/` |
   | C | `/home/user/wt/i18n-sync` | `feat/native-v1-i18n-sync` | `/tmp/claude-0/s/005646870485/scratchpad/i18n-sync/` |

## Decisions (they win over the plan)

- **Note names never change** with the language: C D E F G A B with octave numbers everywhere.
- **Which names translate.** Kept in English in every language, and never given a grammatical ending:
  Mercury Pitch, Merc, Mercury Pitch Cloud, Mercury Sing, Mercury Index, Ear Lab, Karaoke, Legend, the
  league rungs and the venue names in `src/features/rooms/room-names.ts`. A label that is a kept name
  is still a message, named in its module's translator note for the catalog's `sameAsEnglish` list.
- **Merc speaks English only.** Where a line of his is said aloud, keep its id.
- **Legal text stays English.** The licenses' own texts and names, and the privacy policy and terms
  they link to, are not moved; the words around them (headings, a line saying what a library is for,
  "Read the license") move.
- **Emails stay English.** A line that says an email is on its way moves; the email is not the app's.
- **The Developer screen stays English** (a test build's screen).

## The job

1. **Pin tests first**, in their own commits, before any copy moves: for every string your part moves
   that is built with values (templates, plurals made in code, a/an, the device in hand, ordinals,
   joins, sizes and dates written into a sentence), a test that renders or calls it with sample values
   and asserts the exact English. They must pass against the code before the move and stay untouched
   by every later commit.
2. **Move** each surface's English into `<surface>.messages.ts` modules with `defineCopy`, and Cloud-only
   copy into `<surface>.cloud.messages.ts`, read only inside the `KARAOKE_IMPORT` branch and filed as
   CONVENTIONS section 9 says. Whole sentences, not fragments; plurals built in code become `plural`
   messages; a/an, number words and the device in hand become a `select` whose cases may hold
   placeholders; a function leaf only as the last resort, with its own test. Never read copy at module
   scope. Accessible names (`aria-label`, `title`, `alt`) move with the visible words, and a name that
   holds visible words holds them as a message. The English that results must be identical, string
   for string. Sizes, dates and numbers keep the formatting they have today (that change is phase 6's).
3. **Budgets.** Every key shown in a tight slot (a row's label and its value, a segment, a button, a
   chip, a toggle's label, a sheet's heading) gets a character budget in `defineCopy`'s options:
   the longest text that fits the slot at 390 px in its font, counted as written. Measure each slot
   in a store-contents build at 390 x 844 as phase 2 did, write down how each budget was reached, and
   check the glossary's Spanish against them where it has the word. A Spanish word that does not fit
   is a finding for the hand-back, not something to fix here.
4. **Proof**:
   - `node scripts/i18n-english-diff.mjs origin/main HEAD` exits 0, its output quoted in the
     hand-back, and every string it lists (built with values, or built on the other side) named with
     its pin test. If it lists a template in a file your change leaves alone, bring that file into the
     change (CONVENTIONS section 9);
   - no existing English assertion edited (`git diff origin/main -- '*.test.*'` shows only added
     tests, or say exactly why one changed);
   - `checkCatalogs` sweeps green in both projects;
   - the store build, the all-contents build, the build without Cloud and both store binaries with
     `assert-bundle.mjs`; the chunk list before and after, and a word on any chunk that grows;
   - web: `build:e2e` stops at its Glassworks step in this container (Git LFS); run its seven asserts
     one by one on the bundle Vite wrote, before and after, as phase 2 did. A shared component's
     messages put the language layer on the first paint of every web page that draws it, so check
     those pages' budgets and the room bundle ceilings, and say what each one does;
   - screenshots at 390 x 844 before and after, pixel-identical, of every screen and sheet your part
     moves that a local store-contents build can reach (vite preview on your ports, every request to
     another host refused). A state a local build cannot reach without a server (signed in, a code
     sent, a linked device) is shown by component tests instead: say which;
   - the same screens in the pseudo-language from a test build, switched on the Developer screen, and
     the moved surfaces walked in the pseudo-language in their component tests, each word left in
     English named (`plainEnglish` from `src/tests/helpers/pseudo-sweep.ts` where messages nest).
5. **Every gate** of the gates brief, all exit 0 (or `build:e2e` as above), on the final tree after
   `git fetch origin main && git rebase origin/main`.
6. **Notes for the next move**: what worked, what the layer was missing, any trap, in the hand-back and,
   if it is a rule, at the end of `docs/agent/CONVENTIONS.md` section 9 or `docs/agent/MISTAKES.md`.

The file-size ratchet holds: a file that would grow past its baseline gets a self-contained piece moved
out first, as phase 2 did with `run-shell-store.ts`, rather than a new baseline.

If your part turns out much larger than its estimate (more than about 260 strings), move the screens a
singer sees most first, write down what is left, and stop there rather than make one huge pull request.

## Hand-back

Write `HANDBACK.md` in your part's folder: what moved, file by file; the pin tests; the English diff
output; the budgets and how each was measured; every gate with its exit code; the build proofs and
chunk lists; the screenshots; decisions where this brief left a choice; notes for the next move;
anything noticed and left alone. Do not push. Then reply with the branch, the commits and a five-line
summary.
