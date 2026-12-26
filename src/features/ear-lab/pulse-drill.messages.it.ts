// ============================================================
// Pulse, a bar of rhythm tapped back, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The faculty is `Ritmo` already, so what the drill trains of it is the
// dictation that The Chart's sheet sets beside its own reading.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PulseDrillMessages } from './pulse-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-pulse-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · dettato',
  description:
    'Quattro clic danno il tempo, poi senti una battuta di ritmo. A quel punto l’app aspetta: nessun suono fino al tuo primo colpo, che vale come il primo colpo del ritmo, in qualunque momento arrivi. Da lì la pulsazione ti accompagna e la battuta si riempie da sinistra a destra. Batti il resto del ritmo tenendo il tempo, ogni colpo in ordine e nessuno in più. Il risultato è la suddivisione più fine che riesci a battere: quarti, ottavi, terzine o\u00a0sedicesimi.',

  // ── Before the first call ──
  prompt: 'Una battuta di ritmo, poi la tua. Ripeti il ritmo.',
  calls: plural({
    one: '{n}\u00a0ritmo',
    many: '{n}\u00a0di ritmi',
    other: '{n}\u00a0ritmi',
  }),

  // ── On the pad, while a call sounds and after its verdict ──
  padListen: 'Ascolta',
  padTheCall: 'il ritmo',
  padNextCall: 'arriva il prossimo ritmo',
} satisfies Translation<PulseDrillMessages>)
