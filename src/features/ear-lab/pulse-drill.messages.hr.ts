// ============================================================
// Pulse, a bar tapped back, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The faculty is `Ritam` itself, so what the drill trains is a bar by ear.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PulseDrillMessages } from './pulse-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-pulse-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · takt po sluhu',
  description:
    'Četiri klika zadaju tempo, onda čuješ jedan takt ritma. Zatim aplikacija čeka: nema zvuka do tvog prvog udarca. On vrijedi kao prvi udarac ritma, kad god dođe. Od tada te puls prati, a takt se puni slijeva nadesno. Ostatak kuckaj u istom tempu, svaki udarac redom i nijedan viška. Očitanje je najsitnija podjela koju svladaš: četvrtinke, osminke, triole ili\u00a0šesnaestinke.',

  // ── Before the first call ──
  prompt: 'Jedan takt slušaš, drugi kuckaš. Ponovi ritam.',
  calls: plural({
    one: '{n}\u00a0ritam',
    few: '{n}\u00a0ritma',
    other: '{n}\u00a0ritmova',
  }),

  // ── On the pad, while a call sounds and after its verdict ──
  padListen: 'Slušaj',
  padTheCall: 'ritam',
  padNextCall: 'stiže sljedeći ritam',
} satisfies Translation<PulseDrillMessages>)
