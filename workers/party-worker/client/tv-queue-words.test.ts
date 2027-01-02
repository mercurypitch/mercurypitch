// ============================================================
// Party TV queue words — long names and titles in a short place
// ============================================================

import { describe, expect, it } from 'vitest'
import { fitName, fitSong } from './tv-queue-words'

/** Every letter is half as wide as it is high. */
const of = (text: string): number => text.length * 0.5
const room = { size: 40, most: 200 }

describe('a name', () => {
  it('stays as large as its place where it fits', () => {
    expect(fitName('Jack', room, of)).toEqual({
      lines: ['Jack'],
      size: 40,
      wide: 80,
    })
  })

  it('gives a little before anything of it is cut', () => {
    const { lines, size, wide } = fitName(
      'Maximilian',
      { ...room, most: 180 },
      of,
    )
    expect(lines).toEqual(['Maximilian'])
    expect(size).toBe(36)
    expect(wide).toBeLessThanOrEqual(180)
  })

  it('takes two lines where it may', () => {
    const two = { size: 30 }
    const long = 'Bartholomew Featherstone'
    expect(fitName(long, { ...room, two }, of)).toMatchObject({
      lines: ['Bartholomew', 'Featherstone'],
      size: 30,
    })
    // One word has no place to break.
    expect(
      fitName('Bartholomewfeather', { ...room, two }, of).lines,
    ).toHaveLength(1)
  })

  it('ends in three dots, inside its room', () => {
    const { lines, size, wide } = fitName(
      'Genevieve Abercrombie',
      { ...room, least: 0.8 },
      of,
    )
    expect(size).toBe(32)
    expect(lines[0]).toMatch(/^Genevieve.*\u2026$/)
    expect(wide).toBeLessThanOrEqual(200)
  })
})

describe('a title', () => {
  const place = { size: 28, most: 280 }

  it('is cut after a whole word', () => {
    const title = 'Somewhere Between the Last Train and the First Light'
    const { lines, wide } = fitSong(title, place, of)
    expect(lines).toEqual(['Somewhere Between…'])
    expect(wide).toBeLessThanOrEqual(280)
  })

  it('gets a little smaller if that shows all of it', () => {
    const { lines, size } = fitSong('Kitchen Floor Waltz ab', place, of)
    expect(lines).toEqual(['Kitchen Floor Waltz ab'])
    expect(size).toBeCloseTo(25.2)
  })

  it('takes a second line where there is one', () => {
    const { lines } = fitSong(
      'All the Umbrellas We Left Behind on the Number Nine Bus',
      { ...place, rows: 2 },
      of,
    )
    expect(lines).toEqual(['All the Umbrellas We', 'Left Behind on the…'])
    expect(fitSong('Go', { ...place, rows: 2 }, of).lines).toEqual(['Go'])
  })

  it('of one long word is cut inside it', () => {
    const { lines } = fitSong('Donaudampfschifffahrtsgesellschaft', place, of)
    expect(lines[0]).toMatch(/^Donaudampfschiff.*\u2026$/)
    expect(of(lines[0]) * 28).toBeLessThanOrEqual(280)
  })
})
