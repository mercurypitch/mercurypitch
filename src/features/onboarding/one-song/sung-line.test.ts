import { describe, expect, it } from 'vitest'
import { createBleedGate } from './bleed-gate'
import { examplePitch, LOOP_SEC, NOTES, singBed, wrap } from './song'
import { centsOff, createSongOrSinger } from './song-or-singer'
import { createExampleLine, createVoiceLine, foldToNote } from './sung-line'

const FRAME = 1 / 60

describe('the example voice', () => {
  it('is on the line only while it was held', () => {
    const line = createExampleLine()
    const { at, length } = NOTES[0]
    expect(line.at(at + 0.2)).toBeNull()
    line.hold(at)
    expect(line.at(at + 0.2)).toBeCloseTo(examplePitch(at + 0.2) ?? 0)
    line.letGo(at + length)
    expect(line.at(at + length + 0.05)).toBeNull()
    expect(line.at(at + 0.2)).not.toBeNull()
  })

  it('counts the notes it held, over the end of the loop too', () => {
    const line = createExampleLine()
    line.hold(0)
    line.letGo(2 * LOOP_SEC)
    expect(line.notesIn(0, LOOP_SEC)).toBe(NOTES.length)
    const last = NOTES.at(-1)?.at ?? 0
    expect(line.notesIn(last, LOOP_SEC + 1.2)).toBeGreaterThanOrEqual(2)
  })
})

describe('the visitor’s voice', () => {
  const sing = (pitch: (at: number) => number | null, seconds = LOOP_SEC) => {
    const line = createVoiceLine()
    for (let at = 0; at < seconds; at += FRAME) line.add(at, pitch(at))
    return line
  }

  it('counts every note sung as written', () => {
    const line = sing((at) => examplePitch(wrap(at)))
    expect(line.notesIn(0, LOOP_SEC)).toBe(NOTES.length)
  })

  it('counts a low voice an octave down, on the same notes', () => {
    const low = sing((at) => {
      const pitch = examplePitch(wrap(at))
      return pitch === null ? null : pitch - 12
    })
    expect(low.notesIn(0, LOOP_SEC)).toBe(NOTES.length)
    expect(foldToNote(NOTES[0].midi - 24, NOTES[0].at)).toBe(NOTES[0].midi)
  })

  it('does not count a hum three semitones off, and says none for silence', () => {
    const off = sing((at) => {
      const pitch = examplePitch(wrap(at))
      return pitch === null ? null : pitch + 3
    })
    expect(off.notesIn(0, LOOP_SEC)).toBe(0)
    expect(sing(() => null).notesIn(0, LOOP_SEC)).toBe(0)
  })

  it('has nothing where nobody sang, and nothing ahead of now', () => {
    const line = sing((at) => (at < 1 ? 62 : null), 2)
    expect(line.at(0.5)).toBe(62)
    expect(line.at(1.5)).toBeNull()
    expect(line.at(2.5)).toBeNull()
  })

  it('forgets what is long off the lane', () => {
    const line = sing(() => 62, 130)
    expect(line.at(2)).toBeNull()
    expect(line.at(129)).not.toBeNull()
  })
})

