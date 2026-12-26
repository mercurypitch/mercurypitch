// ============================================================
// Party phone library — the songs MercuryPitch keeps in this browser
// ============================================================
//
// On the app's own web address the party page shares the app's database, so a
// guest's separated songs are already here. This reads that database and never
// writes to it: opened at whatever version the app left it, and closed after
// every read, so the app in another tab can still upgrade it. The app's own
// database code stays out, because it migrates and seeds what it opens.

import type { OfflinePitchAnalysisRecord, UvrSessionLyrics, UvrSessionRecord, UvrStemBlob, } from '@/db/entities'
import { stemDataBlob } from '@/db/stem-blob-data'
import type { PitchEditLayer } from '@/features/stem-mixer/pitch-edit-model'
import { stripAudioExtension } from '@/lib/audio-file-name'
import { isExampleSession } from '@/lib/example-session'
import type { LyricsVersion, LyricsVersionKind } from '@/lib/lyrics-versions'
import type { MergedNote } from '@/lib/midi-generator'
import { encodeStemToAac } from '@/lib/portable/portable-audio'
import type { LibraryProblem, LibrarySong } from '../client/phone-songs-api'
import type { PartSound, SongFile } from './song-file'
import { prepared } from './song-file'
import { stageSong } from './stage-song'

/** MERCURY_PITCH_DB_NAME, whose module would bring the database code along. */
const DB_NAME = 'MercuryPitchDB'
const STEMS_BY_KIND = '[sessionId+stemType]'
const AAC = 'audio/mp4'
/** For the original singer: as good for one channel as the app's smaller
 * portable copy is for two. */
const VOICE_BITRATE = 64_000

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    let request: IDBOpenDBRequest
    try {
      // eslint-disable-next-line no-restricted-globals -- the app's database is what this file reads
      request = indexedDB.open(DB_NAME)
    } catch {
      // Some private windows have no storage at all.
      resolve(null)
      return
    }
    // There is none, and opening would leave an empty one that the app can't
    // use. Aborted, nothing is created.
    request.onupgradeneeded = () => request.transaction?.abort()
    request.onerror = () => resolve(null)
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => db.close()
      resolve(db)
    }
  })
}

function result<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('read failed'))
  })
}

/** Reads with the database open, and closes it whatever happens. */
async function reading<T>(
  stores: string[],
  read: (store: (name: string) => IDBObjectStore) => Promise<T>,
): Promise<T | null> {
  const db = await openDb()
  if (db === null) return null
  try {
    const transaction = db.transaction(stores, 'readonly')
    return await read((name) => transaction.objectStore(name))
  } catch {
    // An app version from before these tables, or storage that gave up.
    return null
  } finally {
    db.close()
  }
}

/** The app may have written a row twice; the newest one counts. */
function newest<T extends { createdAt: string }>(rows: T[]): T | undefined {
  return rows.reduce<T | undefined>(
    (best, row) =>
      best === undefined || row.createdAt > best.createdAt ? row : best,
    undefined,
  )
}

function parsed<T>(json: string | undefined): T | undefined {
  if (json === undefined || json === '') return undefined
  try {
    return JSON.parse(json) as T
  } catch {
    return undefined
  }
}

/** The same song on two phones has one id: the fingerprint of its file. */
const songId = (session: UvrSessionRecord): string =>
  session.fileHash ?? session.appSessionId

function durationOf(session: UvrSessionRecord): number {
  const meta = parsed<Record<string, { duration?: number }>>(
    session.stemMetaJson,
  )
  return meta?.instrumental?.duration ?? meta?.vocal?.duration ?? 0
}

/** The separated songs, newest first and each once. */
async function songSessions(
  store: (name: string) => IDBObjectStore,
): Promise<UvrSessionRecord[]> {
  const rows = await result<UvrSessionRecord[]>(store('uvrSessions').getAll())
  const madeAt = (row: UvrSessionRecord) =>
    row.appCreatedAt ?? Date.parse(row.createdAt)
  const separated = rows
    .filter(
      (row) =>
        row.status === 'completed' &&
        !isExampleSession({
          sessionId: row.appSessionId,
          provider: row.provider,
        }),
    )
    .sort((a, b) => madeAt(b) - madeAt(a))
  const byKind = store('uvrStemBlobs').index(STEMS_BY_KIND)
  const backings = await Promise.all(
    separated.map((row) =>
      result(byKind.count([row.appSessionId, 'instrumental'])),
    ),
  )
  const seen = new Set<string>()
  return separated.filter((row, at) => {
    if (backings[at] === 0 || seen.has(songId(row))) return false
    seen.add(songId(row))
    return true
  })
}

export async function listLibrary(): Promise<LibrarySong[]> {
  const songs = await reading(
    ['uvrSessions', 'uvrStemBlobs', 'uvrSessionLyrics'],
    async (store) => {
      const sessions = await songSessions(store)
      const lyrics = await result<UvrSessionLyrics[]>(
        store('uvrSessionLyrics').getAll(),
      )
      const timed = new Set(
        lyrics
          .filter((row) => row.format === 'lrc')
          .map((row) => row.sessionId),
      )
      return sessions.map((session) => ({
        id: songId(session),
        title: stripAudioExtension(session.originalFileName),
        duration: durationOf(session),
        hasLyrics: timed.has(session.appSessionId),
        inDrive: false,
      }))
    },
  )
  return songs ?? []
}

