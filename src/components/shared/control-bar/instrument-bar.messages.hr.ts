// ============================================================
// The instrument bar, in Croatian (hr-HR): the controls of Piano and Guitar
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). In
// these rooms it is the player who plays, so `Play` is `Sviraj`. The zoom's
// two buttons say what they change, `prikaz`: the steppers beside a number, on
// the same bar, are `Povećaj` and `Smanji` already.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { InstrumentBarMessages } from './instrument-bar.messages'

export const MESSAGES = registerCatalog(
  'i18n:instrument-bar.hr',
  {
    // ── The transport ──
    play: 'Sviraj',
    pause: 'Pauza',
    resume: 'Nastavi',
    stop: 'Zaustavi',

    // ── How often the song plays, in the Piano bar ──
    playMode: 'Način reprodukcije',
    playOnce: 'Sviraj jednom',
    repeatLoop: 'Ponavljaj',
    repeatCycles: 'Broj ponavljanja',

    // ── The MIDI keyboard ──
    toggleMidi: 'Uključi ili isključi MIDI klavijaturu',
    connectMidi: 'Poveži MIDI klavijaturu',
    disconnectMidi: 'Prekini vezu s MIDI klavijaturom',
    midiDevice: 'Uređaj za MIDI ulaz',
    // A choice in a list: to play with none of them.
    noMidiInput: 'Bez MIDI ulaza',

    // ── What shows on the notes ──
    toggleNoteLabels: 'Prikaži ili sakrij imena tonova',
    togglePlayedNotes: 'Prikaži ili sakrij tonove koje sviraš',

    // ── The controls behind one more button ──
    moreControls: 'Prikaži dodatne kontrole',
    hideExtraControls: 'Sakrij dodatne kontrole',
    bpm: 'BPM',
    bpmSlider: 'Kliznik za tempo',
    volume: 'Glasnoća',
    playbackSpeed: 'Brzina reprodukcije',
    zoomOut: 'Smanji prikaz',
    zoomIn: 'Povećaj prikaz',

    // ── A notice ──
    micUnavailable:
      'Mikrofon se nije uključio. Provjeri je li dopušten u postavkama i je li odabran pravi\u00a0ulaz.',
  } satisfies Translation<InstrumentBarMessages>,
  { sameAsEnglish: ['bpm'] },
)
