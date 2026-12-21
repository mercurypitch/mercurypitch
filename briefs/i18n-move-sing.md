# Brief: move the Sing room's and Merc's nine exercises' English into messages modules (phase 4a, the English move, in parts)

## Why

Phases 1 to 3 are on main: the onboarding and First note, the shell chrome, the Settings screens,
Account and sign-in, and (in review or on main by the time you read this) devices, sync and
moderation. This is phase 4a: the Sing room and Merc's nine exercises, the surface a singer spends
most of their time in. It is about 122 files and 1,100 strings, so it goes in parts of no more than
about 260 strings each, one pull request per part.

The split is in `/tmp/claude-0/s/005646870485/scratchpad/i18n/sing-parts.md`. The lead tells you
which part is yours. Your worktree, branch, folder and ports are given there too.

## Everything in phase 3's brief holds

Read `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-settings.md` in full first. Its "Read
first", "Decisions", "The job", "Hand-back" and "Working beside another builder" sections all hold
here, with your part's file list, worktree, branch, folder and ports in place of phase 3's. Where
this brief adds to it, this brief wins.

## What is new for this phase

1. **Read the newest lessons first.** These hand-backs hold what phase 3 learned:
   - `/tmp/claude-0/s/005646870485/scratchpad/i18n-settings/HANDBACK.md`
   - `/tmp/claude-0/s/005646870485/scratchpad/i18n-account/HANDBACK.md`
   - `/tmp/claude-0/s/005646870485/scratchpad/i18n-sync/HANDBACK.md`, if it exists

   Read their "Notes for the next move" and "Decisions" sections. They cover:
   - pinning what the English diff lists, then committing the pins first;
   - comparing screenshots with old multi-node text merged, the commit masked, and the text compared too;
   - budgets measured beside the widest value;
   - `withSlots` (`src/lib/i18n/rich-text.ts`) for an element inside a message, swept with
     `plainEnglishAcross` (`src/tests/helpers/pseudo-rich.ts`);
   - a count in a sentence that names the device being three `plural`s picked in code.

   Their tools are in each folder's `tools/`: copy what you need.
2. **Merc speaks English only.** His recorded voice stays English, and his bubble shows the
   translated line like a subtitle, as First note's lines do on main
   (`src/features/first-note/merc-lines.ts` and `merc-lines.messages.ts`: each line keeps its id,
   and its text is a getter over a message). Every line of his in a room's `merc-lines.ts` keeps its
   id and its audio. Only the words on screen become messages. A line that is sung (a melody, an
   "ooh") is not words and stays as it is.
3. **Merc's nine exercises' names translate**; Merc's name does not. The room names are pushed-screen
   titles that moved in phase 2 (`screen-titles.messages.ts`): read them from there and never move
   them again. A room's other mentions of its own name read the same message where they can.
4. **Note names never change** (C D E F G A B with octave numbers), and a note's name is never built
   into a sentence by a/an guesswork. Use a `select` whose cases hold the placeholder, as First note
   does on main.
5. **Room tables** (`room-lines.ts` and the like) often build lines from parts at module scope. Each
   such line becomes a whole message read when it is drawn, never at module scope. Each table's
   English is pinned before it moves.
6. **The take card**, a singer's result shared or saved, holds numbers and units. These stay
   formatted in code, as before, each in a placeholder.
7. **Web.** Many exercise files are shared with the web's pages. Run `build:e2e`'s seven asserts
   before and after, and the first-paint budgets. Drum Night sits about 576 bytes under its
   528,000-byte ceiling: if your part adds to its first paint, say so, measure it, and move its
   ceiling in its own commit with a dated note in the form of the ones before it (phase 2 did this).
   Or find the bytes, whichever the numbers argue for.

## Hand-back

As phase 3's brief says, in your part's folder. Add one section, "What is left for the next part":
anything in your part's files that you did not move, and why.

## Added after parts 1 and 2 merged (read before you start)

Parts 1 (#1550) and 2 (#1551) are on main. What they leave you:

1. **Their hand-backs.** Read "Notes for the next move", "What is left for the next part" and
   "Decisions" in `/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-1/HANDBACK.md` and
   `/tmp/claude-0/s/005646870485/scratchpad/i18n-sing-2/HANDBACK.md`. Their `tools/` folders are
   still there (`shots*.mjs`, `measure.mjs`, `compare-shots.py`, `build-all.sh`, `gates.sh`): copy
   what you need into your own folder. Their `bundles/` folders are gone.
2. **The kit's words are messages now** (`src/components/room-kit/room-kit.messages.ts`):
   `ROOM_KIT.yourTurn`, `ROOM_KIT.micOpening`, `micSettle`, `micListening` and the rest. When your
   rooms move, each room's `YOUR_TURN` constant and any microphone line it writes itself switch to
   the kit's message, and the room's own copy goes.
3. **Room names.** Never make a second message for a room's name. Code under `src/` reads it with
   `exerciseName(id)` (`src/stores/exercise-names.ts`): the shell's title on the phone, the web's
   English on the web.
4. **MISTAKES.md has two new entries** from these parts: keep a new Cloud messages file out of the
   tree until the base's asserts have run, and point a test that reads source for its English at
   the messages module. Grep the tests that read your files as text before you move them.
5. **The agent index** no longer picks a `*.messages.ts` file as a feature's entry point (fixed on
   main), so a `<folder>.messages.ts` is fine.
6. **Commit identity.** Every `git commit`, `git rebase` and `git cherry-pick` carries
   `-c user.name=aetheris007 -c user.email=<the repo's, from git log origin/main>` on the command
   itself. A plain `git rebase` replays commits with the container's committer name, which must
   never reach the branch. Before handing back, `git log --format='%an|%cn' origin/main..HEAD` must
   show aetheris007 on both sides of every commit.
7. **Usage.** The account's weekly limit is at its warning level. Do the job as written, but do not
   repeat an expensive build or gate without a reason: one clean run of each on the final tree is
   the proof, plus the base runs the comparison needs.
