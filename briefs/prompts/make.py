#!/usr/bin/env python3
"""make.py <part key> <first port>: writes the builder's prompt for one part of the English move."""
import sys
S = '/tmp/claude-0/s/005646870485/scratchpad'

EAR = dict(plan='ear-parts.md', add='i18n-move-ear.md',
           addnote="the Ear Lab addendum, with the lead's decisions on the planner's questions and the rules every Ear Lab part shares",
           sections='"What this split stands on" and "Shared files each part touches"', family='ear')
PRO = dict(plan='progress-parts.md', add='i18n-move-4cde.md',
           addnote="the addendum of phases 4c to 4e, with the lead's decisions on the planner's questions and the rules every part shares",
           sections='"What this split stands on" and "Shared files each part touches"', family='progress')
INS = dict(plan='instruments-parts.md', add='i18n-move-4cde.md', addnote=PRO['addnote'],
           sections='"What this split stands on" (with "Which screens draw what, natively") and "Shared files each part touches"',
           family='instruments')
KAR = dict(plan='karaoke-parts.md', add='i18n-move-4cde.md', addnote=PRO['addnote'],
           sections='"What this split stands on" and "Shared files each part touches"', family='karaoke')
CLO = dict(plan='cloud-parts.md', add='i18n-move-4cde.md',
           addnote="the addendum of phases 4c to 4e, whose decisions and shared rules hold here too",
           sections='"What this split stands on" (every module here is a Cloud module: its three steps, and the markers that stay whole) and "Left out of both parts"',
           family='cloud')

SHA = dict(plan='shared-parts.md', add='i18n-move-4cde.md',
           addnote="the addendum of phases 4c to 4e, whose decisions and shared rules hold here too",
           sections='"What this split stands on" and, at the end, "Looked at, and left for the website"',
           family='shared')

