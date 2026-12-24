# Planner's brief: split phase 8, the website's own words, into parts

You are planning, not building. The app's rooms have all their words in messages now, and with them every
screen the website shares with the app. What is left are the words that only the website draws. Split their
English move into parts, one pull request per part, each no more than about 260 strings, so that two parts can
run at the same time without touching the same files.

Your file: `/tmp/claude-0/s/005646870485/scratchpad/i18n/web-parts.md`.

## Read first

- The brief every builder follows: `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-4cde.md`. These
  builders will follow it too, so your parts name only what is different on the website.
- The model for your file: `/tmp/claude-0/s/005646870485/scratchpad/i18n/shared-parts.md` and
  `/tmp/claude-0/s/005646870485/scratchpad/i18n/karaoke-parts.md`: what the split stands on, the parts at a glance,
  the recommended order, the shared files, one section per part with its files and builder's notes, what is left out,
  questions for the lead.
- The plan: `/tmp/claude-0/s/005646870485/scratchpad/i18n/PLAN.md`, sections 1.5, 2.9, 2.11, 3 and 6 (phase 8). Its
  counts are from September and rough: count for yourself, against today's main. The counting scripts are in
  `/tmp/claude-0/s/005646870485/scratchpad/i18n/survey/`; `/tmp/claude-0/s/005646870485/scratchpad/i18n/count-surfaces.py
  <tree>` lists every surface that has moved.
- `docs/agent/CONVENTIONS.md`, section 9, and its lines on the budgets and on the loaders of a language.

## Decisions that hold

- The website's languages come after the app's. Until the owner says otherwise the website stays English
  (`__SHIPPED_LOCALES__` is `['en']` there), so a move changes nothing a visitor sees, to the letter.
- **Stay English, no part of yours**: the static lesson pages (`learn/`), the lessons kit, admin, the studio, Lab, the
  fixtures and the consoles; the legal pages' own text; what is copied or sent for support; voice commands (the phrases
  a person says; the words around them do move); the names the plan lists; songs, artists, instruments by their General
  MIDI names.
- Note names, Merc's lines, numbers and dates as in the brief above. Numbers that code writes go through
  `src/lib/i18n/format.ts` as `docs/agent/CONVENTIONS.md` says on `origin/main` (the rule and its helpers came with #1634; the
  Piano, the Guitar, Karaoke, Settings and the sync follow in a second pull request). A builder moves words and writes the
  numbers of its own lines the new way.
- The order the plan gives: the web shell and home, the account and billing, the web's onboarding, the web's exercises.
  Then what else a singer meets outside the Night rooms (Karaoke's website half, the Sing view, Jam, Voice history,
  Voice Mirror, Community, settings that only the website has). Then the Night rooms: Guitar, Drum, Piano, Karaoke Night.
  Split the first two groups in full. For the Night rooms give the parts at a glance only (name, files, strings).

## Work against the code on `origin/main`, read-only

`git -C /home/user/mercurypitch fetch origin main` first, then `git -C /home/user/mercurypitch show origin/main:<path>`,
`git grep <pattern> origin/main -- <paths>`, `git ls-tree`. A checkout of main you may read stands in `/home/user/wt/base`:
read only, no pnpm, no git command that writes there. Never change a file in `/home/user/mercurypitch`, never make a
worktree or a branch, never touch another folder under `/home/user/wt/`.

## What earlier parts left for the website, by name

Give each of these a part, or say why it stays:

- the web mixer (about 800 strings, `StemMixer.tsx` and its panels) and the key pill beside its key button; the web words of
  `UvrPanel.tsx` and `UvrGuide.tsx`; the Sing view's speech; "Open in Mixer";
- the website's sync card (`KaraokeRailPanels.tsx`), the sentences of `mic-errors.ts`, which `MixerCapsule.tsx` tests in English,
  and the exercises' own sentence for a refused microphone (`use-base-exercise.ts`);
- the room pictures a phone does not list (`background-catalog.ts`), the footer, a badge's tier in `ProfileView.tsx`;
- `App.tsx`: "Preparing notation…", "Drop MIDI to load as melody" and its long form, a second set of grades there and in
  `practice-engine.ts`; `saved-midi-songs-store.ts`; the engine's toasts;
