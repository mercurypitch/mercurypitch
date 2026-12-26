// ============================================================
// Merc's lines in Lip roll, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What Merc says aloud is English: each line under it is a subtitle, the
// same thought in the same order. A jump stands `intorno a` its note here:
// `un salto verso C4` would be a jump to C4.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LipRollMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll-merc.it', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introRoll: 'Fai vibrare le labbra, brrr, sali con l’onda e torna giù.',
  introFollow: 'Fai vibrare le labbra, poi segui l’onda su e giù.',
  routineRoll: 'Fai vibrare le labbra, brrr, e segui l’onda.',
  anySet: 'Prima canta una nota comoda. Le\u00a0onde partiranno da lì.',
  foundStart: 'Eccola. La prima onda parte da\u00a0{note}.',

  // ── Before the first wave: the first note plays, then the wave rolls in ──
  listenReach: 'Ecco {note}. Fai vibrare le labbra quando l’onda mi raggiunge.',
  listenRide:
    'Questa è {note}. Cantala con le labbra che vibrano, poi sali con l’onda.',

  // ── Between waves: about the wave just sung ──
  onAir: 'Sull’onda. Fai\u00a0scorrere il fiato.',
  cleanLit: 'Tutta l’onda è illuminata.',
  cleanBreaks: 'Su e giù senza interruzioni.',
  behind: 'Dietro l’onda. Sali prima.',
  ahead: 'Davanti all’onda. Rallenta.',
  shortTop: 'Sotto {top}. Sali fino in cima.',
  pastTop: 'Oltre {top}. Torna giù prima.',
  jump: 'Un salto intorno a\u00a0{note}. Passaci lentamente.',
  break:
    'Il suono si è fermato intorno a\u00a0{note}. Passaci senza fermare il fiato.',
  breath: 'Respira. La prossima onda parte da\u00a0{note}.',
  tipCheeks:
    'Qui non ho sentito niente. Labbra morbide e, se non vibrano, un dito leggero su ogni guancia.',

  // ── At the result: about the whole run ──
  resultClean: 'Tre onde, nessuna interruzione.',
  resultFlip:
    'La voce salta ogni volta intorno a\u00a0{note}. Rallenta in quel punto.',
  resultBreaks:
    'Il suono si ferma intorno a\u00a0{note}. Prendi più fiato e fallo scorrere.',
  tipOo: 'Se le labbra non vibrano, va bene anche “uuu”. Io seguo la nota.',
  resultShort: 'La voce è rimasta sotto le cime. Segui ogni onda fino in cima.',
  result: 'Sull’onda: {pct} del\u00a0tempo.',
  newBest: 'Nuovo record. Sull’onda: {pct} del\u00a0tempo.',
  again: 'Stesse onde, nuovo respiro.',

  // ── The mic closed by itself ──
  restOff:
    'Un minuto senza suoni: il\u00a0microfono si è spento. Toccalo per ricominciare.',
  leftStopped:
    'Hai lasciato l’app e la sessione si è fermata. Tocca il microfono per ricominciare.',
} satisfies Translation<LipRollMercMessages>)
