// ============================================================
// LRC Generator — pure functions for building LRC-formatted text
// Tests: src/tests/lrc-generator.test.ts
// ============================================================

import type { CanonicalLrcEntry } from '@/features/stem-mixer/types'

export interface LrcGenTimings {
  /** Per-line start times (undefined = unmapped) */
  lineTimes: (number | undefined)[]
  /** Per-line array of per-word start times */
  wordTimings: Record<number, (number | undefined)[]>
}

export interface LrcGenParams extends LrcGenTimings {
  /** Raw lyrics lines (plain text, split by \n) */
  lines: string[]
  /** Total song duration in seconds (used to estimate unmapped line times) */
  duration: number
  /** Filename for the generated LRC (used as metadata, not for LRC text itself) */
  filename?: string
}

/**
 * Format seconds as LRC timestamp [mm:ss.xx].
 */
export function formatTimeLrc(secs: number): string {
  let m = Math.floor(secs / 60)
  let s = (secs % 60).toFixed(2)
  // 59.996 s is a full minute, not 00:60.00.
  if (s === '60.00') {
    m += 1
    s = '0.00'
  }
  return `${m.toString().padStart(2, '0')}:${s.padStart(5, '0')}`
}

/**
 * One line of word-stamped LRC, guaranteed to open with a timestamp.
 *
 * Every builder that writes per-word stamps has to come through here. A line
 * body that starts with a bare word matches nothing in `LRC_LINE_RE`
 * (lyrics-service.ts), so `parseLrcFile` skips it outright — the line is not
 * mistimed, its text is lost — and that is what a line whose FIRST word has
 * no start of its own used to produce.
 *
 * So the first word is the only one that always carries a stamp, and the only
 * one that falls back to `lineTime`. Its stamp IS the line's: `parseLrcFile`
 * eats it as the line time, and `parseLrcWordTimings` then reads that word as
 * starting with the line. Writing a separate head stamp in front of it would
 * put a second SQUARE stamp at the head of the body, which is standard LRC
 * for "sung again at" and which the parser deliberately refuses to read as a
 * word time — the word would silently fall back to the line time instead.
 *
 * `lineTime` must be a time that keeps the line in source order. A line that
 * cannot name one is NOT free to claim `0`: `parseLrcFile` sorts by time, so
 * a zero head would move it to the front of the file. Callers carry the
 * previous line's time forward, and the sort is stable, so an equal time
 * leaves the line exactly where it was.
 */
export function stampedLrcLine(
  words: readonly string[],
  starts: readonly (number | undefined)[] | undefined,
  lineTime: number,
): string {
  return words
    .map((word, i) => {
      const start = starts?.[i]
      // The first word always carries a stamp, and it is the only one that
      // falls back to the line time. That stamp IS the line's — nothing
      // prepends a second one.
      if (i === 0) return `[${formatTimeLrc(start ?? lineTime)}] ${word}`
      return start === undefined ? word : `[${formatTimeLrc(start)}] ${word}`
    })
    .join(' ')
}

/**
 * Estimate timestamps for lines that weren't mapped during LRC gen.
 * Unmapped lines get proportional timing between the last mapped line and song end.
 */
export function estimateUnmappedTimes(
  lineTimes: (number | undefined)[],
  lines: string[],
  duration: number,
): (number | undefined)[] {
  const lastMappedIdx = lineTimes.reduce(
    (best, t, i) => (t !== undefined ? i : best),
    -1,
  ) as number
  const lastMappedTime = lastMappedIdx >= 0 ? lineTimes[lastMappedIdx]! : 0

  const unmapped: number[] = []
  for (let i = lastMappedIdx + 1; i < lines.length; i++) {
    if (lineTimes[i] === undefined) unmapped.push(i)
  }

  if (unmapped.length === 0) return lineTimes.slice()

  const songEnd = duration > 0 ? duration : lastMappedTime + unmapped.length * 4
  const gap = songEnd - lastMappedTime

  const result = lineTimes.slice()
  unmapped.forEach((lineIdx, pos) => {
    result[lineIdx] =
      Math.round(
        (lastMappedTime + gap * ((pos + 1) / (unmapped.length + 1))) * 1000,
      ) / 1000
  })

  return result
}