interface StoredSound {
  readonly audio: ArrayBuffer
  readonly isAac: boolean
}

async function soundOf(stem: UvrStemBlob): Promise<StoredSound> {
  const sound = stemDataBlob(stem.data, stem.mimeType)
  return {
    audio: await sound.arrayBuffer(),
    isAac: sound.type.toLowerCase().startsWith(AAC),
  }
}

/** The original singer of a song that is stored here. */
function storedVoice(sessionId: string): Promise<StoredSound | null> {
  return reading(['uvrStemBlobs'], async (store) => {
    const stem = newest(
      await result<UvrStemBlob[]>(
        store('uvrStemBlobs').index(STEMS_BY_KIND).getAll([sessionId, 'vocal']),
      ),
    )
    return stem === undefined ? null : soundOf(stem)
  })
}

/** What is stored of one song, its sound read while the database is open. */
function storedSong(id: string) {
  return reading(
    ['uvrSessions', 'uvrStemBlobs', 'uvrSessionLyrics', 'offlinePitchAnalysis'],
    async (store) => {
      const session = (await songSessions(store)).find(
        (row) => songId(row) === id,
      )
      if (session === undefined) return null
      const { appSessionId } = session
      const byKind = store('uvrStemBlobs').index(STEMS_BY_KIND)
      const [stems, voices, lyrics, pitch] = await Promise.all([
        result<UvrStemBlob[]>(byKind.getAll([appSessionId, 'instrumental'])),
        result(byKind.count([appSessionId, 'vocal'])),
        result<UvrSessionLyrics[]>(
          store('uvrSessionLyrics').index('sessionId').getAll(appSessionId),
        ),
        result<OfflinePitchAnalysisRecord[]>(
          store('offlinePitchAnalysis')
            .index('fileHash')
            .getAll(`session:${appSessionId}`),
        ),
      ])
      const stem = newest(stems)
      if (stem === undefined) return null
      return {
        session,
        backing: await soundOf(stem),
        hasVoice: voices > 0,
        lyrics: newest(lyrics),
        // The last one, as the app reads it.
        pitch: pitch.at(-1),
      }
    },
  )
}

function lyricsOf(row: UvrSessionLyrics) {
  return {
    text: row.text,
    format: row.format,
    versions: parsed<LyricsVersion[]>(row.versionsJson),
    activeVersionKind: row.activeVersionKind as LyricsVersionKind | undefined,
  }
}

function pitchOf(row: OfflinePitchAnalysisRecord) {
  return {
    segmentedNotes: parsed<MergedNote[]>(row.segmentedNotesJson) ?? [],
    mergedNotes: parsed<MergedNote[]>(row.analysisResultsJson) ?? [],
    editLayer: parsed<PitchEditLayer>(row.editLayerJson),
  }
}

/** The original singer as the TV takes it: small, in one channel, unless the
 * phone has it packed already. */
async function readVoice(
  sessionId: string,
  encode: typeof encodeStemToAac,
): Promise<PartSound> {
  const stored = await storedVoice(sessionId)
  if (stored === null) throw new Error('no longer here')
  if (stored.isAac) return { audio: stored.audio, mime: AAC }
  const packed = await encode(stored.audio, {
    mono: true,
    bitrate: VOICE_BITRATE,
  })
  return { audio: packed.slice().buffer, mime: AAC }
}

/** One of those songs, as the TV takes it. The app keeps a song's sound as it
 * came from the separation, 40 MB and more; the TV gets it as AAC. */
export async function readLibrarySong(
  id: string,
  {
    measure,
    onProgress,
    encode = encodeStemToAac,
  }: {
    readonly measure: (audio: Blob) => Promise<number>
    readonly onProgress: (ratio: number) => void
    readonly encode?: typeof encodeStemToAac
  },
): Promise<SongFile | LibraryProblem> {
  const stored = await storedSong(id)
  if (stored === null) return 'not_here'
  const { session, backing, hasVoice, lyrics, pitch } = stored
  let { audio } = backing
  if (!backing.isAac) {
    try {
      const packed = await encode(audio, {
        tier: 'portable-192',
        onProgress: ({ ratio }) => onProgress(ratio),
      })
      audio = packed.slice().buffer
    } catch {
      return 'not_packed'
    }
  }
  const title = stripAudioExtension(session.originalFileName)
  const known = durationOf(session)
  return {
    id,
    title,
    stage: stageSong({
      title,
      duration:
        known > 0 ? known : await measure(new Blob([audio], { type: AAC })),
      ...prepared(
        lyrics === undefined ? null : lyricsOf(lyrics),
        pitch === undefined ? null : pitchOf(pitch),
      ),
    }),
    audio,
    mime: AAC,
    voice: hasVoice ? () => readVoice(session.appSessionId, encode) : null,
  }
}
