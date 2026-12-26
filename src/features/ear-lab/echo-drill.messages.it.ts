// ============================================================
// Echo, the Ear Lab's phrase drill, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The strip that writes the notes is `la tua risposta`, as it is named over
// the ladder.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EchoDrillMessages } from './echo-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-echo-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · dettato',
  description:
    'Una cadenza stabilisce la tonalità, poi senti una breve frase, da tre a sei note. Ripetila sulla scala, nota per nota e in ordine: 1 è casa, e 8 è di nuovo casa, un’ottava più su. Finché non tocchi l’ultima nota puoi cancellarne una; la frase viene controllata tutta insieme. Se sbagli, la senti di nuovo, più lenta. Man mano che la valutazione sale, le frasi passano dalle note vicine ai\u00a0salti.',

  // ── Before a run ──
  prompt: 'Una frase in una tonalità stabilita. Ripetila in ordine.',
  singNote:
    'Quando la frase è finita, ripetila con la voce o con uno strumento, senza fretta: ogni nota che il microfono sente compare nella tua risposta, che si chiude da sola dopo un momento di silenzio, o con “Fine”. Al microfono, le tue risposte hanno una valutazione a parte; le frasi mantengono la difficoltà stabilita dalle risposte con i\u00a0tasti.',
} satisfies Translation<EchoDrillMessages>)