PARTS = {
 'progress-1': dict(PRO, n=1, phase='4e', title="the Progress record's words",
   heading="Part 1: The Progress record's words",
   focus="Your part settles the names of the four kinds of run (`run-kinds.messages.ts`), which parts 2 and 3 read: write in CONVENTIONS how a later part reads them. Every sentence built from counts is pinned at 0, 1 and 2 (and at 1, -1, 0.5 and 1.5 where `points()` rounds) before it moves."),
 'progress-2': dict(PRO, n=2, phase='4e', title='the Progress page and Voice constellation',
   heading='Part 2: The Progress page and Voice constellation',
   focus="The two `NATIVE_PROGRESS` markers stay whole, and the page's messages module stays inside `apps/mercurypitch/src/shell/progress/`. Measure the first paint of `mirror.html` and its three doors before and after: the epithets bring the language layer there. If a ceiling breaches, raise the four in a commit of their own with a dated note, as Drum Night's was, and say by how much in the hand-back. The six voice names go in the module decision 11 of the addendum describes, which the Karaoke mixer reads after you."),
 'progress-3': dict(PRO, n=3, phase='4e', title='the moment and its share card',
   heading='Part 3: The moment and its share card',
   focus="The share card is a canvas: prove it by drawing the three shapes (feed, story, square) before and after from the same record, and compare the pixels. `share-card.ts` is two lines under the 800-line ratchet: move the status table and the alt text out first, in a commit of its own, with the code otherwise as it was."),
 'progress-4': dict(PRO, n=4, phase='4e', title='Leagues and the Legend room',
   heading='Part 4: Leagues and the Legend room',
   focus="Two modules for the Legend: the lines the shell reads (`more-lines.ts`, the alley's card) load with the app, the room's own words stay in its lazy chunk. `ordinal()` becomes an `ordinal` message, 11th to 13th included. The consent to the public board says exactly what it says today."),
 'karaoke-1': dict(KAR, n=1, phase='4c', title='the stage, the score, adding lyrics and the key',
   heading='Part 1: The stage, the score, adding lyrics, the key',
   focus="Move only what the stage draws when the native room hosts it: `StemMixer.tsx`, `KaraokeMobileStage.tsx` and the controllers hold many more words that only the web draws, and those stay where they are. Pin with the hosted and loading tests first, which mount the stage as a phone does. The voice names follow decision 11 of the addendum. Karaoke Night's and the web's first paints must not grow by the language layer: measure them before and after."),
 'karaoke-2': dict(KAR, n=2, phase='4c', title='the room, finding a song by singing, and the guide',
   heading='Part 2: The room, finding a song by singing, the guide',
   focus="Read \"Key\", \"Find my key\" and \"Add lyrics\" from part 1's modules and \"Sing in the Karaoke room\", \"Example\" and \"Your song\" from part 3's; never write a second message for one of them. Every Cloud sentence goes in `karaoke-room.cloud.messages.ts` alone, and the store contents less `KARAOKE_IMPORT` must still build with none of those words. `KaraokeRoomStage.tsx` has 18 lines to spare. Keep the Cloud file out of the tree until the base's asserts have run."),
 'karaoke-3': dict(KAR, n=3, phase='4c', title='the studio, with its songs, groups and playlists',
   heading='Part 3: The studio: songs, groups and playlists',
   focus="In `UvrPanel.tsx` move only the lines a phone draws, and leave the web's separation sentences exactly as written: `assert-bundle.mjs` and `cloud-words.mjs` find them by their text. The Cloud sentences go in `karaoke-studio.cloud.messages.ts` alone. Two components have no test of their own (`SessionGroupTabs`, `GroupDeleteConfirmDialog`): pin their words in a new test on the code before the move. The phrase a person types in `ConfirmDialog` is data. Keep the Cloud file out of the tree until the base's asserts have run."),
 'instruments-1': dict(INS, n=1, phase='4d', title='Piano, the two control bars, the sheet view and the MIDI status',
   heading='Part 1: Piano, the two control bars, the sheet view, the MIDI status',
   focus="One module serves both control bars, and the run score is written once here: part 2 (Guitar) reads both, so write in CONVENTIONS how. Take the screenshots at 390 x 844 and at 844 x 390, since a phone held sideways draws the desktop tree. The first paints of Piano Night and the web's own pages must not grow by the language layer."),
 'instruments-2': dict(INS, n=2, phase='4d', title='Guitar, the page and its practice modes',
   heading='Part 2: Guitar: the page and its practice modes',
   focus="Read part 1's modules (`instrument-bar.messages.ts`, `run-score.messages.ts`) and never copy a word of theirs. `GuitarFretboardCanvas.tsx` is eight lines under the 800-line ratchet. Do not bring the language layer into Drum Night's import worker through `gp-import.ts`."),
 'instruments-3': dict(INS, n=3, phase='4d', title='Guitar, the 3D view, the tuner, riffs, drums and devices',
   heading='Part 3: Guitar: the 3D view, the tuner, riffs, drums and devices',
   focus="Four of your files have no test: pin their words in a new test on the code before the move. Measure the 3D view's bar of chips and the drum machine's name column at 390 px, and write each budget down. The web's Guitar Night draws the 3D view too: run its tests and look at it once."),
 'cloud-1': dict(CLO, n=1, phase='5', title="the offer, the subscription, the month's songs and the free runs",
   heading="Part 1: The offer, the subscription, the month's songs and the free runs",
   focus="These are the words a singer reads before paying, and the ones the stores' reviewers check: the English does not change by a character, and each message says in its note what it promises. Your part moves Cloud sentences, so make the build without Cloud yourself, before and after. `free-taste.ts` is read by shared code: its messages may only be read inside the branch that folds."),
 'cloud-2': dict(CLO, n=2, phase='5', title='the import of a song, its queue, and review access',
   heading='Part 2: The import and its queue, and review access',
   focus="Your part moves Cloud sentences, so make the build without Cloud yourself, before and after. `karaoke-import-queue.ts` stands one line under the 800-line ratchet. Pin every state of the queue and every refusal of a file first, at one song and at several, on a phone and on a tablet."),
 'shared-1': dict(SHA, n=1, phase='6', title="what the servers answer, and the account's own errors",
   heading="Part 1: What the servers answer, and the account's own errors",
   focus="Yours is the only part of the move that touches the worker (`workers/db-worker/src`): it adds a `code` beside the sentences a phone can meet, and changes no sentence, no status and no other field. The worker ships with the website's tag, so prove both orders: today's client against the new answers, and the new client against today's. In English a singer reads what they read today, code or no code. Run the worker's own typecheck and tests besides the usual gates. `no-answer-copy.ts` imports nothing, on purpose."),
 'shared-2': dict(SHA, n=2, phase='6', title="two devices: the sync session and the TV's stage",
   heading="Part 2: Two devices: the sync session and the TV's stage",
   focus="Two protocols get one optional field each (the kind of device beside its label; the stage's lines), which an older app or receiver ignores: prove both directions against today's shape, and change no protocol number. An error thrown in the sync gets a reason, and the sentence is written where it is drawn. The console keeps its English."),
 'shared-3': dict(SHA, n=3, phase='6', title='the notices, the crash screen, and small names many screens read',
   heading='Part 3: The notices, the crash screen, and small names many screens read',
   focus="Twenty small files that many pages load: read the first-paint report and Drum Night's assert before and after, and give both numbers. Only one English text changes, for the native app alone: the practice engine's microphone notice takes the room kit's words by kind. `App.tsx` must not grow by a line. The names of the rooms' pictures stay English; their one line is copy."),
 'shared-4': dict(SHA, n=4, phase='6', title="badges, achievements and the week's days",
   heading="Part 4: Badges, achievements and the week's days",
   focus="The server's text stays the English, always: the table in the client is keyed by the English name and is read only in another language, with the server's text where a name is unknown. A test holds it to `src/db/seed-data.json`. Each name's note says what earns it. The grant engine's keys never change."),
 'ear-3': dict(EAR, n=3, phase='4b', title="Merc's lines and the day's close",
   heading="Part 3: Merc's lines and the day's close",
   focus="You are the only Ear Lab part that edits `assert-bundle.mjs`: file the new Cloud module's id, and keep the four markers whole, character for character, each inside one message. The Cloud side of each choice goes in one `.cloud.messages.ts` outside `merc/`, the side without Cloud in the plain module, and `bundle-languages.test.mjs` counts one surface more. Keep the Cloud file out of the tree until the base's asserts have run. The number words follow the shape part 1 settled: read its notes in CONVENTIONS and its hand-back. In `merc-lines.ts`, `counted()` is such a count, `untouchedLine` needs one sentence for a drill and one for a set, and the title \"Calibration\" reads part 1's `THRESHOLD_DRILL.calibration`. In `path.ts` a faculty glued into a sentence becomes a `select` by faculty."),
 'ear-4': dict(EAR, n=4, phase='4b', title="Merc's bench, the drill room, the plates and the report",
   heading="Part 4: Merc's bench, drill room, plates and report",
   focus="Read the words parts 1 to 3 moved (the end plate, `ear-sound`, the catalogue's names, Merc's lines) and never write a second message for one of them. Three slots of the bench are tight in Spanish, whose drill names are longer (`Por un pelo` for Hairline, `Línea de bajo` for Bassline): the button that starts today's three (\"Start with Hairline · about a minute\" wraps under itself at 390 px once the name is longer), the row that says how far the day is, and a row of a station's sheet, where the reading takes the room of the line under the name. Measure them with those names and write the budgets for what is left."),
 'ear-5': dict(EAR, n=5, phase='4b', title='the Time station', heading='Part 5: Time',
   focus="Keep the `StageRoom` line of PulseDrill and ChartDrill exactly as it is (`fold.test.ts`)."),
 'ear-6': dict(EAR, n=6, phase='4b', title='Function and the Wild', heading='Part 6: Function and the Wild',
   focus="Two things need care. HomeDrill's microphone marker must ride the `EAR_LAB_WITH_MERC` switch: a small messages module of its own, read only in that branch and at use, never at module scope, proven by a build with the switch off. And `WILD_DRILLS` in `src/lib/ear/wild.ts` spreads catalogue drills whose names are getters since part 2: give each wild drill name getters of its own."),
 'ear-7': dict(EAR, n=7, phase='4b', title='Resolution and Shape', heading='Part 7: Resolution and Shape',
   focus="The number words follow the shape part 1 settled (its notes in CONVENTIONS)."),
 'ear-8': dict(EAR, n=8, phase='4b', title='Color and the desk', heading='Part 8: Color',
   focus="The number words follow the shape part 1 settled (its notes in CONVENTIONS)."),
}

