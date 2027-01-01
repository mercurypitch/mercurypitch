// ============================================================
// A song our servers separate, because this device can't,
// in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongNeedsServerMessages } from './song-needs-server.messages'

export const MESSAGES = registerCatalog('i18n:song-needs-server.hr', {
  why: select({
    phone:
      'Za razdvajanje pjesme treba više memorije nego što je iPhone daje web-stranici.',
    iPad: 'Za razdvajanje pjesme treba više memorije nego što je iPad daje web-stranici.',
    tablet:
      'Za razdvajanje pjesme treba više memorije nego što je iPad daje web-stranici.',
  }),
  whyServers: select({
    phone:
      'Za razdvajanje pjesme treba više memorije nego što je iPhone daje web-stranici, pa to rade naši poslužitelji.',
    iPad: 'Za razdvajanje pjesme treba više memorije nego što je iPad daje web-stranici, pa to rade naši poslužitelji.',
    tablet:
      'Za razdvajanje pjesme treba više memorije nego što je iPad daje web-stranici, pa to rade naši poslužitelji.',
  }),
  ours: plural({
    one: 'Naši je poslužitelji razdvajaju za {n}\u00a0kredit.',
    few: 'Naši je poslužitelji razdvajaju za {n}\u00a0kredita.',
    other: 'Naši je poslužitelji razdvajaju za {n}\u00a0kredita.',
  }),
  oursNoPrice: 'Naši je poslužitelji mogu razdvojiti.',
  costs: 'Koliko stoji pjesma',
  signIn: 'Prijavi se',
  getCredits: 'Nabavi kredite',
  separate: 'Razdvoji pjesmu',
  computer: 'Na računalu to ova stranica radi besplatno.',
  sendAddress: 'Pošalji adresu',
  addressCopied: 'Adresa je kopirana',
  example: 'Pjevaj oglednu pjesmu',
  pickAgain: 'Prijava je uspjela. Odaberi pjesmu ponovno.',
  remove: 'Ukloni {name}',
} satisfies Translation<SongNeedsServerMessages>)
