import { describe, expect, it } from 'vitest'
import type { Box } from './notice-pill-place'
import { PILL_CLEARANCE, PILL_MAX_WIDTH, PILL_TOP_GAP, placeAsDrawn, placePill, } from './notice-pill-place'

/** A 44 px control at `left`, in the header row under a status bar. */
function control(left: number, top: number, width = 44, height = 44): Box {
  return { left, top, right: left + width, bottom: top + height }
}

function overlaps(a: Box, b: Box): boolean {
  return (
    a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
  )
}

function pillBox(place: ReturnType<typeof placePill>, height: number): Box {
  return {
    left: place.left,
    top: place.top,
    right: place.left + place.width,
    bottom: place.top + height,
  }
}

describe('placePill', () => {
  it('sits centred under the status bar, between Back and the gear', () => {
    // 390 x 844 under a 47 px notch: Back at 12, the gear at 334.
    const controls = [control(12, 51), control(334, 51)]
    const place = placePill({
      viewportWidth: 390,
      viewportHeight: 844,
      safeBottom: 0,
      safeTop: 47,
      safeLeft: 0,
      safeRight: 0,
      pillHeight: 40,
      controls,
    })
    expect(place.docked).toBe('top')
    expect(place.top).toBe(47 + PILL_TOP_GAP)
    expect(place.left + place.width / 2).toBeCloseTo(195, 0)
    for (const box of controls) {
      expect(overlaps(pillBox(place, 40), box)).toBe(false)
    }
    // As wide as the gap allows, less the clearance each side.
    expect(place.width).toBe(390 - 2 * (56 + PILL_CLEARANCE))
  })

  it('stops at its tablet width on a wide header', () => {
    const place = placePill({
      viewportWidth: 1024,
      viewportHeight: 1366,
      safeBottom: 0,
      safeTop: 24,
      safeLeft: 0,
      safeRight: 0,
      pillHeight: 40,
      controls: [control(12, 28), control(968, 28)],
    })
    expect(place.width).toBe(PILL_MAX_WIDTH)
    expect(place.docked).toBe('top')
  })

  it('steps below a header whose centre is a button', () => {
    // The Sing room: Back, the room chip (a picker) in the middle, the gear.
    const controls = [
      control(12, 51),
      control(130, 51, 130, 44),
      control(334, 51),
    ]
    const place = placePill({
      viewportWidth: 390,
      viewportHeight: 844,
      safeBottom: 0,
      safeTop: 47,
      safeLeft: 0,
      safeRight: 0,
      pillHeight: 40,
      controls,
    })
    expect(place.docked).toBe('below')
    expect(place.top).toBe(51 + 44 + PILL_CLEARANCE)
    for (const box of controls) {
      expect(overlaps(pillBox(place, 40), box)).toBe(false)
    }
  })

  it('steps below a bar whose actions leave too narrow a gap', () => {
    // A premium room's bar: Back, then the level pill and "?" on the right.
    const controls = [
      control(12, 51),
      control(214, 51, 112, 44),
      control(334, 51),
    ]
    const place = placePill({
      viewportWidth: 390,
      viewportHeight: 844,
      safeBottom: 0,
      safeTop: 47,
      safeLeft: 0,
      safeRight: 0,
      pillHeight: 40,
      controls,
    })
    expect(place.docked).toBe('below')
    for (const box of controls) {
      expect(overlaps(pillBox(place, 40), box)).toBe(false)
    }
  })

  it('keeps stepping until the band is clear', () => {
    // A header, then a row of chips under it that also fills the centre.
    const controls = [control(150, 51, 90, 44), control(40, 103, 310, 36)]
    const place = placePill({
      viewportWidth: 390,
      viewportHeight: 844,
      safeBottom: 0,
      safeTop: 47,
      safeLeft: 0,
      safeRight: 0,
      pillHeight: 40,
      controls,
    })
    expect(place.top).toBe(139 + PILL_CLEARANCE)
    for (const box of controls) {
      expect(overlaps(pillBox(place, 40), box)).toBe(false)
    }
  })

  it('keeps inside the side insets of a phone on its side', () => {
    const place = placePill({
      viewportWidth: 844,
      viewportHeight: 390,
      safeBottom: 0,
      safeTop: 0,
      safeLeft: 47,
      safeRight: 47,
      pillHeight: 40,
      controls: [control(59, 4), control(741, 4)],
    })
    expect(place.left).toBeGreaterThanOrEqual(47)
    expect(place.left + place.width).toBeLessThanOrEqual(844 - 47)
    expect(place.width).toBe(PILL_MAX_WIDTH)
  })

  it('ignores a control well below the band', () => {
    const place = placePill({
      viewportWidth: 390,
      viewportHeight: 844,
      safeBottom: 0,
      safeTop: 47,
      safeLeft: 0,
      safeRight: 0,
      pillHeight: 40,
      controls: [control(100, 400, 190, 44)],
    })
    expect(place.docked).toBe('top')
  })

  it('never steps below the bottom of the safe area', () => {
    // A column of full-width rows down a short screen.
    const controls = [0, 1, 2, 3, 4, 5].map((row) =>
      control(12, 4 + row * 56, 366, 48),
    )
    const place = placePill({
      viewportWidth: 390,
      viewportHeight: 360,
      safeTop: 0,
      safeLeft: 0,
      safeRight: 0,
      safeBottom: 20,
      pillHeight: 44,
      controls,
    })
    expect(place.top + 44).toBeLessThanOrEqual(360 - 20)
  })

  it('lies over the rows of a list with no clear band, beside its Close', () => {
    // The song picker on a phone: a dialog's header, then rows from edge to
    // edge all the way down, and a three-line notice with an action.
    const close = control(321, 90, 44, 44)
    const controls = [
      close,
      ...Array.from({ length: 10 }, (_, row) =>
        control(25, 148 + row * 64, 340, 60),
      ),
    ]
    const place = placePill({
      viewportWidth: 390,
      viewportHeight: 844,
      safeTop: 47,
      safeLeft: 0,
      safeRight: 0,
      safeBottom: 34,
      pillHeight: 100,
      controls,
    })
    expect(place.docked).toBe('over')
    expect(place.top).toBe(47 + PILL_TOP_GAP)
    expect(overlaps(pillBox(place, 100), close)).toBe(false)
    // As wide as Close allows, so as short as it can be.
    expect(place.left).toBe(12)
    expect(place.width).toBe(321 - PILL_CLEARANCE - 12)
  })

  // Settings on a phone: Back in the header, then rows from edge to edge,
  // and a notice whose button takes a line of its own beside Back.
  const BACK = control(12, 51)
  const settings = (pillHeight: number) => ({
    viewportWidth: 390,
    viewportHeight: 844,
    safeTop: 47,
    safeLeft: 0,
    safeRight: 0,
    safeBottom: 34,
    pillHeight,
    controls: [
      BACK,
      ...Array.from({ length: 12 }, (_, row) =>
        control(16, 111 + row * 60, 358, 56),
      ),
    ],
  })

  it('never lies over Back, however tall it is', () => {
    const input = settings(98)
    const place = placePill(input)

    expect(overlaps(pillBox(place, 98), BACK)).toBe(false)
    expect(place).toEqual({
      top: 47 + PILL_TOP_GAP,
      left: 56 + PILL_CLEARANCE,
      width: 390 - 12 - (56 + PILL_CLEARANCE),
      docked: 'over',
    })
    // Drawn as tall as that it is on the first row, so taps go through it.
    expect(placeAsDrawn(input, place, 98).docked).toBe('over')
  })

  it('keeps its taps where, as drawn, it lies on nothing', () => {
    // Given the room beside Back its button fits on the first line, and the
    // pill ends above the first row.
    const input = settings(98)
    const place = placePill(input)

    expect(placeAsDrawn(input, place, 54)).toEqual({ ...place, docked: 'top' })
  })

  it('goes below a header with no room beside its controls, over the rows', () => {
    // A room's bar with its level and "?", over rows from edge to edge.
    const bar = [control(12, 51), control(214, 51, 112, 44), control(334, 51)]
    const input = settings(98)
    const place = placePill({
      ...input,
      controls: [...bar, ...input.controls.slice(1)],
    })

    expect(place.docked).toBe('over')
    for (const box of bar) {
      expect(overlaps(pillBox(place, 98), box)).toBe(false)
    }
  })

  it('is seen at its widest where the controls leave no room at all', () => {
    // Pairs of tall controls, side by side, all the way down.
    const controls = [0, 1, 2, 3, 4, 5, 6].flatMap((row) => [
      control(12, 51 + row * 110, 175, 100),
      control(203, 51 + row * 110, 175, 100),
    ])
    const input = { ...settings(98), controls }
    const place = placePill(input)

    expect(place).toEqual({
      top: 47 + PILL_TOP_GAP,
      left: 12,
      width: 390 - 24,
      docked: 'over',
    })
  })

  it('takes the widest gap when every band is blocked across the middle', () => {
    // Karaoke on a phone's side: the room chip mid-header, then rows of
    // controls that cross the centre all the way down.
    const controls = [
      control(47, 4),
      control(340, 4, 165, 44),
      control(753, 4),
      control(47, 52, 286, 46),
      control(300, 104, 300, 40),
      control(100, 152, 700, 40),
      control(47, 200, 750, 40),
    ]
    const place = placePill({
      viewportWidth: 844,
      viewportHeight: 390,
      safeTop: 0,
      safeLeft: 47,
      safeRight: 47,
      safeBottom: 21,
      pillHeight: 44,
      controls,
    })
    expect(place.top + 44).toBeLessThanOrEqual(390)
    expect(place.width).toBeGreaterThanOrEqual(200)
    for (const box of controls) {
      expect(overlaps(pillBox(place, 44), box)).toBe(false)
    }
  })
})

