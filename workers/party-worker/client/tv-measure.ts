// ============================================================
// Party TV measure — how a song runs on this TV, in numbers
// ============================================================
//
// A TV has no console and no profiler, so with ?debug=1 the page times itself
// while one of our songs is on stage, and the numbers go where the player log
// goes: to the room, which prints them. Never on the live site.
//
// Every two seconds: the pictures, the slowest and the late ones, and what each
// part of a picture cost (stage/stage-pace.ts). The original singer going on or
// off starts two new seconds, so that what it cost the pictures stands alone.
// After the song there is one line for all of it, and once the room has that,
// the TV says thank you.
//
// Tests: tv-measure.test.ts.

import type { ClientMessage } from '../src/protocol'
import type { PartyStage, StagePace } from './stage-api'
import { heapLine } from './tv-device'
import type { TvOriginal } from './tv-original'

const EVERY_MS = 2000
const THANKS_MS = 20000

export const measuresAt = ({
  search,
  hostname,
}: Pick<Location, 'search' | 'hostname'>): boolean =>
  /[?&]debug=1(&|$)/.test(search) &&
  !/^(www\.)?mercurypitch\.com$/.test(hostname)

export interface TvMeasure {
  /** A song goes on this stage. */
  begin(stage: PartyStage): void
  /** Twenty times a second, and how long the page just spent on the singer. */
  singer(original: Pick<TvOriginal, 'view' | 'isSounding'>, took: number): void
  /** The song leaves the stage. */
  end(): void
  /** The room is back. */
  onWelcome(): void
  /** The room said something, so it has all that was sent before. The page
   * draws itself after that. */
  onState(): void
  /** What the foot of the page says, or ''. */
  thanks(): string
}

/** The original singer went on or off. Times are in milliseconds. */
interface Switch {
  isOn: boolean
  at: number
  /** From the press until the voice was heard. */
  heardAfter: number | null
  /** The longest the page was busy with it in one go. */
  took: number
  slowest: number
  late: number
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

function switchesLine(switches: readonly Switch[], isOn: boolean): string {
  const those = switches.filter((one) => one.isOn === isOn)
  if (those.length === 0) return ''
  const heard = those.map(({ heardAfter }) => heardAfter ?? 'never').join(', ')
  const most = (of: (one: Switch) => number): number =>
    Math.round(Math.max(...those.map(of)))
  return (
    ` | singer ${isOn ? 'on' : 'off'} ${those.length}x: ` +
    `${isOn ? `heard after ${heard} ms, ` : ''}` +
    `page busy ${most(({ took }) => took)} ms, ` +
    `slowest picture ${most(({ slowest }) => slowest)} ms, ` +
    `late ${those.reduce((sum, { late }) => sum + late, 0)}`
  )
}

/** Chrome/87.0.4280.88 out of all a TV calls itself. */
const browserOf = (agent: string): string =>
  (/(Chrome|Firefox|Version)\/[\d.]+/.exec(agent) ?? ['another browser'])[0]

export function createTvMeasure(page: {
  /** False while there is no connection. */
  send(message: ClientMessage): boolean
  /** The thanks are over. */
  onChange(): void
}): TvMeasure {
  let stage: PartyStage | null = null
  let timer = 0
  let all = NOTHING
  let switches: Switch[] = []
  /** The one these two seconds are about. */
  let fresh: Switch | null = null
  /** Turns of the page longer than 50 ms, of which Chromium tells. */
  let longTurns = 0
  let longest = 0
  /** The song in a few lines, until the room has them. */
  let report: string[] = []
  let isAsked = false
  let thanksTimer = 0

  const say = (text: string): boolean => page.send({ t: 'log', text })

  function watchLongTurns(): void {
    try {
      new PerformanceObserver((list) => {
        for (const { duration } of list.getEntries()) {
          longTurns += 1
          longest = Math.max(longest, duration)
        }
      }).observe({ entryTypes: ['longtask'] })
    } catch {
      // This browser doesn't tell.
    }
  }

  function tick(): void {
    const pace = stage?.pace?.()
    if (pace === undefined) return
    all = added(all, pace)
    const after =
      fresh === null ? '' : ` after singer ${fresh.isOn ? 'on' : 'off'}`
    if (fresh !== null) {
      fresh.slowest = pace.slowest
      fresh.late = pace.late
      fresh = null
    }
    const long =
      longTurns === 0
        ? ''
        : ` | long turns ${longTurns}, up to ${Math.round(longest)} ms`
    longTurns = 0
    longest = 0
    say(`pace${after} | ${paceLine(pace)}${long} |${heapLine()}`)
  }

  function startOver(): void {
    window.clearInterval(timer)
    timer = window.setInterval(tick, EVERY_MS)
  }

  /** The room answers "ready" with its state, and takes one thing at a time:
   * by then it has the lines before it. */
  function deliver(): void {
    if (report.length === 0) return
    isAsked = report.every(say) && page.send({ t: 'ready' })
  }

  function thank(isOn: boolean): void {
    window.clearTimeout(thanksTimer)
    thanksTimer = isOn
      ? window.setTimeout(() => {
          thanksTimer = 0
          page.onChange()
        }, THANKS_MS)
      : 0
  }

  watchLongTurns()
  return {
    begin(on) {
      if (on.pace === undefined) return
      stage = on
      // What it drew before this song is none of it.
      on.pace()
      all = NOTHING
      switches = []
      fresh = null
      thank(false)
      startOver()
    },
    singer(original, took) {
      if (stage === null) return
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
        }
        switches.push(fresh)
        startOver()
        return
      }
      if (fresh !== null) fresh.took = Math.max(fresh.took, took)
      if (last === null || !isOn || last.heardAfter !== null) return
      if (!original.isSounding()) return
      last.heardAfter = Date.now() - last.at
      say(`singer heard after ${last.heardAfter} ms`)
    },
    end() {
      if (stage === null) return
      window.clearInterval(timer)
      tick()
      stage = null
      report = [
        `song | ${paceLine(all)} | ${all.size} | ${browserOf(navigator.userAgent)}`,
        `song${switchesLine(switches, true)}${switchesLine(switches, false)} |${heapLine()}`,
      ]
      deliver()
    },
    onWelcome: deliver,
    onState() {
      if (!isAsked) return
      isAsked = false
      report = []
      thank(true)
    },
    thanks: () => (thanksTimer === 0 ? '' : 'Thank you, the numbers are here.'),
  }
}
