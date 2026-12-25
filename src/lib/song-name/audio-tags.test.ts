// ============================================================
// audio-tags — artist and title out of each kind of sound file
// ============================================================
//
// Every file here is built byte by byte from its format's description, with
// made-up names, so what is read is known and nothing real is kept.

import * as fc from 'fast-check'
import { describe, expect, it, vi } from 'vitest'
import { readAudioTags } from './audio-tags'

type Bytes = readonly number[]

const latin = (text: string): Bytes => [...text].map((c) => c.charCodeAt(0))
const utf8 = (text: string): Bytes => [...new TextEncoder().encode(text)]
const utf16 = (text: string): Bytes => [
  0xff,
  0xfe,
  ...[...text].flatMap((c) => [c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8]),
]
const be32 = (n: number): Bytes => [
  n >>> 24,
  (n >> 16) & 255,
  (n >> 8) & 255,
  n & 255,
]
const le32 = (n: number): Bytes => [...be32(n)].reverse()
const sync = (n: number): Bytes => [
  (n >> 21) & 127,
  (n >> 14) & 127,
  (n >> 7) & 127,
  n & 127,
]
const zeros = (n: number): Bytes => Array.from({ length: n }, () => 0)
const file = (...parts: Bytes[]): Blob =>
  new Blob([new Uint8Array(parts.flat())])

const ARTIST = 'Ana Žarić'
const TITLE = 'Sjeverna cesta'
const BOTH = { artist: ARTIST, title: TITLE }

const id3 = (version: number, frames: Bytes): Bytes => [
  ...latin('ID3'),
  version,
  0,
  0,
  ...sync(frames.length + 20),
  ...frames,
  ...zeros(20),
]
const frame3 = (id: string, body: Bytes): Bytes => [
  ...latin(id),
  ...be32(body.length),
  0,
  0,
  ...body,
]
const frame4 = (id: string, body: Bytes): Bytes => [
  ...latin(id),
  ...sync(body.length),
  0,
  0,
  ...body,
]
const box = (type: string, ...inner: Bytes[]): Bytes => {
  const body = inner.flat()
  return [...be32(body.length + 8), ...latin(type), ...body]
}
const comments = (...fields: string[]): Bytes => [
  ...le32(4),
  ...latin('test'),
  ...le32(fields.length),
  ...fields.flatMap((text) => [...le32(utf8(text).length), ...utf8(text)]),
]

