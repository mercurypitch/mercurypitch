// ============================================================
// Party TV queue words — names and songs that fit their place
// ============================================================
//
// How wide a word is comes from a canvas, and not from the page: asking the
// page costs a TV a round of layout each time.

import { createCanvasMeasurer } from './lyrics-fit'

/** How wide a text is in letters one unit high. */
export type Measure = (text: string) => number

const AT = 100

/** In a typeface of this weight. `track`: the letters' spacing, in letters'
 * heights. */
export function createMeasure(
  family: string,
  weight: number,
  track = 0,
): Measure {
  const measure = createCanvasMeasurer(family)
  const known: Record<string, number | undefined> = {}
  return (text) => {
    const before = known[text]
    if (before !== undefined) return before
    const wide = measure(text, AT, weight) / AT + text.length * track
    known[text] = wide
    return wide
  }
}

export interface Fitted {
  lines: string[]
  size: number
  /** The widest line. */
  wide: number
}

const DOTS = '\u2026'
const widest = (lines: readonly string[], size: number, of: Measure): number =>
  Math.max(...lines.map((line) => of(line) * size))
const withDots = (text: string): string =>
  `${text.replace(/[\s,.;:(&-]+$/, '')}${DOTS}`

/** As many letters as fit, and three dots. */
function cutLetters(text: string, room: number, of: Measure): string {
  if (of(text) <= room) return text
  let n = text.length - 1
  while (n > 1 && of(withDots(text.slice(0, n))) > room) n -= 1
  return withDots(text.slice(0, n))
}

/** As many whole words as fit, unless that leaves half of the room empty. */
function cutWords(text: string, room: number, of: Measure): string {
  if (of(text) <= room) return text
  const words = text.split(' ')
  for (let n = words.length - 1; n > 0; n -= 1) {
    const shorter = withDots(words.slice(0, n).join(' '))
    if (of(shorter) > room) continue
    return of(shorter) > room / 2 ? shorter : cutLetters(text, room, of)
  }
  return cutLetters(text, room, of)
}

/** As much of it as fits in a line, and the rest. */
function split(text: string, room: number, of: Measure): [string, string] {
  const words = text.split(' ')
  let n = 1
  while (n < words.length && of(words.slice(0, n + 1).join(' ')) <= room) n += 1
  return [words.slice(0, n).join(' '), words.slice(n).join(' ')]
}

/** A name gives a little first, then takes two lines where it may, and ends in
 * three dots: how large people are written says how soon they sing. */
export function fitName(
  text: string,
  {
    size,
    most,
    least = 0.88,
    two,
  }: {
    size: number
    most: number
    least?: number
    two?: { size: number }
  },
  of: Measure,
): Fitted {
  const give = Math.min(1, most / Math.max(1, of(text) * size))
  if (give >= least)
    return { lines: [text], size: size * give, wide: of(text) * size * give }
  if (two !== undefined && text.trim().indexOf(' ') > 0) {
    const room = most / two.size
    const [first, second] = split(text, room, of)
    const lines = [first, second].map((line) => cutLetters(line, room, of))
    return { lines, size: two.size, wide: widest(lines, two.size, of) }
  }
  const smaller = size * least
  const lines = [cutLetters(text, most / smaller, of)]
  return { lines, size: smaller, wide: widest(lines, smaller, of) }
}

/** No song's title gets smaller than this to show a word more. */
const LEAST_SONG = 24

/** A song's title in one line or two, and three dots after the last whole word
 * that fits. */
export function fitSong(
  text: string,
  { size, most, rows = 1 }: { size: number; most: number; rows?: 1 | 2 },
  of: Measure,
): Fitted {
  const smaller = Math.max(Math.min(size, LEAST_SONG), size * 0.9)
  const at =
    of(text) * size > most && of(text) * smaller <= most ? smaller : size
  const room = most / at
  let lines = [text]
  if (of(text) > room && rows === 2) {
    const [first, second] = split(text, room, of)
    lines = [cutLetters(first, room, of), cutWords(second, room, of)]
  } else if (of(text) > room) lines = [cutWords(text, room, of)]
  lines = lines.filter((line) => line !== '')
  return { lines, size: at, wide: widest(lines, at, of) }
}
