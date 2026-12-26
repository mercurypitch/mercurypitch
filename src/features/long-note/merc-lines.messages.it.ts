// ============================================================
// Merc's lines in Long note, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What Merc says aloud is English: each line under it is a subtitle, the
// same thought in the same order. `Piena` is said of the lantern, `la` and
// `stabile` of the note, so no line gives the singer a gender.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:long-note-merc.it', {
  // ── As the room opens, and after a take is stopped (said aloud) ──
  introBreathe: 'Inspira, poi tieni la tua nota.',
  introEasy: 'Tieni la tua nota finché resta comoda.',
  introFills: 'Tieni la tua nota. La luce sale finché resti sulla\u00a0nota.',
  anyEasy: 'Canta una nota che ti viene comoda. La trovo\u00a0io.',
  anyFollow: 'Comincia da una nota che senti comoda. Io ti seguo.',

  // ── While the mic listens for the note ──
  listenReady: 'Quando vuoi. Ti ascolto.',
  listenBreathe: 'Prendi fiato, poi canta\u00a0{note}.',

  // ── In the chip while the note is held ──
  lockHold: 'Su {note}. Tienila così.',
  lockRight: 'In pieno su {note}.',
  foundHold: 'Eccola: {note}. Ora tienila.',
  foundThere: 'Vada per {note}. Tienila così.',
  steadyKeep: 'Stabile. Continua così.',
  steadyNice: 'Bella stabile.',
  sharpTouch: 'Un po’ crescente. Scendi leggermente.',
  sharpEase: 'Crescente. Scendi un po’.',
  flatTouch: 'Un po’ calante. Sali leggermente.',
  flatLift: 'Calante. Sali un po’.',
  breakOff: 'Fuori dalla nota. Ritrova {note}.',
  fullKeepGoing: '12\u00a0secondi, piena a metà. Tieni fino in cima.',
  fullHalfway: 'A metà. Tienila per riempire anche la cima.',
  topSteady: 'Stabile. La\u00a0cima si riempie.',
  topRising: 'Bella stabile. La\u00a0cima si riempie.',
  topFilling: 'Sulla nota. La\u00a0cima si riempie.',
  topStay: 'Ancora sulla nota. La\u00a0cima si riempie.',
  topSteadier: 'Per la cima serve una nota più stabile.',
  topStill: 'Sulla nota. Tienila più stabile per la cima.',
  brimLetGo: 'Piena fino in cima. Puoi lasciare la nota.',
  brimGo: 'Piena all’orlo. Lascia la nota quando vuoi.',

  // ── After the take ──
  bestNote: 'Nuovo record su\u00a0{note}!',
  bestLongest: 'Non avevi mai tenuto {note} così a lungo.',
  resultAgain: 'Ben tenuta. Un’altra?',
  resultTwelve:
    'Ben tenuta. 12\u00a0secondi sulla nota riempiono mezza lanterna.',
  resultLonger:
    'Oltre 12\u00a0secondi su\u00a0{note}. Tienila più a lungo per riempire la cima.',
  resultHoldLonger: 'Tieni {note} più a lungo e si riempie anche la cima.',
  resultSteadier:
    'Oltre 12\u00a0secondi su\u00a0{note}. Una nota più stabile riempie la cima.',
  resultStiller: 'Tieni {note} più stabile per riempire di più la cima.',
  resultBrimOn: 'Lanterna piena fino all’orlo su\u00a0{note}.',
  resultTop: 'Su {note} hai riempito la lanterna fino in cima.',
  missedHear: 'Tocca {note} per sentire la nota, poi riprova.',
  missedNever: 'Mai in pieno su\u00a0{note}. Ascolta la nota, poi riprova.',
  againFresh: 'Stessa nota, nuovo respiro.',
  againTwo: 'Ancora una volta. Prima inspira.',

  // ── At rest ──
  sleepWake: 'Canta {note} per svegliarmi.',
  sleepAny: 'Canta una nota qualsiasi per svegliarmi.',
  restQuiet:
    'Un minuto senza sentirti: il microfono si è spento. Toccalo per cantare.',
  restAgain:
    'Microfono spento dopo un minuto senza sentirti. Toccalo per ricominciare.',
  leftStopped:
    'Hai lasciato l’app e la nota si è fermata. Tocca il microfono per ricominciare.',
} satisfies Translation<LongNoteMercMessages>)
