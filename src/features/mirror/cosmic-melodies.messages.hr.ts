// ============================================================
// Sing the Universe, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md,
// section 4.9). `Svemir` is lowercase, and Orion, Perseus and the stars have
// the names of a Croatian star atlas. The note keeps the app's name, `B♭`,
// which Croatian musicians call B (section 5). A year is an ordinal and has its
// full stop, `2003.`

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CosmicMessages } from './cosmic-melodies.messages'

export const MESSAGES = registerCatalog('i18n:cosmic.hr', {
  // ── The three to pick from ──
  title: 'Otpjevaj svemir',
  lede: 'Kratke melodije nastale iz stvarnih podataka o\u00a0svemiru, prilagođene tvom rasponu. Poslušaj pa\u00a0otpjevaj.',
  melody: select({
    orion: 'Izlazak Oriona',
    'pulsar-clock': 'Pulsarski sat',
    perseus: 'Perzejev ton',
  }),
  blurb: select({
    orion:
      'Orionov pojas i\u00a0ramena, otpjevani prema deklinaciji: jedan poluton za svaki stupanj\u00a0neba.',
    'pulsar-clock':
      'Pet poznatih pulsara: frekvencija vrtnje svakog od njih, pomaknuta za cijele oktave u\u00a0tvoj\u00a0raspon.',
    perseus:
      'Najdublji ton opažen u\u00a0svemiru: crna rupa u\u00a0skupu galaktika Perzej pjevuši ton\u00a0B♭. Drži\u00a0ga, 57\u00a0oktava\u00a0više.',
  }),
  source: select({
    orion: 'Položaji zvijezda: ESA Gaia\u00a0/\u00a0Hipparcos',
    'pulsar-clock': 'Brzine vrtnje: katalog pulsara\u00a0ATNF',
    perseus: 'Rendgenski teleskop Chandra, NASA\u00a0(2003.)',
  }),
  back: select({
    results: 'Natrag na rezultate',
    mirror: 'Natrag na stranicu Voice\u00a0Mirror',
  }),
  noMic:
    'Mikrofon se nije uključio. Provjeri je li pristup mikrofonu dopušten u\u00a0pregledniku pa pokušaj\u00a0ponovo.',

  // ── Singing one ──
  noteOf: 'Ton {n} od\u00a0{all}: {note} (u\u00a0bilo kojoj\u00a0oktavi)',

  // ── The score ──
  share: 'Podijeli',
  copyHint: 'Kopiraj sliku kartice u\u00a0međuspremnik',
  another: 'Otpjevaj još\u00a0jednu',
  done: 'Gotovo',
} satisfies Translation<CosmicMessages>)
