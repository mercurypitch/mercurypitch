// ============================================================
// The Ear Lab's item banks, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// On a Leap pad an interval has one line, so its `kleine` and `große` are
// `kl.` and `gr.` there. The short forms are the signs of a German music
// exam, small letters and the figure: `k3`, `r4`. A chord's sign is a chord
// chart's, and `Dur` and `Moll` are said in full under it: `Durakkord`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarBanksMessages } from './banks.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-banks.de',
  {
    // ── Leap: the interval between two notes ──
    minorSecond: 'kl. Sekunde',
    minorSecondShort: 'k2',
    majorSecond: 'gr. Sekunde',
    majorSecondShort: 'g2',
    minorThird: 'kl. Terz',
    minorThirdShort: 'k3',
    majorThird: 'gr. Terz',
    majorThirdShort: 'g3',
    perfectFourth: 'Quarte',
    perfectFourthShort: 'r4',
    tritone: 'Tritonus',
    tritoneShort: 'TT',
    perfectFifth: 'Quinte',
    perfectFifthShort: 'r5',
    minorSixth: 'kl. Sexte',
    minorSixthShort: 'k6',
    majorSixth: 'gr. Sexte',
    majorSixthShort: 'g6',
    minorSeventh: 'kl. Septime',
    minorSeventhShort: 'k7',
    majorSeventh: 'gr. Septime',
    majorSeventhShort: 'g7',
    octave: 'Oktave',
    octaveShort: 'r8',

    // ── Stack: a chord's quality ──
    major: 'Durakkord',
    majorShort: 'Dur',
    minor: 'Mollakkord',
    minorShort: 'Moll',
    diminished: 'Vermindert',
    diminishedShort: 'Dim',
    augmented: 'Übermäßig',
    augmentedShort: 'Aug',
    suspendedFourth: 'Quartvorhalt',
    suspendedFourthShort: 'Sus4',
    dominantSeventh: 'Septakkord',
    dominantSeventhShort: '7',

    // ── Contour: how far apart its two tones are ──
    wideLeaps: 'Weite Sprünge',
    wholeSteps: 'Ganztöne',
    halfSteps: 'Halbtöne',
    quarterTones: 'Vierteltöne',
    hairlineGaps: 'Haarfeine Abstände',

    // ── Pulse and the Chart: a bar of rhythm ──
    threeQuarters: 'Drei Viertelnoten',
    threeQuartersShort: '3 Viertel',
    fourQuarters: 'Vier Viertelnoten',
    fourQuartersShort: '4 Viertel',
    restOnTwo: 'Eine Pause auf der Zwei',
    restOnTwoShort: 'Pause auf 2',
    andOfTwo: 'Auf Zwei-und',
    andOfTwoShort: 'auf 2-und',
    eighthsOnOne: 'Achtel auf der Eins',
    eighthsOnOneShort: 'Achtel auf 1',
    offTheBeat: 'Zwischen den Zählzeiten',
    offTheBeatShort: 'zwischen den Zählzeiten',
    eighthRun: 'Durchlaufende Achtel',
    eighthRunShort: 'durchlaufende Achtel',
    tripletOnOne: 'Eine Triole auf der Eins',
    tripletOnOneShort: 'Triole auf 1',
    tripletOnTwo: 'Eine Triole auf der Zwei',
    tripletOnTwoShort: 'Triole auf 2',
    sixteenthsOnOne: 'Sechzehntel auf der Eins',
    sixteenthsOnOneShort: 'Sechzehntel auf 1',
    gallop: 'Ein Galopp',
    gallopShort: 'Galopp',
    mixedSubdivisions: 'Gemischte Unterteilungen',
    mixedSubdivisionsShort: 'gemischt',
    overTheBarline: 'Von einem Takt in den nächsten',
    overTheBarlineShort: '2 Takte · und',
    tripletWithAir: 'Eine Triole mit Luft',
    tripletWithAirShort: '2 Takte · Triole',
    sixteenthsWithAir: 'Sechzehntel mit Luft',
    sixteenthsWithAirShort: '2 Takte · Sechzehntel',

    // ── Echo: a phrase to tap back, by its length and its shape ──
    echoSteps: '3 · Nachbartöne',
    echoTriad: '3 · Dreiklang',
    echoStepsDown: '3 · Nachbartöne abwärts',
    echoTurn: '4 · Wendung',
    echoScaleDown: '5 · Tonleiter abwärts',
    echoWalkUp: '4 · Schritt für Schritt aufwärts',
    echoFifth: '4 · Quinte',
    echoArch: '5 · Bogen',
    echoToHome: '4 · nach Hause',
    echoLeaps: '4 · Sprünge',
    echoFall: '5 · fallend',
    echoSixth: '6 · Sexte',
    echoCascade: '6 · Kaskade',
    echoWide: '6 · weit',
  } satisfies Translation<EarBanksMessages>,
  {
    sameAsEnglish: [
      'tritoneShort',
      'diminishedShort',
      'augmentedShort',
      'suspendedFourthShort',
    ],
  },
)
