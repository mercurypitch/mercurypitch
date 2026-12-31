// ============================================================
// A picture that was shared, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). Each
// line names the picture, so that `spremljena` has a noun to agree with. The
// button that copies the link says `Kopiraj`, with the link's icon (section 4.7).
// The one that shares says `Podijeli` on one page and `Podijeli karticu` on
// another, so the act is named here, and not the button.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CardShareMessages } from './card-share.messages'

export const MESSAGES = registerCatalog('i18n:card-share.hr', {
  shared: 'Podijeljeno!',
  // Two rows under the quiz's buttons, as in English.
  'downloaded-link-copied':
    'Spremljeno, a poveznica je kopirana. Zalijepi je uz\u00a0sliku.',
  linkNotCopied: 'Slika je spremljena. Poveznicu kopiraj\u00a0zasebno.',
  downloaded: 'Slika je spremljena. Objavi je gdje\u00a0želiš.',
  copied: 'Kopirano u međuspremnik!',
  unsupported: 'Slika se ovdje ne može kopirati. Podijeli\u00a0je.',
  failed: 'Slika se nije kopirala. Umjesto toga je\u00a0podijeli.',
} satisfies Translation<CardShareMessages>)
