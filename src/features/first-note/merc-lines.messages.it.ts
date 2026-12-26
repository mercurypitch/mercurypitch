// ============================================================
// Merc's lines in First note, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What Merc says aloud is English: each line under it is a subtitle, the
// same thought in the same order.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:first-note-merc.it', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introStop:
    'Faccio partire una canzone e fermo la band dove entra il canto. La prima nota la canti\u00a0tu.',
  introEntry:
    'Quando la band si ferma, entra sulla prima nota, in qualsiasi ottava. La\u00a0linea appare solo dopo.',
  introLine:
    'Quando la band si ferma, canta la prima nota. La\u00a0linea ti mostra dov’è.',

  // ── After an entry (shown only) ──
  onStraight: 'In pieno sulla nota. Ecco il canto, insieme a\u00a0te.',
  onEar:
    'La tua entrata era sulla nota. Senti il canto che si unisce a\u00a0te.',
  foundThere: 'Eccola. Ora il canto entra insieme a\u00a0te.',
  foundStart: 'Trovata. Senti come comincia la frase.',
  missedWas: 'Era {note}. Ascolta la nota, poi l’entrata del canto.',
  missedListen:
    'Questa volta no: era {note}. Ascolta il canto entrare su quella nota.',
  silentSing:
    'Non ti ho sentito. Quando la band si ferma, canta. Era\u00a0{note}.',
  songFailed: 'La canzone non è partita. Tocca il microfono per riprovare.',

  // ── At the result (said aloud) ──
  allOn:
    'Tutte le entrate sulla nota. Sai sentire dove ti aspetta una canzone.',
  mostBar:
    'Una buona sessione. Nell’ultima battuta della band c’è spesso la nota del canto.',
  someHum: 'Canticchia con la band, poi entra dove si ferma.',
  noneLearning:
    'Per entrare su una nota ci vuole pratica. Al\u00a0livello\u00a0Base la linea si vede fin dall’inizio.',
  bestNew: 'Un nuovo record a questo livello.',
  silentRun:
    'Questa volta non ho sentito nessuna voce. Tocca il microfono quando vuoi.',
} satisfies Translation<FirstNoteMercMessages>)
