// ============================================================
// Playlist Readiness Audit — inspect a karaoke playlist before
// syncing `.mpplay` to Google Drive / loading on Karaoke Party TV.
// ============================================================

import type { KaraokePlaylistRecord } from '@/db'
import type { LyricsData } from '@/db/services/lyrics-db-service'
import { loadLyricsFromDb } from '@/db/services/lyrics-db-service'
import type { SessionPitchData } from '@/db/services/session-pitch-analysis-service'
import { loadPitchAnalysisFromDb } from '@/db/services/session-pitch-analysis-service'
import { repairMissingSongIdentities } from '@/db/services/song-identity-service'
import { sessionStemPresence } from '@/db/services/uvr-service'
import { stripAudioExtension } from '@/lib/audio-file-name'
import { lyricChoicesOf, openingLines, songGuideOf, } from '@/lib/jam/jam-song-record'
import type { MPPlayLyricsKind, MPPlayManifest, MPPlayTrack, } from '@/lib/portable/portable-playlist'
import { MPPLAY_FORMAT, MPPLAY_MAX_TRACKS, MPPLAY_VERSION, } from '@/lib/portable/portable-playlist'
import type { QueueEntry } from '@/stores/karaoke-playlist-store'
import { buildQueue } from '@/stores/karaoke-playlist-store'
import type { UvrSession } from '@/stores/uvr-store'
import { getAllUvrSessions, getGroupsReactive, whenSessionStoreReady, } from '@/stores/uvr-store'

export type PlaylistTrackIssue =
  | 'missing_stems'
  | 'missing_pitch'
  | 'missing_lyrics'
  | 'untimed_lyrics'
  | 'unassigned_singer'
  | 'key_shift_note'

export interface AuditedPlaylistTrack {
  sessionId: string
  fileHash: string | null
  title: string
  durationSec?: number
  singerName?: string
  vocalVolume?: number
  keyShift?: number
  hasStems: boolean
  hasPitch: boolean
  lyricsKind: MPPlayLyricsKind
  issues: PlaylistTrackIssue[]
  /** True when the track has stems, pitch guide, timed lyrics, and a singer. */
  isFullyReady: boolean
  /** True when stems + hash are present so this track can be synced and played. */
  canSync: boolean
}

export interface PlaylistReadinessAudit {
  playlistId: string
  playlistName: string
  totalTracks: number
  syncableTracks: number
  readyTracks: number
  issueTracks: number
  unassignedCount: number
  missingStemsCount: number
  truncatedCount: number
  tracks: AuditedPlaylistTrack[]
  manifest: MPPlayManifest
}

export interface ReadinessProbeDeps {
  getSessions: () => UvrSession[]
  getGroups: () => Array<{ id: string; name: string; sessionIds: string[] }>
  repairIdentities: () => Promise<void>
  stemPresence: (sessionId: string) => Promise<'present' | 'absent' | 'unknown'>
  loadPitch: (sessionId: string) => Promise<SessionPitchData | null>
  loadLyrics: (sessionId: string) => Promise<LyricsData | null>
  nowIso?: () => string
}

const DEFAULT_DEPS: ReadinessProbeDeps = {
  getSessions: () => getAllUvrSessions(),
  getGroups: () => getGroupsReactive(),
  repairIdentities: async () => {
    await whenSessionStoreReady()
    await repairMissingSongIdentities()
  },
  stemPresence: sessionStemPresence,
  loadPitch: loadPitchAnalysisFromDb,
  loadLyrics: loadLyricsFromDb,
}

export function classifyLyricsReadiness(
  lyrics: LyricsData | null,
): MPPlayLyricsKind {
  if (lyrics === null || lyrics.text.trim() === '') return 'none'
  const choices = lyricChoicesOf(lyrics)
  if (choices.length === 0) return 'untimed'
  const lines = openingLines(choices)
  const hasWordMarks =
    lines.some(
      (line) =>
        line.wordStartsSec !== undefined &&
        line.wordStartsSec.length > 0 &&
        line.wordStartsSec.some((sec) => Number.isFinite(sec)),
    ) ||
    (lyrics.wordTimings !== undefined &&
      Object.keys(lyrics.wordTimings).length > 0)
  return hasWordMarks ? 'word' : 'line'
}

