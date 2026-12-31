// Merc's lines in Echo in Croatian (hr-HR).
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// "All {n}" agrees with its number: `Svaki od 21 tona je`, `Sva 3 tona su`,
// `Svih 5 tonova je`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EchoMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:echo-merc.hr', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introFirst: 'Ja pjevam prvi. Onda ponovi za mnom.',
  introListen: 'Poslušaj moju frazu, onda je ponovi.',
  anyEasy: 'Prvo otpjevaj ton koji ti leži. Od njega počinju moje fraze.',
  anyStart: 'Počni od tona koji ti leži. Na njemu ću graditi fraze.',
  foundFirst: 'Evo ga: {note}. Stiže prva fraza.',
  foundFrom: 'Neka bude {note}. Evo moje prve fraze.',

  // ── While a phrase is sung back ──
  earlyLast: 'Pričekaj moj zadnji ton, onda pjevaj.',
  earlyFinish: 'Pusti me da završim, onda ponovi.',
  flatLift: select({
    '1': 'Prvi ton je bio prenizak. Otpjevaj ga malo više.',
    '2': 'Drugi ton je bio prenizak. Otpjevaj ga malo više.',
    '3': 'Treći ton je bio prenizak. Otpjevaj ga malo više.',
    '4': 'Četvrti ton je bio prenizak. Otpjevaj ga malo više.',
    '5': 'Peti ton je bio prenizak. Otpjevaj ga malo više.',
    '6': 'Šesti ton je bio prenizak. Otpjevaj ga malo više.',
    other: '{nth}.\u00a0ton je bio prenizak. Otpjevaj ga malo više.',
  }),
  flatUp: select({
    '1': 'Prvi ton je bio za nijansu prenizak. Ciljaj više.',
    '2': 'Drugi ton je bio za nijansu prenizak. Ciljaj više.',
    '3': 'Treći ton je bio za nijansu prenizak. Ciljaj više.',
    '4': 'Četvrti ton je bio za nijansu prenizak. Ciljaj više.',
    '5': 'Peti ton je bio za nijansu prenizak. Ciljaj više.',
    '6': 'Šesti ton je bio za nijansu prenizak. Ciljaj više.',
    other: '{nth}.\u00a0ton je bio za nijansu prenizak. Ciljaj više.',
  }),
  sharpEase: select({
    '1': 'Prvi ton je otišao previsoko. Ciljaj malo niže.',
    '2': 'Drugi ton je otišao previsoko. Ciljaj malo niže.',
    '3': 'Treći ton je otišao previsoko. Ciljaj malo niže.',
    '4': 'Četvrti ton je otišao previsoko. Ciljaj malo niže.',
    '5': 'Peti ton je otišao previsoko. Ciljaj malo niže.',
    '6': 'Šesti ton je otišao previsoko. Ciljaj malo niže.',
    other: '{nth}.\u00a0ton je otišao previsoko. Ciljaj malo niže.',
  }),
  sharpDown: select({
    '1': 'Prvi ton je bio za nijansu previsok. Otpjevaj ga malo niže.',
    '2': 'Drugi ton je bio za nijansu previsok. Otpjevaj ga malo niže.',
    '3': 'Treći ton je bio za nijansu previsok. Otpjevaj ga malo niže.',
    '4': 'Četvrti ton je bio za nijansu previsok. Otpjevaj ga malo niže.',
    '5': 'Peti ton je bio za nijansu previsok. Otpjevaj ga malo niže.',
    '6': 'Šesti ton je bio za nijansu previsok. Otpjevaj ga malo niže.',
    other: '{nth}.\u00a0ton je bio za nijansu previsok. Otpjevaj ga malo niže.',
  }),
  otherWas: 'Tvoj ton je bio {sung}, a traženi {target}.',
  otherLanded: 'Čuo sam {sung}. Ja sam otpjevao {target}.',
  slidLand: 'Uhvati svaki ton prije nego što kreneš na sljedeći.',
  slidStay: 'Ostani trenutak na svakom tonu, onda idi dalje.',
  silentAfter: 'Nisam te čuo. Ponovi frazu nakon mog zadnjeg tona.',
  silentTurn:
    'Ništa nije stiglo do mene. Kad moj zadnji ton utihne, ti si na redu.',

  // ── After each phrase ──
  allCount: plural({
    one: 'Svaki od {n}\u00a0tona je čist. Sljedeća fraza.',
    few: 'Sva {n}\u00a0tona su čista. Sljedeća fraza.',
    other: 'Svih {n}\u00a0tonova je čisto. Sljedeća fraza.',
  }),
  allPitch: 'Sve je čisto. Stiže sljedeća fraza.',
  someNext: plural({
    one: 'Čisto:\u00a0{landed}\u00a0od\u00a0{n}. Sljedeća fraza.',
    few: 'Čisto:\u00a0{landed}\u00a0od\u00a0{n}. Sljedeća fraza.',
    other: 'Čisto:\u00a0{landed}\u00a0od\u00a0{n}. Sljedeća fraza.',
  }),
  someOn: plural({
    one: 'Čisti tonovi: {landed}\u00a0od\u00a0{n}. Sljedeća fraza.',
    few: 'Čisti tonovi: {landed}\u00a0od\u00a0{n}. Sljedeća fraza.',
    other: 'Čisti tonovi: {landed}\u00a0od\u00a0{n}. Sljedeća fraza.',
  }),
  replayOnce: 'Još jednom. Slušaj.',
  replayAgain: 'Evo je opet.',

  // ── At the result: the run's `{n}` notes ──
  resultAll: plural({
    one: 'Svaki od {n}\u00a0tona je čist.',
    few: 'Sva {n}\u00a0tona su čista.',
    other: 'Svih {n}\u00a0tonova je čisto.',
  }),
  resultEvery: plural({
    one: 'Svaki ton je čist: {n}\u00a0od\u00a0{n}.',
    few: 'Svaki ton je čist: {n}\u00a0od\u00a0{n}.',
    other: 'Svaki ton je čist: {n}\u00a0od\u00a0{n}.',
  }),
  leapsFlat: 'Skokovi prema gore su bili preniski. Kad skačeš, ciljaj više.',
  stepsSharp: 'Tonovi niz ljestvicu su bili previsoki. Ciljaj malo niže.',
  endsSlipped:
    'Zadnji tonovi su pobjegli. Na kraju svake fraze drži ton malo dulje.',
  resultOn: plural({
    one: 'Čisti tonovi: {landed}\u00a0od\u00a0{n}.',
    few: 'Čisti tonovi: {landed}\u00a0od\u00a0{n}.',
    other: 'Čisti tonovi: {landed}\u00a0od\u00a0{n}.',
  }),
  resultStars: plural({
    one: 'Upaljene zvijezde: {landed}\u00a0od\u00a0{n}.',
    few: 'Upaljene zvijezde: {landed}\u00a0od\u00a0{n}.',
    other: 'Upaljene zvijezde: {landed}\u00a0od\u00a0{n}.',
  }),
  bestLevel: plural({
    one: 'Novi rekord na razini {level}: {landed}\u00a0od\u00a0{n}.',
    few: 'Novi rekord na razini {level}: {landed}\u00a0od\u00a0{n}.',
    other: 'Novi rekord na razini {level}: {landed}\u00a0od\u00a0{n}.',
  }),
  againNew: 'Nove fraze, ista razina.',
  againFresh: 'Druge fraze. Razina je ista.',

  // ── At rest ──
  restOff:
    'Cijelu minutu te nisam čuo, pa se mikrofon isključio. Dodirni ga i pjevaj.',
  leftStopped:
    'Krug staje kad izađeš iz aplikacije. Dodirni mikrofon i kreni ispočetka.',
} satisfies Translation<EchoMercMessages>)
