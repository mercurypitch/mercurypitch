// ============================================================
// Where a match comes from, as the results name it
// ============================================================
//
// A match with stems is one of the singer's own songs or one of the example
// songs, which the Songs sheet groups as Your songs and Examples. A match
// with a melody is from the Library. The badge and the debug read-out name
// it the same way, and neither says upload: a native build without Cloud
// uploads nothing.
//
// The debug read-out is a tool for whoever tunes the matcher. The web draws
// its button, and so does a native build with the portable console; a store
// build has neither the button nor the read-out (debug-tools.ts).
//
// A match with stems has one action. On the web it opens the song in the
// studio's mixer. A native build has no mixer to open: the song goes back to
// the Karaoke room and plays there, so the action names the room.
import { fireEvent, render, screen, within } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { demoSessionId } from '@/lib/example-session'
import type * as NativeBuild from '@/lib/native-build'
import type { LivePitchContour, MatchCandidate } from '@/lib/shazam/types'
import { ShazamResults } from './ShazamResults'

/** The build: the web's, until a case makes it a native one. A native
 *  build draws the debug tools only with the portable console. */
const build = vi.hoisted(() => ({ native: false, debugTools: true }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

vi.mock('@/lib/debug-tools', () => ({
  get DEBUG_TOOLS() {
    return build.debugTools
  },
}))

vi.mock('@/lib/shazam/melody-fingerprints', () => ({
  getFingerprintIndex: () => new Map(),
}))

/** Where the results keep whether the debug read-out is open. */
const DEBUG_KEY = 'pitchperfect_shazam_debug'

function match(
  melodyId: string,
  from: Pick<MatchCandidate, 'source' | 'sessionId'>,
): MatchCandidate {
  return {
    melodyId,
    name: melodyId,
    confidence: 80,
    breakdown: {
      pitchScore: 0.8,
      intervalScore: 0.7,
      chromaScore: 0.6,
      rhythmScore: 0.5,
      lengthBonus: 0,
    },
    ...from,
  }
}

const stem = (sessionId: string): MatchCandidate =>
  match(`stem:${sessionId}`, { source: 'stem', sessionId })

/** One of each: the singer's own song, the first example and a later one
 *  (their ids differ), and a melody from the library. */
const SOURCES: [string, MatchCandidate, string][] = [
  ["the singer's own song", stem('a-session-of-theirs'), 'Your song'],
  ['the first example', stem(demoSessionId(undefined)), 'Example'],
  ['a later example', stem(demoSessionId('a-later-example')), 'Example'],
  ['a melody', match('a-melody', { source: 'melody' }), 'Library'],
]

const SUNG: LivePitchContour = {
  frames: [],
  onsets: [],
  durationSec: 2,
  noteSequence: [60, 62],
  ioiSequence: [1],
  noteDurations: [1, 1],
}

afterEach(() => {
  localStorage.removeItem(DEBUG_KEY)
  build.native = false
  build.debugTools = true
})

describe('a match', () => {
  for (const [what, candidate, label] of SOURCES) {
    it(`names ${what} ${label}`, () => {
      render(() => (
        <ShazamResults candidates={[candidate]} onTryAgain={() => undefined} />
      ))

      const card = screen.getByTestId(`shazam-match-${candidate.melodyId}`)
      const badge = within(card).getByTestId(
        candidate.source === 'stem'
          ? 'shazam-stem-badge'
          : 'shazam-library-badge',
      )
      expect(badge.textContent).toBe(label)
      expect(card.textContent).not.toMatch(/upload/iu)
    })

    it(`names ${what} ${label} in the debug read-out too`, async () => {
      render(() => (
        <ShazamResults
          candidates={[candidate]}
          liveContour={SUNG}
          onTryAgain={() => undefined}
        />
      ))

      fireEvent.click(screen.getByTestId('shazam-debug-toggle'))
      const panel = await screen.findByTestId('shazam-debug-panel')

      const source = [...panel.querySelectorAll('[class*="metaItem"]')].find(
        (item) => item.firstElementChild?.textContent === 'Source',
      )
      expect(source?.lastElementChild?.textContent).toBe(label)
      expect(panel.textContent).not.toMatch(/upload/iu)
    })
  }
})

describe("a song's action", () => {
  /** The singer's own song, matched 12.5 seconds into it. */
  const found: MatchCandidate = {
    ...stem('a-session-of-theirs'),
    matchOffsetSec: 12.5,
  }

  /** The one action on the song's card. */
  function action(): HTMLElement {
    const card = screen.getByTestId(`shazam-match-${found.melodyId}`)
    return within(card).getByRole('button')
  }

  it('opens the song in the mixer on the web, from where the singing began', () => {
    const onOpenStemMixer = vi.fn()
    render(() => (
      <ShazamResults
        candidates={[found]}
        onOpenStemMixer={onOpenStemMixer}
        onTryAgain={() => undefined}
      />
    ))

    fireEvent.click(action())

    expect(action().textContent).toBe('Open in Mixer')
    expect(onOpenStemMixer.mock.calls).toEqual([['a-session-of-theirs', 12.5]])
  })

  it('names the Karaoke room in a native build, which sings the song there and has no mixer', () => {
    build.native = true
    const onOpenStemMixer = vi.fn()
    render(() => (
      <ShazamResults
        candidates={[found]}
        onOpenStemMixer={onOpenStemMixer}
        onTryAgain={() => undefined}
      />
    ))

    fireEvent.click(action())

    expect(action().textContent).toBe('Sing in the Karaoke room')
    expect(screen.getByTestId('shazam-results').textContent).not.toMatch(
      /mixer/iu,
    )
    expect(onOpenStemMixer.mock.calls).toEqual([['a-session-of-theirs', 12.5]])
  })
})

describe('the debug read-out', () => {
  /** The results of a match on the singer's own song, with what they sang. */
  function results(): HTMLElement {
    render(() => (
      <ShazamResults
        candidates={[stem('a-session-of-theirs')]}
        liveContour={SUNG}
        onTryAgain={() => undefined}
      />
    ))
    return screen.getByTestId('shazam-results')
  }

  it('opens from a Debug button in a native build that has the portable console', async () => {
    build.native = true
    const shown = results()

    fireEvent.click(within(shown).getByRole('button', { name: 'Debug' }))
    const panel = await screen.findByTestId('shazam-debug-panel')

    expect(within(panel).getByRole('heading').textContent).toBe(
      'Debug: Match Diagnostics',
    )
  })

  it('has no button in a store build, whose results offer only the song and Try Again', () => {
    build.native = true
    build.debugTools = false
    const shown = results()

    expect(
      within(shown)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['Sing in the Karaoke room', 'Try Again'])
    expect(shown.textContent).not.toMatch(/debug|diagnostic/iu)
  })

  it('stays shut in a store build even where a test build left it open', async () => {
    localStorage.setItem(DEBUG_KEY, 'true')
    build.native = true
    build.debugTools = false
    const shown = results()

    // Long enough for a lazy panel to have arrived, had one been asked for.
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.queryByTestId('shazam-debug-panel')).toBeNull()
    expect(shown.textContent).not.toMatch(/debug|diagnostic/iu)
  })

  it('is headed without a dash', async () => {
    render(() => (
      <ShazamResults
        candidates={[stem('a-session-of-theirs')]}
        liveContour={SUNG}
        onTryAgain={() => undefined}
      />
    ))

    fireEvent.click(screen.getByTestId('shazam-debug-toggle'))
    const panel = await screen.findByTestId('shazam-debug-panel')

    expect(within(panel).getByRole('heading').textContent).toBe(
      'Debug: Match Diagnostics',
    )
  })
})
