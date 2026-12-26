// ============================================================
// The desk's strips of glass, to a screen reader, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A strip of the desk is a `tranche`, and a render a `version`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitDeskMessages } from './lit-desk.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-lit-desk.fr',
  {
    equalizer: 'EQ',

    // ── The instrument's name, to a screen reader ──
    atRest: plural({
      one: '{n} tranche de la table de mixage, immobile',
      many: '{n} de tranches de la table de mixage, immobiles',
      other: '{n} tranches de la table de mixage, immobiles',
    }),
    playing: plural({
      one: '{n} tranche de la table de mixage\u00a0: tu entends le mix',
      many: '{n} de tranches de la table de mixage\u00a0: tu entends le mix',
      other: '{n} tranches de la table de mixage\u00a0: tu entends le mix',
    }),
    renderPlaying: select({
      first:
        '2 tranches de la table de mixage\u00a0: tu entends la première version',
      second:
        '2 tranches de la table de mixage\u00a0: tu entends la seconde version',
    }),
    told: plural({
      one: '{n} tranche de la table de mixage\u00a0: {answer}',
      many: '{n} de tranches de la table de mixage\u00a0: {answer}',
      other: '{n} tranches de la table de mixage\u00a0: {answer}',
    }),
    toldWithLift: plural({
      one: '{n} tranche de la table de mixage\u00a0: {answer}, {lift}',
      many: '{n} de tranches de la table de mixage\u00a0: {answer}, {lift}',
      other: '{n} tranches de la table de mixage\u00a0: {answer}, {lift}',
    }),
  } satisfies Translation<LitDeskMessages>,
  { sameAsEnglish: ['equalizer'] },
)
