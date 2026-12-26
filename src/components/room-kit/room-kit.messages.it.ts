// ============================================================
// The room kit, in Italian (it-IT): the mic, a result, the level, a stop
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { RoomKitMessages } from './room-kit.messages'

export const MESSAGES = registerCatalog('i18n:room-kit.it', {
  // ── The mic, by its name to a screen reader ──
  micWait: 'Aspetta il tuo turno. Tocca per interrompere',
  micListening: 'Microfono acceso. Tocca per interrompere',
  micResult: 'Arriva il tuo risultato. Tocca per interrompere',
  micOff: 'Microfono spento',
  micOpening: 'Accensione del microfono',
  micSettle: 'Il microfono aspetta la tua nota. Tocca per interrompere',

  // ── The chip over the stage ──
  yourTurn: 'Tocca a\u00a0te',

  // ── A result: the same again, or out of the room ──
  // The whole run starts over: `Ancora una volta` is for one phrase.
  again: 'Ricomincia',
  done: 'Fine',

  // ── The mic would not open ──
  micFailed:
    'Il microfono non si è acceso. Controlla che non lo stia usando un’altra app, poi\u00a0riprova.',
  micRefused:
    'A Merc serve il microfono per sentirti. Consentilo nelle impostazioni, poi\u00a0riprova.',
  micRefusedSettings:
    'A Merc serve il microfono per sentirti. Consentilo nelle\u00a0impostazioni.',
  openSettings: 'Apri le impostazioni',
  tryAgain: 'Riprova',

  // ── The level: a pill in the bar, and the sheet it opens ──
  levelPill: 'Livello: {level}',
  level: 'Livello',
  levelLineApp: 'Anche gli altri esercizi usano questo\u00a0livello.',
  levelLine:
    'È il “Livello di precisione” delle impostazioni, quindi lo usano anche gli altri\u00a0esercizi.',
  close: 'Chiudi',
  levels: 'Livelli',

  // ── A room as a stop of the Warm-up ──
  skipStop: 'Salta la tappa',
  backToWarmUp: 'Torna al riscaldamento',
  stopOf: plural({
    one: '{name} {index} di\u00a0{n}',
    many: '{name} {index} di\u00a0{n}',
    other: '{name} {index} di\u00a0{n}',
  }),
} satisfies Translation<RoomKitMessages>)
