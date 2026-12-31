// ============================================================
// A picture that was shared, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). Each
// line names the picture, so that `salvata` and `copiata` have a noun to agree
// with. The buttons say `Condividi` on one page and `Condividi la scheda` on
// another, so the act is named here and only `Copia il link` is quoted.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CardShareMessages } from './card-share.messages'

export const MESSAGES = registerCatalog('i18n:card-share.it', {
  shared: 'Immagine condivisa!',
  // Two rows under the quiz's buttons, as in English.
  'downloaded-link-copied':
    'Immagine salvata e link copiato. Incollalo accanto.',
  linkNotCopied: 'Immagine salvata. Manca il link: usa\u00a0“Copia il link”.',
  downloaded: 'Immagine salvata. Pubblicala dove\u00a0vuoi.',
  copied: 'Immagine copiata negli appunti!',
  unsupported: 'Qui l’immagine non si può copiare. Condividila.',
  failed: 'L’immagine non si è copiata. Condividila,\u00a0invece.',
} satisfies Translation<CardShareMessages>)
