// ============================================================
// One song, in Croatian (hr-HR)
// ============================================================
//
// The rooms' names stay English, as everywhere (docs/i18n/glossary-hr.md,
// section 2). The song's singer is `vokal`, which has no gender, and a note
// in tune is `čist ton`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { OneSongMessages } from './one-song.messages'

export const MESSAGES = registerCatalog('i18n:one-song.hr', {
  label: 'Jedna pjesma, iz sobe u\u00a0sobu',

  // ── The bar at the top ──
  soundOn: 'Uključi zvuk',
  soundOff: 'Isključi zvuk',
  rooms: 'Sobe',
  tab: select({
    sing: 'Pjevanje',
    karaoke: 'Karaoke',
    piano: 'Klavir',
    guitar: 'Gitara',
    drums: 'Bubnjevi',
    party: 'Zabava',
  }),

  // ── A room ──
  room: select({
    sing: 'Pjevanje',
    karaoke: 'Karaoke Night',
    piano: 'Piano Night',
    guitar: 'Guitar Night',
    drums: 'Drum Night',
    party: 'Karaoke Party',
  }),
  free: 'Besplatno',
  title: select({
    sing: 'Jedna riječ: oh.',
    karaoke: 'Utišaj vokal.',
    piano: 'Dodirni i\u00a0sviraj.',
    guitar: 'Povuci žice.',
    drums: 'Zabubnjaj.',
    party: 'A\u00a0sada svi.',
  }),
  karaokeDone: 'Sad je pozornica tvoja.',
  instruments: 'Što sviraš',
  toInstruments: 'Klavir, gitara ili bubnjevi',
  toHome: 'Na početnu',
  afterCookies: 'Odgovori na pitanje o kolačićima i pjesma počinje.',

  // ── Sing ──
  turnOn: 'Uključi mikrofon',
  opening: 'Čekam mikrofon',
  listening: 'Pjevaj. Merc sluša.',
  turnOff: 'Isključi mikrofon',
  off: 'Isključi',
  example: 'Poslušaj primjer',
  endExample: 'Zaustavi primjer',
  exampleNote: 'Ovo je primjer glasa.',
  micRefused: 'Mikrofon je ostao isključen. Poslušaj primjer.',
  micTaken: 'Mikrofon koristi druga kartica. Prvo nju zatvori.',
  micSilent: 'Tvoj mikrofon ne daje zvuk. Je li utišan?',
  heard: 'Merc te čuje',
  notes: plural({
    one: '{n}\u00a0čist ton',
    few: '{n}\u00a0čista tona',
    other: '{n}\u00a0čistih tonova',
  }),
  ringSwitch: 'Nema zvuka? Uključi zvuk na iPhoneu.',

  // ── Karaoke Night ──
  singer: 'Vokal',
  singerVolume: 'Glasnoća vokala',

  // ── Piano, guitar, drums ──
  surface: select({
    piano: 'Odsviraj sljedeći ton',
    guitar: 'Odsviraj akord',
    drums: 'Udari u\u00a0bas-bubanj',
  }),
  timing: select({
    on: 'U\u00a0ritmu',
    bitEarly: 'Malo prerano',
    early: 'Prerano',
    bitLate: 'Malo prekasno',
    late: 'Prekasno',
  }),

  // ── Karaoke Party ──
  song: 'Jedna riječ',
  scan: 'Ovako dolaze drugi',
  guests: 'Gosti za primjer',
  cheer: '{name} navija',
} satisfies Translation<OneSongMessages>)
