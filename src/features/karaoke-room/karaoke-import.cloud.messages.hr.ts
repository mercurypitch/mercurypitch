// ============================================================
// Import a song, in Croatian (hr-HR): the button, and the sheet that asks
// first
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// The guide quotes two of these buttons, `Uvezi pjesmu` and `Razdvoji`. The
// sheet asks first, so what it will send is said in the future.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongImportMessages } from './karaoke-import.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-import-cloud.hr', {
  // ── The row at the head of the room's songs ──
  importSong: 'Uvezi pjesmu',

  // ── The sheet that asks before a song is sent ──
  separateOne: 'Razdvojiti ovu pjesmu?',
  separateMore: plural({
    one: 'Razdvojiti {n}\u00a0pjesmu?',
    few: 'Razdvojiti {n}\u00a0pjesme?',
    other: 'Razdvojiti {n}\u00a0pjesama?',
  }),
  sends: select({
    one: 'Ova pjesma će se poslati na naš poslužitelj, koji će je razdvojiti na vokal i\u00a0matricu.',
    more: 'Ove pjesme će se poslati na naš poslužitelj, koji će ih razdvojiti na vokal i\u00a0matricu.',
  }),
  keepOpenOne: select({
    halfMinute:
      'Ostavi Mercury Pitch na zaslonu dok se pjesma šalje, oko pola\u00a0minute.',
    minute:
      'Ostavi Mercury Pitch na zaslonu dok se pjesma šalje, oko jedne\u00a0minute.',
  }),
  keepOpenMore: select({
    halfMinute:
      'Ostavi Mercury Pitch na zaslonu dok se pjesme šalju, oko pola\u00a0minute.',
    minute:
      'Ostavi Mercury Pitch na zaslonu dok se pjesme šalju, oko jedne\u00a0minute.',
  }),
  keepOpenMinutes: plural({
    one: 'Ostavi Mercury Pitch na zaslonu dok se pjesme šalju, oko {n}\u00a0minute.',
    few: 'Ostavi Mercury Pitch na zaslonu dok se pjesme šalju, oko {n}\u00a0minute.',
    other:
      'Ostavi Mercury Pitch na zaslonu dok se pjesme šalju, oko {n}\u00a0minuta.',
  }),
  // `Nakon toga` is once it is sent: before that, leaving stops it.
  carriesOn:
    'Nakon toga se razdvajanje nastavlja i kad izađeš iz\u00a0aplikacije.',
  leftOut: 'Izostavljeno: „{title}”. {why}.',
  noneLeft: 'Nije ostalo dovoljno\u00a0pjesama',
  separate: 'Razdvoji',
  cancel: 'Odustani',

  // ── The sheet for a month whose songs are used ──
  usedUp: 'Ovaj mjesec nema više\u00a0pjesama',
  // MONEY.
  stillPlay: select({
    phone:
      'Uvezene pjesme ostaju na ovom telefonu i možeš ih i\u00a0dalje\u00a0pjevati.',
    iPad: 'Uvezene pjesme ostaju na ovom iPadu i možeš ih i\u00a0dalje\u00a0pjevati.',
    tablet:
      'Uvezene pjesme ostaju na ovom tabletu i možeš ih i\u00a0dalje\u00a0pjevati.',
  }),
  ok: 'U redu',
} satisfies Translation<SongImportMessages>)
