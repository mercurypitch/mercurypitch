// ============================================================
// The studio's Sing view and its results, for their copy tests
// ============================================================
//
// The view (ShazamListen.tsx) opens the microphone and matches what is sung
// against the songs. The tests of its English (karaoke-sing-english.test.tsx)
// and of its words in the pseudo-language (karaoke-sing-pseudo.test.tsx) put
// these in place of both, and take the view to each state it can be in.

import { fireEvent, render, screen } from '@solidjs/testing-library'
import { expect, vi } from 'vitest'
import { demoSessionId } from '@/lib/example-session'
import type { MatchCandidate } from '@/lib/shazam/types'
import type { ShazamListen } from '../ShazamListen'
import type { ShazamResults } from '../ShazamResults'

const nothing = (): void => undefined

/** A song or a melody found, by how sure the matcher is of it. */
const found = (
  id: string,
  name: string,
  confidence: number,
): MatchCandidate => ({
  melodyId: id,
  name,
  confidence,
  breakdown: {
    pitchScore: 0.8,
    intervalScore: 0.7,
    chromaScore: 0.6,
    rhythmScore: 0.5,
    lengthBonus: 0,
  },
  ...(id === 'a-melody'
    ? { source: 'melody' }
    : { source: 'stem', sessionId: id }),
})

/** One of each source, and one of each tier. */
const FOUND: MatchCandidate[] = [
  found(demoSessionId(undefined), 'Goodbye to Spring', 96),
  found('mine', 'Paper Moon Waltz', 88),
  found('b', 'Harbour', 64),
  found('a-melody', 'Scale of C', 42),
  found('d', 'Boats', 12),
]

/** Where the view stands: at rest, at work, or stopped by one of four things. */
export type SingState =
  | 'at rest'
  | 'singing'
  | 'matching'
  | 'no microphone'
  | 'nothing sung'
  | 'nothing found'
  | 'broken'

let state: SingState = 'at rest'

/** The songs there are to find: all of the above, unless a test says other. */
let songs = FOUND
export function finds(...others: readonly Parameters<typeof found>[]): void {
  songs = others.length === 0 ? FOUND : others.map((one) => found(...one))
}

/** What was sung: a few notes, or none. */
const sung = () => ({
  frames: [],
  onsets: [],
  durationSec: 4,
  noteSequence: state === 'nothing sung' ? [] : [60, 62, 64, 65, 67],
  ioiSequence: [],
  noteDurations: [],
})

/** The microphone's stand-in: it opens unless the state says it does not. */
export class MicrophoneStandIn {
  async start(): Promise<boolean> {
    return Promise.resolve(state !== 'no microphone')
  }
  stop() {
    return sung()
  }
  cancel(): void {}
  getElapsed(): number {
    return 0
  }
  getCurrentFrames() {
    return Array.from({ length: 200 }, (_, at) => ({ time: at / 50 }))
  }
}

/** The onsets' stand-in: enough of them to look for a song while singing. */
export const onsetsStandIn = {
  detectOnsets: () => [{ time: 0 }, { time: 1 }, { time: 2 }],
  segmentNotes: sung,
}

/** The matcher's stand-in. */
export function matchStandIn(
  _: unknown,
  { maxResults }: { maxResults: number },
) {
  if (state === 'broken') throw new Error('a contour too long to match')
  return {
    candidates: state === 'nothing found' ? [] : songs.slice(1, maxResults - 1),
    hummingNormalized: false,
  }
}

/** The view, taken to a state. It is handed over: it loads what is above. */
export async function openSing(
  View: typeof ShazamListen,
  as: SingState,
): Promise<HTMLElement> {
  state = as
  render(() => (
    <View onMatch={nothing} onCancel={nothing} onSwitchToUpload={nothing} />
  ))
  const view = screen.getByTestId('shazam-listen')
  if (as === 'at rest') return view
  fireEvent.click(screen.getByTestId('shazam-mic-btn'))
  if (as !== 'no microphone') {
    const stop = screen.getByTestId('shazam-stop-btn')
    await vi.waitFor(() => expect(stop).toBeEnabled())
    if (as === 'singing') {
      // It looks for the song every two and a half seconds.
      vi.advanceTimersByTime(2500)
      return view
    }
    fireEvent.click(stop)
  }
  if (as !== 'matching') await screen.findByTestId('shazam-retry-btn')
  return view
}

/** The songs it found, every tier and every source among them, or none. */
export function openResults(
  Results: typeof ShazamResults,
  some = true,
): HTMLElement {
  render(() => <Results candidates={some ? songs : []} onTryAgain={nothing} />)
  return screen.getByTestId('shazam-results')
}
