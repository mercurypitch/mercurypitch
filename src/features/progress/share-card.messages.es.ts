// ============================================================
// The words of the share card itself, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `Un momento` alone would ask somebody to wait, so the line over the claim
// says of what. The card is a `tarjeta`, which is what `Compartida` agrees
// with.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ShareCardMessages } from './share-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:progress-card.es',
  {
    kicker: 'Un momento de práctica',

    // ── The picture in words ──
    figure: '{label}: {value}',
    sharedAs: 'Compartida como {handle}',
    picture: 'Progreso en Mercury Pitch',

    // ── What goes out beside the picture ──
    shareTitle: 'Mi progreso en Mercury Pitch',
    shareClaim: '{claim} (mercurypitch.com/progress)',
    shareText: 'Un momento de mi práctica (mercurypitch.com/progress)',

    // ── How it ended ──
    ended: select({
      shared: 'Tarjeta de progreso compartida.',
      downloaded: 'Tarjeta de progreso descargada.',
      dismissed:
        'Menú para compartir cerrado. No se ha compartido ni descargado nada.',
      failed:
        'No se ha podido exportar la tarjeta de progreso. Vuelve a intentarlo.',
    }),
  } satisfies Translation<ShareCardMessages>,
  { sameAsEnglish: ['shareClaim'] },
)
