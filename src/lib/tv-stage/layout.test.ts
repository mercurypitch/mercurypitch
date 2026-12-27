import { afterEach, describe, expect, it } from 'vitest'
import { setStageFace, stageFont, tvStageLayout } from './layout'

afterEach(() => {
  setStageFace(null)
})

describe('the stage’s typeface', () => {
  it('is the device’s own until a page sets one it has loaded', () => {
    const own = stageFont(700, 71.6)
    expect(own).toMatch(/^700 72px -apple-system/)
    setStageFace("Inter, 'LG Smart UI', sans-serif")
    expect(stageFont(600, 40)).toBe("600 40px Inter, 'LG Smart UI', sans-serif")
    setStageFace(null)
    expect(stageFont(700, 71.6)).toBe(own)
  })
})

describe('tv stage layout modes', () => {
  it.each([
    { name: '16:9 1080p', width: 1920, height: 1080 },
    { name: '16:10 projector', width: 1920, height: 1200 },
    { name: '4:3 display', width: 1024, height: 768 },
  ])(
    'keeps the default Both layout pixel-identical for the native app on $name',
    ({ width, height }) => {
      const def = tvStageLayout(width, height)
      const sw = width * 0.9
      const sh = height * 0.9
      const sx = width * 0.05
      const sy = height * 0.05
      expect(def.mode).toBe('both')
      expect(def.safe).toEqual({ x: sx, y: sy, w: sw, h: sh })
      expect(def.header).toEqual({ x: sx, y: sy, w: sw, h: sh * 0.12 })
      expect(def.lane).toEqual({
        x: sx,
        y: sy + sh * 0.12 + sh * 0.03,
        w: sw,
        h: sh * 0.5,
      })
      const lyricsTop = def.lane.y + def.lane.h + sh * 0.05
      expect(def.lyrics).toEqual({
        x: sx,
        y: lyricsTop,
        w: sw,
        h: sy + sh - lyricsTop,
      })
      expect(def.unit).toBe(height / 1080)
    },
  )

  const SCREENS = [
    { name: '720p', width: 1280, height: 720, inset: 0.05 },
    { name: '1080p', width: 1920, height: 1080, inset: 0.05 },
    { name: '4K', width: 3840, height: 2160, inset: 0.05 },
    { name: '1080p queue open', width: 1190, height: 820, inset: 0.025 },
    { name: '720p queue open', width: 793, height: 544, inset: 0.025 },
  ] as const

  it.each(SCREENS)(
    'keeps header, lane and lyrics non-overlapping inside safe area at $name for every mode',
    ({ width, height, inset }) => {
      const both = tvStageLayout(width, height, { mode: 'both', inset })
      const bigLyrics = tvStageLayout(width, height, {
        mode: 'big-lyrics',
        inset,
      })
      const bigPitch = tvStageLayout(width, height, {
        mode: 'big-pitch',
        inset,
      })

      for (const layout of [both, bigLyrics, bigPitch]) {
        const boxes = [layout.header, layout.lane, layout.lyrics]
        for (const box of boxes) {
          expect(box.x).toBeGreaterThanOrEqual(layout.safe.x - 0.001)
          expect(box.y).toBeGreaterThanOrEqual(layout.safe.y - 0.001)
          expect(box.x + box.w).toBeLessThanOrEqual(
            layout.safe.x + layout.safe.w + 0.001,
          )
          expect(box.y + box.h).toBeLessThanOrEqual(
            layout.safe.y + layout.safe.h + 0.001,
          )
          expect(box.h).toBeGreaterThan(0)
        }
        expect(layout.header.y + layout.header.h).toBeLessThan(layout.lane.y)
        expect(layout.lane.y + layout.lane.h).toBeLessThan(layout.lyrics.y)
      }

      // Big lyrics gives most height to lyrics; Big pitch gives most to the lane.
      expect(bigLyrics.lyrics.h).toBeGreaterThan(both.lyrics.h * 1.5)
      expect(bigLyrics.lane.h).toBeLessThan(both.lane.h * 0.6)
      expect(bigPitch.lane.h).toBeGreaterThan(both.lane.h * 1.2)
      expect(bigPitch.lyrics.h).toBeLessThan(both.lyrics.h)
    },
  )
})
