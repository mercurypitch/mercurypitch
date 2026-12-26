// Tests client/mp4-sound.ts. It stands here because it reads a sound file with Node,
// which the TV's own code must not know.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readMp4Sound } from '../client/mp4-sound'

/** Three seconds of AAC in an MP4 file, 44100 a second, mono, from ffmpeg. */
const file = (): ArrayBuffer => {
  const bytes = readFileSync(
    new URL('../public/party/tone.m4a', import.meta.url),
  )
  return new Uint8Array(bytes).buffer
}

const text = (bytes: Uint8Array, at: number): string =>
  String.fromCharCode(...bytes.subarray(at, at + 4))
const number = (bytes: Uint8Array, at: number): number =>
  new DataView(bytes.buffer).getUint32(at)

/** The boxes of one level, by name, with the bytes inside. */
function boxes(bytes: Uint8Array): Map<string, Uint8Array> {
  const found = new Map<string, Uint8Array>()
  for (let at = 0; at < bytes.length; at += number(bytes, at))
    found.set(text(bytes, at + 4), bytes.slice(at + 8, at + number(bytes, at)))
  return found
}

describe('readMp4Sound', () => {
  it('finds the sound, its length and the encoder’s own start', () => {
    const sound = readMp4Sound(file())

    expect(sound.type).toBe('audio/mp4; codecs="mp4a.40.2"')
    expect(sound.rate).toBe(44100)
    expect(sound.frameSeconds).toBeCloseTo(1024 / 44100, 9)
    expect(sound.startsAt).toBeCloseTo(1024 / 44100, 4)
    expect(sound.seconds).toBeCloseTo(3, 1)
  })

  it('packs frames as plain AAC, each behind a header with its length', () => {
    const sound = readMp4Sound(file())
    const bytes = sound.adts(0, sound.frames)

    let frames = 0
    let at = 0
    while (at < bytes.length) {
      expect([bytes[at], bytes[at + 1]]).toEqual([0xff, 0xf1])
      const size =
        ((bytes[at + 3] & 3) << 11) |
        (bytes[at + 4] << 3) |
        (bytes[at + 5] >> 5)
      at += size
      frames += 1
    }
    expect(at).toBe(bytes.length)
    expect(frames).toBe(sound.frames)
    // AAC LC at 44100 with one channel.
    expect([bytes[2], bytes[3] >> 6]).toEqual([0x50, 1])
  })

  it('packs the same frames as fragments that follow each other', () => {
    const sound = readMp4Sound(file())
    const opening = boxes(sound.opening())
    expect([...opening.keys()]).toEqual(['ftyp', 'moov'])
    expect([...boxes(opening.get('moov')!).keys()]).toEqual([
      'mvhd',
      'trak',
      'mvex',
    ])

    const second = boxes(sound.fragment(40, 60, 2))
    const inside = boxes(boxes(second.get('moof')!).get('traf')!)
    expect(number(boxes(second.get('moof')!).get('mfhd')!, 4)).toBe(2)
    // Its place in the song, on a clock of samples.
    expect(number(inside.get('tfdt')!, 4)).toBe(40 * 1024)
    const run = inside.get('trun')!
    expect(number(run, 4)).toBe(20)
    // The sound begins where the run says, right behind the head of `mdat`.
    const whole = sound.fragment(40, 60, 2)
    expect(text(whole, number(run, 8) - 4)).toBe('mdat')
    const sizes = Array.from({ length: 20 }, (_, n) => number(run, 12 + n * 4))
    expect(sizes.reduce((sum, size) => sum + size, 0)).toBe(
      second.get('mdat')!.length,
    )
  })

  it('says what is wrong with a file it can’t cut up', () => {
    const wav = new TextEncoder().encode('RIFF....WAVEfmt ').buffer
    expect(() => readMp4Sound(wav)).toThrow('no moov')

    const cut = file().slice(0, 20000)
    expect(() => readMp4Sound(cut)).toThrow(/no moov|breaks off/)
  })
})
