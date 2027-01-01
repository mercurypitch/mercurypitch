// ============================================================
// A take of the Legend and its result, in English, word for word
// ============================================================
//
// The take read from the top at each moment of it: the mic opening, the
// count-in with Merc's first note, the line under way, a mic that would not
// open, and each way the result can stand, with the Founder beaten, the
// target met and the target missed. The scoring is the web's own
// (challenge-stage-model.ts), so the notes lit and missed are the ones the
// voice below sings. Written before the English moved into messages, and
// left as it was by the move, so a word that read differently after it fails
// here.

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ChallengeResult } from '@/features/challenges/challenge-result-store'

const session = vi.hoisted(() => ({ needsSignIn: false }))

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  needsSignIn: () => session.needsSignIn,
}))

// No GPU here: Merc is his still, which says nothing.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  canRunLiveMerc: () => false,
}))

import { clearRoomChallengeResult, presentChallengeResult, } from '@/features/challenges/challenge-result-store'
import type { RenderedShell } from '../render-for-test'
import type { TakeMoment } from './legend.fixture'
import { legendWords, renderTake, voice } from './legend.fixture'

let view: RenderedShell | null = null

/** What the take's view says at one moment, in order. */
function said(now: TakeMoment): string[] {
  view = renderTake(now)
  return legendWords(view.container)
}

/** A posted take of this tier, handed to the room as the save hands it. */
function post(tier: ChallengeResult['tier'], score: number, badge = false) {
  presentChallengeResult({
    challengeId: 'legend-1',
    title: 'Vincero',
    score,
    targetScore: 70,
    tier,
    badgeGranted: badge,
    presenter: 'native-room',
  })
}

afterEach(() => {
  view?.unmount()
  view = null
  clearRoomChallengeResult()
  session.needsSignIn = false
})

describe('a take under way, word for word', () => {
  it('says the mic is opening', () => {
    expect(said({ phase: 'starting' })).toEqual([
      'Opening the microphone',
      '[Vincero: 0 of 4 lit]',
      'It starts on C4. Sing each note as the line reaches it.',
      'Sung as written, for everyone',
      '[End and score]',
      'End and score',
    ])
  })

  it('counts a ranked take in, and Merc says the note it starts on', () => {
    expect(said({ phase: 'live', clock: 1 })).toEqual([
      'Ranked take · Get ready',
      '[Vincero: 0 of 4 lit]',
      'It starts on C4. Sing each note as the line reaches it.',
      'Sung as written, for everyone',
      '[End and score]',
      'End and score',
    ])
  })

  // The line went as the note was due, which is when it is read.
  it('says it still while that note is sung, and no longer', () => {
    const line = 'It starts on C4. Sing each note as the line reaches it.'
    expect(said({ phase: 'live', clock: 2.9 })).toContain(line)
    view?.unmount()
    expect(said({ phase: 'live', clock: 3.1 })).not.toContain(line)
  })

  // A note of one beat had no room for its name from the moment it was due.
  it('names the note to sing for as long as it lasts, left of the now line', () => {
    for (const [clock, name] of [
      [2.05, 'C4'],
      [2.95, 'C4'],
      [3.05, 'E4'],
    ] as const) {
      said({ phase: 'live', clock })
      const now = document.querySelector('text[data-look="now"]')
      expect(now?.textContent, `${clock} s`).toBe(name)
      const line = document.querySelector('.mp-legend-lane svg > rect')
      expect(Number(now?.getAttribute('x'))).toBeLessThan(
        Number(line?.getAttribute('x')),
      )
      expect(now?.getAttribute('text-anchor')).toBe('end')
      view?.unmount()
    }
  })

  it('counts practice in, with no Legend’s title and no note to name', () => {
    expect(
      said({ phase: 'live', kind: 'practice', targets: [], challenge: null }),
    ).toEqual([
      'Practice · Get ready',
      '[The Legend: 0 of 0 lit]',
      'Sing each note as the line reaches it.',
      'Sung as written, for everyone',
      '[Stop]',
      'Stop',
    ])
  })

  it('counts the notes lit as the line goes, ranked and in practice', () => {
    // The third note is under way; the second was sung a semitone flat.
    const points = voice({ 1: -1 })
    expect(said({ phase: 'live', clock: 4.5, points })).toEqual([
      'Ranked take · 1 of 4 lit',
      '[Vincero: 1 of 4 lit]',
      'Sing each note as the line reaches it.',
      '[End and score]',
      'End and score',
    ])
    view?.unmount()
    expect(
      said({ phase: 'live', kind: 'practice', clock: 4.5, points }),
    ).toEqual([
      'Practice · 1 of 4 lit',
      '[Vincero: 1 of 4 lit]',
      'Sing each note as the line reaches it.',
      '[Stop]',
      'Stop',
    ])
  })
})

