// ============================================================
// The song picker's status, in Croatian (hr-HR): what became of a song
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md), and
// the song list's are midi-picker.messages.hr.ts's. The thing is the subject
// and the reason stands after a colon, so neither a title nor a phone's own
// English sentence needs an ending.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MidiPickerStatusMessages } from './midi-picker-status.messages'

export const MESSAGES = registerCatalog('i18n:midi-picker-status.hr', {
  selectSong: 'Odaberi pjesmu…',

  // ── A file the player imports ──
  parsing: 'Učitavanje datoteke…',
  noNotes: 'U datoteci MIDI nema nota',
  importFailed: 'Datoteka nije uvezena: {reason}',
  drumsOnly:
    'Uvezeno: {song}. Bubnjevi ostaju u pjesmi, ali se u ovom prikazu ne\u00a0čuju',

  // ── A song is loaded ──
  loaded: plural({
    one: '{song}: boduje se „{track}” ({n}\u00a0nota)',
    few: '{song}: boduje se „{track}” ({n}\u00a0note)',
    other: '{song}: boduje se „{track}” ({n}\u00a0nota)',
  }),
  loadedWithBacking: '{song}: boduje se „{track}” ({notes}) + {backing}',
  scoredNotes: plural({
    one: '{n}\u00a0nota',
    few: '{n}\u00a0note',
    other: '{n}\u00a0nota',
  }),
  backingNotes: plural({
    one: '{n}\u00a0nota pratnje',
    few: '{n}\u00a0note pratnje',
    other: '{n}\u00a0nota pratnje',
  }),

  // ── The track to score ──
  choosePitched: 'Najprije odaberi traku s notama koja će se bodovati',
  drumsNotScored: 'Bubnjevi se u prikazu tonova ne boduju',
  trackNotSaved: 'Izbor trake nije spremljen: {reason}',
} satisfies Translation<MidiPickerStatusMessages>)
