// ============================================================
// The names of what the drills ask, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). An
// interval has its Croatian sign, `m` for `mala`, `v` for `velika`, `č` for
// `čista`; a chord's name agrees with `akord`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarBanksMessages } from './banks.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-banks.hr',
  {
    // ── Leap: the interval between two notes ──
    minorSecond: 'm. sekunda',
    minorSecondShort: 'm2',
    majorSecond: 'v. sekunda',
    majorSecondShort: 'v2',
    minorThird: 'm. terca',
    minorThirdShort: 'm3',
    majorThird: 'v. terca',
    majorThirdShort: 'v3',
    perfectFourth: 'kvarta',
    perfectFourthShort: 'č4',
    tritone: 'tritonus',
    tritoneShort: 'TT',
    perfectFifth: 'kvinta',
    perfectFifthShort: 'č5',
    minorSixth: 'm. seksta',
    minorSixthShort: 'm6',
    majorSixth: 'v. seksta',
    majorSixthShort: 'v6',
    minorSeventh: 'm. septima',
    minorSeventhShort: 'm7',
    majorSeventh: 'v. septima',
    majorSeventhShort: 'v7',
    octave: 'oktava',
    octaveShort: 'č8',

    // ── Stack: a chord's quality ──
    major: 'Durski',
    majorShort: 'Dur',
    minor: 'Molski',
    minorShort: 'Mol',
    diminished: 'Smanjeni',
    diminishedShort: 'Dim',
    augmented: 'Povećani',
    augmentedShort: 'Aug',
    suspendedFourth: 'Suspendirani',
    suspendedFourthShort: 'Sus4',
    dominantSeventh: 'Dominantni',
    dominantSeventhShort: '7',

    // ── Contour: how far apart its two tones are ──
    wideLeaps: 'Veliki skokovi',
    wholeSteps: 'Cijeli tonovi',
    halfSteps: 'Polutonovi',
    quarterTones: 'Četvrttonovi',
    hairlineGaps: 'Razlike za dlaku',

    // ── Pulse and the Chart: a bar of rhythm ──
    threeQuarters: 'Tri četvrtinke',
    threeQuartersShort: '3\u00a0četvrtinke',
    fourQuarters: 'Četiri četvrtinke',
    fourQuartersShort: '4\u00a0četvrtinke',
    restOnTwo: 'Pauza na drugu dobu',
    restOnTwoShort: 'pauza na\u00a02',
    andOfTwo: 'Na „i” druge dobe',
    andOfTwoShort: '„i” od\u00a02',
    eighthsOnOne: 'Osminke na prvu dobu',
    eighthsOnOneShort: 'osminke na\u00a01',
    offTheBeat: 'Između doba',
    offTheBeatShort: 'između doba',
    eighthRun: 'Niz osminki',
    eighthRunShort: 'niz osminki',
    tripletOnOne: 'Triola na prvu dobu',
    tripletOnOneShort: 'triola na\u00a01',
    tripletOnTwo: 'Triola na drugu dobu',
    tripletOnTwoShort: 'triola na\u00a02',
    sixteenthsOnOne: 'Šesnaestinke na prvu dobu',
    sixteenthsOnOneShort: 'šesnaestinke na\u00a01',
    gallop: 'Galop',
    gallopShort: 'galop',
    mixedSubdivisions: 'Miješane podjele',
    mixedSubdivisionsShort: 'miješano',
    overTheBarline: 'Preko taktne crte',
    overTheBarlineShort: '2\u00a0takta · „i”',
    tripletWithAir: 'Triola pa pauza',
    tripletWithAirShort: '2\u00a0takta · triola',
    sixteenthsWithAir: 'Šesnaestinke pa pauza',
    sixteenthsWithAirShort: '2\u00a0takta · šesnaestinke',

    // ── Echo: a phrase to tap back, by its length and its shape ──
    echoSteps: '3 · po susjednim tonovima',
    echoTriad: '3 · trozvuk',
    echoStepsDown: '3 · niz ljestvicu',
    echoTurn: '4 · povratak na početak',
    echoScaleDown: '5 · niz ljestvicu',
    echoWalkUp: '4 · uz ljestvicu',
    echoFifth: '4 · kvinta',
    echoArch: '5 · gore pa dolje',
    echoToHome: '4 · povratak kući',
    echoLeaps: '4 · skokovi',
    echoFall: '5 · prema dolje',
    echoSixth: '6 · seksta',
    echoCascade: '6 · kaskada',
    echoWide: '6 · veliki skokovi',
  } satisfies Translation<EarBanksMessages>,
  {
    sameAsEnglish: [
      'minorSecondShort',
      'minorThirdShort',
      'tritoneShort',
      'minorSixthShort',
      'minorSeventhShort',
      'diminishedShort',
      'augmentedShort',
      'suspendedFourthShort',
    ],
  },
)
