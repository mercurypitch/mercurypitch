// ============================================================
// Lyrics Service — fetch, parse, and sync lyrics
import type { WordSweepPoint } from '@/features/stem-mixer/types'
import { stripAudioExtension } from './audio-file-name'
import type { LyricsSearchResult } from './lrclib-record'
import { fetchLyricsByIdOutcome } from './lrclib-record'
import { cappedEvenLineDuration } from './lyric-sung-end'
import { interpolateSweepProgress } from './lyric-sweep'
import { estimateWordDuration } from './word-sync'

// The search's types live with LRCLIB's records (lrclib-record.ts), and
// stay importable from here, where every caller has always found them.
export type { LyricsSearchMatch, LyricsSearchResult } from './lrclib-record'

export interface LrcLine {
  time: number // seconds
  text: string
}

// ── Title Extraction ──────────────────────────────────────────

export function extractTitle(filename: string): string {
  // Remove the audio extension; a dot in the title stays ("Mr. Brightside")
  let title = stripAudioExtension(filename)

  // Remove common patterns
  title = title
    .replace(/\s*[-–—]\s*(official\s+)?(music\s+)?video\s*$/i, '')
    .replace(/\s*[-–—]\s*(official\s+)?audio\s*$/i, '')
    .replace(/\s*[-–—]\s*(official\s+)?lyric\s*video\s*$/i, '')
    .replace(/\s*[-–—]\s*lyrics?\s*$/i, '')
    .replace(/\s*\(official\s*(music\s+)?video\)\s*$/i, '')
    .replace(/\s*\(official\s*audio\)\s*$/i, '')
    .replace(/\s*\(lyrics?\)\s*$/i, '')
    .replace(
      /\s*\(.*?(instrumental|acoustic|remix|live|cover|karoake).*?\)\s*$/i,
      '',
    )
    .replace(/\s*[-–—]\s*(instrumental|acoustic|remix|live|cover)\s*$/i, '')
    .trim()

  return title || 'Unknown'
}

// ── LRCLIB records ───────────────────────────────────────────
//
// Finding a song's record is src/lib/song-name's (find-song.ts).

/** One LRCLIB record's lyrics by id, or null for any way it can fail. */
export async function fetchLyricsById(
  id: number,
  signal?: AbortSignal,
): Promise<LyricsSearchResult | null> {
  const outcome = await fetchLyricsByIdOutcome(id, signal)
  return outcome.kind === 'found' ? outcome.result : null
}

// ── Text Parsing ─────────────────────────────────────────────

export function parseTextLyrics(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}

/** What an .lrc says about itself, one `[name:value]` to a line. */
const LRC_ID_TAG_RE =
  /^\s*\[(?:ti|ar|al|au|by|lr|length|offset|re|tool|ve|x-mp-timing):.*\]\s*$/i

/** An .lrc without its tags: the words alone, when no line has a stamp. */
export function withoutLrcTags(text: string): string {
  return text
    .split('\n')
    .filter((line) => !LRC_ID_TAG_RE.test(line))
    .join('\n')
}

// ── LRC Parsing ──────────────────────────────────────────────

const LRC_LINE_RE = /^\[(\d{1,3}):(\d{2})(?:[.:](\d{2,3}))?\](.*)/
const LRC_LEADING_STAMP_RE = /^\s*\[(\d{1,3}):(\d{2})(?:[.:](\d{2,3}))?\]/

/**
 * The `[offset:±ms]` ID tag from the LRC spec, as seconds to add to every
 * timestamp in the file. A positive tag means the lyrics should appear
 * *earlier*, so the returned shift is negative — that sign flip is the whole
 * reason this is a named function and not an inline parse.
 *
 * Returns 0 for a file with no tag, or one we cannot read: an offset we are
 * unsure of is worse than no offset.
 */
export function parseLrcOffsetTag(content: string): number {
  const match = content.match(/^\[offset:\s*([+-]?\d+)\s*\]\s*$/m)
  if (match === null) return 0
  const ms = Number(match[1])
  if (!Number.isFinite(ms)) return 0
  return -ms / 1000
}

/**
 * One word stamp inside a line, in either spelling: the `[mm:ss.xx]` this app
 * writes, or the `<mm:ss.xx>` the enhanced (A2) spec prescribes. Both are in
 * the wild, and reading only the first cost a sheet from anywhere else its
 * word times and put its stamps on screen as words.
 *
 * Two alternatives rather than one class of brackets, so that a stamp's
 * brackets have to match. Groups 1-3 are the square spelling, 4-6 the angle.
 * Everything that reads a word stamp reads it through this one pattern. The
 * app's own LRC writes the square spelling and the music-player export
 * (`buildEnhancedLrc`) the angle one; no writer comes through here.
 */
