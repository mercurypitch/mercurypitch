// ============================================================
// Leap's and Stack's answer pads in the pseudo-language
// ============================================================
//
// A pad in Merc's room (EAR_LAB_WITH_MERC) shows an interval or a chord in
// short and, under it, by its name. Both come through the language layer
// (src/lib/ear/banks.messages.ts), from a bank built before the language
// was chosen. What is left on a pad is what a screen reader hears of it:
// each drill says a name in its own words there, and those move with the
// drill.

import { cleanup, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EngineContext } from '@/contexts/EngineContext'
import type { AudioEngine } from '@/lib/audio-engine'
import type { EarBankItem } from '@/lib/ear/banks'
import { LEAP_BANK, STACK_BANK } from '@/lib/ear/banks'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as NativeBuild from '@/lib/native-build'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { resetEarLabStore } from '@/stores/ear-lab-store'
import type { EarStageProps } from './EarStage'
import { LeapDrill } from './LeapDrill'
import { StackDrill } from './StackDrill'
import type { RoomBeat } from './stage-room'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  EAR_LAB_WITH_MERC: true,
}))
vi.mock('@/features/exercises/feedback', () => ({ playTierSfx: vi.fn() }))
vi.mock('@/lib/audio-unlock', () => ({
  unlockAudio: vi.fn(async () => undefined),
  activateAudioPlayback: vi.fn(async () => undefined),
}))
vi.mock('./arming-cue', () => ({ useArmingCue: () => undefined }))

/** What the drill hands its stage, kept to drive and read back. */
const handed: { props: EarStageProps | undefined } = { props: undefined }
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => {
    // eslint-disable-next-line solid/reactivity -- kept to read back, not drawn
    handed.props = props
    return null
  },
}))

const engine = {
  init: vi.fn(async () => undefined),
  resume: vi.fn(async () => undefined),
  getAudioContext: () => ({}) as AudioContext,
  getVolume: () => 0.8,
  setToneTrim: vi.fn(),
  playTone: vi.fn(async () => undefined),
  playChord: vi.fn().mockResolvedValue(undefined),
  stopTone: vi.fn(),
}

function InEngines(props: { children: JSX.Element }): JSX.Element {
  return (
    <EngineContext.Provider
      value={{
        audioEngine: engine as unknown as AudioEngine,
        practiceEngine: {} as PracticeEngine,
        playbackRuntime: {} as PlaybackRuntime,
        ready: () => true,
      }}
    >
      {props.children}
    </EngineContext.Provider>
  )
}

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

function stage(): EarStageProps {
  if (!handed.props) throw new Error('the drill handed nothing to its stage')
  return handed.props
}

/** Start a run, and run the clock until the room asks for the answer. */
async function untilAsked(): Promise<void> {
  const beat = (): RoomBeat | undefined => stage().room?.beat()
  stage().room?.again?.()
  for (let ms = 0; ms < 20_000 && beat() !== 'answer'; ms += 50) {
    await vi.advanceTimersByTimeAsync(50)
  }
  expect(beat()).toBe('answer')
}

/** What the room's pads show, drawn as the drill gives them. */
function padsShown(): string[] {
  const { container } = render(() => <InEngines>{stage().console()}</InEngines>)
  return [...container.querySelectorAll('button')].map(
    (pad) => pad.textContent ?? '',
  )
}

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
  vi.useFakeTimers()
  setAppLocale('en-XA')
})

afterEach(() => {
  cleanup()
  handed.props = undefined
  vi.useRealTimers()
  setAppLocale('en')
})

describe('the answer pads in the pseudo-language', () => {
  const drills: [string, () => JSX.Element, readonly EarBankItem[]][] = [
    ['Leap', () => <LeapDrill onBack={() => undefined} />, LEAP_BANK],
    ['Stack', () => <StackDrill onBack={() => undefined} />, STACK_BANK],
  ]

  it.each(drills)(
    "%s's say each answer in short and by its name",
    async (_name, Drill, bank) => {
      render(() => (
        <InEngines>
          <Drill />
        </InEngines>
      ))
      await untilAsked()
      const pads = padsShown()
      for (const item of bank) {
        expect(item.label).toMatch(PSEUDO)
        expect(item.name).toMatch(PSEUDO)
        const pad = pads.find((text) => text.includes(item.name))
        expect(pad, item.itemId).toBeDefined()
        expect(pad, item.itemId).toContain(item.label)
        // Nothing else on the pad in plain English.
        const rest = (pad ?? '').replace(item.name, '').replace(item.label, '')
        expect(rest, item.itemId).not.toMatch(/[a-z]/iu)
      }
    },
  )
})
