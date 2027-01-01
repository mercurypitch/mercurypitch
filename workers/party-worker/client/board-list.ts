// ============================================================
// Party scoreboard list — who stands where, on which page, and how large
// ============================================================
//
// The room sends everybody in order (src/scoreboard.ts). The first three get
// large bubbles, the others a row each. Up to twelve fit on one page; a longer
// list turns its pages by itself.

import type { PublicSinger } from '../src/protocol'
import { cheersLine } from '../src/set-list'

/** The first ones, with large bubbles. */
export const PODIUM = 3

export interface Ranked {
  singer: PublicSinger
  /** Equal percentages share a place. Null without a percentage. */
  place: number | null
}

export function rankAll(singers: readonly PublicSinger[]): Ranked[] {
  const ranked: Ranked[] = []
  singers.forEach((singer, n) => {
    const before = ranked[n - 1]
    let place: number | null = null
    if (singer.score !== null) {
      const isTie = before !== undefined && before.singer.score === singer.score
      place = isTie ? before.place : n + 1
    }
    ranked.push({ singer, place })
  })
  return ranked
}

/** How many rows a page has: so many if that is all of them, and if not, fewer
 * and larger ones. */
export interface PageRoom {
  all: number
  some: number
}
export const WIDE_PAGE: PageRoom = { all: 9, some: 6 }
/** Held upright, a phone has less room. */
export const TALL_PAGE: PageRoom = { all: 6, some: 6 }

/** Pages of about the same length: 17 rows are 6, 6 and 5. */
export function pagesOf<T>(rows: readonly T[], room: PageRoom): T[][] {
  const count = rows.length <= room.all ? 1 : Math.ceil(rows.length / room.some)
  const pages: T[][] = []
  let from = 0
  for (let page = 0; page < count; page += 1) {
    const size = Math.ceil((rows.length - from) / (count - page))
    pages.push(rows.slice(from, from + size))
    from += size
  }
  return pages
}

/** How wide the bubbles are, in the scoreboard's own pixels (board.ts). */
export interface BubbleSizes {
  first: number
  others: number
  row: number
}

export function bubbleSizes(
  singers: number,
  rows: number,
  isTall: boolean,
): BubbleSizes {
  const isFew = singers <= PODIUM
  if (isTall) return { first: 92, others: isFew ? 84 : 64, row: 30 }
  if (isFew) return { first: 256, others: 192, row: 0 }
  return { first: 186, others: 114, row: rows <= 5 ? 58 : 48 }
}

const many = (count: number, one: string): string =>
  `${count}\u00a0${one}${count === 1 ? '' : 's'}`

const line = (parts: readonly string[]): string =>
  parts.filter((part) => part !== '').join(' \u00b7 ')

const sum = (counts: readonly number[]): number =>
  counts.reduce((all, count) => all + count, 0)

const cheered = (cheers: number): string =>
  cheers === 0 ? '' : cheersLine(cheers)

/** "3 songs · 12 cheers". Nobody reads that they got none. */
export const tallyLine = ({ songs, cheers }: PublicSinger): string =>
  line([many(songs, 'song'), cheered(cheers)])

/** "8 singers · 21 songs · 64 cheers" */
export const totalsLine = (singers: readonly PublicSinger[]): string =>
  line([
    many(singers.length, 'singer'),
    many(sum(singers.map(({ songs }) => songs)), 'song'),
    cheered(sum(singers.map(({ cheers }) => cheers))),
  ])