P3 = '''

**Parts 1 and 4 are merged; part 2 (the page) is in work or merged when you start.** Read `{S}/i18n-progress-1/HANDBACK.md` ("What is left for the next part", "Notes for the next move") and `{S}/i18n-progress-4/HANDBACK.md` first: `PROGRESS_RECORD` and `RUN_KIND_WORDS` in `src/features/progress/` hold the record's words (`RUN_KIND_WORDS.pill`, `.run`, `.group`, `.blurb`; use `runKindOf(source)` first), and part 1's tools open the page with a filled record (`tools/open-progress.mjs`, `progress-rows.mjs`, `shots-progress.mjs`).

**Known places in your files.** `SOURCE_LABELS` (`progress-share-model.ts`) becomes `RUN_KIND_WORDS.run`. A tier's name is capitalized in code there: it needs a `select` of its own, since another language may not write it with a capital. The coverage labels in `model.ts` leave the pseudo walk's `READ` list as they move. The card is drawn on a canvas, so a longer word has no layout to help it: measure every slot of the three shapes and write each budget down.'''
# What parts 1 and 2 left for each later Ear Lab part, and what the owner's answers of 21 December changed.
LEFT = """

**What the parts before you left.** The hand-backs of parts 1 and 2 each end with "What is left for the next part" (part 1's also has "Notes for the next move"). Every line there that names your part, or one of your files, is part of your job: say in your own hand-back what became of each. Read words that already have a message; never write a second one.

**Two shapes part 1 settled** (CONVENTIONS section 9): a station hands the drill shells its words as props read where they are drawn, the answer as `revealName` (inside a sentence) and `revealTitle` (standing alone), two `select`s with the same cases; and a count in words is a `select` case inside its own sentence, beside a `plural` in digits, with no shared list of number words. Where a message takes a word as a value, the pseudo-language walk must also assert that no plain letter is left inside the brackets (part 2's note)."""
DEGREES = """

**A degree's name follows the language** (the owner's answer of 21 December, which completes the lead's decision that the syllables stay data). In Spanish the Ear Lab shows a degree by its number alone (`3`; a phrase is `1 3 5`), because there Do Re Mi are the names of the notes themselves. {who}
- `degreesBySyllable()`: false where `appLocale()` is `es`, `fr` or `it` (a named constant with the reason beside it), true everywhere else, the pseudo-language included.
- `degreeWord(syllable, label)`: the syllable, or the label where syllables are left out. For a syllable that stands alone.
- `degreeInFull(syllable, label)`: "Mi (3)", or "3". For the two together in one sentence; the drills that write the number first ("4 Fa", "♭7 (Te)") get their own form beside it.
- `phraseWords(degrees)`, and the same for a phrase in the Field Book's key: "Do Mi Sol", or "1 3 5"; the tonic above stays 8.
- A syllable drawn as a second line under its number is given only where `degreesBySyllable()` is true.
The English on screen is the same to the letter. Part 2's hand-back lists every line that shows a syllable, in its section "Your question: a degree and its syllable in one sentence"."""
RECORD = """

**A word the record keeps is not copy.** A wrong answer's words are saved in the player's record under the key `drill|expected>answered` (`recordIdentificationAnswer`, `src/stores/ear-lab-store.ts`): Echo, Echo in the Wild and Bassline save syllables, "nothing the mic could hear" among them. The saved text stays exactly as it is, in English and syllables (`solfegeOf`), in every language; what a screen shows is made from it when it is drawn, through the drill's `nameOf`. Pin the saved key before the move."""
WRITES = "You write the functions that say so, in `src/lib/ear/degree-words.ts`, in a commit of its own right after your pins, with tests in English and in Spanish, and use them in all your files, in the defaults of `PhraseConsole.tsx` and `merc/lit/LitChain.tsx`, and in `phrase.ts` and `tendency.ts` where the words are shown. Parts 4 and 7 read them after you:"
READS = "Part 6 wrote the functions that say so, in `src/lib/ear/degree-words.ts`; read them for every syllable your files show, and give the Echo bank's names through them:"
SONGS_WORDS = """

**The app and the web already say some of these lines differently.** The Karaoke fix of 22 December (`fix(karaoke): Say song, not session or browser, in the app's Manage songs`) gave the app its own words beside the web's, as `IS_NATIVE_BUILD ? '...' : '...'`. Several of the app's hold the device's name (`thisDeviceLower()`). Move only the app's side: a line with the device in it becomes a `select` by device (phone, iPad, tablet), as in `sing-take.messages.ts`; the web's side stays in the code as it is until the web's own phase. {files}"""
KEY_BUTTON = """

**The stage's key button is the website's alone.** `StemMixer.tsx` passes `keyControl={hosted ? undefined : keyBinding}`, so the phone never draws the round key button of `KaraokeMobileStage.tsx` or its sheet: the app has the key as a row in the room's options (`KaraokeRoomOptions.tsx`, part 2). By decision 10 their words wait for the web's phase, and so does the owner's answer about them (the word beside the number, in a pill). Check which key words the room's options do read (`KeyShiftControl`, the notices of Find my key) and move those."""
MORE = {
 'karaoke-1': KEY_BUTTON + SONGS_WORDS.replace('{files}', 'In your files: `LyricsUploader.tsx` (its test, `LyricsUploader.test.tsx`, holds both sides word for word) and `use-karaoke-voice-capture-controller.ts` if it is in your list.'),
 'karaoke-3': SONGS_WORDS.replace('{files}', 'In your files: `UvrPanel.tsx`, `UvrSessionResult.tsx`, `UvrLibraryElsewhere.tsx` and `src/lib/uvr-session-recovery.ts`; their tests hold both sides word for word (`UvrPanel.native.test.tsx`, `UvrLibraryElsewhere.native.test.tsx`).'),
 'progress-3': P3.replace('{S}', S),
 'ear-3': LEFT,
 'ear-4': LEFT + DEGREES.replace('{who}', READS.replace(', and give the Echo bank\'s names through them', '')),
 'ear-5': LEFT,
 'ear-6': LEFT + DEGREES.replace('{who}', WRITES) + RECORD,
 'ear-7': LEFT + DEGREES.replace('{who}', READS) + RECORD,
 'ear-8': LEFT + RECORD,
}