describe('a mic that would not open, word for word', () => {
  it('says why, and the way back', () => {
    expect(said({ phase: 'blocked', block: 'denied' })).toEqual([
      'The microphone is off for this app. Allow it in Settings, then try again.',
      'Back to the Legend',
    ])
    view?.unmount()
    expect(said({ phase: 'blocked', block: 'unavailable' })).toEqual([
      'The microphone did not open. Check that no other app is using it, then try again.',
      'Back to the Legend',
    ])
  })
})

describe('a result, word for word', () => {
  it('says practice stays off the board', () => {
    expect(said({ phase: 'result', kind: 'practice' })).toEqual([
      'Practice',
      'Not ranked',
      '82',
      '%',
      'Practice runs stay off the board.',
      'The Legend asks for 70%.',
      '[Your take: 4 of 4 lit]',
      '4 of 4 lit',
      'Again',
      'Done',
    ])
  })

  it('says it is saving, with the notes missed and which way', () => {
    const points = voice({ 1: -1, 2: 1, 3: null })
    expect(said({ phase: 'result', saveState: 'saving', points })).toEqual([
      'Legend',
      'Saving',
      '82',
      '%',
      'Saving your take',
      '[Your take: 1 of 4 lit, 3 missed: E4 flat, G4 sharp and 1 more]',
      '1 of 4 lit',
      '3 missed: E4 flat, G4 sharp and 1 more',
      'Again',
      'Done',
    ])
  })

  it('says a posted take, its standing and Merc’s word, by how far it went', () => {
    const posted = (
      tier: ChallengeResult['tier'],
      score: number,
      badge = false,
    ): string[] => {
      view?.unmount()
      post(tier, score, badge)
      return said({ phase: 'result', saveState: 'posted', score })
    }
    const rest = [
      '[Your take: 4 of 4 lit]',
      '4 of 4 lit',
      'You',
      'Your best 82%, in the top 12% of 18',
    ]

    expect(posted('beat-founder', 96, true)).toEqual([
      'Legend',
      'Posted',
      '96',
      '%',
      'You beat the Founder',
      'The Legend asks for 70%, and you reached it.',
      'Its badge is yours.',
      ...rest,
      "The Founder's mark is yours now.",
      'Again',
      'Done',
    ])
    expect(posted('completed', 82)).toEqual([
      'Legend',
      'Posted',
      '82',
      '%',
      'Legend complete',
      'The Legend asks for 70%, and you reached it.',
      ...rest,
      'That one is on the board.',
      'Again',
      'Done',
    ])
    expect(posted('attempted', 55)).toEqual([
      'Legend',
      'Posted',
      '55',
      '%',
      'Not this time',
      'The Legend asks for 70%.',
      ...rest,
      'On the board. Every take trains the climb.',
      'Again',
      'Done',
    ])
  })

  it('says why a take was not posted, and offers sign-in where that is why', () => {
    const failed = { phase: 'result', saveState: 'failed' } as const
    expect(said(failed)).toEqual([
      'Legend',
      'Not posted',
      '82',
      '%',
      'Your score was not posted. Try the line again when you are ready.',
      '[Your take: 4 of 4 lit]',
      '4 of 4 lit',
      'Again',
      'Done',
    ])
    view?.unmount()
    session.needsSignIn = true
    expect(said(failed)).toEqual([
      'Legend',
      'Not posted',
      '82',
      '%',
      'Sign in to post Legend scores: this take was not recorded.',
      '[Your take: 4 of 4 lit]',
      '4 of 4 lit',
      'Sign in',
      'Again',
      'Done',
    ])
  })
})
