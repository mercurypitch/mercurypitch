import { describe, expect, it } from 'vitest'
import { drumSpot, drumUnder, offTheBeat } from './drum-kit'
import type { Box, Layout } from './geometry'
import { FLATTEST, isBlack, keyBox, keyUnder, laneY, layoutFor, shapeOf, } from './geometry'
import { DRUM_HITS, DRUMS, NOTES } from './song'
import { timingOf } from './taps'

const WINDOWS = [
  [320, 568],
  [390, 844],
  [430, 932],
  [820, 1180],
  [1180, 820],
  [844, 390],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
] as const

const inside = (box: Box, { w, h }: Pick<Layout, 'w' | 'h'>): boolean =>
  box.x >= -0.5 && box.y >= 0 && box.x + box.w <= w + 0.5 && box.y + box.h <= h

describe.each(WINDOWS)('a window of %i by %i', (w, h) => {
  const layout = layoutFor(w, h)

  it('has the lanes, the keys and the TV inside it', () => {
    for (const box of [layout.lane, layout.keys, layout.tv, layout.tvLane]) {
      expect(inside(box, layout)).toBe(true)
      expect(box.h).toBeGreaterThan(20)
    }
  })

  it('has every note of the song on its lane and on a key', () => {
    for (const { midi } of NOTES) {
      const y = laneY(layout.lane, midi)
      expect(y).toBeGreaterThan(layout.lane.y)
      expect(y).toBeLessThan(layout.lane.y + layout.lane.h)
      const key = keyBox(layout.keys, midi)
      expect(key.x).toBeGreaterThanOrEqual(layout.keys.x - 0.5)
      expect(key.x + key.w).toBeLessThanOrEqual(w + 0.5)
      const middle = key.x + key.w / 2
      expect(keyUnder(layout.keys, middle, layout.keys.y + 4)).toBe(midi)
    }
  })

  it('has six strings a finger can tell apart, above the foot', () => {
    const { y, gap } = layout.strings
    expect(gap).toBeGreaterThanOrEqual(22)
    expect(y + 5 * gap).toBeLessThan(h)
  })

  it('has every drum of the song under a finger', () => {
    for (const drum of new Set(DRUM_HITS.map((hit) => hit.drum))) {
      const spot = drumSpot(layout, drum)
      expect(drumUnder(layout, spot.x, spot.y)).toBe(drum)
    }
  })
})

/** What the stylesheet gives the controls at the foot: a change there is one here. */
const GUESTS_HIGH = { tall: 128, short: 76 }
const NEXT_HIGH = 92
const FADER_LOW_RIGHT = 28 + 300

describe('the canvas and the controls', () => {
  it.each(WINDOWS.filter(([w, h]) => shapeOf(w, h) === 'tall'))(
    'the code to scan stands clear of the guests at %i by %i',
    (w, h) => {
      const layout = layoutFor(w, h)
      const high = layout.short ? GUESTS_HIGH.short : GUESTS_HIGH.tall
      const words = (layout.code?.y ?? 0) + (layout.code?.h ?? 0) + 30
      expect(words).toBeLessThan(h - NEXT_HIGH - high)
    },
  )

  it('Merc steps aside without standing on the fader of a phone on its side', () => {
    for (const [w, h] of [
      [844, 390],
      [740, 360],
      [932, 430],
    ]) {
      const { merc } = layoutFor(w, h)
      const left = merc.x + merc.aside + merc.w * 0.07
      expect(left).toBeGreaterThan(FADER_LOW_RIGHT)
    }
  })
})

/** The same phones and a small computer while the page asks about cookies at
 *  its foot, which leaves them this much. */
const SQUEEZED = [
  [320, 322],
  [360, 512],
  [390, 616],
  [568, 148],
  [568, 111],
  [844, 291],
  [1024, 501],
] as const

describe('the chord beside the title, in a wide window with little height', () => {
  /** Where the longest title ends (Italian, 76 px), the widest pair of chords
   *  at 112 px (Em, and C at half the size), and how far C comes in from. */
  const TITLE_ENDS = 561
  const PAIR = 161 + 42
  const GAP = 48

  it.each([
    [1366, 768],
    [1180, 805],
    [1024, 600],
    [900, 600],
    [820, 700],
    [720, 600],
    [690, 600],
    [600, 580],
  ])('never lies on the title nor runs out at %i by %i', (w, h) => {
    const { shape, strings } = layoutFor(w, h)
    expect(shape).toBe('wide')
    if (strings.chordSize === 0) {
      expect(w).toBeLessThan(720)
      return
    }
    expect(strings.chordX).toBeGreaterThan(TITLE_ENDS + 24)
    const end = strings.chordX + (PAIR * strings.chordSize) / 112 + GAP
    expect(end).toBeLessThanOrEqual(w)
  })

  it('is as large and where it was on a computer', () => {
    expect(layoutFor(1366, 768).strings).toMatchObject({
      chordX: 683,
      chordSize: 112,
    })
    expect(layoutFor(1440, 900).strings).toMatchObject({
      chordX: 64,
      chordSize: 112,
    })
  })
})

