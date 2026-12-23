// ============================================================
// Merc's microphone question, step by step
// ============================================================
//
// From the tap on "Turn on my mic" to the song's start: the browser's answer,
// a sound from the singer, the song's own loading, and the count to the first
// line. The card that shows it is MicAsk.test.tsx's.

import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MicErrorKind } from '@/lib/mic-errors'
import type { FirstSungLine, StageOpening } from '@/lib/stage-opening'
import type { MicAsk } from './mic-ask'
import { COUNT_FROM, COUNT_STEP_MS, createMicAsk, HEAR_WAIT_MS, HEARD_HOLD_MS, HEARD_LEVEL, HEARD_SHOW_MS, LEAD_IN_SEC, startBefore, } from './mic-ask'

const COUNT_MS = COUNT_FROM * COUNT_STEP_MS

interface Rig {
  ask: MicAsk
  sung: number[]
  opened: () => number
  setReady: (on: boolean) => void
  setLevel: (level: number) => void
  setMicOn: (on: boolean) => void
  /** The browser's answer to the question it puts up itself. */
  answer: (allow: boolean) => Promise<void>
  dispose: () => void
}

function rig(
  over: {
    ready?: boolean
    straightIn?: boolean
    firstLine?: FirstSungLine | null
    why?: MicErrorKind
  } = {},
): Rig {
  const [ready, setReady] = createSignal(over.ready ?? true)
  const [level, setLevel] = createSignal(0)
  const [micOn, setMicOn] = createSignal(false)
  const line =
    over.firstLine === undefined
      ? { time: 15.84, text: 'Lay, and put your weary soul to rest' }
      : over.firstLine
  let settle: (on: boolean) => void = () => undefined
  let opened = 0
  const stage: StageOpening = {
    ready,
    failed: () => false,
    loadPercent: () => null,
    firstLine: () => line,
    micOn,
    micLevel: level,
    wake: vi.fn(),
    openMic: () => {
      opened += 1
      return new Promise((resolve) => {
        settle = resolve
      })
    },
  }
  const sung: number[] = []
  return createRoot((dispose) => {
    const ask = createMicAsk({
      stage,
      straightIn: over.straightIn ?? false,
      why: () => over.why ?? 'permission-denied',
      onSing: (from) => sung.push(from),
    })
    return {
      ask,
      sung,
      opened: () => opened,
      setReady,
      setLevel,
      setMicOn,
      answer: async (allow) => {
        if (allow) setMicOn(true)
        settle(allow)
        await vi.advanceTimersByTimeAsync(0)
      },
      dispose,
    }
  })
}

