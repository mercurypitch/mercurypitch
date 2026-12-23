// ============================================================
// The share sheet and its card in the pseudo-language
// ============================================================
//
// The sheet over a moment, opened in English and turned to the
// pseudo-language with it open, in every state it has. The card is the real
// one (share-card.ts) on a canvas that records, so what it draws, what a
// screen reader says of it and what goes out beside it are read too. The
// figures, the days and the caption are made when the sheet opens and stay
// as they were made, so here they are made in the pseudo-language.
//
// What reads the same is named below, and the walk is held to every message
// of the two modules (progress-share.messages.ts, share-card.messages.ts).

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./progress-share.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { PROGRESS_SHARE } = await importOriginal<{ PROGRESS_SHARE: object }>()
  return { PROGRESS_SHARE: noteAsked('i18n:progress-share', PROGRESS_SHARE) }
})
vi.mock('./share-card.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { SHARE_CARD } = await importOriginal<{ SHARE_CARD: object }>()
  return { SHARE_CARD: noteAsked('i18n:progress-card', SHARE_CARD) }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { holdsNumberByHand, withLocale } from '@/lib/i18n/testing'
import { recordingContext } from '@/lib/tv-stage/recording-context.fixture'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { wordsIn } from '@/tests/helpers/words-in'
import type { MomentName } from './progress-moments.fixture'
import { leagueMoment, modelOf, MOMENT_NAMES, momentIn, } from './progress-moments.fixture'
import { buildProgressShareMoment } from './progress-share-model'
import { ProgressShareStudio } from './ProgressShareStudio'
import type { ProgressShareMoment } from './share-card'

/** Every day a card here names, in the pseudo-language as in English. */
const DAYS = [
  'Jun 1, 2026',
  'Jul 1, 2026',
  'Aug 2, 2026',
  'Aug 8, 2026',
  'Aug 9, 2026',
  'Aug 10, 2026',
]

/**
 * What reads the same in every language here: what a run, a league and a
 * singer are called, two marks that no message names (the others are walked
 * in seed-marks-pseudo.test.ts), notes, the name a singer adds, the app's
 * own name and address on the card, and the days.
 */
const NAMES = [
  'Long Note',
  'Octave Leap',
  'First Light',
  'A first run.',
  'Ten runs',
  'Finish ten runs.',
  'Sparkwing',
  'Frank Sinatra',
  'C3',
  'A4',
  '@aria',
  'MP',
  'Mercury',
  'mercurypitch.com/progress',
  'Pitch',
  ...DAYS,
]

/** A letter the pseudo-language did not write: it accents every one of a
 *  message's, so a plain one is a word that did not come through the layer,
 *  a value handed to a message among them. */
const PLAIN = /[a-z]/iu

/** The lines that still have a plain letter with the names taken out, or a
 *  number in the marks code types. */
const plain = (lines: readonly string[]): string[] =>
  lines.filter(
    (line) =>
      PLAIN.test(
        NAMES.reduce((rest, name) => rest.replaceAll(name, ''), line),
      ) || holdsNumberByHand(line, NAMES),
  )

let canvas: ReturnType<typeof recordingContext>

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
  getContext().mockImplementation(() => {
    canvas = recordingContext()
    return canvas.ctx
  })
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

/** What the sheet is handed of a moment, made in the pseudo-language. */
const shared = (name: MomentName): ProgressShareMoment =>
  withLocale('en-XA', () => {
    const { model, moment } = momentIn(name)
    return buildProgressShareMoment(moment, model)
  })

const exportButton = () => screen.getByTestId('progress-share-export')
const drawn = () => waitFor(() => expect(exportButton()).toBeEnabled())

/** The sheet over a moment, open in English. */
function open(moment = shared('a challenge with its trace')): void {
  render(() => (
    <ProgressShareStudio
      open
      moment={moment}
      initialHandle="@aria"
      // Without the plate: jsdom loads no picture, and would wait for it.
      appearance={{ backgroundUrl: null }}
      onClose={() => undefined}
    />
  ))
}

/** What the sheet says, with the words in a field that is empty. */
const words = (): string[] => [
  ...wordsIn(screen.getByTestId('progress-share-studio')),
  ...[...document.querySelectorAll('[placeholder]')].map(
    (field) => field.getAttribute('placeholder') ?? '',
  ),
]

/** What the card has written on it, read as one: a claim goes over several
 *  lines, and a name in it may be cut in two there. */
const onTheCard = (): string => canvas.texts.map(({ text }) => text).join(' ')

describe('the sheet, turned while it is open', () => {
  it('leaves nothing in plain English, the picture on its way or drawn', async () => {
    open()
    await drawn()
    // The sheet has its words in English first, so the walk reads them.
    expect(plain(words()).length).toBeGreaterThan(20)
    expect(onTheCard()).toContain('O N E   M O M E N T')
    const picture = screen.getByRole('img').getAttribute('aria-label')
    setAppLocale('en-XA')
    // The picture is drawn again, and until it is the old one stands there.
    expect(exportButton()).toBeDisabled()
    expect(plain(words())).toEqual([`[${picture}]`])
    await drawn()
    expect(plain([...words(), onTheCard()])).toEqual([])
  })

  it.each(['story', 'square'])(
    'leaves nothing in plain English of the %s frame',
    async (frame) => {
      open()
      fireEvent.click(screen.getByDisplayValue(frame))
      await drawn()
      setAppLocale('en-XA')
      await drawn()
      expect(plain([...words(), onTheCard()])).toEqual([])
    },
  )

  it('leaves nothing in plain English of the name a singer adds', async () => {
    open()
    fireEvent.click(screen.getByRole('switch'))
    await drawn()
    expect(plain(words())).toContain('Handle shown on card')
    expect(plain(words())).toContain('@yourhandle')
    setAppLocale('en-XA')
    await drawn()
    expect(plain([...words(), onTheCard()])).toEqual([])
    expect(onTheCard()).toContain('  ·  @aria')
  })

  it('leaves nothing in plain English of a picture that failed', async () => {
    getContext().mockImplementation(() => {
      throw new Error('no canvas')
    })
    open()
    await screen.findByRole('alert')
    expect(plain(words())).toContain('Try preview again')
    setAppLocale('en-XA')
    await screen.findByRole('alert')
    expect(plain(words())).toEqual([])
  })
})

describe('the export, once the app has turned', () => {
  const closed = () => Promise.reject(new DOMException('closed', 'AbortError'))

  it.each([
    ['shared', () => share(() => Promise.resolve())],
    ['saved', () => share(undefined)],
    ['closed', () => share(closed)],
    [
      'failed',
      () =>
        vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
          throw new Error('downloads blocked')
        }),
    ],
  ])('leaves nothing in plain English of a card %s', async (_, device) => {
    device()
    open()
    setAppLocale('en-XA')
    await drawn()
    const before = words()
    fireEvent.click(exportButton())
    expect(plain(words())).toEqual([])
    expect(words()).not.toEqual(before)
    await drawn()
    expect(plain(words())).toEqual([])
    expect(words()).not.toEqual(before)
  })

  it.each([
    ['the claim', shared('a challenge with its trace')],
    ['one moment, of a card with no claim', { claim: ' ', facts: [] }],
  ])('hands on %s in no plain English', async (_, moment) => {
    const opened = vi.fn(async (_data: ShareData) => undefined)
    share(opened)
    open(moment)
    setAppLocale('en-XA')
    await drawn()
    fireEvent.click(exportButton())
    await waitFor(() => expect(opened).toHaveBeenCalledOnce())
    const { title = '', text = '' } = opened.mock.calls[0][0]
    expect([title, text]).not.toContain('')
    expect(plain([title, text])).toEqual([])
  })
})

