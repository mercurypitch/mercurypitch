// ============================================================
// A slip in Merc's line over the plate, where a pad's name opens a sentence
// ============================================================
//
// Most drills name an answer the same way everywhere: "Perfect 5th", "4 Fa".
// Contour's pads stand alone and open upper case ("Up"). In Merc's line over
// the plate the answer given stands inside a sentence, so the drill hands him
// the name a sentence has, and the plate's rows keep the pad's.
//
// The Pull's two answers are the places a coin put its notes in. The first
// taken for the second says nothing of the ear, so neither of them names it.

import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import type * as NativeBuild from '@/lib/native-build'
import { ContourDrill } from './ContourDrill'
import type { EarStageProps } from './EarStage'
import { plateLine } from './merc/merc-lines'
import { ask, open, plateNow, press, setUp, StandInStage, tearDown, until, } from './merc/time-drills.fixture'
import { PullDrill } from './PullDrill'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  EAR_LAB_WITH_MERC: true,
}))
vi.mock('@/features/exercises/feedback', () => ({ playTierSfx: vi.fn() }))
vi.mock('./arming-cue', () => ({ useArmingCue: () => undefined }))
// The Pull asks its Ti and Do, which the coin (below) sounds in that order.
vi.mock('@/lib/ear/banks', async (importOriginal) => ({
  ...(await importOriginal<typeof Banks>()),
  pickBankItem: (bank: readonly EarBankItem[]) => bank[0],
}))
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => <StandInStage stage={props} />,
}))

const back = vi.fn()
const pull = (): JSX.Element => <PullDrill onBack={back} />
const contour = (): JSX.Element => <ContourDrill onBack={back} />

beforeEach(setUp)
afterEach(() => {
  tearDown()
  vi.restoreAllMocks()
})

describe('a miss in The Pull', () => {
  it.each<[string, number, string]>([
    ['the first note taken for the second', 0.3, '2'],
    ['the second note taken for the first', 0.8, '1'],
  ])('is no slip: %s', async (_, coin, pad) => {
    vi.spyOn(Math, 'random').mockReturnValue(coin)
    open(pull)
    await ask()
    press(pad)
    await until('reveal')
    const plate = await plateNow()

    if (plate.kind !== 'rating') throw new Error('not a rated plate')
    expect([plate.right, plate.rounds, plate.slips]).toEqual([0, 1, []])
    expect(plateLine(plate)).not.toMatch(/slipped|first|second/u)
  })
})

describe("a slip in Merc's line over the plate", () => {
  it.each<[string, () => JSX.Element, number, string, string, string[]]>([
    [
      'Contour, a rise taken for a fall',
      contour,
      0.25,
      '2',
      'Up slipped to down once.',
      ['Up', 'Down'],
    ],
    [
      'Contour, a fall taken for no move',
      contour,
      0.5,
      '3',
      'Down slipped to the same once.',
      ['Down', 'Same'],
    ],
  ])('%s', async (_, drill, coin, pad, line, row) => {
    vi.spyOn(Math, 'random').mockReturnValue(coin)
    open(drill)
    await ask()
    press(pad)
    await until('reveal')
    const plate = await plateNow()

    expect(plateLine(plate)).toContain(`. ${line}`)
    // The plate's own row has the pads' names.
    if (plate.kind !== 'rating') throw new Error('not a rated plate')
    expect(plate.slips).toHaveLength(1)
    expect([plate.slips[0].expected, plate.slips[0].answered]).toEqual(row)
  })
})