key, port = sys.argv[1], int(sys.argv[2])
p = PARTS[key]
fam, n = p['family'], p['n']
SPANISH = 'the welcome screens, all nine exercises and the Warm-up, the Sing room, Settings, the account, More, and what is moved of the Ear Lab, Progress, Leagues and Legend'
name = f'i18n-{fam}-{n}'
branch = f'feat/native-v1-i18n-{fam}-{n}'
# Whose hand-backs a part reads first: its own family's, then the newest of the others.
FAMILY = {
 'ear': "the Ear Lab's own first: {ear}",
 'progress': "the Progress family's own first: {progress}; then {ear}",
 'instruments': "the newest: {ear}; {progress}",
 'karaoke': "the newest: {ear}; {progress}",
 'cloud': "the newest: {ear}; {progress}",
 'shared': "the newest: {ear}; {progress}",
}
import os
def backs(family, last):
    found = [f'`i18n-{family}-{i}/HANDBACK.md`' for i in range(1, last + 1) if os.path.exists(f'{S}/i18n-{family}-{i}/HANDBACK.md') and f'{family}-{i}' != key]
    return ', '.join(found) or 'none yet'
extra_hand = FAMILY[fam].format(ear=backs('ear', 8), progress=backs('progress', 4))
if fam in ('instruments', 'karaoke', 'cloud', 'shared') and backs(fam, 4) != 'none yet':
    extra_hand = f"your own family's first: {backs(fam, 4)}; then " + extra_hand

