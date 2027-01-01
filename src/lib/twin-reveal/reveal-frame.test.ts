// ============================================================
// The reveal's stage: the mockup's places, and a card that never covers a
// button or the page's own bar
// ============================================================

import { describe, expect, it } from 'vitest'
import { CARD_WIDTH } from './card-mesh'
import { lookAt, REVEAL_END, skipFrom, skipLook } from './reveal-clock'
import type { StageNeeds } from './reveal-frame'
import { cardFrame, NO_HAND, ringAt, stageLayout } from './reveal-frame'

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

  it('begin under the page’s own bar, as far as their buttons have room', () => {
    const at = (h: number, foot: number) =>
      from(1000, h, { top: 50, bottom: 0, foot })
    expect(from(1440, 900, { ...BARE, top: 50 })).toBe(300)
    expect(at(520, 440)).toBe(58)
    expect(at(520, 480)).toBe(520 - 480 - 8)
  })

  it('go up for a banner that would cover their buttons, and only then', () => {
    expect(from(1440, 900, { ...BARE, bottom: 110 })).toBe(300)
    const low = { ...BARE, bottom: 180 }
    expect(from(1000, 500, low)).toBeLessThan(from(1000, 500, BARE))
    expect(from(1000, 500, low) + low.foot).toBeLessThanOrEqual(500 - 180)
  })
})

describe('a stage hardly wider than high', () => {
  const need = { top: 48, bottom: 0, foot: 150 }

  it.each([
    // A browser on half of a phone's screen.
    [412, 340],
    [412, 390],
    [500, 390],
    [546, 480],
    // An unfolded phone on its side, a window on a computer.
    [640, 600],
    [887, 824],
    [960, 900],
  ])('at %i by %i has the card over the buttons', (w, h) => {
    const at = stageLayout(w, h, need)
    expect(at.wide).toBe(false)
    expect(at.low).toBeUndefined()
  })

  it.each([
    [568, 320],
    [640, 280],
    [720, 540],
    [841, 673],
    [1024, 768],
  ])('at %i by %i has room for the words beside it', (w, h) => {
    expect(stageLayout(w, h, need).wide).toBe(true)
  })

  it('has the whole card on the stage at any size, and room for words beside it', () => {
    for (let w = 320; w <= 1920; w += 20)
      for (let h = 240; h <= 1200; h += 20) {
        const { wide, rest, end } = stageLayout(w, h, need)
        const edge = rest.x - (rest.height * CARD_WIDTH) / 2
        expect(edge, `${w} by ${h}`).toBeGreaterThanOrEqual(0)
        if (wide && h < 500)
          expect(px(end.width), `${w} by ${h}`).toBeGreaterThanOrEqual(320)
      }
  })
})

