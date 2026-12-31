// ============================================================
// The share sheet in English, pinned before it moves into messages
// ============================================================
//
// Every line of the sheet that shapes a moment into a card, in each of its
// states: the picture being drawn, drawn and failed, each frame, the name a
// singer may add, the export under way and each way it ends. The card is the
// real one (share-card.ts), drawn on a canvas that records, so the sheet and
// the card are held together as a singer meets them. Written before the
// words moved into messages, and left as it was by the move.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { recordingContext } from '@/lib/tv-stage/recording-context.fixture'
import { wordsIn } from '@/tests/helpers/words-in'
import type { MomentName } from './progress-moments.fixture'
import { momentIn } from './progress-moments.fixture'
import { buildProgressShareMoment } from './progress-share-model'
import { ProgressShareStudio } from './ProgressShareStudio'
import type { ProgressShareMoment } from './share-card'

const getContext = () =>
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext') as unknown as {
    mockImplementation: (draw: () => CanvasRenderingContext2D) => void
  }

/** The device's share sheet, or none. */
function share(open: ((data: ShareData) => Promise<void>) | undefined): void {
  for (const [name, value] of [
    ['canShare', open === undefined ? undefined : () => true],
    ['share', open],
  ] as const) {
    Object.defineProperty(navigator, name, { value, configurable: true })
  }
}

beforeEach(() => {
  getContext().mockImplementation(() => recordingContext().ctx)
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) => {
    done(new Blob(['card'], { type: 'image/png' }))
  })
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockReturnValue(undefined)
})

afterEach(() => {
  cleanup()
  share(undefined)
  vi.restoreAllMocks()
})

const shared = (name: MomentName): ProgressShareMoment => {
  const { model, moment } = momentIn(name)
  return buildProgressShareMoment(moment, model)
}

function open(moment = shared('a challenge with its trace')) {
  render(() => (
    <ProgressShareStudio
      open
      moment={moment}
      // Without the plate: jsdom loads no picture, and would wait for it.
      appearance={{ backgroundUrl: null }}
      onClose={() => undefined}
    />
  ))
}

const words = () => wordsIn(screen.getByTestId('progress-share-studio'))
const exportButton = () => screen.getByTestId('progress-share-export')
const drawn = () => waitFor(() => expect(exportButton()).toBeEnabled())

/** The lines before the picture. */
const HEAD = [
  'MP',
  'Progress share studio',
  'Give one moment a lasting shape.',
  '[Close share studio]',
  'Your real practice evidence is pressed into a Mercury Pitch card. Review every included detail before anything leaves this device.',
  '[Card preview]',
]

/** What a screen reader says of the picture. */
const PICTURE =
  '[82% on Long Note. Your latest challenge attempt. 82% challenge score, 80% pitch accuracy, 9 / 10 notes hit. Best saved pitch contour for this challenge. Aug 9, 2026. Mercury Pitch Progress]'

const FRAMES = [
  'Choose a frame',
  'Feed',
  '4:5',
  'Recommended',
  'Story',
  '9:16',
  'Full screen',
  'Square',
  '1:1',
  'Universal',
]

const EVIDENCE = [
  'Immutable evidence',
  'What the card includes',
  'Review',
  '82% on Long Note',
  'Your latest challenge attempt.',
  'challenge score',
  '82%',
  'pitch accuracy',
  '80%',
  'notes hit',
  '9 / 10',
  'Period',
  'Aug 9, 2026',
  'Voice trace',
  'Best saved pitch contour for this challenge',
]

const HANDLE_OFF =
  'It is not on the card until you turn this on. Your name stays private.'
const IDENTITY = ['Add my handle', HANDLE_OFF]

const FOOT = [
  'Opens your share sheet when available; otherwise saves a PNG.',
  'Not now',
  'Generate & share',
]

