// ============================================================
// The mixer the Karaoke room hosts: its own two notices, word for word
// ============================================================
//
// The mixer raises a notice the first time its mic goes on, which says why
// the music got quieter in the words of the device in hand, and one when a
// take is kept. So this mounts the whole mixer, hosted, in the native app's
// words, as a phone, an iPad and an Android tablet, and reads what a singer
// is told.
//
// Written before the English moved into messages, and left as it was by the
// move.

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

import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { mountHosted, raised, stubMixerBrowser } from './hosted-mixer.fixture'
import { sung } from './sung-through.fixture'

beforeEach(() => stubMixerBrowser())

afterEach(() => {
  cleanup()
  sung.through = false
  vi.unstubAllGlobals()
})

const raisedAbout = (words: RegExp): [string, string][] =>
  raised().filter(([message]) => words.test(message))

describe('the mixer the Karaoke room hosts', () => {
  it.each([
    ['a phone', () => () => undefined, "Your phone's"],
    ['an iPad', actAsIpad, "Your iPad's"],
    ['an Android tablet', actAsAndroidTablet, "Your tablet's"],
  ])(
    'says why the music got quieter, the first time the mic goes on, on %s',
    async (_device, act, whose) => {
      const restore = act()
      try {
        mountHosted()
        fireEvent.click(screen.getByLabelText('Toggle your microphone'))
        await waitFor(() =>
          expect(raisedAbout(/turns the backing track down/)).toEqual([
            [
              `${whose} noise cancelling turns the backing track down while the mic is on. The music button next to the mic turns it back up.`,
              'info',
            ],
          ]),
        )
      } finally {
        restore()
      }
    },
  )

  it('says when a take is kept, and where', async () => {
    sung.through = true
    mountHosted()
    fireEvent.click(screen.getByText('Keep in Hear Yourself'))
    await waitFor(() =>
      expect(raisedAbout(/Hear Yourself/)).toEqual([
        ['Voice take kept in Hear Yourself on this device.', 'success'],
      ]),
    )
  })
})
