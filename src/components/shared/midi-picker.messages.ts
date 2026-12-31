// ============================================================
// The MIDI song pickers, the messages: the song bar, its list and tracks
// ============================================================
//
// TRANSLATOR NOTE. The Piano and Guitar rooms play a song from a MIDI file
// the player imported, or a melody from the app's library. Along the top
// is the song bar: the song's name, a timeline, a Tracks chip that opens
// the track dock, and an Import MIDI chip. The song's name opens a list of
// songs; a song with several tracks opens a track picker.
//
//   MIDI         the file format, kept as it is
//   a track      one instrument's part in a MIDI song
//   to score     to follow a track and light up or mark its notes as the
//                player plays them; the scored track is that track
//   to hear      to play a track as backing audio, not scored
//   preserved    a drum track kept in the song, though the room can neither
//                score nor play it
//   a hit        one stroke on a drum, as a note is to a pitched track
//   BPM          beats per minute, the song's tempo, kept as it is
//
// The two chips on the song bar show their words on a wide screen only; a
// phone shows their symbols, so keep the words short.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The song bar ──
  // The song's name, a button: its tip.
  chooseSong: 'Choose a song or melody',
  // The Tracks chip: its tip, and its word, beside the number of tracks.
  mixerToggle: 'Show or hide the track mixer',
  tracks: 'Tracks',
  // The Import MIDI chip: its tip, and its word.
  importTitle: 'Import a MIDI file (or drop one on the canvas)',
  importMidi: 'Import MIDI',

  // ── The track dock: each track's buttons, by their tips ──
  // A track's name, a button that makes it the scored track. `{track}` is
  // the track's name.
  setScored: 'Set "{track}" as scored track',
  scored: 'Currently playing/scored',
  drumNoScore: 'Drum track preserved; this pitch view cannot score it',
  // The eye: whether the track's notes show.
  showNotes: 'Show track notes',
  hideNotes: 'Hide track notes',
  scoredVisible: 'Scored track is always visible',
  drumHits: 'Drum hits preserved; this pitch view does not show them',
  // The speaker: whether the track plays.
  muteAudio: 'Mute track audio',
  unmuteAudio: 'Unmute track audio',
  scoredAudio: 'Scored track audio cannot be muted',
  drumPlayback: 'Drum playback is not available in this pitch view',

  // ── The list of songs ──
  selectSong: 'Select a Song',
  // The cross in the corner of the list, and of the track picker: its name.
  close: 'Close',
  // The songs the player imported, then the app's library.
  imported: 'Imported MIDI',
  library: 'Library',
  // Under an imported song: its tracks, its notes and its tempo, as
  // `songFacts` puts them together.
  songTracks: plural({ one: '{n} track', other: '{n} tracks' }),
  notes: plural({ one: '{n} note', other: '{n} notes' }),
  tempo: '{bpm} BPM',
  songFacts: '{tracks} · {notes} · {tempo}',
  // Under a melody of the library: its notes, its tempo and its key, a
  // note name such as "C" or "F#", kept as it is.
  melodyFacts: '{notes} · {tempo} · {key}',
  // An imported song's Tracks button: its tip.
  chooseTracks: 'Choose tracks to score / hear',
  // The button that removes an imported song: its tip.
  removeSong: 'Remove imported song',

  // ── The track picker ──
  // `{song}` is the song's name.
  chooseTracksFor: 'Choose Tracks: {song}',
  // The legend over the tracks, each word in bold before what it means:
  // "Score: the track you sing against". `{word}` is Score or Hear, and
  // `{what}` its line below.
  explained: '{word}: {what}',
  score: 'Score',
  scoreSing: 'the track you sing against',
  scorePlay: 'the track you play against (falling notes)',
  hear: 'Hear',
  hearBacking: 'played as backing audio',
  // A drum track's two boxes, in place of Score and Hear.
  drums: 'Drums',
  preserved: 'Preserved',
  // Under a track's name: `{instrument}` is its instrument's name and `{n}`
  // its notes, or a drum track's hits.
  trackNotes: plural({
    one: '{instrument} · {n} note',
    other: '{instrument} · {n} notes',
  }),
  trackHits: plural({
    one: '{instrument} · {n} hit',
    other: '{instrument} · {n} hits',
  }),
  loadSong: 'Load Song',
} as const

export type MidiPickerMessages = typeof EN

export const MIDI_PICKER = /* @__PURE__ */ defineCopy('i18n:midi-picker', EN, {
  es: () => import('./midi-picker.messages.es'),
  de: () => import('./midi-picker.messages.de'),
  fr: () => import('./midi-picker.messages.fr'),
  it: () => import('./midi-picker.messages.it'),
  hr: () => import('./midi-picker.messages.hr'),
})