describe('the sheet, line by line', () => {
  it('says that the picture is on its way, then draws it', async () => {
    open()
    expect(words()).toEqual([
      ...HEAD,
      'Developing your Pressing…',
      'Exact PNG preview · 1080 × 1350',
      ...FRAMES,
      ...EVIDENCE,
      ...IDENTITY,
      ...FOOT,
    ])
    await drawn()
    expect(words()).toEqual([
      ...HEAD,
      PICTURE,
      'Exact PNG preview · 1080 × 1350',
      ...FRAMES,
      ...EVIDENCE,
      ...IDENTITY,
      ...FOOT,
    ])
  })

  it('says that the picture failed, and tries it again', async () => {
    getContext().mockImplementation(() => {
      throw new Error('no canvas')
    })
    open()
    await screen.findByRole('alert')
    expect(words().slice(HEAD.length, HEAD.length + 3)).toEqual([
      'The card preview could not be prepared. Your practice data is unchanged.',
      'Try preview again',
      'Exact PNG preview · 1080 × 1350',
    ])
    getContext().mockImplementation(() => recordingContext().ctx)
    fireEvent.click(screen.getByText('Try preview again'))
    await drawn()
    expect(words()[HEAD.length]).toBe(PICTURE)
  })

  it.each([
    ['story', 'Exact PNG preview · 1080 × 1920'],
    ['square', 'Exact PNG preview · 1080 × 1080'],
    ['feed', 'Exact PNG preview · 1080 × 1350'],
  ])('says the size of the %s frame', async (frame, size) => {
    open()
    await drawn()
    fireEvent.click(screen.getByDisplayValue(frame))
    await drawn()
    expect(words()[HEAD.length + 1]).toBe(size)
  })

  it('asks for the name a singer adds', async () => {
    open()
    fireEvent.click(screen.getByRole('switch'))
    await drawn()
    const lines = words()
    const at = lines.indexOf('Add my handle')
    expect(lines.slice(at, at + 4)).toEqual([
      ...IDENTITY,
      'Handle shown on card',
      FOOT[0],
    ])
    expect(screen.getByRole('textbox').getAttribute('placeholder')).toBe(
      '@yourhandle',
    )
  })

  it('names neither a period nor a trace of a moment without them', async () => {
    open(shared('nothing yet'))
    await drawn()
    const lines = words()
    expect(
      lines.slice(lines.indexOf('Review'), lines.indexOf('Add my handle')),
    ).toEqual([
      'Review',
      'Your next moment starts here',
      'Complete a scored practice run to begin your progress story.',
    ])
  })
})

describe('the export, from the tap to its end', () => {
  /** The lines under the sheet: what is said, and the two buttons. */
  const foot = () => {
    const lines = words()
    const at = lines.indexOf(HANDLE_OFF)
    return lines.slice(at + 1)
  }

  it('says the card is on its way, then how it ended', async () => {
    let shareEnds = (): void => undefined
    share(
      () =>
        new Promise((resolve) => {
          shareEnds = resolve
        }),
    )
    open()
    await drawn()
    fireEvent.click(exportButton())
    expect(foot()).toEqual([
      'Opens your share sheet when available; otherwise saves a PNG.',
      'Generating the full-resolution card…',
      'Not now',
      'Generating card…',
    ])
    await waitFor(() => {
      shareEnds()
      expect(exportButton()).toBeEnabled()
    })
    expect(foot()).toEqual(['Progress card shared.', 'Not now', 'Share again'])
  })

  it('says the card was saved', async () => {
    open()
    await drawn()
    fireEvent.click(exportButton())
    await drawn()
    expect(foot()).toEqual([
      'Progress card downloaded.',
      'Not now',
      'Download again',
    ])
  })

  it('says a closed share sheet left nothing behind', async () => {
    share(() => Promise.reject(new DOMException('closed', 'AbortError')))
    open()
    await drawn()
    fireEvent.click(exportButton())
    await drawn()
    expect(foot()).toEqual([
      'Share sheet closed. Nothing was shared or downloaded.',
      'Not now',
      'Try again',
    ])
  })

  it('says the card could not be exported', async () => {
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
      throw new Error('downloads blocked')
    })
    open()
    await drawn()
    fireEvent.click(exportButton())
    await drawn()
    expect(foot()).toEqual([
      'The progress card could not be exported. Please try again.',
      'Not now',
      'Try again',
    ])
  })

  it.each([
    [
      'the claim',
      shared('a challenge with its trace'),
      '82% on Long Note (mercurypitch.com/progress)',
    ],
    [
      'one moment, of a card with no claim',
      { claim: ' ', facts: [] },
      'One moment from my practice (mercurypitch.com/progress)',
    ],
  ])('hands on %s, and where it came from', async (_, moment, line) => {
    const opened = vi.fn(async (_data: ShareData) => undefined)
    share(opened)
    open(moment)
    await drawn()
    fireEvent.click(exportButton())
    await waitFor(() => expect(opened).toHaveBeenCalledOnce())
    const { title, text } = opened.mock.calls[0][0]
    expect([title, text]).toEqual(['My Mercury Pitch progress', line])
  })
})
