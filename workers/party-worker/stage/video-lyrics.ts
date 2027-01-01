// ============================================================
// Party video lyrics engine — direct client LRCLIB search, parsing and sync
// ============================================================
//
// Loaded lazily (/party/build/video-lyrics.js) only after a host turns video
// lyrics on. Uses src/lib/song-name and src/lib/lrclib-record directly; only
// cleaned title and artist words leave the device.

import './polyfills'
import { stripWordTimings } from '@/lib/jam/jam-song-sources'
import type { LyricsSearchMatch, LyricsSearchResult } from '@/lib/lrclib-record'
import { fetchLyricsByIdOutcome, lyricsFromMatch } from '@/lib/lrclib-record'
import { parseLrcFile, parseLrcWordTimings, parseTextLyrics, } from '@/lib/lyrics-service'
import { askLrclib } from '@/lib/song-name/ask-lrclib'
import type { FoundSong } from '@/lib/song-name/find-song'
import { findSong } from '@/lib/song-name/find-song'
import { foldWord, readSongName } from '@/lib/song-name/song-name'
import type { PartyVideoLyricsModule, TimedLyricLine, VideoLyricsCandidate, VideoLyricsContent, VideoLyricsRecordOutcome, VideoLyricsSearchOutcome, VideoLyricsWindow, VideoPlayback, } from '../client/video-lyrics-api'
import { clampShiftMs, readRecordId } from '../src/video-lyrics'

const MAX_CANDIDATES = 8
/** Reject oversized LRCLIB lyric blobs (normal songs are 1-8 KB). */
const MAX_LYRICS_CHARS = 65_536
/** A finger lands roughly a quarter of a second after a line begins. */
const ALIGN_REACTION_SEC = 0.25

const KARAOKE_CHANNEL_RE =
  /\b(karaoke|karafun|sing\s*king|singking|matrice|matrica|instrumental|instrumentals|playback|backing|lyrics?|lyric|covers?|midi|piano|guitar|ktv|zoom|stingray|tracks?|stems?|channel|tv|vevo|official)\b/i
const URL_IN_TEXT_RE = /https?:\/\/\S+|youtu\.be\/\S+/gi
const TOPIC_SUFFIX_RE = /\s*-\s*topic\s*$/i
const EMPTY_OUTCOME: VideoLyricsSearchOutcome = {
  candidates: [],
  picked: null,
  query: '',
  answered: true,
}

const stripNoiseUrls = (raw: string): string =>
  raw.replace(URL_IN_TEXT_RE, ' ').replace(/\s+/g, ' ').trim()

function ownWords(text: string): { parts: number; words: string[] } {
  const { parts } = readSongName(text)
  return {
    parts: parts.filter((p) => !p.aside && p.words.some((w) => !w.filler))
      .length,
    words: parts.flatMap((p) =>
      p.words.filter((w) => !w.filler).map((w) => w.folded),
    ),
  }
}

/** Cleaned title/artist inputs for `findSong`, ignoring karaoke uploaders. */
export function cleanVideoSearchNames(title: string, by: string): string[] {
  const cleanTitle = stripNoiseUrls(title)
  if (cleanTitle === '') return []
  const titleInfo = ownWords(cleanTitle)
  const cleanByRaw = stripNoiseUrls(by)
  if (titleInfo.parts >= 2 || cleanByRaw === '') return [cleanTitle]

  const isTopic = TOPIC_SUFFIX_RE.test(cleanByRaw)
  const cleanBy = cleanByRaw.replace(TOPIC_SUFFIX_RE, '').trim()
  if (cleanBy === '' || KARAOKE_CHANNEL_RE.test(cleanBy)) return [cleanTitle]

  const byWords = ownWords(cleanBy).words
  const titleSet = new Set(titleInfo.words)
  if (byWords.length === 0 || byWords.every((w) => titleSet.has(w))) {
    return [cleanTitle]
  }
  const combined = `${cleanBy} - ${cleanTitle}`
  return isTopic ? [combined, cleanTitle] : [cleanTitle, combined]
}

