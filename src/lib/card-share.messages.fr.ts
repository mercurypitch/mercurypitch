// ============================================================
// A picture that was shared, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). Each
// line names the picture, so that `téléchargée` and `copiée` have a noun to
// agree with. The buttons say `Partager` on one page and `Partager la carte` on
// another, so the act is named here and only `Copier le lien` is quoted.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CardShareMessages } from './card-share.messages'

export const MESSAGES = registerCatalog('i18n:card-share.fr', {
  shared: 'Partage réussi\u00a0!',
  // Two rows under the quiz's buttons, as in English.
  'downloaded-link-copied':
    'Image téléchargée et lien copié. Colle-\u2060le à\u00a0côté.',
  linkNotCopied:
    'Image téléchargée. Pour le lien, utilise «\u00a0Copier le lien\u00a0».',
  downloaded: 'Image téléchargée. Publie-\u2060la où tu\u00a0veux.',
  copied: 'Image copiée dans le presse-papiers\u00a0!',
  unsupported:
    'Ici, l’image ne peut pas être copiée. Partage-\u2060la\u00a0plutôt.',
  failed: 'L’image n’a pas pu être copiée. Partage-\u2060la\u00a0plutôt.',
} satisfies Translation<CardShareMessages>)
