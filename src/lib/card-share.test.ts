// ============================================================
// shareCard outcomes — dismissal is not delivery
// ============================================================
//
// The Web Share sheet being closed without sending used to fall through to
// the download branch: the user got a file they never asked for, and every
// call site counted it as `card_shared` — a LIVE Ads conversion. These pin
// the outcome contract the call sites now gate on.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { CopyOutcome, ShareOutcome } from './card-share'
import { cardToUnfurlBlob, copyOutcomeMessage, copyOutcomeStatus, shareCard, shareOutcomeMessage, shareOutcomeStatus, } from './card-share'
import { withLocale } from './i18n/testing'

const blob = new Blob(['x'], { type: 'image/png' })

function mockShare(share: (() => Promise<void>) | undefined): void {
  Object.defineProperty(navigator, 'canShare', {
    value: share === undefined ? undefined : () => true,
    configurable: true,
  })
  Object.defineProperty(navigator, 'share', {
    value: share,
    configurable: true,
  })
}

afterEach(() => {
  mockShare(undefined)
  vi.restoreAllMocks()
})

/** What a card with no link of its own goes out with. */
const WORDS = { title: 'My card', text: 'Look at this.' }

describe('shareCard', () => {
  it("hands the sheet the picture under its name, with the card's own words", async () => {
    const share = vi.fn((_data?: ShareData) => Promise.resolve())
    mockShare(share)
    await shareCard(blob, 'my-card.png', WORDS)
    expect(share).toHaveBeenCalledTimes(1)
    const sent = share.mock.calls[0][0]
    expect(sent).toMatchObject(WORDS)
    expect(sent?.files?.map((file) => file.name)).toEqual(['my-card.png'])
  })

  it('reports a completed native share', async () => {
    mockShare(() => Promise.resolve())
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click')
    expect(await shareCard(blob, 'card.png', WORDS)).toBe('shared')
    expect(click).not.toHaveBeenCalled()
  })

  it('reports a closed sheet as dismissed, with NO forced download', async () => {
    mockShare(() =>
      Promise.reject(new DOMException('user cancelled', 'AbortError')),
    )
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click')
    expect(await shareCard(blob, 'card.png', WORDS)).toBe('dismissed')
    expect(click).not.toHaveBeenCalled()
  })

  it('falls back to a download when the share API rejects the data', async () => {
    mockShare(() => Promise.reject(new DOMException('nope', 'NotAllowedError')))
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click')
    expect(await shareCard(blob, 'card.png', WORDS)).toBe('downloaded')
    expect(click).toHaveBeenCalledTimes(1)
  })

  it('downloads directly where the share API does not exist', async () => {
    mockShare(undefined)
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click')
    expect(await shareCard(blob, 'card.png', WORDS)).toBe('downloaded')
    expect(click).toHaveBeenCalledTimes(1)
  })
})

// A shared voiceprint stores its card so the link can unfurl as itself. That
// is the one thing in the Mirror that leaves the device, so it must happen
// only when a link is really on its way out.
describe('shareCard — onLinkLeaving', () => {
  it('runs before the sheet opens, inside the same tap', async () => {
    const order: string[] = []
    mockShare(() => {
      order.push('share')
      return Promise.resolve()
    })
    await shareCard(blob, 'card.png', {
      ...WORDS,
      onLinkLeaving: () => order.push('leaving'),
    })
    expect(order).toEqual(['leaving', 'share'])
  })

  it('never runs for a picture saved on its own', async () => {
    // No share sheet and no link to copy: the picture downloads and that is
    // all. Storing a card for a link nobody was given would send it off the
    // device for nothing.
    mockShare(undefined)
    vi.spyOn(HTMLAnchorElement.prototype, 'click')
    const onLinkLeaving = vi.fn()
    expect(await shareCard(blob, 'card.png', { ...WORDS, onLinkLeaving })).toBe(
      'downloaded',
    )
    expect(onLinkLeaving).not.toHaveBeenCalled()
  })

  it('runs once even when the sheet then refuses the data', async () => {
    // Chrome rejects with NotAllowedError when the tap's activation has run
    // out, in which case the sheet never opened and the link went nowhere.
    // The picture is saved and the link is put on the clipboard instead —
    // but the card is stored once, not twice.
    mockShare(() => Promise.reject(new DOMException('nope', 'NotAllowedError')))
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click')
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    const onLinkLeaving = vi.fn()
    const outcome = await shareCard(blob, 'card.png', {
      ...WORDS,
      link: 'https://mercurypitch.com/mirror?v=abc',
      onLinkLeaving,
    })
    expect(outcome).toBe('downloaded-link-copied')
    expect(click).toHaveBeenCalledTimes(1)
    expect(writeText).toHaveBeenCalledWith(
      'https://mercurypitch.com/mirror?v=abc',
    )
    expect(onLinkLeaving).toHaveBeenCalledTimes(1)
  })

  it('still saves the picture when the clipboard refuses too', async () => {
    mockShare(() => Promise.reject(new DOMException('nope', 'NotAllowedError')))
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click')
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('denied')) },
      configurable: true,
    })
    const outcome = await shareCard(blob, 'card.png', {
      ...WORDS,
      link: 'https://mercurypitch.com/mirror?v=abc',
      onLinkLeaving: () => {},
    })
    expect(outcome).toBe('downloaded')
    expect(click).toHaveBeenCalledTimes(1)
  })
})

