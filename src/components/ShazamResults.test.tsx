// ============================================================
// Where a match comes from, as the results name it
// ============================================================
//
// A match with stems is one of the singer's own songs or one of the example
// songs, which the Songs sheet groups as Your songs and Examples. A match
// with a melody is from the Library. The badge and the debug read-out name
// it the same way, and neither says upload: a native build without Cloud
// uploads nothing.
import { fireEvent, render, screen, within } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { demoSessionId } from '@/lib/example-session'
import type { LivePitchContour, MatchCandidate } from '@/lib/shazam/types'
import { ShazamResults } from './ShazamResults'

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
