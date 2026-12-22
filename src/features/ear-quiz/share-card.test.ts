// ============================================================
// The card a friend is sent, read off a canvas that keeps its words
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CARD_URL, drawEarCard, shareEar } from './share-card'

const MINE = { cents: 6, ms: 18, notes: 7 }
const THEIRS = { cents: 40, ms: 60, notes: 4 }

let written: string[] = []

/** Keeps what is written. Everything else a canvas does goes nowhere. */
function keepingWords(): CanvasRenderingContext2D {
  const gradient = () => ({ addColorStop: () => undefined })
  const kept: Record<PropertyKey, unknown> = {
    fillText: (text: string) => written.push(text),
    measureText: (text: string) => ({ width: text.length * 16 }),
    createLinearGradient: gradient,
    createRadialGradient: gradient,
  }
  return new Proxy(kept, {
    get: (canvas, name) => canvas[name] ?? (() => undefined),
    set: () => true,
  }) as unknown as CanvasRenderingContext2D
}

/** A picture that never comes: the card has to do without. */
class NoPicture {
  onload = (): void => undefined
  onerror = (): void => undefined
  set src(_: string) {
    queueMicrotask(() => this.onerror())
  }
}

beforeEach(() => {
  written = []
  vi.stubGlobal('Image', NoPicture)
  Object.defineProperty(document, 'fonts', {
    value: { load: async () => [] },
    configurable: true,
  })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    keepingWords as unknown as typeof HTMLCanvasElement.prototype.getContext,
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) =>
    done(new Blob(['a card'], { type: 'image/png' })),
  )
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(document, 'fonts')
})

describe("the ear's card", () => {
  it('says whose ear it is, what it does in all three rounds, and where to take the quiz', async () => {
    await drawEarCard(MINE)
    expect(written).toEqual(
      expect.arrayContaining([
        'MercuryPitch Ear Quiz',
        "A bandleader's ear",
        'Hears gaps down to 1/17 of a piano step',
        'About 6 cents',
        'Catches a click 18 thousandths of a second off the beat',
        'About 18 ms',
        'Remembers a tune as long as “Mary had a little lamb”',
        '7 notes',
        'How sharp is yours?',
        CARD_URL,
      ]),
    )
    expect(written.join(' ')).not.toMatch(/match/iu)
  })

  it("tells of a match it won, by the score and never by the friend's numbers", async () => {
    await drawEarCard(MINE, THEIRS)
    expect(written).toContain('Won a match, 3 to 0')
    expect(written).toContain('About 6 cents')
    for (const theirs of ['About 40 cents', 'About 60 ms', '4 notes']) {
      expect(written).not.toContain(theirs)
    }
  })

  it('keeps a match it lost to itself', async () => {
    await drawEarCard(THEIRS, MINE)
    expect(written).toContain('About 40 cents')
    expect(written.join(' ')).not.toMatch(/match/iu)
  })

  it('goes out as a dated picture, with a dare and a link to play against it', async () => {
    const share = vi.fn(async (_: ShareData) => undefined)
    vi.stubGlobal('navigator', {
      userAgent: 'test',
      canShare: () => true,
      share,
    })
    const said = await shareEar(await drawEarCard(MINE), MINE)
    expect(said).toEqual({ text: 'Shared!', tone: 'ok' })
    const [{ files, title, text }] = share.mock.calls[0]
    expect(files?.[0].name).toMatch(/^my-ear-\d{4}-\d\d-\d\d\.png$/u)
    expect(title).toBe('My ear')
    expect(text).toMatch(/Can you beat my ear\? https:\/\/mercurypitch\.com\//u)
    expect(text).toContain('/ear-quiz?ear=6c-18ms-7n&utm_source=ear-quiz')
  })
})
