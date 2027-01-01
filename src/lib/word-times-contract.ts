// ============================================================
// Word times contract — the lyrics a separation job carries, and the times it brings back
// ============================================================
//
// A song sent to the studio may take its lyrics along. The separation worker
// (runpod/word_times.py) then finds, on the voice it has just made, when each
// word is sung. This file is the shape of both, for the app, the site's
// worker (runpod-bridge.ts) and their tests.
//
// The lyrics go as lines of words, in the multipart field `lyrics_lines`, and
// are in the job's input only: nothing stores or logs them. The answer holds
// numbers, never a word, in the order of the lines and words sent.
//
// Lyrics of another shape or over a limit are left out of the job, and times
// that do not read as times are no times: either way the singer gets the
// separated song, with its lyrics timed the way they were before.
//
// Pure and import-free. Tests: src/tests/word-times-contract.test.ts

/** A song's sung lines, each as its words. */
export type LyricsLines = readonly (readonly string[])[]

export const LYRICS_FIELD = 'lyrics_lines'

/** The worker's own limits (MAX_LINES and the rest in runpod/word_times.py). */
export const MAX_LYRICS_LINES = 1_000
export const MAX_LYRICS_WORDS = 5_000
export const MAX_WORD_LENGTH = 80
/** As bytes of JSON: a job's input has about 10 MB, and the song takes most of it. */
export const MAX_LYRICS_BYTES = 60_000

/** One line, timed. */
export interface WordTimesLine {
  /** When each word starts and ends, in seconds. */
  readonly s: readonly number[]
  readonly e: readonly number[]
  /** How well the singing fits the line, 0 to 1. */
  readonly score: number
  /** False when it fits badly: often the line is not what is sung. */
  readonly sure: boolean
}

/** Whether `lines` are lyrics a job can carry. */
export function areLyricsLines(lines: unknown): lines is LyricsLines {
  if (!Array.isArray(lines) || lines.length > MAX_LYRICS_LINES) return false
  let words = 0
  for (const line of lines as readonly unknown[]) {
    if (!Array.isArray(line)) return false
    words += line.length
    const fine = (line as readonly unknown[]).every(
      (word) =>
        typeof word === 'string' &&
        word.length > 0 &&
        word.length <= MAX_WORD_LENGTH,
    )
    if (!fine || words > MAX_LYRICS_WORDS) return false
  }
  if (words === 0) return false
  const bytes = new TextEncoder().encode(JSON.stringify(lines)).length
  return bytes <= MAX_LYRICS_BYTES
}

/** The lyrics in a form's field, or undefined when there are none to use. */
export function parseLyricsLines(field: unknown): LyricsLines | undefined {
  if (typeof field !== 'string' || field === '') return undefined
  try {
    const lines: unknown = JSON.parse(field)
    return areLyricsLines(lines) ? lines : undefined
  } catch {
    return undefined
  }
}

/**
 * The song's words in an upload's form, which the worker times on the voice it
 * makes. Only the job's input ever holds them. Lyrics that cannot be used are
 * left out rather than refused, and so are a second pass's: it has no voice.
 *
 * @param sourceStem what the job separates: the song itself ('original', or
 *   not said), or a stem of an earlier job
 */
export function lyricsForStem(
  form: FormData,
  sourceStem: string | undefined,
): LyricsLines | undefined {
  return sourceStem === undefined || sourceStem === 'original'
    ? parseLyricsLines(form.get(LYRICS_FIELD))
    : undefined
}

const isTime = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

function timedLine(value: unknown): WordTimesLine | null {
  if (typeof value !== 'object' || value === null) return null
  const { s, e, score, sure } = value as Record<string, unknown>
  if (!Array.isArray(s) || !Array.isArray(e) || s.length !== e.length) {
    return null
  }
  if (!s.every(isTime) || !e.every(isTime)) return null
  if (!isTime(score) || typeof sure !== 'boolean') return null
  return { s, e, score, sure }
}

/**
 * The timed lines in a job's `word_times`, and nothing else of it. Undefined
 * when the worker sent none, could not time the song, or any line is broken.
 */
export function readWordTimes(value: unknown): WordTimesLine[] | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { lines } = value as { lines?: unknown }
  if (!Array.isArray(lines) || lines.length === 0) return undefined
  const timed = (lines as readonly unknown[]).map(timedLine)
  return timed.some((line) => line === null)
    ? undefined
    : (timed as WordTimesLine[])
}
