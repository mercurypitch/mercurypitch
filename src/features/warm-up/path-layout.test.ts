// ============================================================
// The Warm-up path's layout: places, Merc's spots, the scale, the frame
// ============================================================
//
// W units, as the storyboard was measured (DESIGN-warm-up.md §1.2 and §3),
// with y up from the floor. The screens are the ones §3 fits: a 390 x 844
// phone, an iPhone with its insets, an iPad, and the 320 x 568 that
// scrolls.

import { describe, expect, it } from 'vitest'
import type { ScreenBox } from './path-layout'
import { clearTop, columnX, columnY, fitScale, gapLine, GLYPH_W, layoutTop, MAX_K, MERC_SCALE, mercFeet, MIN_K, openingScroll, pathFrame, pointClear, RIM_W, segmentD, sparkleCount, sparkles, SPARKLES_MAX, stopPlaces, TOP_END_PX, TOP_LOCKED_PX, TOP_REST_PX, wordsBeside, } from './path-layout'

const PHONE: ScreenBox = { width: 390, height: 844, top: 56, bottom: 0 }
const IPHONE: ScreenBox = { width: 390, height: 844, top: 103, bottom: 34 }
const IPAD: ScreenBox = { width: 820, height: 1180, top: 80, bottom: 20 }
const SMALL: ScreenBox = { width: 320, height: 568, top: 56, bottom: 0 }
const IPAD_SIDE: ScreenBox = { width: 1180, height: 820, top: 56, bottom: 0 }
const IPAD_UP: ScreenBox = { width: 820, height: 1180, top: 56, bottom: 0 }

const round = (value: number, places = 3): number =>
  Math.round(value * 10 ** places) / 10 ** places

describe('the stops', () => {
  it("stand in the storyboard's five places, names right then left", () => {
    const places = stopPlaces(5, 'rest')
    expect(places.map((p) => round(p.x))).toEqual([
      0.543, 0.455, 0.553, 0.47, 0.543,
    ])
    expect(places.map((p) => round(p.y))).toEqual([
      0.132, 0.451, 0.71, 0.976, 1.24,
    ])
    expect(places.map((p) => p.side)).toEqual([
      'right',
      'left',
      'right',
      'left',
      'right',
    ])
  })

  it('climb on for a longer plan, the last gap repeating (pw-stops)', () => {
    const places = stopPlaces(8, 'rest')
    const gaps = places.slice(1).map((p, i) => round(p.y - places[i]!.y))
    expect(gaps).toEqual([0.319, 0.259, 0.266, 0.264, 0.264, 0.264, 0.264])
    expect(places.map((p) => p.side).at(-1)).toBe('left')
  })

  it('pack closer at the end, under its titles (screen 3)', () => {
    const places = stopPlaces(5, 'end')
    const gaps = places.slice(1).map((p, i) => round(p.y - places[i]!.y))
    expect(gaps).toEqual([0.202, 0.202, 0.202, 0.202])
  })

  it('reach up to the top stop, or to Merc on it at the end', () => {
    expect(round(layoutTop(stopPlaces(5, 'rest'), 'rest'))).toBe(
      round(1.24 + RIM_W + 0.02),
    )
    // At the end: Merc's feet 0.08 over the song stop, and screen 3's
    // 0.311 W from them to his crown (option B).
    expect(round(layoutTop(stopPlaces(5, 'end'), 'end'))).toBe(
      round(0.94 + 0.08 + 0.311),
    )
    expect(layoutTop([], 'rest')).toBe(0)
  })
})

describe("Merc's height on the path", () => {
  it("is screen 3's, drawn smaller there than on the floor (option B)", () => {
    // The renderer draws his crown's tip 0.384 W over his feet at full size
    // (PR 1102); screen 3 draws him 0.311 W from feet to crown.
    expect(round(0.384 * MERC_SCALE)).toBe(0.311)
    expect(round(MERC_SCALE, 2)).toBe(0.81)
  })

  it('the end reaches over his crown as he is drawn there', () => {
    // Measured in the end fixture at 390 x 844 at full size: his crown's
    // tip 0.38 W over his feet. On the song he is scaled about them.
    const end = stopPlaces(5, 'end')
    const crown = 0.08 + 0.38 * MERC_SCALE
    expect(layoutTop(end, 'end') - end[4]!.y).toBeGreaterThanOrEqual(crown)
  })
})

