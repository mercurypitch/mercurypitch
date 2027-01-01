// ============================================================
// Playlist Drive Sync — uploads missing `.mpsong` tracks and
// saves/updates `<name>.mpplay` in the user's MercuryPitch Drive folder.
// ============================================================

import { createSignal } from 'solid-js'
import type { DriveConnectResult } from '@/db/services/auth-service'
import { currentAccountId, takeDriveConnectResult, } from '@/db/services/auth-service'
import { fetchDriveAccessToken, finishDriveConnect, } from '@/db/services/drive-connect-service'
import type { AuditedPlaylistTrack, PlaylistReadinessAudit, } from '@/db/services/playlist-readiness-service'
import { buildPortableBundle } from '@/db/services/portable-bundle-service'
import type { DrivePlaylistFile } from '@/lib/drive/drive-client'
import { createDriveClient, DriveAuthError, DriveError, PLAYLIST_FILE_SUFFIX, } from '@/lib/drive/drive-client'
import { DRIVE_TROUBLE } from '@/lib/drive/drive-trouble.messages'
import { platform } from '@/lib/platform'
import type { EncodeAbort } from '@/lib/portable/portable-audio'
import { buildContainerBlob } from '@/lib/portable/portable-container'
import type { MPPlayManifest } from '@/lib/portable/portable-playlist'
import { playlistFileSlug, serializeMpplay, } from '@/lib/portable/portable-playlist'
import { driveState, refreshDriveStatus, scanDrive, } from '@/stores/drive-sync-store'

export interface SyncedPlaylistInfo {
  fileId: string
  name: string
  updatedAt: string
  songCount: number
}

export interface PlaylistSyncProgress {
  phase: 'checking' | 'tracks' | 'manifest' | 'done'
  currentTitle: string
  doneTracks: number
  totalMissing: number
  percent: number
}

export interface PlaylistSyncOutcome {
  fileId: string
  uploadedTracks: number
  failedTracks: Array<{ title: string; reason: string }>
  syncedTracks: number
}

const FOLDER_ID_KEY_PREFIX = 'pitchperfect_drive_folder:'
const PENDING_PLAYLIST_SYNC_KEY = 'mp:pendingPlaylistSyncId'

/** Why a connect attempt came back without a grant: the key of its sentence,
 *  by the word for it that comes back. */
const CONNECT_REFUSALS: Partial<
  Record<
    string,
    | 'declined'
    | 'notLastingForPlaylist'
    | 'notSaved'
    | 'notFinished'
    | 'notSignedIn'
    | 'finishUnreached'
  >
> = {
  declined: 'declined',
  no_refresh_token: 'notLastingForPlaylist',
  store_failed: 'notSaved',
  finish_failed: 'notFinished',
  signed_out: 'notSignedIn',
  offline: 'finishUnreached',
}

const [syncedPlaylists, setSyncedPlaylists] = createSignal<
  Record<string, SyncedPlaylistInfo>
>({})
const [syncedPlaylistsLoaded, setSyncedPlaylistsLoaded] = createSignal(false)
const [syncedPlaylistsBusy, setSyncedPlaylistsBusy] = createSignal(false)

export { syncedPlaylists, syncedPlaylistsBusy, syncedPlaylistsLoaded }

/** Remember which playlist triggered a Google Drive OAuth redirect so we can resume on return. */
export function stashPendingPlaylistSync(playlistId: string): void {
  try {
    localStorage.setItem(PENDING_PLAYLIST_SYNC_KEY, playlistId)
  } catch {
    /* storage unavailable */
  }
}

/** One-shot read of the playlist id stashed before a Google Drive OAuth redirect. */
export function takePendingPlaylistSync(): string | null {
  try {
    const id = localStorage.getItem(PENDING_PLAYLIST_SYNC_KEY)
    localStorage.removeItem(PENDING_PLAYLIST_SYNC_KEY)
    return id !== null && id !== '' ? id : null
  } catch {
    return null
  }
}

/** Clear a stashed playlist id if the OAuth redirect failed before leaving the page. */
export function clearPendingPlaylistSync(): void {
  try {
    localStorage.removeItem(PENDING_PLAYLIST_SYNC_KEY)
  } catch {
    /* storage unavailable */
  }
}

/** The sentence for it, in the language of the moment. */
export function driveConnectFailureMessage(error: string): string {
  return DRIVE_TROUBLE[CONNECT_REFUSALS[error] ?? 'notConnected']
}

/**
 * Commit a sealed Drive OAuth grant when returning to non-Settings routes
 * (such as `/#/karaoke`), then refresh `driveState()` so callers immediately
 * see the newly connected Drive.
 */
export async function finishPendingDriveConnect(): Promise<DriveConnectResult | null> {
  let result = takeDriveConnectResult()
  if (result === null) return null
  if ('pending' in result) {
    result = await finishDriveConnect(result.pending)
  }
  await refreshDriveStatus({ userAction: true })
  return result
}

