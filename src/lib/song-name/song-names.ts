// ============================================================
// What a song's file says the song is: its tags, then its name
// ============================================================
//
// The names find-song.ts reads, best first. A file's own tags name the band
// and the title apart; the file's name is what is left when it has none, or
// when a download tool wrote the video's title into them. Both are read the
// same way, because both can be a mess. "Unknown Artist, Track 1" is what a
// program writes when it knows neither, and LRCLIB has songs called that.

import type { AudioTags } from './audio-tags'
import { foldWord, isAPlaceholder } from './song-name'

export function songNames(fileName: string, tags: AudioTags): string[] {
  const [artist, title] = [tags.artist, tags.title].map((tag) =>
    tag === undefined || isAPlaceholder(tag) ? undefined : tag,
  )
  if (artist !== undefined && title !== undefined) {
    return [`${artist} - ${title}`, fileName]
  }
  if (title !== undefined) return [title, fileName]
  if (artist !== undefined && !foldWord(fileName).includes(foldWord(artist))) {
    return [`${artist} - ${fileName}`, fileName]
  }
  return [fileName]
}
