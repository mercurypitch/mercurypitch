// ============================================================
// Party scoreboard list — places, pages, sizes and the lines of numbers
// ============================================================

import { describe, expect, it } from 'vitest'
import type { PublicSinger } from '../src/protocol'
import { mainHtml, pagesHtml, rowsHtml } from './board-html'
import { bubbleSizes, pagesOf, PODIUM, rankAll, TALL_PAGE, tallyLine, totalsLine, WIDE_PAGE, } from './board-list'

const singer = (
  n: number,
  score: number | null,
  more: Partial<PublicSinger> = {},
): PublicSinger => ({
  guestId: `g${n}`,
  name: `Singer ${n}`,
  songs: 2,
  cheers: 3,
  score,
  itemId: `i${n}`,
  title: `Song ${n}`,
  ...more,
})
const singers = (...scores: (number | null)[]): PublicSinger[] =>
  scores.map((score, n) => singer(n + 1, score))
const placesOf = (...scores: (number | null)[]): (number | null)[] =>
  rankAll(singers(...scores)).map(({ place }) => place)

describe('who stands where', () => {
  it('equal percentages share a place, and the next one counts them all', () => {
    expect(placesOf(96, 84, 84, 79)).toEqual([1, 2, 2, 4])
    expect(placesOf(84, 84, 84)).toEqual([1, 1, 1])
  })

  it('a singer without a percentage has no place, and 0% has one', () => {
    expect(placesOf(70, 0, null, null)).toEqual([1, 2, null, null])
  })
})

describe('the pages of the list', () => {
  const lengths = (all: number, room = WIDE_PAGE): number[] =>
    pagesOf(rankAll(singers(...Array(all).fill(50))).slice(PODIUM), room).map(
      (page) => page.length,
    )

  it('up to twelve singers stand on one page', () => {
    expect(lengths(5)).toEqual([2])
    expect(lengths(8)).toEqual([5])
    expect(lengths(12)).toEqual([9])
  })

  it('more than twelve get pages of about the same length', () => {
    expect(lengths(13)).toEqual([5, 5])
    expect(lengths(15)).toEqual([6, 6])
    expect(lengths(20)).toEqual([6, 6, 5])
  })

  it('a phone held upright has room for six', () => {
    expect(lengths(9, TALL_PAGE)).toEqual([6])
    expect(lengths(12, TALL_PAGE)).toEqual([5, 4])
  })

  it('nobody is left out, and nobody is there twice', () => {
    const rows = Array.from({ length: 17 }, (_, n) => n)
    const pages = pagesOf(rows, WIDE_PAGE)
    expect(pages.reduce((all, page) => all.concat(page), [])).toEqual(rows)
  })

  it('the one that shows is lit, and a single page has no number', () => {
    expect(pagesHtml(1, 0)).toBe('')
    expect(pagesHtml(3, 1)).toBe(
      '<span>1/3</span><span class="is-on">2/3</span><span>3/3</span>',
    )
  })
})

describe('the bubbles', () => {
  it('are large for few singers and smaller for many', () => {
    const three = bubbleSizes(3, 0, false)
    const eight = bubbleSizes(8, 5, false)
    const twelve = bubbleSizes(12, 9, false)
    expect(three.first).toBeGreaterThan(eight.first)
    expect(three.others).toBeGreaterThan(eight.others)
    expect(eight.row).toBeGreaterThan(twelve.row)
  })
})

describe('the lines of numbers', () => {
  /** A number never stands at the end of a line, away from its word. */
  const plain = (line: string): string => line.replace(/\u00a0/g, ' ')

  it('count songs and cheers, and say nothing about no cheers', () => {
    const one = singer(1, 50, { songs: 1, cheers: 0 })
    const more = singer(1, 50, { songs: 3, cheers: 1 })
    expect(plain(tallyLine(one))).toBe('1 song')
    expect(plain(tallyLine(more))).toBe('3 songs · 1 cheer')
    expect(plain(totalsLine(singers(90, 80)))).toBe(
      '2 singers · 4 songs · 6 cheers',
    )
  })
})

describe('what stands on the page', () => {
  const sizes = bubbleSizes(8, 5, false)

  it('a singer without a percentage is "Not scored", never 0%', () => {
    const [ranked] = rankAll([singer(1, null)])
    const html = rowsHtml([ranked], sizes)
    expect(html).toContain('Not scored')
    expect(html).not.toContain('0%</div>')
    expect(html).not.toContain('board-bar')
  })

  it('the first three get medals, a tie the same one, and no percentage none', () => {
    const medals = (...scores: (number | null)[]): string[] =>
      mainHtml(rankAll(singers(...scores)), sizes).match(
        /<svg class="board-medal"|>\d<\/text>/g,
      ) ?? []
    const svg = '<svg class="board-medal"'
    expect(medals(90, 80, 70)).toEqual([
      ...[svg, '>1</text>'],
      ...[svg, '>2</text>'],
      ...[svg, '>3</text>'],
    ])
    expect(medals(90, 80, 80)).toEqual([
      ...[svg, '>1</text>'],
      ...[svg, '>2</text>'],
      ...[svg, '>2</text>'],
    ])
    expect(medals(90, null)).toEqual([svg, '>1</text>'])
  })

  it('names and titles are text, whatever a guest types', () => {
    const typed = singer(1, 50, { name: '<b>Ivo</b>', title: '<img src=x>' })
    const ranked = rankAll([typed])
    for (const html of [mainHtml(ranked, sizes), rowsHtml(ranked, sizes)]) {
      expect(html).toContain('&lt;b&gt;Ivo&lt;/b&gt;')
      expect(html).not.toContain('<b>Ivo')
      expect(html).not.toContain('<img')
    }
  })
})
