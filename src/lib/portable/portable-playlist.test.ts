import { describe, expect, it } from 'vitest'
import type { MPPlayManifest } from './portable-playlist'
import { distinctSingers, isMpplayFileName, MPPLAY_FORMAT, MPPLAY_MAX_BYTES, MPPLAY_MAX_TRACKS, MPPLAY_VERSION, parseMpplayText, playlistFileSlug, serializeMpplay, unassignedTrackCount, } from './portable-playlist'

function validManifest(
  overrides: Partial<MPPlayManifest> = {},
): MPPlayManifest {
  return {
    format: MPPLAY_FORMAT,
    version: MPPLAY_VERSION,
    id: 'pl-1',
    name: 'Friday Night Rock',
    updatedAt: '2026-12-30T10:00:00.000Z',
    playMode: 'sequential',
    shuffleOrder: false,
    tracks: [
      {
        fileHash: 'hash-a',
        title: 'Hallowed Be Thy Name',
        durationSec: 431,
        singerName: 'Marko',
        vocalVolume: 0.2,
        readiness: { hasStems: true, hasPitch: true, lyricsKind: 'word' },
      },
      {
        fileHash: 'hash-b',
        title: 'Lutka za bal',
        durationSec: 208,
        readiness: { hasStems: true, hasPitch: false, lyricsKind: 'line' },
      },
    ],
    ...overrides,
  }
}

describe('portable-playlist', () => {
  it('round-trips a valid manifest and preserves metadata', () => {
    const manifest = validManifest()
    const parsed = parseMpplayText(serializeMpplay(manifest))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.manifest).toEqual(manifest)
    expect(unassignedTrackCount(parsed.manifest)).toBe(1)
    expect(distinctSingers(parsed.manifest)).toEqual(['Marko'])
  })

  it('rejects empty, oversized, malformed, and unknown-version inputs', () => {
    expect(parseMpplayText('').ok).toBe(false)
    expect(parseMpplayText('not json').ok).toBe(false)
    expect(parseMpplayText('a'.repeat(MPPLAY_MAX_BYTES + 1)).ok).toBe(false)
    expect(parseMpplayText(JSON.stringify({ format: 'other' })).ok).toBe(false)
    expect(
      parseMpplayText(JSON.stringify({ ...validManifest(), version: 2 })).ok,
    ).toBe(false)
    expect(
      parseMpplayText(JSON.stringify({ ...validManifest(), tracks: [] })).ok,
    ).toBe(false)
  })

  it('rejects playlists over 40 tracks and sanitizes numeric/text bounds', () => {
    const tooMany = Array.from({ length: MPPLAY_MAX_TRACKS + 1 }, (_, i) => ({
      fileHash: `hash-${i}`,
      title: `Song ${i}`,
    }))
    expect(
      parseMpplayText(JSON.stringify({ ...validManifest(), tracks: tooMany }))
        .ok,
    ).toBe(false)

    const noisy = validManifest({
      tracks: [
        {
          fileHash: '  hash-x  ',
          title: '  Song X  ',
          singerName: '   VeryLongSingerNameExceedingLimitHere   ',
          vocalVolume: 5,
          keyShift: -40,
        },
      ],
    })
    const parsed = parseMpplayText(JSON.stringify(noisy))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.manifest.tracks[0]).toEqual({
      fileHash: 'hash-x',
      title: 'Song X',
      singerName: 'VeryLongSingerNameExceed',
      vocalVolume: 1,
      keyShift: -12,
    })
  })

  it('detects .mpplay names and creates safe Drive slugs', () => {
    expect(isMpplayFileName('Friday.mpplay')).toBe(true)
    expect(isMpplayFileName('Friday.MPPLAY ')).toBe(true)
    expect(isMpplayFileName('song.mpsong')).toBe(false)
    expect(playlistFileSlug('  Rock / 90s: Best*  ')).toBe('Rock 90s Best')
    expect(playlistFileSlug('   ')).toBe('Karaoke playlist')
  })
})
