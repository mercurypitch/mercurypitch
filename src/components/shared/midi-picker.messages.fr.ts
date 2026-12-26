// ============================================================
// The MIDI song pickers, in French (fr-FR): the song bar, its list and tracks
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// Sing room picks its songs here too, so a song is `la chanson`, as the
// glossary has it for this list, also where the Piano opens it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MidiPickerMessages } from './midi-picker.messages'

export const MESSAGES = registerCatalog(
  'i18n:midi-picker.fr',
  {
    // ── The song bar ──
    chooseSong: 'Choisir une chanson ou une mélodie',
    // The dock has an eye and a loudspeaker for each track, and no volumes.
    mixerToggle: 'Afficher ou masquer les pistes',
    tracks: 'Pistes',
    importTitle: 'Importer un fichier MIDI (ou en déposer un sur cet écran)',
    importMidi: 'Importer un MIDI',

    // ── The track dock: each track's buttons, by their tips ──
    setScored: 'Choisir «\u00a0{track}\u00a0» comme piste évaluée',
    scored: 'Piste évaluée en ce moment',
    drumNoScore:
      'La piste de batterie est conservée, mais la vue des notes ne peut pas l’évaluer',
    showNotes: 'Afficher les notes de la piste',
    hideNotes: 'Masquer les notes de la piste',
    scoredVisible: 'La piste évaluée reste affichée',
    drumHits:
      'Les frappes de la batterie sont conservées, mais la vue des notes ne les affiche pas',
    muteAudio: 'Couper le son de la piste',
    unmuteAudio: 'Rétablir le son de la piste',
    scoredAudio: 'Le son de la piste évaluée ne peut pas être coupé',
    drumPlayback: 'La vue des notes ne peut pas jouer la batterie',

    // ── The list of songs ──
    selectSong: 'Choisis une chanson',
    close: 'Fermer',
    imported: 'MIDI importés',
    library: 'Bibliothèque',
    songTracks: plural({
      one: '{n}\u00a0piste',
      many: '{n} de pistes',
      other: '{n}\u00a0pistes',
    }),
    notes: plural({
      one: '{n}\u00a0note',
      many: '{n} de notes',
      other: '{n}\u00a0notes',
    }),
    tempo: '{bpm}\u00a0BPM',
    songFacts: '{tracks} · {notes} · {tempo}',
    melodyFacts: '{notes} · {tempo} · {key}',
    chooseTracks: 'Choisir la piste évaluée et celles à entendre',
    removeSong: 'Supprimer la chanson importée',

    // ── The track picker ──
    chooseTracksFor: 'Choisis les pistes\u00a0: {song}',
    explained: '{word}\u00a0: {what}',
    // The word on the switch. The track itself is `la piste évaluée`.
    score: 'Score',
    scoreSing: 'la piste que tu chantes',
    scorePlay: 'la piste que tu joues (les notes qui tombent)',
    hear: 'Entendre',
    hearBacking: 'jouée en accompagnement',
    drums: 'Batterie',
    preserved: 'Conservée',
    trackNotes: plural({
      one: '{instrument} · {n}\u00a0note',
      many: '{instrument} · {n} de notes',
      other: '{instrument} · {n}\u00a0notes',
    }),
    trackHits: plural({
      one: '{instrument} · {n}\u00a0frappe',
      many: '{instrument} · {n} de frappes',
      other: '{instrument} · {n}\u00a0frappes',
    }),
    loadSong: 'Charger la chanson',
  } satisfies Translation<MidiPickerMessages>,
  { sameAsEnglish: ['score'] },
)
