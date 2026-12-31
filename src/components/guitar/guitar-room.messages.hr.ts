// ============================================================
// The Guitar room, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A tab
// is a `tabulatura`, a part of it a `traka`, and a song a `skladba`. The names
// out of a file take no ending, so they stand after a colon or, in quotation
// marks, behind their own noun.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarRoomMessages } from './guitar-room.messages'

export const MESSAGES = registerCatalog('i18n:guitar-room.hr', {
  // ── The song bar's own controls ──
  optionsName: 'Opcije gitare',
  optionsTip: 'Zvuk, prikaz, uvoz i uređaji',
  sound: 'Zvuk',
  soundName: 'Zvuk instrumenta',
  sounds: select({
    'guitar-acoustic': 'Akustična',
    'guitar-electric': 'Električna',
    bass: 'Bas',
  }),
  view: 'Prikaz',
  viewName: 'Prikaz hvataljke',
  views: select({
    interactive: 'Hvataljka',
    hero: 'Vježbanje',
    '3d': '3D',
  }),
  more: 'Više',
  // They stand beside `Uvezi MIDI` and its tip (midi-picker.messages.hr.ts),
  // and say the same.
  importGp: 'Uvezi GP',
  importGpTip:
    'Uvezi tabulaturu Guitar\u00a0Pro (ili je dovuci na ovaj zaslon)',
  gpTab: 'Tabulatura Guitar\u00a0Pro',
  import: 'Uvezi',
  devices: 'Uređaji',
  devicesTip: 'Uređaji za ulaz i izlaz zvuka',
  audioDevices: 'Uređaji za zvuk',
  open: 'Otvori',

  // ── The line under the song bar, for a Guitar Pro file ──
  loading: 'Učitavanje datoteke „{file}”…',
  loaded: 'Učitano: {song} ({pitched})',
  loadedWithDrums: 'Učitano: {song} ({pitched}; {drums})',
  pitchedParts: plural({
    one: '{n}\u00a0traka s notama',
    few: '{n}\u00a0trake s notama',
    other: '{n}\u00a0traka s notama',
  }),
  drumParts: plural({
    one: '{n}\u00a0traka s bubnjevima ostaje u skladbi',
    few: '{n}\u00a0trake s bubnjevima ostaju u skladbi',
    other: '{n}\u00a0traka s bubnjevima ostaje u skladbi',
  }),
  noTracks: 'U ovoj tabulaturi nema nijedne trake za sviranje.',
  failedBecause: 'Tabulatura se nije učitala: {reason}',
  failed: 'Tabulatura se nije učitala',
  pickedOther:
    'Ova datoteka nije tabulatura. Otvori datoteku Guitar\u00a0Pro ili MIDI (.mid).',

  // ── A file dragged onto the view ──
  dropToLoad: 'Dovuci datoteku MIDI ili Guitar\u00a0Pro ovamo',
  dropOther: 'Ovamo dovuci datoteku MIDI (.mid) ili Guitar\u00a0Pro.',

  // ── The two buttons under a finished run's score ──
  playAgain: 'Ponovi krug',
  close: 'Zatvori',

  // ── Drawn over the strings in the Practice view ──
  timing: select({
    perfect: 'SAVRŠENO',
    great: 'IZVRSNO',
    good: 'DOBRO',
    miss: 'PROMAŠAJ',
  }),
  getReady: 'PRIPREMI SE',
  paused: 'PAUZIRANO',
  finished: 'DOVRŠENO',
  score: 'Bodovi {score}',
} satisfies Translation<GuitarRoomMessages>)
