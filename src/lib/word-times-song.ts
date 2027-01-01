// ============================================================
// Word times for a song — its lyrics out with the separation job, the times in with the stems
// ============================================================
//
// Loaded by uvr-processing-pipeline.ts, and only with the `word-times` switch
// on (experimental-features.ts) or word times in hand. Without it no lyrics
// are looked up early and none are sent.
//
// A song that goes to the studio takes the lyrics it has: its saved ones, or
// the record LRCLIB has under its tags or name, when that is certain. That is
// the search the stage makes when the song is first opened, by the same rules
// (useStemMixerLyricsController's loadLyrics), only earlier. Anything less
// than certain stays the singer's to choose, on the stage.
//
// The upload waits LOOK_UP_MS for it at most. What throws here is caught
// there: a separation never fails for its lyrics.
//
// Tests: src/tests/word-times-song.test.ts

import type { LyricsData } from '@/db/services/lyrics-db-service'
import { changeLyricsInDb, loadLyricsFromDb, saveLyricsToDb, } from '@/db/services/lyrics-db-service'
import type { WordTimingsMap } from '@/features/stem-mixer/types'
import { getUvrSession } from '@/stores/uvr-store'
import { writeOutRows } from './lrc-saved-rows'
import { createTimeoutSignal, lyricsFromMatch } from './lrclib-record'
import { extractTitle } from './lyrics-service'
import type { LyricsVersionKind } from './lyrics-versions'
import { synthesizeVersions, upsertVersion } from './lyrics-versions'
import { askLrclib } from './song-name/ask-lrclib'
import { readAudioTags } from './song-name/audio-tags'
import { findSong } from './song-name/find-song'
import { songNames } from './song-name/song-names'
import type { LyricsLines, WordTimesLine } from './word-times-contract'
import { areLyricsLines } from './word-times-contract'
import type { LyricsText } from './word-times-lyrics'
import { haveWordTimes, sungLines, wordTimesVersion } from './word-times-lyrics'

/** How long a song's upload may wait for its lyrics. */
const LOOK_UP_MS = 8_000

/** The song's lyrics on LRCLIB, when they are certain: kept as its own. */
async function findLyrics(
  sessionId: string,
  file: File,
  signal: AbortSignal,
): Promise<LyricsText | null> {
  const names = songNames(file.name, await readAudioTags(file))
  const found = await findSong(names, (question) => askLrclib(question, signal))
  if (!found.certain || signal.aborted) return null
  const match = lyricsFromMatch(found.matches[0])
  // Deleted while it was looked up: a song that is gone keeps nothing.
  if (match === null || getUvrSession(sessionId) === undefined) return null
  // A row for every stamp, as the stage saves a find.
  const lyrics =
    match.format === 'lrc'
      ? { ...match, text: writeOutRows(match.text) }
      : match
  await saveLyricsToDb(sessionId, {
    ...lyrics,
    filename: `${extractTitle(file.name)}.${lyrics.format}`,
    versions: [{ kind: 'imported', text: lyrics.text, createdAt: Date.now() }],
    activeVersionKind: 'imported',
  })
  return lyrics
}

/**
 * The words to send with a song's separation, or undefined when there is
 * nothing to time: no lyrics are certain, or they have word times already.
 */
export async function lyricsForJob(
  sessionId: string,
  file: File,
  signal?: AbortSignal,
): Promise<LyricsLines | undefined> {
  const timed = createTimeoutSignal(LOOK_UP_MS, signal)
  try {
    const saved = await loadLyricsFromDb(sessionId)
    if (Object.keys(saved?.wordTimings ?? {}).length > 0) return undefined
    const lyrics = saved ?? (await findLyrics(sessionId, file, timed.signal))
    if (lyrics === null || haveWordTimes(lyrics)) return undefined
    const lines = sungLines(lyrics)
    return areLyricsLines(lines) ? lines : undefined
  } finally {
    timed.clear()
  }
}

/** Versions the app made or brought in by itself: word times may go over
 *  them. Anything else, and repeats marked on the lines, is the singer's. */
const THE_APPS_OWN: readonly (LyricsVersionKind | undefined)[] = [
  undefined,
  'imported',
  'auto-time',
  'auto-sync',
  'word-times',
]

/** The lyrics with `lines` beside them, and on top unless the singer made
 *  something of their own. Null when they are not for these lyrics. */
function withWordTimes(
  lyrics: LyricsData,
  lines: readonly WordTimesLine[],
): LyricsData | null {
  const now = Date.now()
  const version = wordTimesVersion(lyrics, lines, now)
  if (version === null) return null
  const { versions, activeVersionKind } = synthesizeVersions(
    { ...lyrics, wordTimings: lyrics.wordTimings as WordTimingsMap },
    now,
  )
  const all = upsertVersion(versions, version)
  const isTheirs =
    !THE_APPS_OWN.includes(activeVersionKind) ||
    (lyrics.blocks?.length ?? 0) > 0
  if (isTheirs) return { ...lyrics, versions: all, activeVersionKind }
  return {
    ...lyrics,
    text: version.text,
    format: 'lrc',
    filename: `${lyrics.filename.replace(/\.[^.]+$/, '')}.lrc`,
    wordTimings: version.wordTimings,
    originalText: lyrics.originalText ?? lyrics.text,
    versions: all,
    activeVersionKind: version.kind,
  }
}

/** Keeps a finished job's word times with the song's lyrics. */
export function addWordTimes(
  sessionId: string,
  lines: readonly WordTimesLine[],
): Promise<void> {
  return changeLyricsInDb(sessionId, (lyrics) => withWordTimes(lyrics, lines))
}