function rememberedFolderId(): string | null {
  try {
    const account = currentAccountId() ?? 'anonymous'
    return localStorage.getItem(`${FOLDER_ID_KEY_PREFIX}${account}`)
  } catch {
    return null
  }
}

function rememberFolderId(folderId: string): void {
  try {
    const account = currentAccountId() ?? 'anonymous'
    localStorage.setItem(`${FOLDER_ID_KEY_PREFIX}${account}`, folderId)
  } catch {
    /* storage unavailable */
  }
}

function makeDriveClient(userAction: boolean) {
  let cached: { value: string; expiresAt: number } | null = null
  return createDriveClient({
    getToken: async (forceFresh = false) => {
      const now = Date.now()
      if (!forceFresh && cached !== null && cached.expiresAt > now) {
        return cached.value
      }
      const minted = await fetchDriveAccessToken({ userAction })
      if (!minted.ok) {
        cached = null
        return null
      }
      cached = {
        value: minted.accessToken,
        expiresAt: now + Math.max(0, minted.expiresIn * 1000 - 60_000),
      }
      return cached.value
    },
  })
}

function playlistDisplayName(fileName: string): string {
  const base = fileName.endsWith(PLAYLIST_FILE_SUFFIX)
    ? fileName.slice(0, -PLAYLIST_FILE_SUFFIX.length)
    : fileName
  return base.replace(/[-_]+/g, ' ').trim() || 'Karaoke playlist'
}

function indexRemotePlaylists(
  remote: readonly DrivePlaylistFile[],
): Record<string, SyncedPlaylistInfo> {
  const map: Record<string, SyncedPlaylistInfo> = {}
  for (const file of remote) {
    const pid = file.properties.playlistId
    const prev = map[pid]
    if (prev === undefined || file.modifiedTime > prev.updatedAt) {
      map[pid] = {
        fileId: file.fileId,
        name: playlistDisplayName(file.name),
        updatedAt: file.properties.updatedAt || file.modifiedTime,
        songCount: file.properties.songCount,
      }
    }
  }
  return map
}

/** Query Drive for `.mpplay` manifests so gallery cards & Sync settings reflect synced state. */
export async function refreshSyncedPlaylists(
  options: { userAction?: boolean } = {},
): Promise<void> {
  if (driveState() === 'unknown') {
    await refreshDriveStatus(options)
  }
  if (driveState() !== 'connected') {
    setSyncedPlaylists({})
    setSyncedPlaylistsLoaded(false)
    return
  }
  setSyncedPlaylistsBusy(true)
  try {
    const drive = makeDriveClient(options.userAction === true)
    const remote = await drive.listPlaylists()
    setSyncedPlaylists(indexRemotePlaylists(remote))
    setSyncedPlaylistsLoaded(true)
  } catch {
    /* quiet refresh — user can still open the sync dialog */
  } finally {
    setSyncedPlaylistsBusy(false)
  }
}

async function uploadMissingTrack(
  drive: ReturnType<typeof createDriveClient>,
  folderId: string,
  track: AuditedPlaylistTrack,
  signal: EncodeAbort,
  onRatio: (ratio: number) => void,
): Promise<void> {
  const partsSeen = new Set<string>()
  const bundle = await buildPortableBundle(track.sessionId, {
    signal,
    onProgress: (p) => {
      partsSeen.add(p.part)
      const count = Math.max(partsSeen.size, 2)
      onRatio(((partsSeen.size - 1 + p.ratio) / count) * 0.5)
    },
  })
  if (signal.aborted) throw new Error('Sync cancelled.')
  const container = buildContainerBlob(bundle)
  await drive.uploadSong(
    folderId,
    container,
    {
      title: track.title,
      properties: {
        fileHash: bundle.manifest.song.fileHash,
        quality: bundle.manifest.song.quality,
        ...(bundle.manifest.song.durationSec !== undefined
          ? { durationSec: bundle.manifest.song.durationSec }
          : {}),
      },
    },
    {
      signal,
      onProgress: (sent, total) => {
        onRatio(0.5 + (total === 0 ? 0 : sent / total) * 0.5)
      },
    },
  )
}

function collectMissingTracks(
  tracks: readonly AuditedPlaylistTrack[],
  remoteHashes: ReadonlySet<string>,
): AuditedPlaylistTrack[] {
  const uniqueMissing: AuditedPlaylistTrack[] = []
  const seenMissing = new Set<string>()
  for (const track of tracks) {
    if (!track.canSync || track.fileHash === null) continue
    if (remoteHashes.has(track.fileHash) || seenMissing.has(track.fileHash)) {
      continue
    }
    seenMissing.add(track.fileHash)
    uniqueMissing.push(track)
  }
  return uniqueMissing
}

