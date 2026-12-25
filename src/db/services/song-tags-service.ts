// ============================================================
// A saved song's own tags: the artist and title inside its file
// ============================================================
//
// Kept with the session where the original file is not kept (the phone), and
// read from the original where it is (the web). A song that came as stems,
// from a bundle or another device, has neither and gives no tags.

import { getDb } from '@/db'
import type { UvrSessionRecord } from '@/db/entities'
import { getOriginalFileBlob } from '@/db/services/uvr-service'
import type { AudioTags } from '@/lib/song-name/audio-tags'
import { readAudioTags } from '@/lib/song-name/audio-tags'

async function keptTags(sessionId: string): Promise<AudioTags | undefined> {
  try {
    const db = await getDb()
    const [row] = await db
      .getRepository<UvrSessionRecord>('uvrSessions')
      .findAll({ where: { appSessionId: sessionId }, limit: 1 })
    return (row as UvrSessionRecord | undefined)?.originalFileTags
  } catch {
    return undefined
  }
}

export async function songTagsOf(sessionId: string): Promise<AudioTags> {
  const kept = await keptTags(sessionId)
  if (kept !== undefined) return kept
  const original = await getOriginalFileBlob(sessionId)
  return original === null ? {} : readAudioTags(original)
}
