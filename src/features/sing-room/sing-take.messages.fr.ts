// ============================================================
// The Sing room's takes, in French (fr-FR): the card after a take, and the list
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// count of takes stands after a colon, or over its label, so it is a bare
// number in all its forms.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SingTakeMessages } from './sing-take.messages'

export const MESSAGES = registerCatalog(
  'i18n:sing-take.fr',
  {
    // ── The card after a take ──
    title: 'Ta prise',
    caption: 'Chant · {room} · {date}, de\u00a0{start} à\u00a0{end}',
    captionOneTime: 'Chant · {room} · {when}',
    duration: 'Durée',
    thisSession: 'Prises de la séance',
    rangeTouched: 'Étendue parcourue',
    heldWithin: 'Écart',
    takes: plural({ one: '{n}', many: '{n}', other: '{n}' }),
    range: '{low} à {high}',
    // A note is never a million cents off, so `many` leaves out the `de` it
    // would take.
    cents: plural({
      one: '{n}\u00a0cent',
      many: '{n}\u00a0cents',
      other: '{n}\u00a0cents',
    }),
    sentence:
      '{duration} · Prises\u00a0: {takes} · de {low} à {high} · à\u00a0{cents}\u00a0près',
    sentenceNoRange:
      '{duration} · Prises\u00a0: {takes} · à\u00a0{cents}\u00a0près',
    history:
      'Pour comparer\u00a0: le {date}, tu as chanté de {low} à {high} et tenu tes notes à\u00a0{cents}\u00a0près.',
    historyNoRange:
      'Pour comparer\u00a0: le {date}, tu as tenu tes notes à\u00a0{cents}\u00a0près.',
    discard: 'Ne\u00a0pas\u00a0garder',
    keep: 'Garder',
    keepWhere: select({
      phone: 'Si tu la gardes, elle reste sur ce\u00a0téléphone.',
      iPad: 'Si tu la gardes, elle reste sur cet\u00a0iPad.',
      tablet: 'Si tu la gardes, elle reste sur cette\u00a0tablette.',
    }),

    // ── Your takes ──
    listTitle: 'Tes prises',
    empty: 'Aucune prise gardée pour\u00a0l’instant.',
    when: '{date} à\u00a0{time}',
    rowStats: '{duration} · {range} · à\u00a0{cents}\u00a0près',
    rowSpoken: '{when}, {duration}, de {low} à {high}, à {cents} près',
    rowSpokenNoRange: '{when}, {duration}, à {cents} près',
    // The take is gone from the device: `Retirer` is for what stays elsewhere.
    remove: 'Supprimer',
    removeTake: 'Supprimer la prise du {when}',
  } satisfies Translation<SingTakeMessages>,
  { sameAsEnglish: ['cents'] },
)