export function describeTrackIssues(
  issues: readonly PlaylistTrackIssue[],
): string {
  const labels: string[] = []
  for (const issue of issues) {
    if (issue === 'missing_stems') labels.push('Stems missing')
    else if (issue === 'missing_pitch') labels.push('No pitch guide')
    else if (issue === 'missing_lyrics') labels.push('No lyrics')
    else if (issue === 'untimed_lyrics') labels.push('Lyrics untimed')
    else if (issue === 'unassigned_singer') labels.push('No singer')
    else if (issue === 'key_shift_note') labels.push('Key shift ignored on TV')
  }
  return labels.join(' · ')
}

function durationFromSession(
  session: UvrSession | undefined,
): number | undefined {
  const sec =
    session?.stemMeta?.instrumental?.duration ??
    session?.stemMeta?.vocal?.duration
  return sec !== undefined && Number.isFinite(sec) && sec > 0
    ? Math.round(sec)
    : undefined
}

function titleFromSession(
  session: UvrSession | undefined,
  fallback: string,
): string {
  const raw = session?.originalFile?.name?.trim()
  if (raw === undefined || raw === '') return fallback
  const stripped = stripAudioExtension(raw).trim()
  return stripped !== '' ? stripped : fallback
}

function collectTrackIssues(params: {
  hasStems: boolean
  fileHash: string | null
  hasPitch: boolean
  lyricsKind: MPPlayLyricsKind
  singerName: string | undefined
  keyShift: number | undefined
}): PlaylistTrackIssue[] {
  const issues: PlaylistTrackIssue[] = []
  if (!params.hasStems || params.fileHash === null) {
    issues.push('missing_stems')
  }
  if (params.hasStems && !params.hasPitch) issues.push('missing_pitch')
  if (params.hasStems && params.lyricsKind === 'none') {
    issues.push('missing_lyrics')
  } else if (params.hasStems && params.lyricsKind === 'untimed') {
    issues.push('untimed_lyrics')
  }
  if (params.singerName === undefined) issues.push('unassigned_singer')
  if (params.keyShift !== undefined && params.keyShift !== 0) {
    issues.push('key_shift_note')
  }
  return issues
}

function toManifestTrack(track: AuditedPlaylistTrack): MPPlayTrack {
  const item: MPPlayTrack = {
    fileHash: track.fileHash as string,
    title: track.title,
    readiness: {
      hasStems: track.hasStems,
      hasPitch: track.hasPitch,
      lyricsKind: track.lyricsKind,
    },
  }
  if (track.durationSec !== undefined) item.durationSec = track.durationSec
  if (track.singerName !== undefined) item.singerName = track.singerName
  if (track.vocalVolume !== undefined) item.vocalVolume = track.vocalVolume
  if (track.keyShift !== undefined && track.keyShift !== 0) {
    item.keyShift = track.keyShift
  }
  return item
}

function summarizeAuditedTracks(tracks: readonly AuditedPlaylistTrack[]): {
  manifestTracks: MPPlayTrack[]
  readyTracks: number
  unassignedCount: number
  missingStemsCount: number
} {
  const manifestTracks: MPPlayTrack[] = []
  let readyTracks = 0
  let unassignedCount = 0
  let missingStemsCount = 0
  for (const track of tracks) {
    if (track.isFullyReady) readyTracks += 1
    if (track.singerName === undefined) unassignedCount += 1
    if (!track.canSync) {
      missingStemsCount += 1
      continue
    }
    manifestTracks.push(toManifestTrack(track))
  }
  return { manifestTracks, readyTracks, unassignedCount, missingStemsCount }
}

