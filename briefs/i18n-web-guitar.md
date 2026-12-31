# Brief: the website's Guitar tab in French, Italian and Croatian

Four modules have Spanish and German and lack French, Italian and Croatian. The phone app stopped drawing them in December, so
they were left out when those languages were written; the website's Guitar tab draws them. You write the three languages.
Nothing you do shows yet: the website offers English alone until the owner decides.

## The files (`src/components/`)

| Module | What it is | Drawn by |
| --- | --- | --- |
| `guitar/guitar-modes.messages.ts` | keys, scales, chord shapes, the fretboard's ways of showing them | `KeyScaleSelector`, `ChordSelector`, `GuitarFretboardModeTabs`, `GuitarFretboardCanvas` |
| `guitar/guitar-room.messages.ts` | the options of the Guitar tab: sound, view, import, devices | `GuitarPage`, `AudioDeviceSettings`, `GuitarSignalFlow` |
| `guitar/guitar-tools.messages.ts` | the riff recorder, the tuner, the drum machine | `GuitarRiffTracker`, `GuitarTuner`, `DrumMachinePanel` |
| `practice-view.messages.ts` | the switch between melody and notation, on Singing, Piano and Guitar | `PracticeViewToolbar`, `SheetViewToggle` |

About 149 messages in all; count them yourself. Each language is one file beside the English one and a loader in the English module, as
`guitar-modes.messages.de.ts` is.

## Read first

`$S` = `/tmp/claude-0/s/005646870485/scratchpad`.

1. `docs/agent/CONVENTIONS.md` section 9, and the glossaries `docs/i18n/glossary-{fr,it,hr}.md` in full: names, forms of address, banned words, typography.
2. **What these languages already say about guitars.** The phone's Guitar room has all three: `src/features/guitar-tab-3d/**/*.messages.<lang>.ts`,
   `src/features/instrument-rooms/**/*.messages.<lang>.ts`, and the Ear Lab's catalogs for the names of scales, chords and intervals. The same
   thing gets the same word. Find them before you write: `python3 -I $S/spell/same.py` lists equal English texts of two modules (read its head for how).
   List in the hand-back where the website's English says the same thing in other words than the phone's.
3. The Spanish and German catalogs of these four modules, for the length and for the notes their writers left, never as a source to translate from.
4. `$S/i18n-hr/TAUGHT.md` (what the last language taught), `$S/i18n-fr/AFTER-PART-1.md`, `$S/i18n-it/TAUGHT.md` sections 6 to 8.

## What to watch

- Players of these languages know many English words (riff, capo, power chord): take what a guitar teacher of the language says, and say in the
  hand-back where you were unsure. Note names stay C D E F G A B with their signs; a scale's name follows the glossary (`Dorian`, `Blues`, `minor pentatonic`).
- Buttons and tabs are narrow: the budgets in each module hold the room, measured for the older layout. Look at the real page (`GuitarPage` at 390, 768 and
  1440 px) before you trust a budget.
- Croatian numbers take three forms; French and Italian "strings", "frets" and "beats" with `plural`.

## Checks

As in `$S/briefs/i18n-web-quiz.md`, section "Checks", with one difference: these four modules are in no phone build, and must stay out of it (the store build says
"each of its 222 surfaces").

## Hand back

One commit; `HANDBACK.md` (per language: the choices that were not obvious, what the second reader should look at first, what you would ask the owner), `COMMIT.txt`,
`merge-message.txt`, `PR-BODY.md` in your scratch folder, and a message of at most 30 lines.
