// ============================================================
// The mixer the Karaoke room hosts, in the pseudo-language
// ============================================================
//
// The whole mixer mounted as the room mounts it, opened in English and then
// turned to the pseudo-language: over a song ready to sing, a song whose
// stems did not come and a song sung through, with its score card up, every
// word on it comes through the language layer. Then the mixer's own two
// notices: why the music got quieter when the mic went on, which names the
// device in hand, and that a take is kept. The rest of the stage and of the
// card is walked on its own, state by state (karaoke-stage-pseudo.test.tsx,
// karaoke-score-pseudo.test.tsx).

import { cleanup, fireEvent, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => true,
  isPhoneStage: () => true,
  isMobile: () => true,
}))
vi.mock(
  '@/features/stem-mixer/useStemMixerMicController',
  async (importOriginal) => {
    const { scored } = await import('./sung-through.fixture')
    return scored(await importOriginal())
  },
)
vi.mock(
  '@/lib/use-karaoke-voice-capture-controller',
  async (importOriginal) => {
    const { replayed } = await import('./sung-through.fixture')
    return replayed(await importOriginal())
  },
)

import { setAppLocale } from '@/lib/i18n/locale'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import { outsideMessages } from '@/tests/helpers/pseudo-sweep'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { mountHosted, raised, stubMixerBrowser } from './hosted-mixer.fixture'
import { BYLINE, SONG } from './karaoke-stage.fixture'
import { sung } from './sung-through.fixture'

beforeEach(() => stubMixerBrowser())

afterEach(() => {
  cleanup()
  sung.through = false
  vi.unstubAllGlobals()
})

/** The song's own words. */
const NAMES = [SONG, BYLINE]

const plain = (): string[] =>
  plainEnglishAcross(document.body, 'p', { names: NAMES })

/** The mixer over a song, with what a singer waits for before reading it. */
const SONGS: Readonly<Record<string, () => Promise<unknown>>> = {
  'a song ready to sing': async () => {
    mountHosted()
    await screen.findByLabelText('Play')
  },
  'a song whose stems did not come': async () => {
    stubMixerBrowser('lost')
    mountHosted()
    await screen.findByRole('alert')
  },
  'a song sung through': async () => {
    sung.through = true
    mountHosted()
    await screen.findByRole('dialog', { name: 'Karaoke score' })
  },
}

describe('the hosted mixer in the pseudo-language', () => {
  it.each(Object.entries(SONGS))(
    'leaves nothing in plain English over %s',
    async (_, open) => {
      await open()
      // The sweep reads the same screen in English, so it sees its words.
      expect(plain().length).toBeGreaterThan(10)
      setAppLocale('en-XA')
      expect(plain()).toEqual([])
    },
  )

  /** The notice raised once `button` is pressed, less every message in it. */
  async function raisedOutside(button: HTMLElement): Promise<string[]> {
    setAppLocale('en-XA')
    const before = raised().length
    fireEvent.click(button)
    await waitFor(() => expect(raised().length).toBeGreaterThan(before))
    return raised()
      .slice(before)
      .map(([message]) => outsideMessages(message).trim())
  }

  it.each([
    ['a phone', () => () => undefined],
    ['an iPad', actAsIpad],
    ['an Android tablet', actAsAndroidTablet],
  ])('says why the music got quieter on %s', async (_, act) => {
    const restore = act()
    try {
      mountHosted()
      // The stems never decode here, and the notice of that comes by itself.
      await waitFor(() => expect(raised()).toHaveLength(1))
      const mic = screen.getByLabelText('Toggle your microphone')
      expect(await raisedOutside(mic)).toEqual([''])
    } finally {
      restore()
    }
  })

  it('says a take is kept', async () => {
    sung.through = true
    mountHosted()
    const keep = screen.getByText('Keep in Hear Yourself')
    expect(await raisedOutside(keep)).toEqual([''])
  })
})