/** Loud enough, for long enough to be a voice. */
const sing = async (r: Rig): Promise<void> => {
  r.setLevel(HEARD_LEVEL + 0.1)
  await vi.advanceTimersByTimeAsync(HEARD_HOLD_MS)
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('createMicAsk', () => {
  it('asks first, and opens the microphone inside the tap', () => {
    const r = rig()
    expect(r.ask.phase()).toBe('ask')
    expect(r.opened()).toBe(0)

    void r.ask.turnOn()

    // Before anything async: iOS counts only what runs in the tap itself.
    expect(r.opened()).toBe(1)
    expect(r.ask.phase()).toBe('opening')
    r.dispose()
  })

  it('hears the singer, counts three, and starts the song before its first line', async () => {
    const r = rig()
    void r.ask.turnOn()
    await r.answer(true)
    expect(r.ask.phase()).toBe('hearing')
    expect(r.ask.heard()).toBe(false)

    await sing(r)
    expect(r.ask.heard()).toBe(true)
    await vi.advanceTimersByTimeAsync(HEARD_SHOW_MS)
    expect(r.ask.phase()).toBe('counting')
    expect(r.ask.count()).toBe(3)
    await vi.advanceTimersByTimeAsync(COUNT_STEP_MS)
    expect(r.ask.count()).toBe(2)
    await vi.advanceTimersByTimeAsync(COUNT_STEP_MS)
    expect(r.ask.count()).toBe(1)
    expect(r.sung).toEqual([])

    await vi.advanceTimersByTimeAsync(COUNT_STEP_MS)
    expect(r.sung).toHaveLength(1)
    expect(r.sung[0]).toBeCloseTo(15.84 - LEAD_IN_SEC, 5)
    r.dispose()
  })

  it('does not take a knock for a voice', async () => {
    const r = rig()
    void r.ask.turnOn()
    await r.answer(true)

    for (let i = 0; i < 3; i++) {
      r.setLevel(0.6)
      await vi.advanceTimersByTimeAsync(HEARD_HOLD_MS - 1)
      r.setLevel(0)
      await vi.advanceTimersByTimeAsync(HEARD_HOLD_MS)
    }

    expect(r.ask.heard()).toBe(false)
    r.dispose()
  })

  it('hears a voice so loud that its level stays at the top of the scale', async () => {
    const r = rig()
    void r.ask.turnOn()
    await r.answer(true)

    // One change to the level and no other: the mixer's stops at 1, so a
    // singer close to the phone gives the same reading over and over.
    r.setLevel(1)
    await vi.advanceTimersByTimeAsync(HEARD_HOLD_MS)

    expect(r.ask.heard()).toBe(true)
    r.dispose()
  })

  it('counts without a sound too, for a singer who says nothing', async () => {
    const r = rig()
    void r.ask.turnOn()
    await r.answer(true)
    await vi.advanceTimersByTimeAsync(HEAR_WAIT_MS - 1)
    expect(r.ask.phase()).toBe('hearing')

    await vi.advanceTimersByTimeAsync(1)
    expect(r.ask.phase()).toBe('counting')
    expect(r.ask.heard()).toBe(false)
    await vi.advanceTimersByTimeAsync(COUNT_MS)
    expect(r.sung).toHaveLength(1)
    r.dispose()
  })

  it('waits for the song before it counts', async () => {
    const r = rig({ ready: false })
    void r.ask.turnOn()
    await r.answer(true)
    await sing(r)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(r.ask.phase()).toBe('hearing')

    r.setReady(true)
    await vi.advanceTimersByTimeAsync(0)
    expect(r.ask.phase()).toBe('counting')
    r.dispose()
  })

  it('says why when the browser refuses, and takes another try', async () => {
    const r = rig({ why: 'permission-denied' })
    void r.ask.turnOn()
    await r.answer(false)
    expect(r.ask.phase()).toBe('blocked')
    expect(r.ask.trouble()).toBe('permission-denied')

    void r.ask.turnOn()
    expect(r.opened()).toBe(2)
    await r.answer(true)
    expect(r.ask.phase()).toBe('hearing')
    expect(r.ask.trouble()).toBeNull()
    r.dispose()
  })

  it('stops counting when the microphone goes', async () => {
    const r = rig()
    void r.ask.turnOn()
    await r.answer(true)
    await sing(r)
    await vi.advanceTimersByTimeAsync(HEARD_SHOW_MS + COUNT_STEP_MS)
    expect(r.ask.phase()).toBe('counting')

    r.setMicOn(false)
    await vi.advanceTimersByTimeAsync(COUNT_MS)

    expect(r.ask.phase()).toBe('blocked')
    expect(r.sung).toEqual([])
    r.dispose()
  })

  it('asks nothing of a singer who sang this visit: mic, count, song', async () => {
    const r = rig({ straightIn: true })
    expect(r.opened()).toBe(1)
    await r.answer(true)
    // Heard once already, so nobody is asked for a sound again.
    expect(r.ask.phase()).toBe('counting')
    await vi.advanceTimersByTimeAsync(COUNT_MS)
    expect(r.sung).toHaveLength(1)
    r.dispose()
  })

  it('lets one tap ask the browser once', () => {
    const r = rig()
    void r.ask.turnOn()
    void r.ask.turnOn()
    expect(r.opened()).toBe(1)
    r.dispose()
  })

  it('starts nothing once the stage has gone', async () => {
    const r = rig()
    void r.ask.turnOn()
    r.dispose()
    await r.answer(true)
    await vi.advanceTimersByTimeAsync(HEAR_WAIT_MS + COUNT_MS)
    expect(r.sung).toEqual([])
  })
})

describe('startBefore', () => {
  it('leaves the singer a few bars before the first line', () => {
    expect(startBefore({ time: 40, text: 'x' })).toBe(40 - LEAD_IN_SEC)
  })

  it('starts at the top for an early first line, and for a song without one', () => {
    expect(startBefore({ time: 2, text: 'x' })).toBe(0)
    expect(startBefore(null)).toBe(0)
  })
})
