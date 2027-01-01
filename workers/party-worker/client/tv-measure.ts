// ============================================================
// Party TV measure — how a song runs on this TV, in numbers
// ============================================================
//
// A TV has no console and no profiler, so with ?debug=1 the page times itself
// while one of our songs is on stage, and the numbers go where the player log
// goes: to the room, which prints them. Never on the live site.
//
// Every two seconds: the pictures, the slowest and the late ones, what each part
// of a picture cost (stage/stage-pace.ts), and how much time the song's sound has
// lost. The original singer going on or off starts two new seconds, so that what
// it cost stands alone. A pause is no part of the song. After the song there is
// one line for all of it. The TV says that one until the room confirms it, and
// then says thank you.
//
// Tests: tv-measure.test.ts.

import type { ClientMessage } from '../src/protocol'
import type { PartyStage, StagePace } from './stage-api'
import { heapLine } from './tv-device'
import type { TvOriginal } from './tv-original'

const EVERY_MS = 2000
/** A TV says only now and then where its sound is. In so long, it has. */
const SETTLED_MS = 1000
/** The line after the song has so many of the singer's ons and offs, or the
 * room would cut it. Each of them has a line of its own. */
const MOST_SWITCHES = 3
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
  /** Where its sound is, in seconds, or null while there should be none. */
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
  /** What the song's sound lost in these two seconds, or right after them. */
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
  const list = names.map((part) => `${part} ${each(parts[part])}`).join(', ')
  return (
    `${(ms / 1000).toFixed(1)} s, ${pictures} pictures, ` +
    `${((1000 * pictures) / Math.max(1, ms)).toFixed(1)}/s, ` +
    `slowest ${Math.round(slowest)} ms, late ${late} | ` +
    `work ${each(all)} ms each, at most ${Math.round(hardest)}: ${list}`
  )
}

/** Each time on its own: the first one has more to do. */
function switchesLine(switches: readonly Switch[], isOn: boolean): string {
  const those = switches.filter((one) => one.isOn === isOn)
  if (those.length === 0) return ''
  const each = (of: (one: Switch) => number | null): string =>
    those
      .slice(0, MOST_SWITCHES)
      .map(of)
      .map((value) => (value === null ? 'never' : Math.round(value)))
      .join(', ')
  const which =
    those.length > MOST_SWITCHES ? `, the first ${MOST_SWITCHES}` : ''
  return (
    ` | singer ${isOn ? 'on' : 'off'} ${those.length}x${which}: ` +
    `${isOn ? `heard after ${each((one) => one.heardAfter)} ms, ` : ''}` +
    `page busy ${each((one) => one.took)} ms, ` +
    `slowest picture ${each((one) => one.slowest)} ms, ` +
    `late ${each((one) => one.late)}, ` +
    `sound lost ${each((one) => one.lost)} ms`
  )
}

/**
 * How much later the song's sound comes than when somebody last asked: a gap in
 * it stays in all that follows. The best reading of a second counts, so a gap
 * is sure only a second after it.
 */
function createSoundWatch() {
  let readings: { at: number; late: number }[] = []
  /** Where the sound stood at first, and since when it has gone on from there. */
  let from: number | null = null
  let since: number | null = null
  /** The best reading before somebody last asked, or of the first second. */
  let before = Infinity
  return {
    at(position: number): void {
      from ??= position
      if (position === from) return
      const at = performance.now()
      const late = at - position * 1000
      since ??= at
      if (at - since <= SETTLED_MS) before = Math.min(before, late)
      readings.push({ at, late })
    },
    /** In milliseconds. Below zero, it has caught up with some. */
    lost(): number {
      const now = performance.now()
      readings = readings.filter(({ at }) => now - at <= SETTLED_MS)
      if (readings.length === 0) return 0
      const late = Math.min(...readings.map((one) => one.late))
      const lost = late - before
      before = late
      return lost
    },
  }
}

/** What is known of the song on stage. */
const newSong = () => ({
  isPaused: false,
  /** Since when it runs, on the page's own clock. */
  runsSince: performance.now(),
  all: NOTHING,
  sound: createSoundWatch(),
  /** All the time its sound has lost. */
  lost: 0,
  switches: [] as Switch[],
  /** The one these two seconds are about. */
  fresh: null as Switch | null,
  /** The one before that: a gap of the sound may only show now. */
  settling: null as Switch | null,
})

