// ============================================================
// Party TV measure — how a song runs on this TV, in numbers
// ============================================================
//
// A TV has no console and no profiler, so with ?debug=1 the page times itself
// while one of our songs is on stage, and the numbers go where the player log
// goes: to the room, which prints them. Never on the live site.
//
// Every two seconds: the pictures, the slowest and the late ones, and what each
// part of a picture cost (stage/stage-pace.ts), and how much time the song's
// sound has lost. The original singer going on or off starts two new seconds, so
// that what it cost stands alone. A pause is no part of the song. After the song
// there is one line for all of it. The TV says that one until the room confirms
// it, and then says thank you.
//
// Tests: tv-measure.test.ts.

import type { ClientMessage } from '../src/protocol'
import type { PartyStage, StagePace } from './stage-api'
import { heapLine } from './tv-device'
import type { TvOriginal } from './tv-original'

const EVERY_MS = 2000
/** So often the page looks at the song in one second. */
const SECOND = 20
/** First the room hears that the song is over. */
const REPORT_MS = 500
/** Not confirmed by then, a line goes out again: the connection went, or the
 * room had heard too much from this page. */
const AGAIN_MS = 3000
const MOST_TRIES = 20
const THANKS_MS = 20000

export const measuresAt = ({
  search,
  hostname,
}: Pick<Location, 'search' | 'hostname'>): boolean =>
  /[?&]debug=1(&|$)/.test(search) &&
  !/^(www\.)?mercurypitch\.com$/.test(hostname)

/** What the song does at this moment. */
export interface SongMoment {
  /** How long the page just spent on the singer, in milliseconds. */
  took: number
  isPaused: boolean
  /** Where its sound is, in seconds, or null while there is none. */
  position: number | null
}

export interface TvMeasure {
  /** A song goes on this stage. */
  begin(stage: PartyStage): void
  /** Twenty times a second. */
  follow(
    original: Pick<TvOriginal, 'view' | 'isSounding'>,
    song: SongMoment,
  ): void
  /** The song leaves the stage. */
  end(): void
  /** The room is back. */
  onWelcome(): void
  /** The room has the line with this number. */
  onLogged(n: number): void
  /** What the foot of the page says, or ''. */
  thanks(): string
}

/** The original singer went on or off. Times are in milliseconds. */
interface Switch {
  isOn: boolean
  at: number
  /** Until the voice was heard, from the press, or from when the voice had
   * arrived in a song that began with it on. */
  heardAfter: number | null
  /** The longest the page was busy with it in one go. */
  took: number
  slowest: number
  late: number
  /** What the song's sound lost in these two seconds. */
  lost: number
}

const NOTHING: StagePace = {
  ms: 0,
  pictures: 0,
  slowest: 0,
  late: 0,
  hardest: 0,
  parts: {},
  size: '',
}

function added(all: StagePace, more: StagePace): StagePace {
  const parts = { ...all.parts }
  for (const part of Object.keys(more.parts))
    parts[part] = (parts[part] ?? 0) + more.parts[part]
  return {
    ms: all.ms + more.ms,
    pictures: all.pictures + more.pictures,
    slowest: Math.max(all.slowest, more.slowest),
    late: all.late + more.late,
    hardest: Math.max(all.hardest, more.hardest),
    parts,
    size: more.size,
  }
}

function paceLine(pace: StagePace): string {
  const { ms, pictures, slowest, late, hardest, parts } = pace
  const each = (time: number): string =>
    (time / Math.max(1, pictures)).toFixed(1)
  const names = Object.keys(parts)
  const all = names.reduce((sum, part) => sum + parts[part], 0)
  return (
    `${(ms / 1000).toFixed(1)} s, ${pictures} pictures, ` +
    `${((1000 * pictures) / Math.max(1, ms)).toFixed(1)}/s, ` +
    `slowest ${Math.round(slowest)} ms, late ${late} | ` +
    `work ${each(all)} ms each, at most ${Math.round(hardest)}: ` +
    names.map((part) => `${part} ${each(parts[part])}`).join(', ')
  )
}

/** Each time on its own: the first one has more to do. */
function switchesLine(switches: readonly Switch[], isOn: boolean): string {
  const those = switches.filter((one) => one.isOn === isOn)
  if (those.length === 0) return ''
  const each = (of: (one: Switch) => number | null): string =>
    those
      .map(of)
      .map((value) => (value === null ? 'never' : Math.round(value)))
      .join(', ')
  return (
    ` | singer ${isOn ? 'on' : 'off'} ${those.length}x: ` +
    `${isOn ? `heard after ${each((one) => one.heardAfter)} ms, ` : ''}` +
    `page busy ${each((one) => one.took)} ms, ` +
    `slowest picture ${each((one) => one.slowest)} ms, ` +
    `late ${each((one) => one.late)}, ` +
    `sound lost ${each((one) => one.lost)} ms`
  )
}

/**
 * How much later the song's sound comes than when somebody last asked: a gap in
 * it stays in all that follows. A TV says only now and then where its sound is,
 * so the best reading of the last second counts.
 */
function createSoundWatch() {
  let readings: number[] = []
  let before: number | null = null
  return {
    at(position: number): void {
      const late = performance.now() - position * 1000
      readings = readings.concat(late).slice(-SECOND)
    },
    /** In milliseconds. */
    lost(): number {
      if (readings.length < SECOND) return 0
      const late = Math.min(...readings)
      const lost = before === null ? 0 : late - before
      before = late
      return lost
    },
    /** The song goes on from another place. */
    forget(): void {
      readings = []
      before = null
    },
  }
}

