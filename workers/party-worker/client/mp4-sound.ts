// ============================================================
// Party MP4 sound — a phone's song, cut up for a TV that won't take the file
// ============================================================
//
// A phone sends its backing track as AAC in an MP4 file. Some TV browsers play
// no file from memory at all (song-sound.ts). This finds the file's AAC frames
// and packs a few seconds of them at a time: as a fragment for MediaSource, or
// as plain AAC (ADTS) for the page to decode.

export interface Mp4Sound {
  /** What MediaSource wants to know before it takes it. */
  readonly type: string
  readonly seconds: number
  /** Samples a second. */
  readonly rate: number
  /** The file's own start, in seconds: what comes before is the encoder's. */
  readonly startsAt: number
  /** How many seconds one frame lasts. */
  readonly frameSeconds: number
  readonly frames: number
  /** The start of a stream of fragments. */
  opening(): Uint8Array
  /** Frames `from` up to `to`, as the fragment with this number. */
  fragment(from: number, to: number, number: number): Uint8Array
  /** The same frames, each with a header of its own. */
  adts(from: number, to: number): Uint8Array
}

interface Box {
  readonly at: number
  readonly end: number
}

/** The samples of one AAC frame. */
const FRAME = 1024
const RATES = [
  96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025,
  8000, 7350,
]
const ADTS_HEADER = 7
/** An ADTS frame says its length in 13 bits. */
const MAX_ADTS = 8191
const AAC_LC = 2
/** The two that say "LC with something on top": SBR, and SBR with PS. */
const ON_TOP = [5, 29]

const nameAt = (view: DataView, at: number): string =>
  String.fromCharCode(
    view.getUint8(at),
    view.getUint8(at + 1),
    view.getUint8(at + 2),
    view.getUint8(at + 3),
  )

/** The first box of this name between two places. */
function find(view: DataView, inside: Box, name: string): Box | null {
  let at = inside.at
  while (at + 8 <= inside.end) {
    let size = view.getUint32(at)
    let head = 8
    if (size === 1) {
      size = view.getUint32(at + 8) * 4294967296 + view.getUint32(at + 12)
      head = 16
    }
    if (size === 0) size = inside.end - at
    if (size < head) return null
    if (nameAt(view, at + 4) === name)
      return { at: at + head, end: Math.min(at + size, inside.end) }
    at += size
  }
  return null
}

function need(view: DataView, inside: Box, path: string[]): Box {
  return path.reduce((box, name) => {
    const found = find(view, box, name)
    if (found === null) throw new Error(`no ${name}`)
    return found
  }, inside)
}

interface Codec {
  /** The object type of the core, which every decoder knows. */
  readonly core: number
  readonly named: number
  readonly rate: number
  readonly channels: number
}

/** Reads the AudioSpecificConfig inside the `esds` box. */
function readCodec(view: DataView, esds: Box): Codec {
  let at = esds.at + 4
  // Descriptors: a tag, a length in up to four bytes, then the content.
  const enter = (tag: number): number => {
    if (view.getUint8(at) !== tag) throw new Error(`no descriptor ${tag}`)
    let length = 0
    let byte = 0
    do {
      at += 1
      byte = view.getUint8(at)
      length = length * 128 + (byte & 127)
    } while (byte > 127)
    at += 1
    return length
  }
  enter(3)
  const flags = view.getUint8(at + 2)
  if ((flags & 0xe0) !== 0) throw new Error('an unusual descriptor')
  at += 3
  enter(4)
  at += 13
  const end = enter(5) + at

  let bit = at * 8
  const read = (count: number): number => {
    let value = 0
    for (let n = 0; n < count; n += 1) {
      if (bit >= end * 8) throw new Error('a short codec line')
      value = value * 2 + ((view.getUint8(bit >> 3) >> (7 - (bit & 7))) & 1)
      bit += 1
    }
    return value
  }
  const readType = (): number => {
    const type = read(5)
    return type === 31 ? 32 + read(6) : type
  }
  const readRate = (): number => {
    const index = read(4)
    return index === 15 ? read(24) : (RATES[index] ?? 0)
  }
  const named = readType()
  const rate = readRate()
  const channels = read(4)
  if (ON_TOP.indexOf(named) === -1)
    return { core: named, named, rate, channels }
  readRate()
  return { core: readType(), named, rate, channels }
}

