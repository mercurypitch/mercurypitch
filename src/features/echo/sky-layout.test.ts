// ============================================================
// Echo's sky layout: every room shape keeps the sky off the room's controls
// ============================================================
//
// The boxes are what the room measures at the sizes the layout check drives
// (each phone with the shell's insets), plus the shortest phone the app
// runs on. A box's clears are px from its top: the shell's bar, the chip
// row's bottom, the result's numbers' bottom.

import { describe, expect, it } from 'vitest'
import { MERC_SEAT, PLATE_BASE, RIDGE, STAR_WIDTH_W } from './echo-geometry'
import { RING_W } from './echo-scene'
import type { SkyBox, SkyLayout } from './sky-layout'
import { CONTENT_TOP_V, FINISHED_SLOTS, floorAt, inFinished, inPhrase, inSky, K_MIN, layoutSky, onPlate, phrasePlaces, RESULT_BOXES, } from './sky-layout'

const BASE_ASPECT = PLATE_BASE.height / PLATE_BASE.width

const ROOMS: Record<string, SkyBox> = {
  '390x844': {
    width: 390,
    height: 844,
    edgeClear: 103,
    chipClear: 161,
    resultClear: 235,
  },
  '430x932': {
    width: 430,
    height: 932,
    edgeClear: 115,
    chipClear: 173,
    resultClear: 247,
  },
  '360x800': {
    width: 360,
    height: 800,
    edgeClear: 80,
    chipClear: 138,
    resultClear: 212,
  },
  '375x667': {
    width: 375,
    height: 667,
    edgeClear: 76,
    chipClear: 122,
    resultClear: 184,
  },
  '768x1024': {
    width: 768,
    height: 1024,
    edgeClear: 80,
    chipClear: 138,
    resultClear: 212,
  },
  '320x568': {
    width: 320,
    height: 568,
    edgeClear: 76,
    chipClear: 122,
    resultClear: 184,
  },
}
const SIZES = Object.keys(ROOMS)

/** px from the box's top of content at plate `v`, drawn at scale `k`. */
const topAt = (layout: SkyLayout, v: number, k: number): number =>
  inSky(layout, { u: 0.5, v }, k).y

