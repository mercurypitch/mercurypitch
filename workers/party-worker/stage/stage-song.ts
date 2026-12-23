// ============================================================
// Party stage song — a song's lyrics and notes as the TV's stage takes them
// ============================================================
//
// The build turns the example songs into these, and a phone will turn a
// guest's own song into one before it goes to the TV.

import type { JamSongNote, LyricsLineTiming } from '@/lib/jam/types'
import type { GlanceLine } from '@/lib/lyric-glance'
import type { TimedLyricLine } from '@/lib/lyric-line-at'
import { lyricWindowScript } from '@/lib/lyric-window-script'
import { tvStageSong } from '@/lib/tv-stage/feed'
import type { TvStageSong } from '@/lib/tv-stage/protocol'

export interface StageSongSource {
  readonly title: string
  /** Seconds. */
  readonly duration: number
  readonly lines: readonly LyricsLineTiming[]
  readonly notes: readonly JamSongNote[]
  /** The pitches the notes were drawn from, where the song has them. */
  readonly fine?: readonly JamSongNote[]
}

/** A pitch the artist held, too short to draw: start, end (seconds), midi. */
export type FinePitch = readonly [number, number, number]

/** The app's stage song, and what the voice judge listens for besides its
 * notes. A drawn note covers the short pitches the artist passed through on
 * it, and a singer who follows the artist lands on those. */
export type PartyStageSong = TvStageSong & {
  readonly fine?: readonly FinePitch[]
}

/** With this long until the next line, the sung one makes room for it. */
const REST_SEC = 5
/** How long a last word with no marked end is held. */
const LAST_WORD_SEC = 1.5

/** When the line has been sung, or null for one not timed word by word. */
function sungEnd(line: LyricsLineTiming): number | null {
  const starts = line.wordStartsSec
  if (starts === undefined || starts.length === 0) return null
  const last = starts.length - 1
  return line.wordEndsSec?.[last] ?? starts[last] + LAST_WORD_SEC
}

/**
 * Lines numbered as the stage reads them. A long wait after a line becomes a
 * rest, a number with no words, so the stage shows the line to come instead
 * of the one that is over.
 */
function numbered(lines: readonly LyricsLineTiming[]): {
  readonly lines: Map<number, GlanceLine>
  readonly timed: TimedLyricLine[]
} {
  const words = new Map<number, GlanceLine>()
  const timed: TimedLyricLine[] = []
  let index = 0
  lines.forEach((line, at) => {
    const next = lines[at + 1] as LyricsLineTiming | undefined
    const end = sungEnd(line)
    const rests =
      end !== null && next !== undefined && next.startSec - end >= REST_SEC
    const endTime = rests ? end : (line.endSec ?? next?.startSec)
    words.set(index, {
      words: line.words ?? line.text.split(' '),
      time: line.startSec,
      ...(endTime === undefined ? {} : { endTime }),
      wordTimes: line.wordStartsSec,
      wordEndTimes: line.wordEndsSec?.map((word) => word ?? undefined) as
        | number[]
        | undefined,
    })
    timed.push({ time: line.startSec, canonicalIndex: index })
    index += 1
    if (rests) {
      timed.push({ time: end, canonicalIndex: index })
      index += 1
    }
  })
  return { lines: words, timed }
}

const hundredths = (seconds: number): number => Math.round(seconds * 100) / 100

export function stageSong(source: StageSongSource): PartyStageSong {
  const { title, duration, notes, fine = [] } = source
  const { lines, timed } = numbered(source.lines)
  const script = lyricWindowScript({
    title,
    duration,
    lines,
    timed,
    untimedCount: 0,
  })
  const song = tvStageSong({ title, duration, notes, lyrics: script.segments })
  if (fine.length === 0) return song
  return {
    ...song,
    fine: fine.map(({ startSec, endSec, midi }) => [
      hundredths(startSec),
      hundredths(endSec),
      midi,
    ]),
  }
}

/** The fine pitches of a song that came over the network, or none. */
export function finePitchesOf(message: unknown): readonly FinePitch[] {
  const fine = (message as { fine?: unknown } | null)?.fine
  if (!Array.isArray(fine)) return []
  return fine.filter(
    (each): each is FinePitch =>
      Array.isArray(each) &&
      each.length === 3 &&
      each.every((value) => typeof value === 'number' && isFinite(value)),
  )
}
