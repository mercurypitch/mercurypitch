import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BEAT_SEC, chordAt, CHORDS, DRUM_HITS, DRUMS, examplePitch, LEFT_HAND, LOOP_SEC, loudness, noteAt, noteNear, NOTES, PARTS, SHOTS, singBed, until, wrap, } from './song'

describe('the song', () => {
  it('is twenty seconds of eight bars, and every note is inside it', () => {
    expect(LOOP_SEC).toBe(32 * BEAT_SEC)
    for (const note of [...NOTES, ...LEFT_HAND]) {
      expect(note.at).toBeGreaterThanOrEqual(0)
      expect(note.at + note.length).toBeLessThanOrEqual(LOOP_SEC + 0.01)
    }
  })

  it('writes each bar as one line of its only word', () => {
    const bars = Map.groupBy(NOTES, (note) => note.bar)
    expect([...bars.keys()].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    for (const notes of bars.values()) {
      expect(notes[0].word).toMatch(/^Oh+,?$/)
      expect(notes.at(-1)?.word).toMatch(/h$/)
      for (const note of notes.slice(1)) expect(note.word).toMatch(/^oh+,?$/)
    }
  })

  it('answers across the end of the loop', () => {
    expect(until(0, 19.8)).toBeCloseTo(0.2)
    expect(until(19.8, 0)).toBeCloseTo(-0.2)
    expect(wrap(20.5)).toBeCloseTo(0.5)
    expect(wrap(-0.5)).toBeCloseTo(19.5)
  })

  it('knows the note that sounds, and in a rest the nearest one', () => {
    const first = NOTES[0]
    expect(noteAt(first.at + 0.1)).toBe(first)
    expect(noteNear(wrap(first.at - 0.05))).toBe(first)
  })

  it('has the example voice within a quarter tone once a note has settled', () => {
    for (const note of NOTES) {
      const pitch = examplePitch(note.at + Math.min(0.25, note.length * 0.8))
      expect(Math.abs((pitch ?? 0) - note.midi)).toBeLessThan(0.5)
    }
  })

  it('names drums and chords there are sounds and places for', () => {
    for (const hit of DRUM_HITS) expect(DRUMS).toContain(hit.drum)
    for (const { name } of CHORDS) expect(SHOTS).toHaveProperty(`g${name}`)
    expect(CHORDS[chordAt(0)].at).toBe(0)
    expect(chordAt(LOOP_SEC - 0.01)).toBe(CHORDS.length - 1)
  })

  it('has a loudness for every part at every moment', () => {
    for (let at = 0; at < LOOP_SEC; at += 0.31) {
      for (const part of PARTS) {
        expect(loudness(part, at)).toBeGreaterThanOrEqual(0)
      }
      expect(singBed(at)).toBeGreaterThan(0)
    }
  })

  it('weighs under a megabyte', () => {
    const folder = join(import.meta.dirname, 'sound')
    const files = [...PARTS, 'shots'].map((name) => join(folder, `${name}.mp3`))
    for (const file of files) expect(existsSync(file)).toBe(true)
    const bytes = files.reduce((sum, file) => sum + statSync(file).size, 0)
    expect(bytes).toBeLessThan(1_000_000)
  })
})
