// ============================================================
// The Guitar's riffs, drums, tuner and devices, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// riff is `registrato`, a string `accordata`, `la drum machine` `spenta`: each
// status agrees with what it is said of. What the app plays, the player is
// told to hear: `ascolta`. What the player plays is `suonare`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarToolsMessages } from './guitar-tools.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-tools.it',
  {
    // ── The riff tracker ──
    riffPhase: select({
      idle: 'Tutto pronto',
      recording: 'Registrazione…',
      reviewing: 'Registrato',
      scoring: 'Punteggio',
    }),
    record: 'Registra',
    recordName: 'Registra un riff',
    stopRecording: 'Interrompi',
    stopRecordingName: 'Interrompi la registrazione',
    recordAgain: 'Registra di nuovo',
    recordAgainName: 'Registra di nuovo il riff',
    scoreRiff: 'Valuta',
    scoreRiffName: 'Valuta il riff',
    clear: 'Cancella',
    seconds: '{n}\u00a0s',
    target: 'Melodia da suonare (note o MIDI):',
    targetName: 'Note della melodia da suonare',
    targetHint: 'E4, G4, A4 o 64, 67, 69',
    set: 'Imposta',
    setName: 'Imposta la melodia da suonare',
    recorded: plural({
      one: 'Registrato ({n}\u00a0nota)',
      many: 'Registrato ({n}\u00a0di note)',
      other: 'Registrato ({n}\u00a0note)',
    }),
    noteTip: '{note} · {hz}\u00a0Hz · {time}',
    score: 'Punteggio',
    points: plural({
      one: '{n}\u00a0punto',
      many: '{n}\u00a0di punti',
      other: '{n}\u00a0punti',
    }),
    // `il riff` again, since a pronoun could be the microphone.
    riffIntro:
      'Registra un riff suonando la chitarra vicino al microfono, poi valuta il riff rispetto alla melodia da\u00a0suonare.',

    // ── The drum machine ──
    drumMachine: 'Drum machine',
    play: 'Avvia',
    stop: 'Interrompi',
    drumsAre: select({ playing: 'In funzione', stopped: 'Spenta' }),
    preset: 'Ritmo',
    presetName: select({
      'basic-rock': 'Rock base',
      funk: 'Funk',
      'hip-hop': 'Hip hop',
      jazz: 'Jazz',
      latin: 'Latino',
      empty: 'Vuoto',
    }),
    // A drum chart's signs: `+` is a closed hi-hat, `o` an open one, and the
    // toms are counted from the highest.
    drumName: select({
      kick: 'Kick',
      snare: 'Snare',
      'hh-closed': 'HH +',
      'hh-open': 'HH o',
      'tom-high': 'Tom 1',
      'tom-mid': 'Tom 2',
      'tom-low': 'Tom 3',
      crash: 'Crash',
    }),
    testDrum: 'Ascolta {drum}',
    drumStep: '{drum}, step\u00a0{n}',

    // ── The tuner ──
    tuning: 'Accordatura della chitarra',
    standardTuning: 'Standard',
    halfStepDown: 'Un semitono sotto',
    playString: 'Suona una corda…',
    tuned: select({
      inTune: 'Giusta',
      close: 'Quasi',
      sharp: 'Crescente',
      flat: 'Calante',
    }),
    locked: 'Accordata',
    ofTwo: select({ low: '{string} (grave)', high: '{string} (acuta)' }),
    tuneString: 'Ascolta e accorda la corda {string}',
    toneOf: 'Ascolta la nota di riferimento: {string}',

    // ── The audio devices ──
    input: 'Ingresso',
    output: 'Uscita',
    systemDefault: 'Scelta del sistema',
    inputNumber: 'Ingresso {n}',
    outputNumber: 'Uscita {n}',
    signal: 'Segnale',
    levelTip: 'Livello in ingresso in tempo reale',
    turnOnInput:
      'Attiva l’ingresso per vedere i nomi dei dispositivi e il segnale.',
    enableInput: 'Attiva l’ingresso',

    // ── Where the guitar's sound goes: a map of three stops ──
    flow: 'Catena del segnale',
    source: 'Sorgente',
    detected: 'Nota',
    scoring: 'Punteggio',
    sourceName: select({ mic: 'Audio', midi: 'MIDI', keyboard: 'Tastiera' }),
    combo: plural({
      one: 'Combo ×{n}',
      many: 'Combo ×{n}',
      other: 'Combo ×{n}',
    }),
    ready: 'Pronto',
  } satisfies Translation<GuitarToolsMessages>,
  { sameAsEnglish: ['standardTuning'] },
)
