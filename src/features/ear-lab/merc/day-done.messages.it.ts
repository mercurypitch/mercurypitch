// ============================================================
// The Ear Lab's day, done, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The three are `le prove`, so what is done is `fatta`. A lamp of the path is
// `una luce`, and it is `accesa`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DayDoneMessages } from './day-done.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-day-done.it',
  {
    // ── The head ──
    headline: 'Tutte e tre fatte.',
    merc: 'Tre risultati in più. Domani alla stessa ora?',
    close: 'Chiudi e torna all’Ear Lab',

    // ── What each drill moved, a row for each ──
    moves: 'Che cosa è cambiato oggi',
    firstReading: '· primo risultato',
    // `valutazione parziale` would take its room from the two numbers.
    moveKind: select({
      practice: 'pratica',
      provisional: 'provvisorio',
      rating: 'valutazione',
      'rating, settling': 'ancora parziale',
    }),
    moved: '{before}, poi {after}',
    done: 'fatta',

    // ── The orb the day lit ──
    orbLit: select({
      '1': 'Prima luce accesa: {orb}.',
      '2': 'Seconda luce accesa: {orb}.',
      '3': 'Terza luce accesa: {orb}.',
      '4': 'Quarta luce accesa: {orb}.',
      '5': 'Quinta luce accesa: {orb}.',
      '6': 'Sesta luce accesa: {orb}.',
      '7': 'Settima luce accesa: {orb}.',
      '8': 'Ottava luce accesa: {orb}.',
      '9': 'Nona luce accesa: {orb}.',
      '10': 'Decima luce accesa: {orb}.',
      '11': 'Undicesima luce accesa: {orb}.',
    }),
    orbLitMany: 'Luce\u00a0{place} accesa: {orb}.',

    // ── The morning reminder, on a phone ──
    remind: 'Ricordamelo domani alle\u00a08:30',
    reminderTitle: 'Merc',
    reminder: 'Le tre prove di oggi ti aspettano nell’Ear Lab.',
    refused:
      'Le notifiche di Mercury Pitch sono disattivate nelle\u00a0impostazioni.',
    unavailable:
      'Questo dispositivo non può mostrare promemoria di Mercury\u00a0Pitch.',
    failed: 'I promemoria non sono stati impostati. Riprova.',
  } satisfies Translation<DayDoneMessages>,
  { sameAsEnglish: ['reminderTitle'] },
)
