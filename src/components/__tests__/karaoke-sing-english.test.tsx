// ============================================================
// Finding a song by singing, in the studio, in English, word for word
// ============================================================
//
// The studio's Sing view listens, matches and lists what it found. Each
// state is held whole: what the view shows, with what a screen reader hears
// of it, at rest, while someone sings, while it matches, and for each of the
// four things that stop it; and the results, with a song of every source and
// every tier. As a store build draws them on a phone, where neither the
// website's speech switch nor the matcher's debug tools are drawn. The way
// to add a song is Mercury Pitch Cloud's, so a build without it says nothing
// of one.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ cloud: true }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))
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

import { saidIn } from '@/tests/helpers/said-in'
import { ShazamListen } from '../ShazamListen'
import { ShazamResults } from '../ShazamResults'
import type { SingState } from './sing-view.fixture'
import { openResults, openSing } from './sing-view.fixture'

beforeEach(() => {
  build.cloud = true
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

/** The view in a state, whole. */
async function said(state: SingState): Promise<string[]> {
  const lines = saidIn(await openSing(ShazamListen, state))
  cleanup()
  return lines
}

/** The way to a song of the singer's own, last of all. */
const IMPORT = [
  'name: Import a song instead',
  'tip: Import a song instead',
  ' Import a song instead',
]

/**
 * What the view always says, around what it says of the singing: what it is
 * doing, the songs it hears meanwhile, and the card laid over it all.
 */
const view = (
  doing: string,
  heard: readonly string[] = [],
  card: readonly string[] = [],
): string[] => [
  'Mercury Sing',
  'name: Start singing',
  doing,
  'Auto-select best match',
  'Melodies',
  'Stems',
  ...heard,
  '0:00',
  'name: Stop and match',
  'tip: Stop and match',
  ' Stop & Match',
  'name: Cancel',
  'tip: Cancel',
  ' Cancel',
  ...card,
  ...IMPORT,
]

describe("the studio's Sing view", () => {
  it('says what it is doing', async () => {
    expect(await said('at rest')).toEqual(
      view('Tap to start singing or humming'),
    )
    expect(await said('singing')).toEqual(
      view('Singing...', [
        'Live Matches (5 notes)',
        'tip: Open Paper Moon Waltz in stem mixer',
        'Paper Moon Waltz',
        '88%',
      ]),
    )
    expect(await said('matching')).toEqual(
      view('Matching your melody...', [], ['Matching your melody...']),
    )
  })

  it.each([
    [
      'no microphone',
      'Microphone access required. Please allow mic access in your browser settings and try again.',
    ],
    ['nothing sung', 'No melody detected. Try singing a few notes!'],
    [
      'nothing found',
      'No matches found. Try singing more clearly or a different melody.',
    ],
    [
      'broken',
      'An error occurred while matching. Try singing a shorter phrase.',
    ],
  ] as const)('says what stopped it: %s', async (state, why) => {
    expect(await said(state)).toEqual(
      view(
        'Tap to start singing or humming',
        [],
        [
          why,
          'name: Try again',
          'tip: Try again',
          ' Try Again',
          'name: Cancel',
          'tip: Cancel',
          ' Cancel',
        ],
      ),
    )
  })

  it('says how sure it must be to open a song by itself', async () => {
    localStorage.setItem('pitchperfect_shazam_auto', 'true')
    localStorage.setItem('pitchperfect_shazam_threshold', '85')
    const sing = await openSing(ShazamListen, 'at rest')
    const lines = saidIn(sing)
    const at = lines.indexOf('Auto-select best match')
    expect(lines.slice(at, at + 3)).toEqual([
      'Auto-select best match',
      'Threshold: 85%',
      'Melodies',
    ])
    expect(
      [...sing.querySelectorAll('strong')].map((mark) => mark.textContent),
    ).toEqual(['85%'])
  })

  it('says nothing of importing a song without Mercury Pitch Cloud', async () => {
    build.cloud = false
    expect(await said('at rest')).toEqual(
      view('Tap to start singing or humming').slice(0, -IMPORT.length),
    )
  })
})

describe('the songs it found', () => {
  it('are named, with how sure it is of each, where it is from and what a tap does', () => {
    expect(saidIn(openResults(ShazamResults))).toEqual([
      'Matches for your singing',
      '96%',
      'Auto-accept',
      'tip: Goodbye to Spring',
      'Goodbye to Spring',
      'Example',
      'Sing in the Karaoke room',
      '88%',
      'High',
      'tip: Paper Moon Waltz',
      'Paper Moon Waltz',
      'Your song',
      'Sing in the Karaoke room',
      '64%',
      'Medium',
      'tip: Harbour',
      'Harbour',
      'Your song',
      'Sing in the Karaoke room',
      '42%',
      'Low',
      'tip: Scale of C',
      'Scale of C',
      'Library',
      'Load & Practice',
      '12%',
      'Weak',
      'tip: Boats',
      'Boats',
      'Your song',
      'Sing in the Karaoke room',
      'Try Again',
    ])
  })

  it('are said to be none', () => {
    expect(saidIn(openResults(ShazamResults, false))).toEqual([
      'Matches for your singing',
      'No matches found. Try again!',
      'Try Again',
    ])
  })
})
