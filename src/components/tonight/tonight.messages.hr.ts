// ============================================================
// The plus on the karaoke stage, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { TonightMessages } from './tonight.messages'

export const MESSAGES = registerCatalog('i18n:tonight.hr', {
  add: 'Dodaj pjesmu',
  close: 'Zatvori',
  sheet: 'Dodaj pjesmu i vodi večer',
  addTab: 'Dodaj pjesmu',
  nextTab: 'Slijedi',
  find: 'Traži pjesmu',
  noMatch: 'Nema pjesme s tim\u00a0nazivom',
  gone: 'Te pjesme ovdje više\u00a0nema',
  noSongs: 'Ovdje još nema pjesama. Vrati se i dodaj\u00a0neku.',
  playlists: 'Tvoje playliste',
  inList: 'Na popisu',
  onStage: 'Na pozornici',
  empty: 'Poslije ove još nema\u00a0ničega',
  next: 'Sljedeća pjesma',
  back: 'Natrag',
  who: 'Tko pjeva?',
  name: 'Ime',
  addToList: 'Dodaj na popis',
  singNow: 'Otpjevaj odmah',
  moveUp: 'Pomakni gore',
  takeOff: 'Ukloni s popisa',
  lastSong: 'To je bila zadnja\u00a0pjesma',
  endList: 'Završi popis',
  leaveTitle: 'Završiti popis?',
  stillWaiting: plural({
    one: '{n} pjesma još čeka.',
    few: '{n} pjesme još čekaju.',
    other: '{n} pjesama još čeka.',
  }),
  stay: 'Nastavi pjevati',
} satisfies Translation<TonightMessages>)
