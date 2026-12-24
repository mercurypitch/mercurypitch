// ============================================================
// The desk's three drills: Color, Weight and Critique, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// A boost and a shelf are both `Anhebung`: a band made louder, or everything
// under 120 Hz. A band is a `Frequenzband` where it is first named, since `das
// Band` alone is a tape. The Column is the mark in the glass, `die Marke im
// Glas`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DeskDrillsMessages } from './desk-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk-drills.de', {
  // ── On each drill's "?" sheet ──
  measures: '{faculty} · Mischpult',

  // ── Color: which band was boosted? ──
  colorDescription:
    'Ein Ausschnitt aus dem Mix, in dem ein Frequenzband angehoben ist, eine Oktave breit (sechs Bänder, von 125\u00a0Hz bis 4\u00a0kHz). Nenne das Band. Die Anhebung wird kleiner, solange du richtigliegst, und größer, wenn du danebenliegst; der Messwert ist die kleinste Anhebung, die du noch richtig zuordnest. Nur zum Üben: Das Mischpult führt eigene Messwerte, und die Marke im Glas bewegt sich dafür nie.',
  colorPrompt: 'Ein Frequenzband ist angehoben. Welches?',
  colorQuestion: 'Welches Frequenzband war angehoben?',
  colorPadsName: 'Welches Frequenzband?',
  colorCaption: 'Anhebung',
  colorRight:
    'Richtig. Das Band bei {band}, um {level} angehoben. Die Anhebung wird kleiner.',
  colorWrong:
    'Es war das Band bei {band}, um {level} angehoben. Die Anhebung wird größer.',
  colorTold: '{band} ({word})',
  colorLift: '+{level} · {word}',

  // ── Weight: which render was heavier? ──
  weightDescription:
    'Zweimal derselbe Ausschnitt aus dem Mix; in einer der beiden Fassungen ist alles unter 120\u00a0Hz angehoben, und beide sind gleich laut. Sag, welche mehr Tiefbass hat. Die Anhebung wird kleiner, solange du richtigliegst, und größer, wenn du danebenliegst; der Messwert ist die kleinste Anhebung, die du noch hörst. Nur zum Üben: Das Mischpult führt eigene Messwerte, und die Marke im Glas bewegt sich dafür nie.',
  weightPrompt: 'Zwei Fassungen. Welche hat mehr Tiefbass?',
  weightQuestion: 'Welche Fassung hatte mehr Tiefbass?',
  weightPadsName: 'Welche hatte mehr Tiefbass?',
  weightPad: select({ first: 'Die erste', second: 'Die zweite' }),
  weightStrip: select({ first: 'Die erste', second: 'Die zweite' }),
  weightCaption: 'Anhebung',
  weightRight: select({
    first:
      'Richtig. Die erste hatte mehr Tiefbass: unter 120\u00a0Hz um {level} angehoben. Die Anhebung wird kleiner.',
    second:
      'Richtig. Die zweite hatte mehr Tiefbass: unter 120\u00a0Hz um {level} angehoben. Die Anhebung wird kleiner.',
  }),
  weightWrong: select({
    first:
      'Es war die erste: unter 120\u00a0Hz um {level} angehoben. Die Anhebung wird größer.',
    second:
      'Es war die zweite: unter 120\u00a0Hz um {level} angehoben. Die Anhebung wird größer.',
  }),
  weightTold: select({
    first: 'Die erste (mit Anhebung)',
    second: 'Die zweite (mit Anhebung)',
  }),

  // ── Critique: what is wrong with the mix? ──
  critiqueDescription:
    'Ein Ausschnitt aus dem Mix, an dem etwas nicht stimmt: mulmig um 250\u00a0Hz, topfig um 500, harsch bei 3\u00a0kHz, zischend ab 8\u00a0kHz, ein pumpender Kompressor oder ein schmales Stereobild. Nenne den Klangfehler. Liegst du daneben, erklingt der Ausschnitt noch mal. Das Mischpult führt dafür eine eigene Wertung, und die Marke im Glas bewegt sich dafür nie.',
  critiquePrompt: 'An diesem Mix stimmt etwas nicht. Was?',
  critiqueQuestion: 'Nenne den Klangfehler.',
} satisfies Translation<DeskDrillsMessages>)
