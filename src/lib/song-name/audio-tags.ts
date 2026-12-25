// ============================================================
// The artist and title a sound file carries inside it
// ============================================================
//
// A bought or ripped song says who sings it, in the file, whatever the file is
// called: ID3 in an MP3 (and in a WAV or AIFF chunk), "ilst" in an M4A, and
// Vorbis comments in FLAC, Ogg and Opus. Only those two fields are read, and
// only the parts of the file that hold them: a picture of the sleeve is
// stepped over, not loaded, so a 60 MB FLAC costs a few kilobytes.
//
// A file that is cut short or lies about its sizes gives no tags, never an
// error. Tests: audio-tags.test.ts builds each kind byte by byte.

export interface AudioTags {
  readonly artist?: string
  readonly title?: string
}

type Found = { artist?: string; title?: string }

/** The longest text taken from a tag: a longer one is not a name. */
const LONGEST_TEXT = 300
/** The most one tag's text may take in the file. */
const LONGEST_FIELD = 4096
/** The most boxes, chunks, frames or pages one file is followed through. */
const MOST_STEPS = 400

async function bytesAt(
  file: Blob,
  from: number,
  length: number,
): Promise<DataView> {
  const part = file.slice(from, Math.min(file.size, from + length))
  return new DataView(await part.arrayBuffer())
}

function ascii(view: DataView, at: number, length: number): string {
  let text = ''
  for (let i = at; i < at + length && i < view.byteLength; i++) {
    text += String.fromCharCode(view.getUint8(i))
  }
  return text
}

/** Bytes in no named encoding: UTF-8 if they are that, or else the Western
 *  letters they were meant to be. Programs wrote whatever their computer
 *  used, and it shows: a row of accented letters is Cyrillic, and a name
 *  that ends in "iæ" one in "ić". */
function anyLetters(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    const western = new TextDecoder('windows-1252').decode(bytes)
    const letters = (western.match(/\p{L}/gu) ?? []).join('')
    const cyrillic =
      /[\u00C0-\u00FF]{3}/.test(western) ||
      /^[\u00C0-\u00FF]{2,}$/.test(letters)
    const real = cyrillic
      ? 'windows-1251'
      : /i\u00E6(?!\p{L})/iu.test(western)
        ? 'windows-1250'
        : undefined
    return real === undefined ? western : new TextDecoder(real).decode(bytes)
  }
}

/** Text in `encoding`, or in whatever it turns out to be. */
function textOf(
  view: DataView,
  at: number,
  length: number,
  encoding?: string,
): string {
  const end = Math.min(view.byteLength, at + length)
  if (end <= at) return ''
  const bytes = new Uint8Array(view.buffer, view.byteOffset + at, end - at)
  if (encoding === undefined) return anyLetters(bytes)
  // "utf-16" may be either way round, and its first two bytes say which.
  const swapped =
    encoding === 'utf-16' && bytes[0] === 0xfe && bytes[1] === 0xff
  return new TextDecoder(swapped ? 'utf-16be' : encoding).decode(bytes)
}

/** The first value of a field, without the marks that end or pad it. */
function tidy(text: string): string | undefined {
  const [first = ''] = text
    .replace(/^\uFEFF/, '')
    .split('\0')
    .map((value) => value.trim())
    .filter((value) => value !== '')
  return first === '' || first.length > LONGEST_TEXT ? undefined : first
}

function keep(found: Found, field: keyof Found, text: string): void {
  const value = tidy(text)
  if (value !== undefined && found[field] === undefined) found[field] = value
}

const complete = (found: Found): boolean =>
  found.artist !== undefined && found.title !== undefined

// ── ID3v2, at the start of an MP3 or in a chunk ──────────────

const ID3_FIELDS: Readonly<Record<string, keyof Found>> = {
  TPE1: 'artist',
  TP1: 'artist',
  TIT2: 'title',
  TT2: 'title',
}

const ID3_ENCODINGS = [undefined, 'utf-16', 'utf-16be', 'utf-8']

/** Seven bits a byte, as ID3 writes a size. */
const syncsafe = (view: DataView, at: number): number =>
  ((view.getUint8(at) & 0x7f) << 21) |
  ((view.getUint8(at + 1) & 0x7f) << 14) |
  ((view.getUint8(at + 2) & 0x7f) << 7) |
  (view.getUint8(at + 3) & 0x7f)

interface Id3 {
  readonly version: number
  /** Where its first frame starts, and where the tag ends. */
  readonly at: number
  readonly end: number
}