describe('readAudioTags', () => {
  it('reads an MP3 with ID3v2.3, past a picture it does not load', async () => {
    const picture = zeros(200_000)
    const mp3 = file(
      id3(3, [
        ...frame3('APIC', picture),
        ...frame3('TPE1', [1, ...utf16(ARTIST)]),
        ...frame3('TIT2', [1, ...utf16(TITLE)]),
      ]),
    )
    const sliced = vi.spyOn(mp3, 'slice')
    expect(await readAudioTags(mp3)).toEqual(BOTH)
    const read = sliced.mock.calls.reduce(
      (sum, [from = 0, to = 0]) => sum + (to - from),
      0,
    )
    expect(read).toBeLessThan(1000)
  })

  it('reads ID3v2.4 in UTF-8 and ID3v2.2', async () => {
    const v4 = [
      ...frame4('TIT2', [3, ...utf8(TITLE), 0]),
      ...frame4('TPE1', [3, ...utf8(ARTIST)]),
    ]
    expect(await readAudioTags(file(id3(4, v4)))).toEqual(BOTH)
    const v2 = [
      ...latin('TT2'),
      ...[0, 0, 5, 0],
      ...latin('Road'),
      ...latin('TP1'),
      ...[0, 0, 4, 0],
      ...latin('Ada'),
    ]
    expect(await readAudioTags(file(id3(2, v2)))).toEqual({
      artist: 'Ada',
      title: 'Road',
    })
  })

  it('reads the old tag at the end of an MP3', async () => {
    const old = [
      ...latin('TAG'),
      ...latin('North Road'.padEnd(30, '\0')),
      ...latin('Ada Lane'.padEnd(30)),
      ...zeros(65),
    ]
    expect(await readAudioTags(file(zeros(500), old))).toEqual({
      artist: 'Ada Lane',
      title: 'North Road',
    })
  })

  it('reads an M4A whose tags come after the sound', async () => {
    const field = (type: string, text: string): Bytes =>
      box(type, box('data', be32(1), be32(0), utf8(text)))
    const m4a = file(
      box('ftyp', latin('M4A '), be32(0)),
      box('mdat', zeros(5000)),
      box(
        'moov',
        box('mvhd', zeros(100)),
        box('trak', zeros(300)),
        box(
          'udta',
          box(
            'meta',
            be32(0),
            box('hdlr', zeros(25)),
            box('ilst', field('\u00A9nam', TITLE), field('\u00A9ART', ARTIST)),
          ),
        ),
      ),
    )
    expect(await readAudioTags(m4a)).toEqual(BOTH)
  })

  it('reads an M4A with another "meta" before its tags', async () => {
    const name = box(
      '\u00A9nam',
      box('data', be32(1), be32(0), utf8('North Road')),
    )
    const m4a = file(
      box('ftyp', latin('M4A '), be32(0)),
      box(
        'moov',
        box('meta', be32(0), box('hdlr', zeros(25))),
        box('udta', box('meta', be32(0), box('ilst', name))),
      ),
    )
    expect(await readAudioTags(m4a)).toEqual({ title: 'North Road' })
  })

  it('reads letters that say they are Western and are not', async () => {
    const title = async (bytes: Bytes) =>
      (await readAudioTags(file(id3(3, frame3('TIT2', [0, ...bytes])))))?.title
    // "Кино" as Windows wrote it in Russia, "Marić" as in Croatia.
    expect(await title([0xca, 0xe8, 0xed, 0xee])).toBe('Кино')
    expect(await title([0xcc, 0xfb])).toBe('Мы')
    expect(await title([0xdf, 0x20, 0xe8, 0x20, 0xf2, 0xfb])).toBe('Я и ты')
    expect(await title([...latin('Mari'), 0xe6])).toBe('Marić')
    expect(await title([...latin('M'), 0xe4, ...latin('nner')])).toBe('Männer')
    expect(await title(utf8('Männer'))).toBe('Männer')
  })

  it('reads two-byte letters either way round', async () => {
    const swapped = [
      0xfe,
      0xff,
      ...[...'Queen'].flatMap((c) => [0, c.charCodeAt(0)]),
    ]
    const both = [
      ...frame3('TIT2', [1, ...swapped]),
      ...frame3('TPE1', [1, ...utf16('Ada')]),
    ]
    expect(await readAudioTags(file(id3(3, both)))).toEqual({
      artist: 'Ada',
      title: 'Queen',
    })
  })

  it('leaves alone a frame whose bytes are not the text', async () => {
    const spread = [...frame4('TIT2', [3, ...latin('North Road')])]
    spread[9] = 0x02
    const frames = [...spread, ...frame4('TPE1', [3, ...latin('Ada Lane')])]
    expect(await readAudioTags(file(id3(4, frames)))).toEqual({
      artist: 'Ada Lane',
    })
  })

  it('leaves alone a tag whose bytes were spread apart', async () => {
    const tag = [...id3(3, frame3('TIT2', [0, ...latin('North Road')]))]
    tag[5] = 0x80
    expect(await readAudioTags(file(tag))).toEqual({})
  })

  it('reads FLAC, Ogg Vorbis and Opus comments', async () => {
    const fields = comments(`TITLE=${TITLE}`, 'DATE=2001', `Artist=${ARTIST}`)
    const size = (n: number): Bytes => be32(n).slice(1)
    const flac = file(
      latin('fLaC'),
      [0, ...size(34)],
      zeros(34),
      [0x84, ...size(fields.length)],
      fields,
    )
    expect(await readAudioTags(flac)).toEqual(BOTH)
    const page = [...latin('OggS'), ...zeros(24)]
    const vorbis = file(
      page,
      latin('\x01vorbis'),
      zeros(23),
      page,
      latin('\x03vorbis'),
      fields,
    )
    expect(await readAudioTags(vorbis)).toEqual(BOTH)
    const opus = file(
      page,
      latin('OpusHead'),
      zeros(11),
      page,
      latin('OpusTags'),
      fields,
    )
    expect(await readAudioTags(opus)).toEqual(BOTH)
  })

  it('reads a WAV, by its own list or an ID3 chunk', async () => {
    const chunk = (id: string, body: Bytes): Bytes => [
      ...latin(id),
      ...le32(body.length),
      ...body,
      ...zeros(body.length % 2),
    ]
    const wav = (...chunks: Bytes[]): Blob =>
      file(
        latin('RIFF'),
        le32(0),
        latin('WAVE'),
        chunk('fmt ', zeros(16)),
        ...chunks,
      )
    const list = [
      ...latin('INFO'),
      ...chunk('INAM', latin('North Road\0')),
      ...chunk('IART', latin('Ada Lane\0')),
    ]
    expect(
      await readAudioTags(wav(chunk('data', zeros(999)), chunk('LIST', list))),
    ).toEqual({ artist: 'Ada Lane', title: 'North Road' })
    const own = [...latin('INFO'), ...chunk('IART', utf8(ARTIST))]
    expect(await readAudioTags(wav(chunk('LIST', own)))).toEqual({
      artist: ARTIST,
    })
    const tag = id3(3, frame3('TIT2', [0, ...latin('North Road')]))
    expect(await readAudioTags(wav(chunk('id3 ', tag)))).toEqual({
      title: 'North Road',
    })
  })

  it('gives nothing for a file without tags, cut short, or untrue', async () => {
    expect(await readAudioTags(file([]))).toEqual({})
    expect(await readAudioTags(file(zeros(400)))).toEqual({})
    expect(
      await readAudioTags(file(id3(3, frame3('TPE1', [0]).slice(0, 8)))),
    ).toEqual({})
    // A frame that says it is empty, over and over.
    expect(await readAudioTags(file(box('ftyp'), zeros(100)))).toEqual({})
  })

  it('never throws, whatever the bytes', async () => {
    const starts = ['ID3\x03', 'fLaC', 'OggS', 'RIFF', 'FORM', '\0\0\0\x08ftyp']
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...starts),
        fc.uint8Array({ maxLength: 400 }),
        async (start, bytes) => {
          const tags = await readAudioTags(file(latin(start), [...bytes]))
          expect(typeof tags).toBe('object')
        },
      ),
      { numRuns: 200 },
    )
  })
})
