// ============================================================
// Two tabs of the website and one library, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Kartica` alone may be any card, so the headings say `kartica preglednika`.
// The second heading names the other tab, and `ondje` is that tab. What the
// older version holds is said by what it stops, `ažuriranje tvoje zbirke`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DatabaseLifecycleMessages } from './database-lifecycle.messages'

export const MESSAGES = registerCatalog('i18n:database-lifecycle.hr', {
  outOfDate: 'Ova kartica preglednika nije ažurna.',
  outOfDateText:
    'Druga kartica je ažurirala Mercury Pitch dok je ova bila otvorena. Učitaj stranicu ponovo i nastavi. Ništa nije\u00a0izgubljeno.',
  reload: 'Učitaj ponovo',
  waiting: 'Ova kartica preglednika čeka drugu.',
  waitingText:
    'Ondje je i dalje otvorena starija verzija aplikacije Mercury Pitch i blokira ažuriranje tvoje zbirke. Zatvori ostale kartice i ažuriranje će se nastaviti. Ništa nije\u00a0izgubljeno.',
} satisfies Translation<DatabaseLifecycleMessages>)