describe.each(SQUEEZED)('a window squeezed to %i by %i', (w, h) => {
  const layout = layoutFor(w, h)
  /** Where the way on begins, and a room's own control over it. */
  const tall = layout.shape === 'tall'
  const flat = layout.squeezed && !tall
  const over = layout.squeezed ? 58 : tall ? 92 : 66
  const next = h - over
  /** On its side a squeezed phone has the way on beside what is played. */
  const foot = flat ? h : next

  it('has the keys and the strings over the way on, big enough to play', () => {
    const { keys, strings } = layout
    const flattest = h < FLATTEST
    expect(keys.h).toBeGreaterThanOrEqual(flattest ? 24 : 42)
    expect(keys.y + keys.h).toBeLessThanOrEqual(foot)
    expect(keys.y).toBeGreaterThanOrEqual(flattest ? 76 : 96)
    const wide = keyBox(keys, 62).w
    expect(wide).toBeGreaterThanOrEqual(25)
    expect(strings.gap).toBeGreaterThanOrEqual(flattest ? 3 : 5)
    expect(strings.y + 5 * strings.gap).toBeLessThanOrEqual(foot)
    expect(strings.y).toBeGreaterThan(flattest ? 76 : 96)
    if (flat) {
      expect(keys.x + keys.w).toBeLessThanOrEqual(w - 270)
      expect(strings.w).toBeLessThanOrEqual(w - 270)
    }
  })

  it('draws a picture only where it stands clear of title and control', () => {
    const { lane, tv, lyrics, shows } = layout
    const control = layout.squeezed && tall ? next - 68 : next
    if (shows.sing) expect(lane.y + lane.h).toBeLessThan(control)
    if (shows.party) expect(tv.y + tv.h).toBeLessThan(control)
    if (shows.karaoke) {
      const last = lyrics.y + (lyrics.rows - 1) * lyrics.row
      expect(last).toBeLessThan(control)
    }
    if (h > 450)
      expect(shows).toEqual({ sing: true, karaoke: true, party: true })
  })
})

describe('the free part of the screen', () => {
  it('keeps Merc at the microphone of a picture that fills the screen', () => {
    const plain = layoutFor(1000, 800)
    const notched = layoutFor(900, 760, {
      top: 40,
      right: 50,
      bottom: 0,
      left: 50,
    })
    expect(notched.merc.x + 50).toBeCloseTo(plain.merc.x)
    expect(notched.merc.y + 40).toBeCloseTo(plain.merc.y)
  })

  it('knows a phone upright, one on its side and a computer', () => {
    expect(shapeOf(390, 844)).toBe('tall')
    expect(shapeOf(844, 390)).toBe('low')
    expect(shapeOf(1440, 900)).toBe('wide')
  })
})

describe('the keyboard', () => {
  it('takes the black key where the two meet, and the white one below', () => {
    const { keys } = layoutFor(1440, 900)
    const sharp = keyBox(keys, 61)
    const x = sharp.x + 2
    expect(isBlack(61)).toBe(true)
    expect(keyUnder(keys, x, keys.y + 5)).toBe(61)
    expect(keyUnder(keys, x, keys.y + keys.h - 5)).toBe(60)
    expect(keyUnder(keys, x, keys.y - 5)).toBeNull()
  })
})

describe('a drum hit', () => {
  it('says nothing for a tap far beside the kit', () => {
    expect(drumUnder(layoutFor(390, 844), 200, 40)).toBeNull()
  })

  it('is measured against the song, early and late', () => {
    const kick = DRUM_HITS.find((hit) => hit.drum === 'kick')?.at ?? 0
    expect(offTheBeat('kick', kick + 5)).toBeDefined()
    expect(offTheBeat('kick', kick + 0.06)).toBeCloseTo(0.06)
    expect(offTheBeat('kick', kick + 20 - 0.06)).toBeCloseTo(-0.06)
  })

  it('is told in words', () => {
    expect(timingOf(0.02)).toBe('on')
    expect(timingOf(-0.06)).toBe('bitEarly')
    expect(timingOf(-0.12)).toBe('early')
    expect(timingOf(0.06)).toBe('bitLate')
    expect(timingOf(0.12)).toBe('late')
  })

  it('has a place for all eight drums in both pictures', () => {
    for (const layout of [layoutFor(390, 844), layoutFor(1440, 900)]) {
      for (const drum of DRUMS)
        expect(drumSpot(layout, drum).rx).toBeGreaterThan(8)
    }
  })
})
