// ============================================================
// What the iOS app has heard before it starts its output
// ============================================================
//
// `soundAnElement` (src/lib/audio-unlock.ts) answers the output keeper: which
// element is heard before the clocks start, and what is left of it after.
// The clip and the lock screen's carrier are rivals (standUnlockClipAside),
// and on AirPlay alone nothing may play beside the clocks.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installAudioUnlock, keepUnlockClipQuiet, soundAnElement, standUnlockClipAside, unlockForPlayback, } from '@/lib/audio-unlock'
import type { FakeClock, FakePhone } from '@/lib/ios-sound.fixture'
import { PHONE_TIMERS, usePhone } from '@/lib/ios-sound.fixture'
import type { ElementEnd } from '@/lib/output-keeper'
import { keepOutputAlive } from '@/lib/output-keeper'

let phone: FakePhone
/** The clip, as the last play() had it. */
let clip: HTMLMediaElement | null
let stops: (() => void)[] = []

const pass = async (ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

async function answer(
  element: Promise<ElementEnd>,
  ms = 50,
): Promise<ElementEnd> {
  await pass(ms)
  return element
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: [...PHONE_TIMERS.toFake] })
  phone = usePhone()
  clip = null
  const play = phone.play.bind(phone)
  vi.spyOn(phone, 'play').mockImplementation(async (element, seconds) => {
    clip = element as HTMLMediaElement
    return play(element, seconds)
  })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  stops.push(
    keepOutputAlive({ element: async () => 'refused', held: () => false }),
  )
})

afterEach(() => {
  keepUnlockClipQuiet(false)
  standUnlockClipAside(false)
  for (const stop of stops.reverse()) stop()
  stops = []
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('what is heard before the output starts', () => {
  it('is the clip, and it goes on beside the clocks', async () => {
    await expect(answer(soundAnElement(false))).resolves.toBe('heard')

    await pass(400)
    expect(clip?.muted).toBe(false)
    expect(phone.may).toBe(true)
  })

  it('is the carrier while a song plays, and the clip stays aside', async () => {
    standUnlockClipAside(true, undefined, async () => true)

    await expect(answer(soundAnElement(false))).resolves.toBe('heard')
    expect(phone.played).toEqual([])
  })

  it('is the clip with a song at rest, quiet again a moment later', async () => {
    standUnlockClipAside(true, undefined, async () => false)

    await expect(answer(soundAnElement(false))).resolves.toBe('heard')
    expect(clip?.muted).toBe(false)

    await pass(200)
    expect(clip?.muted).toBe(true)
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled()
  })

  it('leaves the clip to a tap that has it back meanwhile', async () => {
    standUnlockClipAside(true, undefined, async () => false)
    await answer(soundAnElement(false))
    standUnlockClipAside(false)
    unlockForPlayback(() => null)

    await pass(200)
    expect(clip?.muted).toBe(false)
  })

  it('is nothing on AirPlay alone at first, then the clip by itself, silent before the clocks', async () => {
    keepUnlockClipQuiet(true)
    await expect(answer(soundAnElement(false))).resolves.toBe('alone')
    expect(phone.played).toEqual([])

    await expect(answer(soundAnElement(true), 300)).resolves.toBe('heard')
    expect(phone.played).toHaveLength(1)
    expect(clip?.muted).toBe(true)
  })

  it('is nothing where iOS refuses the clip', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(
      new DOMException('no', 'NotAllowedError'),
    )

    await expect(answer(soundAnElement(false))).resolves.toBe('refused')
  })
})

describe('a tap beside a song at rest on the lock screen', () => {
  it('starts no clock and plays nothing: a press of play does', async () => {
    const context = new AudioContext()
    const resume = vi.spyOn(context as unknown as FakeClock, 'resume')
    stops.push(installAudioUnlock(() => context))
    standUnlockClipAside(true, undefined, async () => false)

    phone.tap()
    await pass(500)

    expect(resume).not.toHaveBeenCalled()
    expect(phone.played).toEqual([])
  })
})
