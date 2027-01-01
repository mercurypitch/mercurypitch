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
      'Za izdvajanje glasa iz pjesme treba više memorije nego što je iPhone daje web-stranici.',
    iPad: 'Za izdvajanje glasa iz pjesme treba više memorije nego što je iPad daje web-stranici.',
    tablet:
      'Za izdvajanje glasa iz pjesme treba više memorije nego što je iPad daje web-stranici.',
  }),
  whyServers: select({
    phone:
      'Za izdvajanje glasa iz pjesme treba više memorije nego što je iPhone daje web-stranici, pa to rade naši poslužitelji.',
    iPad: 'Za izdvajanje glasa iz pjesme treba više memorije nego što je iPad daje web-stranici, pa to rade naši poslužitelji.',
    tablet:
      'Za izdvajanje glasa iz pjesme treba više memorije nego što je iPad daje web-stranici, pa to rade naši poslužitelji.',
  }),
  ours: plural({
    one: 'Naši poslužitelji to rade za {n}\u00a0kredit.',
    few: 'Naši poslužitelji to rade za {n}\u00a0kredita.',
    other: 'Naši poslužitelji to rade za {n}\u00a0kredita.',
  }),
  oursFrom: plural({
    one: 'Naši poslužitelji to rade od {n}\u00a0kredita.',
    few: 'Naši poslužitelji to rade od {n}\u00a0kredita.',
    other: 'Naši poslužitelji to rade od {n}\u00a0kredita.',
  }),
  oursNoPrice: 'Naši poslužitelji to mogu napraviti.',
  costs: 'Koliko stoji pjesma',
  signIn: 'Prijavi se',
  getCredits: 'Nabavi kredite',
  separate: 'Razdvoji pjesmu',
  computer: 'Na računalu to ova stranica radi besplatno.',
  sendLink: 'Pošalji poveznicu',
  linkCopied: 'Poveznica je kopirana',
  orSing: 'Ili pjevaj odmah.',
  example: 'Pjevaj oglednu pjesmu',
  pickAgain: 'Prijava je uspjela. Odaberi pjesmu ponovno.',
  creditsFirst: 'Prijava je uspjela. Nabavi kredite pa ponovno odaberi pjesmu.',
  notYet: 'Još nije razdvojena',
  remove: 'Ukloni {name}',
} satisfies Translation<SongNeedsServerMessages>)
