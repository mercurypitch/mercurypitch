// ============================================================
// Song identity — give every song a `fileHash`, and repair the ones without
// ============================================================
//
// `fileHash` is how a song is recognised across devices: the send list, the
// bundle a send builds, the other device's "already there" check, Drive
// backup and the song manifests all key on it, and all of them skip a song
// that has none. Until Dec 2026 a song separated in Karaoke Night (and one
// made from uploaded stems) was saved without one, so it played but could
// not be sent or backed up, and nothing said why.
//
// THE DECISION. A song's identity is, in order of preference:
//
//   1. the SHA-256 of its original file (`computeFileHash`), the identity
//      every other path writes. Used whenever the original is still stored.
//   2. `stems:` + the SHA-256 of its stored stems, for a song whose original
//      is gone (the Karaoke room's import queue deletes it once the song is
//      ready) or never existed (manual stems). The prefix keeps it apart from
//      a file hash, which is 64 bare hex characters (or `meta-...` where Web
//      Crypto is missing), so a stems identity can never equal a file hash:
//      uploading the original later makes a separate song, not a false
//      "already in your library".
//
// Every consumer treats the value as an opaque, non-empty string: equality
// in the sync protocol, the hello's held set and the Drive scan, a lookup key
// in `getUvrSessionByHash` / `findSessionByFileHash` / the offline pitch
// analysis, the `(userId, fileHash)` unique key of the song manifests, a
// Drive appProperty (78 bytes with its key, under Drive's 124), and a string
// of at most 256 in the archive codec. None parses it as hex.
//
// An identity, once written, never changes: replacing a stem keeps the old
// value, as replacing stems keeps a file hash. A song another device already
// holds under that identity would otherwise look new to it.
//
// The repair runs lazily, one song at a time, from the moments a hash matters
// (a sync session opening, a bundle being built, a Drive scan), never at
// first paint. A storage failure leaves the song for the next run; only a
// song with no original and no stems is marked as not sendable.

import { createSignal } from 'solid-js'
import { getOriginalFileBlobStrict, getStemBlobStrict, } from '@/db/services/uvr-service'
import { isExampleSession } from '@/lib/example-session'
import { computeFileHash } from '@/lib/file-hash'
import { sha256Hex } from '@/lib/portable/hash'
import type { UvrSession } from '@/stores/uvr-store'
import { getAllUvrSessions, getUvrSession, setUvrSessionFileHash, } from '@/stores/uvr-store'

/** What a stems-derived identity starts with. Never the start of a file hash. */
export const STEMS_IDENTITY_PREFIX = 'stems:'

const STEMS = ['vocal', 'instrumental'] as const

/** Songs the last repair found with no original and no stems on this device. */
const [noAudio, setNoAudio] = createSignal<ReadonlySet<string>>(new Set())
const [repairing, setRepairing] = createSignal(false)

/** Whether a song is one this repair is for: the singer's own, done, unhashed. */
export function needsSongIdentity(session: UvrSession): boolean {
  return (
    session.status === 'completed' &&
    (session.fileHash === undefined || session.fileHash === '') &&
    !isExampleSession(session)
  )
}

/** Reactive: the repair found nothing on this device to name the song by. */
export function songIdentityUnavailable(sessionId: string): boolean {
  return noAudio().has(sessionId)
}

/** Reactive: a repair is working through the library now. */
export function songIdentitiesRepairing(): boolean {
  return repairing()
}

/**
 * The identity of a set of stems, from their bytes. Each stem is hashed on
 * its own and only the digests are combined, so one stem's bytes are in
 * memory at a time: two WAV stems on a phone can be 100 MB together.
 */
export async function stemsIdentity(
  stems: ReadonlyArray<{ stem: string; blob: Blob }>,
): Promise<string | null> {
  if (stems.length === 0) return null
  const lines: string[] = []
  for (const { stem, blob } of [...stems].sort((a, b) =>
    a.stem.localeCompare(b.stem),
  )) {
    lines.push(`${stem}:${await computeFileHash(blob)}`)
  }
  const joined = new TextEncoder().encode(lines.join('\n'))
  return `${STEMS_IDENTITY_PREFIX}${await sha256Hex(joined.buffer as ArrayBuffer)}`
}

async function storedStemsIdentity(sessionId: string): Promise<string | null> {
  const stems: Array<{ stem: string; blob: Blob }> = []
  for (const stem of STEMS) {
    const blob = await getStemBlobStrict(sessionId, stem)
    if (blob !== null) stems.push({ stem, blob })
  }
  return stemsIdentity(stems)
}

/**
 * Give one song its identity if it has none, and persist it. Returns the
 * identity it has afterwards, or null when there is none to give. Throws on
 * a storage failure, so a caller can tell "could not read" from "nothing
 * there".
 */
export async function ensureSongIdentity(
  sessionId: string,
): Promise<string | null> {
  const session = getUvrSession(sessionId)
  if (session === undefined) return null
  if (session.fileHash !== undefined && session.fileHash !== '') {
    return session.fileHash
  }
  if (!needsSongIdentity(session)) return null

  const original = await getOriginalFileBlobStrict(sessionId)
  const identity =
    original !== null
      ? await computeFileHash(original)
      : await storedStemsIdentity(sessionId)

  if (identity === null) {
    setNoAudio((prev) => new Set(prev).add(sessionId))
    return null
  }
  // Re-read: the song may have been deleted, or given an identity by another
  // caller, while its bytes were being hashed.
  const now = getUvrSession(sessionId)
  if (now === undefined) return null
  if (now.fileHash !== undefined && now.fileHash !== '') return now.fileHash
  if (!(await setUvrSessionFileHash(sessionId, identity))) return null
  setNoAudio((prev) => {
    if (!prev.has(sessionId)) return prev
    const next = new Set(prev)
    next.delete(sessionId)
    return next
  })
  return identity
}

/** Hand the main thread back between songs, so a long repair never janks. */
function yieldToPage(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

let inFlight: Promise<number> | null = null

/**
 * Give every song without an identity one, one song at a time. Calls made
 * while a repair runs share it. Resolves with how many songs it named.
 */
export function repairMissingSongIdentities(): Promise<number> {
  inFlight ??= (async () => {
    setRepairing(true)
    let named = 0
    try {
      const pending = getAllUvrSessions()
        .filter(needsSongIdentity)
        .map((s) => s.sessionId)
      for (const sessionId of pending) {
        try {
          if ((await ensureSongIdentity(sessionId)) !== null) named += 1
        } catch (error) {
          // Left for the next run: a failed read is not a missing song.
          console.warn('[song-identity] could not read a song:', error)
        }
        await yieldToPage()
      }
      return named
    } catch (error) {
      // Callers fire this and forget it: it must never reject.
      console.warn('[song-identity] repair stopped:', error)
      return named
    } finally {
      setRepairing(false)
      inFlight = null
    }
  })()
  return inFlight
}
