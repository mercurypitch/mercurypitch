// ============================================================
// "Since Tue: ...", in English, pinned before its words move
// ============================================================
//
// The line under a session's results, and on its card, that says what changed
// since the last visit. Written on the code that wrote its English in place,
// and left as it was by the move into messages.

import { describe, expect, it } from 'vitest'
import { formatGlassDelta } from './baseline'

const LAST = {
  at: new Date(2026, 8, 15, 12).getTime(),
  targetMidi: 64,
  shatterRep: 0,
  bestLockMs: 1000,
  precisionCents: 40,
}

/** What the line says of a session that differs from the last by this. */
const line = (
  semitones: number,
  lockMs = 0,
  cents = 0,
  at = LAST.at,
): string | null =>
  formatGlassDelta(
    { ...LAST, at },
    {
      targetMidi: LAST.targetMidi + semitones,
      shatterRep: 1,
      bestLockMs: LAST.bestLockMs + lockMs,
      precisionCents: LAST.precisionCents - cents,
    },
  )

describe('the line about the last visit', () => {
  it.each([
    [1, 'Since Tue: target +1 semitone'],
    [2, 'Since Tue: target +2 semitones'],
    [-1, 'Since Tue: target -1 semitone'],
    [-3, 'Since Tue: target -3 semitones'],
  ])('says that the note moved by %d', (semitones, said) => {
    expect(line(semitones)).toBe(said)
  })

  it.each([
    [200, 'Since Tue: lock +0.2s'],
    [-200, 'Since Tue: lock -0.2s'],
    [250, 'Since Tue: lock +0.3s'],
    [-250, 'Since Tue: lock -0.3s'],
    [350, 'Since Tue: lock +0.3s'],
    [-350, 'Since Tue: lock -0.3s'],
    [800, 'Since Tue: lock +0.8s'],
    [12_040, 'Since Tue: lock +12.0s'],
    [199, null],
    [-199, null],
  ])('says that the note was held %d ms longer', (ms, said) => {
    expect(line(0, ms)).toBe(said)
  })

  it.each([
    [3, 'Since Tue: 3¢ tighter'],
    [-3, 'Since Tue: 3¢ looser'],
    [22, 'Since Tue: 22¢ tighter'],
    [2, null],
    [-2, null],
  ])('says that the take was %d cents nearer', (cents, said) => {
    expect(line(0, 0, cents)).toBe(said)
  })

  it('says all three in one line', () => {
    expect(line(2, 800, 5)).toBe(
      'Since Tue: target +2 semitones · lock +0.8s · 5¢ tighter',
    )
    expect(line(-1, -1200, -20)).toBe(
      'Since Tue: target -1 semitone · lock -1.2s · 20¢ looser',
    )
    expect(line(-1, 0, -20)).toBe('Since Tue: target -1 semitone · 20¢ looser')
  })

  it('names the day of the last visit', () => {
    const days = Array.from({ length: 7 }, (_, day) =>
      line(1, 0, 0, new Date(2026, 8, 14 + day, 12).getTime()),
    )
    expect(days).toEqual(
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(
        (day) => `Since ${day}: target +1 semitone`,
      ),
    )
  })

  it('says nothing of a take that was not heard', () => {
    expect(formatGlassDelta(LAST, { ...LAST, precisionCents: null })).toBeNull()
    expect(formatGlassDelta({ ...LAST, precisionCents: null }, LAST)).toBeNull()
  })
})
