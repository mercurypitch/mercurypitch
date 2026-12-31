// ============================================================
// The MIDI song pickers, in Croatian (hr-HR): the song bar, its list and tracks
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// Sing room picks its songs here too, so a song is a `pjesma`, also where the
// Piano opens the list. A track's name stands in quotation marks or after a
// colon, where it needs no ending.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MidiPickerMessages } from './midi-picker.messages'

export const MESSAGES = registerCatalog('i18n:midi-picker.hr', {
  // ── The song bar ──
  chooseSong: 'Odaberi pjesmu ili melodiju',
  // The dock has an eye and a loudspeaker for each track, and no sliders.
  mixerToggle: 'Prikaži ili sakrij trake',
  tracks: 'Trake',
  importTitle: 'Uvezi datoteku MIDI (ili je dovuci na ovaj zaslon)',
  importMidi: 'Uvezi MIDI',

  // ── The track dock: each track's buttons, by their tips ──
  setScored: 'Odaberi „{track}” kao traku koja se boduje',
  scored: 'Ova traka svira i boduje se',
  drumNoScore:
    'Traka s bubnjevima ostaje u pjesmi, ali se u prikazu tonova ne boduje',
  showNotes: 'Prikaži note trake',
  hideNotes: 'Sakrij note trake',
  scoredVisible: 'Traka koja se boduje uvijek se vidi',
  drumHits: 'Udarci bubnjeva ostaju u pjesmi, ali se u prikazu tonova ne vide',
  muteAudio: 'Isključi zvuk trake',
  unmuteAudio: 'Uključi zvuk trake',
  scoredAudio: 'Zvuk trake koja se boduje ne može se isključiti',
  drumPlayback: 'Bubnjevi se u prikazu tonova ne čuju',

  // ── The list of songs ──
  selectSong: 'Odaberi pjesmu',
  close: 'Zatvori',
  imported: 'Uvezene datoteke MIDI',
  library: 'Zbirka',
  songTracks: plural({
    one: '{n}\u00a0traka',
    few: '{n}\u00a0trake',
    other: '{n}\u00a0traka',
  }),
  notes: plural({
    one: '{n}\u00a0nota',
    few: '{n}\u00a0note',
    other: '{n}\u00a0nota',
  }),
  tempo: '{bpm}\u00a0BPM',
  songFacts: '{tracks} · {notes} · {tempo}',
  melodyFacts: '{notes} · {tempo} · {key}',
  chooseTracks: 'Odaberi traku koja se boduje i trake za pratnju',
  // It is gone from the device, so not `Ukloni`.
  removeSong: 'Izbriši uvezenu pjesmu',

  // ── The track picker ──
  chooseTracksFor: 'Odaberi trake: {song}',
  explained: '{word}: {what}',
  // Both in the legend and on each track's two boxes: a verb needs no ending
  // for either place.
  score: 'Boduje se',
  scoreSing: 'traka uz koju pjevaš',
  scorePlay: 'traka uz koju sviraš (note koje padaju)',
  hear: 'Pratnja',
  hearBacking: 'čuje se, ali se ne\u00a0boduje',
  drums: 'Bubnjevi',
  preserved: 'Ostaju',
  trackNotes: plural({
    one: '{instrument} · {n}\u00a0nota',
    few: '{instrument} · {n}\u00a0note',
    other: '{instrument} · {n}\u00a0nota',
  }),
  trackHits: plural({
    one: '{instrument} · {n}\u00a0udarac',
    few: '{instrument} · {n}\u00a0udarca',
    other: '{instrument} · {n}\u00a0udaraca',
  }),
  loadSong: 'Učitaj pjesmu',
} satisfies Translation<MidiPickerMessages>)
