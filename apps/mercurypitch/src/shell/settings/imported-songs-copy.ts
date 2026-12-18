// ============================================================
// The words for the singer's own Karaoke songs, in Settings and Storage
// ============================================================
//
// Settings, Karaoke ("Songs on this phone", or this iPad) and Storage ("Imported songs")
// say the same things about the same songs (plan S8 §9), so they say them
// from here. Songs, never credits. The words are messages: Storage's, which
// every native build carries, in storage.messages.ts; the Karaoke screen's
// count, which only a build with Cloud shows, in settings.cloud.messages.ts.

import type { ImportedSongs } from '@/features/karaoke-room/karaoke-imported-songs'
import { deviceNoun } from '@/lib/device-noun'
import { SETTINGS_CLOUD } from './settings.cloud.messages'
import { STORAGE } from './storage.messages'
import { formatBytes } from './storage-facts'

/** Settings: "7 songs · 71.2 MB"; the count alone when a size was never
 *  recorded, and "None" with none. Only a build with Cloud shows it. */
export function importedSongsValue(songs: ImportedSongs): string {
  if (songs.count === 0) return SETTINGS_CLOUD.songsNone
  return songs.bytes === null
    ? SETTINGS_CLOUD.songCount(songs.count)
    : SETTINGS_CLOUD.songCountSize(songs.count, {
        size: formatBytes(songs.bytes),
      })
}

/** Storage's line under "Imported songs" (mock 9c). */
export function importedSongsStorageLine(count: number): string {
  return count === 0
    ? STORAGE.songsNone(deviceNoun())
    : STORAGE.songsLine(count)
}

/** The question before removing them all, and what it leaves. */
export function removeImportedQuestion(count: number): {
  title: string
  text: string
} {
  return {
    title: STORAGE.removeSongs(count),
    text: STORAGE.removeSongsText(deviceNoun()),
  }
}

/** Said when some of them could not be removed. */
export function songsStuckLine(stuck: number): string {
  const noun = deviceNoun()
  if (noun === 'iPad') return STORAGE.songsStuckIPad(stuck)
  if (noun === 'tablet') return STORAGE.songsStuckTablet(stuck)
  return STORAGE.songsStuckPhone(stuck)
}
