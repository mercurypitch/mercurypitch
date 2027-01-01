// ============================================================
// Saved lyrics keep their rows: rests and repeats written out
// ============================================================
//
// Word times are saved by line and repeat blocks by screen row, next to the
// text and not inside it. Two readings of one text that count its rows
// differently would therefore move them to other words. Until December 2026 a
// stamp with nothing after it was dropped, and `[00:10.00][00:40.00]Chorus`
// was one line; now the first is a rest and the second is two lines.
//
// So a text is saved with nothing left to interpret: `~Rest~` after an empty
// stamp, and a line for every stamp. Every version of the app counts the same
// rows in that. A record saved before is moved over once, on loading, its
// word times and blocks with it.

import type { LyricsData } from '@/db/services/lyrics-db-service'
import { buildCanonicalEntries } from './canonical-lrc'
import type { LrcLine } from './lyrics-service'
import { parseLrcOffsetTag, readTimedLine, shiftInlineLrcTimestamps, } from './lyrics-service'

const REST = '~Rest~'

/** What a move needs of the mixer's LyricsBlock, and where its passes stand. */
interface BlockRows {
  id: string
  lineIndices: number[]
}
type PassesOf = Record<string, number[][]>

interface WrittenRow {
  time: number
  text: string
  /** The row's line among the ones the old reading kept, or null for none. */
  old: { time: number; text: string; order: number } | null
}

interface WrittenOut {
  text: string
  rows: WrittenRow[]
}

function writeOut(text: string): WrittenOut {
  const shift = parseLrcOffsetTag(text)
  const rows: WrittenRow[] = []
  const out: string[] = []
  let order = 0
  for (const raw of text.split('\n')) {
    const stamped = readTimedLine(raw)
    if (stamped.length === 0) {
      out.push(raw)
      continue
    }
    if (stamped.length === 1 && stamped[0].body !== '') out.push(raw)
    else
      for (const { stamp, body } of stamped)
        out.push(`${stamp.trim()} ${body || REST}`)
    // What followed the first stamp, which was all the old reading looked at.
    const after = raw.slice(stamped[0].stamp.length).trim()
    stamped.forEach((row, i) => {
      const time = Math.max(0, row.time + shift)
      rows.push({
        time,
        text: shiftInlineLrcTimestamps(row.body, shift) || REST,
        old:
          i === 0 && after !== ''
            ? {
                time,
                text: shiftInlineLrcTimestamps(after, shift),
                order: order++,
              }
            : null,
      })
    })
  }
  return { text: out.join('\n'), rows }
}

/** The text with `~Rest~` after an empty stamp and one line for every stamp. */
export function writeOutRows(text: string): string {
  return writeOut(text).text
}

const lineOf = ({ time, text }: LrcLine): LrcLine => ({ time, text })

/** From a line's number in the old reading to its number in the new one. */
function lineMoves(rows: readonly WrittenRow[]): {
  moved: Map<number, number>
  before: LrcLine[]
  after: LrcLine[]
} {
  const after = [...rows].sort((a, b) => a.time - b.time)
  const before = rows
    .flatMap((row) => (row.old === null ? [] : [{ row, old: row.old }]))
    .sort((a, b) => a.old.time - b.old.time)
  const moved = new Map<number, number>()
  before.forEach(({ row }, i) => moved.set(i, after.indexOf(row)))
  return {
    moved,
    before: before.map(({ old }) => lineOf(old)),
    after: after.map(lineOf),
  }
}

function moveKeys<T>(
  map: Record<number, T> | undefined,
  moved: ReadonlyMap<number, number>,
): Record<number, T> | undefined {
  if (map === undefined) return undefined
  const out: Record<number, T> = {}
  for (const [key, value] of Object.entries(map)) {
    const to = moved.get(Number(key))
    if (to !== undefined) out[to] = value
  }
  return out
}

/** From a row on the screen in the old reading to its row in the new one. */
function rowMoves(moves: ReturnType<typeof lineMoves>): {
  rowAfter: (row: number) => number | undefined
  count: number
} {
  const oldRows = buildCanonicalEntries(moves.before)
  const newRows = buildCanonicalEntries(moves.after)
  const rowOf = new Map(newRows.map((row, i) => [row.lrcIndex, i]))
  /** A rest the app put in goes by the line after it. */
  const rowAfter = (row: number): number | undefined => {
    const line = oldRows[row]?.lrcIndex
    if (line === undefined) return undefined
    if (line >= 0) return rowOf.get(moves.moved.get(line) ?? -1)
    const next = rowAfter(row + 1)
    return next === undefined ? undefined : Math.max(0, next - 1)
  }
  return { rowAfter, count: newRows.length }
}

/** The same for a saved text and what `withRowsWrittenOut` makes of it. */
export function rowsWrittenOut(text: string): ReturnType<typeof rowMoves> {
  return rowMoves(lineMoves(writeOut(text).rows))
}

/**
 * The blocks with every pass on the rows `span` gives for its first and last
 * one, as [start, end). A block that has none any more is left out.
 */
export function moveBlockRows<B extends BlockRows>(
  blocks: readonly B[],
  saved: PassesOf,
  span: (first: number, last: number) => [number, number] | null,
): { blocks: B[]; blockInstances: PassesOf } {
  const moved: B[] = []
  const blockInstances: PassesOf = {}
  for (const block of blocks) {
    const len = block.lineIndices.length
    const own = span(block.lineIndices[0], block.lineIndices[len - 1])
    if (own === null) continue
    const lineIndices = Array.from(
      { length: own[1] - own[0] },
      (_, i) => own[0] + i,
    )
    moved.push({ ...block, lineIndices })
    blockInstances[block.id] = (saved[block.id] ?? []).flatMap((inst, i) => {
      // The first is the block's own rows, one by one; the rest are [start, end).
      if (i === 0) return [lineIndices]
      const range = span(inst[0], inst[0] + len - 1)
      return range === null ? [] : [range]
    })
  }
  return { blocks: moved, blockInstances }
}

/**
 * A saved record with its rows written out, or the same object when there was
 * nothing to write out. Every saved version moves by its own text.
 */
export function withRowsWrittenOut<
  T extends Pick<LyricsData, 'text' | 'format'> & Partial<LyricsData>,
>(data: T): T {
  const versions = data.versions?.map((version) => {
    const written = writeOut(version.text)
    if (written.text === version.text) return version
    const { moved } = lineMoves(written.rows)
    return {
      ...version,
      text: written.text,
      wordTimings: moveKeys(version.wordTimings, moved),
      wordEndTimings: moveKeys(version.wordEndTimings, moved),
      wordSweepTimings: moveKeys(version.wordSweepTimings, moved),
    }
  })
  const written = data.format === 'lrc' ? writeOut(data.text) : null
  const changed = written !== null && written.text !== data.text
  if (!changed && versions?.some((v, i) => v !== data.versions?.[i]) !== true)
    return data

  const next: T = { ...data, ...(versions === undefined ? {} : { versions }) }
  if (!changed) return next
  const moves = lineMoves(written.rows)
  next.text = written.text
  if (data.wordTimings !== undefined)
    next.wordTimings = moveKeys(data.wordTimings, moves.moved)
  if ((data.blocks ?? []).length > 0) {
    const { rowAfter } = rowMoves(moves)
    Object.assign(
      next,
      moveBlockRows(
        data.blocks as BlockRows[],
        (data.blockInstances ?? {}) as PassesOf,
        (first, last) => {
          const from = rowAfter(first)
          const to = rowAfter(last)
          return from === undefined || to === undefined ? null : [from, to + 1]
        },
      ),
    )
  }
  return next
}
