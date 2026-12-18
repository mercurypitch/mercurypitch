// ============================================================
// The TV chooser and its Settings group in English, word for word
// ============================================================
//
// The words the TV's sheet and Settings build with values, held to their
// whole English: what the mirror shows, that a TV is connected, the box
// that keeps the answer, the plain mirror, and the line before any TV is
// remembered, on a phone, an iPad and an Android tablet; a TV by its own
// name and with none; and the names a screen reader hears on a remembered
// TV's card. Written before the English moved into messages, and left as
// it was by the move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAudioRouteForTests } from '@/stores/audio-route-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { fakeTv } from './fake-tv.fixture'
import { installTvChoice, resetTvChoice } from './tv-choice'
import { tvChoiceWords, tvConnectedLine, tvKeepMirroringLabel, tvNoneYetLine, tvRememberLabel, tvSettingsName, } from './tv-copy'
import { reloadTvMemoryForTests, rememberTv } from './tv-memory'
import { TvSettingsGroup } from './TvSettingsGroup'

/** What an Android tablet's web view says it is: Android, and no "Mobile". */
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

function actAsAndroidTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET)
  return () => agent.mockRestore()
}

/** The three devices, each with what it is called in a sentence. */
const DEVICES: readonly [string, () => () => void][] = [
  ['phone', () => () => undefined],
  ['iPad', actAsIpad],
  ['tablet', actAsAndroidTablet],
]

const LG = 'LG webOS TV OLED48C24LA'

let view: RenderedShell | null = null
let stop: (() => void) | null = null

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  reloadTvMemoryForTests()
  setAudioRouteForTests('speaker', 'Speaker')
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
})

afterEach(() => {
  view?.unmount()
  view = null
  stop?.()
  stop = null
  resetTvChoice()
  setAudioRouteForTests(null)
  localStorage.clear()
  reloadTvMemoryForTests()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('the TV lines that name the device in hand, word for word', () => {
  for (const [noun, actAs] of DEVICES) {
    it(`says what a TV shows of this ${noun}, and that the ${noun} stays the room`, () => {
      const restore = actAs()
      try {
        expect(tvChoiceWords('mirror')).toEqual({
          name: 'Mirror',
          line: `The TV shows the ${noun}`,
        })
        expect(tvConnectedLine(LG)).toBe(
          `${LG} is connected. Your ${noun} stays the room and the microphone.`,
        )
        expect(tvConnectedLine(null)).toBe(
          `A TV is connected. Your ${noun} stays the room and the microphone.`,
        )
        expect(tvKeepMirroringLabel()).toBe(`Keep mirroring my ${noun}`)
        expect(tvNoneYetLine()).toBe(
          `When a TV mirrors this ${noun}, you choose what it shows: the stage, the lyrics or the ${noun}.`,
        )
      } finally {
        restore()
      }
    })
  }
})

describe('a TV by its name and with none, word for word', () => {
  it('keeps the answer for a TV by its name, or for this TV', () => {
    expect(tvRememberLabel(LG)).toBe(`Remember for ${LG}`)
    expect(tvRememberLabel(null)).toBe('Remember for this TV')
    expect(tvSettingsName(LG)).toBe(LG)
    expect(tvSettingsName(null)).toBe('A TV with no name')
  })

  it("names a remembered TV's Forget and its choices for a screen reader", async () => {
    rememberTv(LG, 'stage')
    rememberTv(null, 'lyrics')
    stop = installTvChoice(fakeTv().device, { waitMs: 500 })
    view = renderShell(() => <TvSettingsGroup />)
    await vi.advanceTimersByTimeAsync(0)
    const cards = [...view.container.querySelectorAll('[data-tv]')]

    expect(
      cards.map((card) => [
        card
          .querySelector('[data-testid="tv-forget"]')
          ?.getAttribute('aria-label'),
        card.querySelector('[role="radiogroup"]')?.getAttribute('aria-label'),
      ]),
    ).toEqual([
      [`Forget ${LG}`, `What ${LG} shows`],
      ['Forget A TV with no name', 'What A TV with no name shows'],
    ])
  })
})
