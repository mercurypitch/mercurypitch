// ============================================================
// What a singer does on an iPhone while the sound is started over
// ============================================================
//
// Every tap on the page wakes the engine's clock where it is not running
// (audio-unlock.ts), and so does a note, and a press of Start made again. A
// sound that stands is started over with its clock at rest for a moment
// (sound-start.ts), and a singer who hears nothing does all of that. The
// engines are the page's own, on the phone that goes silent as the owner's
// did (ios-sound.fixture.ts).

import { render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EngineProvider, useEngines } from '@/contexts/EngineContext'
import type { FakePhone } from '@/lib/ios-sound.fixture'
import { PHONE_TIMERS, usePhone } from '@/lib/ios-sound.fixture'
import { actAsIphone, timeRests } from './helpers/iphone-navigator'

let phone: FakePhone
let restoreNavigator: () => void
let engines: ReturnType<typeof useEngines>
let leave: () => void

const pass = async (ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

function Page() {
  engines = useEngines()
  return null
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: [...PHONE_TIMERS.toFake] })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  restoreNavigator = actAsIphone()
  phone = usePhone()
  leave = render(() => (
    <EngineProvider>
      <Page />
    </EngineProvider>
  )).unmount
})

afterEach(() => {
  leave()
  phone.leave()
  restoreNavigator()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('a clock at rest, as its sound is started over', () => {
  it.each([
    ['a tap on the page', () => phone.tap()],
    [
      'a press of Start made again',
      () => void engines.practiceEngine.startSound(),
    ],
    ['a note', () => void engines.audioEngine.resume()],
  ])('is not woken by %s', async (_what, act) => {
    phone.wreck()
    void engines.practiceEngine.startSound()
    await pass(20)
    const rests = timeRests(phone.clocks[0])

    // Both tries begin within these two seconds.
    for (let ms = 0; ms < 2000; ms += 40) {
      act()
      await pass(40)
    }

    expect(rests).toHaveLength(2)
    expect(rests[1]).toBeGreaterThanOrEqual(300)
  })

  it('is woken by a tap where it rests for any other reason', async () => {
    void engines.practiceEngine.startSound()
    await pass(1000)
    const [clock] = phone.clocks
    await Promise.all([clock.suspend(), pass(20)])

    phone.tap()
    await pass(20)

    expect(clock.state).toBe('running')
  })
})
