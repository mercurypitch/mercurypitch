// ============================================================
// The share card's own words in English, pinned before they move
// ============================================================
//
// The claim, the facts and the period are its caller's
// (progress-share-english.test.ts). The card's own are the line over the
// claim, the address at its foot, what its picture is called for a screen
// reader, what is said once it was shared, saved or neither, and what goes
// out beside the picture when a caller names nothing. Each is held here as
// it is drawn, said or handed on. Written before the words moved into
// messages, and left as it was by the move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { recordingContext } from '@/lib/tv-stage/recording-context.fixture'
import { momentIn } from './progress-moments.fixture'
import { buildProgressShareMoment } from './progress-share-model'
import type { ProgressShareFormat, ProgressShareMoment } from './share-card'
import { describeProgressShareMoment, exportProgressShareCard, renderProgressShareCard, shareProgressCardBlob, } from './share-card'

const SHAPES = ['square', 'feed', 'story'] as const

/** A card with a line for everything a card can say. */
function wholeCard(): ProgressShareMoment {
  const { model, moment } = momentIn('a challenge with its trace')
  return { ...buildProgressShareMoment(moment, model), handle: '@aria' }
}

const NOTHING: ProgressShareMoment = { claim: '', facts: [] }

let canvas: ReturnType<typeof recordingContext>

beforeEach(() => {
  canvas = recordingContext()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    (() =>
      canvas.ctx) as unknown as typeof HTMLCanvasElement.prototype.getContext,
  )
})

afterEach(() => {
  share(undefined)
  vi.restoreAllMocks()
})

/** The device's share sheet, or none. */
function share(open: ((data: ShareData) => Promise<void>) | undefined): void {
  for (const [name, value] of [
    ['canShare', open === undefined ? undefined : () => true],
    ['share', open],
  ] as const) {
    Object.defineProperty(navigator, name, { value, configurable: true })
  }
}

/** Every line the card draws, from the top. */
async function drawn(
  moment: ProgressShareMoment,
  format: ProgressShareFormat,
): Promise<string[]> {
  await renderProgressShareCard(moment, format, { backgroundUrl: null })
  return canvas.texts.map(({ text }) => text)
}

const PNG = new Blob(['card'], { type: 'image/png' })

describe('what the card draws, line by line', () => {
  it.each(SHAPES)('says everything it was handed, %s', async (format) => {
    expect(await drawn(wholeCard(), format)).toEqual([
      'Mercury',
      'Pitch',
      'O N E   M O M E N T',
      '82% on Long Note',
      'Your latest challenge attempt.',
      'Best saved pitch contour for this challenge',
      '82%',
      'challenge score',
      '80%',
      'pitch accuracy',
      '9 / 10',
      'notes hit',
      'Aug 9, 2026  ·  @aria',
      'mercurypitch.com/progress',
    ])
  })

  it.each(SHAPES)('says its own words alone, %s', async (format) => {
    expect(await drawn(NOTHING, format)).toEqual([
      'Mercury',
      'Pitch',
      'O N E   M O M E N T',
      'mercurypitch.com/progress',
    ])
  })
})

describe('what the picture is called', () => {
  it('says the claim, its line, the facts, the trace, the period and who shared it', () => {
    expect(describeProgressShareMoment(wholeCard())).toBe(
      '82% on Long Note. Your latest challenge attempt.. 82% challenge score, 80% pitch accuracy, 9 / 10 notes hit. Best saved pitch contour for this challenge. Aug 9, 2026. Shared as @aria. Mercury Pitch Progress',
    )
  })

  it('leaves out what the card does not have', () => {
    const card = wholeCard()
    expect(describeProgressShareMoment({ ...card, handle: ' ' })).toBe(
      '82% on Long Note. Your latest challenge attempt.. 82% challenge score, 80% pitch accuracy, 9 / 10 notes hit. Best saved pitch contour for this challenge. Aug 9, 2026. Mercury Pitch Progress',
    )
    // One point is no line, so the card draws none and names none.
    const point = {
      description: 'A trace of one point',
      points: [{ time: 0, pitch: 60 }],
    }
    expect(
      describeProgressShareMoment({
        claim: 'Three kinds of practice',
        facts: [{ value: '3', label: 'kinds' }],
        trace: point,
      }),
    ).toBe('Three kinds of practice. 3 kinds. Mercury Pitch Progress')
    expect(describeProgressShareMoment(NOTHING)).toBe('Mercury Pitch Progress')
  })

  it('is the name on the canvas', async () => {
    const card = wholeCard()
    const drawnCanvas = await renderProgressShareCard(card, 'feed', {
      backgroundUrl: null,
    })
    expect(drawnCanvas.getAttribute('aria-label')).toBe(
      describeProgressShareMoment(card),
    )
  })
})

describe('what is said after an export', () => {
  it('says the card was shared, and hands on a title and a line', async () => {
    const opened = vi.fn(async (_data: ShareData) => undefined)
    share(opened)
    const status = await shareProgressCardBlob(PNG)
    expect([status.outcome, status.message]).toEqual([
      'shared',
      'Progress card shared.',
    ])
    const { title, text, files } = opened.mock.calls[0][0]
    expect(title).toBe('My Mercury Pitch progress')
    expect(text).toBe('One moment from my practice (mercurypitch.com/progress)')
    expect(files?.[0].name).toMatch(
      /^mercurypitch-progress-\d{4}-\d{2}-\d{2}\.png$/u,
    )
  })

  it('says the card was saved where there is no share sheet', async () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockReturnValue(undefined)
    const status = await shareProgressCardBlob(PNG)
    expect([status.outcome, status.message]).toEqual([
      'downloaded',
      'Progress card downloaded.',
    ])
  })

  it('says a share sheet was closed', async () => {
    share(() => Promise.reject(new DOMException('closed', 'AbortError')))
    const status = await shareProgressCardBlob(PNG)
    expect([status.outcome, status.message]).toEqual([
      'dismissed',
      'Share sheet closed. Nothing was shared or downloaded.',
    ])
  })

  it('says a card nobody waits for any more was not handed on', async () => {
    const status = await shareProgressCardBlob(PNG, {
      shouldDeliver: () => false,
    })
    expect([status.outcome, status.message]).toEqual([
      'dismissed',
      'Progress card export cancelled.',
    ])
  })

  it('says a card could not be exported, whichever step failed', async () => {
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
      throw new Error('downloads blocked')
    })
    const notSaved = await shareProgressCardBlob(PNG)
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(
      (done) => {
        done(null)
      },
    )
    const notDrawn = await exportProgressShareCard(
      document.createElement('canvas'),
    )
    expect(
      [notSaved, notDrawn].map(({ outcome, message }) => [outcome, message]),
    ).toEqual([
      ['failed', 'The progress card could not be exported. Please try again.'],
      ['failed', 'The progress card could not be exported. Please try again.'],
    ])
  })
})
