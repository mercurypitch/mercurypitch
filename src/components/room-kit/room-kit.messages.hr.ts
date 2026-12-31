// ============================================================
// The room kit, in Croatian (hr-HR): the mic, a result, the level, a Warm-up
// stop
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Sluša` alone would be Merc or the singer, so the microphone listens.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { RoomKitMessages } from './room-kit.messages'

export const MESSAGES = registerCatalog('i18n:room-kit.hr', {
  // ── The mic, by its name to a screen reader ──
  micWait: 'Pričekaj svoj red. Dodirni za kraj',
  micListening: 'Mikrofon uključen. Dodirni za kraj',
  micResult: 'Stiže tvoj rezultat. Dodirni za kraj',
  micOff: 'Mikrofon isključen',
  micOpening: 'Uključivanje mikrofona',
  micSettle: 'Mikrofon čeka tvoj ton. Dodirni za kraj',

  // ── The chip over the stage ──
  yourTurn: 'Ti si na\u00a0redu',

  // ── A result: the same again, or out of the room ──
  again: 'Još jednom',
  done: 'Gotovo',

  // ── The mic would not open ──
  micFailed:
    'Mikrofon se nije uključio. Provjeri koristi li ga neka druga aplikacija, pa pokušaj\u00a0ponovo.',
  micRefused:
    'Merc treba mikrofon da te čuje. Dopusti ga u postavkama, pa pokušaj\u00a0ponovo.',
  micRefusedSettings:
    'Merc treba mikrofon da te čuje. Dopusti ga u\u00a0postavkama.',
  openSettings: 'Otvori postavke',
  tryAgain: 'Pokušaj ponovo',

  // ── The level: a pill in the bar, and the sheet it opens ──
  levelPill: 'Razina: {level}',
  level: 'Razina',
  levelLineApp: 'Ova razina vrijedi i za ostale\u00a0vježbe.',
  levelLine:
    'Ovo je „Razina točnosti” iz postavki, pa vrijedi i za ostale\u00a0vježbe.',
  close: 'Zatvori',
  levels: 'Razine',

  // ── A room as a stop of the Warm-up ──
  skipStop: 'Preskoči stanicu',
  backToWarmUp: 'Natrag na upjevavanje',
  stopOf: plural({
    one: '{name} {index}\u00a0od\u00a0{n}',
    few: '{name} {index}\u00a0od\u00a0{n}',
    other: '{name} {index}\u00a0od\u00a0{n}',
  }),
} satisfies Translation<RoomKitMessages>)
