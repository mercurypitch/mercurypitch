// Merc's lines in Leap in Croatian (hr-HR).
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A song's title keeps its nominative, so the song is the subject; a size
// opens its sentence, with the capital it has in leap.messages.hr.ts.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:leap-merc.hr', {
  // ── As the room opens (said aloud) ──
  introLedges:
    'Pjevam ton i imenujem skok. Otpjevaj moj ton, onda skoči na drugu izbočinu.',
  introLantern:
    'Svaki ton je izbočina. Otpjevaj moj, onda skoči: fenjer se pali kad stigneš.',
  introMatch: 'Pjevam oba tona svakog skoka. Ponovi ih za mnom.',

  // ── As he calls a leap (shown only) ──
  callSong: '{leap}: tako počinje {song}. Evo mog tona.',
  callMatch: '{leap}: tako počinje {song}. Prvo oba tona, onda ti.',
  callPlain: '{leap}. Evo mog tona.',

  // ── After a leap landed (shown only) ──
  landedOn: 'Evo te na {note}.',
  landedLeap: '{size} je uspjela. Sljedeći skok.',
  songOpens: '{size}: tako počinje {song}.',
  songLanded: 'Skok je uspio. Njime počinje {song}.',

  // ── After a missed leap (shown only) ──
  missedListen: select({
    up: 'Ne baš. Slušaj: od {from} gore do {note}.',
    down: 'Ne baš. Slušaj: od {from} dolje do {note}.',
  }),
  shortOf: select({
    up: 'Premalen skok. Slušaj: od {from} gore do {note}.',
    down: 'Premalen skok. Slušaj: od {from} dolje do {note}.',
  }),
  overPast: select({
    up: 'Prevelik skok. Slušaj: od {from} gore do {note}.',
    down: 'Prevelik skok. Slušaj: od {from} dolje do {note}.',
  }),
  silentLeap: select({
    up: 'Nisam te čuo. Otpjevaj moj ton, onda skoči. Slušaj: od {from} gore do {note}.',
    down: 'Nisam te čuo. Otpjevaj moj ton, onda skoči. Slušaj: od {from} dolje do {note}.',
  }),

  // ── At the result (said aloud) ──
  allLanded: 'Svaki skok je uspio. Kad ti ide lako, probaj sljedeću razinu.',
  allLandedLast: 'Svaki skok je uspio.',
  mostLanded: 'Dobar krug. Dodirni skok na popisu da ga opet čuješ.',
  someLanded: 'Prije svakog skoka pusti si njegovu pjesmu u glavi.',
  noneLearning:
    'Za skokove treba nekoliko krugova. Na razini Osnovno prvo ja otpjevam oba tona, onda ti.',
  bestNew: 'Novi rekord na ovoj razini.',
  silentRun: 'U ovom krugu nisam čuo glas. Dodirni mikrofon kad god želiš.',
} satisfies Translation<LeapMercMessages>)
