// ============================================================
// The reveal's stage: the mockup's places, and a card that never covers a
// button or the page's own bar
// ============================================================

import { describe, expect, it } from 'vitest'
import { CARD_WIDTH } from './card-mesh'
import { lookAt, REVEAL_END } from './reveal-clock'
import { cardFrame, ringAt, stageLayout } from './reveal-frame'

const px = (value: string): number => parseFloat(value)

describe('the mockup’s two screens', () => {
  it('has the card over the buttons on a phone', () => {
    const at = stageLayout(390, 844, { top: 0, bottom: 0, foot: 106 })
    expect(at.wide).toBe(false)
    expect(at.middle).toEqual({
      x: 195,
      y: 422,
      height: expect.closeTo(539.3, 1) as number,
    })
    expect(at.rest.x).toBe(195)
    expect(at.rest.height).toBeCloseTo(560.6, 1)
    expect(at.end.bottom).toBe('18px')
  })

  it('has the card left of the words on a computer', () => {
    const at = stageLayout(1440, 900, { top: 0, bottom: 0, foot: 240 })
    expect(at.wide).toBe(true)
    expect(at.rest.height).toBe(720)
    expect(at.rest.y).toBe(450)
    expect(px(at.end.left)).toBeGreaterThan(
      at.rest.x + (at.rest.height * CARD_WIDTH) / 2,
    )
  })

  it('does not move for a bar the card does not reach', () => {
    const bare = stageLayout(390, 844, { top: 0, bottom: 0, foot: 106 })
    const bar = stageLayout(390, 844, { top: 50, bottom: 0, foot: 106 })
    expect(bar.rest).toEqual(bare.rest)
  })
})

describe('the resting card', () => {
  const screens = [
    [320, 568],
    [360, 640],
    [375, 667],
    [390, 844],
    [412, 915],
    [568, 320],
    [667, 375],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ]
  const needs = [
    { top: 0, bottom: 0, foot: 106 },
    { top: 50, bottom: 0, foot: 106 },
    { top: 95, bottom: 34, foot: 150 },
    // The cookie banner, before it is answered.
    { top: 0, bottom: 156, foot: 106 },
  ]

  it.each(screens)(
    'at %i by %i is clear of the bar and the buttons',
    (w, h) => {
      for (const need of needs) {
        const { rest, wide, end } = stageLayout(w, h, need)
        const half = rest.height / 2
        expect(half).toBeGreaterThan(60)
        expect(rest.y - half).toBeGreaterThanOrEqual(need.top)
        expect(rest.y + half).toBeLessThanOrEqual(h - need.bottom)
        expect(rest.x - half * CARD_WIDTH).toBeGreaterThanOrEqual(0)
        if (wide) {
          expect(px(end.left)).toBeGreaterThan(rest.x + half * CARD_WIDTH)
          expect(px(end.left) + px(end.width)).toBeLessThanOrEqual(w)
        } else {
          expect(rest.y + half).toBeLessThanOrEqual(
            h - px(end.bottom) - need.foot,
          )
        }
      }
    },
  )
})

describe('the words beside the card', () => {
  const BARE = { top: 0, bottom: 0, foot: 240 }
  const from = (w: number, h: number, need: typeof BARE): number =>
    h / 2 + px(stageLayout(w, h, need).end['margin-top'])

  it('begin where the mockup has them, a long name growing both ways', () => {
    expect(from(1440, 900, BARE)).toBe(300)
    expect(from(1440, 900, { ...BARE, foot: 340 })).toBe(280)
  })

  it('go up for a banner that would cover their buttons, and only then', () => {
    expect(from(1440, 900, { ...BARE, bottom: 110 })).toBe(300)
    const low = { ...BARE, bottom: 130 }
    expect(from(844, 390, low)).toBeLessThan(from(844, 390, BARE))
    expect(from(844, 390, low) + low.foot).toBeLessThanOrEqual(390 - 130)
  })
})

describe('one frame', () => {
  it('ends in the resting place, with no reflection under a phone’s buttons', () => {
    const phone = stageLayout(390, 844, { top: 0, bottom: 0, foot: 106 })
    const end = cardFrame(lookAt(REVEAL_END), phone)
    expect(end.x).toBeCloseTo(phone.rest.x, 6)
    expect(end.y).toBeCloseTo(phone.rest.y, 6)
    expect(end.height).toBeCloseTo(phone.rest.height, 6)
    expect(end.mirror).toBe(0)

    const wide = cardFrame(
      lookAt(REVEAL_END),
      stageLayout(1440, 900, { top: 0, bottom: 0, foot: 240 }),
    )
    expect(wide.mirror).toBe(1)
  })

  it('has one ring of light, as the card lands', () => {
    expect(ringAt(6, 560).opacity).toBe(0)
    expect(ringAt(7, 560).opacity).toBeGreaterThan(0.3)
    expect(ringAt(REVEAL_END, 560).opacity).toBe(0)
  })
})