// A room on the web (WebRoomHost.tsx): its bar is the header's row, with
// Back, the room's name (not a control) and the room's end, 56 px tall
// under no notch. The boxes are the ones measured in Harmony and in Merc's
// room in Chromium at both sizes.
describe("placePill under a web room's bar", () => {
  const BAR_BOTTOM = 56
  const room = (width: number, height: number, controls: Box[]) => ({
    viewportWidth: width,
    viewportHeight: height,
    safeTop: 0,
    safeLeft: 0,
    safeRight: 0,
    safeBottom: 0,
    ceiling: BAR_BOTTOM,
    pillHeight: 54,
    controls,
  })

  it('sits under the bar on a phone, on none of its controls', () => {
    // Back; "How to sing it", the level and "?" at the bar's end.
    const controls = [
      control(12, 4),
      control(163, 4, 75, 44),
      control(246, 4, 80, 44),
      control(334, 4),
    ]
    const place = placePill(room(390, 844, controls))

    expect(place.top).toBe(BAR_BOTTOM + PILL_TOP_GAP)
    expect(place.docked).toBe('top')
    expect(place).toMatchObject({ left: 12, width: 366 })
    for (const box of controls) {
      expect(overlaps(pillBox(place, 54), box)).toBe(false)
    }
  })

  it('sits under the bar on a desktop, centred and no wider than a tablet', () => {
    const controls = [
      control(12, 4),
      control(1213, 4, 75, 44),
      control(1296, 4, 80, 44),
      control(1384, 4),
    ]
    const place = placePill(room(1440, 900, controls))

    expect(place.top).toBe(BAR_BOTTOM + PILL_TOP_GAP)
    expect(place).toMatchObject({ left: 510, width: PILL_MAX_WIDTH })
  })

  it("would lie in the bar's row, over the room's name, without the ceiling", () => {
    const place = placePill({
      ...room(1440, 900, [control(12, 4), control(1384, 4)]),
      ceiling: undefined,
    })

    expect(place.top).toBe(PILL_TOP_GAP)
  })

  it("sits under Merc's room's header, clear of Close and its question", () => {
    const controls = [control(16, 9), control(330, 9)]
    const place = placePill(room(390, 844, controls))

    expect(place.top).toBe(BAR_BOTTOM + PILL_TOP_GAP)
    for (const box of controls) {
      expect(overlaps(pillBox(place, 54), box)).toBe(false)
    }
  })

  it('steps below a control of the room just under the bar', () => {
    // A chip across the middle, under the bar.
    const chip = control(100, 64, 190, 40)
    const place = placePill(room(390, 844, [control(12, 4), chip]))

    expect(place.top).toBe(chip.bottom + PILL_CLEARANCE)
    expect(place.docked).toBe('below')
    expect(overlaps(pillBox(place, 54), chip)).toBe(false)
  })
})
