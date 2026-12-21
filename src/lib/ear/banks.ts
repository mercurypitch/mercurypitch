// ============================================================
// Ear Lab — identification item banks (Leap, Stack, Contour).
//
// Home has its own bespoke bank (item-bank.ts) because of the
// cadence machinery; every other identification drill shares this
// generic shape: items with stable ids, authored seed difficulties
// that self-calibrate until frozen, and one picker that serves the
// player's desirable-difficulty band without back-to-back repeats.
//
// Item payloads are plain numbers (semitones, chord intervals,
// gap cents) so the banks stay data — the drill specs turn them
// into sound.
//
// An item's words are messages (banks.messages.ts), each a getter read
// where a screen draws it. Never spread an item at module scope: a spread
// reads its words once, in English, and keeps them. Echo's names are
// solfège, which is data like a note's name, and stay here.
// ============================================================

import { EAR_BANKS } from './banks.messages'
import type { Rating } from './elo'
import { targetDifficulty } from './elo'

export interface EarBankItem {
  /** Stable id — Elo state and confusion counts key off this. */
  itemId: string
  /** Short label (button face, confusion axes). */
  label: string
  /** Longer name (button subtitle, reveal copy). */
  name: string
  /** Authored starting difficulty on the Elo scale. */
  seed: number
  /** Drill-specific numbers (semitones, intervals, cents…). */
  payload: readonly number[]
}

// ── Leap: interval identification (the supporting drill) ────────

/** Seeds follow the well-worn difficulty ladder: the frame intervals
 *  (octave, fifth, fourth) come easiest, the tritone and the wide
 *  minor intervals hardest. */
export const LEAP_BANK: readonly EarBankItem[] = [
  {
    itemId: 'leap:m2',
    get label(): string {
      return EAR_BANKS.minorSecondShort
    },
    get name(): string {
      return EAR_BANKS.minorSecond
    },
    seed: 1150,
    payload: [1],
  },
  {
    itemId: 'leap:M2',
    get label(): string {
      return EAR_BANKS.majorSecondShort
    },
    get name(): string {
      return EAR_BANKS.majorSecond
    },
    seed: 1100,
    payload: [2],
  },
  {
    itemId: 'leap:m3',
    get label(): string {
      return EAR_BANKS.minorThirdShort
    },
    get name(): string {
      return EAR_BANKS.minorThird
    },
    seed: 1150,
    payload: [3],
  },
  {
    itemId: 'leap:M3',
    get label(): string {
      return EAR_BANKS.majorThirdShort
    },
    get name(): string {
      return EAR_BANKS.majorThird
    },
    seed: 1100,
    payload: [4],
  },
  {
    itemId: 'leap:P4',
    get label(): string {
      return EAR_BANKS.perfectFourthShort
    },
    get name(): string {
      return EAR_BANKS.perfectFourth
    },
    seed: 1050,
    payload: [5],
  },
  {
    itemId: 'leap:TT',
    get label(): string {
      return EAR_BANKS.tritoneShort
    },
    get name(): string {
      return EAR_BANKS.tritone
    },
    seed: 1400,
    payload: [6],
  },
  {
    itemId: 'leap:P5',
    get label(): string {
      return EAR_BANKS.perfectFifthShort
    },
    get name(): string {
      return EAR_BANKS.perfectFifth
    },
    seed: 1000,
    payload: [7],
  },
  {
    itemId: 'leap:m6',
    get label(): string {
      return EAR_BANKS.minorSixthShort
    },
    get name(): string {
      return EAR_BANKS.minorSixth
    },
    seed: 1350,
    payload: [8],
  },
  {
    itemId: 'leap:M6',
    get label(): string {
      return EAR_BANKS.majorSixthShort
    },
    get name(): string {
      return EAR_BANKS.majorSixth
    },
    seed: 1250,
    payload: [9],
  },
  {
    itemId: 'leap:m7',
    get label(): string {
      return EAR_BANKS.minorSeventhShort
    },
    get name(): string {
      return EAR_BANKS.minorSeventh
    },
    seed: 1300,
    payload: [10],
  },
  {
    itemId: 'leap:M7',
    get label(): string {
      return EAR_BANKS.majorSeventhShort
    },
    get name(): string {
      return EAR_BANKS.majorSeventh
    },
    seed: 1350,
    payload: [11],
  },
  {
    itemId: 'leap:P8',
    get label(): string {
      return EAR_BANKS.octaveShort
    },
    get name(): string {
      return EAR_BANKS.octave
    },
    seed: 950,
    payload: [12],
  },
]

// ── Stack: chord quality ────────────────────────────────────────

