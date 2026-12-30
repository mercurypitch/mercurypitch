// ============================================================
// Party phone Drive — a guest's songs in their own Google Drive
// ============================================================
//
// For a guest who uses MercuryPitch in this browser, is signed in there and
// backs songs up to Google Drive. The phone asks the app's server for a
// short-lived key to the files the app made, and reads those from Google
// itself: the list, then the parts of one song the TV needs. Nothing is saved
// here, and the party and the TV learn nothing of the account.

import type { DriveSongFile } from '@/lib/drive/drive-client'
import { createDriveClient, SONG_FILE_SUFFIX } from '@/lib/drive/drive-client'
import { distinctSingers, parseMpplayText, unassignedTrackCount, } from '@/lib/portable/portable-playlist'
import { AUTH_TOKEN_KEY } from '@/lib/storage-port'
import type { LibraryPlaylist, LibraryProblem, LibrarySong, SongFileProblem, } from '../client/phone-songs-api'
import type { SongFile } from './song-file'
import { readSongFile } from './song-file'

/** Asked for this long before the old key runs out, in seconds. */
const KEY_MARGIN = 60
/** A part above this size is the sound, whose way here is worth showing. */
const LARGE_BYTES = 256 * 1024

let appApi = ''
let key: { value: string; until: number } | null = null
/** By fingerprint, the newest copy of each. */
const files = new Map<string, DriveSongFile>()

/** The key to the owner's song files, or null where there is no Drive: nobody
 * is signed in, or no Drive was ever connected. */
async function driveKey(fresh = false): Promise<string | null> {
  if (!fresh && key !== null && Date.now() < key.until) return key.value
  key = null
  const signIn = localStorage.getItem(AUTH_TOKEN_KEY)
  if (signIn === null || signIn === '') return null
  const answer = await fetch(`${appApi}/api/auth/drive/token`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${signIn}` },
  })
  if (answer.status === 401 || answer.status === 410) return null
  if (!answer.ok) throw new Error(`Drive key: HTTP ${answer.status}`)
  const { accessToken, expiresIn } = (await answer.json()) as {
    accessToken: string
    expiresIn: number
  }
  key = {
    value: accessToken,
    until: Date.now() + (expiresIn - KEY_MARGIN) * 1000,
  }
  return accessToken
}

const drive = createDriveClient({ getToken: driveKey })

/** The songs in the owner's Drive, newest first, or null where there is none.
 * Rejects when it can't be reached. */
export async function listDrive(api: string): Promise<LibrarySong[] | null> {
  appApi = api
  if ((await driveKey()) === null) return null
  const found = await drive.listSongs()
  found.sort((a, b) => (a.modifiedTime < b.modifiedTime ? 1 : -1))
  files.clear()
  for (const file of found) {
    const id = file.properties.fileHash
    if (!files.has(id)) files.set(id, file)
  }
  return [...files].map(([id, file]) => ({
    id,
    title: file.name.endsWith(SONG_FILE_SUFFIX)
      ? file.name.slice(0, -SONG_FILE_SUFFIX.length)
      : file.name,
    duration: file.properties.durationSec ?? 0,
    hasLyrics: null,
    inDrive: true,
  }))
}

export function isInDrive(songId: string): boolean {
  return files.has(songId)
}

/** Lists and parses `.mpplay` playlist manifests stored in the owner's Drive. */
export async function listDrivePlaylists(
  api: string,
): Promise<LibraryPlaylist[] | null> {
  appApi = api
  if ((await driveKey()) === null) return null
  const found = await drive.listPlaylists()
  found.sort((a, b) => (a.modifiedTime < b.modifiedTime ? 1 : -1))
  const seen = new Set<string>()
  const unique = found.filter((file) => {
    const pid = file.properties.playlistId
    if (seen.has(pid)) return false
    seen.add(pid)
    return true
  })
  const results: LibraryPlaylist[] = []
  for (let i = 0; i < unique.length; i += 4) {
    const batch = unique.slice(i, i + 4)
    const loaded = await Promise.all(
      batch.map(async (file): Promise<LibraryPlaylist | null> => {
        try {
          const raw = await drive.downloadText(file.fileId)
          const parsed = parseMpplayText(raw)
          if (!parsed.ok) return null
          const m = parsed.manifest
          return {
            id: m.id,
            name: m.name,
            source: 'drive',
            updatedAt: m.updatedAt || file.modifiedTime,
            tracks: m.tracks,
            unassignedCount: unassignedTrackCount(m),
            singers: distinctSingers(m),
          }
        } catch {
          return null
        }
      }),
    )
    for (const item of loaded) {
      if (item !== null) results.push(item)
    }
  }
  return results
}

/** Fetches what the TV needs of one: its backing track, words and notes. The
 * artist's voice, which is as large again, comes only when the TV asks. */
export async function readDriveSong(
  songId: string,
  {
    measure,
    onProgress,
  }: {
    measure: (audio: Blob) => Promise<number>
    onProgress: (ratio: number) => void
  },
): Promise<SongFile | SongFileProblem | LibraryProblem> {
  const file = files.get(songId)
  if (file === undefined) return 'not_here'
  let isRead = false
  try {
    const song = await readSongFile(
      {
        size: file.bytes,
        read: async (from, to) => {
          const part = await drive.downloadRange(file.fileId, from, to, {
            onBytes: (got) => {
              if (!isRead && to - from > LARGE_BYTES)
                onProgress(got / (to - from))
            },
          })
          return new Uint8Array(part)
        },
      },
      measure,
    )
    isRead = true
    return song
  } catch {
    return 'no_drive'
  }
}
