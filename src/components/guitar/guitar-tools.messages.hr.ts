// ============================================================
// The Guitar's riffs, drums, tuner and devices, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// status agrees with what it is said of, `Ugođena` with a string and
// `Zaustavljena` with `ritam-mašina`, or stays neuter: `Snimljeno`. What the
// app plays, the player is told to hear: `poslušaj`. What the player plays is
// `odsviraj`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarToolsMessages } from './guitar-tools.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-tools.hr',
  {
    // ── The riff tracker ──
    riffPhase: select({
      idle: 'Sve je spremno',
      recording: 'Snimanje…',
      reviewing: 'Snimljeno',
      scoring: 'Rezultat',
    }),
    record: 'Snimi',
    recordName: 'Snimi riff',
    stopRecording: 'Zaustavi',
    stopRecordingName: 'Zaustavi snimanje',
    recordAgain: 'Snimi ponovo',
    recordAgainName: 'Snimi ponovo svoj riff',
    scoreRiff: 'Boduj',
    scoreRiffName: 'Boduj riff',
    clear: 'Izbriši',
    seconds: '{n}\u00a0s',
    target: 'Melodija za sviranje (note ili MIDI):',
    targetName: 'Note melodije za sviranje',
    targetHint: 'E4, G4, A4 ili 64, 67, 69',
    set: 'Postavi',
    setName: 'Postavi melodiju za sviranje',
    recorded: plural({
      one: 'Snimljeno ({n}\u00a0nota)',
      few: 'Snimljeno ({n}\u00a0note)',
      other: 'Snimljeno ({n}\u00a0nota)',
    }),
    noteTip: '{note} · {hz}\u00a0Hz · {time}',
    score: 'Rezultat',
    points: plural({
      one: '{n}\u00a0bod',
      few: '{n}\u00a0boda',
      other: '{n}\u00a0bodova',
    }),
    // `riff` again, since a pronoun could be the microphone.
    riffIntro:
      'Snimi riff: sviraj gitaru blizu mikrofona, zatim boduj riff prema melodiji za\u00a0sviranje.',

    // ── The drum machine ──
    drumMachine: 'Ritam-\u2060mašina',
    play: 'Pokreni',
    stop: 'Zaustavi',
    drumsAre: select({ playing: 'Svira', stopped: 'Zaustavljena' }),
    preset: 'Ritam',
    presetName: select({
      'basic-rock': 'Osnovni rock',
      funk: 'Funk',
      'hip-hop': 'Hip-hop',
      jazz: 'Jazz',
      latin: 'Latino',
      empty: 'Prazan',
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
    testDrum: 'Poslušaj {drum}',
    drumStep: '{drum}, {n}.\u00a0korak',

    // ── The tuner ──
    tuning: 'Štim gitare',
    standardTuning: 'Standardni',
    halfStepDown: 'Poluton niže',
    playString: 'Trzni žicu…',
    tuned: select({
      inTune: 'Čisto',
      close: 'Blizu',
      sharp: 'Previsoko',
      flat: 'Prenisko',
    }),
    locked: 'Ugođena',
    ofTwo: select({ low: 'Duboka {string}', high: 'Visoka {string}' }),
    tuneString: 'Poslušaj i ugodi žicu {string}',
    toneOf: 'Poslušaj referentni ton: {string}',

    // ── The audio devices ──
    input: 'Ulaz',
    output: 'Izlaz',
    systemDefault: 'Zadane postavke sustava',
    inputNumber: 'Ulaz {n}',
    outputNumber: 'Izlaz {n}',
    signal: 'Signal',
    levelTip: 'Trenutačna razina ulaznog zvuka',
    turnOnInput: 'Uključi ulaz da se prikažu nazivi uređaja i\u00a0signal.',
    enableInput: 'Uključi ulaz',

    // ── Where the guitar's sound goes: a map of three stops ──
    flow: 'Put signala',
    source: 'Izvor',
    detected: 'Nota',
    scoring: 'Bodovanje',
    sourceName: select({ mic: 'Audio', midi: 'MIDI', keyboard: 'Tipkovnica' }),
    combo: plural({
      one: 'Combo ×{n}',
      few: 'Combo ×{n}',
      other: 'Combo ×{n}',
    }),
    ready: 'Spremno',
  } satisfies Translation<GuitarToolsMessages>,
  { sameAsEnglish: ['signal'] },
)
