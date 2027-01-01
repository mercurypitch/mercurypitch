// ============================================================
// What the Warm-up path shows, state by state
// ============================================================
//
// The view is pure: a day, the last move and the free run in, the path's
// state, stops, card, chip and Merc's place out (DESIGN-warm-up.md §5 and
// Codex's frames F1 to F4).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EXERCISE_ECHO_STARS, EXERCISE_LIP_ROLL_BAY, EXERCISE_LONG_NOTE_LANTERN, EXERCISE_NG_SLIDES_BRIDGE, } from '@/lib/domain/exercise-contracts'
import { registerShellApi } from '@/stores/native-shell-store'
import type { PathInput } from './path-view'
import { countdownSaid, nextLabel, PATH_WORDS, pathView, WARM_UP_LEVEL_LINES, warmUpLevelLines, } from './path-view'
import type { StopMark, WarmUpDay } from './routine'
import { finishStop, freshDay, skipStop } from './routine'
import type { WarmUpPlan } from './warm-up-plan'
import { OWNER_ROUTINE, WEB_ROUTINE } from './warm-up-plan'

/** The build, as each case has it: the web's until a case says. */
const build = vi.hoisted(() => ({ native: false, gate: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
  get PREMIUM_GATE() {
    return build.gate
  },
}))

afterEach(() => {
  build.native = false
  build.gate = false
})

describe("the padlock's words", () => {
  it('are in a build with the gate, and in no native build without it', () => {
    build.native = true
    build.gate = true
    expect([PATH_WORDS.premium, PATH_WORDS.freeUsed]).toEqual([
      'Warm up with Premium',
      "You've used your free warm-up.",
    ])

    // A native build without Cloud never locks the path (warm-up-store.ts
    // canStartWarmUp), so it says neither.
    build.gate = false
    expect([PATH_WORDS.premium, PATH_WORDS.freeUsed]).toEqual(['', ''])
  })
})

const DATE = '2026-10-19'
const fresh = (): WarmUpDay => freshDay(OWNER_ROUTINE, DATE, 0)
const sung = (day: WarmUpDay, index: number, line: string): WarmUpDay =>
  finishStop(day, index, { line, settledNote: null }, 0)

const input = (day: WarmUpDay, more: Partial<PathInput> = {}): PathInput => ({
  day,
  last: null,
  canStart: true,
  minutes: 3,
  ...more,
})

/** Every room sung, the frames' results. */
function allSung(): WarmUpDay {
  let day = fresh()
  for (const [i, line] of [
    '86% lit',
    '92% lit',
    '12.6 s',
    '8 of 9 on pitch',
    '2 of 2 on the note',
  ].entries()) {
    day = sung(day, i, line)
  }
  return day
}

describe('the first visit (F1 screen 2)', () => {
  const view = pathView(input(fresh()))

  it('says the minutes, Lip roll next, and Merc on the floor', () => {
    expect(view.state).toBe('start')
    expect(view.chip).toBe('3 min')
    expect(view.next).toBe(0)
    expect(view.card).toBeNull()
    expect(view.merc).toEqual({ at: 'floor' })
  })

  it('names the five rooms and the song, bottom up, with their glyphs', () => {
    expect(view.stops.map((s) => s.name)).toEqual([
      'Lip roll',
      'Ng slides',
      'Long note',
      'Echo',
      'First note',
      'Your song',
    ])
    expect(view.stops.map((s) => s.glyph)).toEqual([
      'wave',
      'glide',
      'lantern',
      'echo',
      'spotlight',
      'notes',
    ])
    expect(view.stops.map((s) => s.orb)).toEqual([
      'next',
      'waiting',
      'waiting',
      'waiting',
      'waiting',
      'waiting',
    ])
    expect(view.stops.map((s) => s.said)).toEqual([
      'Lip roll, next',
      'Ng slides, waiting',
      'Long note, waiting',
      'Echo, waiting',
      'First note, waiting',
      'Your song, waiting',
    ])
  })
})

