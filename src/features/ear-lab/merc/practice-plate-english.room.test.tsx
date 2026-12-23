// A pair practice's plate in English, word for word, from the drill that
// ran it to the plate the room draws: which rating the practice left alone,
// the drill's own or a lesson's set's.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EngineContext } from '@/contexts/EngineContext'
import type { EarStageProps } from '@/features/ear-lab/EarStage'
import { LeapDrill } from '@/features/ear-lab/LeapDrill'
import { setRevealRule } from '@/features/ear-lab/reveal-pacing'
import type { RoomBeat, RoomPlate, StageRoom, } from '@/features/ear-lab/stage-room'
import type { AudioEngine } from '@/lib/audio-engine'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import type { EarSubset } from '@/lib/ear/subsets'
import { resolveEarSubset } from '@/lib/ear/subsets'
import type * as NativeBuild from '@/lib/native-build'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { resetEarLabStore } from '@/stores/ear-lab-store'
import { PlateOnDesk } from './MercPlate'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  EAR_LAB_WITH_MERC: true,
}))
vi.mock('@/features/exercises/feedback', () => ({ playTierSfx: vi.fn() }))
vi.mock('@/lib/audio-unlock', () => ({
  unlockAudio: vi.fn(async () => undefined),
  activateAudioPlayback: vi.fn(async () => undefined),
}))
vi.mock('@/features/ear-lab/arming-cue', () => ({
  useArmingCue: () => undefined,
}))
vi.mock('@/components/room-kit/reduced-motion', () => ({
  prefersReducedMotion: () => true,
}))
// The whole drill asks the octave in every round.
vi.mock('@/lib/ear/banks', async (importOriginal) => ({
  ...(await importOriginal<typeof Banks>()),
  pickBankItem: (bank: readonly EarBankItem[]) => bank[bank.length - 1],
}))

/** What the drill hands its stage, kept to drive and read back. */
const handed: { props: EarStageProps | undefined } = { props: undefined }
vi.mock('@/features/ear-lab/stage-switch', () => ({
  EarStage: (props: EarStageProps) => {
    // eslint-disable-next-line solid/reactivity -- kept to read back, not drawn
    handed.props = props
    return null
  },
}))

const engines = {
  audioEngine: {
    init: vi.fn(async () => undefined),
    resume: vi.fn(async () => undefined),
    getAudioContext: () => ({}) as AudioContext,
    getVolume: () => 0.8,
    setToneTrim: vi.fn(),
    playTone: vi.fn(async () => undefined),
    playChord: vi.fn().mockResolvedValue(undefined),
    stopTone: vi.fn(),
  } as unknown as AudioEngine,
  practiceEngine: {} as PracticeEngine,
  playbackRuntime: {} as PlaybackRuntime,
  ready: () => true,
}

function stage(): EarStageProps {
  if (!handed.props) throw new Error('the drill handed nothing to its stage')
  return handed.props
}

function room(): StageRoom {
  const own = stage().room
  if (!own) throw new Error('the drill handed its stage no room')
  return own
}

/** Run the clock until the room is on `beat`. */
async function until(beat: RoomBeat): Promise<void> {
  for (let ms = 0; ms < 20_000 && room().beat() !== beat; ms += 50) {
    await vi.advanceTimersByTimeAsync(50)
  }
  expect(room().beat()).toBe(beat)
}

/** One round answered on the fourth's pad, then the run stopped: its
 *  plate. */
async function answerOnce(): Promise<RoomPlate> {
  await until('answer')
  const pads = render(() => (
    <EngineContext.Provider value={engines}>
      {stage().console()}
    </EngineContext.Provider>
  ))
  fireEvent.click(pads.getByRole('button', { name: /Perfect 4th/u }))
  pads.unmount()
  await until('reveal')
  stage().onStop?.()
  await until('done')
  const plate = room().plate?.() ?? null
  if (plate === null) throw new Error('the run ended on no plate')
  return plate
}

/** A lesson's set is asked in a shuffled order. This draw puts the octave
 *  first there too, so that the fourth's pad is always a slip. */
let draw: { mockRestore: () => void } | undefined

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
  setRevealRule('switch')
  draw = vi.spyOn(Math, 'random').mockReturnValue(0.3)
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  handed.props = undefined
  vi.useRealTimers()
  draw?.mockRestore()
})

/** The words of a practice's plate, the slip that led to it named. */
async function practicePlate(
  subset: EarSubset | null,
): Promise<{ rating: number; words: Array<string | null> }> {
  render(() => (
    <EngineContext.Provider value={engines}>
      <LeapDrill onBack={vi.fn()} subset={subset} />
    </EngineContext.Provider>
  ))
  room().again?.()
  const rated = await answerOnce()
  if (rated.kind !== 'rating') throw new Error('a rated run ends on a rating')
  rated.slips[0]?.practise?.()
  const practised = await answerOnce()
  if (practised.kind !== 'practice')
    throw new Error('and a practice on its own')
  render(() => (
    <PlateOnDesk
      plate={practised}
      own={null}
      drillId="leap"
      short={false}
      faculty="Shape"
    />
  ))
  const plate = screen.getByRole('status', { name: 'Practice' })
  return {
    rating: practised.rating,
    words: [...plate.querySelectorAll('p')].map((line) => line.textContent),
  }
}

describe("a practice's plate, in English", () => {
  it("leaves the drill's own rating alone", async () => {
    const { rating, words } = await practicePlate(null)
    expect(words).toContain(`Nothing rated: Leap rating stays ${rating}`)
  })

  it("leaves a lesson's set's rating alone", async () => {
    const set = resolveEarSubset('leap', ['leap:P4', 'leap:P5', 'leap:P8'])
    expect(set).not.toBeNull()
    const { rating, words } = await practicePlate(set)
    expect(words).toContain(
      `Nothing rated: Leap rating on this set stays ${rating}`,
    )
  })
})
