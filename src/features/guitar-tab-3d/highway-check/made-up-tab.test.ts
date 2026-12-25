// The tab the frame-rate screen plays: as long as a real one, and nobody's song.
import { describe, expect, it } from 'vitest'
import { MADE_UP_NOTE_COUNT, madeUpTab, OPEN_STRINGS } from './made-up-tab'

describe('the made-up tab', () => {
  const tab = madeUpTab()

  it('has 14,000 notes, each with an id of its own', () => {
    expect(MADE_UP_NOTE_COUNT).toBe(14_000)
    expect(tab.notes).toHaveLength(MADE_UP_NOTE_COUNT)
    expect(new Set(tab.notes.map((note) => note.id)).size).toBe(
      MADE_UP_NOTE_COUNT,
    )
  })

  it('is the same tab every time, so two phones are asked the same thing', () => {
    expect(madeUpTab()).toEqual(tab)
  })

  it('puts every note where a hand can play it, sounding what its fret says', () => {
    for (const note of tab.notes) {
      expect(note.fret).toBeGreaterThanOrEqual(0)
      expect(note.fret).toBeLessThanOrEqual(24)
      expect(note.duration).toBeGreaterThan(0)
      expect(note.midi).toBe((OPEN_STRINGS[note.stringIndex] ?? -1) + note.fret)
    }
  })

  it('never asks one string for two notes at once', () => {
    const busyUntil = OPEN_STRINGS.map(() => 0)
    for (const note of tab.notes) {
      expect(note.startBeat).toBeGreaterThanOrEqual(
        (busyUntil[note.stringIndex] ?? 0) - 1e-9,
      )
      busyUntil[note.stringIndex] = note.startBeat + note.duration
    }
  })

  it('carries what costs a renderer time: six-note chords and written marks', () => {
    const together = new Map<number, number>()
    for (const { startBeat } of tab.notes)
      together.set(startBeat, (together.get(startBeat) ?? 0) + 1)
    const marks = new Set(
      tab.notes.flatMap(
        (note) => note.notation?.techniques?.map(({ kind }) => kind) ?? [],
      ),
    )

    expect(Math.max(...together.values())).toBe(6)
    expect([...marks].sort()).toEqual([
      'bend',
      'hammer-on',
      'let-ring',
      'palm-mute',
      'slide',
      'vibrato',
    ])
  })

  it('counts its own bars', () => {
    const last = Math.max(
      ...tab.notes.map((note) => note.startBeat + note.duration),
    )
    expect(tab.bars).toBe(Math.ceil(last / 4))
  })
})
