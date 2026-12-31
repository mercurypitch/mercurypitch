// ============================================================
// First note's "?", in Croatian (hr-HR): what the room is, and where a song stops
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The singer on the recording is `vokal`, in both parts of the sheet.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteHelpMessages } from './first-note-help.messages'

export const MESSAGES = registerCatalog('i18n:first-note-help.hr', {
  title: 'Kako radi „Prvi\u00a0ton”',
  lead: 'Uđi na prvi ton vokala: vodi te samo\u00a0bend.',
  close: 'Zatvori',
  // A round, in the order it goes.
  roundBand: 'Bend svira pjesmu bez\u00a0vokala.',
  roundStop: 'Bend broji zadnje dobe i staje gdje ulazi\u00a0vokal.',
  roundSing: 'Otpjevaj prvi ton vokala. Vrijedi svaka\u00a0oktava.',
  roundHold: 'Drži ga dok ne uđe u svjetlo, pa se pjesma\u00a0nastavlja.',
  needsTitle: 'Gdje pjesma može\u00a0stati',
  needsLead:
    '„Prvi ton” preslušava svaku pjesmu i traži mjesta gdje bend može stati, a ti otpjevati sljedeći ton. Na svakom mjestu treba\u00a0biti:',
  pauseName: 'Pauza prije\u00a0fraze',
  pauseLine:
    'Bend nakratko svira sam, najmanje 1,6\u00a0s, da čuješ gdje si u\u00a0pjesmi.',
  clearName: 'Jasan prvi\u00a0ton',
  // Verbs with `vokal` in front: alone, `reži` is also "cut".
  clearLine: 'Vokal ga uhvati odmah: ne klizi do njega i nije\u00a0hrapav.',
  sureName: 'Ton u koji smo\u00a0sigurni',
  sureLine:
    'Dva načina slušanja vokala daju isti ton, čisto je otpjevan i blizu je ostalih tonova\u00a0pjesme.',
  // `{n}` is the places a song needs, two.
  few: plural({
    one: 'Pjesma treba najmanje {n}\u00a0takvo mjesto. Ako se fraze nižu gotovo bez pauza, aplikacija provjerava i kraće pauze, od najmanje 0,6\u00a0s, tamo gdje u sinkroniziranom tekstu počinje redak. Ako je mjesta i dalje premalo, pjesma se preskače, a gumb „i” uz nju, pod „Pjesme”, kaže\u00a0zašto.',
    few: 'Pjesma treba najmanje {n}\u00a0takva mjesta. Ako se fraze nižu gotovo bez pauza, aplikacija provjerava i kraće pauze, od najmanje 0,6\u00a0s, tamo gdje u sinkroniziranom tekstu počinje redak. Ako je mjesta i dalje premalo, pjesma se preskače, a gumb „i” uz nju, pod „Pjesme”, kaže\u00a0zašto.',
    other:
      'Pjesma treba najmanje {n}\u00a0takvih mjesta. Ako se fraze nižu gotovo bez pauza, aplikacija provjerava i kraće pauze, od najmanje 0,6\u00a0s, tamo gdje u sinkroniziranom tekstu počinje redak. Ako je mjesta i dalje premalo, pjesma se preskače, a gumb „i” uz nju, pod „Pjesme”, kaže\u00a0zašto.',
  }),
} satisfies Translation<FirstNoteHelpMessages>)
