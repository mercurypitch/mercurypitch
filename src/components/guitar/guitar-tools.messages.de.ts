// ============================================================
// The Guitar room's tools, in German (de-DE): riffs, drums, tuner, devices
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarToolsMessages } from './guitar-tools.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-tools.de',
  {
    // ── The riff tracker ──
    riffPhase: select({
      idle: 'Bereit',
      recording: 'Aufnahme läuft\u00a0…',
      reviewing: 'Aufgenommen',
      scoring: 'Ergebnis',
    }),
    record: 'Aufnehmen',
    recordName: 'Riff aufnehmen',
    stopRecording: 'Stopp',
    stopRecordingName: 'Aufnahme stoppen',
    recordAgain: 'Neu aufnehmen',
    recordAgainName: 'Neues Riff aufnehmen',
    scoreRiff: 'Werten',
    scoreRiffName: 'Riff werten',
    clear: 'Löschen',
    seconds: '{n}\u00a0s',
    target: 'Zielmelodie (Noten oder MIDI):',
    targetName: 'Noten der Zielmelodie',
    targetHint: 'E4, G4, A4 oder 64, 67, 69',
    set: 'Anwenden',
    setName: 'Zielmelodie anwenden',
    recorded: plural({
      one: 'Aufgenommen ({n} Ton)',
      other: 'Aufgenommen ({n} Töne)',
    }),
    noteTip: '{note} · {hz}\u00a0Hz · {time}',
    score: 'Ergebnis',
    points: plural({ one: '{n} Punkt', other: '{n} Punkte' }),
    riffIntro:
      'Nimm ein Riff auf: Spiel es auf der Gitarre ins Mikrofon und lass es dann anhand einer Zielmelodie werten.',

    // ── The drum machine ──
    drumMachine: 'Drumcomputer',
    play: 'Abspielen',
    stop: 'Stopp',
    drumsAre: select({ playing: 'Läuft', stopped: 'Gestoppt' }),
    preset: 'Rhythmus',
    // `Rock` alone, as the list names each style; an adjective before it
    // reads as a skirt.
    presetName: select({
      'basic-rock': 'Rock',
      funk: 'Funk',
      'hip-hop': 'Hip-Hop',
      jazz: 'Jazz',
      latin: 'Latin',
      empty: 'Leer',
    }),
    // `zu` and `auf` for closed and open; the toms from `hoch` to `tief`.
    drumName: select({
      kick: 'Kick',
      snare: 'Snare',
      'hh-closed': 'HH zu',
      'hh-open': 'HH auf',
      'tom-high': 'Tom H',
      'tom-mid': 'Tom M',
      'tom-low': 'Tom T',
      crash: 'Crash',
    }),
    testDrum: '{drum} anhören',
    drumStep: '{drum}, Schritt {n}',

    // ── The tuner ──
    tuning: 'Stimmung der Gitarre',
    standardTuning: 'Standard',
    halfStepDown: 'Halbton tiefer',
    playString: 'Spiel eine Saite\u00a0…',
    tuned: select({
      inTune: 'Stimmt',
      close: 'Fast',
      sharp: 'Zu hoch',
      flat: 'Zu tief',
    }),
    locked: 'Sitzt',
    ofTwo: select({ low: '{string} (tief)', high: '{string} (hoch)' }),
    tuneString: 'Saite {string} anhören und stimmen',
    toneOf: 'Referenzton für {string} abspielen',

    // ── The audio devices ──
    input: 'Eingang',
    output: 'Ausgang',
    systemDefault: 'Systemstandard',
    inputNumber: 'Eingang {n}',
    outputNumber: 'Ausgang {n}',
    signal: 'Signal',
    levelTip: 'Eingangspegel live',
    turnOnInput:
      'Schalte den Eingang ein, um die Namen der Geräte und das Signal zu sehen.',
    enableInput: 'Eingang einschalten',

    // ── Where the guitar's sound goes: a map of three stops ──
    flow: 'Signalweg',
    source: 'Quelle',
    detected: 'Erkannt',
    scoring: 'Wertung',
    sourceName: select({ mic: 'Audio', midi: 'MIDI', keyboard: 'Tastatur' }),
    combo: plural({ one: '{n}× Combo', other: '{n}× Combo' }),
    ready: 'Bereit',
  } satisfies Translation<GuitarToolsMessages>,
  { sameAsEnglish: ['standardTuning', 'signal'] },
)
