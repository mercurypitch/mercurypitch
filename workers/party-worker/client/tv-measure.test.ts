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

/** The song at this moment. At 0 its sound isn't there yet. */
const moment = (took: number, isPaused = false, position = 0) => ({
  took,
  isPaused,
  position,
})

const measuring = () =>
  createTvMeasure({
    send(message) {
      if (isOnline) sent.push(message)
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
    // From the press, and the page worked 14 ms on that.
    expect(lines()[1]).toBe('singer heard after 654 ms')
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

  it('no line is longer than the room takes, however often the singer goes on', () => {
    const names =
      'layout back title lane curve words cheers pause score sign browser messages singer'
    const parts: Record<string, number> = {}
    for (const name of names.split(' ')) parts[name] = 120 * 88.8
    pace.mockReturnValue({ ...PACE, slowest: 1234, late: 120, parts })
    const measure = measuring()
    measure.begin(stage)
    const began = Date.now()
    for (let n = 0; n < 30; n += 1) {
      const at = (Date.now() - began - 1234 * n) / 1000
      measure.follow(singer(n % 2 === 0, false), moment(1234, false, at))
      vi.advanceTimersByTime(12_345)
      measure.follow(singer(n % 2 === 0, true), moment(1234, false, at))
      vi.advanceTimersByTime(2000)
    }
    measure.end()
    vi.advanceTimersByTime(500)
    measure.onLogged(1)
    pace.mockReturnValue(PACE)
    expect(Math.max(...lines().map(({ length }) => length))).toBeLessThan(400)
    const [, , switches] = lines().slice(-3)
    expect(switches).toMatch(/^song \| singer on 15x, the first 3: heard after/)
    expect(switches).toContain(' | singer off 15x, the first 3: page busy')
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

  const lostIn = (line: string): number =>
    Number(/sound lost (-?\d+) ms/.exec(line)?.[1])

  /** A song with a gap in its sound, so long after the singer went on, on a TV
   * that says every `step` ms where its sound is, to a page that asks every
   * `turn` ms. The song sounds after 700 ms. */
  function singWithGap(
    tv: { step: number; turn: number },
    { press, after, ms }: { press: number; after: number; ms: number },
  ): string[] {
    const measure = measuring()
    sent = []
    measure.begin(stage)
    for (let gone = -700; gone < 12_000; gone += tv.turn) {
      const stood = Math.min(ms, Math.max(0, gone - press - after))
      const told = Math.floor(Math.max(0, gone - stood) / tv.step) * tv.step
      const on = gone >= press
      measure.follow(singer(on, on), moment(0, false, told / 1000))
      vi.advanceTimersByTime(tv.turn)
    }
    measure.end()
    vi.advanceTimersByTime(500)
    measure.onLogged(1)
    measure.onLogged(2)
    return lines()
  }

  const TVS: { step: number; turn: number }[] = []
  for (const step of [1, 100, 200, 250])
    for (const turn of [50, 200]) TVS.push({ step, turn })
  const GAPS: { press: number; after: number; ms: number }[] = []
  for (const press of [500, 4300])
    for (const after of [0, 300, 550, 850, 1550, 1950])
      for (const ms of [300, 1000, 2400])
        // What comes later is not the singer's.
        if (after + ms <= 3000) GAPS.push({ press, after, ms })

  it.each(TVS)(
    'a gap in the sound counts to the press before it: a word every $step ms, asked every $turn ms',
    (tv) => {
      for (const one of GAPS) {
        const { press, after, ms } = one
        const said = singWithGap(tv, one)
        const [song, switches] = said.splice(-2)
        const gap = `${ms} ms, ${after} ms after the press at ${press} ms`
        const each = said.map(lostIn).filter((lost) => !isNaN(lost))
        const untilPress = press > 1000 ? 3 : 1
        expect(each.slice(0, untilPress), gap).toEqual(
          Array(untilPress).fill(0),
        )
        const all = each.reduce((sum, lost) => sum + lost, 0)
        expect([lostIn(switches), lostIn(song)], gap).toEqual([all, all])
        // As near as such a TV can tell.
        expect(Math.abs(all - ms), gap).toBeLessThanOrEqual(
          tv.turn === tv.step ? 100 : 0,
        )
      }
    },
  )

  it('a gap long after a press is none of the singer’s', () => {
    const tv = { step: 200, turn: 50 }
    const late = singWithGap(tv, { press: 500, after: 6000, ms: 400 })
    expect(late.splice(-2).map(lostIn)).toEqual([400, 0])
  })

  /** What the last line says of each press, when the sound stands for `ms` from `at` on. */
  function countedTo(
    { at, ms }: { at: number; ms: number },
    voice: (gone: number) => ReturnType<typeof singer>,
  ): string {
    const measure = measuring()
    measure.begin(stage)
    for (let gone = 0; gone < 14_000; gone += 50) {
      const stood = Math.min(ms, Math.max(0, gone - at))
      measure.follow(voice(gone), moment(0, false, (gone - stood) / 1000))
      vi.advanceTimersByTime(50)
    }
    measure.end()
    vi.advanceTimersByTime(500)
    measure.onLogged(1)
    return lines()
      .pop()!
      .replace(/: [^|]*sound lost/g, ':')
  }

  it.each([
    // On, a gap, and off again one second later, or two and a half.
    { at: 3350, on: [[3000, 4000]], lost: '400 ms | singer off 1x: 0 ms' },
    { at: 3350, on: [[3000, 5500]], lost: '400 ms | singer off 1x: 0 ms' },
    // On for long, and the gap only after somebody turned it off.
    { at: 8350, on: [[3000, 8000]], lost: '0 ms | singer off 1x: 400 ms' },
    // On for long, off, and a second later on again, with the gap.
    {
      at: 3350,
      on: [
        [200, 2000],
        [3000, 14_000],
      ],
      lost: '0, 400 ms | singer off 1x: 0 ms',
    },
  ])('a gap at $at, with the singer on at $on', ({ at, on, lost }) => {
    const said = countedTo({ at, ms: 400 }, (gone) => {
      const isOn = on.some(([from, to]) => gone >= from && gone < to)
      return singer(isOn, isOn)
    })
    expect(said).toBe(`song | singer on ${on.length}x: ${lost}`)
  })

  it.each([600, 2100, 6200])(
    'a TV stops the song for the voice, %i ms after it came on: the gap is from the voice',
    (after) => {
      const at = 3000 + after
      const said = countedTo({ at, ms: 2000 }, (gone) => {
        // The page takes the voice off at once, though it was asked for.
        const here = gone < at
        const on = gone >= 3000
        return singer(on, on && here, here)
      })
      expect(said).toBe('song | singer on 1x: 2000 ms | singer off 1x: 0 ms')
    },
  )

  it('a pause takes the clock on, and not the song', () => {
    const measure = measuring()
    measure.begin(stage)
    const sing = (ms: number, from: number): void => {
      for (let gone = 0; gone < ms; gone += 50) {
        measure.follow(singer(true, true), moment(0, false, from + gone / 1000))
        vi.advanceTimersByTime(50)
      }
    }
    sing(4100, 1)
    measure.follow(singer(true, true), moment(0, true, 5.1))
    vi.advanceTimersByTime(5000)
    // And it takes a moment until the song sounds again.
    for (let n = 0; n < 6; n += 1) {
      measure.follow(singer(true, true), moment(0, false, 5.1))
      vi.advanceTimersByTime(50)
    }
    sing(4100, 5.1)
    measure.end()
    expect(lines().filter((line) => lostIn(line) !== 0)).toEqual([
      'singer heard after 0 ms',
    ])
  })

  it('a sound that catches up has lost nothing, and a page that stands knows nothing', () => {
    const measure = measuring()
    measure.begin(stage)
    const sing = (ms: number, late: number): void => {
      for (let gone = 0; gone < ms; gone += 50) {
        const at = (performance.now() - late) / 1000
        measure.follow(singer(false, false), moment(0, false, at))
        vi.advanceTimersByTime(50)
      }
    }
    sing(3000, 0)
    sing(2000, 300)
    sing(3000, 0)
    vi.advanceTimersByTime(4000)
    expect(lines().map(lostIn)).toEqual([0, 300, -300, 0, 0, 0])
    measure.end()
    vi.advanceTimersByTime(500)
    expect(lines().pop()).toMatch(/^song \|.* sound lost 0 ms/)
  })

  it('the next song’s numbers are its own', () => {
    const measure = measuring()
    const songs = [
      { pictures: 120, lost: 300 },
      { pictures: 120, lost: 0 },
    ]
    for (const song of songs) {
      // What the stage drew while no song was on it is none of the next one's.
      pace.mockReturnValueOnce({ ...PACE, pictures: 999 })
      measure.begin(stage)
      for (let gone = 0; gone < 4000; gone += 50) {
        const at = gone < 2000 ? gone : gone - song.lost
        measure.follow(singer(false, false), moment(0, false, at / 1000))
        vi.advanceTimersByTime(50)
      }
      measure.end()
      vi.advanceTimersByTime(500)
      measure.onLogged(1 + songs.indexOf(song))
    }
    const [first, second] = lines().filter((line) => /^song/.test(line))
    expect(first).toMatch(/^song \| 6\.0 s, 360 pictures.* sound lost 300 ms/)
    expect(second).toMatch(/^song \| 6\.0 s, 360 pictures.* sound lost 0 ms/)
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
    measure.follow(singer(false, false), moment(0, true))
    vi.advanceTimersByTime(500)
    const inPause = performance.now()
    tell(inPause, 800)
    vi.advanceTimersByTime(500)
    measure.follow(singer(false, false), moment(0))
    sent = []
    tell(inPause, 700)
    vi.advanceTimersByTime(2000)
    expect(lines()).toEqual([expect.not.stringContaining('long turns')])
    tell(performance.now(), 60)
    vi.advanceTimersByTime(2000)
    expect(lines()[1]).toContain(' | long turns 1, up to 60 ms')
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
      'song | singer on 2x: heard after 409, 409 ms, page busy 9, 9 ms, ' +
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
    // The next song's card is up, and somebody skips that.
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

  it('the thanks for the next song stay as long', () => {
    const measure = measuring()
    for (const n of [1, 2]) {
      measure.begin(stage)
      vi.advanceTimersByTime(12_000)
      measure.end()
      vi.advanceTimersByTime(500)
      measure.onLogged(n)
    }
    vi.advanceTimersByTime(19_900)
    expect(measure.thanks()).toBe(THANKS)
    vi.advanceTimersByTime(100)
    expect(measure.thanks()).toBe('')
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

  it('the page asks for each line for a minute', () => {
    const measure = sung()
    expect(sentIn(120_000)).toEqual(Array(20).fill(ALL))
    sent = []
    measure.onLogged(1)
    vi.advanceTimersByTime(120_000)
    expect(lines()).toHaveLength(20)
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
