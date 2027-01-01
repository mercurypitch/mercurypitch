// ============================================================
// Party TV log — what goes to the room with ?debug=1, and what never does
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicItem } from '../src/protocol'
import { createTvLog } from './tv-log'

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
