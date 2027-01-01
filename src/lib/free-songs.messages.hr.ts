// ============================================================
// Free songs: what an account with credits is told, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { FreeSongsMessages } from './free-songs.messages'

export const MESSAGES = registerCatalog('i18n:free-songs.hr', {
  waiting: select({
    '1': 'Čeka te jedna besplatna pjesma',
    '2': 'Čekaju te dvije besplatne pjesme',
    '3': 'Čekaju te tri besplatne pjesme',
    '4': 'Čekaju te četiri besplatne pjesme',
    '5': 'Čeka te pet besplatnih pjesama',
    '6': 'Čeka te šest besplatnih pjesama',
    '7': 'Čeka te sedam besplatnih pjesama',
    '8': 'Čeka te osam besplatnih pjesama',
    '9': 'Čeka te devet besplatnih pjesama',
    '10': 'Čeka te deset besplatnih pjesama',
  }),
  waitingMany: plural({
    one: 'Čeka te {n}\u00a0besplatna pjesma',
    few: 'Čekaju te {n}\u00a0besplatne pjesme',
    other: 'Čeka te {n}\u00a0besplatnih pjesama',
  }),
  ownSongs: 'Pjevaj svoje pjesme',
  addSong: 'Dodaj pjesmu',
  noThanks: 'Ne, hvala',
} satisfies Translation<FreeSongsMessages>)
