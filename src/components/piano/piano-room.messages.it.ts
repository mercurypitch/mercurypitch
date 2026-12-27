// ============================================================
// The Piano room, in Italian (it-IT): the page, its canvas and its options
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// options say what the Sing room's say (sing-options.messages.it.ts), and the
// song list's words are midi-picker.messages.it.ts's. A song is `il brano`
// here, and `la canzone` in that list, which the Sing room shares.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PianoRoomMessages } from './piano-room.messages'

export const MESSAGES = registerCatalog(
  'i18n:piano-room.it',
  {
    // ── The two chips over the notes, on a phone ──
    tempoChip: '{bpm}\u00a0BPM · {zoom}%',
    tempoChipName: 'Opzioni di tempo e riproduzione',
    chooseSong: 'Scegli un brano',
    pickSong: 'Scegli un brano',

    // ── The buttons under the notes, on a phone ──
    startMic: 'Accendi il microfono',
    singNotes: 'Canta le note',
    stopMic: 'Spegni il microfono',
    labels: 'Nomi',
    options: 'Opzioni di allenamento',

    // ── The options sheet: headings, and rows with a control on the right ──
    playback: 'Riproduzione',
    tempo: 'Tempo {bpm}\u00a0BPM',
    speed: 'Velocità',
    playMode: 'Modalità',
    once: 'Una volta',
    repeat: 'In loop',
    cycles: 'Ripetizioni ({cycle}/{cycles})',
    // Each press takes one off, or adds one.
    fewerCycles: 'Una ripetizione in meno',
    moreCycles: 'Una ripetizione in più',
    volume: 'Volume {volume}%',
    display: 'Vista',
    noteLabels: 'Nomi delle note',
    zoom: 'Ingrandimento {zoom}%',
    input: 'Ingresso',
    midiKeyboard: 'Tastiera MIDI',
    midiInput: 'Ingresso MIDI',

    // ── The track picker, opened from the phone ──
    scoreHint: 'la traccia che suoni',

    // ── The page on a wider screen ──
    guide: 'Guida al piano',
    dropMidi: 'Trascina qui il file MIDI per aprirlo',
    dropNotMidi: 'Trascina qui un file .mid o .midi per\u00a0aprirlo.',
    preparingNotation: 'Preparazione dello spartito…',

    // ── Drawn over the falling notes ──
    selectSong: 'Scegli un brano per esercitarti',
    score: 'Punti {score}',
    combo: 'Combo ×{combo}!',
    // The notes that went by, counted: `Mancate` is too wide beside a combo.
    hits: '{hit}/{total}  Errori: {missed}',
    getReady: 'Preparati…',
    paused: 'In pausa',
    bar: 'Battuta {bar}',

    // ── The canvas, for a screen reader ──
    canvas:
      'Piano con le note che cadono. Suonale con una tastiera MIDI collegata o con i tasti sullo schermo.',
    activeKeys: plural({
      one: '{n}\u00a0tasto premuto',
      many: '{n}\u00a0di tasti premuti',
      other: '{n}\u00a0tasti premuti',
    }),

    // ── Two notices ──
    backingNotSaved:
      'La tua scelta delle tracce di accompagnamento vale per questa volta, ma non è stata salvata.\u00a0Riprova.',
    songNotRemoved: 'Non è stato possibile eliminare “{song}”.\u00a0Riprova.',
  } satisfies Translation<PianoRoomMessages>,
  { sameAsEnglish: ['volume'] },
)