async function id3At(file: Blob, from: number): Promise<Id3 | null> {
  const head = await bytesAt(file, from, 14)
  if (head.byteLength < 14 || ascii(head, 0, 3) !== 'ID3') return null
  const version = head.getUint8(3)
  if (version < 2 || version > 4) return null
  // Bytes put between others for players of 1999 (v2.4 says so by frame, and
  // rarely does it): its sizes no longer lead from one frame to the next.
  if ((head.getUint8(5) & 0x80) !== 0) return null
  let at = from + 10
  if ((head.getUint8(5) & 0x40) !== 0 && version > 2) {
    // An extended header: v2.4 counts its own four bytes, v2.3 does not.
    at += version === 4 ? syncsafe(head, 10) : head.getUint32(10) + 4
  }
  return { version, at, end: from + 10 + syncsafe(head, 6) }
}

/** A frame's name and size, at the start of `frame`, and whether its bytes
 *  are the text as it is: not packed, locked or spread apart. */
function id3Frame(
  frame: DataView,
  version: number,
): { id: string; size: number; asItIs: boolean } {
  if (version === 2) {
    const size = (frame.getUint8(3) << 16) | frame.getUint16(4)
    return { id: ascii(frame, 0, 3), size, asItIs: true }
  }
  const size = version === 4 ? syncsafe(frame, 4) : frame.getUint32(4)
  const asItIs = (frame.getUint8(9) & (version === 4 ? 0x0f : 0xc0)) === 0
  return { id: ascii(frame, 0, 4), size, asItIs }
}

async function id3v2(file: Blob, from: number): Promise<Found> {
  const found: Found = {}
  const tag = await id3At(file, from)
  if (tag === null) return found
  const header = tag.version === 2 ? 6 : 10
  let { at } = tag
  for (let step = 0; step < MOST_STEPS && at + header < tag.end; step++) {
    const head = await bytesAt(file, at, header)
    if (head.byteLength < header) break
    const { id, size, asItIs } = id3Frame(head, tag.version)
    if (!/^[A-Z0-9]+$/.test(id)) break
    const field = ID3_FIELDS[id] as keyof Found | undefined
    const fits = size > 1 && size <= LONGEST_FIELD
    if (field !== undefined && asItIs && fits) {
      const body = await bytesAt(file, at + header, size)
      const encoding = ID3_ENCODINGS[body.getUint8(0)] as string | undefined
      keep(found, field, textOf(body, 1, size - 1, encoding))
    }
    if (complete(found)) break
    at += header + size
  }
  return found
}

/** The 128 bytes an old MP3 ends in: thirty letters a field. */
async function id3v1(file: Blob): Promise<Found> {
  const found: Found = {}
  if (file.size < 128) return found
  const view = await bytesAt(file, file.size - 128, 128)
  if (ascii(view, 0, 3) !== 'TAG') return found
  keep(found, 'title', textOf(view, 3, 30))
  keep(found, 'artist', textOf(view, 33, 30))
  return found
}

// ── MP4: moov > udta > meta > ilst ───────────────────────────

const MP4_FIELDS: Readonly<Record<string, keyof Found>> = {
  '\u00A9ART': 'artist',
  '\u00A9nam': 'title',
}
/** The boxes on the way down, each with what stands before its children. */
const MP4_PATH: Readonly<Record<string, number>> = {
  moov: 0,
  udta: 0,
  meta: 4,
  ilst: 0,
}

interface Box {
  readonly type: string
  readonly size: number
  /** How much of it is its own header. */
  readonly header: number
}

/** The box at `at`, or null where there is none. */
async function boxAt(file: Blob, at: number, end: number): Promise<Box | null> {
  const head = await bytesAt(file, at, 16)
  if (head.byteLength < 8) return null
  const type = ascii(head, 4, 4)
  const size = head.getUint32(0)
  // 0: to the end of the file. 1: the size follows, in eight bytes.
  if (size === 0) return { type, size: end - at, header: 8 }
  if (size !== 1) return size < 8 ? null : { type, size, header: 8 }
  if (head.byteLength < 16) return null
  const long = head.getUint32(8) * 2 ** 32 + head.getUint32(12)
  return long < 16 ? null : { type, size: long, header: 16 }
}

/** What a tag's box says, if it is one of ours. */
async function mp4Field(
  file: Blob,
  at: number,
  { type, size, header }: Box,
  found: Found,
): Promise<void> {
  const field = MP4_FIELDS[type] as keyof Found | undefined
  if (field === undefined || size > LONGEST_FIELD) return
  // A "data" box: its own header, its kind and a language, then the text.
  const data = await bytesAt(file, at + header, size - header)
  if (ascii(data, 4, 4) !== 'data') return
  keep(found, field, textOf(data, 16, data.byteLength - 16, 'utf-8'))
}

async function mp4(file: Blob): Promise<Found> {
  const found: Found = {}
  let at = 0
  let end = file.size
  // Where to go on after each box that was opened: a "meta" with no tags in
  // it may come before the one that has them.
  const after: Array<{ at: number; end: number }> = []
  for (let step = 0; step < MOST_STEPS; step++) {
    const box = at + 8 <= end ? await boxAt(file, at, end) : null
    if (box === null) {
      const next = after.pop()
      if (next === undefined) break
      ;({ at, end } = next)
      continue
    }
    const inner = MP4_PATH[box.type] as number | undefined
    if (inner !== undefined) {
      after.push({ at: at + box.size, end })
      end = Math.min(end, at + box.size)
      at += box.header + inner
      continue
    }
    await mp4Field(file, at, box, found)
    if (complete(found)) break
    at += box.size
  }
  return found
}

