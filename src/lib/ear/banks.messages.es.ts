// ============================================================
// The Ear Lab's item banks, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// On a pad an ordinal is written in figures, `2.ª menor`: in words it runs
// past the one line a Leap pad has. The short forms put the figure first, as
// Spanish theory books do: `3m`, `4J`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarBanksMessages } from './banks.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-banks.es',
  {
    // ── Leap: the interval between two notes ──
    minorSecond: '2.ª menor',
    minorSecondShort: '2m',
    majorSecond: '2.ª mayor',
    majorSecondShort: '2M',
    minorThird: '3.ª menor',
    minorThirdShort: '3m',
    majorThird: '3.ª mayor',
    majorThirdShort: '3M',
    perfectFourth: '4.ª justa',
    perfectFourthShort: '4J',
    tritone: 'Tritono',
    tritoneShort: 'TT',
    perfectFifth: '5.ª justa',
    perfectFifthShort: '5J',
    minorSixth: '6.ª menor',
    minorSixthShort: '6m',
    majorSixth: '6.ª mayor',
    majorSixthShort: '6M',
    minorSeventh: '7.ª menor',
    minorSeventhShort: '7m',
    majorSeventh: '7.ª mayor',
    majorSeventhShort: '7M',
    octave: 'Octava',
    octaveShort: '8J',

    // ── Stack: a chord's quality ──
    major: 'Mayor',
    majorShort: 'May',
    minor: 'Menor',
    minorShort: 'Men',
    diminished: 'Disminuido',
    diminishedShort: 'Dis',
    augmented: 'Aumentado',
    augmentedShort: 'Aum',
    suspendedFourth: '4.ª suspendida',
    suspendedFourthShort: 'Sus4',
    dominantSeventh: '7.ª de dominante',
    dominantSeventhShort: '7',

    // ── Contour: how far apart its two tones are ──
    wideLeaps: 'Saltos amplios',
    wholeSteps: 'Dos semitonos',
    halfSteps: 'Semitonos',
    quarterTones: 'Cuartos de tono',
    hairlineGaps: 'Diferencias de un pelo',

    // ── Pulse and the Chart: a bar of rhythm ──
    threeQuarters: 'Tres negras',
    threeQuartersShort: '3 negras',
    fourQuarters: 'Cuatro negras',
    fourQuartersShort: '4 negras',
    restOnTwo: 'Un silencio en el dos',
    restOnTwoShort: 'silencio en 2',
    andOfTwo: 'La «y» del dos',
    andOfTwoShort: 'la «y» del 2',
    eighthsOnOne: 'Corcheas en el uno',
    eighthsOnOneShort: 'corcheas en 1',
    offTheBeat: 'A contratiempo',
    offTheBeatShort: 'a contratiempo',
    eighthRun: 'Corcheas seguidas',
    eighthRunShort: 'corcheas seguidas',
    tripletOnOne: 'Un tresillo en el uno',
    tripletOnOneShort: 'tresillo en 1',
    tripletOnTwo: 'Un tresillo en el dos',
    tripletOnTwoShort: 'tresillo en 2',
    sixteenthsOnOne: 'Semicorcheas en el uno',
    sixteenthsOnOneShort: 'semicorcheas en 1',
    gallop: 'Un galope',
    gallopShort: 'galope',
    mixedSubdivisions: 'Subdivisiones mezcladas',
    mixedSubdivisionsShort: 'mezcla',
    overTheBarline: 'De un compás al siguiente',
    overTheBarlineShort: '2 compases · y',
    tripletWithAir: 'Un tresillo con aire',
    tripletWithAirShort: '2 compases · tresillo',
    sixteenthsWithAir: 'Semicorcheas con aire',
    sixteenthsWithAirShort: '2 compases · semicorcheas',

    // ── Echo: a phrase to tap back, by its length and its shape ──
    echoSteps: '3 · notas vecinas',
    echoTriad: '3 · tríada',
    echoStepsDown: '3 · notas vecinas, bajando',
    echoTurn: '4 · giro',
    echoScaleDown: '5 · escala hacia abajo',
    echoWalkUp: '4 · subida paso a paso',
    echoFifth: '4 · quinta',
    echoArch: '5 · arco',
    echoToHome: '4 · vuelta a casa',
    echoLeaps: '4 · saltos',
    echoFall: '5 · caída',
    echoSixth: '6 · sexta',
    echoCascade: '6 · cascada',
    echoWide: '6 · amplia',
  } satisfies Translation<EarBanksMessages>,
  { sameAsEnglish: ['tritoneShort', 'suspendedFourthShort'] },
)