describe("Merc's spots", () => {
  const places = stopPlaces(5, 'rest')

  it('on the floor left of the bottom stop at the start', () => {
    expect(mercFeet(places, { at: 'floor' })).toEqual({ x: 0.2075, y: 0 })
  })

  it('beside a stop, away from its name', () => {
    // Ng slides' name is on the left: Merc stands on its right.
    const ng = mercFeet(places, { at: 'beside', index: 1 })
    expect(ng.x).toBeGreaterThan(places[1]!.x + RIM_W)
    expect(round(ng.y)).toBe(round(places[1]!.y - 0.135))
    // Long note's is on the right: he stands on its left.
    const longNote = mercFeet(places, { at: 'beside', index: 2 })
    expect(longNote.x).toBeLessThan(places[2]!.x - RIM_W)
  })

  it('beside a stop, clear of the names over and under him, on the smallest phone', () => {
    // A name is up to two lines once its stop is done, one before it is.
    const unit = 320 * MIN_K
    for (let i = 1; i < places.length - 1; i += 1) {
      const feet = mercFeet(places, { at: 'beside', index: i }).y
      const under = places[i - 1]!.y + 20 / unit
      const over = places[i + 1]!.y - 10 / unit
      expect(feet, `under ${i}`).toBeGreaterThan(under)
      expect(feet + 0.384 * MERC_SCALE, `over ${i}`).toBeLessThan(over)
    }
  })

  it("on the song stop, his feet over its icon: the song's stays in sight", () => {
    const end = stopPlaces(6, 'end')
    const feet = mercFeet(end, { at: 'on', index: 5 })
    // The icon's own drawing, 17 of its box's 24 units tall.
    const icon = (GLYPH_W / 2) * (17 / 24)
    expect(feet.y).toBeGreaterThan(end[5]!.y + icon)
    expect(feet.y).toBeLessThan(end[5]!.y + RIM_W)
  })

  it('on the song stop at the end, away from its name, and on the floor for a stop not there', () => {
    // Five stops: the song's name on the right, he stands left of it.
    const end = stopPlaces(5, 'end')
    const on = mercFeet(end, { at: 'on', index: 4 })
    expect(end[4]!.side).toBe('right')
    expect(round(on.x)).toBe(round(end[4]!.x - 0.02))
    expect(round(on.y)).toBe(round(end[4]!.y + 0.08))
    // Six: its name on the left, he stands right of it.
    const six = stopPlaces(6, 'end')
    expect(six[5]!.side).toBe('left')
    expect(round(mercFeet(six, { at: 'on', index: 5 }).x)).toBe(
      round(six[5]!.x + 0.02),
    )
    expect(mercFeet(places, { at: 'beside', index: 9 })).toEqual({
      x: 0.2075,
      y: 0,
    })
  })
})

describe('the scale (§3)', () => {
  it('is 1 with room to spare, and never more', () => {
    const fit = fitScale({ width: 390, restRoom: 900, endRoom: 900, count: 5 })
    expect(fit).toEqual({ k: MAX_K, scrolls: false })
  })

  it('is the smaller of the rest and end fits, between the clamps', () => {
    const fit = fitScale({ width: 375, restRoom: 401, endRoom: 420, count: 5 })
    expect(round(fit.k, 2)).toBe(0.79)
    expect(fit.scrolls).toBe(false)
  })

  it('stops at its floor, and the path scrolls', () => {
    const fit = fitScale({ width: 320, restRoom: 300, endRoom: 230, count: 5 })
    expect(fit).toEqual({ k: MIN_K, scrolls: true })
  })
})

