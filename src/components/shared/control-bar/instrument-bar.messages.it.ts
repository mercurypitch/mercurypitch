// ============================================================
// The instrument bar, in Italian (it-IT): the controls of Piano and Guitar
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { InstrumentBarMessages } from './instrument-bar.messages'

export const MESSAGES = registerCatalog(
  'i18n:instrument-bar.it',
  {
    // ── The transport ──
    play: 'Riproduci',
    pause: 'Pausa',
    resume: 'Riprendi',
    stop: 'Interrompi',

    // ── How often the song plays, in the Piano bar ──
    playMode: 'Modalità di riproduzione',
    playOnce: 'Una volta',
    repeatLoop: 'In loop',
    repeatCycles: 'Numero di ripetizioni',

    // ── The MIDI keyboard ──
    toggleMidi: 'Collega o scollega la tastiera MIDI',
    connectMidi: 'Collega una tastiera MIDI',
    disconnectMidi: 'Scollega la tastiera MIDI',
    midiDevice: 'Dispositivo di ingresso MIDI',
    noMidiInput: 'Nessun ingresso MIDI',

    // ── What shows on the notes ──
    toggleNoteLabels: 'Mostra o nascondi i nomi delle note',
    togglePlayedNotes: 'Mostra o nascondi le note che suoni',

    // ── The controls behind one more button ──
    // `Più controlli` would also read as no controls left.
    moreControls: 'Altri controlli',
    hideExtraControls: 'Nascondi gli altri controlli',
    bpm: 'BPM',
    bpmSlider: 'Cursore del tempo',
    volume: 'Volume',
    playbackSpeed: 'Velocità di riproduzione',
    zoomOut: 'Riduci',
    zoomIn: 'Ingrandisci',

    // ── A notice ──
    micUnavailable:
      'Il microfono non è disponibile. Controlla che l’accesso sia consentito e che l’ingresso scelto sia\u00a0giusto.',
  } satisfies Translation<InstrumentBarMessages>,
  { sameAsEnglish: ['bpm', 'volume'] },
)
