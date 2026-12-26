// ============================================================
// Merc's lines in Echo, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What Merc says aloud is English: each line under it is a subtitle, the
// same thought in the same order.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EchoMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:echo-merc.it', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introFirst: 'Prima canto io la frase. Poi la ripeti tu.',
  introListen: 'Ascolta la mia frase, poi ripetila cantando.',
  anyEasy: 'Prima canta una nota comoda. Le mie frasi partiranno da lì.',
  anyStart:
    'Comincia da una nota che senti comoda. Ci\u00a0costruirò sopra le mie frasi.',
  foundFirst: 'Eccola: {note}. Arriva la prima frase.',
  foundFrom: 'Vada per {note}. Ecco la mia prima frase.',

  // ── While a phrase is sung back ──
  earlyLast: 'Aspetta la mia ultima nota, poi canta.',
  earlyFinish: 'Lasciami finire la frase, poi ripetila cantando.',
  flatLift: select({
    '1': 'La prima nota era calante. Portala un po’ più su.',
    '2': 'La seconda nota era calante. Portala un po’ più su.',
    '3': 'La terza nota era calante. Portala un po’ più su.',
    '4': 'La quarta nota era calante. Portala un po’ più su.',
    '5': 'La quinta nota era calante. Portala un po’ più su.',
    '6': 'La sesta nota era calante. Portala un po’ più su.',
    other: 'La nota numero\u00a0{nth} era calante. Portala un po’ più su.',
  }),
  flatUp: select({
    '1': 'La prima nota era un po’ calante. Punta più in alto.',
    '2': 'La seconda nota era un po’ calante. Punta più in alto.',
    '3': 'La terza nota era un po’ calante. Punta più in alto.',
    '4': 'La quarta nota era un po’ calante. Punta più in alto.',
    '5': 'La quinta nota era un po’ calante. Punta più in alto.',
    '6': 'La sesta nota era un po’ calante. Punta più in alto.',
    other: 'La nota numero\u00a0{nth} era un po’ calante. Punta più in alto.',
  }),
  sharpEase: select({
    '1': 'La prima nota era crescente. Scendi un po’.',
    '2': 'La seconda nota era crescente. Scendi un po’.',
    '3': 'La terza nota era crescente. Scendi un po’.',
    '4': 'La quarta nota era crescente. Scendi un po’.',
    '5': 'La quinta nota era crescente. Scendi un po’.',
    '6': 'La sesta nota era crescente. Scendi un po’.',
    other: 'La nota numero\u00a0{nth} era crescente. Scendi un po’.',
  }),
  sharpDown: select({
    '1': 'La prima nota era un po’ crescente. Scendi leggermente.',
    '2': 'La seconda nota era un po’ crescente. Scendi leggermente.',
    '3': 'La terza nota era un po’ crescente. Scendi leggermente.',
    '4': 'La quarta nota era un po’ crescente. Scendi leggermente.',
    '5': 'La quinta nota era un po’ crescente. Scendi leggermente.',
    '6': 'La sesta nota era un po’ crescente. Scendi leggermente.',
    other:
      'La nota numero\u00a0{nth} era un po’ crescente. Scendi leggermente.',
  }),
  otherWas: 'Hai cantato {sung}. La nota era {target}.',
  otherLanded: 'La tua nota era {sung}. Io ho cantato {target}.',
  slidLand: 'Centra ogni nota prima di passare alla successiva.',
  slidStay: 'Resta un momento su ogni nota, poi prosegui.',
  silentAfter: 'Non ti ho sentito. Ripeti la frase dopo la mia ultima nota.',
  silentTurn:
    'Non mi è arrivato niente. Dopo la mia ultima nota, tocca a\u00a0te.',

  // ── After each phrase ──
  allCount: plural({
    one: '{n}\u00a0nota su\u00a0{n}. Prossima frase.',
    many: 'Note intonate:\u00a0{n}\u00a0su\u00a0{n}. Prossima frase.',
    other: 'Tutte e\u00a0{n} le note. Prossima frase.',
  }),
  allPitch: 'Tutte intonate. Ecco la prossima frase.',
  someNext: plural({
    one: '{landed}\u00a0su\u00a0{n}. Ora la prossima frase.',
    many: '{landed}\u00a0su\u00a0{n}. Ora la prossima frase.',
    other: '{landed}\u00a0su\u00a0{n}. Ora la prossima frase.',
  }),
  someOn: plural({
    one: 'Note intonate:\u00a0{landed}\u00a0su\u00a0{n}. Prossima frase.',
    many: 'Note intonate:\u00a0{landed}\u00a0su\u00a0{n}. Prossima frase.',
    other: 'Note intonate:\u00a0{landed}\u00a0su\u00a0{n}. Prossima frase.',
  }),
  replayOnce: 'Ancora una volta. Ascolta.',
  replayAgain: 'Eccola di nuovo.',

  // ── At the result: the run's `{n}` notes ──
  resultAll: plural({
    one: '{n}\u00a0nota intonata su\u00a0{n}.',
    many: 'Note intonate:\u00a0{n}\u00a0su\u00a0{n}.',
    other: 'Tutte e\u00a0{n} le note sono intonate.',
  }),
  resultEvery: plural({
    one: 'Tutte le note intonate:\u00a0{n}\u00a0su\u00a0{n}.',
    many: 'Tutte le note intonate:\u00a0{n}\u00a0su\u00a0{n}.',
    other: 'Tutte le note intonate:\u00a0{n}\u00a0su\u00a0{n}.',
  }),
  leapsFlat: 'Nei salti verso l’alto le note erano calanti. Punta più in alto.',
  stepsSharp:
    'Scendendo, le note erano crescenti. Lasciale scendere un po’ di più.',
  endsSlipped:
    'Le ultime note hanno ceduto. Tieni un momento la fine di ogni frase.',
  resultOn: plural({
    one: 'Note intonate:\u00a0{landed}\u00a0su\u00a0{n}.',
    many: 'Note intonate:\u00a0{landed}\u00a0su\u00a0{n}.',
    other: 'Note intonate:\u00a0{landed}\u00a0su\u00a0{n}.',
  }),
  resultStars: plural({
    one: 'Stelle accese:\u00a0{landed}\u00a0su\u00a0{n}.',
    many: 'Stelle accese:\u00a0{landed}\u00a0su\u00a0{n}.',
    other: 'Stelle accese:\u00a0{landed}\u00a0su\u00a0{n}.',
  }),
  bestLevel: plural({
    one: 'Nuovo record al livello {level}:\u00a0{landed}\u00a0su\u00a0{n}.',
    many: 'Nuovo record al livello {level}:\u00a0{landed}\u00a0su\u00a0{n}.',
    other: 'Nuovo record al livello {level}:\u00a0{landed}\u00a0su\u00a0{n}.',
  }),
  againNew: 'Frasi nuove, stesso livello.',
  againFresh: 'Altre frasi. Stesso livello.',

  // ── At rest ──
  restOff:
    'Un minuto senza sentirti: il microfono si è spento. Toccalo per cantare.',
  leftStopped:
    'Hai lasciato l’app e la sessione si è fermata. Tocca il microfono per ricominciare.',
} satisfies Translation<EchoMercMessages>)
