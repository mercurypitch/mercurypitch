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

/** The song at this moment. Without a position, its sound isn't there yet. */
const moment = (
  took: number,
  isPaused = false,
  position: number | null = null,
) => ({ took, isPaused, position })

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
        'work 4.5 ms each, at most 12: lane 1.0, curve 1.5, browser 2.0' +
        ' | sound lost 0 ms',
    )
  })

  it('the singer going on starts two seconds of their own', () => {
    const measure = measuring()
    measure.begin(stage)
    vi.advanceTimersByTime(500)
    measure.follow(singer(true, false), moment(14))
    expect(lines()).toHaveLength(1)
    expect(lines()[0]).toMatch(/^pace \|/)
    vi.advanceTimersByTime(640)
    measure.follow(singer(true, true), moment(0.1))
    expect(lines()[1]).toBe('singer heard after 640 ms')
    vi.advanceTimersByTime(1360)
    expect(lines()[2]).toMatch(/^pace after singer on \|/)
    measure.follow(singer(false, false), moment(1))
    vi.advanceTimersByTime(2000)
    expect(lines()[4]).toMatch(/^pace after singer off \|/)
    vi.advanceTimersByTime(2000)
    expect(lines()[5]).toMatch(/^pace \|/)
  })

  it('a button nobody can press yet is no singer', () => {
    const measure = measuring()
    measure.begin(stage)
    measure.follow(singer(true, false, false), moment(0))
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
      measure.follow(singer(n % 2 === 0, false), moment(123))
      vi.advanceTimersByTime(1234)
      measure.follow(singer(n % 2 === 0, true), moment(123))
      vi.advanceTimersByTime(2000)
    }
    measure.end()
    pace.mockReturnValue(PACE)
    expect(Math.max(...lines().map(({ length }) => length))).toBeLessThan(400)
  })

  it('a pause is no part of it, and nobody is heard in one', () => {
    const measure = measuring()
    measure.begin(stage)
    vi.advanceTimersByTime(1000)
    measure.follow(singer(false, false), moment(0, true))
    expect(lines()).toHaveLength(1)
    measure.follow(singer(true, false), moment(0, true))
    vi.advanceTimersByTime(9000)
    measure.follow(singer(true, false), moment(0, true))
    expect(lines()).toHaveLength(1)
    pace.mockClear()
    measure.follow(singer(true, false), moment(0))
    // What the meter has of the pause is read, and dropped.
    expect(pace).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(300)
    measure.follow(singer(true, true), moment(0))
    expect(lines()).toHaveLength(2)
    expect(lines()[1]).toBe('singer heard after 300 ms')
    vi.advanceTimersByTime(1700)
    expect(lines()[2]).toMatch(/^pace after singer on \|/)
  })

  it('the singer’s own work is a part of the picture’s time', () => {
    const spent = vi.fn()
    const measure = measuring()
    measure.begin({ pace, spent } as unknown as PartyStage)
    measure.follow(singer(false, false), moment(7.5))
    expect(spent).toHaveBeenCalledWith('singer', 7.5)
  })

  it('a gap in the song’s sound shows where it was, and in the end', () => {
    const measure = measuring()
    measure.begin(stage)
    const began = Date.now()
    /** So far behind the clock the sound is. The TV says where every 200 ms. */
    let behind = 700
    const sing = (ms: number, on: boolean): void => {
      for (let gone = 0; gone < ms; gone += 50) {
        const at = Date.now() - began - behind
        const told = at < 0 ? null : Math.floor(at / 200) / 5
        measure.follow(singer(on, on), moment(0, false, told))
        vi.advanceTimersByTime(50)
      }
    }
    const lost = (): number[] =>
      lines().map((line) => Number(/sound lost (-?\d+) ms/.exec(line)?.[1]))
    sing(4100, false)
    expect(lost()).toEqual([0, 0])
    sent = []
    sing(300, true)
    behind += 400
    sing(5800, true)
    // The one before the press, the one with the gap, and two without.
    expect(lost().filter((ms) => !isNaN(ms))).toEqual([0, 400, 0, 0])
    sent = []
    // A pause takes the clock on, and not the song.
    measure.follow(singer(true, true), moment(0, true, 7))
    vi.advanceTimersByTime(5000)
    behind += 5000
    sing(4100, true)
    expect(lost()).toEqual([0, 0, 0])
    measure.end()
    sent = []
    vi.advanceTimersByTime(500)
    measure.onLogged(1)
    expect(lines()[0]).toContain(' | sound lost 400 ms | 1920x1010')
    expect(lines()[1]).toMatch(/late 1, sound lost 400 ms$/)
  })

  it('a long turn of the page counts while the song runs, and no other', () => {
    let tell = (_startTime: number, _duration: number): void => undefined
    class Observer {
      constructor(run: (list: { getEntries(): unknown[] }) => void) {
        tell = (startTime, duration) =>
          run({ getEntries: () => [{ startTime, duration }] })
      }
      observe = (): void => undefined
    }
    vi.stubGlobal('PerformanceObserver', Observer)
    const measure = measuring()
    tell(performance.now(), 1500)
    vi.advanceTimersByTime(1000)
    const before = performance.now()
    vi.advanceTimersByTime(100)
    measure.begin(stage)
    tell(before, 900)
    vi.advanceTimersByTime(100)
    tell(performance.now(), 80)
    vi.advanceTimersByTime(2000)
    expect(lines()[0]).toContain(' | long turns 1, up to 80 ms')
    vi.advanceTimersByTime(2000)
    expect(lines()[1]).not.toContain('long turns')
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
      measure.follow(singer(on, false), moment(9))
      vi.advanceTimersByTime(400)
      measure.follow(singer(on, on), moment(0))
      vi.advanceTimersByTime(19_600)
    }
    measure.end()
    sent = []
    return measure
  }
  /** What goes out in so long, each line with its number. */
  const sentIn = (ms: number): string[] => {
    sent = []
    vi.advanceTimersByTime(ms)
    return sent.map((message) =>
      message.t === 'log'
        ? `${String(message.n)}: ${message.text.slice(0, 16)}`
        : message.t,
    )
  }
  const ALL = '1: song | 68.0 s, 4'
  const SINGER = '2: song | singer on'

  it('there is one line for all of it, with the browser, and one for the singer', () => {
    const measure = sung()
    vi.advanceTimersByTime(500)
    measure.onLogged(1)
    const [song, switches] = lines()
    expect(song).toMatch(/^song \| \d+\.\d s, \d+ pictures, 60\.0\/s/)
    expect(song).toMatch(/\| 1920x1010 \| Chrome\/87\.0\.4280\.88$/)
    expect(switches).toBe(
      'song | singer on 2x: heard after 400, 400 ms, page busy 9, 9 ms, ' +
        'slowest picture 33, 33 ms, late 1, 1, sound lost 0, 0 ms | ' +
        'singer off 1x: page busy 9 ms, slowest picture 33 ms, late 1, ' +
        'sound lost 0 ms',
    )
  })

  it('a song without the singer has one line', () => {
    const measure = measuring()
    measure.begin(stage)
    vi.advanceTimersByTime(2000)
    measure.end()
    vi.advanceTimersByTime(500)
    measure.onLogged(1)
    expect(measure.thanks()).toBe(THANKS)
    expect(sentIn(20_000)).toEqual([])
  })

  it('the room hears that the song is over before it hears the numbers', () => {
    sung()
    expect(sentIn(400)).toEqual([])
    expect(sentIn(100)).toEqual([ALL])
  })

  it('the TV says thank you once the room has them all, for twenty seconds', () => {
    const measure = sung()
    vi.advanceTimersByTime(500)
    measure.onLogged(1)
    expect(measure.thanks()).toBe('')
    expect(onChange).not.toHaveBeenCalled()
    measure.onLogged(2)
    expect(measure.thanks()).toBe(THANKS)
    expect(onChange).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(20_000)
    expect(measure.thanks()).toBe('')
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('a line goes out again until the room has it, and not after that', () => {
    const measure = sung()
    expect(sentIn(6500)).toEqual([ALL, ALL, ALL])
    sent = []
    measure.onLogged(1)
    // The same word once more, for the second time the line went out.
    measure.onLogged(1)
    expect(sentIn(0)).toEqual([])
    expect(measure.thanks()).toBe('')
    expect(sentIn(3000)).toEqual([SINGER])
    measure.onLogged(2)
    expect(sentIn(30_000)).toEqual([])
  })

  it('a TV without a connection sends them when the room is back', () => {
    isOnline = false
    const measure = sung()
    // Longer than it goes on trying.
    expect(sentIn(120_000)).toEqual([])
    isOnline = true
    expect(sentIn(10_000)).toEqual([])
    measure.onWelcome()
    expect(lines()).toHaveLength(1)
    measure.onLogged(1)
    measure.onLogged(2)
    expect(measure.thanks()).toBe(THANKS)
  })

  it('the next song’s numbers wait for those that are still on their way', () => {
    const measure = sung()
    measure.begin(stage)
    vi.advanceTimersByTime(2000)
    measure.end()
    vi.advanceTimersByTime(3000)
    for (const n of [1, 2]) measure.onLogged(n)
    expect(measure.thanks()).toBe('')
    measure.onLogged(3)
    expect(measure.thanks()).toBe(THANKS)
  })
})
