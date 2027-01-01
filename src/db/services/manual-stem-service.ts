// ============================================================
// Manual Stem Service — build/update sessions from uploaded stems
// ============================================================
//
// Lets users package pre-separated stems (a vocal and/or an instrumental) into
// a normal session WITHOUT running the UVR separation algorithm. Reuses the
// existing session + stem-blob plumbing so the result plays/exports like any
// other separated session.

import { dropEmptyPitchAnalysis } from '@/db/services/session-pitch-analysis-service'
import { stemsIdentity } from '@/db/services/song-identity-service'
import { deleteOtherStemBlobs, hydrateStemUrls, saveStemBlobDurable, } from '@/db/services/uvr-service'
import { forgetNotesOutcome } from '@/features/karaoke-room/karaoke-notes-wanted'
import { stripAudioExtension } from '@/lib/audio-file-name'
import { completeUvrSession, deleteUvrSession, getUvrSession, setUvrSessionProvider, startUvrSession, } from '@/stores/app-store'

type StemType = 'vocal' | 'instrumental'

/** Decode a clip's duration; undefined if it can't be decoded. */
async function decodeDuration(file: File): Promise<number | undefined> {
  try {
    const ctx = new AudioContext()
    const buf = await file.arrayBuffer()
    const audio = await ctx.decodeAudioData(buf)
    const duration = audio.duration
    await ctx.close()
    return duration
  } catch {
    return undefined
  }
}

export interface ManualStemInput {
  songName: string
  vocal?: File
  instrumental?: File
}

/**
 * Create a completed session from one or both uploaded stems (no separation).
 * Returns the new session id, or null if no stem was provided.
 */
export async function createManualStemSession(
  input: ManualStemInput,
): Promise<string | null> {
  const stems: { type: StemType; file: File }[] = []
  if (input.vocal) stems.push({ type: 'vocal', file: input.vocal })
  if (input.instrumental)
    stems.push({ type: 'instrumental', file: input.instrumental })
  if (stems.length === 0) return null

  const first = stems[0].file
  const name = input.songName.trim() || stripAudioExtension(first.name)
  // No original file to hash, so the song is named by its stems, exactly as
  // the repair would name it from the stored ones (song-identity-service.ts).
  const identity = await stemsIdentity(
    stems.map(({ type, file }) => ({ stem: type, blob: file })),
  )
  const sessionId = startUvrSession(
    name,
    first.size,
    first.type || 'audio/mpeg',
    'separate',
    'local',
    identity ?? undefined,
  )

  const stemMeta: Record<string, { duration?: number; size?: number }> = {}
  for (const { type, file } of stems) {
    const saved = await saveStemBlobDurable(sessionId, type, file, file.name)
    if (!saved.ok) {
      await deleteUvrSession(sessionId)
      throw new Error(
        saved.quotaExceeded
          ? 'Storage is full. Free up space and try again.'
          : 'Could not save the uploaded stems. Please try again.',
      )
    }
    stemMeta[type] = { duration: await decodeDuration(file), size: file.size }
  }

  const urls = await hydrateStemUrls(sessionId)
  await completeUvrSession(sessionId, urls ?? {}, stemMeta)
  // Cosmetic tag so the UI can show "Uploaded stems" vs "Separated".
  setUvrSessionProvider(sessionId, 'manual')
  return sessionId
}

/**
 * Add or replace a single stem on an existing session and refresh its outputs.
 * Writes the new stem durably BEFORE dropping previous blobs so a quota failure
 * preserves the existing playable stem.
 */
export async function setSessionStem(
  sessionId: string,
  stemType: StemType,
  file: File,
): Promise<void> {
  const saved = await saveStemBlobDurable(sessionId, stemType, file, file.name)
  if (!saved.ok) {
    throw new Error(
      saved.quotaExceeded
        ? 'Storage is full. Free up space and try again.'
        : 'Could not save the stem audio. Please try again.',
    )
  }
  if (saved.value !== undefined) {
    await deleteOtherStemBlobs(sessionId, stemType, saved.value)
  }
  if (stemType === 'vocal') {
    await dropEmptyPitchAnalysis(sessionId)
    forgetNotesOutcome(sessionId)
  }

  const urls = await hydrateStemUrls(sessionId)
  const session = getUvrSession(sessionId)
  const stemMeta = {
    ...(session?.stemMeta ?? {}),
    [stemType]: { duration: await decodeDuration(file), size: file.size },
  }
  // Merge so any generated MIDI URLs on the session are preserved.
  await completeUvrSession(
    sessionId,
    { ...session?.outputs, ...urls },
    stemMeta,
  )
}