// ── Vorbis comments: FLAC, Ogg Vorbis, Opus ──────────────────

function vorbisComments(view: DataView, from: number): Found {
  const found: Found = {}
  if (from + 8 > view.byteLength) return found
  let at = from + 4 + view.getUint32(from, true)
  if (at + 4 > view.byteLength) return found
  const count = view.getUint32(at, true)
  at += 4
  for (let i = 0; i < Math.min(count, MOST_STEPS); i++) {
    if (at + 4 > view.byteLength || complete(found)) break
    const length = view.getUint32(at, true)
    const text = textOf(view, at + 4, Math.min(length, LONGEST_FIELD), 'utf-8')
    const [, name = '', value = ''] =
      /^(artist|title)=([^]*)$/i.exec(text) ?? []
    if (name !== '') keep(found, name.toLowerCase() as keyof Found, value)
    at += 4 + length
  }
  return found
}

/** What is read of a file's comments, sleeve and all. */
const COMMENTS_READ = 64 * 1024

async function flac(file: Blob): Promise<Found> {
  let at = 4
  for (let step = 0; step < MOST_STEPS; step++) {
    const head = await bytesAt(file, at, 4)
    if (head.byteLength < 4) break
    const kind = head.getUint8(0)
    const size = (head.getUint8(1) << 16) | head.getUint16(2)
    if ((kind & 0x7f) === 4) {
      const block = await bytesAt(file, at + 4, Math.min(size, COMMENTS_READ))
      return vorbisComments(block, 0)
    }
    if ((kind & 0x80) !== 0) break
    at += 4 + size
  }
  return {}
}

/** The second packet of an Ogg stream. Its pages are taken as one run of
 *  bytes, which a comment longer than a page (a sleeve) breaks up: what comes
 *  before the break is still read. */
async function ogg(file: Blob): Promise<Found> {
  const view = await bytesAt(file, 0, COMMENTS_READ)
  const text = ascii(view, 0, Math.min(view.byteLength, 8192))
  const vorbis = text.indexOf('\x03vorbis')
  if (vorbis >= 0) return vorbisComments(view, vorbis + 7)
  const opus = text.indexOf('OpusTags')
  return opus >= 0 ? vorbisComments(view, opus + 8) : {}
}

// ── WAV and AIFF: chunks ─────────────────────────────────────

const RIFF_FIELDS: Readonly<Record<string, keyof Found>> = {
  IART: 'artist',
  INAM: 'title',
}

/** The fields of a WAV's own list. */
function riffInfo(list: DataView, found: Found): void {
  let at = 0
  while (at + 8 <= list.byteLength) {
    const length = list.getUint32(at + 4, true)
    const field = RIFF_FIELDS[ascii(list, at, 4)] as keyof Found | undefined
    if (field !== undefined) keep(found, field, textOf(list, at + 8, length))
    at += 8 + length + (length % 2)
  }
}

async function chunks(file: Blob, littleEndian: boolean): Promise<Found> {
  const found: Found = {}
  let at = 12
  for (let step = 0; step < MOST_STEPS && at + 8 <= file.size; step++) {
    const head = await bytesAt(file, at, 12)
    if (head.byteLength < 12) break
    const id = ascii(head, 0, 4)
    const size = head.getUint32(4, littleEndian)
    if (id.toLowerCase() === 'id3 ') {
      Object.assign(found, await id3v2(file, at + 8))
    } else if (id === 'LIST' && ascii(head, 8, 4) === 'INFO') {
      const length = Math.min(size, COMMENTS_READ)
      riffInfo(await bytesAt(file, at + 12, length), found)
    }
    if (complete(found)) break
    at += 8 + size + (size % 2)
  }
  return found
}

/** The artist and title in `file`, each only when the file has it. */
export async function readAudioTags(file: Blob): Promise<AudioTags> {
  try {
    const head = await bytesAt(file, 0, 12)
    const start = ascii(head, 0, 4)
    let found: Found = {}
    if (start === 'fLaC') found = await flac(file)
    else if (start === 'OggS') found = await ogg(file)
    else if (start === 'RIFF') found = await chunks(file, true)
    else if (start === 'FORM') found = await chunks(file, false)
    else if (ascii(head, 4, 4) === 'ftyp') found = await mp4(file)
    else {
      found = await id3v2(file, 0)
      if (!complete(found)) found = { ...(await id3v1(file)), ...found }
    }
    return found
  } catch {
    // Unreadable storage, or a file that ends inside a field.
    return {}
  }
}
