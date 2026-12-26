// ============================================================
// The MIDI song pickers, in Spanish (es-ES): the song bar and its tracks
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). To
// score a track is `puntuar`; the scored track, `la pista que se puntúa`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MidiPickerMessages } from './midi-picker.messages'

export const MESSAGES = registerCatalog('i18n:midi-picker.es', {
  // ── The song bar ──
  chooseSong: 'Elegir una canción o una melodía',
  mixerToggle: 'Mostrar u ocultar el mezclador de pistas',
  tracks: 'Pistas',
  importTitle: 'Importar un archivo MIDI (o arrástralo a esta pantalla)',
  importMidi: 'Importar MIDI',

  // ── The track dock: each track's buttons, by their tips ──
  setScored: 'Puntuar la pista «{track}»',
  scored: 'La pista que suena y se puntúa ahora',
  drumNoScore:
    'La pista de batería se conserva; esta vista de tono no puede puntuarla',
  showNotes: 'Mostrar las notas de la pista',
  hideNotes: 'Ocultar las notas de la pista',
  scoredVisible: 'La pista que se puntúa se ve siempre',
  drumHits:
    'Los golpes de batería se conservan; esta vista de tono no los muestra',
  muteAudio: 'Silenciar la pista',
  unmuteAudio: 'Volver a oír la pista',
  scoredAudio: 'La pista que se puntúa no se puede silenciar',
  drumPlayback: 'La batería no se puede reproducir en esta vista de tono',

  // ── The list of songs ──
  selectSong: 'Elige una canción',
  close: 'Cerrar',
  imported: 'MIDI importados',
  library: 'Biblioteca',
  songTracks: plural({
    one: '{n} pista',
    many: '{n} de pistas',
    other: '{n} pistas',
  }),
  notes: plural({ one: '{n} nota', many: '{n} de notas', other: '{n} notas' }),
  tempo: '{bpm}\u00a0BPM',
  songFacts: '{tracks} · {notes} · {tempo}',
  melodyFacts: '{notes} · {tempo} · {key}',
  chooseTracks: 'Elegir qué pistas puntuar y cuáles oír',
  removeSong: 'Eliminar la canción importada',

  // ── The track picker ──
  chooseTracksFor: 'Elige las pistas: {song}',
  explained: '{word}: {what}',
  score: 'Puntuar',
  scoreSing: 'la pista con la que cantas',
  scorePlay: 'la pista con la que tocas (las notas que caen)',
  hear: 'Oír',
  hearBacking: 'suena como acompañamiento',
  drums: 'Batería',
  preserved: 'Conservada',
  trackNotes: plural({
    one: '{instrument} · {n} nota',
    many: '{instrument} · {n} de notas',
    other: '{instrument} · {n} notas',
  }),
  trackHits: plural({
    one: '{instrument} · {n} golpe',
    many: '{instrument} · {n} de golpes',
    other: '{instrument} · {n} golpes',
  }),
  loadSong: 'Cargar canción',
} satisfies Translation<MidiPickerMessages>)