// A desktop has no share sheet. "Share" used to save the picture and drop
// the text, link and all — so the one thing that brings a friend back never
// left the page, from any of the three places a voiceprint is shared.
describe('shareCard — where there is no share sheet', () => {
  const LINK = 'https://mercurypitch.com/mirror?v=abc&og=aB3xY9zQ01'

  function mockClipboard(writeText: ((text: string) => Promise<void>) | null) {
    Object.defineProperty(navigator, 'clipboard', {
      value: writeText === null ? undefined : { writeText },
      configurable: true,
    })
  }

  afterEach(() => mockClipboard(null))

  it('saves the picture and puts the link on the clipboard', async () => {
    mockShare(undefined)
    const writeText = vi.fn(() => Promise.resolve())
    mockClipboard(writeText)
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click')
    const onLinkLeaving = vi.fn()

    const outcome = await shareCard(blob, 'card.png', {
      title: 'My voiceprint',
      text: `My voice, mapped: ${LINK}`,
      link: LINK,
      onLinkLeaving,
    })

    expect(outcome).toBe('downloaded-link-copied')
    expect(click).toHaveBeenCalledTimes(1)
    // The bare link, not the sentence: pasted alone it unfurls as the card.
    expect(writeText).toHaveBeenCalledWith(LINK)
    expect(onLinkLeaving).toHaveBeenCalledTimes(1)
  })

  it('stores nothing when the clipboard refuses', async () => {
    mockShare(undefined)
    mockClipboard(() => Promise.reject(new Error('denied')))
    vi.spyOn(HTMLAnchorElement.prototype, 'click')
    const onLinkLeaving = vi.fn()
    expect(
      await shareCard(blob, 'card.png', {
        ...WORDS,
        link: LINK,
        onLinkLeaving,
      }),
    ).toBe('downloaded')
    expect(onLinkLeaving).not.toHaveBeenCalled()
  })

  it('stores nothing where there is no clipboard at all', async () => {
    // An insecure context has no navigator.clipboard, whatever the types say.
    mockShare(undefined)
    mockClipboard(null)
    vi.spyOn(HTMLAnchorElement.prototype, 'click')
    const onLinkLeaving = vi.fn()
    expect(
      await shareCard(blob, 'card.png', {
        ...WORDS,
        link: LINK,
        onLinkLeaving,
      }),
    ).toBe('downloaded')
    expect(onLinkLeaving).not.toHaveBeenCalled()
  })

  it('leaves a card with no link exactly as it was', async () => {
    // Glass, Cosmic and the progress cards pass no link.
    mockShare(undefined)
    const writeText = vi.fn(() => Promise.resolve())
    mockClipboard(writeText)
    vi.spyOn(HTMLAnchorElement.prototype, 'click')
    expect(await shareCard(blob, 'card.png', WORDS)).toBe('downloaded')
    expect(writeText).not.toHaveBeenCalled()
  })

  it('says the link was copied, because nothing else would', () => {
    expect(shareOutcomeMessage('downloaded-link-copied')).toMatch(/link/i)
    expect(shareOutcomeMessage('downloaded')).toBe('Saved. Post it anywhere.')
    expect(shareOutcomeMessage('shared')).toBe('Shared!')
    expect(shareOutcomeMessage('dismissed')).toBeNull()
  })
})

