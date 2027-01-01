// ============================================================
// Party TV log — what goes to the room with ?debug=1, and what never does
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicItem } from '../src/protocol'
import { PARTY_LIMITS } from '../src/protocol'
import { createTraffic, createTvLog } from './tv-log'

const ITEM = {
  id: 'i7',
  title: 'The river and the lantern',
  guestName: 'Ana',
  media: { kind: 'example', id: 'river' },
} as unknown as PublicItem

let sent: string[] = []
const send = (message: ClientMessage): void => {
  if (message.t === 'log') sent.push(message.text)
}
let page = new EventTarget()

beforeEach(() => {
  vi.useFakeTimers()
  sent = []
  page = new EventTarget()
  vi.stubGlobal('window', {
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
    addEventListener: page.addEventListener.bind(page),
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('the log of a TV', () => {
  it('says how the song goes where that changed, and that it left', () => {
    let at = 1
    const log = createTvLog(true, send)
    log.watch(ITEM, { describe: () => `t=${at}` })
    vi.advanceTimersByTime(4000)
    at = 2
    vi.advanceTimersByTime(2000)
    log.rest()
    vi.advanceTimersByTime(9000)
    expect(sent).toEqual(['load i7, example', 't=1', 't=2', 'unload | t=2'])
  })

  it('asks nothing of a player without ?debug=1', () => {
    const describe = vi.fn(() => 'plays')
    const log = createTvLog(false, send)
    log.watch(ITEM, { describe })
    vi.advanceTimersByTime(4000)
    log.rest()
    expect(describe).not.toHaveBeenCalled()
    expect(sent).toEqual([])
  })

  it('names neither the song nor its singer', () => {
    const log = createTvLog(true, send)
    log.watch(ITEM, { describe: () => 'plays' })
    vi.advanceTimersByTime(2000)
    log.rest()
    expect(sent.join('\n')).not.toMatch(/river|lantern|Ana/i)
  })

  it('says what went wrong on the page', () => {
    createTvLog(true, send)
    page.dispatchEvent(
      Object.assign(new Event('error'), {
        message: 'x is undefined',
        filename: 'tv.js',
        lineno: 9,
      }),
    )
    page.dispatchEvent(
      Object.assign(new Event('unhandledrejection'), { reason: 'no answer' }),
    )
    expect(sent).toEqual([
      'page error: x is undefined (tv.js:9)',
      'unhandled rejection: no answer',
    ])
  })

  it('sends nothing without ?debug=1', () => {
    const log = createTvLog(false, send)
    log.say('key 13 Enter')
    log.watch(ITEM, { describe: () => 'plays' })
    vi.advanceTimersByTime(4000)
    log.rest()
    page.dispatchEvent(new Event('error'))
    expect(sent).toEqual([])
  })
})

describe('the log and the party', () => {
  it('share what the room takes, and the party has its part for sure', () => {
    const traffic = createTraffic()
    let lines = 0
    // Ten lines a second, and all of the page's own words at once at the end.
    for (let n = 0; n < 100; n += 1) {
      if (!traffic.isHeavy()) {
        traffic.add()
        lines += 1
      }
      vi.advanceTimersByTime(100)
    }
    expect(PARTY_LIMITS.maxMessages - lines).toBe(15)
  })

  it('goes on when the last ten seconds were quieter', () => {
    const traffic = createTraffic()
    for (let n = 0; n < 30; n += 1) traffic.add()
    expect(traffic.isHeavy()).toBe(true)
    vi.advanceTimersByTime(9999)
    expect(traffic.isHeavy()).toBe(true)
    vi.advanceTimersByTime(1)
    expect(traffic.isHeavy()).toBe(false)
  })
})
