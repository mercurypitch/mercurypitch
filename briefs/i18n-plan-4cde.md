# Planner's brief: split phases 4e, 4d and 4c of the English move into parts

You are planning, not building. The task: split the last three room phases of the mercurypitch native
app's English move into parts, one pull request per part. Each part is no more than about 260 strings,
and two parts must be able to run at the same time without touching the same files.

| Order | Phase | Survey count | Your file |
|---|---|---:|---|
| 1 | 4e Progress, Leagues and Legend | 41 files, 830 strings | `/tmp/claude-0/s/005646870485/scratchpad/i18n/progress-parts.md` |
| 2 | 4d Piano and Guitar | 38 files, 758 strings | `/tmp/claude-0/s/005646870485/scratchpad/i18n/instruments-parts.md` |
| 3 | 4c Karaoke room | 80 files, 1,100 strings | `/tmp/claude-0/s/005646870485/scratchpad/i18n/karaoke-parts.md` |

Work in that order. **The moment one file is finished, send it to the lead with SendMessage (to:
`main`)**: the part list in brief (number, name, files, strings, depends on), the part or two to run
first, and anything the lead must decide. Then go on to the next phase without waiting for an answer.
Builders start on your first file while you write the second.

## Read first

- The brief the Sing and Ear Lab builders follow, which these builders will follow too:
  `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md`, including its last section. It
  points to phase 3's brief, `briefs/i18n-move-settings.md`; skim that to see how a part is described.
- The model for your files, the Ear Lab's split:
  `/tmp/claude-0/s/005646870485/scratchpad/i18n/ear-parts.md`. Follow its shape: what the split stands
  on, the parts at a glance, the recommended order, the shared files each part touches, one section
  per part with its files and builder's notes, what is left out of every part, and questions for the
  lead. The lead's answers to that planner's questions are in
  `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-ear.md`: the same answers hold here, so do
  not ask them again.
- The survey's file lists: `/tmp/claude-0/s/005646870485/scratchpad/i18n/survey/native-files-by-phase.md`,
  sections 4c, 4d and 4e. Its counts are estimates and missed about one string in five in the Ear Lab,
  so count for yourself. The counting scripts are beside it.
- The plan: `/tmp/claude-0/s/005646870485/scratchpad/i18n/PLAN.md`, sections 1.4, 1.5, 2.3 to 2.10, 3
  and 6.

## Decisions that hold

- Note names stay as they are everywhere (C D E F G A B with octave numbers). Solfege syllables are data.
- Merc speaks English only: his lines keep their ids and recordings, and only the words on screen
  become messages.
- Kept in English, never with an ending: Mercury Pitch, Merc, Mercury Pitch Cloud, Mercury Sing,
  Mercury Index, Ear Lab, Karaoke, Legend, the league rungs and the venue names. "Leagues" and the
  doors' names Sing, Piano and Guitar are translated.
- Numbers, dates and units keep their code formatting until phase 6.
- Song titles, artists, names of people and file names are data. Text drawn on a card or a canvas that
  a singer reads is copy.

## Work against the code on `origin/main`, read-only

Run `git -C /home/user/mercurypitch fetch origin main` first, then use
`git -C /home/user/mercurypitch show origin/main:<path>`, `git grep <pattern> origin/main -- <paths>`
and `git ls-tree`. Never run pnpm, never change a file in `/home/user/mercurypitch`, never create a
worktree or a branch, and never touch `/home/user/wt/`.

## What has already moved

Phases 1 to 3 (onboarding, the shell, Settings, Account, devices, sync, moderation) and all of phase
4a (the room kit, the Sing room, Merc's nine exercises) are on main. A file the survey lists may have
moved already: look for a `*.messages.ts` beside it, or for its strings in one. Drop such a file and
say so. Phase 4b, the Ear Lab, is being built now in eight parts: no part of yours may touch
`src/features/ear-lab/` or `src/lib/ear/`. If a file of yours needs one of those changed, name it.

## Group the files so that

- shared pieces several screens import (a shared model or line table, a panel kit, a results card, a
  menu) come in an early part, so later parts build on them;
- each room or screen stays whole in one part where its size allows (its screen, its panels, its
  lines, its help);
- the parts that may run side by side share no source file, and you name the shared files each part
  will need to touch (`apps/mercurypitch/scripts/assert-bundle.mjs`,
  `apps/mercurypitch/scripts/bundle-languages.test.mjs`, `apps/mercurypitch/vite.config.ts`,
  `docs/agent/CONVENTIONS.md`, `docs/agent/MISTAKES.md`, `docs/agent/INDEX.md`);
- words that ship only with a gated feature are flagged where you see them: the rows of
  `apps/mercurypitch/store-contents.mjs` (`KARAOKE_IMPORT`, `NATIVE_PROGRESS`, `NATIVE_LEAGUES`,
  `PREMIUM_EXERCISES`, `NATIVE_COMMUNITY`), the pieces `assert-bundle.mjs` files under
  `carriedWith(...)`, and any STAGE 2 marker string a part's file holds, since a marker must stay whole
  in the bundle. Cloud-only words go in a `.cloud.messages.ts`;
- files that never show in the native app are named and left out: web-only screens, dev fixtures, a
  name in a thrown error or a log line. A file that both the web and the native app draw is in. Where
  a file is drawn natively only on a tablet or only in landscape, say so, since the builder must
  screenshot it there;
- a file so large that moving its words would push it over a size ratchet
  (`docs/agent/CODE-HEALTH.md`, `scripts/code-metrics.mjs`) is flagged;
- tests that read a source file as text and look for its English are named, so the builder can point
  them at the messages module.

Questions the survey already raises, which each file should settle or put to the lead with your
recommendation:
- 4d: the General MIDI instrument and percussion names (`src/lib/midi-song.ts`, `src/lib/percussion.ts`,
  `src/lib/tab/gp-percussion.ts`): which of them a singer sees natively, where, and whether they are
  copy or data.
- 4e: what a share card, a poster or a canvas draws, and how its words are measured and fitted.
- 4e: `src/lib/mirror/legend-catalog.ts`: which of its strings are names and which are copy.
- 4c: which of the mixer's panels a phone ever shows, and which only the web's karaoke draws.

## Names

- Worktrees `/home/user/wt/i18n-progress-<n>`, `/home/user/wt/i18n-instruments-<n>` and
  `/home/user/wt/i18n-karaoke-<n>`; branches `feat/native-v1-i18n-progress-<n>` and so on; folders
  `/tmp/claude-0/s/005646870485/scratchpad/i18n-progress-<n>/` and so on. Leave ports to the lead.
- Message ids: propose a prefix per area and check it against every `defineCopy('i18n:...')` id on main.

## Your last message

The three part lists in brief, the order you recommend across all three phases, and the open questions.

Rules: read-only; no em or en dashes and no emojis in what you write; do not start agents of your own.
