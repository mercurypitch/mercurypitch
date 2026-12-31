// ============================================================
// Practice from before the account, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). What
// the app has kept of the practice is `rezultati`. What was counted stands
// behind a colon, so nothing has to agree with it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LocalProgressMessages } from './local-progress.messages'

export const MESSAGES = registerCatalog('i18n:local-progress.hr', {
  title: 'Tvoji raniji rezultati ostali su\u00a0ovdje',
  stayed: select({
    one: 'Ovaj račun je izrađen na drugom uređaju, pa kreće sa svojom poviješću. Sve što je nastalo ovdje i\u00a0dalje je na ovom uređaju i na zaslonu: {progress}.',
    more: 'Ovaj račun je izrađen na drugom uređaju, pa kreće sa svojom poviješću. Sve što je nastalo ovdje i\u00a0dalje je na ovom uređaju i na zaslonu: {progress}.',
  }),
  sessions: plural({
    one: '{n}\u00a0vježbanje',
    few: '{n}\u00a0vježbanja',
    other: '{n}\u00a0vježbanja',
  }),
  days: plural({
    one: '{n}\u00a0dan vježbe „Uspon”',
    few: '{n}\u00a0dana vježbe „Uspon”',
    other: '{n}\u00a0dana vježbe „Uspon”',
  }),
  both: '{sessions} i {days}',
  nothing: 'tvoje dosadašnje vježbanje',
  record:
    'Na samom računu toga zasad nema: tvoj niz, značke, postignuća i\u00a0kalendar vježbanja ostali su uz ono što je spremljeno prije\u00a0prijave.',
  nothingDeleted:
    'Ništa nije izbrisano. Odjavi se i sve je opet tu, točno kako je\u00a0bilo.',
  byHand:
    'Premještanje rezultata na tvoj račun zasad radimo ručno. Piši nam i pobrinut ćemo se za\u00a0to.',
  ok: 'U redu',
  ask: 'Zatraži premještanje',
} satisfies Translation<LocalProgressMessages>)
