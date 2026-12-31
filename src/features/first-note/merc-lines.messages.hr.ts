// ============================================================
// Merc's lines in First note, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Merc speaks English, so each line follows his in its order and its
// thought.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:first-note-merc.hr', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introStop:
    'Pustit ću pjesmu i zaustaviti bend gdje ulazi vokal. Otpjevaj njegov prvi ton.',
  // `Tek tada` is true at Professional too, where the line waits for the
  // note itself.
  introEntry:
    'Kad bend stane, uđi na prvi ton, u bilo kojoj oktavi. Tek tada se pojavi linija.',
  introLine: 'Kad bend stane, otpjevaj prvi ton. Linija ti pokazuje gdje je.',

  // ── After an entry (shown only) ──
  onStraight: 'Točno na tonu. A sad i vokal, zajedno s tobom.',
  onEar: 'Točno na tonu. Poslušaj kako ti se vokal pridružuje.',
  foundThere: 'Evo ga. Sad s tobom ulazi i vokal.',
  foundStart: 'Pronađeno. Poslušaj kako počinje fraza.',
  missedWas: 'Prvi ton je bio {note}. Poslušaj ga, a onda i ulazak vokala.',
  missedListen:
    'Ovaj put ne. Prvi ton je bio {note}. Poslušaj kako vokal ulazi na njega.',
  silentSing: 'Nisam te čuo. Kad bend stane, pjevaj. Prvi ton je bio {note}.',
  songFailed: 'Ta pjesma sad nije krenula. Dodirni mikrofon i pokušaj ponovo.',

  // ── At the result (said aloud) ──
  allOn: 'Svaki ulazak na tonu. Čuješ gdje te pjesma čeka.',
  mostBar: 'Dobar krug. U zadnjem taktu benda često se čuje prvi ton vokala.',
  someHum: 'Pjevuši uz bend, onda uđi kad stane.',
  noneLearning:
    'Ulazak na ton traži vježbu. Na razini Osnovno linija se vidi od početka.',
  bestNew: 'Novi rekord na ovoj razini.',
  silentRun: 'U ovom krugu nisam čuo glas. Dodirni mikrofon kad god želiš.',
} satisfies Translation<FirstNoteMercMessages>)
