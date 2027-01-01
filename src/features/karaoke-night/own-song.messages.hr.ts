// ============================================================
// The first song of one's own on Karaoke Night, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { OwnSongMessages } from './own-song.messages'

export const MESSAGES = registerCatalog('i18n:own-song.hr', {
  kicker: 'Tvoja pjesma',
  chooseSong: 'Odaberi pjesmu',
  costs: 'Koliko stoji jedna pjesma',
  createAccount: 'Izradi besplatan\u00a0račun',
  serverGift: plural({
    one: '{n}\u00a0pjesma besplatno na našim poslužiteljima, u studijskoj kvaliteti.',
    few: 'Do {n}\u00a0pjesme besplatno na našim poslužiteljima, u studijskoj kvaliteti.',
    other:
      'Do {n}\u00a0pjesama besplatno na našim poslužiteljima, u studijskoj kvaliteti.',
  }),
  freeHere:
    'Besplatno na ovom uređaju. Jednom se preuzima {size}, a zatim je pjesma gotova za otprilike {from} do {to}\u00a0min.',
  onOurServers: 'Razdvajaju je naši poslužitelji, u studijskoj kvaliteti.',
  loading: 'Prvo se preuzima {size}',
  then: 'Zatim se pjesma razdvaja na vokal i matricu: otprilike {from} do {to}\u00a0min.',
  working: 'Pjesma se razdvaja na vokal i matricu.',
  expected: 'Otprilike {from} do {to}\u00a0min',
  left: plural({
    one: 'Još otprilike {n}\u00a0minuta',
    few: 'Još otprilike {n}\u00a0minute',
    other: 'Još otprilike {n}\u00a0minuta',
  }),
  saving: 'Tvoja se pjesma sprema',
  keepOpen: 'Ostavi ovu stranicu otvorenu.',
  starting: 'Tvoja pjesma uskoro kreće',
  percent: 'Gotovo je {percent}',
  mayLeave: 'Možeš napustiti ovu stranicu. Pjesma će te čekati ovdje.',
  cancel: 'Odustani',
  downloadStopped: 'Preuzimanje je stalo. Provjeri vezu pa pokušaj ponovo.',
  downloadUnavailable:
    'Preuzimanje trenutačno nije dostupno. Pokušaj ponovo za nekoliko minuta.',
  notSplitHere:
    'Pjesma se u ovom pregledniku nije mogla razdvojiti. Ponovo učitaj stranicu i pokušaj opet ili je otvori u drugom pregledniku.',
  pageIncomplete:
    'Dio ove stranice nije se učitao. Provjeri vezu pa ponovo učitaj stranicu.',
  notFinished: 'Ova pjesma nije dovršena.',
  startAgain: 'Kreni ispočetka',
  removeIt: 'Ukloni je',
  markMinutes: plural({
    one: '{n}\u00a0min',
    few: '{n}\u00a0min',
    other: '{n}\u00a0min',
  }),
  markLabel: '{name}: {state}. Prikaži.',
} satisfies Translation<OwnSongMessages>)