/**
 * Build LRC-formatted text from raw lines and recorded timings.
 *
 * Rules:
 * - Blank lines (no trimmed text) become `~Rest~` markers with timestamps
 * - Lines with timestamps get `[mm:ss.xx] text` format
 * - Lines without timestamps get `[00:00.00] text` as placeholder
 * - Completely unmapped blank lines are omitted
 */
export function buildLrcText(params: LrcGenParams): string {
  const { lines, lineTimes, duration } = params

  if (lines.length === 0) return ''

  const finalTimes = estimateUnmappedTimes(lineTimes, lines, duration)

  return lines
    .map((line, i) => {
      const lt = finalTimes[i]
      // Blank line → ~Rest~ marker (keeps line count for syncing)
      if (!line.trim()) {
        if (lt === undefined) return ''
        return `[${formatTimeLrc(lt)}] ~Rest~`
      }
      if (lt === undefined) return `[00:00.00] ${line}`
      return `[${formatTimeLrc(lt)}] ${line}`
    })
    .join('\n')
}

/**
 * Build word-level LRC text (one timestamp per word).
 * Each line becomes: [time] word [time] word ...
 * Blank lines and lines without timings are omitted.
 */
export function buildWordLevelLrc(
  lines: string[],
  wordTimings: Record<number, (number | undefined)[]>,
): string {
  // No line times reach this builder, so a line's own start is the earliest
  // word start it has. A line that has none inherits the previous line's,
  // which is what keeps it in source order — see `stampedLrcLine`.
  let carried = 0
  return lines
    .map((line, i) => {
      if (!line.trim()) return ''
      const words = line.split(/\s+/).filter((w) => w.length > 0)
      const lineWt = wordTimings[i]
      carried = lineWt?.find((t) => t !== undefined) ?? carried
      if (lineWt === undefined || lineWt.length === 0 || words.length === 0) {
        return `[${formatTimeLrc(carried)}] ${line}`
      }
      return stampedLrcLine(words, lineWt, carried)
    })
    .filter((l) => l !== '')
    .join('\n')
}

/**
 * Build LRC-formatted text from canonical entries.
 *
 * - Synthetic ~Rest~ entries (lrcIndex < 0) are always skipped.
 * - Explicit ~Rest~ entries and blank lines become `[time] ~Rest~`.
 * - If word timings are available, word-level output is produced
 *   (`[t1] word1 [t2] word2 ...`).
 * - If no word timings, line-level output (`[time] full text`).
 * - Falls back to entry.time when lineTimes entry is undefined.
 */
export function buildLrcTextFromCanonical(
  entries: CanonicalLrcEntry[],
  lineTimes?: (number | undefined)[],
  wordTimings?: Record<number, (number | undefined)[]>,
): string {
  return entries
    .map((entry) => {
      if (entry.lrcIndex < 0) return ''

      const time = lineTimes?.[entry.canonicalIndex] ?? entry.time
      const lrcIdx = entry.lrcIndex
      const lineWt = wordTimings?.[lrcIdx] ?? entry.wordTimes

      // Word-level output when per-word timestamps are available
      if (lineWt != null && lineWt.length > 0 && entry.words.length > 0) {
        return stampedLrcLine(entry.words, lineWt, time)
      }

      // Line-level output
      if (entry.type === 'rest' || !entry.text.trim()) {
        return `[${formatTimeLrc(time)}] ~Rest~`
      }
      return `[${formatTimeLrc(time)}] ${entry.text}`
    })
    .filter((l) => l !== '')
    .join('\n')
}

// ── Enhanced LRC for music players ─────────────────────────────

/** What {@link buildEnhancedLrc} reads beyond the entries themselves. */
export interface EnhancedLrcOptions {
  /**
   * Word starts the mapper recorded, by LRC line index (rests counted). A
   * line's own inline stamps stand in where the mapper recorded none, the
   * same precedence the other exports use.
   */
  wordTimings?: Record<number, readonly (number | undefined)[]>
  /** Authored word ends, by LRC line index. Only a line's last word is read. */
  wordEndTimings?: Record<number, readonly (number | undefined)[]>
  /**
   * LRC line indices whose authored end is not the end of the singing: the
   * last line of a block that is sung several times but written once.
   */
  sungAgain?: ReadonlySet<number>
  /** Written as a `[ti:]` tag when it has any text. */
  title?: string
}