function parseTimedLrcLines(raw: string): TimedLyricLine[] {
  return parseLrcFile(raw)
    .filter((l) => l.text !== '~Rest~')
    .map((l): TimedLyricLine => {
      const wt = parseLrcWordTimings(l.text, l.time)
      const text = wt ? wt.words.join(' ') : stripWordTimings(l.text)
      const endTime =
        wt && wt.wordTimes.length > 0
          ? wt.wordTimes[wt.wordTimes.length - 1]
          : undefined
      return endTime !== undefined && endTime > l.time
        ? { time: l.time, text, endTime }
        : { time: l.time, text }
    })
    .filter((l) => l.text !== '')
}

export function parseLyricsContent(
  result: LyricsSearchResult,
  fallbackPlain?: string,
): VideoLyricsContent | null {
  if (result.format === 'lrc' && result.text.length <= MAX_LYRICS_CHARS) {
    const lines = parseTimedLrcLines(result.text)
    if (lines.length > 0) return { kind: 'timed', lines }
  }
  const raw = result.format === 'lrc' ? fallbackPlain : result.text
  if (raw === undefined || raw === '' || raw.length > MAX_LYRICS_CHARS) {
    return null
  }
  const plain = parseTextLyrics(raw)
  return plain.length > 0 ? { kind: 'plain', lines: plain } : null
}

const songKey = (artist: string, title: string): string => {
  const norm = (v: string): string =>
    v
      .split(/[^\p{L}\p{N}]+/u)
      .map(foldWord)
      .filter((w) => w !== '')
      .join(' ')
  return `${norm(artist)}::${norm(title)}`
}

/** Deduplicates matches and lifts timed versions ahead of plain ones per song. */
function orderCandidates(
  matches: readonly LyricsSearchMatch[],
): VideoLyricsCandidate[] {
  const seen = new Set<number>()
  const order = new Map<string, number>()
  const list: VideoLyricsCandidate[] = []
  for (const m of matches) {
    if (readRecordId(m.id) === undefined || seen.has(m.id)) continue
    seen.add(m.id)
    const raw = lyricsFromMatch(m)
    const content = raw === null ? null : parseLyricsContent(raw, m.plainLyrics)
    if (content === null) continue
    const key = songKey(m.artist, m.title)
    if (!order.has(key)) order.set(key, list.length)
    list.push({ id: m.id, artist: m.artist, title: m.title, content })
  }
  return list
    .sort(
      (a, b) =>
        (order.get(songKey(a.artist, a.title)) ?? 0) -
          (order.get(songKey(b.artist, b.title)) ?? 0) ||
        Number(b.content.kind === 'timed') - Number(a.content.kind === 'timed'),
    )
    .slice(0, MAX_CANDIDATES)
}

function pickAuto(
  found: FoundSong,
  list: readonly VideoLyricsCandidate[],
): VideoLyricsCandidate | null {
  if (list.length === 0) return null
  if (found.sure) return list[0]
  if (found.closest !== null) {
    const target = songKey(found.closest.artist, found.closest.title)
    const hit = list.find((c) => songKey(c.artist, c.title) === target)
    if (hit !== undefined) return hit
  }
  return new Set(list.map((c) => songKey(c.artist, c.title))).size === 1
    ? list[0]
    : null
}

async function runFind(
  names: string[],
  manual?: string,
  keepGoing?: () => boolean,
): Promise<VideoLyricsSearchOutcome> {
  if (names.length === 0) return EMPTY_OUTCOME
  const ask =
    keepGoing === undefined
      ? askLrclib
      : (question: string) =>
          keepGoing() ? askLrclib(question) : Promise.resolve(null)
  const found = await findSong(names, ask, manual)
  const candidates = orderCandidates(found.matches)
  return {
    candidates,
    picked:
      manual !== undefined
        ? (candidates[0] ?? null)
        : pickAuto(found, candidates),
    query: manual ?? found.query,
    answered: found.answered,
  }
}

