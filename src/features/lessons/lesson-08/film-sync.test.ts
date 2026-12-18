// ============================================================
// Lesson 8's film files: the page's copies match the lesson's sources
// ============================================================
//
// Lesson 8's film, 9:42 (582.08 s, master film-final-60), is made but not
// uploaded, so kit/films.ts has no entry for it yet and the page shows no
// Watch section. Its captions and chapters are here already: assets/ holds
// the copies the page will bundle once the film plays, and the lesson's
// captions/ folder in docs/plans keeps the same files, cut from the film.
// A re-cut that re-times the film changes both copies in the same commit,
// so the two may never drift apart.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const ASSETS = resolve(process.cwd(), 'src/features/lessons/lesson-08/assets')
const SOURCES = resolve(
  process.cwd(),
  'docs/plans/find-your-pitch/lessons/08-beat-tempo-backbeat/captions',
)

const read = (dir: string, name: string): string =>
  readFileSync(resolve(dir, name), 'utf8')

/** The film's twelve chapters, 00:00 to 09:24, each at a scene cut in the master. */
const CHAPTERS = [
  ['Move the claps', 0],
  ['From Lesson 6', 71.54],
  ['Where is the beat?', 86.42],
  ['How fast is the beat?', 119.82],
  ['Why count to four?', 141.59],
  ['What makes a backbeat?', 189.27],
  ['So is rhythm just speed?', 257.29],
  ['Sing it: clap the backbeat', 341.54],
  ['Your turn', 369.68],
  ['Quick check', 497.79],
  ['Practise it', 538.09],
  ['Next time', 564.49],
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

describe("Lesson 8's film files", () => {
  it('keeps the captions the lesson sources hold, byte for byte', () => {
    expect(read(ASSETS, 'lesson-08.en.vtt')).toBe(
      read(SOURCES, 'lesson-08.en.vtt'),
    )
  })

  it('keeps the same chapters', () => {
    expect(JSON.parse(read(ASSETS, 'chapters.json'))).toEqual(
      JSON.parse(read(SOURCES, 'chapters.json')),
    )
  })

  it('holds the twelve chapters, from "Move the claps" to "Next time"', () => {
    const chapters = JSON.parse(read(ASSETS, 'chapters.json')) as {
      title: string
      start: number
    }[]
    expect(chapters.map((c) => [c.title, c.start])).toEqual(CHAPTERS)
  })

  it('holds the film’s 133 captions', () => {
    expect(cueTimes(read(ASSETS, 'lesson-08.en.vtt'))).toHaveLength(133)
  })

  it('labels each turn with the hosts’ names, as the transcript reads them', () => {
    const labels = read(ASSETS, 'lesson-08.en.vtt').match(/^[A-Z][A-Z ]*:/gm)
    expect(labels?.length ?? 0).toBeGreaterThan(0)
    expect(labels?.every((l) => l === 'MERC:' || l === 'TAVI:')).toBe(true)
  })

  it('names the hosts in its sounds too, never by colour', () => {
    const vtt = read(ASSETS, 'lesson-08.en.vtt')
    expect(vtt).toMatch(/^\[Merc /m)
    expect(vtt).toMatch(/^\[Tavi /m)
    expect(vtt).not.toMatch(/\b(?:blue|orange) Merc\b/i)
  })

  it('keeps every caption within two lines of 42 characters, on screen for at least 5/6 s, in order', () => {
    const vtt = read(ASSETS, 'lesson-08.en.vtt')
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

  it('ends its last caption inside the 9:42 film', () => {
    const last = Math.max(
      ...cueTimes(read(ASSETS, 'lesson-08.en.vtt')).map(([, b]) => b),
    )
    expect(last).toBeGreaterThan(570)
    expect(last).toBeLessThanOrEqual(582.08)
  })
})
