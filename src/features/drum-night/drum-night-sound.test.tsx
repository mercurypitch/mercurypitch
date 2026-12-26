// ============================================================
// Drum Night in an iPhone's browser: heard, also after another app
// ============================================================
//
// The real audio session, kit player and runtime on the stand-in for an
// iPhone's sound (src/lib/ios-sound.fixture.ts).

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FakePhone } from '@/lib/ios-sound.fixture'
import { PHONE_TIMERS, usePhone } from '@/lib/ios-sound.fixture'
import { actAsIphone } from '@/tests/helpers/iphone-navigator'
import type { DrumNightRuntimeController } from './runtime/useDrumNightRuntime'

let phone: FakePhone
let restoreNavigator: () => void

const pass = async (ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

/** Another app for half a minute, and back. */
const away = async (): Promise<void> => {
  phone.leave()
  await pass(30_000)
  phone.comeBack()
  await pass(1000)
}

/** The room, and for each hit the kit played whether it was heard. */
async function openRoom(): Promise<{
  room: DrumNightRuntimeController
  hits: boolean[]
  SOUND_STANDS: string
}> {
  vi.resetModules()
  const { knowEveryClock, SOUND_STANDS } = await import('@/lib/sound-start')
  const { createDrumNightAudioSession } =
    await import('./drum-night-audio-session')
  const { createDrumKitPlayer } = await import('./audio/drum-kit-player')
  const { useDrumNightRuntime } = await import('./runtime/useDrumNightRuntime')
  knowEveryClock()
  const session = createDrumNightAudioSession()
  const kit = createDrumKitPlayer({
    getAudioContext: session.contextForGesture,
    getOutput: session.outputForGesture,
    initialKitId: 'mercury-synth',
  })
  const hits: boolean[] = []
  let room!: DrumNightRuntimeController
  render(() => {
    room = useDrumNightRuntime({
      player: {
        ...kit,
        trigger(hit) {
          hits.push(phone.clocks[0].heard)
          return kit.trigger(hit)
        },
      },
      keyboardTarget: null,
      midiMappingStore: null,
      reducedMotionQuery: null,
    })
    return null
  })
  room.setCountInBeats(0)
  return { room, hits, SOUND_STANDS }
}

/** What Play comes to, given long enough for two tries. */
async function pressPlay(room: DrumNightRuntimeController): Promise<boolean> {
  const started = room.play()
  await pass(8000)
  return started
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: [...PHONE_TIMERS.toFake] })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  restoreNavigator = actAsIphone()
  phone = usePhone()
})

afterEach(() => {
  cleanup()
  restoreNavigator()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Drum Night in an iPhone’s browser', () => {
  it('plays a visit’s first tap once, heard, and the next ones at once', async () => {
    const { room, hits } = await openRoom()
    room.strikePad('kick')
    await pass(1000)
    expect(hits).toEqual([true])
    room.strikePad('snare')
    room.strikePad('kick')
    expect(hits).toEqual([true, true, true])
  })

  it('is heard again after another app, by a pad and by Play', async () => {
    const { room, hits } = await openRoom()
    room.strikePad('kick')
    await pass(1000)
    await away()
    expect(hits).toHaveLength(1)
    room.strikePad('snare')
    await pass(1000)
    expect(hits).toEqual([true, true])

    await away()
    expect(await pressPlay(room)).toBe(true)
    expect(phone.clocks[0].heard).toBe(true)
    expect(room.transportState().phase).toBe('playing')
  })

  it('plays only the last of the taps that come while the sound wakes', async () => {
    phone.startsIn = 500
    const { room, hits } = await openRoom()
    for (const pad of ['kick', 'snare', 'kick'] as const) {
      room.strikePad(pad)
      await pass(50)
    }
    expect(hits).toEqual([])
    await pass(2000)
    expect(hits).toEqual([true])
  })

  it('trusts no start that the page left in the middle of', async () => {
    const { room, hits } = await openRoom()
    room.strikePad('kick')
    await pass(20)
    await away()
    expect(hits).toEqual([])
    room.strikePad('snare')
    await pass(1000)
    expect(hits).toEqual([true])
  })

  it('says so when a call keeps the sound, and plays after it', async () => {
    const { room, hits } = await openRoom()
    room.strikePad('kick')
    await pass(1000)
    const [clock] = phone.clocks
    clock.interrupt()
    const held = vi
      .spyOn(clock, 'resume')
      .mockReturnValue(new Promise<void>(() => undefined))
    expect(await pressPlay(room)).toBe(false)
    expect(room.transportState().phase).not.toBe('playing')
    expect(room.runtimeError()).toBe('Drum audio could not be started.')
    held.mockRestore()
    room.strikePad('snare')
    await pass(2000)
    expect(hits).toEqual([true, true])
  })

  it('asks for a reload when the sound is past help', async () => {
    const { room, SOUND_STANDS } = await openRoom()
    phone.wreck()
    expect(await pressPlay(room)).toBe(false)
    expect(room.runtimeError()).toBe(SOUND_STANDS)
  })
})
