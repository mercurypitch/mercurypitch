// ============================================================
// Home, Echo and Bassline in the Wild, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Who sings in the song is `la voce originale`, never a man or a woman. The
// Column is `la colonnina`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WildDrillsMessages } from './wild-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-wild-drills.it', {
  measures: '{faculty} · {key}',

  // `il grado 3`, `il grado ii`, as Home on the bench says it.
  inLine: 'il grado\u00a0{degree}',

  // ── Home in the Wild ──
  homeDescription:
    'La tonalità è quella della canzone, ricavata dalla voce originale. Un accordo la stabilisce, poi senti la canzone fino a una nota lunga di quella voce: nomina il grado su cui si posa, da uno a sette. Se sbagli, senti di nuovo la fine dell’estratto. La prova ha una valutazione a parte, quella del taccuino, e non muove mai la\u00a0colonnina.',
  homePrompt: 'Su quale grado si posa la voce originale?',
  homeAnswer: 'Che grado era, nella tonalità della canzone?',

  // ── Echo in the Wild ──
  echoDescription:
    'Un accordo stabilisce la tonalità della canzone, poi senti una frase della voce originale: da tre a sei note trovate dall’analisi. Ripetila sulla scala, in ordine; 8 vale come 1, perché i gradi della canzone si nominano dentro l’ottava. Se sbagli, la senti di nuovo. La prova ha una valutazione a parte, quella del taccuino, e non muove mai la\u00a0colonnina.',
  echoPrompt: 'Una frase della voce originale. Ripetila in ordine.',
  echoSingNote:
    'Quando la frase è finita, ripetila con la voce o con uno strumento, senza fretta: ogni nota che il microfono sente compare nella tua risposta, che si chiude da sola dopo un momento di silenzio, o con “Fine”. Al microfono, le tue risposte hanno una valutazione a\u00a0parte.',

  // ── Bassline in the Wild ──
  basslineDescription:
    'Un accordo stabilisce la tonalità della canzone, poi senti due dei suoi accordi (la parte del basso, se la canzone ha le tracce separate). La prima fondamentale ti viene data; rispondi con il grado su cui va la seconda. Se sbagli, li senti di nuovo. La prova ha una valutazione a parte, quella del taccuino, e non muove mai la\u00a0colonnina.',
  basslinePrompt: 'La fondamentale si sposta. Su\u00a0quale grado?',
  basslineAnswer:
    'La fondamentale si\u00a0è spostata da {numeral}. Su\u00a0quale grado?',
} satisfies Translation<WildDrillsMessages>)
