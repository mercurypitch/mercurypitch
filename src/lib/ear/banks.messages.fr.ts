// ============================================================
// The Ear Lab's item banks, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// On a Leap pad an interval has one line, so its `mineure` and `majeure` are
// `min.` and `maj.` there, and a second and a seventh have a figure: `2de`,
// `7e`. The short forms put the figure first, as a French theory book does:
// `3m`, `4J` (`juste`). A chord's sign is a chord chart's, and its name agrees
// with `accord`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarBanksMessages } from './banks.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-banks.fr',
  {
    // ── Leap: the interval between two notes ──
    minorSecond: '2de\u00a0min.',
    minorSecondShort: '2m',
    majorSecond: '2de\u00a0maj.',
    majorSecondShort: '2M',
    minorThird: 'Tierce\u00a0min.',
    minorThirdShort: '3m',
    majorThird: 'Tierce\u00a0maj.',
    majorThirdShort: '3M',
    perfectFourth: 'Quarte',
    perfectFourthShort: '4J',
    tritone: 'Triton',
    tritoneShort: 'TT',
    perfectFifth: 'Quinte',
    perfectFifthShort: '5J',
    minorSixth: 'Sixte\u00a0min.',
    minorSixthShort: '6m',
    majorSixth: 'Sixte\u00a0maj.',
    majorSixthShort: '6M',
    minorSeventh: '7e\u00a0min.',
    minorSeventhShort: '7m',
    majorSeventh: '7e\u00a0maj.',
    majorSeventhShort: '7M',
    octave: 'Octave',
    octaveShort: '8J',

    // ── Stack: a chord's quality ──
    major: 'Majeur',
    majorShort: 'Maj',
    minor: 'Mineur',
    minorShort: 'Min',
    diminished: 'Diminué',
    diminishedShort: 'Dim',
    augmented: 'Augmenté',
    augmentedShort: 'Aug',
    suspendedFourth: 'Suspendu',
    suspendedFourthShort: 'Sus4',
    dominantSeventh: 'Septième',
    dominantSeventhShort: '7',

    // ── Contour: how far apart its two tones are ──
    wideLeaps: 'Grands sauts',
    wholeSteps: 'Tons',
    halfSteps: 'Demi-tons',
    quarterTones: 'Quarts de ton',
    hairlineGaps: 'Écarts d’un cheveu',

    // ── Pulse and the Chart: a bar of rhythm ──
    threeQuarters: 'Trois noires',
    threeQuartersShort: '3\u00a0noires',
    fourQuarters: 'Quatre noires',
    fourQuartersShort: '4\u00a0noires',
    restOnTwo: 'Un silence sur le deuxième temps',
    restOnTwoShort: 'silence sur\u00a02',
    andOfTwo: 'Le «\u00a0et\u00a0» du deux',
    andOfTwoShort: 'et du\u00a02',
    eighthsOnOne: 'Croches sur le premier temps',
    eighthsOnOneShort: 'croches sur\u00a01',
    offTheBeat: 'À contretemps',
    offTheBeatShort: 'à contretemps',
    eighthRun: 'Une suite de croches',
    eighthRunShort: 'suite de croches',
    tripletOnOne: 'Un triolet sur le premier temps',
    tripletOnOneShort: 'triolet sur\u00a01',
    tripletOnTwo: 'Un triolet sur le deuxième temps',
    tripletOnTwoShort: 'triolet sur\u00a02',
    sixteenthsOnOne: 'Doubles croches sur le premier temps',
    sixteenthsOnOneShort: 'doubles croches sur\u00a01',
    gallop: 'Un galop',
    gallopShort: 'galop',
    mixedSubdivisions: 'Subdivisions mélangées',
    mixedSubdivisionsShort: 'mélange',
    overTheBarline: 'D’une mesure à l’autre',
    overTheBarlineShort: '2\u00a0mesures · et',
    // Air is the empty bar after the figure: `de l’air` would be a melody.
    tripletWithAir: 'Un triolet, puis du silence',
    tripletWithAirShort: '2\u00a0mesures · triolet',
    sixteenthsWithAir: 'Doubles croches, puis du silence',
    sixteenthsWithAirShort: '2\u00a0mesures · doubles croches',

    // ── Echo: a phrase to tap back, by its length and its shape ──
    echoSteps: '3 · notes voisines',
    echoTriad: '3 · triade',
    echoStepsDown: '3 · notes voisines, en descendant',
    // Up and back to where it began: a `gruppetto` goes round one note.
    echoTurn: '4 · demi-tour',
    echoScaleDown: '5 · gamme descendante',
    echoWalkUp: '4 · notes voisines, en montant',
    echoFifth: '4 · quinte',
    echoArch: '5 · arche',
    echoToHome: '4 · retour à la maison',
    echoLeaps: '4 · sauts',
    echoFall: '5 · descente',
    echoSixth: '6 · sixte',
    echoCascade: '6 · cascade',
    echoWide: '6 · grands écarts',
  } satisfies Translation<EarBanksMessages>,
  {
    sameAsEnglish: [
      'tritoneShort',
      'octave',
      'majorShort',
      'minorShort',
      'diminishedShort',
      'augmentedShort',
      'suspendedFourthShort',
      'echoCascade',
    ],
  },
)
