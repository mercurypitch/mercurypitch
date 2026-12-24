// ============================================================
// Why a song's lyrics did not come, in the pseudo-language
// ============================================================
//
// The notice for each way a pick from LRCLIB's list can fail, with the app
// in the pseudo-language: the whole line comes through the language layer,
// the song's title and its artist aside, and every message is read. A title
// or an artist LRCLIB did not give is "Unknown" in the match, and the line
// says it in the app's language, or leaves the artist out.

import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/lrclib-record.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { LYRICS_PICK } = await importOriginal<{ LYRICS_PICK: object }>()
  return { LYRICS_PICK: noteAsked('i18n:lyrics-pick', LYRICS_PICK) }
})

import { withLocale } from '@/lib/i18n/testing'
import type { LyricsByIdOutcome } from '@/lib/lrclib-record'
import { lyricsPickFailureMessage } from '@/lib/lrclib-record'
import { neverAsked } from './helpers/messages-asked'
import { holdsPlain } from './helpers/plain-letters'

const FAILED: LyricsByIdOutcome[] = [
  { kind: 'empty' },
  { kind: 'instrumental' },
  { kind: 'http', status: 503 },
  { kind: 'unreadable' },
  { kind: 'timeout' },
  { kind: 'offline' },
]
const SONG = { title: 'Hold the Light', artist: 'Ana Vidal' }
const NAMES = [SONG.title, SONG.artist]
/** A match with neither, as lyrics-service.ts writes one. */
const NAMELESS = { title: 'Unknown', artist: 'Unknown' }

describe('a pick that failed, in the pseudo-language', () => {
  it.each(FAILED)('says why: $kind', (outcome) => {
    const said = withLocale('en-XA', () => [
      lyricsPickFailureMessage(outcome, SONG) ?? '',
      lyricsPickFailureMessage(outcome, { ...SONG, artist: '' }) ?? '',
      lyricsPickFailureMessage(outcome, NAMELESS) ?? '',
    ])
    expect(said.join('')).not.toBe('')
    expect(said.filter((line) => holdsPlain(line, NAMES))).toEqual([])
  })

  it('has no message that none of them says', () => {
    expect(neverAsked('i18n:lyrics-pick')).toEqual([])
  })
})
