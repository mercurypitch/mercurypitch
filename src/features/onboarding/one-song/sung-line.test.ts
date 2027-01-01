import { describe, expect, it } from 'vitest'
import { createBleedGate } from './bleed-gate'
import { layoutFor } from './geometry'
import type { Moment } from './scenes/scene'
import { voicePoints } from './scenes/sing'
import { examplePitch, LOOP_SEC, NOTES, OTHER_PITCHES, singBed, wrap, } from './song'
import { createSongOrSinger, isOfTheSong } from './song-or-singer'
import { createExampleLine, createVoiceLine } from './sung-line'

const FRAME = 1 / 60

describe('the example voice', () => {
  it('is on the line only while it sang', () => {
    const line = createExampleLine()
    const { at, length } = NOTES[0]
    expect(line.at(at + 0.2)).toBeNull()
    line.start(at)
    expect(line.at(at + 0.2)).toBeCloseTo(examplePitch(at + 0.2) ?? 0)
    line.stop(at + length)
    expect(line.at(at + length + 0.05)).toBeNull()
    expect(line.at(at + 0.2)).not.toBeNull()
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

  it('counts over the end of the song, where it begins again', () => {
    const line = sing((at) => examplePitch(wrap(at)), LOOP_SEC + 2)
    const last = NOTES.at(-1)?.at ?? 0
    expect(line.notesIn(last, LOOP_SEC + 1.2)).toBeGreaterThanOrEqual(2)
  })

  it('counts a low voice an octave down, on the same notes', () => {
    const low = sing((at) => {
      const pitch = examplePitch(wrap(at))
      return pitch === null ? null : pitch - 12
    })
    expect(low.notesIn(0, LOOP_SEC)).toBe(NOTES.length)
  })

  it('leaves a tone that is held where it is, whatever the song does', () => {
    for (let tone = 40; tone < 90; tone += 0.5) {
      const line = sing(() => tone)
      const places = new Set(
        NOTES.map((note) => line.at(note.at + note.length / 2) ?? Number.NaN),
      )
      // The song has one tone twice, a low D and a high one.
      const isD = Math.abs(((tone + 4) % 12) - 6) <= 0.9
      expect(places.size).toBe(isD ? 2 : 1)
      for (const place of places) {
        // On the lane, not under it where the buttons are.
        expect(place).toBeGreaterThanOrEqual(61)
        expect(place).toBeLessThanOrEqual(75)
      }
    }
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

describe('the line on the lane', () => {
  const lane = layoutFor(390, 844).lane
  const gaps = (voiceAt: (clock: number) => number | null): number => {
    const at: Moment = { now: 5, clock: 5, still: false }
    const points = voicePoints(lane, at, voiceAt)
    return points.filter((point) => point.y === null).length
  }

  it('is drawn through every step of the song', () => {
    expect(gaps((clock) => examplePitch(wrap(clock)) ?? 67)).toBe(0)
  })

  it('has a gap where the voice went to another octave', () => {
    expect(gaps((clock) => (clock < 4.5 ? 62 : 74))).toBe(1)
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
      if (gate.look(level, bed) === 'voice') open.push(at)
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
      if (gate.look(bed * 0.5 * heard + 0.001, bed) === 'voice') open.push(at)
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
      const now = gate.look(level, muted ? null : singBed(at))
      if (now === 'voice') open.push(at)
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
    const heard = Array.from({ length: 12 }, () => gate.look(0.05, null))
    expect(heard.at(0)).toBe('quiet')
    expect(heard.at(-1)).toBe('voice')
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
    const note = NOTES[4]
    const late = note.at + note.length + 0.2
    expect(isOfTheSong(note.midi - 12, late)).toBe(true)
    expect(isOfTheSong(note.midi - 11.8, late)).toBe(false)
  })

  it('knows a person, who is near the note and never quite on it', () => {
    const person = judge(
      (midi, at) => midi + 0.3 * Math.sin(at * 5),
      () => 0.2,
    )
    expect(person.lately(true)).toBe('person')
  })

  it('is not sure after a moment alone', () => {
    const one = createSongOrSinger()
    for (let n = 0; n < 5; n++) one.add(NOTES[0].midi + 0.3, NOTES[0].at)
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

  it('knows the chord and the slide that a microphone hears instead of the tune', () => {
    // At eighteen seconds nothing of what is heard is a written note.
    const place = OTHER_PITCHES.find((one) => one.at === 17.875)
    const tone = place?.tone ?? 0
    expect(isOfTheSong(tone + 48, 18)).toBe(true)
    expect(isOfTheSong(tone + 48, 12)).toBe(false)
    const song = createSongOrSinger()
    for (let at = 16.5; at < 19; at += FRAME) {
      song.addLoudness(singBed(at) * 0.5, singBed(at))
      if (at > 17.9 && at < 18.6) song.add(tone + 48, at)
    }
    for (let at = 17.9; at < 18.6; at += FRAME) song.add(tone + 48, at)
    expect(song.lately(true)).toBe('song')
  })

  it('still knows a piano that chords blur now and then', () => {
    let moment = 0
    const blurred = judge((midi) => {
      moment += 1
      return moment % 5 === 0 ? midi + 4.4 : midi
    })
    expect(blurred.lately(true)).toBe('song')
  })

  it.each([1.5, -3, -5, 4.4])(
    'knows a person who sings %s semitones beside the tune',
    (beside) => {
      const somebody = judge(
        (midi, at) => midi + beside + 0.2 * Math.sin(at * 5),
        () => 0.2,
      )
      expect(somebody.lately(true)).toBe('person')
    },
  )

  it('knows a person who holds one note that is not in the tune', () => {
    const somebody = judge(
      () => 56.4,
      () => 0.2,
    )
    expect(somebody.lately(true)).toBe('person')
  })

  it('asks for a pitch where no song is in the air', () => {
    const fan = createSongOrSinger()
    const hum = createSongOrSinger()
    for (let n = 0; n < 60; n++) {
      fan.add(n % 7 === 0 ? 61 : null, n * FRAME)
      hum.add(n % 7 === 0 ? null : 61, n * FRAME)
    }
    expect(fan.lately(false)).toBe('unsure')
    expect(hum.lately(false)).toBe('person')
  })

  it('forgets the song when something new comes in, and keeps a singer', () => {
    const song = judge((midi) => midi)
    song.comeIn(10.1)
    expect(song.lately(true)).toBe('unsure')
    const singer = judge(
      (midi) => midi + 0.4,
      () => 0.2,
    )
    singer.comeIn(10.1)
    expect(singer.lately(true)).toBe('person')
    singer.comeIn(14)
    expect(singer.lately(true)).toBe('unsure')
  })
})
