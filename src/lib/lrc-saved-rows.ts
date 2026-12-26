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
import type { BlockInstancesMap, LyricsBlock, } from '@/features/stem-mixer/types'
import { buildCanonicalEntries } from './canonical-lrc'
import type { LrcLine } from './lyrics-service'
import { parseLrcOffsetTag } from './lyrics-service'

const REST = '~Rest~'
const STAMP_RE = /^\s*\[(\d{1,3}):(\d{2})(?:[.:](\d{2,3}))?\]/
/** A timed line starts with its stamp, as the parser has it: no space before. */
const TIMED_RE = /^\[\d{1,3}:\d{2}(?:[.:]\d{2,3})?\]/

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
    if (!TIMED_RE.test(raw)) {
      out.push(raw)
      continue
    }
    const stamps: { written: string; time: number }[] = []
    let rest = raw
    for (let m = STAMP_RE.exec(rest); m !== null; m = STAMP_RE.exec(rest)) {
      const ms = m[3] === undefined ? 0 : Number(m[3].padEnd(3, '0'))
      stamps.push({
        written: m[0].trim(),
        time: Math.max(0, Number(m[1]) * 60 + Number(m[2]) + ms / 1000 + shift),
      })
      rest = rest.slice(m[0].length)
    }
    const body = rest.trim()
    // What followed the first stamp, which was all the old reading looked at.
    const after = raw.replace(STAMP_RE, '').trim()
    if (stamps.length === 1 && body !== '') out.push(raw)
    else
      for (const { written } of stamps) out.push(`${written} ${body || REST}`)
    stamps.forEach(({ time }, i) => {
      rows.push({
        time,
        text: body || REST,
        old:
          i === 0 && after !== ''
            ? { time, text: after, order: order++ }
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

/** The blocks on the rows their lines stand on now, a rest inside included. */
function moveBlocks(
  data: LyricsData,
  moves: ReturnType<typeof lineMoves>,
): Pick<LyricsData, 'blocks' | 'blockInstances'> {
  const oldRows = buildCanonicalEntries(moves.before)
  const newRows = buildCanonicalEntries(moves.after)
  const rowOf = new Map(newRows.map((row, i) => [row.lrcIndex, i]))
  /** The old row's line, now; a rest the app put in goes by the line after it. */
  const move = (row: number): number | undefined => {
    const line = oldRows[row]?.lrcIndex
    if (line === undefined) return undefined
    if (line >= 0) return rowOf.get(moves.moved.get(line) ?? -1)
    const next = move(row + 1)
    return next === undefined ? undefined : Math.max(0, next - 1)
  }
  const span = (first: number, last: number): [number, number] | null => {
    const from = move(first)
    const to = move(last)
    return from === undefined || to === undefined ? null : [from, to + 1]
  }

  const blocks: LyricsBlock[] = []
  const instances: BlockInstancesMap = {}
  const saved = (data.blockInstances ?? {}) as BlockInstancesMap
  for (const block of (data.blocks ?? []) as LyricsBlock[]) {
    const len = block.lineIndices.length
    const own = span(block.lineIndices[0], block.lineIndices[len - 1])
    if (own === null) continue
    const lineIndices = Array.from(
      { length: own[1] - own[0] },
      (_, i) => own[0] + i,
    )
    blocks.push({ ...block, lineIndices })
    instances[block.id] = (saved[block.id] ?? []).flatMap((inst, i) => {
      // The first is the block's own rows, one by one; the rest are [start, end).
      if (i === 0) return [lineIndices]
      const range = span(inst[0], inst[0] + len - 1)
      return range === null ? [] : [range]
    })
  }
  return { blocks, blockInstances: instances }
}

/**
 * A saved record with its rows written out, or the same object when there was
 * nothing to write out. Every saved version moves by its own text.
 */
export function withRowsWrittenOut<T extends LyricsData>(data: T): T {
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
  if ((data.blocks ?? []).length > 0)
    Object.assign(next, moveBlocks(data, moves))
  return next
}
