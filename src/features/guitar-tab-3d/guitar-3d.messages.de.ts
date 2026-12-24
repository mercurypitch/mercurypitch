// ============================================================
// The Guitar room's 3D view, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// dial is `das Achsenkreuz`, the playhead `die aktuelle Stelle`, and Home the
// key `Pos1` of a German keyboard.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { Guitar3DMessages } from './guitar-3d.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-3d.de',
  {
    // ── What a screen reader says of the view ──
    viewName: 'Bedienung der 3D-Ansicht',
    viewKind: 'interaktive Ansicht des Songs',
    viewKeys:
      'Mit den Pfeiltasten drehst du die Ansicht, mit der Umschalttaste und den Pfeiltasten verschiebst du sie, mit Plus oder Minus vergrößerst oder verkleinerst du sie, und mit R, Null oder Pos1 setzt du sie zurück.',
    canvasName: 'Interaktives Griffbrett mit Tabulatur',
    canvasText:
      'Ein interaktives Griffbrett, auf dem die Noten auf die Spiellinie zukommen.',

    // ── The dial in the corner, all of it names and tips ──
    drag: select({
      rotate: 'Zum Drehen ziehen',
      pan: 'Zum Verschieben ziehen',
    }),
    alongAxis: 'Blick entlang der {axis}-Achse',
    pan: 'Verschieben (dazu am Achsenkreuz ziehen)',
    resetView: 'Ansicht zurücksetzen',

    // ── The bar: what it says of the song ──
    moveBarHow: 'Zum Verschieben ziehen (oben/unten) · zum Wechseln tippen',
    untitled: 'Tabulatur ohne Titel',
    bar: 'Takt',
    shift: 'Ton',
    score: 'Punkte',
    combo: 'Combo',
    you: 'Du',
    semitones: plural({ one: '{n}\u00a0HT', other: '{n}\u00a0HT' }),

    // ── The bar: its numbers, each a label in small capitals with buttons ──
    speed: 'Tempo',
    transpose: 'Transponieren',
    // For numbers of any kind, the speed as much as the pitch, so not
    // `tiefer` and `höher`.
    down: 'Verringern',
    up: 'Erhöhen',
    octaveDown: 'Eine Oktave tiefer',
    octaveUp: 'Eine Oktave höher',

    // ── The bar: its switches, a symbol and one short word each ──
    names: 'Namen',
    neck: 'Hals',
    axes: 'Achsen',
    loop: 'Loop',
    mic: 'Mikrofon',
    midi: 'MIDI',
    signal: 'Signal',

    // ── The panel of the loop ──
    toPlayhead: 'Auf die aktuelle Stelle setzen',
    ramp: 'Steigern',
    from: 'Von',
    step: 'Schritt',
    startLoop: 'Loop starten',
    exitLoop: 'Loop beenden',

    // ── The card with the score of a finished run ──
    runName: 'Ergebnis der Sitzung',
    // As the other views' readout has them (run-score.messages.de.ts).
    grade: select({
      perfect: 'Perfekt getroffen!',
      excellent: 'Ausgezeichnet!',
      good: 'Gut!',
      okay: 'Ganz okay!',
      practice: 'Übe weiter!',
    }),
    facts: plural({
      one: '{n} Note · {combo}× Combo',
      other: '{n} Noten · {combo}× Combo',
    }),
    playAgain: 'Noch mal spielen',
    dismiss: 'Schließen',

    // ── The monitor of the input ──
    monitorName: 'Anzeige des Eingangssignals',
    monitor: 'Eingangssignal',
    inputMode: select({ keyboard: 'Tastatur', mic: 'Mikrofon', midi: 'MIDI' }),
    target: 'Ziel',
    match: 'Treffer',
    matches: select({ yes: 'ja', no: 'nein' }),
    last: 'Zuletzt',
    timing: select({
      perfect: 'perfekt',
      great: 'super',
      good: 'gut',
      miss: 'daneben',
    }),

    // ── Beside a note on the canvas: how far its string is bent ──
    // Signs of tablature, printed so in Germany too.
    fullBend: 'full',
    bend: select({
      pre: 'pre {amount}',
      release: 'rel {amount}',
      hold: 'hold {amount}',
    }),
  } satisfies Translation<Guitar3DMessages>,
  { sameAsEnglish: ['combo', 'loop', 'midi', 'signal', 'fullBend', 'bend'] },
)