describe('back from a stop (F3)', () => {
  it("shows the stop's card with Again, the next stop lit, Merc beside it", () => {
    const view = pathView(
      input(sung(fresh(), 0, '86% lit'), { last: { index: 0, state: 'done' } }),
    )
    expect(view.state).toBe('between')
    expect(view.card).toEqual({
      stop: 0,
      line: 'Lip roll: 86% lit',
      again: 0,
    })
    expect(view.chip).toBeNull()
    expect(view.next).toBe(1)
    expect(view.stops.map((s) => s.orb).slice(0, 2)).toEqual(['done', 'next'])
    expect(view.stops[0]?.said).toBe('Lip roll, done, 86% lit')
    expect(view.merc).toEqual({ at: 'beside', index: 1 })
  })

  it('a skipped stop: its card has no Again, and "Skipped" sits under it', () => {
    const day = skipStop(sung(fresh(), 0, '86% lit'), 1, 0)
    const view = pathView(input(day, { last: { index: 1, state: 'skipped' } }))
    expect(view.card).toEqual({
      stop: 1,
      line: 'Ng slides skipped',
      again: null,
    })
    expect(view.stops[1]?.line).toBe('Skipped')
    expect(view.stops[1]?.said).toBe('Ng slides, skipped')
    expect(view.next).toBe(2)
  })

  it('a last move the run no longer has (a new day) shows no card', () => {
    const view = pathView(input(fresh(), { last: { index: 0, state: 'done' } }))
    expect(view.state).toBe('start')
    expect(view.card).toBeNull()
  })
})

describe('coming back the same day (F1 screen 3, N4)', () => {
  it('"1 of 5 today", the results under the names, Merc beside the next', () => {
    const day = skipStop(sung(fresh(), 0, '86% lit'), 1, 0)
    const view = pathView(input(day))
    expect(view.state).toBe('resume')
    expect(view.chip).toBe('1 of 5 today')
    expect(nextLabel(view.stops[view.next!]!.name)).toBe('Next: Long note')
    expect(view.stops.map((s) => s.line)).toEqual([
      '86% lit',
      'Skipped',
      null,
      null,
      null,
      null,
    ])
    expect(view.merc).toEqual({ at: 'beside', index: 2 })
  })
})

describe('the end (F4 screen 1)', () => {
  it('every stop lit with its result, the song too; Merc on the song', () => {
    const view = pathView(
      input(allSung(), { last: { index: 4, state: 'done' } }),
    )
    expect(view.state).toBe('end')
    expect(view.today).toBe('5 of 5 today')
    expect(view.next).toBeNull()
    expect(view.card).toBeNull()
    expect(view.stops.map((s) => s.orb)).toEqual(Array(6).fill('lit'))
    expect(view.stops.map((s) => s.line)).toEqual([
      '86% lit',
      '92% lit',
      '12.6 s',
      '8 of 9 on pitch',
      '2 of 2 on the note',
      null,
    ])
    expect(view.merc).toEqual({ at: 'on', index: 5 })
  })

  it('"4 of 5 today" with a stop skipped', () => {
    let day = sung(fresh(), 0, '86% lit')
    day = skipStop(day, 1, 0)
    day = sung(day, 2, '12.6 s')
    day = sung(day, 3, '8 of 9 on pitch')
    day = sung(day, 4, '2 of 2 on the note')
    const view = pathView(input(day, { last: { index: 4, state: 'done' } }))
    expect(view.state).toBe('end')
    expect(view.today).toBe('4 of 5 today')
    expect(view.stops[1]?.orb).toBe('waiting')
  })

  it('every stop skipped: back to the first visit', () => {
    let day = fresh()
    for (const i of [0, 1, 2, 3, 4]) day = skipStop(day, i, 0)
    const view = pathView(input(day, { last: { index: 4, state: 'skipped' } }))
    expect(view.state).toBe('start')
    expect(view.chip).toBe('3 min')
  })
})

describe('opened again that day (F4 screen 2, N5)', () => {
  it('"Warmed up today", the path lit, Merc on the song, no card', () => {
    const view = pathView(input(allSung()))
    expect(view.state).toBe('done')
    expect(view.chip).toBe('Warmed up today')
    expect(view.card).toBeNull()
    expect(view.merc).toEqual({ at: 'on', index: 5 })
  })

  it("draws this week's dots under it, today filled before its date is synced", () => {
    // Monday 19 Oct; another device warmed up last Sunday, outside the week.
    const view = pathView(input(allSung(), { days: ['2026-10-18'] }))
    expect(
      view.week?.map(
        (dot) => `${dot.warmed ? 'x' : '.'}${dot.today ? 'o' : ''}`,
      ),
    ).toEqual(['xo', '.', '.', '.', '.', '.', '.'])
  })

  it('has no dots in any other state, the end included', () => {
    const days = ['2026-10-19']
    expect(pathView(input(fresh(), { days })).week).toBeNull()
    expect(
      pathView(input(sung(fresh(), 0, '86% lit'), { days })).week,
    ).toBeNull()
    const end = pathView(
      input(allSung(), { days, last: { index: 4, state: 'done' } }),
    )
    expect(end.state).toBe('end')
    expect(end.week).toBeNull()
  })
})