/** Payload = intervals above the root. Major/minor anchor the scale;
 *  augmented is famously the last quality ears untangle. */
export const STACK_BANK: readonly EarBankItem[] = [
  {
    itemId: 'stack:maj',
    get label(): string {
      return EAR_BANKS.majorShort
    },
    get name(): string {
      return EAR_BANKS.major
    },
    seed: 950,
    payload: [4, 7],
  },
  {
    itemId: 'stack:min',
    get label(): string {
      return EAR_BANKS.minorShort
    },
    get name(): string {
      return EAR_BANKS.minor
    },
    seed: 1000,
    payload: [3, 7],
  },
  {
    itemId: 'stack:dim',
    get label(): string {
      return EAR_BANKS.diminishedShort
    },
    get name(): string {
      return EAR_BANKS.diminished
    },
    seed: 1300,
    payload: [3, 6],
  },
  {
    itemId: 'stack:aug',
    get label(): string {
      return EAR_BANKS.augmentedShort
    },
    get name(): string {
      return EAR_BANKS.augmented
    },
    seed: 1400,
    payload: [4, 8],
  },
  {
    itemId: 'stack:sus4',
    get label(): string {
      return EAR_BANKS.suspendedFourthShort
    },
    get name(): string {
      return EAR_BANKS.suspendedFourth
    },
    seed: 1200,
    payload: [5, 7],
  },
  {
    itemId: 'stack:dom7',
    get label(): string {
      return EAR_BANKS.dominantSeventhShort
    },
    get name(): string {
      return EAR_BANKS.dominantSeventh
    },
    seed: 1150,
    payload: [4, 7, 10],
  },
]

// ── Contour: up / down / same, at speed ─────────────────────────

/** Items are gap tiers, not answers: every trial draws its direction
 *  fresh (up, down or same at equal odds) and the tier only sets how
 *  far apart the two tones sit. The 25-cent tier deliberately dips
 *  toward Hairline territory — the drills meet where discrimination
 *  becomes contour. Payload = [gap in cents]. A label is the gap itself,
 *  a number and its sign, so it is no message. */
export const CONTOUR_BANK: readonly EarBankItem[] = [
  {
    itemId: 'contour:400',
    label: '400¢',
    get name(): string {
      return EAR_BANKS.wideLeaps
    },
    seed: 900,
    payload: [400],
  },
  {
    itemId: 'contour:200',
    label: '200¢',
    get name(): string {
      return EAR_BANKS.wholeSteps
    },
    seed: 1050,
    payload: [200],
  },
  {
    itemId: 'contour:100',
    label: '100¢',
    get name(): string {
      return EAR_BANKS.halfSteps
    },
    seed: 1200,
    payload: [100],
  },
  {
    itemId: 'contour:50',
    label: '50¢',
    get name(): string {
      return EAR_BANKS.quarterTones
    },
    seed: 1350,
    payload: [50],
  },
  {
    itemId: 'contour:25',
    label: '25¢',
    get name(): string {
      return EAR_BANKS.hairlineGaps
    },
    seed: 1500,
    payload: [25],
  },
]

// ── Pulse: rhythm dictation, tapped back ────────────────────────

/** Onsets in beats; an onset at 4 or beyond crosses into a second
 *  bar (`barBeats` in rhythm-take reads the span off the payload).
 *  Seeds climb with the finest subdivision in the pattern (quarters,
 *  eighths, triplets, sixteenths) and with the count of onsets;
 *  `rhythm-take.ts` reads the tolerance tier straight off the
 *  payload. The two-bar items give the faster subdivisions air —
 *  a figure, then room — instead of squeezing more taps into one
 *  bar than a pointer can land. */
