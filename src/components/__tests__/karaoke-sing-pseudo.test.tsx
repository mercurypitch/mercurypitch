// ============================================================
// Finding a song by singing, in the studio, in the pseudo-language
// ============================================================
//
// The studio's Sing view in each state it can be in, and the results with a
// song of every source and every tier. Each is opened in English and then
// turned to the pseudo-language: each word comes through the language layer,
// so what still reads the same is the name of a song. As a store build draws
// them, where neither the website's speech switch nor the matcher's debug
// tools are drawn.
//
// The walk is held to every message of karaoke-sing.messages.ts.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  KARAOKE_IMPORT: true,
}))
vi.mock('../karaoke-sing.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { KARAOKE_SING } = await importOriginal<{ KARAOKE_SING: object }>()
  return { KARAOKE_SING: noteAsked('i18n:karaoke-sing', KARAOKE_SING) }
})
vi.mock('@/lib/debug-tools', () => ({ DEBUG_TOOLS: false }))
vi.mock('@/lib/audio-engine', () => ({
  AudioEngine: class {
    init(): void {}
    destroy(): void {}
  },
}))
vi.mock('@/lib/audio-registry', () => ({
  audioRegistry: { register: vi.fn(), unregister: vi.fn() },
}))
vi.mock('@/lib/shazam/live-pitch-buffer', async () => {
  const { MicrophoneStandIn } = await import('./sing-view.fixture')
  return { LivePitchBuffer: MicrophoneStandIn }
})
vi.mock('@/lib/shazam/onset-detector', async () => {
  const { onsetsStandIn } = await import('./sing-view.fixture')
  return onsetsStandIn
})
vi.mock('@/lib/shazam/melody-matcher', async () => {
  const { matchStandIn } = await import('./sing-view.fixture')
  return { matchPitchContourWithMeta: matchStandIn }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { ShazamListen } from '../ShazamListen'
import { ShazamResults } from '../ShazamResults'
import { finds, openResults, openSing } from './sing-view.fixture'

/** The songs the matcher's stand-in finds, whatever the language. */
const SONGS = [
  'Goodbye to Spring',
  'Paper Moon Waltz',
  'Harbour',
  'Scale of C',
  'Boats',
]
const plain = (): string[] => plainIn(document.body, SONGS)

/** The view that opens the best match by itself, which says how sure it is. */
async function openAtRest(): Promise<void> {
  localStorage.setItem('pitchperfect_shazam_auto', 'true')
  await openSing(ShazamListen, 'at rest')
}

/** Every state the view and its results have words for. */
const STATES: Readonly<Record<string, () => Promise<unknown> | HTMLElement>> = {
  'the view at rest': openAtRest,
  'the singing': async () => openSing(ShazamListen, 'singing'),
  'the matching': async () => openSing(ShazamListen, 'matching'),
  'no microphone': async () => openSing(ShazamListen, 'no microphone'),
  'nothing sung': async () => openSing(ShazamListen, 'nothing sung'),
  'nothing found': async () => openSing(ShazamListen, 'nothing found'),
  'a matcher that broke': async () => openSing(ShazamListen, 'broken'),
  'the results': () => openResults(ShazamResults),
  'no results': () => openResults(ShazamResults, false),
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  // jsdom has no 2D canvas; the view draws nothing without one.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe("the studio's Sing view in the pseudo-language", () => {
  it.each(Object.entries(STATES))(
    'leaves nothing in plain English of %s',
    async (_, open) => {
      await open()
      // The sweep reads the same view in English, so it sees its words.
      expect(plain().length).toBeGreaterThan(2)
      setAppLocale('en-XA')
      expect(plain()).toEqual([])
    },
  )

  it.each([
    ['a scale the library starts with', 'a-melody', 'C Major Scale (C4)'],
    ['a song that came without a name', 'nameless', 'Unknown'],
  ])(
    "names %s in the layer's words, as it listens and after",
    async (_, id, name) => {
      finds([id, name, 90], [id, name, 60])
      try {
        await openSing(ShazamListen, 'singing')
        openResults(ShazamResults)
        const named = (): number =>
          document.body.innerHTML.split(name).length - 1
        expect(named()).toBeGreaterThan(3)
        setAppLocale('en-XA')
        expect([named(), plain()]).toEqual([0, []])
      } finally {
        finds()
      }
    },
  )

  it('has come to every message', async () => {
    forgetAsked()
    for (const open of Object.values(STATES)) {
      await open()
      cleanup()
    }
    expect(neverAsked('i18n:karaoke-sing')).toEqual([])
  })
})