describe("the path's frame on a screen", () => {
  it('a 390 x 844 phone: full size, the floor over the buttons, no scroll', () => {
    const frame = pathFrame(PHONE, 5, 'rest')
    expect(frame).toEqual({
      column: 390,
      unit: 390,
      k: 1,
      floor: 702,
      height: 844,
      scrolls: false,
      top: 56 + TOP_REST_PX,
    })
  })

  it('an iPhone with its insets: one scale for every state', () => {
    const rest = pathFrame(IPHONE, 5, 'rest')
    const end = pathFrame(IPHONE, 5, 'end')
    // 0.886 while Merc stood on the song at full size: screen 3's Merc
    // gives the path back about 4% (option B), his feet over the icon.
    expect(round(rest.k, 3)).toBe(0.927)
    expect(end.k).toBe(rest.k)
    expect(rest.floor).toBe(844 - 34 - 142)
    expect([rest.scrolls, end.scrolls]).toEqual([false, false])
  })

  it("the owner's six stops on the small phones, under their status bars: no scroll", () => {
    // A 375 x 667 iPhone SE in every state, the free run used included.
    const se: ScreenBox = { width: 375, height: 667, top: 76, bottom: 0 }
    for (const mode of ['rest', 'end'] as const) {
      expect(pathFrame(se, 6, mode).scrolls, mode).toBe(false)
    }
    expect(pathFrame(se, 6, 'rest', true).scrolls).toBe(false)
    // A 360 x 640 phone's start, run and end.
    const android: ScreenBox = { width: 360, height: 640, top: 80, bottom: 0 }
    for (const mode of ['rest', 'end'] as const) {
      expect(pathFrame(android, 6, mode).scrolls, mode).toBe(false)
    }
  })

  it("an iPad: the phone's column, centred (option (a))", () => {
    const frame = pathFrame(IPAD, 5, 'rest')
    expect(frame.column).toBe(430)
    expect(frame.k).toBe(1)
    expect(columnX(0.5, frame)).toBe(215)
  })

  it("a 320 x 568 phone: the owner's six stops at the smallest scale, the end in a taller column to scroll", () => {
    const rest = pathFrame(SMALL, 6, 'rest')
    const end = pathFrame(SMALL, 6, 'end')
    expect([rest.k, end.k]).toEqual([MIN_K, MIN_K])
    expect([rest.scrolls, end.scrolls]).toEqual([false, true])
    // The floor keeps its distance from the column's bottom.
    expect(end.height - end.floor).toBe(568 - 426)
  })

  it('a long plan scrolls on a phone that fits six', () => {
    expect(pathFrame(PHONE, 6, 'rest').scrolls).toBe(false)
    const frame = pathFrame(PHONE, 12, 'rest')
    expect(frame.k).toBe(MIN_K)
    expect(frame.scrolls).toBe(true)
    expect(frame.height).toBeGreaterThan(844)
  })

  it('the free run used: its line under the chip, and the path under both (§5.10)', () => {
    // Nine stops on an iPad upright, where the first visit's scale is set by
    // its own top room: the locked path needs the line's room too.
    const start = pathFrame(IPAD_UP, 9, 'rest')
    const locked = pathFrame(IPAD_UP, 9, 'rest', true)
    expect(locked.scrolls).toBe(false)
    expect(locked.k).toBeLessThan(start.k)
    const reach = columnY(layoutTop(stopPlaces(9, 'rest'), 'rest'), locked)
    expect(reach).toBeGreaterThanOrEqual(IPAD_UP.top + TOP_LOCKED_PX - 0.5)
    // The owner's routine on an iPad on its side: under its line too, at a
    // scale no larger than the first visit's.
    const side = pathFrame(IPAD_SIDE, 5, 'rest', true)
    expect(side.scrolls).toBe(false)
    expect(side.k).toBeLessThanOrEqual(pathFrame(IPAD_SIDE, 5, 'rest').k)
    expect(
      columnY(layoutTop(stopPlaces(5, 'rest'), 'rest'), side),
    ).toBeGreaterThanOrEqual(IPAD_SIDE.top + TOP_LOCKED_PX - 0.5)
  })

  it('an exact fit does not scroll by a rounding error', () => {
    // 379 x 768: the end's path fits its room to 1e-13 px over the floor.
    const box: ScreenBox = { width: 379, height: 768, top: 56, bottom: 0 }
    const end = pathFrame(box, 5, 'end')
    expect(end.scrolls).toBe(false)
    expect(end.floor).toBe(768 - 142)
  })

  it('a path taller than its screen opens at its floor, the end at its top', () => {
    expect(openingScroll(pathFrame(SMALL, 12, 'rest'), 'rest')).toBe('floor')
    expect(openingScroll(pathFrame(SMALL, 6, 'end'), 'end')).toBe('top')
    // On a 320 x 568 phone the owner's end is taller than the screen:
    // opened at its top, Merc's crown on the song is under the titles, not
    // behind them.
    const end = pathFrame(SMALL, 6, 'end')
    expect(end.scrolls).toBe(true)
    const crown = columnY(layoutTop(stopPlaces(6, 'end'), 'end'), end)
    expect(crown).toBeGreaterThanOrEqual(SMALL.top + TOP_END_PX)
  })

  it('places a W point in the column, up from its floor', () => {
    const frame = pathFrame(PHONE, 5, 'rest')
    expect(columnX(0.543, frame)).toBeCloseTo(211.77, 2)
    expect(columnY(0.132, frame)).toBeCloseTo(702 - 51.48, 2)
  })
})