export const PULSE_BANK: readonly EarBankItem[] = [
  {
    itemId: 'p-q3',
    get label(): string {
      return EAR_BANKS.threeQuartersShort
    },
    get name(): string {
      return EAR_BANKS.threeQuarters
    },
    seed: 900,
    payload: [0, 1, 2],
  },
  {
    itemId: 'p-q4',
    get label(): string {
      return EAR_BANKS.fourQuartersShort
    },
    get name(): string {
      return EAR_BANKS.fourQuarters
    },
    seed: 950,
    payload: [0, 1, 2, 3],
  },
  {
    itemId: 'p-q-rest',
    get label(): string {
      return EAR_BANKS.restOnTwoShort
    },
    get name(): string {
      return EAR_BANKS.restOnTwo
    },
    seed: 1000,
    payload: [0, 2, 3],
  },
  {
    itemId: 'p-e-and',
    get label(): string {
      return EAR_BANKS.andOfTwoShort
    },
    get name(): string {
      return EAR_BANKS.andOfTwo
    },
    seed: 1100,
    payload: [0, 1, 1.5, 2],
  },
  {
    itemId: 'p-e-one',
    get label(): string {
      return EAR_BANKS.eighthsOnOneShort
    },
    get name(): string {
      return EAR_BANKS.eighthsOnOne
    },
    seed: 1150,
    payload: [0, 0.5, 1, 2, 3],
  },
  {
    itemId: 'p-e-off',
    get label(): string {
      return EAR_BANKS.offTheBeatShort
    },
    get name(): string {
      return EAR_BANKS.offTheBeat
    },
    seed: 1250,
    payload: [0.5, 1, 2.5, 3],
  },
  {
    itemId: 'p-e-run',
    get label(): string {
      return EAR_BANKS.eighthRunShort
    },
    get name(): string {
      return EAR_BANKS.eighthRun
    },
    seed: 1300,
    payload: [0, 0.5, 1, 1.5, 2, 3],
  },
  {
    itemId: 'p-t-one',
    get label(): string {
      return EAR_BANKS.tripletOnOneShort
    },
    get name(): string {
      return EAR_BANKS.tripletOnOne
    },
    seed: 1400,
    payload: [0, 1 / 3, 2 / 3, 1],
  },
  {
    itemId: 'p-t-two',
    get label(): string {
      return EAR_BANKS.tripletOnTwoShort
    },
    get name(): string {
      return EAR_BANKS.tripletOnTwo
    },
    seed: 1500,
    payload: [0, 1, 4 / 3, 5 / 3, 2],
  },
  {
    itemId: 'p-s-one',
    get label(): string {
      return EAR_BANKS.sixteenthsOnOneShort
    },
    get name(): string {
      return EAR_BANKS.sixteenthsOnOne
    },
    seed: 1550,
    payload: [0, 0.25, 0.5, 1],
  },
  {
    itemId: 'p-s-gallop',
    get label(): string {
      return EAR_BANKS.gallopShort
    },
    get name(): string {
      return EAR_BANKS.gallop
    },
    seed: 1600,
    payload: [0, 0.75, 1, 2],
  },
  {
    itemId: 'p-s-mixed',
    get label(): string {
      return EAR_BANKS.mixedSubdivisionsShort
    },
    get name(): string {
      return EAR_BANKS.mixedSubdivisions
    },
    seed: 1700,
    payload: [0, 0.5, 0.75, 1, 2.5],
  },
  {
    itemId: 'p-e-across',
    get label(): string {
      return EAR_BANKS.overTheBarlineShort
    },
    get name(): string {
      return EAR_BANKS.overTheBarline
    },
    seed: 1350,
    payload: [0, 1.5, 2, 3, 4, 5.5, 6],
  },
  {
    itemId: 'p-t-air',
    get label(): string {
      return EAR_BANKS.tripletWithAirShort
    },
    get name(): string {
      return EAR_BANKS.tripletWithAir
    },
    seed: 1520,
    payload: [0, 1, 4 / 3, 5 / 3, 2, 4, 5],
  },
  {
    itemId: 'p-s-air',
    get label(): string {
      return EAR_BANKS.sixteenthsWithAirShort
    },
    get name(): string {
      return EAR_BANKS.sixteenthsWithAir
    },
    seed: 1650,
    payload: [0, 0.25, 0.5, 1, 4, 4.25, 4.5, 5],
  },
]

/** The Chart reads the same patterns Pulse dictates — written on the
 *  drum instead of sounded — so the two drills stay comparable. The
 *  ids differ because item difficulties are stored per item: a
 *  pattern hard to hold in the ear is not the same item as a pattern
 *  hard to read off the paper. The copy keeps Pulse's getters, so a
 *  rhythm's name is read as it is drawn. */
export const CHART_BANK: readonly EarBankItem[] = PULSE_BANK.map((item) => {
  const chart = Object.defineProperties(
    {},
    Object.getOwnPropertyDescriptors(item),
  ) as EarBankItem
  chart.itemId = `c-${item.itemId.slice(2)}`
  return chart
})

// ── Echo: phrases as scale degrees, 8 the tonic above ─────────────
//
// Fourteen phrases of three to six notes. The seed rises with length
// and with the widest leap: steps and triads first, then turns and
// scales, then the phrases that leap a sixth or fall from the octave.
// The name is the phrase in solfège, which is what the reveal says. It is
// data and not a message; `payload` holds the same phrase as degrees.

