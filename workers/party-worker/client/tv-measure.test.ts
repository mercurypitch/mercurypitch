// ============================================================
// Party TV measure — what the TV sends about a song, and when it says thanks
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage } from '../src/protocol'
import type { PartyStage, StagePace } from './stage-api'
import { createTvMeasure, measuresAt } from './tv-measure'

const THANKS = 'Thank you, the numbers are here.'

/** Two seconds on a TV that keeps up, but for one picture. */
const PACE: StagePace = {
  ms: 2000,
  pictures: 120,
  slowest: 33.4,
  late: 1,
  hardest: 12.2,
  parts: { lane: 120, curve: 180, browser: 240 },
  size: '1920x1010',
}

let isOnline = true
let sent: ClientMessage[] = []
const onChange = vi.fn()
const pace = vi.fn(() => PACE)
const stage = { pace } as unknown as PartyStage

const lines = (): string[] => {
  const texts: string[] = []
  for (const message of sent) if (message.t === 'log') texts.push(message.text)
  return texts
}

/** The original singer as the page has it: pressed on, and heard. */
const singer = (on: boolean, sounds: boolean, here = true) => ({
  view: () => ({ here, on, level: 50, hasArrows: false }),
  isSounding: () => sounds,
})

const measuring = () =>
  createTvMeasure({
    send(message) {
      if (isOnline) sent.push(message)
      return isOnline
    },
    onChange,
  })

beforeEach(() => {
  vi.useFakeTimers({ now: 1_000_000 })
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('navigator', {
    userAgent:
      'Mozilla/5.0 (Web0S; Linux/SmartTV) Chrome/87.0.4280.88 Safari/537.36',
  })
  isOnline = true
  sent = []
  vi.clearAllMocks()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('a page measures', () => {
  const at = (search: string, hostname: string) =>
    measuresAt({ search, hostname })

  it('only when it is asked to', () => {
    expect(at('?debug=1', 'dev.mercurypitch.com')).toBe(true)
    expect(at('?awake=0&debug=1', '127.0.0.1')).toBe(true)
    expect(at('', 'dev.mercurypitch.com')).toBe(false)
    expect(at('?debug=10', 'dev.mercurypitch.com')).toBe(false)
  })

  it('and never on the live site', () => {
    expect(at('?debug=1', 'mercurypitch.com')).toBe(false)
    expect(at('?debug=1', 'www.mercurypitch.com')).toBe(false)
  })
})

describe('while a song is on', () => {
  it('a line every two seconds says how the pictures went', () => {
    const measure = measuring()
    measure.begin(stage)
    vi.advanceTimersByTime(4000)
    expect(lines()).toHaveLength(2)
    expect(lines()[0]).toContain(
      'pace | 2.0 s, 120 pictures, 60.0/s, slowest 33 ms, late 1 | ' +
        'work 4.5 ms each, at most 12: lane 1.0, curve 1.5, browser 2.0',
    )
  })

  it('the singer going on starts two seconds of their own', () => {
    const measure = measuring()
    measure.begin(stage)
    vi.advanceTimersByTime(500)
    measure.singer(singer(true, false), 14)
    expect(lines()).toHaveLength(1)
    expect(lines()[0]).toMatch(/^pace \|/)
    vi.advanceTimersByTime(640)
    measure.singer(singer(true, true), 0.1)
    expect(lines()[1]).toBe('singer heard after 640 ms')
    vi.advanceTimersByTime(1360)
    expect(lines()[2]).toMatch(/^pace after singer on \|/)
    measure.singer(singer(false, false), 1)
    vi.advanceTimersByTime(2000)
    expect(lines()[4]).toMatch(/^pace after singer off \|/)
    vi.advanceTimersByTime(2000)
    expect(lines()[5]).toMatch(/^pace \|/)
  })

  it('a button nobody can press yet is no singer', () => {
    const measure = measuring()
    measure.begin(stage)
    measure.singer(singer(true, false, false), 0)
    expect(lines()).toEqual([])
  })

  it('no line is longer than the room takes', () => {
    const names =
      'back title lane curve words cheers pause score sign browser messages'
    const parts: Record<string, number> = {}
    for (const name of names.split(' ')) parts[name] = 120 * 88.8
    pace.mockReturnValue({ ...PACE, slowest: 1234, late: 120, parts })
    const measure = measuring()
    measure.begin(stage)
    for (let n = 0; n < 9; n += 1) {
      measure.singer(singer(n % 2 === 0, false), 123)
      vi.advanceTimersByTime(1234)
      measure.singer(singer(n % 2 === 0, true), 123)
      vi.advanceTimersByTime(2000)
    }
    measure.end()
    pace.mockReturnValue(PACE)
    expect(Math.max(...lines().map(({ length }) => length))).toBeLessThan(400)
  })

  it('a stage from before says nothing, and nor does this', () => {
    const measure = measuring()
    measure.begin({} as PartyStage)
    vi.advanceTimersByTime(4000)
    measure.end()
    expect(sent).toEqual([])
  })
})

describe('after the song', () => {
  /** A minute of it, the singer on twice. */
  function sung() {
    const measure = measuring()
    measure.begin(stage)
    for (const on of [true, false, true]) {
      measure.singer(singer(on, false), 9)
      vi.advanceTimersByTime(400)
      measure.singer(singer(on, on), 0)
      vi.advanceTimersByTime(19_600)
    }
    sent = []
    measure.end()
    return measure
  }

  it('there is one line for all of it, with the browser, and one for the singer', () => {
    sung()
    const [, song, switches] = lines()
    expect(song).toMatch(/^song \| \d+\.\d s, \d+ pictures, 60\.0\/s/)
    expect(song).toMatch(/\| 1920x1010 \| Chrome\/87\.0\.4280\.88$/)
    expect(switches).toContain(
      'singer on 2x: heard after 400, 400 ms, page busy 9 ms, slowest picture 33 ms, late 2',
    )
    expect(switches).toContain(
      'singer off 1x: page busy 9 ms, slowest picture 33 ms, late 1',
    )
  })

  it('the TV says thank you once the room has them, for twenty seconds', () => {
    const measure = sung()
    expect(sent[sent.length - 1]).toEqual({ t: 'ready' })
    expect(measure.thanks()).toBe('')
    measure.onState()
    expect(measure.thanks()).toBe(THANKS)
    expect(onChange).not.toHaveBeenCalled()
    vi.advanceTimersByTime(20_000)
    expect(measure.thanks()).toBe('')
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('a TV without a connection sends them when the room is back', () => {
    isOnline = false
    const measure = sung()
    measure.onState()
    expect(measure.thanks()).toBe('')
    isOnline = true
    measure.onWelcome()
    expect(lines().map((line) => line.slice(0, 4))).toEqual(['song', 'song'])
    measure.onState()
    expect(measure.thanks()).toBe(THANKS)
  })

  it('and sends them again if the connection went before the room had them', () => {
    const measure = sung()
    sent = []
    measure.onWelcome()
    expect(lines()).toHaveLength(2)
    measure.onState()
    measure.onWelcome()
    expect(lines()).toHaveLength(2)
  })

  it('the next song takes the thanks down', () => {
    const measure = sung()
    measure.onState()
    measure.begin(stage)
    expect(measure.thanks()).toBe('')
  })
})
