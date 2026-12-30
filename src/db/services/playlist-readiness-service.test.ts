import { describe, expect, it } from 'vitest'
import type { KaraokePlaylistRecord } from '@/db'
import type { LyricsData } from '@/db/services/lyrics-db-service'
import type { SessionPitchData } from '@/db/services/session-pitch-analysis-service'
import type { UvrSession } from '@/stores/uvr-store'
import { auditPlaylistReadiness, classifyLyricsReadiness, describeTrackIssues, } from './playlist-readiness-service'

function makeSession(
  id: string,
  name: string,
  hash?: string,
  status: UvrSession['status'] = 'completed',
): UvrSession {
  return {
    sessionId: id,
    status,
    fileHash: hash,
    originalFile: { name, size: 1000, type: 'audio/mpeg' },
    stemMeta: { instrumental: { duration: 215 } },
  } as unknown as UvrSession
}

const VALID_PITCH: SessionPitchData = {
  segmentedNotes: [{ midi: 60, noteName: 'C4', startSec: 1, endSec: 2 }],
  mergedNotes: [],
  pitchHistory: [],
}

const WORD_LYRICS: LyricsData = {
  text: '[00:01.00] <00:01.00>Hello <00:01.50>world',
  format: 'lrc',
  filename: 'song.lrc',
  wordTimings: { 0: [1, 1.5] },
}

const LINE_LYRICS: LyricsData = {
  text: '[00:01.00] Hello world',
  format: 'lrc',
  filename: 'song.lrc',
}

const UNTIMED_LYRICS: LyricsData = {
  text: 'Just plain lines without timestamps',
  format: 'txt',
  filename: 'song.txt',
}

describe('playlist-readiness-service', () => {
  it('classifies word, line, untimed, and missing lyrics', () => {
    expect(classifyLyricsReadiness(null)).toBe('none')
    expect(classifyLyricsReadiness(UNTIMED_LYRICS)).toBe('untimed')
    expect(classifyLyricsReadiness(LINE_LYRICS)).toBe('line')
    expect(classifyLyricsReadiness(WORD_LYRICS)).toBe('word')
  })

  it('audits stems, pitch, lyrics, singers, and builds a deterministic manifest', async () => {
    const playlist: KaraokePlaylistRecord = {
      id: 'pl-friday',
      name: 'Friday Night Rock',
      createdAt: '2026-12-30T00:00:00Z',
      updatedAt: '2026-12-30T00:00:00Z',
      playMode: 'sequential',
      items: [
        {
          id: 'i1',
          kind: 'session',
          refId: 's1',
          singerName: 'Marko',
          vocalVolume: 0.25,
        },
        { id: 'i2', kind: 'session', refId: 's2' },
        {
          id: 'i3',
          kind: 'session',
          refId: 's3',
          singerName: 'Maja',
          keyShift: 2,
        },
        { id: 'i4', kind: 'session', refId: 's4', singerName: 'Luka' },
      ],
    }

    const sessions = [
      makeSession('s1', 'Hallowed.mp3', 'hash-1'),
      makeSession('s2', 'Lutka.mp3', 'hash-2'),
      makeSession('s3', 'Smooth.mp3', 'hash-3'),
      makeSession('s4', 'Broken.mp3', undefined, 'error'),
    ]

    const audit = await auditPlaylistReadiness(playlist, {
      getSessions: () => sessions,
      getGroups: () => [],
      repairIdentities: async () => {},
      stemPresence: async (sid) => (sid === 's4' ? 'absent' : 'present'),
      loadPitch: async (sid) => (sid === 's2' ? null : VALID_PITCH),
      loadLyrics: async (sid) => {
        if (sid === 's1') return WORD_LYRICS
        if (sid === 's2') return UNTIMED_LYRICS
        if (sid === 's3') return null
        return null
      },
      nowIso: () => '2026-12-30T10:30:00.000Z',
    })

    expect(audit.totalTracks).toBe(4)
    expect(audit.readyTracks).toBe(1)
    expect(audit.syncableTracks).toBe(3)
    expect(audit.unassignedCount).toBe(1)
    expect(audit.missingStemsCount).toBe(1)
    expect(audit.tracks[0].isFullyReady).toBe(true)
    expect(audit.tracks[1].issues).toEqual([
      'missing_pitch',
      'untimed_lyrics',
      'unassigned_singer',
    ])
    expect(describeTrackIssues(audit.tracks[1].issues)).toBe(
      'No pitch guide · Lyrics untimed · No singer',
    )
    expect(audit.tracks[2].issues).toEqual(['missing_lyrics', 'key_shift_note'])
    expect(audit.tracks[3].canSync).toBe(false)
    expect(audit.manifest.tracks.map((t) => t.fileHash)).toEqual([
      'hash-1',
      'hash-2',
      'hash-3',
    ])
    expect(audit.manifest.tracks[0].vocalVolume).toBe(0.25)
    expect(audit.manifest.tracks[0].singerName).toBe('Marko')
  })
})
