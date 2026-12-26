// ============================================================
// The plates of the Ear Lab, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// One answer given for another is what the singer heard (`tu as entendu`), as
// in Merc's own lines, and where a run slipped is `Là où ça coince`: neither
// blames anybody. The two names stand larger than the words between them, so
// they need no quotes.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarPlateMessages } from './plate.messages'

export const MESSAGES = registerCatalog('i18n:ear-plate.fr', {
  // ── The head: what the number is ──
  reading: 'Résultat',
  // `Séance arrêtée` is wider than the head, which holds 12 capitals.
  stopped: 'Arrêtée',
  practice: 'Entraînement',
  sealedReading: 'Le résultat scellé',

  // ── The badge beside it: what the run was ──
  run: select({
    sealed: 'Calibration scellée',
    short: 'Provisoire · courte séance',
    provisional: 'Entraînement · provisoire',
    practice: 'Entraînement',
    today: 'Courte séance du jour',
    rated: 'Compte pour ta cote',
    pair: 'Ne compte pas pour ta cote',
  }),

  // ── Under the number ──
  higherIsSurer: 'plus\u00a0élevé, plus\u00a0sûr',
  ofRounds: plural({ one: 'sur {n}', many: 'sur {n}', other: 'sur {n}' }),
  against: '{first} contre {second}',
  facultySealed: '{faculty}, résultat scellé\u00a0: {reading}',
  tracks: 'Pistes {tracks}',

  // ── The run's answers, a dot each ──
  // A round is named by a note, an interval or a chord, so what follows agrees
  // with nothing.
  roundByRound: 'Question par question',
  dot: select({
    right: '{round}\u00a0: juste',
    skipped: '{round}\u00a0: ne compte pas',
    missed: '{round}\u00a0: à côté',
  }),

  // ── Where it slipped ──
  whereItSlipped: 'Là où ça coince',
  heardAs: '{expected}\u00a0: tu as entendu {answered}',

  // ── Lines under the number ──
  stoppedEarly: 'Séance arrêtée avant la première réponse. Aucune\u00a0marque.',
  settling: plural({
    one: 'Provisoire\u00a0: encore {n}\u00a0réponse avant une cote\u00a0stable',
    many: 'Provisoire\u00a0: encore {n}\u00a0de\u00a0réponses avant une cote\u00a0stable',
    other:
      'Provisoire\u00a0: encore {n}\u00a0réponses avant une cote\u00a0stable',
  }),
  settlingCalls: plural({
    one: 'Provisoire\u00a0: encore {n}\u00a0rythme avant une cote\u00a0stable',
    many: 'Provisoire\u00a0: encore {n}\u00a0de\u00a0rythmes avant une cote\u00a0stable',
    other:
      'Provisoire\u00a0: encore {n}\u00a0rythmes avant une cote\u00a0stable',
  }),
  settlingCharts: plural({
    one: 'Provisoire\u00a0: encore {n}\u00a0mesure avant une cote\u00a0stable',
    many: 'Provisoire\u00a0: encore {n}\u00a0de\u00a0mesures avant une cote\u00a0stable',
    other:
      'Provisoire\u00a0: encore {n}\u00a0mesures avant une cote\u00a0stable',
  }),

  // ── What next: the buttons under the plate ──
  nextForToday: 'À suivre aujourd’hui\u00a0: {drill}',
  seeTheDay: 'Voir la journée',
  // `Recommencer` is 112 px of the button's 109.7, and with Calibrate and Done
  // beside it the row runs 37 px past its end on a phone 320 px wide.
  runAgain: 'Refaire',
  calibrateName: 'Calibrer\u00a0: une séance scellée, environ 50 questions',
  whatIndexCounts: 'Ce que compte le Mercury\u00a0Index',
  doneBack: select({
    today: 'Terminé, retour à «\u00a0Aujourd’hui\u00a0»',
    station: 'Terminé, retour à la station',
    bench: 'Terminé, retour à l’établi',
  }),
} satisfies Translation<EarPlateMessages>)
