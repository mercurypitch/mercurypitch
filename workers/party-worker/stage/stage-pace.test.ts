// ============================================================
// Party stage pace — the time of each part, and the pictures that come late
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PartyStage } from '../client/stage-api'
import { createPaceMeter, withPace } from './stage-pace'

let clock = 0
/** The browser has drawn the picture, and the page goes on. */
let goOn = (): void => undefined

class Turn {
  port1 = { onmessage: (): void => undefined }
  port2 = {
    postMessage: (): void => {
      goOn = () => this.port1.onmessage()
    },
  }
}

const meterNow = () => createPaceMeter(() => clock)

/** One picture: 2 ms for its lane, 3 ms for its words, 5 ms in the browser. */
function picture(meter: ReturnType<typeof meterNow>, time: number): void {
  meter.begin()
  clock += 2
  meter.drawn('lane')
  clock += 3
  meter.drawn('words')
  meter.shown(time)
  clock += 5
  goOn()
}

beforeEach(() => {
  clock = 1000
  vi.stubGlobal('MessageChannel', Turn)
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('what a picture costs', () => {
  it('adds up each part, and what the browser does with it', () => {
    const meter = meterNow()
    picture(meter, 0)
    clock += 6
    picture(meter, 16.7)
    expect(meter.read()).toMatchObject({
      ms: 26,
      pictures: 2,
      hardest: 10,
      parts: { lane: 4, words: 6, browser: 10 },
    })
  })

  it('a message that is handled before the browser’s turn is none of its work', () => {
    const meter = meterNow()
    meter.begin()
    clock += 2
    meter.drawn('lane')
    meter.shown(0)
    meter.between('messages', () => {
      clock += 7
    })
    clock += 5
    goOn()
    expect(meter.read()).toMatchObject({
      hardest: 14,
      parts: { lane: 2, messages: 7, browser: 5 },
    })
  })

  it('nor is what somebody else has timed there', () => {
    const meter = meterNow()
    meter.begin()
    meter.shown(0)
    clock += 30
    meter.spent('singer', 30)
    clock += 5
    goOn()
    meter.spent('singer', 2)
    expect(meter.read().parts).toEqual({ singer: 32, browser: 5 })
  })

  it('a picture that begins before the message is read ends the one before', () => {
    const meter = meterNow()
    meter.begin()
    clock += 2
    meter.drawn('lane')
    meter.shown(0)
    const lateMessage = goOn
    clock += 9
    meter.begin()
    lateMessage()
    clock += 3
    meter.drawn('lane')
    expect(meter.read()).toMatchObject({
      hardest: 11,
      parts: { lane: 5, browser: 9 },
    })
  })

  it('starts over with each reading', () => {
    const meter = meterNow()
    picture(meter, 0)
    picture(meter, 100)
    expect(meter.read()).toMatchObject({ pictures: 2, slowest: 100, late: 1 })
    clock += 50
    expect(meter.read()).toEqual({
      ms: 50,
      pictures: 0,
      slowest: 0,
      late: 0,
      hardest: 0,
      parts: {},
    })
  })
})

describe('a late picture', () => {
  const lateOf = (times: readonly number[]): number => {
    const meter = meterNow()
    for (const time of times) picture(meter, time)
    return meter.read().late
  }

  it('is one that the TV had to wait for', () => {
    expect(lateOf([0, 16.7, 33.3, 50])).toBe(0)
    expect(lateOf([0, 16.7, 50, 66.7])).toBe(1)
    expect(lateOf([0, 20, 40, 60])).toBe(0)
  })

  it('is every one of them on a TV that manages thirty a second', () => {
    expect(lateOf([0, 33.3, 66.7, 100, 133.3])).toBe(4)
  })
})

describe('a stage that measures', () => {
  it('times what the page tells it, and hands it on', () => {
    const frame = vi.fn(() => {
      clock += 3
    })
    const hear = vi.fn(() => {
      clock += 4
    })
    const stage = withPace(
      { frame, hear } as unknown as PartyStage,
      meterNow(),
      { width: 1920, height: 1010 },
    )
    stage.frame(12.5, true, false, true)
    stage.hear(1000, 57, true, 0.4)
    expect(frame).toHaveBeenCalledWith(12.5, true, false, true)
    expect(hear).toHaveBeenCalledWith(1000, 57, true, 0.4)
    expect(stage.pace?.()).toMatchObject({
      size: '1920x1010',
      parts: { messages: 7 },
    })
  })
})