/** Chrome/87.0.4280.88 out of all a TV calls itself. */
const browserOf = (agent: string): string =>
  (/(Chrome|Firefox|Version)\/[\d.]+/.exec(agent) ?? ['another browser'])[0]

const withHeap = (line: string): string => {
  const heap = heapLine()
  return heap === '' ? line : `${line} |${heap}`
}

export function createTvMeasure(page: {
  /** False when it can't go out now. */
  send(message: ClientMessage): boolean
  /** The thanks come or go. */
  onChange(): void
}): TvMeasure {
  let stage: PartyStage | null = null
  /** On the page's own clock. */
  let beganAt = 0
  let isPaused = false
  let timer = 0
  let all = NOTHING
  const soundWatch = createSoundWatch()
  /** All the time the song's sound has lost. */
  let lost = 0
  let switches: Switch[] = []
  /** The one these two seconds are about. */
  let fresh: Switch | null = null
  /** Turns of the page longer than 50 ms, of which Chromium tells. */
  let longTurns = 0
  let longest = 0
  /** The song in a few lines, until the room has them. The first one goes out
   * under this number. */
  let report: string[] = []
  let number = 1
  let tries = 0
  let reportTimer = 0
  let thanksTimer = 0

  const say = (text: string): boolean => page.send({ t: 'log', text })

  function watchLongTurns(): void {
    try {
      new PerformanceObserver((list) => {
        for (const { duration, startTime } of list.getEntries()) {
          // The browser tells late: this one may be from before the song.
          if (stage === null || isPaused || startTime < beganAt) continue
          longTurns += 1
          longest = Math.max(longest, duration)
        }
      }).observe({ entryTypes: ['longtask'] })
    } catch {
      // This browser doesn't tell.
    }
  }

  /** The pictures since the last line. Those of a pause are read, and dropped. */
  function tick(): void {
    const pace = stage?.pace?.()
    if (pace === undefined || isPaused) return
    all = added(all, pace)
    const lostNow = soundWatch.lost()
    lost += lostNow
    const after =
      fresh === null ? '' : ` after singer ${fresh.isOn ? 'on' : 'off'}`
    if (fresh !== null) {
      fresh.slowest = pace.slowest
      fresh.late = pace.late
      fresh.lost = lostNow
      fresh = null
    }
    const long =
      longTurns === 0
        ? ''
        : ` | long turns ${longTurns}, up to ${Math.round(longest)} ms`
    longTurns = 0
    longest = 0
    const sound = ` | sound lost ${Math.round(lostNow)} ms`
    say(withHeap(`pace${after} | ${paceLine(pace)}${long}${sound}`))
  }

  function startOver(): void {
    window.clearInterval(timer)
    timer = window.setInterval(tick, EVERY_MS)
  }

  function deliver(): void {
    window.clearTimeout(reportTimer)
    if (report.length === 0 || tries === MOST_TRIES) return
    tries += 1
    page.send({ t: 'log', text: report[0], n: number })
    reportTimer = window.setTimeout(deliver, AGAIN_MS)
  }

  function thank(): void {
    window.clearTimeout(thanksTimer)
    thanksTimer = window.setTimeout(() => {
      thanksTimer = 0
      page.onChange()
    }, THANKS_MS)
    page.onChange()
  }

  watchLongTurns()
  return {
    begin(on) {
      if (on.pace === undefined) return
      stage = on
      // What it drew before this song is none of it.
      on.pace()
      beganAt = performance.now()
      longTurns = 0
      longest = 0
      isPaused = false
      all = NOTHING
      soundWatch.forget()
      lost = 0
      switches = []
      fresh = null
      startOver()
    },
    follow(original, { took, isPaused: isPausedNow, position }) {
      if (stage === null) return
      stage.spent?.('singer', took)
      if (isPausedNow !== isPaused) {
        tick()
        isPaused = isPausedNow
        soundWatch.forget()
        startOver()
      }
      if (position !== null && !isPaused) soundWatch.at(position)
      const { here, on } = original.view()
      const isOn = here && on
      const last = switches.length === 0 ? null : switches[switches.length - 1]
      if (isOn !== (last !== null && last.isOn)) {
        tick()
        fresh = {
          isOn,
          at: Date.now(),
          heardAfter: null,
          took,
          slowest: 0,
          late: 0,
          lost: 0,
        }
        switches.push(fresh)
        startOver()
        return
      }
      if (fresh !== null) fresh.took = Math.max(fresh.took, took)
      if (last === null || !isOn || last.heardAfter !== null) return
      // Nobody is heard in a pause.
      if (isPaused) last.at = Date.now()
      if (!original.isSounding()) return
      last.heardAfter = Date.now() - last.at
      say(`singer heard after ${last.heardAfter} ms`)
    },
    end() {
      if (stage === null) return
      window.clearInterval(timer)
      tick()
      stage = null
      const agent = browserOf(navigator.userAgent)
      const singer =
        switchesLine(switches, true) + switchesLine(switches, false)
      const sound = `sound lost ${Math.round(lost)} ms`
      report.push(
        withHeap(`song | ${paceLine(all)} | ${sound} | ${all.size} | ${agent}`),
      )
      if (singer !== '') report.push(`song${singer}`)
      tries = 0
      window.clearTimeout(reportTimer)
      reportTimer = window.setTimeout(deliver, REPORT_MS)
    },
    onWelcome() {
      tries = 0
      deliver()
    },
    onLogged(n) {
      if (n !== number || report.length === 0) return
      number += 1
      tries = 0
      report.shift()
      if (report.length === 0) thank()
      deliver()
    },
    thanks: () => (thanksTimer === 0 ? '' : 'Thank you, the numbers are here.'),
  }
}