describe("Echo's sky in a room of any shape", () => {
  it.each(SIZES)(
    'keeps the phrase and the middle finished places under the chip row at %s',
    (size) => {
      const box = ROOMS[size]
      const layout = layoutSky(box)

      expect(
        topAt(layout, CONTENT_TOP_V.phrase, layout.k),
      ).toBeGreaterThanOrEqual(box.chipClear - 0.01)
      expect(
        topAt(layout, CONTENT_TOP_V.middle, layout.k),
      ).toBeGreaterThanOrEqual(box.chipClear - 0.01)
      expect(
        topAt(layout, CONTENT_TOP_V.finished, layout.k),
      ).toBeGreaterThanOrEqual(box.edgeClear - 0.01)
      expect(
        topAt(layout, CONTENT_TOP_V.result, layout.kResult),
      ).toBeGreaterThanOrEqual(box.resultClear - 0.01)
      expect(layout.k).toBeGreaterThanOrEqual(K_MIN)
    },
  )

  it('draws the storyboard frame whole on the phones it was painted for', () => {
    for (const size of ['390x844', '430x932', '360x800']) {
      const layout = layoutSky(ROOMS[size])

      expect(layout.k).toBe(1)
      expect(layout.column.width).toBe(ROOMS[size].width)
    }
  })

  it('narrows a 16:9 phone by a few px at most, and a tablet to a column', () => {
    expect(layoutSky(ROOMS['375x667']).column.width).toBeGreaterThan(370)
    expect(layoutSky(ROOMS['768x1024']).column.width).toBeLessThan(640)
  })

  it("takes the middle places' top from the places themselves", () => {
    const top =
      Math.min(FINISHED_SLOTS[2].v0, FINISHED_SLOTS[3].v0) -
      STAR_WIDTH_W.finished / 2 / BASE_ASPECT

    expect(CONTENT_TOP_V.middle).toBeCloseTo(top, 3)
  })

  it.each(SIZES)(
    'keeps every result place over the roofs, at any scale the result draws at (%s)',
    (size) => {
      const layout = layoutSky(ROOMS[size])
      // The deepest a star or a missed ring reaches below its centre, W.
      const halfW = Math.max(STAR_WIDTH_W.result / 2, RING_W.missed)
      const below: string[] = []
      for (const k of [K_MIN * 0.8, 0.7, 0.8, 0.9, layout.kResult, 1]) {
        RESULT_BOXES.forEach((slot, i) => {
          for (let u = slot.u0; u <= slot.u1 + 1e-9; u += 0.005) {
            const at = inSky(layout, { u, v: slot.v1 }, k)
            const column = (at.x - layout.column.left) / layout.unit
            const floor = onPlate(layout, { u: column, v: floorAt(column) }).y
            if (at.y + halfW * layout.unit * k > floor + 0.5) {
              below.push(
                `place ${i + 1} at u ${u.toFixed(3)}, k ${k.toFixed(2)}`,
              )
            }
          }
        })
      }

      expect(below).toEqual([])
    },
  )

  // The room's own numbers (RoomHeader.module.css, EchoRoom.module.css): the
  // words' top and two lines of them, under the bar.
  const withWords = (size: string): SkyBox => {
    const box = ROOMS[size]
    const top = box.edgeClear + (box.height <= 700 ? 94 : 108)
    const say = { top, bottom: top + (box.height <= 700 ? 60 : 66) }
    return { ...box, say }
  }
  const OCTAVE = [60, 64, 67, 72]

  it.each(SIZES)(
    "keeps a take's stars clear of Merc's words at %s: the finished over them, the phrase under them and over the roofs",
    (size) => {
      const box = withWords(size)
      const layout = layoutSky(box)
      const starW = (w: number) => (w / 2) * layout.unit * layout.k

      for (const slot of FINISHED_SLOTS) {
        const low = inFinished(layout, { u: slot.u0, v: slot.v1 }).y
        expect(low).toBeLessThanOrEqual(box.say!.top)
        const high = inFinished(layout, { u: slot.u0, v: slot.v0 }).y
        expect(high - starW(STAR_WIDTH_W.finished)).toBeGreaterThanOrEqual(
          box.edgeClear,
        )
      }
      const places = phrasePlaces(OCTAVE).map((p) => inPhrase(layout, p))
      const ring = RING_W.waiting * layout.unit * layout.k
      for (const at of places) {
        expect(at.y - ring).toBeGreaterThanOrEqual(box.say!.bottom)
        const column = (at.x - layout.column.left) / layout.unit
        const roof = onPlate(layout, { u: column, v: floorAt(column) }).y
        expect(at.y + ring).toBeLessThanOrEqual(roof + 0.5)
      }
      // A step still reads as a step: a third is more than a ring's edge.
      expect(places[0].y - places[1].y).toBeGreaterThan(8)
      // The note higher stands higher.
      expect(places.map((p) => p.y)).toEqual(
        places.map((p) => p.y).sort((a, b) => b - a),
      )
    },
  )

  it('leaves the town, and the size of the stars, where they were on a tall phone', () => {
    for (const size of ['390x844', '430x932']) {
      const before = layoutSky(ROOMS[size])
      const layout = layoutSky(withWords(size))
      expect([layout.slide, layout.k, layout.unit]).toEqual([
        before.slide,
        before.k,
        before.unit,
      ])
    }
  })

  it('draws a take where the storyboard has it without words', () => {
    const layout = layoutSky(ROOMS['390x844'])
    const at = { u: 0.3, v: 0.31 }
    for (const place of [inPhrase(layout, at), inFinished(layout, at)]) {
      const own = inSky(layout, at, layout.k)
      expect(place.x).toBeCloseTo(own.x, 6)
      expect(place.y).toBeCloseTo(own.y, 6)
    }
  })

  it("seats Merc on the ridge's line", () => {
    const [[u0, v0], [u1, v1]] = RIDGE
    const ridgeV = v0 + ((v1 - v0) * (MERC_SEAT.u - u0)) / (u1 - u0)

    // Within 2 px on the storyboard's 390 x 844 frame.
    expect(Math.abs(MERC_SEAT.v - ridgeV) * BASE_ASPECT * 390).toBeLessThan(2)
  })
})