export const ECHO_BANK: readonly EarBankItem[] = [
  {
    itemId: 'e-steps-up',
    get label(): string {
      return EAR_BANKS.echoSteps
    },
    name: 'Do Re Mi',
    seed: 900,
    payload: [1, 2, 3],
  },
  {
    itemId: 'e-triad-up',
    get label(): string {
      return EAR_BANKS.echoTriad
    },
    name: 'Do Mi Sol',
    seed: 950,
    payload: [1, 3, 5],
  },
  {
    itemId: 'e-steps-down',
    get label(): string {
      return EAR_BANKS.echoStepsDown
    },
    name: 'Mi Re Do',
    seed: 950,
    payload: [3, 2, 1],
  },
  {
    itemId: 'e-turn',
    get label(): string {
      return EAR_BANKS.echoTurn
    },
    name: 'Do Re Mi Do',
    seed: 1050,
    payload: [1, 2, 3, 1],
  },
  {
    itemId: 'e-scale-down',
    get label(): string {
      return EAR_BANKS.echoScaleDown
    },
    name: 'Sol Fa Mi Re Do',
    seed: 1100,
    payload: [5, 4, 3, 2, 1],
  },
  {
    itemId: 'e-walk-up',
    get label(): string {
      return EAR_BANKS.echoWalkUp
    },
    name: 'Mi Fa Sol La',
    seed: 1150,
    payload: [3, 4, 5, 6],
  },
  {
    itemId: 'e-fifth-turn',
    get label(): string {
      return EAR_BANKS.echoFifth
    },
    name: 'Do Sol La Sol',
    seed: 1200,
    payload: [1, 5, 6, 5],
  },
  {
    itemId: 'e-arch',
    get label(): string {
      return EAR_BANKS.echoArch
    },
    name: 'Do Mi Sol Mi Do',
    seed: 1250,
    payload: [1, 3, 5, 3, 1],
  },
  {
    itemId: 'e-lead-home',
    get label(): string {
      return EAR_BANKS.echoToHome
    },
    name: 'Sol La Ti Do′',
    seed: 1300,
    payload: [5, 6, 7, 8],
  },
  {
    itemId: 'e-leap-seven',
    get label(): string {
      return EAR_BANKS.echoLeaps
    },
    name: 'Do Fa Ti Do′',
    seed: 1400,
    payload: [1, 4, 7, 8],
  },
  {
    itemId: 'e-fall',
    get label(): string {
      return EAR_BANKS.echoFall
    },
    name: 'La Fa Re Mi Do',
    seed: 1500,
    payload: [6, 4, 2, 3, 1],
  },
  {
    itemId: 'e-sixth',
    get label(): string {
      return EAR_BANKS.echoSixth
    },
    name: 'Do Mi La Do′ Sol Mi',
    seed: 1600,
    payload: [1, 3, 6, 8, 5, 3],
  },
  {
    itemId: 'e-cascade',
    get label(): string {
      return EAR_BANKS.echoCascade
    },
    name: 'Do′ Sol Re Sol Mi Do',
    seed: 1650,
    payload: [8, 5, 2, 5, 3, 1],
  },
  {
    itemId: 'e-wide',
    get label(): string {
      return EAR_BANKS.echoWide
    },
    name: 'Do La Re Do′ Fa Do',
    seed: 1750,
    payload: [1, 6, 2, 8, 4, 1],
  },
]

// ── Generic state + picker ──────────────────────────────────────

/** An item's current rating: stored override or fresh at the seed. */
export function bankItemState(
  states: Readonly<Record<string, Rating>>,
  item: EarBankItem,
): Rating {
  return states[item.itemId] ?? { rating: item.seed, attempts: 0 }
}

/** Same softmax temperature as Home's picker: neighbours of the
 *  ideal item still appear, but a beginner is not fed the tritone
 *  on round two. */
const PICK_TEMPERATURE = 180

export function pickBankItem(
  bank: readonly EarBankItem[],
  itemStates: Readonly<Record<string, Rating>>,
  playerRating: number,
  options?: {
    random?: () => number
    avoidItemId?: string
    guessRate?: number
  },
): EarBankItem {
  const random = options?.random ?? Math.random
  const target = targetDifficulty(playerRating, 0.75, options?.guessRate ?? 0)

  const candidates = bank.filter(
    (item) => bank.length === 1 || item.itemId !== options?.avoidItemId,
  )
  const weights = candidates.map((item) =>
    Math.exp(
      -Math.abs(bankItemState(itemStates, item).rating - target) /
        PICK_TEMPERATURE,
    ),
  )
  const total = weights.reduce((a, b) => a + b, 0)

  let roll = random() * total
  for (let i = 0; i < candidates.length; i++) {
    roll -= weights[i]
    if (roll <= 0) return candidates[i]
  }
  return candidates[candidates.length - 1]
}
