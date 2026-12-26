// ============================================================
// The instrument bar, in French (fr-FR): the controls of Piano and Guitar
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { InstrumentBarMessages } from './instrument-bar.messages'

export const MESSAGES = registerCatalog(
  'i18n:instrument-bar.fr',
  {
    // ── The transport ──
    play: 'Lecture',
    pause: 'Pause',
    resume: 'Reprendre',
    stop: 'Arrêter',

    // ── How often the song plays, in the Piano bar ──
    playMode: 'Mode de lecture',
    playOnce: 'Une fois',
    repeatLoop: 'En boucle',
    repeatCycles: 'Nombre de passages',

    // ── The MIDI keyboard ──
    toggleMidi: 'Connecter ou déconnecter le clavier MIDI',
    connectMidi: 'Connecter un clavier MIDI',
    disconnectMidi: 'Déconnecter le clavier MIDI',
    midiDevice: 'Appareil d’entrée MIDI',
    noMidiInput: 'Aucune entrée MIDI',

    // ── What shows on the notes ──
    toggleNoteLabels: 'Afficher ou masquer le nom des notes',
    togglePlayedNotes: 'Afficher ou masquer les notes que tu joues',

    // ── The controls behind one more button ──
    // `Plus de commandes` would also read as no controls left.
    moreControls: 'Autres commandes',
    hideExtraControls: 'Masquer les autres commandes',
    bpm: 'BPM',
    bpmSlider: 'Curseur du tempo',
    volume: 'Volume',
    playbackSpeed: 'Vitesse de lecture',
    zoomOut: 'Zoom arrière',
    zoomIn: 'Zoom avant',

    // ── A notice ──
    micUnavailable:
      'Le micro est indisponible. Vérifie les autorisations ou l’entrée\u00a0choisie.',
  } satisfies Translation<InstrumentBarMessages>,
  { sameAsEnglish: ['pause', 'bpm', 'volume'] },
)