text = f"""You are the builder for **phase {p['phase']}, {fam} part {n}: {p['title']}**, in the mercurypitch repository (a SolidJS web app in `src/` and a Capacitor native app in `apps/mercurypitch`). The job is the i18n "English move": the English of your part's files goes into `*.messages.ts` modules on the in-house language layer, with every English string kept identical, proven by pin tests, the English diff, pseudo-language walks, budgets, builds and screenshots. No translation is written in this part.

## Read first, in this order
1. `{S}/briefs/i18n-move-sing.md` (the Sing phase brief, including its last section "Added after parts 1 and 2 merged"). It tells you to read the phase 3 brief, `{S}/briefs/i18n-move-settings.md`, in full: its "Read first", "Decisions", "The job", "Hand-back" and "Working beside another builder" sections hold here, with your part's files, worktree, branch, folder and ports in place of phase 3's.
2. `{S}/briefs/{p['add']}`: {p['addnote']}.
3. Your part: the sections {p['sections']}, then "{p['heading']}", in `{S}/i18n/{p['plan']}` (file list, counts, notes for the builder; the lead's answers at the end where there are any).
4. The hand-backs for their notes, decisions and tools: `{S}/i18n-sing-3/HANDBACK.md`, `i18n-sing-4/HANDBACK.md` and `i18n-sing-5/HANDBACK.md` (same folder; the newest method is in 4 and 5), {extra_hand}, and the older ones the Sing brief names where you need them. Their tools are in each folder's `tools/`: copy what you need into your own folder.
5. In the worktree: `CLAUDE.md`, `AGENTS.md`, `docs/agent/CONVENTIONS.md` (section 9 is the i18n layer, with the earlier parts' notes appended), `docs/agent/MISTAKES.md`.

## What to take care of here
{p['focus']}{MORE.get(key, '')}

## Your setup
```sh
git -C /home/user/mercurypitch fetch origin main
git -C /home/user/mercurypitch worktree add --no-checkout --no-track -b {branch} /home/user/wt/{name} origin/main
git -C /home/user/wt/{name} sparse-checkout set --no-cone '/*' '!/art/'
git -C /home/user/wt/{name} checkout
cd /home/user/wt/{name} && pnpm install --offline --frozen-lockfile
```
- Worktree `/home/user/wt/{name}`, branch `{branch}`, based on the newest origin/main.
- Your folder for logs, tools, bundles, screenshots and the hand-back: `{S}/{name}/`.
- Your ports for previews: {port} to {port + 4}. Nothing else.
- Every typecheck, ESLint run, build and test run over more than a few files goes through `{S}/bin/heavy <cmd>`, which shares the container (4 CPUs, 15 GB) with the other builders. It knows each kind of job's size, runs two heavy jobs and one light one at a time (a light one is a test run with `--maxWorkers=1` or `2` or with named test files, the script tests, prettier), and lets a small job go ahead of one that has no room yet. `heavy pnpm check` in the worktree's root runs in parts (the typecheck, ESLint over all of `src` in four lists, prettier) and prints one exit code at the end: that is the root's `pnpm check`, and you report it as such. Start long gates in the background, never as a foreground wait, and give each background command `timeout: 7200000`: without it a command is stopped after thirty minutes, the wait in the queue included.

## Builds
The container's processors are what every builder waits for, so no build is made twice.
- **Main's side is shared.** `{S}/bin/base-build <store|all|nocloud|android|ios|web> [commit]` prints the folder that holds that build of a commit of main (`dist/`, `build.log`, `assert.log`, `chunks.txt`, and for the web `first-paint-report.txt`), and makes it only when nobody has yet. Run it in the background like any build. Never build main yourself, whatever an older brief says; take its screenshots from that `dist/`, on your own ports.
- **Your side**, once, on the final tree: the store contents and all contents (`MERCURYPITCH_CONTENTS=all`), each with `assert-bundle.mjs` on it. They are what the screenshots and the pseudo-language are shot in.
- **The other four** (without Cloud, the two store binaries, and the web's `build:e2e` with its seven asserts) run on the pull request's own checks, which make each of them on every push; the lead reads them there before the merge. Make one of them yourself only where your part can change its outcome: without Cloud when you add or move a Cloud sentence (`base-build nocloud` has main's side); the web's when you touch a module that Drum Night's or Piano Night's page loads (576 bytes of headroom) or raise a ceiling; all of them when you change `apps/mercurypitch/vite.config.ts`, `store-contents.mjs`, `assert-bundle.mjs` or `cloud-words.mjs`.
- In the hand-back, say which builds you made, and name the others as the pull request's.

**Docs notes.** Every early part appended its block at the end of `docs/agent/CONVENTIONS.md` section 9, and each merge then forced a rebase on the others. Put yours elsewhere in section 9, beside the notes on the topic it belongs to, and the same in `MISTAKES.md`.

**The English diff may end 1, and then it is reported, not fixed.** `scripts/i18n-english-diff.mjs` compares string literals, so a word the old code built when it ran (a template, a table read inside a template) shows as new. Never change that script, in your branch or in a commit of its own: whether it should read such words is the owner's decision. Never reword or split a message only to make it quiet either: a message is what is best to translate. Report the gate as exit 1, with the script's own line, the fork's template or table it was built from (file and line, on the fork), and the pin that holds the finished line to the letter and passes on the commit before the move.

**The Spanish follows you.** Spanish catalogs exist for {SPANISH}. When you add a key to a module that is already on main, change one or remove one, the Spanish has to follow: list every such key in the hand-back, with its module. You write no Spanish.

## Working beside other builders
Up to two other builders work at the same time, each in a worktree of its own under `/home/user/wt/` on other ports, on files that are not yours. You all add notes to `docs/agent/CONVENTIONS.md` section 9 and maybe `MISTAKES.md`, and all regenerate `docs/agent/INDEX.md` (never merged by hand). Whoever merges later rebases onto the others; the lead tells you when main moves, and other sessions also merge to main. Rebase onto the newest origin/main before your final gates. Never touch another worktree or its ports.

## Time and usage
- Run checks that do not depend on each other at the same time (the type check beside the tests, a suite in shards), inside the heavy slots. Run every check the briefs name; only the waiting gets shorter.
- Before the hand-back, run `node /tmp/claude-0/s/005646870485/scratchpad/bin/layers.mjs <your worktree>`: in a second it lists every new import that the metrics' layering count forbids. A `.fixture.ts` counts as code there, and so does `import type`: a fixture under `src/lib` that names a store's type failed a pull request.
- Run each heavy gate (full builds, full suites, screenshot sweeps) once, at the end, unless a fix needs a re-run; iterate with the narrow ones (`vitest related`, a single test file, the English diff). A measuring script of yours finishes in about a minute.
- Commit your pins as soon as they pass on the code before the move, then the move in working steps. If the account's limit stops you, the lead resumes you, and you go on from your last commit.

## Rules
- Never push, open a PR or merge: the lead does that after reviewing your hand-back.
- Every `git commit`, `git rebase` and `git cherry-pick` carries `-c user.name=aetheris007 -c user.email=<the email aetheris007 uses in git log origin/main>` on the command itself. No trailers, nothing naming Claude or any model, no emojis, no em or en dashes in anything you write into the repository, US spelling.
- Never run pnpm in `/home/user/mercurypitch`. Never open or grep `.env*` or `.dev.vars`. Never test against production; local builds only, with every request to another host refused.
- Never `rm -rf` a path built from a variable, scratch folders included: delete by literal path. Never `git stash`. Stop only processes you started, by PID or port, never by name.
- Do not start agents of your own.

## Hand-back
Write `{S}/{name}/HANDBACK.md` as the phase 3 brief says, plus "What is left for the next part". Your final message to the lead summarizes it: the branch and its head, the commits (oldest first), the gates and their exit codes, the English diff result (and every phrase it passes by the one or two word rule, with its pin), screenshots, sizes (the native main chunk; the web's first paint and Drum Night against its 528,000 ceiling only where you made that build), any existing test you edited and why, anything a later part reads from yours, and findings for the Spanish glossary (a word that does not fit a budget, a term with no row).
"""
out = f'{S}/briefs/prompts/{key}.md'
open(out, 'w', encoding='utf-8').write(text)
print(out, len(text))
