// ============================================================
// Why a song's lyrics did not come from LRCLIB, word for word
// ============================================================
//
// The notice for each way a pick from LRCLIB's list can fail, for a song
// with an artist, without one, and with the artist LRCLIB does not know
// ("Unknown"), who is left out of the line.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { describe, expect, it } from 'vitest'
import type { LyricsByIdOutcome } from '@/lib/lrclib-record'
import { lyricsPickFailureMessage } from '@/lib/lrclib-record'

type Failure = Exclude<LyricsByIdOutcome['kind'], 'found' | 'aborted'>

const EXPECTED: Record<Failure, (song: string) => string> = {
  empty: (song) =>
    `LRCLIB has no lyrics for ${song}. Pick another version, or add your own.`,
  instrumental: (song) =>
    `LRCLIB lists ${song} as instrumental, with no lyrics. Pick another version, or add your own.`,
  http: (song) =>
    `LRCLIB could not send the lyrics for ${song} (error 503). Try again in a moment, or pick another version.`,
  unreadable: (song) =>
    `LRCLIB sent something that is not lyrics for ${song}. Pick another version, or add your own.`,
  timeout: () =>
    'LRCLIB took too long to answer. Check the connection, then pick the song again.',
  offline: () =>
    'LRCLIB could not be reached. Check the connection, then pick the song again.',
}

const say = (kind: Failure, artist: string): string | null =>
  lyricsPickFailureMessage(kind === 'http' ? { kind, status: 503 } : { kind }, {
    title: 'Hold the Light',
    artist,
  })

describe('a pick that failed', () => {
  it.each(Object.keys(EXPECTED) as Failure[])('says why: %s', (kind) => {
    const said = EXPECTED[kind]
    expect(say(kind, 'Ana Vidal')).toBe(said('"Hold the Light" by Ana Vidal'))
    expect(say(kind, '')).toBe(said('"Hold the Light"'))
    expect(say(kind, 'Unknown')).toBe(said('"Hold the Light"'))
  })
})