describe('the free run used (F4 screen 3, N3)', () => {
  it('the first visit, nothing next, the minutes still said', () => {
    const view = pathView(input(fresh(), { canStart: false }))
    expect(view.state).toBe('locked')
    expect(view.chip).toBe('3 min')
    expect(view.stops[0]?.orb).toBe('waiting')
  })
})

describe('any plan (pw-stops)', () => {
  it('draws as many stops as the plan has, in its order', () => {
    const plan: WarmUpPlan = {
      id: 'long',
      stops: [
        { kind: 'room', id: EXERCISE_ECHO_STARS },
        { kind: 'room', id: EXERCISE_LIP_ROLL_BAY },
        { kind: 'room', id: EXERCISE_NG_SLIDES_BRIDGE },
        { kind: 'room', id: EXERCISE_LONG_NOTE_LANTERN },
        { kind: 'room', id: EXERCISE_LIP_ROLL_BAY },
        { kind: 'room', id: EXERCISE_ECHO_STARS },
        { kind: 'song', opens: 'song-list' },
      ],
    }
    const marks: StopMark[] = plan.stops.map(() => ({ state: 'waiting' }))
    const view = pathView(input({ ...freshDay(plan, DATE, 0), marks }))
    expect(view.stops.map((s) => s.name)).toEqual([
      'Echo',
      'Lip roll',
      'Ng slides',
      'Long note',
      'Lip roll',
      'Echo',
      'Your song',
    ])
  })
})

describe('the two names with a short form where there is little room', () => {
  let unregister: () => void = () => undefined
  beforeEach(() => {
    // The rooms' titles, in a language whose words for them are long.
    unregister = registerShellApi({
      pushSettings: () => undefined,
      exerciseName: (id) =>
        id === EXERCISE_LIP_ROLL_BAY ? 'Trille de lèvres' : 'Première note',
    })
  })
  afterEach(() => {
    unregister()
  })

  it('are texts of their own on the path and in Next', () => {
    const view = pathView(input(fresh()))
    expect(view.stops.map((s) => s.label)).toEqual([
      'Lip roll',
      'Première note',
      'Première note',
      'Première note',
      'First note',
      'Your song',
    ])
  })

  it('are whole for a screen reader and on the card', () => {
    const day = sung(fresh(), 4, '2 of 2 on the note')
    const last = { index: 4, state: 'done' } as const
    expect(pathView(input(fresh())).stops[4]!.said).toBe(
      'Première note, waiting',
    )
    expect(pathView(input(day, { last })).card?.line).toBe(
      'Première note: 2 of 2 on the note',
    )
    const first = sung(fresh(), 0, '88% lit')
    expect(pathView(input(fresh())).stops[0]!.said).toBe(
      'Trille de lèvres, next',
    )
    expect(
      pathView(input(first, { last: { index: 0, state: 'done' } })).card?.line,
    ).toBe('Trille de lèvres: 88% lit')
  })
})

describe('the countdown, said once', () => {
  it('names the stop, the seconds and the way to wait', () => {
    expect(countdownSaid('Ng slides', 5)).toBe(
      'Next: Ng slides in 5 seconds. Choose Stay here to wait.',
    )
  })
})

describe("the level pill's lines", () => {
  it("speak of First note in the owner's routine, which has it", () => {
    expect(warmUpLevelLines(OWNER_ROUTINE)).toBe(WARM_UP_LEVEL_LINES)
  })

  it("speak of no stop the web's routine does not have", () => {
    const lines = Object.values(warmUpLevelLines(WEB_ROUTINE))

    expect(lines).toHaveLength(3)
    expect(lines.filter((line) => /first note/iu.test(line))).toEqual([])
    expect(lines.every((line) => line.includes('Echo'))).toBe(true)
  })
})