export const searchVideoLyrics = (
  title: string,
  by: string,
  keepGoing?: () => boolean,
): Promise<VideoLyricsSearchOutcome> =>
  runFind(cleanVideoSearchNames(title, by), undefined, keepGoing)

export const searchManualVideoLyrics = (
  query: string,
  keepGoing?: () => boolean,
): Promise<VideoLyricsSearchOutcome> => {
  const cleaned = stripNoiseUrls(query)
  return cleaned === ''
    ? Promise.resolve(EMPTY_OUTCOME)
    : runFind([cleaned], cleaned, keepGoing)
}

export async function fetchVideoLyricsById(
  id: number,
): Promise<VideoLyricsRecordOutcome> {
  const outcome = await fetchLyricsByIdOutcome(id)
  if (outcome.kind === 'found') {
    return { content: parseLyricsContent(outcome.result), answered: true }
  }
  return {
    content: null,
    answered:
      outcome.kind === 'empty' ||
      outcome.kind === 'instrumental' ||
      (outcome.kind === 'http' && outcome.status === 404),
  }
}

/** Visible 4-line lyric window; freezes during ads when player videoId differs. */
export function windowAt(
  lines: readonly TimedLyricLine[],
  playback: VideoPlayback | null,
  expectedVideoId: string,
  shiftMs: number,
  lastSongTimeSec: number,
): { window: VideoLyricsWindow; songTimeSec: number } {
  const isAd =
    playback !== null &&
    expectedVideoId !== '' &&
    playback.videoId !== '' &&
    playback.videoId !== expectedVideoId
  const songTimeSec =
    playback !== null && !isAd && Number.isFinite(playback.time)
      ? Math.max(0, playback.time)
      : Math.max(0, lastSongTimeSec)
  const effectiveSec = songTimeSec - shiftMs / 1000
  let idx = -1
  for (let i = 0; i < lines.length && lines[i].time <= effectiveSec; i += 1) {
    idx = i
  }
  const at = (i: number): string =>
    i >= 0 && i < lines.length ? lines[i].text : ''
  return {
    songTimeSec,
    window: {
      activeIndex: idx,
      prev: idx > 0 ? at(idx - 1) : '',
      current: idx >= 0 ? at(idx) : '',
      next: at(idx + 1),
      after: at(idx + 2),
    },
  }
}

/** Sets shiftMs so the tapped line began 0.25 s before `videoTimeSec`. */
export function alignLine(
  lines: readonly TimedLyricLine[],
  lineIndex: number,
  videoTimeSec: number,
): number | null {
  if (
    !Number.isInteger(lineIndex) ||
    lineIndex < 0 ||
    lineIndex >= lines.length ||
    !Number.isFinite(videoTimeSec)
  ) {
    return null
  }
  return clampShiftMs(
    (videoTimeSec - lines[lineIndex].time - ALIGN_REACTION_SEC) * 1000,
  )
}

export function parseCustomLyrics(raw: string): VideoLyricsContent | null {
  const trimmed = raw.trim()
  if (trimmed === '' || trimmed.length > MAX_LYRICS_CHARS) return null
  const timed = parseTimedLrcLines(trimmed)
  if (timed.length > 0) return { kind: 'timed', lines: timed }
  const plain = parseTextLyrics(trimmed)
  return plain.length > 0 ? { kind: 'plain', lines: plain } : null
}

const api: PartyVideoLyricsModule = {
  search: searchVideoLyrics,
  searchManual: searchManualVideoLyrics,
  fetchById: fetchVideoLyricsById,
  windowAt,
  alignLine,
  parseCustom: parseCustomLyrics,
}

if (typeof AbortController === 'undefined' && typeof window !== 'undefined') {
  ;(window as unknown as Record<string, unknown>).AbortController = class {
    signal = { aborted: false, addEventListener() {}, removeEventListener() {} }
    abort(): void {
      this.signal.aborted = true
    }
  }
}

if (typeof window !== 'undefined') window.PartyVideoLyrics = api
