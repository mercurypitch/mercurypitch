// ============================================================
// The Piano's and the Guitar's control bars, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A button that switches a thing on and off is named by both: `Activar o
// desactivar`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { InstrumentBarMessages } from './instrument-bar.messages'

export const MESSAGES = registerCatalog(
  'i18n:instrument-bar.es',
  {
    // ── The transport ──
    play: 'Reproducir',
    pause: 'Pausar',
    resume: 'Reanudar',
    stop: 'Parar',

    // ── How often the song plays, in the Piano bar ──
    playMode: 'Modo de reproducción',
    playOnce: 'Reproducir una vez',
    repeatLoop: 'Repetir en bucle',
    repeatCycles: 'Número de repeticiones',

    // ── The MIDI keyboard ──
    toggleMidi: 'Conectar o desconectar el teclado MIDI',
    connectMidi: 'Conectar un teclado MIDI',
    disconnectMidi: 'Desconectar el teclado MIDI',
    midiDevice: 'Dispositivo de entrada MIDI',
    noMidiInput: 'Sin entrada MIDI',

    // ── What shows on the notes ──
    toggleNoteLabels: 'Mostrar u ocultar los nombres de las notas',
    togglePlayedNotes: 'Mostrar u ocultar las notas que tocas',

    // ── The controls behind one more button ──
    moreControls: 'Más controles',
    hideExtraControls: 'Ocultar los controles adicionales',
    bpm: 'BPM',
    bpmSlider: 'Control deslizante de BPM',
    volume: 'Volumen',
    playbackSpeed: 'Velocidad de reproducción',
    zoomOut: 'Alejar',
    zoomIn: 'Acercar',

    // ── A notice ──
    micUnavailable:
      'Micrófono no disponible. Comprueba los permisos o el dispositivo de entrada elegido.',
  } satisfies Translation<InstrumentBarMessages>,
  { sameAsEnglish: ['bpm'] },
)
