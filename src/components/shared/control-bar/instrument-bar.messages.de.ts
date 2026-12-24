// ============================================================
// The instrument bar, in German (de-DE): the controls of Piano and Guitar
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { InstrumentBarMessages } from './instrument-bar.messages'

export const MESSAGES = registerCatalog(
  'i18n:instrument-bar.de',
  {
    // ── The transport ──
    play: 'Abspielen',
    pause: 'Pause',
    resume: 'Fortsetzen',
    stop: 'Stopp',

    // ── How often the song plays, in the Piano bar ──
    playMode: 'Wiedergabemodus',
    playOnce: 'Einmal abspielen',
    repeatLoop: 'Wiederholt abspielen',
    repeatCycles: 'Anzahl der Wiederholungen',

    // ── The MIDI keyboard ──
    toggleMidi: 'MIDI-Keyboard ein- oder ausschalten',
    connectMidi: 'MIDI-Keyboard verbinden',
    disconnectMidi: 'Verbindung zum MIDI-Keyboard trennen',
    midiDevice: 'Gerät für den MIDI-Eingang',
    noMidiInput: 'Kein MIDI-Eingang',

    // ── What shows on the notes ──
    toggleNoteLabels: 'Notennamen ein- oder ausblenden',
    togglePlayedNotes: 'Deine gespielten Töne ein- oder ausblenden',

    // ── The controls behind one more button ──
    moreControls: 'Weitere Regler einblenden',
    hideExtraControls: 'Weitere Regler ausblenden',
    bpm: 'BPM',
    bpmSlider: 'Schieberegler für BPM',
    volume: 'Lautstärke',
    playbackSpeed: 'Geschwindigkeit der Wiedergabe',
    zoomOut: 'Verkleinern',
    zoomIn: 'Vergrößern',

    // ── A notice ──
    micUnavailable:
      'Das Mikrofon ist nicht verfügbar. Prüfe, ob der Zugriff erlaubt ist und welcher Eingang gewählt ist.',
  } satisfies Translation<InstrumentBarMessages>,
  { sameAsEnglish: ['pause', 'bpm'] },
)