/** Where each frame lies in the file. */
function readPlaces(view: DataView, table: Box) {
  const stsz = need(view, table, ['stsz']).at
  const same = view.getUint32(stsz + 4)
  const count = view.getUint32(stsz + 8)
  const sizes = new Uint32Array(count)
  for (let n = 0; n < count; n += 1)
    sizes[n] = same === 0 ? view.getUint32(stsz + 12 + n * 4) : same

  const long = find(view, table, 'co64')
  const chunks = (long ?? need(view, table, ['stco'])).at
  const chunkAt = (n: number): number =>
    long === null
      ? view.getUint32(chunks + 8 + n * 4)
      : view.getUint32(chunks + 8 + n * 8) * 4294967296 +
        view.getUint32(chunks + 12 + n * 8)

  const stsc = need(view, table, ['stsc']).at
  const runs = view.getUint32(stsc + 4)
  const places = new Float64Array(count)
  let frame = 0
  let run = 0
  for (let n = 0; n < view.getUint32(chunks + 4) && frame < count; n += 1) {
    // Chunks are counted from 1, and a run holds until the next one begins.
    if (run + 1 < runs && view.getUint32(stsc + 8 + (run + 1) * 12) === n + 1)
      run += 1
    let at = chunkAt(n)
    const inChunk = view.getUint32(stsc + 12 + run * 12)
    for (let k = 0; k < inChunk && frame < count; k += 1) {
      places[frame] = at
      at += sizes[frame] ?? 0
      frame += 1
    }
    if (at > view.byteLength) throw new Error('a file that breaks off')
  }
  if (frame < count || count === 0) throw new Error('frames without a place')
  return { sizes, places }
}

/** What the edit list leaves out at the start, on the track's clock. */
function readStart(view: DataView, track: Box): number {
  const edits = find(view, track, 'edts')
  const list = edits === null ? null : find(view, edits, 'elst')
  if (list === null || view.getUint32(list.at + 4) === 0) return 0
  // Version 1 has 64-bit numbers; no song starts beyond the lower half.
  const start =
    view.getUint8(list.at) === 1
      ? view.getInt32(list.at + 20)
      : view.getInt32(list.at + 12)
  return Math.max(0, start)
}

// ── Writing ──────────────────────────────────────────────────

type Part = number[] | Uint8Array

const u16 = (value: number): number[] => [(value >> 8) & 255, value & 255]
const u32 = (value: number): number[] => [
  (value >>> 24) & 255,
  (value >>> 16) & 255,
  (value >>> 8) & 255,
  value & 255,
]
const zeros = (count: number): number[] => {
  const bytes: number[] = []
  for (let n = 0; n < count; n += 1) bytes.push(0)
  return bytes
}
const letters = (text: string): number[] =>
  text.split('').map((letter) => letter.charCodeAt(0))

function joined(parts: Part[]): Uint8Array {
  const bytes = new Uint8Array(
    parts.reduce((sum, part) => sum + part.length, 0),
  )
  let at = 0
  for (const part of parts) {
    bytes.set(part, at)
    at += part.length
  }
  return bytes
}

function box(name: string, ...parts: Part[]): Uint8Array {
  const size = parts.reduce((sum, part) => sum + part.length, 8)
  return joined([u32(size), letters(name), ...parts])
}

/** One to one, as every player expects of a track that isn't turned. */
const MATRIX = [
  ...u32(0x10000),
  ...zeros(12),
  ...u32(0x10000),
  ...zeros(12),
  ...u32(0x40000000),
]
const TRACK = 1

