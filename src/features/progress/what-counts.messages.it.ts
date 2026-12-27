// ============================================================
// What counts where, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WhatCountsMessages } from './what-counts.messages'

export const MESSAGES = registerCatalog('i18n:what-counts.it', {
  title: 'Che cosa conta, e\u00a0dove',
  lede: 'Tutto quello che canti e che riceve un punteggio è una sessione. Ce ne sono di quattro tipi, che si contano insieme, e dal colore li riconosci\u00a0ovunque.',

  ranked: 'In classifica',
  notRanked: 'Fuori classifica',

  // ── The four chapters ──
  compared: 'Perché alcune sessioni restano fuori\u00a0classifica',
  comparedText:
    'Una classifica ha senso solo se tutti hanno cantato la stessa cosa. Nel canto libero la melodia la scegli tu, e un esercizio lo ripeti quante volte vuoi: né l’uno né l’altro permette di confrontare due persone. Qui il punteggio è per te, e queste sessioni contano comunque per la tua serie, i tuoi badge e i tuoi\u00a0totali.',
  counted: 'Dove vengono contate le tue\u00a0sessioni',
  // The last sentence promises nothing for the runs from before signing in:
  // they join an account made on this device, and no other.
  countedText:
    'Con un account collegato, le tue sessioni si sommano in tutto l’account, su ogni dispositivo da cui accedi. Senza un account collegato, l’app e ogni browser tengono ognuno il proprio conto. Con l’accesso, il conto è uno\u00a0solo.',
  published: 'Pubblicare non aggiunge\u00a0sessioni',
  publishedText:
    'I risultati della Community sono copie di sessioni completate, e le melodie sono quelle che hai condiviso. Pubblicare o guardare un risultato non aggiunge sessioni alla cronologia di nessuno. I risultati e le melodie pubblicati si contano a parte, fuori dai totali delle tue\u00a0sessioni.',
  trend: 'Quando l’andamento dei punteggi resta\u00a0vuoto',
  trendText:
    'La linea dell’andamento si disegna solo con le sessioni che hanno conservato la tua intonazione nota per nota, quindi può servire qualche sessione in più. Il numero delle sessioni, invece, non aspetta: se una sessione c’è stata, è\u00a0contata.',
} satisfies Translation<WhatCountsMessages>)
