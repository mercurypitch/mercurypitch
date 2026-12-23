// ============================================================
// Lesson 9's film files: the page's copies match the lesson's sources
// ============================================================
//
// Lesson 9's film, 7:44 (464.34 s, master film-no-care-final-60, its version
// 2), plays from R2 (film.ts). assets/ holds the captions and chapters the page bundles,
// and the lesson's captions/ folder in docs/plans keeps the same files, cut
// from the film. A re-cut that re-times the film changes both copies in the
// same commit, so the two may never drift apart.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const ASSETS = resolve(process.cwd(), 'src/features/lessons/lesson-09/assets')
const SOURCES = resolve(
  process.cwd(),
  'docs/plans/find-your-pitch/lessons/09-landing-a-leap/captions',
)

const read = (dir: string, name: string): string =>
  readFileSync(resolve(dir, name), 'utf8')

/** The film's eleven chapters, 00:00 to 07:26, each at a scene cut in the master. */
const CHAPTERS = [
  ['Just jump and hope?', 0],
  ['From Lesson 6', 59.66],
  ['Why is a leap harder than a step?', 76.39],
  ['How do I aim a leap?', 109.96],
  ["What's between do and so?", 172.73],
  ['Which leap should I try first?', 247.81],
  ['Sing it: the ladder', 295.55],
  ['Your turn', 344.96],
  ['Quick check', 376.55],
  ['Practise the ladder', 424.25],
  ['Next time', 446.3],
]

/** Every caption's start and end, in seconds. */
function cueTimes(vtt: string): [number, number][] {
  const s = (h: string, m: string, x: string): number =>
    Number(h) * 3600 + Number(m) * 60 + Number(x)
  return [
    ...vtt.matchAll(
      /^(\d\d):(\d\d):(\d\d\.\d{3}) --> (\d\d):(\d\d):(\d\d\.\d{3})$/gm,
    ),
  ].map((m) => [s(m[1], m[2], m[3]), s(m[4], m[5], m[6])])
}

describe("Lesson 9's film files", () => {
  it('keeps the captions the lesson sources hold, byte for byte', () => {
    expect(read(ASSETS, 'lesson-09.en.vtt')).toBe(
      read(SOURCES, 'lesson-09.en.vtt'),
    )
  })

  it('keeps the same chapters', () => {
    expect(JSON.parse(read(ASSETS, 'chapters.json'))).toEqual(
      JSON.parse(read(SOURCES, 'chapters.json')),
    )
  })

  it('holds the eleven chapters, from "Just jump and hope?" to "Next time"', () => {
    const chapters = JSON.parse(read(ASSETS, 'chapters.json')) as {
      title: string
      start: number
    }[]
    expect(chapters.map((c) => [c.title, c.start])).toEqual(CHAPTERS)
  })

  it('holds the film’s 118 captions', () => {
    expect(cueTimes(read(ASSETS, 'lesson-09.en.vtt'))).toHaveLength(118)
  })

  it('labels each turn with the hosts’ names, as the transcript reads them', () => {
    const labels = read(ASSETS, 'lesson-09.en.vtt').match(/^[A-Z][A-Z ]*:/gm)
    expect(labels?.length ?? 0).toBeGreaterThan(0)
    expect(labels?.every((l) => l === 'MERC:' || l === 'TAVI:')).toBe(true)
  })

  it('names the hosts in its sounds too, never by colour', () => {
    const vtt = read(ASSETS, 'lesson-09.en.vtt')
    expect(vtt).toMatch(/^\[Merc /m)
    expect(vtt).toMatch(/^\[Tavi /m)
    expect(vtt).not.toMatch(/\b(?:blue|orange) Merc\b/i)
  })

  it('keeps every caption within two lines of 42 characters, on screen for at least 5/6 s, in order', () => {
    const vtt = read(ASSETS, 'lesson-09.en.vtt')
    const blocks = vtt.trim().split('\n\n').slice(1)
    for (const block of blocks) {
      const lines = block.split('\n').slice(1)
      expect(lines.length, block).toBeGreaterThan(0)
      expect(lines.length, block).toBeLessThanOrEqual(2)
      for (const line of lines)
        expect(line.length, line).toBeLessThanOrEqual(42)
    }
    const times = cueTimes(vtt)
    expect(times).toHaveLength(blocks.length)
    times.forEach(([a, b], i) => {
      expect(b - a, `cue at ${a}`).toBeGreaterThanOrEqual(5 / 6 - 0.001)
      if (i > 0) expect(a, `cue at ${a}`).toBeGreaterThan(times[i - 1][1])
    })
  })

  it('ends its last caption inside the 7:44 film', () => {
    const last = Math.max(
      ...cueTimes(read(ASSETS, 'lesson-09.en.vtt')).map(([, b]) => b),
    )
    expect(last).toBeGreaterThan(455)
    expect(last).toBeLessThanOrEqual(464.34)
  })
})