const LRC_TS_GLOBAL =
  /\[(\d{1,3}):(\d{2})(?:[.:](\d{2,3}))?\]|<(\d{1,3}):(\d{2})(?:[.:](\d{2,3}))?>/g

/** Seconds from a stamp's minutes, seconds and optional 2- or 3-digit fraction. */
function stampSeconds(
  min: string,
  sec: string,
  frac: string | undefined,
): number {
  let ms = 0
  if (frac !== undefined) {
    ms = parseInt(frac, 10)
    if (frac.length === 2) ms *= 10
  }
  return parseInt(min, 10) * 60 + parseInt(sec, 10) + ms / 1000
}

/** Seconds to `mm:ss.xx`, the form the inline word stamps are written in. */
function toLrcStamp(time: number): string {
  // Round to total hundredths first so 59.996 rolls cleanly to 01:00.00
  // instead of formatting as 00:60.00.
  const totalCs = Math.round(Math.max(0, time) * 100)
  const mins = Math.floor(totalCs / 6000)
  const rem = totalCs % 6000
  const secs = Math.floor(rem / 100)
  const cs = rem % 100
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`
}

/**
 * Move the enhanced-LRC word stamps embedded in a line's text.
 *
 * Applying a file offset to line starts alone would be worse than ignoring
 * it: `parseLrcWordTimings` reads these stamps as absolute times, so the
 * words would keep their original timing while their line moved.
 *
 * A moved stamp keeps the spelling it came in. That is not tidiness: a stamp
 * before a line's first word times that word only in the angle spelling, so
 * respelling it would make a file read differently for carrying an offset.
 */
export function shiftInlineLrcTimestamps(
  text: string,
  shiftSec: number,
): string {
  return text.replace(
    LRC_TS_GLOBAL,
    (
      _whole,
      min: string | undefined,
      sec: string,
      frac: string | undefined,
      angleMin: string,
      angleSec: string,
      angleFrac: string | undefined,
    ) =>
      min !== undefined
        ? `[${toLrcStamp(stampSeconds(min, sec, frac) + shiftSec)}]`
        : `<${toLrcStamp(stampSeconds(angleMin, angleSec, angleFrac) + shiftSec)}>`,
  )
}

/** One row of a timed line, before the file's offset. */
export interface StampedRow {
  /** The stamp as the file has it. */
  stamp: string
  time: number
  /** The words, '' for a stamp with nothing after it. */
  body: string
}

/**
 * The rows of one timed line, or none for any other. Standard LRC allows
 * several leading stamps on a repeated line: `[00:10.00][00:40.00]Chorus`. An
 * angle stamp (`<00:10.50>`) starts word timing and stays in the body.
 *
 * In a word-timed line a second stamp that isn't after the next word's is the
 * first word's own, `[00:10.00][00:10.20]Oh [00:10.60]my`, and so is one within
 * a second of the line in `[00:12.00][00:12.20]Yeah`. Where the line is
 * repeated, its word stamps say when one of the rows is sung: the others have
 * the words alone.
 */
export function readTimedLine(raw: string): StampedRow[] {
  const first = raw.match(LRC_LINE_RE)
  if (!first) return []
  const own = {
    stamp: first[0].slice(0, first[0].length - first[4].length),
    time: stampSeconds(first[1], first[2], first[3]),
  }
  const stamps = [own]
  let rest = first[4]
  while (true) {
    const next = rest.match(LRC_LEADING_STAMP_RE)
    if (!next) break
    const time = stampSeconds(next[1], next[2], next[3])
    if (stamps.every((stamp) => stamp.time !== time))
      stamps.push({ stamp: next[0].trim(), time })
    rest = rest.slice(next[0].length)
  }
  const body = rest.trim()
  const inline = body.matchAll(LRC_TS_GLOBAL).next()
  if (inline.done === true) {
    // No later stamp to go by. Nothing is sung again within the second.
    const gap = stamps.length === 2 ? stamps[1].time - own.time : 0
    if (body !== '' && gap > 0 && gap < 1)
      return [{ ...own, body: first[4].trim() }]
    return stamps.map((stamp) => ({ ...stamp, body }))
  }

  const sung = readInlineStamp(inline.value).time
  const second = first[4].match(LRC_LEADING_STAMP_RE)
  const secondTime =
    second === null ? null : stampSeconds(second[1], second[2], second[3])
  if (secondTime !== null && secondTime >= own.time && secondTime <= sung)
    return [{ ...own, body: first[4].trim() }]
  const earlier = stamps.filter((stamp) => stamp.time <= sung)
  const timed = earlier.reduce(
    (latest, stamp) => (stamp.time > latest.time ? stamp : latest),
    earlier[0] ?? own,
  )
  const words = body.replace(LRC_TS_GLOBAL, ' ').replace(/\s+/g, ' ').trim()
  return stamps.map((stamp) => ({
    ...stamp,
    body: stamp === timed ? body : words,
  }))
}

export interface ParsedLrcLine extends LrcLine {
  /** Zero-based index of the timed line in the input before sorting. */
  sourceIndex: number
}

/**
 * Parse LRC lines sorted by timestamp while keeping each line's pre-sort
 * position so external line-indexed timing maps (`x-mp-timing`) can follow
 * their lines when an import re-sorts them.
 */
export function parseLrcEntries(content: string): {
  lines: ParsedLrcLine[]
  sourceCount: number
} {
  const lines: ParsedLrcLine[] = []
  // Authored into the file, so it applies before anything downstream sees a
  // time. Zero for the overwhelming majority of files, and free when it is.
  const shift = parseLrcOffsetTag(content)
  let sourceCount = 0

  for (const raw of content.split('\n')) {
    const rows = readTimedLine(raw)
    if (rows.length === 0) continue
    // Bare timestamps (`[00:42.00]`) mark instrumental breaks and line ends in
    // standard LRC (and in Enhanced LRC exports). Keeping them as explicit
    // rests lets the previous line clear instead of staying lit through the
    // silence.
    for (const { time, body } of rows) {
      const text = shift === 0 ? body : shiftInlineLrcTimestamps(body, shift)
      lines.push({
        time: Math.max(0, time + shift),
        text: text || '~Rest~',
        sourceIndex: sourceCount,
      })
    }
    sourceCount++
  }

  lines.sort((a, b) => a.time - b.time)
  return { lines, sourceCount }
}

export function parseLrcFile(content: string): LrcLine[] {
  return parseLrcEntries(content).lines.map(({ time, text }) => ({
    time,
    text,
  }))
}

/** Per-word timings extracted from an LRC line. */
export interface LrcWordTimings {
  words: string[]
  wordTimes: number[] // start time (seconds) for each word
}

/** A word stamp found in a line: when it says, how it is spelled, where it sits. */
interface InlineStamp {
  time: number
  /** Spelled `<..>`, the enhanced spec's way, rather than `[..]`. */
  angle: boolean
  start: number
  end: number
}

function readInlineStamp(match: RegExpMatchArray): InlineStamp {
  const square = match[1] as string | undefined
  const start = match.index ?? 0
  return {
    time:
      square !== undefined
        ? stampSeconds(square, match[2], match[3])
        : stampSeconds(match[4], match[5], match[6]),
    angle: square === undefined,
    start,
    end: start + match[0].length,
  }
}

/**
 * Parse word-level timestamps from LRC line text.
 *
 * Standard LRC: `[00:12.00]First line of text`
 *   → words: ["First","line","of","text"], no per-word timings → returns null
 *
 * Word-level LRC: `[00:22.00]First [00:22.35]word [00:22.70]here`
 *   → `parseLrcFile` already captured the *first* timestamp as the line start
 *   time, so `text` is `"First [00:22.35]word [00:22.70]here"`.
 *   This function extracts the remaining timestamps from within the text.
 *
 * Enhanced (A2) LRC: `[00:06.47] <00:07.67> And <00:07.95> all <00:10.28>`
 *   → the same, in the spec's spelling and the spec's layout: a stamp before
 *   the first word, which is that word's start, and one after the last, which
 *   is where it ends and starts nothing.
 *
 * Returns null when there are no embedded timestamps (plain line).
 */
export function parseLrcWordTimings(
  text: string,
  lineStartTime: number,
): LrcWordTimings | null {
  const stamps = Array.from(text.matchAll(LRC_TS_GLOBAL), readInlineStamp)
  if (stamps.length === 0) return null

  const words: string[] = []
  const wordTimes: number[] = []

  // The run of words after each stamp, and first (`s === -1`) the run before
  // any of them. A run is read by POSITION: it belongs to the stamp it
  // follows. Counting the non-empty runs against the stamps instead puts
  // every word one stamp early as soon as a stamp has no words after it, and
  // the spec's layout opens every line with one.
  for (let s = -1; s < stamps.length; s++) {
    const own = s < 0 ? undefined : stamps[s]
    const next = stamps[s + 1] as InlineStamp | undefined
    const run = text
      .slice(own?.end ?? 0, next?.start ?? text.length)
      .split(/\s+/)
      .filter((w) => w.length > 0)
    if (run.length === 0) continue

    // Words with no stamp before them start with the line. So do the first
    // words of a line that opens with a SQUARE stamp: a second one at the
    // head of a line is standard LRC for "sung again at", not a word time.
    // Only the angle spelling is unambiguous there.
    if (own === undefined || (words.length === 0 && !own.angle)) {
      for (const word of run) {
        words.push(word)
        wordTimes.push(lineStartTime)
      }
      continue
    }

    // The first word takes the stamp; the rest of the run is shared out up
    // to the next stamp, or at a guessed pace when nothing follows.
    const t0 = own.time
    const t1 = next?.time ?? t0 + run.length * 0.3
    run.forEach((word, j) => {
      words.push(word)
      wordTimes.push(t0 + (j / run.length) * (t1 - t0))
    })
  }

  return words.length > 0 ? { words, wordTimes } : null
}

// ── Line Syncing ─────────────────────────────────────────────

export function getCurrentLineIndex(
  totalLines: number,
  elapsed: number,
  totalDuration: number,
): number {
  if (totalLines === 0 || totalDuration <= 0) return -1
  const progress = elapsed / totalDuration
  return Math.min(Math.floor(progress * totalLines), totalLines - 1)
}

export function getCurrentLrcIndex(lines: LrcLine[], elapsed: number): number {
  let idx = -1
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].time <= elapsed) idx = i
    else break
  }
  return idx
}

// ── Word-Level Interpolation ───────────────────────────────────

/**
 * Determine which word is active (highlighted) at a given elapsed time.
 *
 * Two code paths:
 * 1. **Per-word timings:** When `wordTimes` is provided and its length matches
 *    `words`, uses actual word timestamps for precise interpolation. The
 *    elapsed time is matched against word boundaries, and character progress
 *    is computed within the current word.
 * 2. **Even-division fallback:** When no per-word timings are available,
 *    divides the line duration evenly among all words.
 *
 * @returns `activeUpTo` — index of the last fully-highlighted word (-1 if none
 *          are fully done), and `charProgress` — how many characters of the
 *          current word are revealed.
 */
export function computeActiveWord(
  words: readonly string[],
  startTime: number,
  endTime: number,
  wordTimes: readonly number[] | undefined,
  elapsedTime: number,
  wordEndTimes?: readonly number[],
  wordSweeps?: Readonly<Record<number, readonly WordSweepPoint[]>>,
): { activeUpTo: number; charProgress: number; fraction: number } {
  if (words.length === 0)
    return { activeUpTo: -1, charProgress: 0, fraction: 0 }

  // Per-word LRC timings — use actual word timestamps for interpolation
  if (wordTimes && wordTimes.length === words.length) {
    let wordIdx = -1
    for (let i = words.length - 1; i >= 0; i--) {
      if (elapsedTime >= wordTimes[i]) {
        wordIdx = i
        break
      }
    }
    if (wordIdx < 0) return { activeUpTo: -1, charProgress: 0, fraction: 0 }

    const wordStart = wordTimes[wordIdx]
    const nextWordStart = wordTimes[wordIdx + 1]
    let gap: number
    if (nextWordStart !== undefined) {
      gap = nextWordStart - wordStart
    } else {
      // Estimate last word's duration from the average of known word gaps,
      // rather than stretching it to endTime (which may include long rests).
      const gaps: number[] = []
      for (let i = 1; i < wordTimes.length; i++) {
        gaps.push(wordTimes[i] - wordTimes[i - 1])
      }
      gap =
        gaps.length > 0 ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0.5
    }
    const mappedEnd = wordEndTimes?.[wordIdx]
    const validMappedEnd =
      mappedEnd !== undefined &&
      Number.isFinite(mappedEnd) &&
      mappedEnd > wordStart
        ? Math.min(mappedEnd, nextWordStart ?? endTime)
        : undefined
    // Marker-authored words have an exact audible interval. Legacy onset-only
    // LRC remains conservative: cap the inferred sweep so a pause after a word
    // does not get mistaken for a very long vowel.
    const wordDuration =
      validMappedEnd !== undefined
        ? Math.max(0.03, validMappedEnd - wordStart)
        : Math.max(0.15, Math.min(gap, estimateWordDuration(words[wordIdx])))
    const elapsedInWord = elapsedTime - wordStart

    if (elapsedInWord >= wordDuration) {
      // Sung to completion — dwell with the word (and all before it) lit.
      return { activeUpTo: wordIdx, charProgress: 0, fraction: 0 }
    }

    const activeUpTo = wordIdx - 1
    const currentWord = words[wordIdx]
    const linearFraction = Math.min(1, elapsedInWord / wordDuration)
    const fraction = interpolateSweepProgress(
      wordSweeps?.[wordIdx],
      elapsedTime,
      linearFraction,
    )
    const charProgress = Math.min(
      Math.floor(fraction * currentWord.length),
      currentWord.length,
    )
    return { activeUpTo, charProgress, fraction }
  }

  // Fallback: evenly divide the line's SUNG span among the words. The raw
  // span (endTime = next line's start) can include a long silence after the
  // singing — capping by a syllable estimate stops a short line (or a single
  // word) from sweeping its highlight across the whole gap; once the cap is
  // reached the line dwells fully lit, like the word-timed path.
  const rawLineDuration = Math.max(0.05, endTime - startTime)
  const lineDuration = cappedEvenLineDuration(words, rawLineDuration)
  const progress = (elapsedTime - startTime) / lineDuration
  if (progress < 0) return { activeUpTo: -1, charProgress: 0, fraction: 0 }
  if (progress >= 1)
    return {
      activeUpTo: words.length - 1,
      charProgress: words[words.length - 1]?.length || 0,
      fraction: 1,
    }

  const wordDuration = lineDuration / words.length
  const currentWordIdx = Math.floor(progress * words.length)
  const activeUpTo = currentWordIdx - 1

  const elapsedInWord = elapsedTime - startTime - currentWordIdx * wordDuration
  const currentWord = words[currentWordIdx]
  const fraction = Math.min(1, Math.max(0, elapsedInWord / wordDuration))
  const charProgress = Math.min(
    Math.floor(fraction * currentWord.length),
    currentWord.length,
  )

  return { activeUpTo, charProgress, fraction }
}

// ── LRC to Melody Alignment ─────────────────────────────────────

import type { MelodyItem } from '@/types'

/**
 * Aligns LRC lines with a set of segmented melody notes.
 * If word-level timings are present, maps individual words to notes.
 * Modifies the `MelodyItem` array in place by adding `lyricText`.
 *
 * @param notes The denoised/segmented melody notes
 * @param lrcLines The parsed LRC lines
 * @param bpm Used to convert beats back to seconds to match LRC times
 */
export function mapLyricsToMelody(
  notes: MelodyItem[],
  lrcLines: LrcLine[],
  bpm: number = 120,
): void {
  if (notes.length === 0 || lrcLines.length === 0) return

  const beatsToSeconds = (beats: number) => beats / (bpm / 60)

  for (let i = 0; i < lrcLines.length; i++) {
    const line = lrcLines[i]
    if (line.text === '~Rest~') continue
    const nextLineTime =
      i + 1 < lrcLines.length ? lrcLines[i + 1].time : line.time + 10 // guess 10s

    // Does this line have word-level timings?
    const wordTimings = parseLrcWordTimings(line.text, line.time)

    if (wordTimings) {
      // Word-level mapping
      const { words, wordTimes } = wordTimings
      for (let w = 0; w < words.length; w++) {
        const wordTime = wordTimes[w]
        const nextWordTime =
          w + 1 < wordTimes.length ? wordTimes[w + 1] : nextLineTime

        // Find the note that best overlaps this word's time bracket
        for (const note of notes) {
          const noteStartSec = beatsToSeconds(note.startBeat)
          const noteEndSec = beatsToSeconds(note.startBeat + note.duration)

          // Overlap check
          if (noteEndSec > wordTime && noteStartSec < nextWordTime) {
            // Only assign if it doesn't already have text, or append if it does
            note.lyricText =
              note.lyricText !== undefined && note.lyricText !== ''
                ? `${note.lyricText} ${words[w]}`
                : words[w]
            break // Moved to the next word once we find a matching note
          }
        }
      }
    } else {
      // Line-level mapping: attach the whole line to the first note that falls within its timeframe
      for (const note of notes) {
        const noteStartSec = beatsToSeconds(note.startBeat)
        const noteEndSec = beatsToSeconds(note.startBeat + note.duration)

        if (noteEndSec > line.time && noteStartSec < nextLineTime) {
          note.lyricText =
            note.lyricText !== undefined && note.lyricText !== ''
              ? `${note.lyricText} ${line.text}`
              : line.text
          break // Assigned line to the first note
        }
      }
    }
  }
}
