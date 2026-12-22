# Phase 4d, instruments part 3: Guitar, the 3D view, the tuner, riffs, drums and devices: hand-back

Branch `feat/native-v1-i18n-instruments-3`, worktree `/home/user/wt/i18n-instruments-3`, on origin/main **196355a23**
(#1607). Head **f5a102437**, 6 commits, aetheris007 author and committer of each, no trailers, nothing pushed. The
working tree is clean. Your `feat/guitar-3d-overlays` stands on this head now, so I will not rewrite it.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-instruments-3/`. In the logs, `before` is main at 5895c1e64 (the shared
builds) and `after` is this branch at bada471f1, its head before the rebases.

**Where it stands.** The part is done. Nothing a person sees changes: the English diff ends 0, and every picture is main's
to the pixel and to the word. Every gate ends 0 on the head but one, the metrics' cheap script, which ends 1 for four
counts it never collects. `vitest related` needs a word all the same: it passes on the head, and it failed one test of
625 in each of its first three runs, on the two heads before (see Gates).

**Two rebases came last**, over #1603 and then over #1604 to #1607. The only conflict was in `CONVENTIONS.md`, where
#1607's note on budgets and one of mine met; both stand. My own changes since bada471f1 are three budget numbers with
their comment (`guitar-tools.messages.ts`) and one sentence of that document. On the head I ran again every gate, both
native builds, the pins on both commits, and the upright pictures. Not repeated: the web's build, the pictures held
sideways and at a tablet's size, the mutants, and the count of complexity and cycles.

**Things to know first**

1. **The Spanish has nothing to follow.** No key was added to, changed in or removed from a module that was on main: four
   of those changed in their comments only. The two modules are new: `GUITAR_3D` (51 keys, 64 English strings) and
   `GUITAR_TOOLS` (55 keys, 77).
2. **I found a defect worth a fix of its own: the riff tracker writes most notes twice, first as the note before**, and a
   riff can score a hit for a note nobody played. I saw it with generated tones, not on a guitar. The causes and two
   repairs, tried in a probe, are under "Noticed and left alone", with five smaller defects of the riffs and the tuner.
3. **"NOW" stays in the code**, though the plan listed it: only the website's Guitar Night draws it (decision 1).
4. **Your 662e4f5c7 raises six of my budgets** (`untitled`, `bar`, `shift`, `score`, `combo`, `you`). The glossary's table
   below says what that lets in.

## Commits, oldest first

| Commit | What |
| --- | --- |
| ad611b4a6 | test(i18n): Pin the English of the 3D tab and the Guitar's tools |
| c6e0574bf | feat(i18n): Move the 3D tab's words to messages |
| d387b13df | feat(i18n): Move the Guitar's riffs, drums, tuner and devices to messages |
| 836a2749e | test(i18n): Walk the 3D tab and the Guitar's tools in the pseudo-language |
| 7de1f5b97 | feat(i18n): Measure the tight slots of the 3D tab and the Guitar's tools |
| f5a102437 | docs(agent): Note a row that scrolls, a canvas at rest and a turn in one call |

## What moved, file by file

| Module | Keys | Strings |
| --- | ---: | ---: |
| `src/features/guitar-tab-3d/guitar-3d.messages.ts` (`GUITAR_3D`, `i18n:guitar-3d`) | 51 | 64 |
| `src/components/guitar/guitar-tools.messages.ts` (`GUITAR_TOOLS`, `i18n:guitar-tools`) | 55 | 77 |

(A plural's forms and a select's cases counted one by one: `tools/count-keys.mjs`.)

- **`Tab3DHud.tsx`** (673 lines; 656 before): the bar, its numbers and switches, the loop's panel and the card with the
  score read `GUITAR_3D`. Play, Pause, BPM and the two zoom buttons are the bar's of the other views (`INSTRUMENT_BAR`),
  the grip's name is `CONTROL_BAR.moveBar`, and "Complete" is `RUN_SCORE.complete`. Beyond that line the card's English
  is not the other views' ("Keep practicing!", "7 notes · 7× combo"), so it has words of its own.
- **`NavGizmo.tsx`, `Tab3DInputMonitor.tsx`**: the dial's names and tips, and the monitor's lines. The monitor drew two
  ids as they are ("keyboard", "perfect"); each is a case of a message now.
- **`GuitarTab3DView.tsx`**: what a screen reader says of the view. The effect that asks for a paint reads one of the
  canvas's messages (`void GUITAR_3D.fullBend`), so a view at rest is painted again when the language changes.
- **`Canvas2dTabRenderer.ts`** (1,506 lines; 1,508 before): the marks beside a bent string: "full", "1.5 st", and those
  after "pre", "rel" and "hold".
- **`GuitarRiffTracker.tsx`, `DrumMachinePanel.tsx`, `GuitarTuner.tsx`, `AudioDeviceSettings.tsx`,
  `GuitarSignalFlow.tsx`** read `GUITAR_TOOLS`. The drums' BPM is `INSTRUMENT_BAR.bpm`.
  - **"Tuner" and "Riff Tracker" over the two panels are the mode's own name**, so the headings read
    `GUITAR_MODES.modeName`. The note in that module says they stand there in capitals too.
  - The tables of drum and preset names were not exported. The presets are a list of ids now, and the drums' names one
    message by id.
  - "Recorded (5 notes)", "100 pts" and the card's "7 notes · 7× combo" were texts side by side in JSX. Each is one
    message now, drawn with `withSlots`, so the screen keeps the same text nodes.
- **Comments only**, in four modules that were on main, where a word of theirs is now drawn in one more place:
  `guitar-modes`, `run-score`, `control-bar` and `instrument-bar`.

### Left in English, on purpose

`tools/left-in-english.mjs` lists every literal of the ten files that reads as English (`logs/left-in-english.log`). What
is left:

- **Only the website draws it**, so it waits for phase 8: "NOW" on the line of the canvas
  (`Canvas2dTabRenderer.ts:653`). It is drawn in Guitar Night's look alone, and a pin holds that.
- **Data**: the tunings named by their notes ("Drop D", "Open G", "DADGAD") and the ids the list is stored by
  (`GuitarTuner.tsx` 200, 343 to 347), the names of strings and notes, and the signs of tablature on the canvas (H, P,
  SL, P.S., PM, LR, ¼, ½).
- **Numbers and units that code writes** (for phase 6, below): "Hz" beside a pitch (`GuitarTuner.tsx:396`), the bar and
  beat "3.2" (`Tab3DHud.tsx:134`), "E4 (64)" in the monitor (`Tab3DInputMonitor.tsx` 124 and 133).
- **No screen draws it**: the "Input" that `GuitarSignalFlow.tsx:71` falls back on. It stands behind `??` for a source
  outside its type's three, and the table before it has all three.
- `STRING_LABELS` in `src/lib/guitar/tuner.ts` still says "E (low)" and "e (high)". That file is not one of mine, and the
  tuner names those two strings itself now, by their ids.
- A line for the console (`DrumMachinePanel.tsx:96`), and names of keys.

## Pin tests (commit ad611b4a6, untouched since)

Four files, 78 tests. Run in a copy of the commit itself, before any English moved, and in a copy of the head: 4 files
and 78 tests passed on both, exit 0 (`logs/rebased-2/pins-both.log`; the script first compares each copy's `src` with its
commit, blob for blob).

| File | Tests | Holds |
| --- | ---: | --- |
| `src/features/guitar-tab-3d/ui/tab-3d-hud-english.test.tsx` | 17 | the bar at both edges, stopped and playing, its numbers and switches, the loop's panel, the card at each edge of each grade |
| `src/features/guitar-tab-3d/guitar-tab-3d-english.test.tsx` | 31 | the dial, the monitor in every state, what a screen reader is told, every mark the canvas writes beside a note |
| `src/components/guitar/guitar-riffs-and-drums-english.test.tsx` | 8 | the riff tracker in its four phases, its counts and tips, the drum machine stopped and playing |
| `src/components/guitar/guitar-tuner-and-devices-english.test.tsx` | 22 | the tuner's readings and tunings, the devices with names and without, the three stops |

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` on the head: **exit 0, "the static English held"**, 205 static
strings the same on both sides (`logs/rebased-2/english-diff.log`; the same list on all three heads). What it lists reads
the same once drawn:

| Only at the fork | Only at the head | Pin |
| --- | --- | --- |
| `Recorded ({} notes){}` (`GuitarRiffTracker.tsx:224`) | `Recorded ({} notes)` | `guitar-riffs-and-drums-english`: "counts the notes while it records", "counts one note as it counts two", "says how long a riff was..." |
| `{} In Tune` (`GuitarTuner.tsx:138`) | the static "In Tune" | `guitar-tuner-and-devices-english`: the table "reads a string at %d Hz" |
| none (a table in `lib/guitar/tuner.ts`) | `{} (low)`, `{} (high)` | the same table |
| none (`${kind} ${i + 1}`) | `Input {}`, `Output {}` | the same file: "counts devices without a name...", "leaves a device the name its maker gave it" |
| none (a prefix added by code) | `pre {}`, `rel {}`, `hold {}` | `guitar-tab-3d-english`: the table "writes a %s of %d semitones as %s" |

**One phrase passed by the one or two word rule**: "keyboard" (`guitar-3d.messages.ts:134`), which the script finds in
main's "Toggle MIDI keyboard". Main drew the id. Its pins are in `guitar-tab-3d-english`: "has a line for each thing it
watches, with nothing heard or due", and the table after it. The other counts it lists are the same string written
another number of times, such as "Clear" (3 and 1).

## Pseudo-language walks (commit 836a2749e)

Two files, 38 tests: the 3D view (19) and the tools (19). Each opens a state in English, changes to the pseudo-language
with the screen open, and reads it again for a plain letter. Each file ends with `neverAsked` over its whole module, so
a message no state came to fails it.

**The walks can fail.** `tools/walk-mutants.mjs` puts one message at a time back into the code as plain English, at each
of the 137 places that read one, in a copy of the tree. All 137 fail a walk (`logs/final/walk-mutants.log`). The first
run missed one, a riff note's tip, because the walk had named "Hz" as a plain word and that word was all the tip had
left; it names nothing now.

`src/tests/helpers/language-turned.ts` is new: `turned(root, names)` gives the lines before the change, those after it,
and those that still hold a plain letter. Part 2's walks have the same function inside, as `changed`: a later part can
let them share this one.

## Budgets, and how they were measured (commit 7de1f5b97)

Characters as written, placeholders included, measured in a store-contents build at 390 by 844. A slot's width over the
wider of an English and a Spanish sample's average advance in its own font. The comment over each `BUDGETS` has the
fonts, the widths and what the placeholders draw. `npx vitest run src/lib/i18n` holds the English to them.

Then I drew the words at their budgets' full length in the slots themselves (`tools/hold-mine.mjs`, `logs/hold-mine.log`):
52 hold. The one that does not is `combo` on the third stop, which the English overfills already. The first run of that
check made twelve budgets one or two characters smaller. A second with letters alone, no space (`logs/hold-oneword.log`),
then took `source`, `detected` and `scoring` from 10 to 9: a space is narrower than any letter, and those slots take one
word.

To know about:

- **The bar scrolls sideways** (1,272 px in a window of 338), so it cuts no word off. Its limits keep together what a
  player reads together: three switches, the speed beside its three choices, a step beside the loop's button.
- **`bar`, `shift`, `score`, `combo`, `you` have the English's length**, because the English overfills the status here.
  Your 662e4f5c7 gives them 8.
- **`bend` has the English's length** (13): "hold 1.5 st" is 44 px and reaches the next fret's note already.
- **The three stops of the signal flow are 62 px each**: 9 characters for a name, 8 for what stands under it.
- **No budget**: what wraps (the riff tracker's first line, the devices' sentence), and names and tips.

## Builds, chunk lists, sizes

Both native builds are the head's, and main's side is `$S/base/196355a23/{store,all}`. The web's build is bada471f1's,
against `$S/base/5895c1e64/web`.

| Scripts, styles and pages | main | this branch | |
| --- | ---: | ---: | ---: |
| native main chunk, store contents | 4,599,113 | 4,604,441 | +5,328 bytes |
| the whole store bundle | 15,887,072 | 15,892,400 | +5,328 |
| native main chunk, all contents | 4,606,027 | 4,611,348 | +5,321 |
| the web's `dist`, all of it, before the rebases | 24,165,390 | 24,171,222 | +5,832 |

The same files on both sides (277, 281 and 720), none new, none gone (`logs/rebased-2/chunks-{store,all}.txt`,
`logs/final/chunks-web.txt`; main's shared list for all contents leaves out its two HTML files, which are there, at the
same size). In the native bundles only the main chunk changed size. `assert-bundle.mjs` passed on both.

**#1607 leaves the budgets out of a build**, and my two modules hand theirs over in the one form it knows. That took 757
bytes off what this part costs the app. It edits each module's text as it is built, so I read the built chunk: every
string of the two modules is in it, and no limit is (`tools/words-in-bundle.mjs`, `tools/budget-bytes.mjs`).

**I made the web's build** because Guitar Night draws this view, and because the bar reads three shared modules, which
could have moved into a chunk that Drum Night loads. They did not:

- **Drum Night's first paint: 527,760 bytes on both sides**, 240 under its 528,000. Piano Night's is the same too.
- **Guitar Night's first paint grows by 2,071 bytes**, 1,480 to 1,482 KB of its 1,800, in the same 77 files: its renderer
  reads `GUITAR_3D` for the marks beside a bent string. `index.html` and its five doors go from 4,557 to 4,563 KB of 5,400.
- `build:e2e` itself ended 1, at Glassworks' staging step, which needs files from Git LFS that this machine does not have
  (main's shared build ends the same way). Its seven asserts all ended 0 (`logs/final/web-assert.log`).
- **The rebases leave that result standing.** From its entry, Drum Night's page reaches none of my files and none of the
  64 that main changed since (`tools/reach.mjs`, `logs/rebased-2/drum-night-reach.log`), and nothing main changed reads
  the three shared modules.

**Left to the pull request**: the build without Cloud, the two store binaries, and the web's on the head.

## Screenshots

`tools/shots-tools.mjs` drives the built app through every state of the ten files at 390 by 844, 844 by 390 and 1180 by
820: the bar a window at a time, the dial, the loop, a song played on a MIDI keyboard with each kind of hit, the card at
each grade, the bent strings; riffs recorded, scored and missed; the drums with each preset and under the three modes that
have them; the tuner in tune, close, sharp and flat, on both E strings, on a string chosen by hand and in its five
tunings; the devices with names and without. It writes the words of each beside the picture, the canvas's too. The page's
clock, its chance, its microphone and its keyboard are fixed.

- **Main's store build against mine**, at 5895c1e64 and bada471f1: 228 of 228 pictures identical, pixel for pixel
  (`logs/compare-shots.log`), and 228 of 228 the same in every word, name, tip and canvas text (`logs/compare-said.log`).
  Nothing in the console, and the only other host asked for, `api-dev.mercurypitch.com`, was refused.
- **The same on the head**, f5a102437 against 196355a23: the 83 upright pictures, which cover every state, are identical in
  pixels and in words (`shots/head-before`, `shots/head-after`, `logs/rebased-2/compare-{shots,said}.log`).
- **Guitar Night** on the two web builds, at 1280 by 800 and 390 by 844, with a tab of bent strings: 6 of 6 identical, in
  pixels and in words (`logs/night-compare.log`).
- **All 3D pictures show the 2D canvas renderer** (`Canvas2dTabRenderer`). It is the only one there is:
  `createTabRenderer()` returns nothing else.
- **In the pseudo-language**, 234 pictures (`shots/pseudo`): no word of this part stands in plain English
  (`logs/pseudo-mine.log`; its one line is a loose pattern for "{n}s" that took the "s" of the sample tab's own name).
- **139 of the 141 strings are in a picture** (`logs/pseudo-reached.log`). The two that are not are "Untitled tab" (the
  room opens with a melody loaded, and no file I opened left its song without a name) and the text inside the canvas,
  which only a screen reader meets. The pins and the walks hold both.
- **Two pictures of the first round are not what their names say.** In `shots/before`, `after` and `pseudo`,
  `*-riff-cleared.png` shows the riff after a press on "Set" with an empty field, not on "Clear" (my script took the
  panel's last button), so `*-riff-target.png`, the next, has the old riff in it still. I took the riff tracker's 37
  pictures again with "Clear" pressed, on both builds: 37 of 37 identical, in pixels and in words (`shots/riff-before`,
  `shots/riff-after`, `logs/riff-again.log`). The script is right now, and the head's pictures were taken with it.

To look at: `shots/after/up-3d-card-perfect.png`, `up-3d-live-hit.png`, `up-riff-missed-scored.png`, `up-tuner-low-e.png`,
`up-devices-midi.png`, `up-drums-playing.png`, and the same names in `shots/pseudo`.

## Gates

Each on the head, f5a102437 (logs and codes in `logs/rebased-2/`), unless its last column says otherwise:

| Gate | Exit | |
| --- | ---: | --- |
| root typecheck, app typecheck | 0, 0 | |
| ESLint, prettier, over the changed files | 0, 0 | one warning, `solid/reactivity` at `GuitarTab3DView.tsx:445`, is main's |
| `vitest related` over the changed files | 0 | 48 files, 625 tests; see below |
| my pins, on the commit before the move and on the head | 0, 0 | 4 files, 78 tests |
| `src/lib/i18n` (the budgets of the root's modules) | 0 | 9 files, 151 tests |
| the tests that read sources as text | 0 | 63 files, 1,236 tests |
| the app's catalogs test | 0 | 4 tests |
| the app's tests related to the changed files | 0 | there are none (the same command finds 20 files for `voice-names.messages.ts`) |
| English diff | 0 | above |
| `gen-agent-index --check`, `git diff --check` | 0, 0 | |
| layers, over the 28 changed files; `scan-added` | 0, 0 | 0 new, 0 gone; nothing found |
| store contents and all contents, each with `assert-bundle.mjs` | 0, 0 | `logs/final/{store-2,all-2}-{build,assert}.log` |
| the metrics' cheap counts (`metrics-cheap.mjs --check`) | **1** | it names no count that has grown; it ends 1 because it does not collect the other four, complexity and cycles (last row) |
| the web build's seven asserts | 0 | on bada471f1; `build:e2e` itself ends 1 at a step that needs Git LFS, as main's does |
| complexity and import cycles of my files, on main and here (`tools/complexity-both.sh`) | 0, 0 | on bada471f1: the same ten functions over 15 with the same values, and the same 5 cycles |

**`related`, in full.** It failed in each of its first three runs, on the two heads before this one, each time at another
test of Guitar Night's own app: "replaces a paused score and its pinned playback with a new silent rehearsal"
(`GuitarNightScoreReplacement.test.tsx`, on bada471f1), "does not turn a topbar sign-in into a separation request"
(`guitar-night-separation-auth.test.tsx`) and, with one worker, "queues audio until preparation is chosen..."
(`guitar-night-song-library.test.tsx`), both on 7f15a96b0. It has passed in all four runs since, the head's among them.

Three in three is more than I wanted to put down to luck, so I looked for a way in which this branch could do it:

- **By what loads.** The branch adds one module of messages to the 358 files that Guitar Night's app loads at the start,
  and three (the bar's two and the score's) to what its 3D stage loads later (`logs/rebased-2/guitar-night-reach.log`).
  The second test waits one second, testing-library's default, for the account button, and the third four seconds for a
  file and two ports. Those come by other lazy imports, and none of them reaches a file of mine (`tools/reach.mjs`). The
  first plays in the tab room, which has the stage. It ran past the five seconds a whole test has, and its log does not
  say at which wait.
- **By the clock**, which would show those modules if they mattered. The whole set on main's code and on mine, in turns, so
  that both met the same load (`tools/related-both.sh`, `logs/rebased/related-both.log`): three rounds, every run passed,
  42 files and 509 tests on main, 48 and 625 here. The three files alone passed six times of six on both sides
  (`logs/rebased/night-both.log`), and the three tests take as long here as on main (at most 1.26 seconds here and 1.42
  there: `tools/three-tests.mjs`).

So I take it for the machine, whose load stood at up to 25 during the third failure, and not for this branch. **I have not
seen main fail in the same way today.** Ear part 2 had met the first test on another branch, and #1570 gave its import
more time. `guitar-night-separation-auth.test.tsx:223` still waits the one second and may want the same.

**Left to the pull request's own checks**: the root's whole lint and format, `metrics:check` as a whole, the app's whole
`pnpm check`, `test:scripts` (I touched no script), `pr:validate`, and the builds named above.

## An existing test I edited

None.

## Decisions where the brief left a choice

1. **"NOW" stays.** The plan listed it among the canvas's words. The code draws it only with Guitar Night's look, which the
   app never asks for, and what only the web draws waits for phase 8.
2. **The marks beside a bent string moved, though Guitar Night draws them too**, because the app's 3D view does. "pre",
   "rel", "hold", "full" and "st" are the app's own short forms. H, P, PM and ½ are tablature's signs, read alike in every
   language, and stay.
3. **"Score" is three messages in the riff tracker**: the phase, the button (something to do) and the label before the
   points. Most languages need two words there.
4. **The two E strings are known by their ids** in the tuner, not by the text of the table in `lib`, which has other
   readers.
5. **A limit for a row that scrolls** is a comfort and not an edge, so I chose what must stay together in one window, and
   the comment over the budgets says so.
6. **The web's build**, which the brief leaves out unless a part can change it (above).

## What a later part reads from mine

- **Phase 8, Guitar Night**: of this part it draws the view's name, kind and keys, and the marks beside a bent string. It
  passes a name and a text of its own for the canvas, and "NOW" is still to move. Its tuner writes "Tuning preset" and
  "Standard" itself: `GUITAR_TOOLS.tuning` and `standardTuning` are there for it.
- **The same English on main in more than one module**, not shared because the slots or the meanings differ: Octave down
  and up, Speed, Mic (`sing-options`); Speed (`piano-room`); Loop, Stop, Play, Ready, `{seconds}s` (`guitar-modes`); MIDI
  (`karaoke-song-card`); Review, `{n} st`, `{n} pts` (`progress-share`); Score (`midi-picker`); You (`leagues`,
  `legend-room`, `more`); Clear (`storage`, `ear-room`, `sing-room`); Play again (`sing-room`, `karaoke-room`); Playing
  (`karaoke-room`); Dismiss (`verify-email`); Stopped (`plate`). A Spanish for one is a good first guess for the other.
  "Close" is not: in the tuner it means nearly in tune.
- **Fixtures**: `tab-3d.fixture.ts` (`controlsAt`, `noteAt`, `judgedAs`, and `marksDrawn`, which gives back what the canvas
  was asked to write), `riff-tracker.fixture.ts` (`riffAt`), `guitar-tools.fixture.ts` (`drumsAt`, `deviceNamed`,
  `devicesAt`), and the helper `language-turned.ts`.

## Findings for the Spanish glossary

I held 138 likely words against these budgets (`tools/glossary-check.mjs`, `logs/glossary-check.log`): the glossary's where
it has a row, what main's Spanish says already, and guesses of mine.

**Words that do not fit:**

| Slot | Budget | Too long | What fits |
| --- | ---: | --- | --- |
| `GUITAR_TOOLS.sourceName`, the microphone | 8 | "Micrófono", 9 (64.7 of 62 px) | "Audio", "Mic" |
| `GUITAR_TOOLS.scoring` | 9 | "Puntuación", 10 (64.4 of 62 px) | "Puntos" |
| `GUITAR_TOOLS.drumName`, the crash cymbal | 7 | "Platillo", 8 | "Crash" |
| `GUITAR_TOOLS.targetHint` | 29 | "p. ej. E4, G4, A4 o 64, 67, 69", 30 | "ej. E4, ..." |
| `GUITAR_3D.bend` | 13 | "suelta {amount}", "sostén {amount}", 15 | four letters before the amount, as "hold" has |
| `GUITAR_3D.bar`, `shift`, `score` | 3, 5, 5 | "Compás", 6; "Transp.", 7; "Puntos", 6 | all three, once your 662e4f5c7 gives them 8 |

"Combo x{n}" fits `combo` by its characters, but from ten on it is cut at the edge, as the English is.

**Terms my files repeat that have no row**: ramp, playhead, axes, target, preset, input and output device, the short names
of the drums (kick, snare, hi-hat closed and open, the three toms, crash), "Locked", a tab without a title.

## For phase 6: numbers, dates and lists

- A number with its sign and no message: `%` in the card's score and the riff's, `×` after the combo ("4×") and the speed
  ("1.00×"), `¢` and ` Hz` in the tuner, the signs before a shift and a deviation ("+2", "-7.9").
- Numbers written with `toFixed`, so with a point: `seconds` ("2.6s"), `noteTip` ("220.0Hz"), `semitones` beside a bent
  string ("1.5 st"), the tuner's pitch and its strings', the speed.
- A sign or a unit inside a message: `seconds`, `noteTip`, `semitones`, `facts`, `combo`, `points`.
- Bar and beat joined by a point ("3.2"), and a note with its number ("E4 (64)").
- The riff's count and its time, joined by code with " · ".

## Notes for the next move

In CONVENTIONS section 9, each beside its topic: a card with other English than the shared one; how to give limits to a row
that scrolls; `turned()`, and naming to a walk only what its screen writes plain; a canvas that paints on a change has to
read a message; and filling a one-word slot with letters alone.

Worth knowing beyond them:

- **Press what a picture's name says, and read the words logged beside it.** The compare of two builds cannot see a
  script that presses the wrong button on both. I found the mislabeled picture and the riffs' defect by reading what the
  states said, after every compare had passed.
- **Read the log of a mutant run for what survived before adding walks.** The one survivor here was a word the walk itself
  had excused.
- A tool copied from another part can name its worktree in an import. `once-children.mjs` did, and that worktree is gone.
  `tools/once-children.mjs` is a copy that runs (it finds nothing in the ten files).
- **This machine has no `ss` and no `lsof`.** A check of the ports made with one, its errors hidden, says "none" whatever
  runs. `tools/listening.py <ports>` reads `/proc/net/tcp`.

## What is left for the next part

Nothing of this part's ten files but what is listed as left in English. With this part the Guitar room has moved: parts 1 to
3 cover the page, its modes and its panels. `InteractiveGuitarFretboardCanvas.tsx` draws only names of notes.

## Noticed and left alone

**Defects on main** (none is in `BUGS.md`):

- **The riff tracker writes most notes twice, first as the note before.** In the built app three notes, A3, C4 and E4, gave
  "Recorded (5 notes)": A3 A3 C4 C4 E4 (`shots/after/up-riff-whole.png`). A riff of A3, F#4 and G#4 recorded after it began
  with an E4 nobody played (E4 A3 A3 F#4 G#4), and the score counted that E4 as a hit: 67 % where 33 % is right
  (`up-riff-missed-scored.png`). **The notes were pure tones that my script puts in place of the microphone's sound, not a
  guitar, so try it on a real one before a repair.** Two causes, both seen in a probe that runs main's detector through
  the page's own steps (`tools/riff-probe/first-note.mjs`; it gives the app's notes, one for one), the second there alone:
  - The detector answers a new note with the median of its last readings, and keeps them through a silence
    (`packages/pitch-engine/src/pitch-detector.ts:664`). It has a `resetHistory()`, which this loop never calls
    (`useGuitarPracticeController.ts:927` to 934). Calling it after three silent frames gave A3 C4 E4.
  - With strings left to ring, the count of picks goes up before the new pitch is set (`useGuitarPracticeController.ts:915`,
    then 925), and the page writes the pitch it finds at that moment (`GuitarPage.tsx:260` to 285). So a soft change of
    note is written one behind and the last note is lost: A3 A3 C4 for A3 C4 E4. Setting the pitch first gave A3 C4 E4.
- **While a riff is recorded, its time stands at "0.0s" and its notes are not to be seen.** `recordingDuration` is set as the
  recording starts and as it stops (`RiffTrackerState.ts` 130 and 137), and the timeline divides by it, so each note
  stands far past the right edge until Stop (`up-riff-recording-one.png`).
- **A scored riff's notes stay blue.** Their green and red are worked out once, as the notes are recorded, before there is a
  score (`GuitarRiffTracker.tsx` 233 to 249 on main; `up-riff-whole-scored.png`).
- **The tuner's string buttons never show which string is meant.** Each reads its state once, as it is made
  (`GuitarTuner.tsx:398` on main), so neither the look nor `aria-pressed` follows the string heard or the one chosen
  (`up-tuner-by-hand.png`).
- **After a change of tuning the tuner keeps the last reading** until a string is heard: the result is set only by the loop
  (`GuitarTuner.tsx:265` on main).
- **In the Riff Tracker the bar's MIDI button does nothing that lasts.** The mode takes the microphone back
  (`GuitarContext.tsx:290`), which disconnects MIDI (`useGuitarPracticeController.ts:262`). I pressed it in the built app:
  the microphone stayed on, the button unlit, and three keys wrote nothing (`shots/explore-midi`). That may be meant, but
  the button does not say so.
- **Mended on your branch already**: the panels that covered one another over the 3D view on a phone (662e4f5c7), and the
  tuner and the riff tracker held sideways, whose lower half could not be reached (99b98f3a8).

**Others:**

- English slips on main, kept word for word: "Recorded (1 notes)", "1 notes · 1× combo".
- "Preset", "BPM", the drums' names beside their volumes, "Input" and "Output" are not tied to the controls they stand
  before, and those controls have no other name for a screen reader (`DrumMachinePanel.tsx`, `AudioDeviceSettings.tsx`).

## Housekeeping

- My preview servers are stopped, by their PIDs, and nothing listens on 5490 to 5494. The scratch copies of the tree are
  deleted. The bundles, pictures, logs and tools are in this folder.
- `vite preview` ran the repository's own staging, which fetched the stems of the Karaoke examples from the project's
  public bucket into the worktree's ignored folders. Nothing else left the machine: every other request the built app made
  was refused.
- I opened no `.env` file, pushed nothing, used no other port and changed no file of another worktree. Your
  `feat/guitar-3d-overlays` I read with git only.
