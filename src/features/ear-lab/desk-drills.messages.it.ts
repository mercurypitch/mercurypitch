// ============================================================
// Color, Weight and Critique, the Desk's three drills, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// A boost and a shelf are both `l’enfasi`: of one band, or of everything
// under 120 Hz. A render is `il mix`, so the two of Weight are `il primo` and
// `il secondo`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DeskDrillsMessages } from './desk-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk-drills.it', {
  // ── On each drill's "?" sheet ──
  measures: '{faculty} · mixer',

  // ── Color: which band was boosted? ──
  colorDescription:
    'Senti un estratto del mix con un’enfasi su una banda di frequenze larga un’ottava (sei bande, da 125\u00a0Hz a 4\u00a0kHz). Nomina la banda. L’enfasi si riduce finché le risposte sono giuste e aumenta quando sbagli; il risultato è l’enfasi più piccola che riesci ancora a riconoscere. È solo allenamento: il mixer ha i suoi risultati, che non muovono mai la\u00a0colonnina.',
  colorPrompt: 'Una banda di frequenze è in evidenza. Quale?',
  colorQuestion: 'Quale banda era in evidenza?',
  colorPadsName: 'Quale banda?',
  colorCaption: 'Enfasi',
  colorRight: 'Sì. La banda a\u00a0{band}, +{level}.',
  colorWrong: 'Era la banda a\u00a0{band}, +{level}.',
  colorWidens: 'L’enfasi\u00a0aumenta.',
  colorTold: '{band} ({word})',
  colorLift: '+{level} · {word}',

  // ── Weight: which render was heavier? ──
  weightDescription:
    'Lo stesso estratto del mix, due volte: uno dei due ha un’enfasi su tutto quello che sta sotto 120\u00a0Hz, e il volume è lo stesso. Scegli quello con più bassi. L’enfasi si riduce finché le risposte sono giuste e aumenta quando sbagli; il risultato è l’enfasi più piccola che senti ancora. È solo allenamento: il mixer ha i suoi risultati, che non muovono mai la\u00a0colonnina.',
  weightPrompt: 'Due mix. Quale ha più bassi?',
  weightQuestion: 'Quale aveva più bassi?',
  weightPadsName: 'Quale aveva più bassi?',
  weightPad: select({ first: 'Il primo', second: 'Il secondo' }),
  weightStrip: select({ first: 'Il primo', second: 'Il secondo' }),
  weightCaption: 'Enfasi',
  weightRight: select({
    first: 'Sì. Il primo aveva più bassi: +{level} sotto 120\u00a0Hz.',
    second: 'Sì. Il secondo aveva più bassi: +{level} sotto 120\u00a0Hz.',
  }),
  weightWrong: select({
    first: 'Era il primo: +{level} sotto 120\u00a0Hz.',
    second: 'Era il secondo: +{level} sotto 120\u00a0Hz.',
  }),
  weightWidens: 'L’enfasi\u00a0aumenta.',
  weightTold: select({
    first: 'Il primo (bassi in evidenza)',
    second: 'Il secondo (bassi in evidenza)',
  }),

  // ── Critique: what is wrong with the mix? ──
  critiqueDescription:
    'Un estratto del mix con un difetto: un suono impastato intorno a 250\u00a0Hz, scatolato intorno a 500, aspro a 3\u00a0kHz o sibilante da 8\u00a0kHz in su, il pumping del compressore, oppure un’immagine stereo troppo stretta. Nomina il difetto. Se sbagli, lo senti di nuovo. Questa prova ha una valutazione a parte, quella del mixer, che non muove mai la\u00a0colonnina.',
  critiquePrompt: 'Questo mix ha un\u00a0difetto. Quale?',
  critiqueQuestion: 'Nomina il difetto.',
} satisfies Translation<DeskDrillsMessages>)