describe('the words over the path', () => {
  const SMALL: ScreenBox = { width: 320, height: 568, top: 56, bottom: 0 }
  const SIDEWAYS: ScreenBox = { width: 844, height: 390, top: 56, bottom: 21 }

  it('has a path that scrolls fade out under them, at rest and at the end', () => {
    // The free run's line ends 66 px under the bar, the end's titles at 65.
    const locked = pathFrame(SMALL, 6, 'rest', true)
    expect(locked.scrolls).toBe(true)
    expect(clearTop(locked, 'rest', SMALL)).toBeGreaterThanOrEqual(56 + 66)
    const end = pathFrame(SIDEWAYS, 6, 'end')
    expect(end.scrolls).toBe(true)
    expect(clearTop(end, 'end', SIDEWAYS)).toBeGreaterThanOrEqual(56 + 65)
  })

  it('puts them beside it on a phone on its side, and the path runs to the top', () => {
    const frame = pathFrame(SIDEWAYS, 6, 'rest', true)
    expect(wordsBeside(SIDEWAYS, 'rest')).toBe(true)
    expect(clearTop(frame, 'rest', SIDEWAYS)).toBe(0)
    // The end's titles stay over it, and no upright phone has them beside it.
    expect(wordsBeside(SIDEWAYS, 'end')).toBe(false)
    expect(wordsBeside(SMALL, 'rest')).toBe(false)
  })
})

describe('the path between two stops', () => {
  it.each(['rest', 'end'] as const)(
    "shows from one rim to the other and never over a stop's icon: %s",
    (mode) => {
      const places = stopPlaces(6, mode)
      for (let i = 1; i < places.length; i++) {
        const from = places[i - 1]!
        const to = places[i]!
        const line = gapLine(from, to, RIM_W)
        expect(line).not.toBeNull()
        if (line === null) continue
        expect(Math.hypot(line.x1 - from.x, line.y1 - from.y)).toBeCloseTo(
          RIM_W,
          6,
        )
        expect(Math.hypot(line.x2 - to.x, line.y2 - to.y)).toBeCloseTo(RIM_W, 6)
        expect(Math.hypot(line.x1 - to.x, line.y1 - to.y)).toBeGreaterThan(
          RIM_W,
        )
      }
    },
  )

  it('shows nothing where two rims meet', () => {
    expect(gapLine({ x: 0, y: 0 }, { x: 0, y: 10 }, 5)).toBeNull()
  })

  it('leaves the lower upright and arrives at the upper upright', () => {
    expect(segmentD({ x: 100, y: 500 }, { x: 80, y: 400 })).toBe(
      'M100 500C100 450 80 450 80 400',
    )
  })
})

describe("the night's points", () => {
  it('number 8 per 100,000 px at rest and 13.7 at the end, never past 40', () => {
    expect(sparkles(390 * 844, 'rest')).toHaveLength(26)
    expect(sparkles(390 * 844, 'end')).toHaveLength(SPARKLES_MAX)
    expect(sparkleCount(320 * 568, 'end')).toBe(25)
  })

  it('are the same points on every visit, the end adding to them', () => {
    const rest = sparkles(390 * 844, 'rest')
    expect(sparkles(390 * 844, 'rest')).toEqual(rest)
    expect(sparkles(390 * 844, 'end').slice(0, rest.length)).toEqual(rest)
  })

  it('has no point behind a word, on an orb or in the top zone', () => {
    const frame = pathFrame(IPHONE, 6, 'rest')
    const places = stopPlaces(6, 'rest')
    const at = (x: number, y: number): boolean =>
      pointClear({ x: x / frame.column, y: y / frame.floor }, places, frame)
    for (const place of places) {
      const x = columnX(place.x, frame)
      const y = columnY(place.y, frame)
      const out = place.side === 'right' ? 1 : -1
      expect(at(x, y)).toBe(false)
      expect(at(x + out * 100, y + 15)).toBe(false)
      // The night is still there on the other side, and between two names.
      expect(at(x - out * 100, y)).toBe(true)
      expect(at(x + out * 100, y - 40)).toBe(y - 40 > frame.top)
    }
    expect(at(20, frame.top - 4)).toBe(false)
  })
})