async function uploadMissingTracksBatch(
  drive: ReturnType<typeof makeDriveClient>,
  folderId: string,
  uniqueMissing: readonly AuditedPlaylistTrack[],
  signal: EncodeAbort,
  onProgress?: (p: PlaylistSyncProgress) => void,
): Promise<{
  uploadedTracks: number
  failedHashes: Set<string>
  failedTracks: Array<{ title: string; reason: string }>
}> {
  const failedTracks: Array<{ title: string; reason: string }> = []
  const failedHashes = new Set<string>()
  let uploadedTracks = 0

  for (let i = 0; i < uniqueMissing.length; i += 1) {
    if (signal.aborted) throw new Error('Sync cancelled.')
    const track = uniqueMissing[i]
    const total = Math.max(uniqueMissing.length, 1)
    onProgress?.({
      phase: 'tracks',
      currentTitle: track.title,
      doneTracks: i,
      totalMissing: uniqueMissing.length,
      percent: Math.round(8 + (i / total) * 80),
    })
    try {
      await uploadMissingTrack(drive, folderId, track, signal, (ratio) => {
        onProgress?.({
          phase: 'tracks',
          currentTitle: track.title,
          doneTracks: i,
          totalMissing: uniqueMissing.length,
          percent: Math.min(89, Math.round(8 + ((i + ratio) / total) * 80)),
        })
      })
      uploadedTracks += 1
    } catch (err) {
      if (err instanceof DriveAuthError || signal.aborted) throw err
      failedHashes.add(track.fileHash as string)
      failedTracks.push({
        title: track.title,
        reason: err instanceof Error ? err.message : 'Upload failed.',
      })
    }
  }

  return { uploadedTracks, failedHashes, failedTracks }
}

/**
 * Sync one audited playlist to Google Drive:
 * 1. Upload any missing `.mpsong` tracks (deduped by fileHash).
 * 2. Create or in-place update `<slug>.mpplay` in the MercuryPitch folder.
 */
export async function syncPlaylistToDrive(
  audit: PlaylistReadinessAudit,
  opts: {
    onProgress?: (p: PlaylistSyncProgress) => void
    signal?: EncodeAbort
  } = {},
): Promise<PlaylistSyncOutcome> {
  const signal: EncodeAbort = opts.signal ?? { aborted: false }
  const drive = makeDriveClient(true)

  opts.onProgress?.({
    phase: 'checking',
    currentTitle: '',
    doneTracks: 0,
    totalMissing: 0,
    percent: 4,
  })

  void platform.keepAwake.enable()
  try {
    const folderId = await drive.ensureFolder(rememberedFolderId())
    rememberFolderId(folderId)

    const [remoteSongs, remotePlaylists] = await Promise.all([
      drive.listSongs(folderId),
      drive.listPlaylists(folderId),
    ])
    const remoteHashes = new Set(remoteSongs.map((f) => f.properties.fileHash))
    const uniqueMissing = collectMissingTracks(audit.tracks, remoteHashes)
    const { uploadedTracks, failedHashes, failedTracks } =
      await uploadMissingTracksBatch(
        drive,
        folderId,
        uniqueMissing,
        signal,
        opts.onProgress,
      )

    if (signal.aborted) throw new Error('Sync cancelled.')

    const syncedManifest: MPPlayManifest = {
      ...audit.manifest,
      updatedAt: new Date().toISOString(),
      tracks: audit.manifest.tracks.filter(
        (t) => !failedHashes.has(t.fileHash),
      ),
    }
    if (syncedManifest.tracks.length === 0) {
      throw new DriveError({ code: 'noSongUploaded' })
    }

    opts.onProgress?.({
      phase: 'manifest',
      currentTitle: audit.playlistName,
      doneTracks: uniqueMissing.length,
      totalMissing: uniqueMissing.length,
      percent: 93,
    })

    const existing = indexRemotePlaylists(remotePlaylists)[audit.playlistId]
    const fileId = await drive.uploadPlaylist(
      folderId,
      serializeMpplay(syncedManifest),
      {
        name: playlistFileSlug(audit.playlistName),
        properties: {
          playlistId: audit.playlistId,
          updatedAt: syncedManifest.updatedAt,
          songCount: syncedManifest.tracks.length,
        },
        ...(existing !== undefined ? { existingFileId: existing.fileId } : {}),
      },
    )

    setSyncedPlaylists((prev) => ({
      ...prev,
      [audit.playlistId]: {
        fileId,
        name: audit.playlistName,
        updatedAt: syncedManifest.updatedAt,
        songCount: syncedManifest.tracks.length,
      },
    }))
    setSyncedPlaylistsLoaded(true)

    opts.onProgress?.({
      phase: 'done',
      currentTitle: audit.playlistName,
      doneTracks: uniqueMissing.length,
      totalMissing: uniqueMissing.length,
      percent: 100,
    })

    void scanDrive()

    return {
      fileId,
      uploadedTracks,
      failedTracks,
      syncedTracks: syncedManifest.tracks.length,
    }
  } finally {
    void platform.keepAwake.disable()
  }
}

/** Save a standalone `.mpplay` JSON manifest file to the user's device. */
export function downloadMpplayFile(manifest: MPPlayManifest): void {
  const blob = new Blob([serializeMpplay(manifest)], {
    type: 'application/json; charset=UTF-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${playlistFileSlug(manifest.name)}${PLAYLIST_FILE_SUFFIX}`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