async function auditEntry(
  entry: QueueEntry,
  session: UvrSession | undefined,
  deps: ReadinessProbeDeps,
): Promise<AuditedPlaylistTrack> {
  const title = titleFromSession(session, entry.songTitle)
  const completed = session?.status === 'completed'
  const presence = completed
    ? await deps.stemPresence(entry.sessionId)
    : 'absent'
  const hasStems = completed && presence !== 'absent'
  const rawHash = session?.fileHash
  const fileHash =
    hasStems && rawHash !== undefined && rawHash !== '' ? rawHash : null

  const [pitch, lyrics] = hasStems
    ? await Promise.all([
        deps.loadPitch(entry.sessionId),
        deps.loadLyrics(entry.sessionId),
      ])
    : [null, null]

  const hasPitch = pitch !== null && songGuideOf(pitch).notes.length > 0
  const lyricsKind = classifyLyricsReadiness(lyrics)
  const trimmedSinger = entry.singerName?.trim()
  const singerName =
    trimmedSinger !== undefined && trimmedSinger !== ''
      ? trimmedSinger
      : undefined
  const canSync = hasStems && fileHash !== null
  const timedLyrics = lyricsKind === 'word' || lyricsKind === 'line'

  return {
    sessionId: entry.sessionId,
    fileHash,
    title,
    durationSec: durationFromSession(session),
    singerName,
    vocalVolume: entry.vocalVolume,
    keyShift: entry.keyShift,
    hasStems,
    hasPitch,
    lyricsKind,
    issues: collectTrackIssues({
      hasStems,
      fileHash,
      hasPitch,
      lyricsKind,
      singerName,
      keyShift: entry.keyShift,
    }),
    isFullyReady:
      canSync && hasPitch && timedLyrics && singerName !== undefined,
    canSync,
  }
}

export async function auditPlaylistReadiness(
  playlist: KaraokePlaylistRecord,
  overrides: Partial<ReadinessProbeDeps> = {},
): Promise<PlaylistReadinessAudit> {
  const deps: ReadinessProbeDeps = { ...DEFAULT_DEPS, ...overrides }
  await deps.repairIdentities()

  const sessionById = new Map(deps.getSessions().map((s) => [s.sessionId, s]))
  const groupById = new Map(deps.getGroups().map((g) => [g.id, g]))

  // Deterministic expansion: do not randomly shuffle when building the manifest.
  const deterministic: KaraokePlaylistRecord = {
    ...playlist,
    shuffleOrder: false,
    items: playlist.items.map((it) => ({
      ...it,
      shuffleWithinGroup: false,
    })),
  }
  const expanded = buildQueue(deterministic, {
    groupSessionIds: (gid) => groupById.get(gid)?.sessionIds ?? [],
    groupName: (gid) => groupById.get(gid)?.name,
    sessionTitle: (sid) =>
      titleFromSession(sessionById.get(sid), 'Unknown song'),
  })

  const truncatedCount = Math.max(0, expanded.length - MPPLAY_MAX_TRACKS)
  const bounded = expanded.slice(0, MPPLAY_MAX_TRACKS)
  const tracks = await Promise.all(
    bounded.map((entry) =>
      auditEntry(entry, sessionById.get(entry.sessionId), deps),
    ),
  )

  const { manifestTracks, readyTracks, unassignedCount, missingStemsCount } =
    summarizeAuditedTracks(tracks)

  const nowIso = deps.nowIso ? deps.nowIso() : new Date().toISOString()
  const manifest: MPPlayManifest = {
    format: MPPLAY_FORMAT,
    version: MPPLAY_VERSION,
    id: playlist.id,
    name: playlist.name,
    updatedAt: nowIso,
    ...(playlist.playMode !== undefined ? { playMode: playlist.playMode } : {}),
    ...(playlist.shuffleOrder !== undefined
      ? { shuffleOrder: playlist.shuffleOrder }
      : {}),
    tracks: manifestTracks,
  }

  return {
    playlistId: playlist.id,
    playlistName: playlist.name,
    totalTracks: tracks.length,
    syncableTracks: manifestTracks.length,
    readyTracks,
    issueTracks: tracks.filter((t) => t.issues.length > 0).length,
    unassignedCount,
    missingStemsCount,
    truncatedCount,
    tracks,
    manifest,
  }
}