/** Chrome/87.0.4280.88 out of all a TV calls itself. */
const browserOf = (agent: string): string =>
  (/(Chrome|Firefox|Version)\/[\d.]+/.exec(agent) ?? ['another browser'])[0]

const withHeap = (line: string): string => {
  const heap = heapLine()
  return heap === '' ? line : `${line} |${heap}`
}

export function createTvMeasure(page: {
  /** Out it goes, if it can now. */
  send(message: ClientMessage): void
  /** The thanks come or go. */
  onChange(): void
}): TvMeasure {
  let stage: PartyStage | null = null
  let song = newSong()
  let timer = 0
  /** Turns of the page longer than 50 ms, of which Chromium tells. */
  let longTurns = 0
  let longest = 0
  /** The song in a few lines, until the room has them. The first one goes out
   * under this number. */
  const report: string[] = []
  let number = 1
  let tries = 0
  let reportTimer = 0
  let thanksTimer = 0

  const say = (text: string): void => page.send({ t: 'log', text })

  function watchLongTurns(): void {
    try {
      new PerformanceObserver((list) => {
        for (const { duration, startTime } of list.getEntries()) {
          // The browser tells late: this one may be from before the song, or
          // from a pause.
          if (stage === null || song.isPaused) continue
          if (startTime < song.runsSince) continue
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
    if (pace === undefined || song.isPaused) return
    const { fresh, settling } = song
    const lost = song.sound.lost()
    // A voice that goes off holds up nothing: the gap is from the "on" before.
    const cause = fresh?.isOn === true ? fresh : (settling ?? fresh)
    if (cause !== null) cause.lost += lost
    if (fresh !== null) {
      fresh.slowest = pace.slowest
      fresh.late = pace.late
    }
    const all = added(song.all, pace)
    song = {
      ...song,
      all,
      lost: song.lost + lost,
      settling: fresh === null ? null : cause,
      fresh: null,
    }
    const after =
      fresh === null ? '' : ` after singer ${fresh.isOn ? 'on' : 'off'}`
    const long =
      longTurns === 0
        ? ''
        : ` | long turns ${longTurns}, up to ${Math.round(longest)} ms`
    longTurns = 0
    longest = 0
    const sound = ` | sound lost ${Math.round(lost)} ms`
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

  /** The singer went on or off: two new seconds, all about that. */
  function turn(isOn: boolean, pressedAt: number): void {
    tick()
    const fresh = {
      isOn,
      at: pressedAt,
      heardAfter: null,
      took: 0,
      slowest: 0,
      late: 0,
      lost: 0,
    }
    song = { ...song, fresh, switches: song.switches.concat(fresh) }
    startOver()
  }

  /** Nothing of a pause counts, and after it the clock has gone on. */
  function hold(isPaused: boolean): void {
    tick()
    song = {
      ...song,
      isPaused,
      runsSince: performance.now(),
      sound: createSoundWatch(),
    }
    startOver()
  }

  const latest = (): Switch | null =>
    song.switches.length === 0 ? null : song.switches[song.switches.length - 1]

  watchLongTurns()
  return {
    begin(on) {
      if (on.pace === undefined) return
      stage = on
      // What it drew before this song is none of it.
      on.pace()
      song = newSong()
      startOver()
    },
    follow(original, { took, isPaused, position }) {
      if (stage === null) return
      if (isPaused !== song.isPaused) hold(isPaused)
      if (position !== null) song.sound.at(position)
      const { here, on } = original.view()
      const isOn = here && on
      const before = latest()
      if (isOn !== (before?.isOn ?? false)) {
        turn(isOn, performance.now() - took)
        // The page took the voice off itself, because of the "on" before.
        if (on && !here) song = { ...song, settling: before }
      }
      stage.spent?.('singer', took)
      if (song.fresh !== null) song.fresh.took = Math.max(song.fresh.took, took)
      const last = latest()
      if (last === null || !isOn || last.heardAfter !== null) return
      // Nobody is heard in a pause.
      if (isPaused) last.at = performance.now()
      if (!original.isSounding()) return
      last.heardAfter = Math.round(performance.now() - last.at)
      say(`singer heard after ${last.heardAfter} ms`)
    },
    end() {
      if (stage === null) return
      window.clearInterval(timer)
      tick()
      stage = null
      const { all, lost, switches } = song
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