function openingOf(stsd: Uint8Array, clock: number): Uint8Array {
  const table = box(
    'stbl',
    box('stsd', stsd),
    box('stts', zeros(8)),
    box('stsc', zeros(8)),
    box('stsz', zeros(12)),
    box('stco', zeros(8)),
  )
  const media = box(
    'mdia',
    box('mdhd', zeros(12), u32(clock), zeros(4), u16(0x55c4), zeros(2)),
    box('hdlr', zeros(8), letters('soun'), zeros(13)),
    box(
      'minf',
      box('smhd', zeros(8)),
      box('dinf', box('dref', zeros(4), u32(1), box('url ', u32(1)))),
      table,
    ),
  )
  const track = box(
    'trak',
    box(
      'tkhd',
      u32(7),
      zeros(8),
      u32(TRACK),
      zeros(20),
      u16(0x100),
      zeros(2),
      MATRIX,
      zeros(8),
    ),
    media,
  )
  const movie = box(
    'moov',
    box(
      'mvhd',
      zeros(12),
      u32(clock),
      zeros(4),
      u32(0x10000),
      u16(0x100),
      zeros(10),
      MATRIX,
      zeros(24),
      u32(TRACK + 1),
    ),
    track,
    box('mvex', box('trex', zeros(4), u32(TRACK), u32(1), zeros(12))),
  )
  return joined([
    box(
      'ftyp',
      letters('iso5'),
      u32(512),
      letters('iso5'),
      letters('iso6'),
      letters('mp41'),
    ),
    movie,
  ])
}

/** Reads the file, or throws an Error that says what it has none of. */
export function readMp4Sound(file: ArrayBuffer): Mp4Sound {
  const view = new DataView(file)
  const whole = { at: 0, end: file.byteLength }
  const movie = need(view, whole, ['moov'])
  if (find(view, movie, 'mvex') !== null) throw new Error('a file in fragments')
  const track = need(view, movie, ['trak'])
  const header = need(view, track, ['mdia', 'mdhd'])
  const clock = view.getUint32(
    header.at + (view.getUint8(header.at) === 1 ? 20 : 12),
  )
  const table = need(view, track, ['mdia', 'minf', 'stbl'])
  const stsd = need(view, table, ['stsd'])
  // One entry: 8 bytes of the list's own, then the entry's head and fields.
  const entry = need(view, { at: stsd.at + 8, end: stsd.end }, ['mp4a'])
  const esds = need(view, { at: entry.at + 28, end: entry.end }, ['esds'])
  const codec = readCodec(view, esds)
  const rateIndex = RATES.indexOf(codec.rate)
  const { sizes, places } = readPlaces(view, table)
  const frames = sizes.length
  const startsAt = readStart(view, track) / clock
  const frameSeconds = FRAME / codec.rate
  if (!(frameSeconds > 0 && frameSeconds < 1)) throw new Error('no sample rate')

  const frameOf = (n: number): Uint8Array =>
    new Uint8Array(file, places[n] ?? 0, sizes[n] ?? 0)

  return {
    type: `audio/mp4; codecs="mp4a.40.${codec.named}"`,
    seconds: frames * frameSeconds - startsAt,
    rate: codec.rate,
    startsAt,
    frameSeconds,
    frames,
    // The fragments run on the sample rate, where every frame lasts 1024.
    opening: () =>
      openingOf(new Uint8Array(file, stsd.at, stsd.end - stsd.at), codec.rate),
    fragment(from, to, number) {
      const list: number[] = []
      const parts: Uint8Array[] = []
      for (let n = from; n < to; n += 1) {
        list.push(...u32(sizes[n] ?? 0))
        parts.push(frameOf(n))
      }
      const head = (dataAt: number): Uint8Array =>
        box(
          'moof',
          box('mfhd', zeros(4), u32(number)),
          box(
            'traf',
            // Counted from this box; the same length and kind for every frame.
            box('tfhd', u32(0x20028), u32(TRACK), u32(FRAME), u32(0x2000000)),
            box('tfdt', zeros(4), u32(from * FRAME)),
            box('trun', u32(0x201), u32(to - from), u32(dataAt), list),
          ),
        )
      const dataAt = head(0).length + 8
      return joined([head(dataAt), box('mdat', ...parts)])
    },
    adts(from, to) {
      if (codec.core !== AAC_LC || rateIndex === -1)
        throw new Error(`AAC of type ${codec.core}`)
      const parts: Part[] = []
      for (let n = from; n < to; n += 1) {
        const frame = frameOf(n)
        const size = frame.length + ADTS_HEADER
        if (size > MAX_ADTS) throw new Error('a frame too long')
        parts.push(
          [
            0xff,
            0xf1,
            ((AAC_LC - 1) << 6) | (rateIndex << 2) | (codec.channels >> 2),
            ((codec.channels & 3) << 6) | (size >> 11),
            (size >> 3) & 255,
            ((size & 7) << 5) | 31,
            0xfc,
          ],
          frame,
        )
      }
      return joined(parts)
    },
  }
}