describe('the gate between the song and a voice', () => {
  /** What a microphone beside a speaker hears: the song, and a voice on it. */
  const run = (share: number, voice: (at: number) => number): number[] => {
    const gate = createBleedGate()
    const open: number[] = []
    for (let at = 0; at < 10; at += FRAME) {
      const bed = singBed(at)
      const level = Math.hypot(bed * share + 0.001, voice(at))
      if (gate.isVoice(level, bed)) open.push(at)
    }
    return open
  }

  it('does not take the song for a voice, loud or soft', () => {
    for (const share of [0.05, 0.5, 2]) expect(run(share, () => 0)).toEqual([])
  })

  it('learns nothing from a song that is only fading in', () => {
    const gate = createBleedGate()
    const open: number[] = []
    for (let at = 0; at < 10; at += FRAME) {
      // The page knows the song from its first moment; the microphone wakes
      // up later, and hears it come in.
      const heard = Math.min(1, Math.max(0, (at - 0.15) / 0.2))
      const bed = singBed(at)
      if (gate.isVoice(bed * 0.5 * heard + 0.001, bed)) open.push(at)
    }
    expect(open).toEqual([])
  })

  it('learns afresh from a song that was muted, and not from its silence', () => {
    const gate = createBleedGate()
    const open: number[] = []
    for (let at = 0; at < 20; at += FRAME) {
      const muted = at > 6 && at < 9
      const heard = muted ? 0 : Math.min(1, Math.max(0, (at - 9.1) / 0.2))
      const share = at < 6 ? 1 : heard
      const level = singBed(at) * 0.5 * share + 0.001
      if (gate.isVoice(level, muted ? null : singBed(at))) open.push(at)
    }
    expect(open).toEqual([])
  })

  it('hears somebody who sings over it', () => {
    const open = run(0.3, (at) => (at > 3 && at < 5 ? 0.12 : 0))
    expect(open[0]).toBeGreaterThan(3)
    expect(open[0]).toBeLessThan(3.3)
    expect(open.at(-1)).toBeLessThan(5.3)
    expect(open.length * FRAME).toBeGreaterThan(1.5)
  })

  it('hears a soft voice with headphones on', () => {
    const open = run(0, (at) => (at > 2 && at < 4 ? 0.02 : 0))
    expect(open.length * FRAME).toBeGreaterThan(1.5)
  })

  it('needs no song to hear a voice', () => {
    const gate = createBleedGate()
    const heard = Array.from({ length: 12 }, () => gate.isVoice(0.05, null))
    expect(heard.at(0)).toBe(false)
    expect(heard.at(-1)).toBe(true)
  })
})

describe('a singer, or the song’s own piano', () => {
  /** Somebody for ten seconds: their pitch, and how loud they are. */
  const judge = (
    pitch: (midi: number, at: number) => number,
    loud: (at: number) => number = (at) => singBed(at) * 0.5,
  ) => {
    const one = createSongOrSinger()
    for (let at = 0; at < 10; at += FRAME) {
      one.addLoudness(loud(at), singBed(at))
      const note = NOTES.find((n) => at >= n.at && at < n.at + n.length)
      if (note !== undefined) one.add(pitch(note.midi, at), at)
    }
    return one
  }

  it('knows the piano by how exact it is, late and an octave off too', () => {
    const piano = judge((midi) => midi + 0.02)
    expect(piano.lately(true)).toBe('song')
    expect(piano.wasSung()).toBe(false)
    const note = NOTES[4]
    expect(centsOff(note.midi - 12, note.at + note.length + 0.2)).toBeCloseTo(0)
  })

  it('knows a person, who is near the note and never quite on it', () => {
    const person = judge(
      (midi, at) => midi + 0.3 * Math.sin(at * 5),
      () => 0.2,
    )
    expect(person.lately(true)).toBe('person')
    expect(person.wasSung()).toBe(true)
  })

  it('is not sure after a moment alone', () => {
    const one = createSongOrSinger()
    for (let n = 0; n < 5; n++) one.add(NOTES[0].midi + 0.3, NOTES[0].at)
    expect(one.wasSung()).toBe(false)
    expect(one.lately(true)).toBe('unsure')
  })

  it('needs both signs, and says nothing where they do not agree', () => {
    const steady = (): number => 0.2
    const near = (midi: number, at: number): number =>
      midi + 0.3 * Math.sin(at * 5)
    // As exact as a piano, and as loud as they like: a very good singer.
    expect(judge((midi) => midi, steady).lately(true)).toBe('unsure')
    // Off the note, and as loud as the song: a song that is blurred.
    expect(judge(near).lately(true)).toBe('unsure')
    expect(judge(near, steady).lately(true)).toBe('person')
    expect(judge((midi) => midi).lately(true)).toBe('song')
  })

  it('asks only the moments that are near a note', () => {
    // Chords blur the piano: every other moment is somewhere else.
    let odd = false
    const blurred = judge((midi) => {
      odd = !odd
      return odd ? midi : midi + 4.4
    })
    expect(blurred.lately(true)).toBe('song')
    expect(blurred.wasSung()).toBe(false)
  })

  it('judges each phrase by itself', () => {
    const one = judge((midi) => midi)
    one.startPhrase()
    expect(one.wasSung()).toBe(false)
    for (let n = 0; n < 90; n++) one.add(NOTES[0].midi + 0.3, NOTES[0].at)
    expect(one.wasSung()).toBe(true)
  })
})
