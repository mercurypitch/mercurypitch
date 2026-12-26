// ============================================================
// The Guitar room's 3D view, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). What
// the view shares with the bar of the other views says what it says there
// (instrument-bar.messages.fr.ts, run-score.messages.fr.ts).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { Guitar3DMessages } from './guitar-3d.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-3d.fr',
  {
    // ── What a screen reader says of the view ──
    viewName: 'Commandes de la vue 3D',
    viewKind: 'vue interactive du morceau',
    viewKeys:
      'Les flèches font tourner la vue, Maj et les flèches la déplacent, plus et moins règlent le zoom, et R, zéro ou Début la réinitialisent.',
    canvasName: 'Manche de guitare interactif avec la tablature',
    canvasText:
      'Un manche de guitare interactif, où les notes avancent vers la ligne de jeu.',

    // ── The dial in the corner, all of it names and tips ──
    drag: select({
      rotate: 'Fais glisser pour tourner la vue',
      pan: 'Fais glisser pour déplacer la vue',
    }),
    alongAxis: 'Vue le long de l’axe {axis}',
    pan: 'Déplacer la vue (fais glisser le repère)',
    resetView: 'Réinitialiser la vue',

    // ── The bar: what it says of the song ──
    // The other bar's grip has the same tip (control-bar.messages.fr.ts).
    moveBarHow:
      'Fais glisser pour la déplacer · appuie pour la mettre en haut ou en bas',
    untitled: 'Tablature sans titre',
    bar: 'Mesure',
    shift: 'Hauteur',
    score: 'Score',
    combo: 'Combo',
    you: 'Toi',
    semitones: plural({
      one: '{n}\u00a0dt',
      many: '{n}\u00a0dt',
      other: '{n}\u00a0dt',
    }),

    // ── The bar: its numbers, each a label in small capitals with buttons ──
    speed: 'Vitesse',
    transpose: 'Transposer',
    // For numbers of any kind, the speed as much as the pitch.
    down: 'Diminuer',
    up: 'Augmenter',
    octaveDown: 'Une octave plus bas',
    octaveUp: 'Une octave plus haut',

    // ── The bar: its switches, a symbol and one short word each ──
    names: 'Noms',
    neck: 'Manche',
    axes: 'Axes',
    loop: 'Boucle',
    mic: 'Micro',
    midi: 'MIDI',
    signal: 'Signal',

    // ── The panel of the loop ──
    toPlayhead: 'Placer à la tête de lecture',
    ramp: 'Accélérer',
    from: 'De',
    step: 'Pas',
    startLoop: 'Lancer la boucle',
    exitLoop: 'Quitter la boucle',

    // ── The card with the score of a finished run ──
    runName: 'Score de la séance',
    grade: select({
      perfect: 'Parfait\u00a0!',
      excellent: 'Excellent\u00a0!',
      good: 'Bien\u00a0!',
      okay: 'Pas mal\u00a0!',
      practice: 'Continue\u00a0!',
    }),
    facts: plural({
      one: '{n}\u00a0note · Combo max\u00a0: ×{combo}',
      many: '{n} de notes · Combo max\u00a0: ×{combo}',
      other: '{n}\u00a0notes · Combo max\u00a0: ×{combo}',
    }),
    playAgain: 'Recommencer',
    dismiss: 'Fermer',

    // ── The monitor of the input ──
    monitorName: 'Signal d’entrée',
    monitor: 'Signal d’entrée',
    inputMode: select({ keyboard: 'clavier', mic: 'micro', midi: 'MIDI' }),
    target: 'À jouer',
    match: 'Identique',
    matches: select({ yes: 'oui', no: 'non' }),
    last: 'Dernière note',
    timing: select({
      perfect: 'parfait',
      great: 'super',
      good: 'bien',
      miss: 'manqué',
    }),

    // ── Beside a note on the canvas: how far its string is bent ──
    // Signs of tablature, printed so in France too.
    fullBend: 'full',
    bend: select({
      pre: 'pre {amount}',
      release: 'rel {amount}',
      hold: 'hold {amount}',
    }),
  } satisfies Translation<Guitar3DMessages>,
  {
    sameAsEnglish: [
      'score',
      'combo',
      'axes',
      'midi',
      'signal',
      'fullBend',
      'bend',
    ],
  },
)
