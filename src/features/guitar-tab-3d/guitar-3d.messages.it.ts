// ============================================================
// The Guitar room's 3D view, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). What
// the view shares with the bar of the other views says what it says there
// (instrument-bar.messages.it.ts, run-score.messages.it.ts).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { Guitar3DMessages } from './guitar-3d.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-3d.it',
  {
    // ── What a screen reader says of the view ──
    viewName: 'Controlli della vista 3D',
    viewKind: 'vista interattiva del brano',
    viewKeys:
      'Le frecce ruotano la vista, Maiusc e le frecce la spostano, più e meno la ingrandiscono e la riducono, e R, zero o Home la riportano com’era.',
    canvasName: 'Tastiera di chitarra interattiva con la tablatura',
    canvasText:
      'Una tastiera di chitarra interattiva, con le note che si avvicinano alla linea dove si suonano.',

    // ── The dial in the corner, all of it names and tips ──
    drag: select({
      rotate: 'Trascina per ruotare la vista',
      pan: 'Trascina per spostare la vista',
    }),
    alongAxis: 'Vista lungo l’asse {axis}',
    pan: 'Sposta la vista (trascina la rotella)',
    resetView: 'Reimposta la vista',

    // ── The bar: what it says of the song ──
    // The other bar's grip has the same tip (control-bar.messages.it.ts).
    moveBarHow:
      'Trascina per spostarla · tocca per metterla in alto o in basso',
    untitled: 'Tablatura senza titolo',
    bar: 'Battuta',
    // Over `+2 st`, as the bar's `transpose`: eight letters, no more.
    shift: 'Trasponi',
    score: 'Punti',
    combo: 'Combo',
    you: 'Tu',
    semitones: plural({
      one: '{n}\u00a0st',
      many: '{n}\u00a0st',
      other: '{n}\u00a0st',
    }),

    // ── The bar: its numbers, each a label in small capitals with buttons ──
    speed: 'Velocità',
    transpose: 'Trasponi',
    // For numbers of any kind, the speed as much as the pitch.
    down: 'Diminuisci',
    up: 'Aumenta',
    octaveDown: 'Un’ottava più giù',
    octaveUp: 'Un’ottava più su',

    // ── The bar: its switches, a symbol and one short word each ──
    names: 'Nomi',
    neck: 'Manico',
    axes: 'Assi',
    loop: 'Loop',
    mic: 'Microfono',
    midi: 'MIDI',
    signal: 'Segnale',

    // ── The panel of the loop ──
    toPlayhead: 'Sposta alla testina di riproduzione',
    ramp: 'Accelera',
    from: 'Da',
    step: 'Passo',
    startLoop: 'Avvia il loop',
    exitLoop: 'Esci dal loop',

    // ── The card with the score of a finished run ──
    runName: 'Punteggio della sessione',
    grade: select({
      perfect: 'Perfetto!',
      excellent: 'Eccellente!',
      good: 'Bene!',
      okay: 'Niente male!',
      practice: 'Continua a esercitarti!',
    }),
    facts: plural({
      one: '{n}\u00a0nota · Combo max: ×{combo}',
      many: '{n}\u00a0di note · Combo max: ×{combo}',
      other: '{n}\u00a0note · Combo max: ×{combo}',
    }),
    playAgain: 'Ricomincia',
    dismiss: 'Chiudi',

    // ── The monitor of the input ──
    monitorName: 'Segnale d’ingresso',
    monitor: 'Segnale d’ingresso',
    inputMode: select({ keyboard: 'tastiera', mic: 'microfono', midi: 'MIDI' }),
    target: 'Da suonare',
    match: 'Coincide',
    matches: select({ yes: 'sì', no: 'no' }),
    last: 'Ultima nota',
    // They agree with `Ultima nota`, beside which they stand.
    timing: select({
      perfect: 'perfetta',
      great: 'ottima',
      good: 'buona',
      miss: 'mancata',
    }),

    // ── Beside a note on the canvas: how far its string is bent ──
    // Signs of tablature, printed so in Italy too.
    fullBend: 'full',
    bend: select({
      pre: 'pre {amount}',
      release: 'rel {amount}',
      hold: 'hold {amount}',
    }),
  } satisfies Translation<Guitar3DMessages>,
  { sameAsEnglish: ['combo', 'loop', 'midi', 'fullBend', 'bend'] },
)