- the danger zone and its questions in `SettingsPanel.tsx`; the website's account screens; `UserSurveyModal`;
- the website's signature "Practise in MercuryPitch" (about 250 files): say what it is and where it comes from; it is spelled
  the British way, and its English changes only by the owner's word;
- Guitar Night's tuner and "NOW" on its 3D stage; code that finds a button by its English name (`GuitarNightApp.tsx`,
  `GuitarRecordingGallery.tsx`, `GuitarRecorderDeck.module.css`, `showcase-stops.ts`, `VoiceHistoryPage.tsx`): each such place is a
  trap for its part, name it there.

## What is different on the website, and must be in your file

- **First paint.** `scripts/assert-first-paint-budgets.mjs` gives every page a weight, and some have almost none left: Drum Night
  about 770 bytes of its own audit, Voice Mirror's four pages about 860, the lessons 01 to 06 between 130 and 930. A surface that
  a page loads first makes it heavier by the layer and by its keys. For each part name the pages it reaches and whether the page
  already loads the layer (`src/lib/i18n/copy.ts`). Where there is no room, say what could be done first.
- **Many entry points.** The website is 52 pages and several apps, not one. For each part say which entry draws it.
- **Its languages.** When the website gets a second language each entry must choose it before it draws
  (`prepareLocale()`; the app does it in `apps/mercurypitch/src/shell/app-language.ts`). Propose where that goes: one part of its
  own, before or after the moves, with the Language row on the website, `<html lang>`, and what a page's head (title, description)
  does. Say what search engines would see. Propose, do not decide.
- **Size ratchets** (`docs/agent/CODE-HEALTH.md`, `scripts/code-metrics.mjs`): no more files over 800 lines, none over 1,500. Name the
  files near them.
- **Tests.** Name the tests that read a source as text and look for its English, the browser tests in `src/e2e` that find by
  English words, and the guided tours (`src/features/tours`, `WALKTHROUGH_STEPS`).

## Small faults found on the way, to mend with the parts that touch them

Found on 24 December, when the app's shell was mended (#1722, #1724). They need no words, but longer languages make them worse.

- **The shared icons give way beside a label that wraps.** `src/components/icons.tsx` holds 100 icons, each an `<svg>` written out,
  with no common base. In a flex row the icon is drawn smaller than it was asked for. In German at 320 px, in ten places: "Stop and
  match" 9.7 of 16 px, "Delete group" 10.8 of 14.4, the crash screen's two links 11.1 of 14, "Download again" 13.9 of 16.8, "Sing your
  first song in Karaoke" 20.4 of 24, "songs on your other devices" 16.8 of 18, "Delete all" 13.5 of 14.4, "Add songs and groups" 13.3 of 14,
  the constellation's stars 15 of 16. In Spanish "Add songs and groups" 11.7 of 14. All read well today. Mend at the root: one base
  function with `flex-shrink: 0`, as in `apps/mercurypitch/src/shell/icons.tsx`. **Before that, look for rows whose words can neither
  wrap nor end in an ellipsis: there the words pay for what the icon no longer gives** (that is how #1722 cut a name, mended in #1724).
- **Eleven flex boxes ask for an ellipsis themselves and never get one**, because words standing directly in a flex box are cut where it
  ends. They need an element of their own (`min-width: 0; overflow: hidden; text-overflow: ellipsis`, and a line height that keeps the
  tails of g, p and y). The one that shows a singer's own words: `.sheetRow` in `KaraokeMobileStage.module.css`, the song sheet of the
  website's phone stage, where a long song or playlist name is cut in the middle of a letter. The others: `.lyricsBtn`
  (PitchTestingTab), `.sessionMiniPill` (SessionMiniTimeline), `.badge` (StemMixerPitchAnalysisPanel), `.sessionTitle` and
  `.sessionItem` (SongStatusBar), `.loopControls output` (GuitarNightApp), `.kn-account-chip` (karaoke-night.css), `.saveStatus` and
  `.toolbarLabel` (Studio), `.process-filename-pill` (uvr.css).

## Your last message

The parts at a glance (number, name, files, strings, depends on), the two you would start with and why, and the questions for
the lead, each with your recommendation. Short: the file has the rest.

Rules: read-only but for your one file; no em or en dashes and no emojis in what you write; no agents of your own; never open
`.env*` or `.dev.vars`; if a permission is denied, say so and go on without it.
