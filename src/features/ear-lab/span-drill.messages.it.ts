// ============================================================
// Span, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A phrase is a row of bare numbers here, `1 3 5`, so it stands behind a colon
// or behind `Era`, with its full stop right after it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SpanDrillMessages } from './span-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-span-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · memoria',
  description:
    'Una cadenza stabilisce la tonalità, poi senti una frase, con tante note quante ne chiede la scalinata. Ripetila in ordine sulla scala; finché non tocchi l’ultima nota puoi cancellarne una. Se ne ricordi due di fila per intero, la successiva si allunga di una nota; al primo intoppo si accorcia. Il risultato è il numero di note ricordate: la frase più lunga che il tuo orecchio tiene a mente\u00a0intera.',

  // ── Before the first question ──
  prompt: plural({
    one: 'Per iniziare, una frase di {n}\u00a0nota. Ripetila tutta: si allunga finché ci riesci.',
    many: 'Per iniziare, una frase di {n}\u00a0di note. Ripetila tutta: si allunga finché ci riesci.',
    other:
      'Per iniziare, una frase di {n}\u00a0note. Ripetila tutta: si allunga finché ci riesci.',
  }),
  singNote:
    'Quando la frase è finita, ripetila con la voce o con uno strumento, senza fretta: ogni nota che il microfono sente compare nella tua risposta, che si chiude da sola dopo un momento di silenzio, o con “Fine”. Una sessione al microfono è solo un allenamento, con un risultato a parte; la calibrazione si fa sempre con i\u00a0tasti.',

  // ── The staircase's level ──
  caption: 'Lunghezza',

  // ── The verdict, said over the stage ──
  held: plural({
    one: 'Frase ricordata per intero. {n}\u00a0nota: {phrase}.',
    many: 'Frase ricordata per intero. {n}\u00a0di note: {phrase}.',
    other: 'Frase ricordata per intero. {n}\u00a0note: {phrase}.',
  }),
  slippedTapped: plural({
    one: 'Intoppo alla nota\u00a0{note}\u00a0di\u00a0{n}. Era {phrase}. La tua risposta: {answer}.',
    many: 'Intoppo alla nota\u00a0{note}\u00a0di\u00a0{n}. Era {phrase}. La tua risposta: {answer}.',
    other:
      'Intoppo alla nota\u00a0{note}\u00a0di\u00a0{n}. Era {phrase}. La tua risposta: {answer}.',
  }),
  slippedSang: plural({
    one: 'Intoppo alla nota\u00a0{note}\u00a0di\u00a0{n}. Era {phrase}. La tua risposta: {answer}.',
    many: 'Intoppo alla nota\u00a0{note}\u00a0di\u00a0{n}. Era {phrase}. La tua risposta: {answer}.',
    other:
      'Intoppo alla nota\u00a0{note}\u00a0di\u00a0{n}. Era {phrase}. La tua risposta: {answer}.',
  }),
  slippedSilent: plural({
    one: 'Intoppo alla nota\u00a0{note}\u00a0di\u00a0{n}. Era {phrase}.',
    many: 'Intoppo alla nota\u00a0{note}\u00a0di\u00a0{n}. Era {phrase}.',
    other: 'Intoppo alla nota\u00a0{note}\u00a0di\u00a0{n}. Era {phrase}.',
  }),
} satisfies Translation<SpanDrillMessages>)
