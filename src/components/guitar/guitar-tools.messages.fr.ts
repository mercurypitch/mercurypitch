// ============================================================
// The Guitar's riffs, drums, tuner and devices, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// riff is `enregistré`, a string `accordée`, `la boîte à rythmes` `arrêtée`:
// each status agrees with what it is said of. What the app plays, the player
// is told to hear: `écouter`. What the player plays is `jouer`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarToolsMessages } from './guitar-tools.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-tools.fr',
  {
    // ── The riff tracker ──
    riffPhase: select({
      idle: 'Tout est prêt',
      recording: 'Enregistrement…',
      reviewing: 'Enregistré',
      scoring: 'Score',
    }),
    record: 'Enregistrer',
    recordName: 'Enregistrer un riff',
    stopRecording: 'Arrêter',
    stopRecordingName: 'Arrêter l’enregistrement',
    recordAgain: 'Réenregistrer',
    recordAgainName: 'Réenregistrer le riff',
    scoreRiff: 'Évaluer',
    scoreRiffName: 'Évaluer le riff',
    clear: 'Effacer',
    seconds: '{n}\u00a0s',
    target: 'Mélodie à jouer (notes ou MIDI)\u00a0:',
    targetName: 'Notes de la mélodie à jouer',
    targetHint: 'E4, G4, A4 ou 64, 67, 69',
    set: 'Valider',
    setName: 'Valider la mélodie à jouer',
    recorded: plural({
      one: 'Enregistré ({n}\u00a0note)',
      many: 'Enregistré ({n} de notes)',
      other: 'Enregistré ({n}\u00a0notes)',
    }),
    noteTip: '{note} · {hz}\u00a0Hz · {time}',
    score: 'Score',
    points: plural({
      one: '{n}\u00a0point',
      many: '{n} de points',
      other: '{n}\u00a0points',
    }),
    // `ton riff` again, since `le` could be the microphone.
    riffIntro:
      'Enregistre un riff en jouant de la guitare près du micro, puis évalue ton riff par rapport à la mélodie à\u00a0jouer.',

    // ── The drum machine ──
    drumMachine: 'Boîte à rythmes',
    play: 'Lancer',
    stop: 'Arrêter',
    drumsAre: select({ playing: 'En marche', stopped: 'Arrêtée' }),
    preset: 'Rythme',
    presetName: select({
      'basic-rock': 'Rock de base',
      funk: 'Funk',
      'hip-hop': 'Hip-hop',
      jazz: 'Jazz',
      latin: 'Latin',
      empty: 'Vide',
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
    testDrum: 'Écouter {drum}',
    drumStep: '{drum}, pas\u00a0{n}',

    // ── The tuner ──
    tuning: 'Accordage de la guitare',
    standardTuning: 'Standard',
    halfStepDown: 'Demi-ton plus bas',
    playString: 'Joue une corde…',
    tuned: select({
      inTune: 'Juste',
      close: 'Presque',
      sharp: 'Trop haute',
      flat: 'Trop basse',
    }),
    locked: 'Accordée',
    ofTwo: select({ low: '{string} (grave)', high: '{string} (aiguë)' }),
    tuneString: 'Écouter et accorder la corde {string}',
    toneOf: 'Écouter la note de référence\u00a0: {string}',

    // ── The audio devices ──
    input: 'Entrée',
    output: 'Sortie',
    systemDefault: 'Par défaut (système)',
    inputNumber: 'Entrée {n}',
    outputNumber: 'Sortie {n}',
    signal: 'Signal',
    levelTip: 'Niveau sonore en direct',
    turnOnInput: 'Active l’entrée pour voir le nom des appareils et le signal.',
    enableInput: 'Activer l’entrée',

    // ── Where the guitar's sound goes: a map of three stops ──
    flow: 'Trajet du signal',
    source: 'Source',
    detected: 'Note',
    scoring: 'Score',
    sourceName: select({ mic: 'Audio', midi: 'MIDI', keyboard: 'Clavier' }),
    combo: plural({
      one: 'Combo ×{n}',
      many: 'Combo ×{n}',
      other: 'Combo ×{n}',
    }),
    ready: 'Prêt',
  } satisfies Translation<GuitarToolsMessages>,
  { sameAsEnglish: ['score', 'standardTuning', 'signal', 'source'] },
)
