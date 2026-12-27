// ============================================================
// The moment on a share card, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// The name of a run may hold a colon of its own ("Sfida: Salto d’ottava"), so
// it stands in quotation marks and never after a colon. A singer's name has
// none, and follows one.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressMomentMessages } from './progress-moment.messages'

export const MESSAGES = registerCatalog('i18n:progress-moment.it', {
  unlocked: 'Hai ottenuto “{name}”',

  best: 'Nuovo record su “{name}”',
  bestBy: plural({
    one: '{n}\u00a0punto in più del tuo record\u00a0precedente.',
    many: '{n}\u00a0di punti in più del tuo record\u00a0precedente.',
    other: '{n}\u00a0punti in più del tuo record\u00a0precedente.',
  }),

  voiceMoved: 'La tua impronta vocale è\u00a0cambiata',
  rangeBy: plural({
    one: '{n}\u00a0semitono di\u00a0estensione',
    many: '{n}\u00a0di semitoni di\u00a0estensione',
    other: '{n}\u00a0semitoni di\u00a0estensione',
  }),
  accuracyBy: plural({
    one: '{n}\u00a0punto di\u00a0precisione',
    many: '{n}\u00a0di punti di\u00a0precisione',
    other: '{n}\u00a0punti di\u00a0precisione',
  }),
  steadinessBy: plural({
    one: '{n}\u00a0punto di\u00a0stabilità',
    many: '{n}\u00a0di punti di\u00a0stabilità',
    other: '{n}\u00a0punti di\u00a0stabilità',
  }),

  streak: plural({
    one: '{n}\u00a0giorno di pratica',
    many: '{n}\u00a0di giorni di pratica di\u00a0fila',
    other: '{n}\u00a0giorni di pratica di\u00a0fila',
  }),
  streakLine: 'La tua serie è ancora in\u00a0corso.',

  scored: '{percent} su “{name}”',
  challengeLine: select({
    weekly: 'Il tuo ultimo tentativo\u00a0Legend.',
    challenge: 'La tua ultima\u00a0sfida.',
  }),

  cameBack: 'Di nuovo qui',
  cameBackLine: plural({
    one: 'Questa sessione arriva dopo {n}\u00a0giorno di\u00a0pausa.',
    many: 'Questa sessione arriva dopo {n}\u00a0di giorni di\u00a0pausa.',
    other: 'Questa sessione arriva dopo {n}\u00a0giorni di\u00a0pausa.',
  }),

  latest: 'La tua ultima\u00a0sessione',
  latestScored: 'Ultima sessione: {percent}',

  voiceSaved: 'La tua impronta vocale è stata\u00a0conservata',
  voiceTwin: 'La tua voce gemella: {singer}',
  voiceRange: 'Estensione da {low} a {high}',

  // ── A place in the league ──
  league: 'Lega',
  leagueTitle: 'Questa settimana sei nella lega {league}.',
  leagueUnnamed:
    'La settimana in corso della tua lega è nei tuoi\u00a0progressi.',
  leagueReason:
    'Il tuo posto attuale nella lega è il risultato recente più\u00a0evidente.',
  leagueRank: 'Posto attuale',
  leaguePoints: 'Punti nella lega',
} satisfies Translation<ProgressMomentMessages>)