// The share sheet gets a PNG; the link's unfurl gets a JPEG of the same card,
// because a painted portrait is 2 MB lossless and the store takes only JPEG.
describe('cardToUnfurlBlob', () => {
  function canvasGiving(blob: Blob | null): {
    canvas: HTMLCanvasElement
    asked: () => unknown[]
  } {
    let asked: unknown[] = []
    const canvas = {
      toBlob: (done: (b: Blob | null) => void, ...rest: unknown[]) => {
        asked = rest
        done(blob)
      },
    } as unknown as HTMLCanvasElement
    return { canvas, asked: () => asked }
  }

  it('asks for a JPEG', async () => {
    const jpeg = new Blob(['x'], { type: 'image/jpeg' })
    const { canvas, asked } = canvasGiving(jpeg)
    expect(await cardToUnfurlBlob(canvas)).toBe(jpeg)
    expect(asked()[0]).toBe('image/jpeg')
  })

  it('gives nothing rather than a picture the store would refuse', async () => {
    // A browser that ignores the type hands back a PNG.
    const png = new Blob(['x'], { type: 'image/png' })
    expect(await cardToUnfurlBlob(canvasGiving(png).canvas)).toBeNull()
    expect(await cardToUnfurlBlob(canvasGiving(null).canvas)).toBeNull()
  })
})

describe('a card that carried a link says where the link went', () => {
  it('points at Copy link when the clipboard would not take it', () => {
    // Only for the callers that passed a link: a free-sing card carries
    // none, and telling its owner to copy one would be a lie.
    expect(shareOutcomeMessage('downloaded', true)).toBe(
      'Saved. The link did not copy here. Use Copy link for that.',
    )
    expect(shareOutcomeMessage('downloaded')).toBe('Saved. Post it anywhere.')
    expect(shareOutcomeStatus('downloaded', true)?.tone).toBe('ok')
  })
})

describe('a status line knows how it should look', () => {
  it('colours a copy by whether it happened', () => {
    expect(copyOutcomeStatus('copied')).toEqual({
      text: 'Copied to clipboard!',
      tone: 'ok',
    })
    expect(copyOutcomeStatus('unsupported').tone).toBe('bad')
    expect(copyOutcomeStatus('failed').tone).toBe('bad')
  })

  it('says nothing at all when the sheet was only closed', () => {
    expect(shareOutcomeStatus('dismissed')).toBeNull()
    expect(shareOutcomeStatus('downloaded-link-copied')).toEqual({
      text: 'Saved, and the link is copied. Paste it beside the picture.',
      tone: 'ok',
    })
  })

  it('says a copy that did not happen, and what to use for it', () => {
    expect(copyOutcomeMessage('unsupported')).toBe(
      'Copy not supported here. Use Share.',
    )
    expect(copyOutcomeMessage('failed')).toBe('Copy failed. Use Share instead.')
  })

  // It stays under the buttons, and the language can change over it.
  it('is in the language of the page at any moment, not of the tap', () => {
    const shares: ShareOutcome[] = [
      'shared',
      'downloaded',
      'downloaded-link-copied',
    ]
    const copies: CopyOutcome[] = ['copied', 'unsupported', 'failed']
    const kept = [
      ...shares.map((outcome) => shareOutcomeStatus(outcome)),
      shareOutcomeStatus('downloaded', true),
      ...copies.map((outcome) => copyOutcomeStatus(outcome)),
    ]
    const lines = (): string[] => kept.map((status) => status?.text ?? '')
    const english = lines()
    const pseudo = withLocale('en-XA', lines)
    expect(new Set(pseudo).size).toBe(7)
    expect(pseudo.filter((line) => holdsPlain(line))).toEqual([])
    expect(lines()).toEqual(english)
  })
})