describe('what the card is handed, made in the pseudo-language', () => {
  const lines = ({
    claim,
    context,
    facts,
    period,
    trace,
  }: ProgressShareMoment) =>
    [
      claim,
      context ?? '',
      ...facts.flatMap(({ value, label }) => [value, label]),
      period ?? '',
      trace?.description ?? '',
    ].filter((line) => line !== '')

  it.each(MOMENT_NAMES.filter((name) => name !== 'nothing yet'))(
    'leaves nothing in plain English for %s',
    (name) => {
      const { model, moment } = momentIn(name)
      // In English every fact has a plain label over or under its value.
      const { facts } = buildProgressShareMoment(moment, model)
      const labels = facts.map(({ label }) => label)
      expect(plain(labels)).toEqual(labels)
      expect(plain(lines(shared(name)))).toEqual([])
    },
  )

  it("leaves nothing in plain English for the league's moment", () => {
    const {
      claim: _,
      context: __,
      ...card
    } = withLocale('en-XA', () =>
      buildProgressShareMoment(leagueMoment(), modelOf()),
    )
    // Its claim is the test's own: no model writes one.
    expect(plain(lines({ claim: '', ...card }))).toEqual([])
    expect(card.facts).toHaveLength(3)
  })
})

describe('the walk', () => {
  it('has come to every message there is by now', () => {
    expect(neverAsked('i18n:progress-share')).toEqual([])
    expect(neverAsked('i18n:progress-card')).toEqual([])
  })
})
