// ============================================================
// One song, in the pseudo-language
// ============================================================
//
// Every room, and every state of its control, with the pseudo-language up:
// each line comes through the language layer, but for the names. The walk is
// held to every message of one-song.messages.ts.

import { fireEvent, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../one-song/one-song.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:one-song',
    'ONE_SONG',
    original,
  ),
)
vi.mock('@/db/services/billing-service', async (original) =>
  (await import('./one-song-stand-ins.fixture')).billingStandIn(original),
)
vi.mock('../one-song/song-sound', async () =>
  (await import('./one-song-stand-ins.fixture')).songSoundStandIn(),
)
vi.mock('../one-song/visitor-voice', async () =>
  (await import('./one-song-stand-ins.fixture')).visitorVoiceStandIn(),
)

import { closeConsentSettings, openConsentSettings } from '@/lib/consent'
import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { begin, clearAway, open, settle } from './one-song.fixture'
import { mic } from './one-song-stand-ins.fixture'

/** The app, and the guests of the party. */
const NAMES = ['MercuryPitch', 'Grace', 'Jack', 'Emily', 'Noah']

const tab = async (index: number): Promise<void> => {
  const rooms = document.querySelectorAll('[role="group"] button')
  fireEvent.click(rooms[index])
  await settle()
}
const micButton = (): HTMLElement =>
  document.querySelector<HTMLElement>('[data-mic-switch]') ?? document.body
/** The small one beside it: hear an example, stop the example. */
const exampleButton = (): HTMLElement => screen.getAllByRole('button')[1]

const STATES: Readonly<Record<string, () => Promise<HTMLElement>>> = {
  'Sing with the example voice': async () => {
    const page = await open()
    fireEvent.click(exampleButton())
    await settle(2500)
    return page
  },
  'Sing with the cookie question open': async () => {
    openConsentSettings()
    return open()
  },
  'Sing on an iPhone': async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('iPhone')
    return open()
  },
  'Sing with a microphone': async () => open(true),
  'Sing, the microphone without a sound': async () => {
    Object.assign(mic, { opens: false, says: 'silent' })
    const page = await open()
    fireEvent.click(micButton())
    await settle()
    return page
  },
  'Sing, the microphone refused': async () => {
    mic.opens = false
    const page = await open()
    fireEvent.click(micButton())
    await settle()
    return page
  },
  'Sing, the microphone in another tab': async () => {
    Object.assign(mic, { opens: false, says: 'taken' })
    const page = await open()
    fireEvent.click(micButton())
    await settle()
    return page
  },
  'Sing, while the browser asks': async () => {
    mic.asks = true
    const page = await open()
    fireEvent.click(micButton())
    await settle()
    return page
  },
  'Sing, heard': async () => {
    mic.hears = { singing: true, level: 0.5 }
    const page = await open(true)
    await settle(300)
    return page
  },
  'Sing, after a phrase': async () => {
    mic.hears = { singing: true, level: 0.5 }
    mic.midi = 62
    const page = await open(true)
    await settle(4000)
    mic.hears = { singing: false, level: 0 }
    await settle(1600)
    return page
  },
  'Sing with the microphone off': async () => {
    const page = await open(true)
    fireEvent.click(micButton())
    await settle()
    return page
  },
  'Karaoke Night': async () => {
    const page = await open()
    await tab(1)
    return page
  },
  'Karaoke Night without the singer': async () => {
    const page = await open()
    await tab(1)
    fireEvent.input(screen.getByRole('slider'), { target: { value: '0' } })
    return page
  },
  'the instruments': async () => {
    const page = await open()
    await tab(2)
    fireEvent.click(screen.getAllByRole('radio')[1])
    await settle()
    fireEvent.click(screen.getAllByRole('radio')[2])
    await settle()
    // Early, late and on the beat: the same drum at thirty moments.
    for (let hit = 0; hit < 30; hit++) {
      fireEvent.keyDown(screen.getByRole('heading'), { key: ' ' })
      await settle(47)
    }
    return page
  },
  'the party, with the sound off': async () => {
    const page = await open()
    await tab(3)
    const bar = screen.getAllByRole('button').slice(-2)
    fireEvent.click(screen.getByRole('heading'))
    fireEvent.click(bar[0])
    return page
  },
  'a song of their own, for free': async () => {
    const page = await open()
    await tab(4)
    return page
  },
  'a song of their own, for credits': async () => {
    const page = await open()
    await tab(4)
    fireEvent.click(screen.getAllByRole('radio')[1])
    return page
  },
  'a song of their own, in all its parts': async () => {
    const page = await open()
    await tab(4)
    fireEvent.click(screen.getAllByRole('radio')[2])
    return page
  },
}

beforeEach(begin)
afterEach(() => {
  clearAway()
  closeConsentSettings()
  setAppLocale('en')
})

describe('One song, in the pseudo-language', () => {
  it.each(Object.keys(STATES))('turns %s', async (name) => {
    setAppLocale('en-XA')
    expect(leftBehind(await STATES[name](), NAMES)).toEqual(NOTHING)
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const state of Object.values(STATES)) {
      await state()
      clearAway()
      closeConsentSettings()
      begin()
    }
    expect(neverAsked('i18n:one-song')).toEqual([])
  })
})