/**
 * Silence before the next line that earns a bare stamp of its own. Shorter
 * than this, that line takes over soon enough that clearing the screen in
 * between would only flicker.
 */
export const ENHANCED_LRC_LINE_END_MIN_GAP_SEC = 1

/** Seconds as whole hundredths, the resolution the format writes. */
function toHundredths(secs: number): number {
  return Math.round(secs * 100)
}

/** Saved word times are JSON, which turns a missing one into null. */
function isTime(time: number | null | undefined): time is number {
  return typeof time === 'number'
}

function isRestEntry(entry: CanonicalLrcEntry): boolean {
  return entry.type === 'rest' || entry.text.trim() === ''
}

function wordsOf(entry: CanonicalLrcEntry): readonly string[] {
  return entry.words.length > 0
    ? entry.words
    : entry.text.split(/\s+/).filter((w) => w.length > 0)
}

function startsOf(
  entry: CanonicalLrcEntry,
  options: EnhancedLrcOptions,
): readonly (number | undefined)[] | undefined {
  return options.wordTimings?.[entry.lrcIndex] ?? entry.wordTimes
}

/**
 * When the line starts, in hundredths: at its own time, or at its first
 * word's if that is earlier. Never before `previous`, the line ahead of it: a
 * first word that says so is a slip, and the line comes with the next of its
 * words that fits. Its own time is no help then, because the word editor
 * moves a line's words and leaves its stamp.
 */
function lineStartOf(
  entry: CanonicalLrcEntry,
  options: EnhancedLrcOptions,
  previous: number | undefined,
): number {
  const words = (startsOf(entry, options) ?? [])
    .slice(0, wordsOf(entry).length)
    .filter(isTime)
    .map(toHundredths)
  const start = Math.min(toHundredths(entry.time), ...words.slice(0, 1))
  if (previous === undefined) return Math.max(0, start)
  if (start >= previous) return start
  return words.find((time) => time >= previous) ?? previous
}

/**
 * Lines that start together, as a line and its translation do, and the rests
 * after them. Times are in hundredths.
 */
interface SungMoment {
  at: number
  lines: CanonicalLrcEntry[]
  rests: number[]
}

function sungMoments(
  entries: readonly CanonicalLrcEntry[],
  options: EnhancedLrcOptions,
): SungMoment[] {
  const moments: SungMoment[] = []
  let last: SungMoment | undefined
  for (const entry of entries) {
    if (isRestEntry(entry)) {
      last?.rests.push(toHundredths(entry.time))
      continue
    }
    const at = lineStartOf(entry, options, last?.at)
    if (last?.at === at) {
      last.lines.push(entry)
    } else {
      last = { at, lines: [entry], rests: [] }
      moments.push(last)
    }
  }
  return moments
}

/** The latest authored end of lines that start together; none if one is sung again. */
function authoredEndOf(
  lines: readonly CanonicalLrcEntry[],
  options: EnhancedLrcOptions,
): number | undefined {
  if (lines.some((line) => options.sungAgain?.has(line.lrcIndex) === true)) {
    return undefined
  }
  const ends = lines
    .map(
      (line) =>
        options.wordEndTimings?.[line.lrcIndex]?.[wordsOf(line).length - 1],
    )
    .filter(isTime)
  return ends.length > 0 ? toHundredths(Math.max(...ends)) : undefined
}

