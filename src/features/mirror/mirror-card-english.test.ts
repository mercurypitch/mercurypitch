// ============================================================
// The painted card's words in English, pinned before they move
// ============================================================
//
// The lines on each card that the Voice Mirror paints, in the order it
// writes them (mirror-card.fixture.ts). Written on the code that wrote its
// English in place, and left as it was by the move into messages. The line
// that says what changed since the last run is card-renderer.test.ts's, and
// what goes out beside a card from the Mirror is mirror-run-english.test
// .tsx's: here is what goes with one kept from before, which the account's
// voice section and First Light send.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/card-share', async (original) =>
  (await import('./mirror-edges.fixture')).fake.cards(original),
)

import type { Card } from './mirror-card.fixture'
import { CARDS, sendKeptVoiceprint } from './mirror-card.fixture'
import { cards } from './mirror-edges.fixture'
import { leavePage, openPage } from './mirror-page.fixture'

beforeEach(openPage)
afterEach(leavePage)

const FOOT = ['MercuryPitch', 'mercurypitch.com/mirror']

const PAINTED: Record<Card, readonly string[]> = {
  'a run, square': [
    'C3 to D5',
    'RANGE · 26 SEMITONES',
    'ACCURACY 87   ·   STEADINESS 92',
    'Tenor',
    ...FOOT,
  ],
  'a run, tall': [
    'C3 to D5',
    'RANGE · 26 SEMITONES',
    'ACCURACY 87   ·   STEADINESS 92',
    'Tenor',
    ...FOOT,
  ],
  'a run that says what changed': [
    'Since 5 Oct: accuracy 60 to 87',
    'C3 to D5',
    'RANGE · 26 SEMITONES',
    'ACCURACY 87   ·   STEADINESS 92',
    'Tenor',
    ...FOOT,
  ],
  'a run, the twin met': [
    'C3 to D5',
    'RANGE · 26 SEMITONES',
    'ACCURACY 87   ·   STEADINESS 92',
    'Tenor',
    'like Freddie Mercury',
    ...FOOT,
  ],
  'a melody, with no range': ['Orion Rising · 87', 'ACCURACY 87', ...FOOT],
  'a hold, with no range': ['STEADINESS 92', ...FOOT],
  'a run with nothing read': [...FOOT],
  'the twin': [
    'Y O U R   V O I C E   T W I N',
    'Freddie Mercury',
    'Champion of the mic stand',
    'TENOR   R A N G E',
    ...FOOT,
  ],
  'the twin, of no voice type': [
    'Y O U R   V O I C E   T W I N',
    'Freddie Mercury',
    'Champion of the mic stand',
    ...FOOT,
  ],
  'the twin, with the run on it': [
    'C3 to D5',
    'RANGE · 26 SEMITONES',
    'ACCURACY 87   ·   STEADINESS 92',
    'Tenor',
    'like Freddie Mercury',
    ...FOOT,
  ],
}

describe('the lines on each card', () => {
  it.each(Object.keys(CARDS) as Card[])('%s', (name) => {
    expect(CARDS[name]()).toEqual(PAINTED[name])
  })
})

describe('what goes out with a voiceprint kept from before', () => {
  it('names the twin beside its link', async () => {
    await sendKeptVoiceprint()
    expect(cards.words).toEqual([
      'My voiceprint',
      'Cher is my voice twin: (its own link)',
    ])
  })
})