describe('a phone on its side', () => {
  /** The app under its own row and a status bar, over a home bar. */
  const APP = { top: 72, bottom: 16, foot: 245 }
  const BARE = { top: 0, bottom: 0, foot: 200 }
  const edges = (w: number, h: number, need: StageNeeds) => {
    const { rest, end } = stageLayout(w, h, need)
    const half = (rest.height * CARD_WIDTH) / 2
    const from = px(end.left)
    return {
      card: [rest.x - half, rest.x + half] as const,
      words: [from, from + px(end.width)] as const,
      top: h / 2 + px(end['margin-top']),
    }
  }

  it.each([
    [568, 320],
    [640, 360],
    [667, 375],
    [844, 390],
    [932, 430],
  ])('at %i by %i the words get what the card leaves', (w, h) => {
    const { card, words } = edges(w, h, APP)
    expect(card[0]).toBeCloseTo(Math.max(16, card[0]), 6)
    expect(words[0]).toBeGreaterThan(card[1] + 27)
    expect(words[1]).toBeLessThan(w - 15)
    // 44 percent of the width, as beside a computer's card, is too little.
    expect(words[1] - words[0]).toBeGreaterThanOrEqual(Math.min(460, w * 0.6))
    // One group, in the middle of the screen.
    expect(Math.abs(card[0] - (w - words[1]))).toBeLessThan(1)
  })

  it('keeps card and words off a camera at either side', () => {
    const camera = { left: 32, right: 32 }
    const { card, words } = edges(640, 360, { ...APP, ...camera })
    expect(card[0]).toBeCloseTo(32 + 16, 6)
    expect(words[1]).toBeLessThan(640 - 32 - 15)
  })

  it('has the words in the middle of the room that is left', () => {
    const { top } = edges(640, 360, { ...APP, foot: 200 })
    expect(top - 72).toBeCloseTo(360 - 16 - (top + 200), -1)
    expect(edges(800, 280, BARE).top).toBe(40)
  })

  it('has the buttons on the screen before the heading under the bar', () => {
    const tall = { ...APP, foot: 270 }
    expect(edges(640, 360, tall).top).toBe(360 - 16 - 8 - 270)
  })

  it('says how little room there is, by what the page leaves of it', () => {
    const low = (w: number, h: number, top: number, bottom: number) =>
      stageLayout(w, h, { top, bottom, foot: 200 }).low
    expect(low(844, 390, 0, 21)).toBeUndefined()
    expect(low(844, 390, 48, 21)).toBe(1)
    expect(low(640, 360, 72, 16)).toBe(1)
    expect(low(640, 280, 0, 0)).toBe(1)
    // The cookie banner, before it is answered.
    expect(low(568, 320, 0, 99)).toBe(2)
    // Upright, the card says it all and the words are not seen.
    expect(low(320, 568, 72, 300)).toBeUndefined()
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

  it('has the light of the side that the hand turns to the eye', () => {
    const phone = stageLayout(390, 844, { top: 0, bottom: 0, foot: 106 })
    const end = lookAt(REVEAL_END)
    const turned = (yaw: number, still = false) =>
      cardFrame(end, phone, { ...NO_HAND, yaw }, still).edge
    expect(turned(0).facing).toBe(0)
    // The resting card stands a little off: that much less to its edge.
    const toEdge = 90 - (end.angle % 360)
    expect(turned(toEdge).facing).toBeCloseTo(1, 6)
    expect(turned(toEdge).gap).toBeCloseTo(0, 6)
    expect(turned(toEdge - 40).gap).toBeGreaterThan(0.2)
    expect(turned(toEdge - 40, true).gap).toBe(0)
  })

  it('dims the side of a big tablet’s card in the last whirl, not under a hand', () => {
    const need = { top: 0, bottom: 0, foot: 106 }
    const tablet = stageLayout(1024, 1366, need)
    // The last whirl passes the card's edge at these three moments.
    for (const t of [5.46, 5.83, 6.32]) {
      expect(cardFrame(lookAt(t), tablet).shine).toBeLessThan(0.45)
      expect(cardFrame(lookAt(t), stageLayout(440, 956, need)).shine).toBe(1)
    }
    // By the card's own size: it is still small as it whirls in.
    expect(cardFrame(lookAt(1.27), tablet).shine).toBe(1)
    const hand = { ...NO_HAND, yaw: 97 }
    expect(cardFrame(lookAt(REVEAL_END), tablet, hand).shine).toBe(1)
  })

  it('keeps that light steady until the last edge, and when somebody taps', () => {
    for (const [width, height] of [
      [768, 1024],
      [820, 1180],
      [1024, 1366],
      [1920, 1080],
    ]) {
      const at = stageLayout(width, height, { top: 0, bottom: 0, foot: 106 })
      const shines: number[] = []
      for (let t = 2.3; t <= 6.32; t += 1 / 60) {
        const { shine } = cardFrame(lookAt(t), at)
        shines.push(shine)
        expect(cardFrame(skipLook(skipFrom(t), 0), at).shine).toBe(shine)
      }
      expect(Math.max(...shines) - Math.min(...shines)).toBeLessThan(0.1)
    }
  })

  it('knows that a card beside its words shows some of its side at rest', () => {
    const wide = stageLayout(1440, 900, { top: 0, bottom: 0, foot: 240 })
    const { edge } = cardFrame(lookAt(REVEAL_END), wide)
    expect(edge.side).toBe(1)
    expect(edge.facing).toBeGreaterThan(0.1)
  })

  it('has one ring of light, as the card lands', () => {
    expect(ringAt(6, 560).opacity).toBe(0)
    expect(ringAt(7, 560).opacity).toBeGreaterThan(0.3)
    expect(ringAt(REVEAL_END, 560).opacity).toBe(0)
  })
})