/**
 * Enhanced (A2) LRC that music players read, from canonical entries.
 *
 * MercuryPitch's own LRC (`buildLrcTextFromCanonical`) writes word stamps in
 * square brackets, rests as the text `~Rest~`, and its word ends in an
 * `x-mp-timing` tag. That file must stay as it is, because it round-trips
 * everything the app knows (REQ-LYR-008), but a player that follows the A2
 * format shows all three as lyrics. This writes the same timings in the
 * form those players read:
 *
 * - `[00:12.00]<00:12.00>Copper <00:12.50>kites`: the line stamp, then an
 *   angle stamp directly before each word that has a time of its own.
 * - `[00:12.00]Copper kites` for a line without word times.
 * - `[00:14.20]` alone where a line is over, so the player clears it: at the
 *   line's authored end or at the rest after it, one per silence. Not while
 *   the line is still being sung, and not when the next one is less than
 *   {@link ENHANCED_LRC_LINE_END_MIN_GAP_SEC} away.
 * - No MercuryPitch-only tags; `[ti:]` only.
 *
 * Line stamps never run backwards, nor do the word stamps inside a line, and
 * a line's stamp is never later than its first word's: an earlier time is
 * moved up to the one before it. A line keeps its own word times where they
 * reach into the next one. Rests the canonical builder invented
 * (`lrcIndex < 0`) are left out, as in every other export.
 *
 * Lyrics nobody has timed come back as plain lines: with a stamp of zero on
 * each, a player would show the last one all song. Nothing sung is ''.
 */
export function buildEnhancedLrc(
  entries: readonly CanonicalLrcEntry[],
  options: EnhancedLrcOptions = {},
): string {
  const written = entries.filter((entry) => entry.lrcIndex >= 0)
  const moments = sungMoments(written, options)
  if (moments.length === 0) return ''

  const isTimed = written.some((entry) =>
    [
      entry.time,
      ...(startsOf(entry, options) ?? []),
      ...(options.wordEndTimings?.[entry.lrcIndex] ?? []),
    ].some((time) => isTime(time) && time > 0),
  )
  if (!isTimed) {
    return written
      .map((entry) => (isRestEntry(entry) ? '' : wordsOf(entry).join(' ')))
      .join('\n')
  }

  const rows: string[] = []
  const title = options.title?.replace(/\s+/g, ' ').trim()
  if (title !== undefined && title !== '') rows.push(`[ti:${title}]`)

  moments.forEach(({ at, lines, rests }, m) => {
    let lastWordAt = at
    for (const line of lines) {
      const starts = startsOf(line, options)
      let wordAt = at
      const body = wordsOf(line)
        .map((word, w) => {
          const start = starts?.[w]
          if (!isTime(start)) return word
          wordAt = Math.max(wordAt, toHundredths(start))
          return `<${formatTimeLrc(wordAt / 100)}>${word}`
        })
        .join(' ')
      rows.push(`[${formatTimeLrc(at / 100)}]${body}`)
      lastWordAt = Math.max(lastWordAt, wordAt)
    }

    const next = m + 1 < moments.length ? moments[m + 1].at : Infinity
    const over = [authoredEndOf(lines, options), ...rests].find(
      (time) =>
        isTime(time) &&
        time > lastWordAt &&
        next - time >= ENHANCED_LRC_LINE_END_MIN_GAP_SEC * 100,
    )
    if (over !== undefined) rows.push(`[${formatTimeLrc(over / 100)}]`)
  })

  return rows.join('\n')
}

/**
 * Plain lyric lines as entries for {@link buildEnhancedLrc}, for a song with
 * no LRC of its own. As in `buildWordLevelLrc`, a line starts with its first
 * timed word. A line with no times comes with the last word before it, which
 * keeps it in place, and a blank line is a rest.
 */
export function enhancedLrcEntriesFromPlainLines(
  lines: readonly string[],
  wordTimings: Record<number, readonly (number | undefined)[]>,
): CanonicalLrcEntry[] {
  let carried = 0
  return lines.map((line, i) => {
    const words = line.split(/\s+/).filter((w) => w.length > 0)
    const starts = wordTimings[i]
    const known = starts?.filter(isTime) ?? []
    const time = known[0] ?? carried
    carried = known[known.length - 1] ?? carried
    // Sparse, like the stores: a word with no time keeps not having one.
    const wordTimes: number[] = []
    starts?.forEach((t, w) => {
      if (isTime(t)) wordTimes[w] = t
    })
    return {
      type: words.length > 0 ? 'line' : 'rest',
      lrcIndex: i,
      canonicalIndex: i,
      time,
      text: words.join(' '),
      words,
      wordTimes: starts === undefined ? undefined : wordTimes,
    }
  })
}
