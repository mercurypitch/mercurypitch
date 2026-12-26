// ============================================================
// The Ear Lab's item banks, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// An interval is written as piano lessons write it, `6ª maggiore`, and its sign
// is `6M`. A fourth and a fifth are never `4G` and `5G`, a phone's network.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarBanksMessages } from './banks.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-banks.it',
  {
    // ── Leap: the interval between two notes ──
    minorSecond: '2ª\u00a0minore',
    minorSecondShort: '2m',
    majorSecond: '2ª\u00a0maggiore',
    majorSecondShort: '2M',
    minorThird: '3ª\u00a0minore',
    minorThirdShort: '3m',
    majorThird: '3ª\u00a0maggiore',
    majorThirdShort: '3M',
    perfectFourth: 'Quarta',
    perfectFourthShort: '4ª',
    tritone: 'Tritono',
    tritoneShort: 'TT',
    perfectFifth: 'Quinta',
    perfectFifthShort: '5ª',
    minorSixth: '6ª\u00a0minore',
    minorSixthShort: '6m',
    majorSixth: '6ª\u00a0maggiore',
    majorSixthShort: '6M',
    minorSeventh: '7ª\u00a0minore',
    minorSeventhShort: '7m',
    majorSeventh: '7ª\u00a0maggiore',
    majorSeventhShort: '7M',
    octave: 'Ottava',
    octaveShort: '8ª',

    // ── Stack: a chord's quality ──
    // The first five agree with `accordo`; the last is short for `accordo di
    // settima`.
    major: 'Maggiore',
    majorShort: 'Maj',
    minor: 'Minore',
    minorShort: 'Min',
    diminished: 'Diminuito',
    diminishedShort: 'Dim',
    augmented: 'Aumentato',
    augmentedShort: 'Aug',
    suspendedFourth: 'Sospeso',
    suspendedFourthShort: 'Sus4',
    dominantSeventh: 'Settima',
    dominantSeventhShort: '7',

    // ── Contour: how far apart its two tones are ──
    wideLeaps: 'Salti ampi',
    wholeSteps: 'Toni',
    halfSteps: 'Semitoni',
    quarterTones: 'Quarti di tono',
    hairlineGaps: 'Distanze di un pelo',

    // ── Pulse and the Chart: a bar of rhythm ──
    // `Tre quarti` alone would be the meter 3/4.
    threeQuarters: 'Tre note da un quarto',
    threeQuartersShort: '3\u00a0quarti',
    fourQuarters: 'Quattro note da un quarto',
    fourQuartersShort: '4\u00a0quarti',
    restOnTwo: 'Una pausa sul secondo battito',
    restOnTwoShort: 'pausa sul\u00a02',
    andOfTwo: 'Sull’“e” del due',
    andOfTwoShort: 'e del\u00a02',
    eighthsOnOne: 'Ottavi sul primo battito',
    eighthsOnOneShort: 'ottavi sull’1',
    offTheBeat: 'In levare',
    offTheBeatShort: 'in levare',
    eighthRun: 'Ottavi di fila',
    eighthRunShort: 'ottavi di fila',
    tripletOnOne: 'Una terzina sul primo battito',
    tripletOnOneShort: 'terzina sull’1',
    tripletOnTwo: 'Una terzina sul secondo battito',
    tripletOnTwoShort: 'terzina sul\u00a02',
    sixteenthsOnOne: 'Sedicesimi sul primo battito',
    sixteenthsOnOneShort: 'sedicesimi sull’1',
    gallop: 'Un galoppo',
    gallopShort: 'galoppo',
    mixedSubdivisions: 'Suddivisioni miste',
    mixedSubdivisionsShort: 'miste',
    overTheBarline: 'A cavallo di due battute',
    overTheBarlineShort: '2\u00a0battute · e',
    tripletWithAir: 'Una terzina, poi una pausa',
    tripletWithAirShort: '2\u00a0battute · terzina',
    sixteenthsWithAir: 'Sedicesimi, poi una pausa',
    sixteenthsWithAirShort: '2\u00a0battute · sedicesimi',

    // ── Echo: a phrase to tap back, by its length and its shape ──
    echoSteps: '3 · note vicine',
    echoTriad: '3 · triade',
    echoStepsDown: '3 · note vicine, scendendo',
    echoTurn: '4 · ritorno all’inizio',
    echoScaleDown: '5 · scala discendente',
    echoWalkUp: '4 · note vicine, salendo',
    echoFifth: '4 · quinta',
    echoArch: '5 · arco',
    echoToHome: '4 · ritorno a casa',
    echoLeaps: '4 · salti',
    echoFall: '5 · discesa',
    echoSixth: '6 · sesta',
    echoCascade: '6 · cascata',
    echoWide: '6 · salti ampi',
  } satisfies Translation<EarBanksMessages>,
  {
    sameAsEnglish: [
      'tritoneShort',
      'majorShort',
      'minorShort',
      'diminishedShort',
      'augmentedShort',
      'suspendedFourthShort',
    ],
  },
)
