// ============================================================
// The rhythm lane's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The two rows are the `Modèle` or the `Partition`, and the singer: `Toi`. A
// lane's name says `le modèle` for the call, since `rythme` is in it already.
// The extra taps come before the missed ones, as in
// rhythm-drills.messages.fr.ts, so that `il manque` keeps its own count.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitRhythmMessages } from './lit-rhythm.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-rhythm.fr', {
  // ── On the lane ──
  row: select({ call: 'Modèle', chart: 'Partition' }),
  rowYours: 'Toi',
  now: select({
    count: 'Décompte',
    call: 'Le rythme',
    response: 'À toi',
  }),
  told: select({
    call: 'Le modèle, écrit au-dessus de tes frappes',
    chart: 'Ta mesure face à la partition',
  }),

  // ── The lane, to a screen reader ──
  atRest: 'Une mesure de rythme\u00a0: rien n’a encore été joué',
  beat: select({
    count: 'Une mesure de rythme, décompte, temps {beat}',
    call: 'Une mesure de rythme, le modèle, temps {beat}',
    response: 'Une mesure de rythme, à toi, temps {beat}',
  }),
  waiting: 'Une mesure de rythme, à toi\u00a0: tape pour la lancer',
  allMet: select({
    call: 'Une mesure de rythme\u00a0: toutes les frappes du modèle y sont',
    chart:
      'Une mesure de rythme\u00a0: toutes les frappes de la partition y sont',
  }),
  notAllMet: 'Une mesure de rythme\u00a0: {extra}, et {missed}',
} satisfies Translation<LitRhythmMessages>)
