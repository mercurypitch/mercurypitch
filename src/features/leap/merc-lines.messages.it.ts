// ============================================================
// Merc's lines in Leap, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What Merc says aloud is English: each line under it is a subtitle, the
// same thought in the same order. A song's title stands as the object of
// `aprire`, with the quotation marks of leap.messages.it.ts `songShort`:
// after `di` its article would melt.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:leap-merc.it', {
  // ── As the room opens (said aloud) ──
  introLedges:
    'Canto una nota e nomino un salto. Canta la mia nota, poi salta sull’altra sporgenza.',
  introLantern:
    'Ogni nota è una sporgenza. Canta la mia, poi salta: la\u00a0lanterna si accende quando ci\u00a0sei.',
  introMatch: 'Canto io le due note di ogni salto. Ripetile cantando.',

  // ── As he calls a leap (shown only) ──
  callSong: '{leap}: il\u00a0salto che apre {song}. Ecco la mia nota.',
  callMatch:
    '{leap}: così si apre {song}. Le\u00a0due\u00a0note, poi tocca a\u00a0te.',
  callPlain: '{leap}. Ecco la mia nota.',

  // ── After a leap landed (shown only) ──
  landedOn: 'Eccoti su\u00a0{note}.',
  landedLeap: 'Salto di {size} riuscito. Ora il prossimo.',
  songOpens: 'Salto di {size}: quello che apre {song}.',
  songLanded: 'Riuscito. Questo salto apre {song}.',

  // ── After a missed leap (shown only): he sings his note, then the
  // target, up or down from it ──
  missedListen: select({
    up: 'Non proprio. Ascolta: da\u00a0{from} si sale a\u00a0{note}.',
    down: 'Non proprio. Ascolta: da\u00a0{from} si scende a\u00a0{note}.',
  }),
  shortOf: select({
    up: 'Troppo corto. Ascolta: da\u00a0{from} si sale a\u00a0{note}.',
    down: 'Troppo corto. Ascolta: da\u00a0{from} si scende a\u00a0{note}.',
  }),
  overPast: select({
    up: 'Troppo lungo. Ascolta: da\u00a0{from} si sale a\u00a0{note}.',
    down: 'Troppo lungo. Ascolta: da\u00a0{from} si scende a\u00a0{note}.',
  }),
  silentLeap: select({
    up: 'Non ti ho sentito. Canta la mia nota, poi salta. Ascolta: da\u00a0{from} si sale a\u00a0{note}.',
    down: 'Non ti ho sentito. Canta la mia nota, poi salta. Ascolta: da\u00a0{from} si scende a\u00a0{note}.',
  }),

  // ── At the result (said aloud) ──
  allLanded:
    'Tutti i salti riusciti. Quando ti viene facile, prova il livello successivo.',
  allLandedLast: 'Tutti i salti riusciti.',
  mostLanded: 'Una buona sessione. Tocca un salto qui sotto per riascoltarlo.',
  someLanded: 'Senti nella testa la canzone di ogni salto prima di saltare.',
  noneLearning:
    'Per i salti ci vuole qualche sessione. Al\u00a0livello\u00a0Base canto prima io le due note e tu le ripeti.',
  bestNew: 'Un nuovo record a questo livello.',
  silentRun:
    'Questa volta non ho sentito nessuna voce. Tocca il microfono quando vuoi.',
} satisfies Translation<LeapMercMessages>)
