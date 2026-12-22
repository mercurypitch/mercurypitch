// ============================================================
// The TV stage between rooms: its idle screen in the phone's language
// ============================================================
//
// A TV that was given the stage shows it as soon as it connects, and the
// page knows no language but its own English. The Karaoke room tells it the
// phone's while it is open (src/features/karaoke-room/tv-stage-words.test.ts).
// Until then, and between one room and the next, the app does.
//
// The bridge listens for as long as the app runs, so each test launches an
// app of its own: a copy of the modules, with a language of its own.

import { afterEach, describe, expect, it, vi } from 'vitest'

const platform = vi.hoisted(() => ({
  pictureInPictureNeedsLyrics: vi.fn(() => true),
  readTvStage: vi.fn(async () => Promise.resolve(null)),
  onTvStage: vi.fn((_handler: unknown) => vi.fn()),
  sendTvStage: vi.fn(async (_message: unknown) => Promise.resolve()),
}))
vi.mock('@irchiinnuss/mobile-runtime/platform', () => platform)

import { pseudoLocalize } from '@/lib/i18n/pseudo'

/** The app as it starts, in English: its stage, and the way to turn it. */
async function launch() {
  vi.resetModules()
  const { setAppLocale } = await import('@/lib/i18n/locale')
  const { createTvStage } = await import('./native-tv-stage')
  return { stage: createTvStage(), turnTo: setAppLocale }
}

const told = (): unknown[] =>
  platform.sendTvStage.mock.calls.map(([message]) => message)

const IDLE = { v: 1, kind: 'idle' }
/** Idle, from a phone that says "Choose a song" like this. */
const idleSaying = (choose: string): object => ({
  ...IDLE,
  words: expect.objectContaining({ choose }) as unknown,
})
const PSEUDO = idleSaying(pseudoLocalize('Choose a song on your phone'))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
  platform.pictureInPictureNeedsLyrics.mockReturnValue(true)
})

describe('the stage while no room is open', () => {
  it('is told nothing by a phone that speaks the page’s own English', async () => {
    await launch()

    expect(told()).toEqual([])
  })

  it('is told the language the app starts in, and each one it turns to', async () => {
    const { turnTo } = await launch()
    // The language is in a moment after the bridge is made.
    turnTo('en-XA')
    expect(told()).toEqual([PSEUDO])

    turnTo('en')
    expect(told()).toEqual([PSEUDO, IDLE])
  })

  it('is told by an iPad what it is, in English too', async () => {
    vi.stubGlobal('navigator', { userAgent: 'iPad', maxTouchPoints: 5 })
    await launch()

    expect(told()).toEqual([idleSaying('Choose a song on your iPad')])
  })

  it('leaves the telling to a room while one is open', async () => {
    const { stage, turnTo } = await launch()
    const close = stage?.watch(() => undefined)
    turnTo('en-XA')
    // The room says it, as it does when it closes.
    close?.()
    expect(told()).toEqual([])

    turnTo('en')
    expect(told()).toEqual([IDLE])
  })

  it('has nobody to tell on a phone that cannot give a TV the stage', async () => {
    platform.pictureInPictureNeedsLyrics.mockReturnValue(false)
    const { stage, turnTo } = await launch()
    turnTo('en-XA')

    expect(stage).toBeNull()
    expect(told()).toEqual([])
  })
})
