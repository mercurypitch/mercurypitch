// ============================================================
// Google Play's review access: a code that gives a few songs, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// Hardly anybody has a use for it, so it says plainly whom it is for:
// `quienes revisan la app`, which has no gender. App review is `la revisión de
// la app`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ReviewAccessMessages } from './review-access.cloud.messages'

export const MESSAGES = registerCatalog('i18n:review-access-cloud.es', {
  // ── In Settings, Karaoke ──
  group: 'Revisión de la app',
  row: 'Acceso para la revisión',
  rowNote: 'Para quienes revisan la app en Google Play',
  code: 'Código de revisión',
  redeem: 'Canjear',
  checking: 'Comprobando…',

  // ── What the server answered ──
  granted: plural({
    one: 'Ya tienes {n} canción.',
    many: 'Ya tienes {n} de canciones.',
    other: 'Ya tienes {n} canciones.',
  }),
  already: 'Esta cuenta ya tiene sus canciones de revisión.',
  wrongCode: 'Ese código no es correcto.',
  tooManyTries: 'Demasiados intentos. Vuelve a intentarlo dentro de una hora.',
  usedUp: 'El acceso para la revisión ya está agotado.',
  notAvailable: 'El acceso para la revisión aún no está disponible.',
  notChecked: 'No se ha podido comprobar el código. Vuelve a intentarlo.',
  noAnswer: 'No se ha podido conectar con el servidor. Vuelve a intentarlo.',
} satisfies Translation<ReviewAccessMessages>)
