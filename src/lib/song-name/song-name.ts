// ============================================================
// A song file's name, read into the words that name the song
// ============================================================
//
// A song is saved under the name of the file it came from, and a downloaded
// file is called "Audioslave•LikeAStoneCCKaraokeInstrumental[site.com]".
// LRCLIB finds a song only when every word asked for is in its record, so one
// "karaoke" too many, or two words written as one, finds nothing.
//
// Here a name becomes words, each marked as part of the song or as filler
// (what kind of file it is, where it came from), and the parts the name's own
// separators make of it. Filler is marked and never thrown away: "Live and
// Let Die" and Drake's "Karaoke" are songs, and song-match.ts looks for a
// record's title in every word of the name.
//
// Nothing here asks the network. Tests: song-name.test.ts and, over a list of
// made-up file names, file-names.test.ts.

import { stripAudioExtension } from '../audio-file-name'

export interface NameWord {
  /** As it is written in the name: "Männer", "LikeAStone" cut to "Like". */
  readonly text: string
  /** Folded for comparing (`foldWord`). */
  readonly folded: string
  /** What kind of file it is or where it came from, not what song it is. */
  readonly filler: boolean
  /** Filler by its place alone, and a word titles end in: "Love Song". It is
   *  asked for first, and a record without it is not the song for sure. */
  readonly doubtful: boolean
  /** The word it was cut from, when a joined word was cut: "LikeAStone". */
  readonly joined: number
}

export interface NamePart {
  readonly words: readonly NameWord[]
  /** In brackets, or after "feat.": rarely the song's name. */
  readonly aside: boolean
  /** Who else sings, after "feat.". */
  readonly guests: boolean
}

export interface SongName {
  readonly parts: readonly NamePart[]
  /** Its words are joined ("LikeAStone"), so it is asked for cut up. */
  readonly tight: boolean
}

// ── Folding ──────────────────────────────────────────────────

const LETTERS: Readonly<Record<string, string>> = {
  đ: 'd',
  ð: 'd',
  ß: 'ss',
  ø: 'o',
  æ: 'a',
  œ: 'o',
  ł: 'l',
  ı: 'i',
}

/**
 * A word with what people write differently taken out: case, accents, and the
 * letters written for a missing accent. "Grönemeyer", "Groenemeyer" and
 * "Gronemeyer" are one word, and so are "Đorđe" and "Djordje".
 */
export function foldWord(word: string): string {
  const folded = word
    .toLowerCase()
    .replace(/[đðßøæœłı]/g, (letter) => LETTERS[letter] ?? letter)
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .replace(/([aou])e/g, '$1')
    .replace(/dj/g, 'd')
  return folded === 'pt' ? 'part' : folded
}

// ── Filler ───────────────────────────────────────────────────

const words = (list: string): ReadonlySet<string> =>
  new Set(list.split(/\s+/).map(foldWord))

/** Filler wherever it stands: no song is looked for by these. */
const ALWAYS = words(`
  karaoke karaoké karoake karaokê instrumental instrumentals playback backing
  lyric lyrics lyrical songtext letra letras tekst tekstom matrica matrice
  official officiel oficial offizielles offizieller offiziell remaster
  remastered remasterizado remasterizada hd hq uhd 4k 8k mv kbps khz mp3 mp4 m4a wav flac
  webm vevo youtube youtubemp3 karafun zoomkaraoke singking y2mate yt5s yt1s
  ytmp3 snapsave savefrom tubidy spotifydown spotdownloader videoplayback
  visualizer visualiser topic vocals paroles testo караоке минус минусовка
  текст
`)

/** Filler only at the end of a part, or as the whole of one: "(live)" is,
 *  "Live Forever" is not. */
const AT_THE_END = words(`
  cc live video videos clip audio music musik musica song songs version
  versión versao cover acoustic acoustique acustico akustik unplugged remix
  mix edit radio original demo track tracks full album single explicit clean
  with without no mit ohne con sin s sa bez text texto riječi vocal voice
  guide melody melodie melodia lead pista podloga prateći pratećim vokalima
  screen onscreen sing along singalong lower higher key tone male female free
  download extended studio session cd dvd from and the of in on by official
  piano guitar gitarre guitarra gitara bonus deluxe edition
`)

/** Those of them a title may well end in: "Love Song", "Come On". */
const ENDS_TITLES = words(`
  song songs music musik musica melody melodie melodia voice radio single
  original album tone key male female free on in of by from and the
`)

/** And those that say what kind of file it is once more filler follows:
 *  "radio edit", "music video", "original key". */
const SETTLED_BY_NEXT = words(`
  music musik musica radio single original album male female voice tone
`)

/** What a phone or a recorder calls a file. A name of nothing else has no
 *  song in it. */
const RECORDER = words(`
  recording recordings record rec voice memo memos aud ptt vid img audio
  track untitled unknown take new final master mixdown mix bounce export
  project session test demo sample file sound copy draft aufnahme neue neuer
  sprachmemo grabación grabacion nueva nuevo nota de voz snimka snimak
  zvucni zapis novi nova glasovna wav am pm at
  artist artists various title titel album unbekannt unbekannter künstler
  interpret artista desconocido varios nepoznat nepoznati izvođač none null
`)

const MARKS: ReadonlyArray<RegExp> = [
  // A bit rate, a sample rate or a picture's height.
  /^\d{2,4}(?:k|kbps|kbit|kbs|hz|khz|p|fps)$/i,
  // A timestamp, a date or a store's number.
  /^\d{5,}$/,
  // WhatsApp's count.
  /^WA\d{3,}$/i,
]

/** A key, where a karaoke file says which one it was moved to. */
const KEY_NAME = /^[A-H](?:b|#|♭|♯)?m?$/

// ── Cleaning the text ────────────────────────────────────────

const SITE_ENDINGS =
  'com|net|org|cc|io|info|app|tv|co|nu|ru|ws|pw|biz|mobi|xyz|site|online|pro|fm|club|top|link|live|download'
/** Endings that are words as well: a site only as "name.is", one dot. */
const WORD_ENDINGS = 'is|to|me|it|in|la|so|be|us'
const SITE = new RegExp(
  `(?<![\\p{L}\\p{N}.])(?:www\\.(?:[\\p{L}\\p{N}-]+\\.)+\\p{L}{2,}|(?:[a-z0-9-]+\\.)+(?:${SITE_ENDINGS})|[a-z0-9-]+\\.(?:${WORD_ENDINGS}))(?![\\p{L}\\p{N}.])`,
  'giu',
)

/** What sites of this kind are called, a word at a time: "youtube-to-mp3". */
const SITE_WORDS = words(`
  mp3 mp3s mp4 free youtube yt to my download downloader converter convert
  online tube
`)

/** Text without the sites in it. Download sites glue their own name to both
 *  ends: "site.cc_band-and-title-site.org" is one word up to its dot. */
function withoutSites(text: string): string {
  return text.replace(SITE, (site: string, at: number) => {
    const pieces = site.slice(0, site.indexOf('.')).split('-')
    if (pieces.length === 1) return ' '
    const after = text.slice(at + site.length).replace(SITE, ' ')
    const opens = !/[\p{L}\p{N}]/u.test(text.slice(0, at))
    if (opens && hasOwnWords(after)) return ' '
    let from = pieces.length - 1
    if (SITE_WORDS.has(foldWord(pieces[from]))) {
      while (from > 0 && SITE_WORDS.has(foldWord(pieces[from - 1]))) from--
    }
    return `${pieces.slice(0, from).join('-')} `
  })
}

const hasOwnWords = (text: string): boolean =>
  text.split(/[^\p{L}\p{N}]+/u).some((word) => {
    const folded = foldWord(word)
    return (
      /\p{L}{2}/u.test(word) &&
      !ALWAYS.has(folded) &&
      !AT_THE_END.has(folded) &&
      !isMark(word)
    )
  })

const IN_THE_STYLE_OF =
  /[\s_]*\b(?:in[\s_]the[\s_]style[\s_]of|(?:as[\s_])?made[\s_]famous[\s_]by|(?:originally|as)[\s_]performed[\s_]by|im[\s_]stil[\s_]von|al[\s_]estilo[\s_]de|u[\s_]stilu)\b[\s_]*/giu

/** A video's id at the end of a name, as download tools add it: eleven
 *  characters with a digit among the letters, or two runs of capitals. */
const VIDEO_ID =
  /[- [(](?=[\w-]*[a-z])(?=[\w-]{0,9}\d[\w-]|[\w-]*[A-Z]{2}[\w-]*[a-z\d-][\w-]*[A-Z]{2})(?=[\w-]*[A-Z])[\w-]{11}(?=[-.\s\])]|$)/

const DATE_OR_TIME =
  /\b(?:19|20)\d{2}[-_.]\d{1,2}[-_.]\d{1,2}\b|\b\d{1,2}[.:]\d{2}(?:[.:]\d{2})?\b/g

/** A track's place on its record: "07 ", "1-03 ", "04.", "A2.". Not "22 - ",
 *  which may be Taylor Swift's: that one is a part of its own. */
const TRACK_NUMBER =
  /^\s*(?![1-9]\d{0,2}\s+-\s)(?:\d{1,2}-\d{2}(?=[\s._-])|0\d{1,2}(?=[\s._-])|\d{1,3}(?=\s*[.)_-]\s*\D)|[A-D]\d{1,2}(?=\.))[\s._)-]*/

/** `left` of a text, unless that is nothing. */
const orAll = (left: string, text: string): string =>
  /[\p{L}\p{N}]/u.test(left) ? left : text

/** Text with `pattern` taken out, unless that takes out everything. */
const without = (text: string, pattern: RegExp): string =>
  orAll(text.replace(pattern, ' '), text)

function decoded(text: string): string {
  if (!/%[0-9a-f]{2}/i.test(text)) return text
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

function cleaned(raw: string): string {
  let text = raw
  // Twice: "Song.FLAC.flac".
  text = stripAudioExtension(stripAudioExtension(text.trim()))
  text = decoded(text)
  if (!/\s/.test(text)) text = text.replace(/\+/g, ' ')
  // NFKC: a full-width bar is a bar, and a Mac's split accents are joined.
  text = text.normalize('NFKC').replace(/_/g, ' ')
  text = orAll(withoutSites(text), text)
  text = without(text, VIDEO_ID)
  text = without(text, DATE_OR_TIME)
  text = without(text, TRACK_NUMBER)
  return text.replace(IN_THE_STYLE_OF, ' | ').trim()
}

// ── Cutting it up ────────────────────────────────────────────

/** Where a joined word is cut: "LikeAStoneCC", "99Luftballons". */
const CAPITALS =
  /(?<=\p{Ll})(?=\p{Lu})|(?<=\p{Lu})(?=\p{Lu}\p{Ll})|(?<=\d)(?=\p{Lu}\p{Ll})/u

const FEATURING = /[\s(]\(?(?:feat|ft|featuring)\b\.?\s*/i

interface RawPart {
  text: string
  aside: boolean
  guests: boolean
}

const plain = (text: string): RawPart => ({ text, aside: false, guests: false })

/** The parts brackets make: what is in them stands aside. */
function byBrackets(text: string): RawPart[] {
  const parts: RawPart[] = []
  let last = 0
  for (const found of text.matchAll(
    /\(([^()]*)\)?|\[([^\]]*)\]?|\{([^}]*)\}?|【([^】]*)】?/g,
  )) {
    parts.push(plain(text.slice(last, found.index)))
    const inside = found[1] ?? found[2] ?? found[3] ?? found[4] ?? ''
    const guests = FEATURING.test(` ${inside}`)
    parts.push({ text: inside, aside: true, guests })
    last = found.index + found[0].length
  }
  parts.push(plain(text.slice(last)))
  return parts
}

function bySeparators(text: string): string[] {
  const parts = text.split(
    /\s*[•·∙●|~–—►▶]+\s*|\s+[-:/]+\s+|:\s+|^\s*-\s+|\s+-\s*$/u,
  )
  // "Toto-Africa", but not "Jay-Z - 99 Problems" or "wake-me-up-lyrics".
  if (parts.length === 1) {
    const dashed = text.split('-')
    if (dashed.length === 2 || (dashed.length < 6 && !/\s/.test(text))) {
      return dashed.some((piece) => CAPITALS.test(piece)) || dashed.length === 2
        ? dashed
        : parts
    }
  }
  return parts
}

/** A part's guests go aside: "Eminem ft Rihanna" is Eminem. */
function withoutGuests(part: RawPart): RawPart[] {
  if (part.aside) return [part]
  const at = FEATURING.exec(` ${part.text}`)
  if (at === null || at.index === 0) return [part]
  return [
    plain(part.text.slice(0, at.index)),
    {
      text: part.text.slice(at.index + at[0].length - 1),
      aside: true,
      guests: true,
    },
  ]
}

function isMark(text: string): boolean {
  return MARKS.some((mark) => mark.test(text))
}

interface Cut {
  text: string
  folded: string
  joined: number
  label: boolean
}

/** A track's place in front of a later part: "Band - 03 Title". */
const PLACE = /^0\d$/

/** What a number counts, or a bit rate with nothing after it: "-2 key",
 *  "320 kbps". Any other may be the title: "505 lyrics". */
const UNITS = words(
  'key keys tone tones semitone semitones kbps kbit khz hz bpm bit fps',
)
const BIT_RATE = /^(?:64|96|128|160|192|256|320)$/

const mayBeTheTitle = (found: readonly Cut[], i: number): boolean =>
  /^[1-9]\d{0,2}$/.test(found[i].text) &&
  !BIT_RATE.test(found[i].text) &&
  !(i + 1 < found.length && UNITS.has(found[i + 1].folded))

/** Which of a part's words are filler wherever they stand. */
function fillerAnywhere(found: readonly Cut[], part: RawPart): boolean[] {
  const sure = found.map(
    ({ text, folded, label }) => label || ALWAYS.has(folded) || isMark(text),
  )
  // "(2)" counts copies; the 2 of "(Part 2)" is the song's.
  const counts =
    part.aside && found.every(({ text }, i) => sure[i] || /^\d+$/.test(text))
  return sure.map(
    (filler, i) => filler || counts || (i === 0 && PLACE.test(found[i].text)),
  )
}

/** Which of the filler at a part's end may be the end of its title. */
function doubtfulIn(
  found: readonly Cut[],
  filler: readonly boolean[],
  part: RawPart,
): ReadonlySet<number> {
  const doubtful = new Set<number>()
  if (part.aside) return doubtful
  for (let i = filler.lastIndexOf(false) + 1; i < found.length; i++) {
    const { folded, label } = found[i]
    const more = i + 1 < found.length
    const number = mayBeTheTitle(found, i)
    if (label || ALWAYS.has(folded)) break
    if (!number && !ENDS_TITLES.has(folded)) break
    if (more && SETTLED_BY_NEXT.has(folded)) break
    doubtful.add(i)
  }
  return doubtful
}

/** The words of a part, with the filler at its end marked. */
function wordsOf(part: RawPart, from: number): NameWord[] {
  const found: Cut[] = []
  // An apostrophe joins ("Don't"), and any other mark is a gap.
  const chunks = part.text
    .replace(/['’`´]/g, "'")
    .split(/[^\p{L}\p{N}\p{M}'#♭♯&]+/u)
    .filter((chunk) => /[\p{L}\p{N}]/u.test(chunk))
  chunks.forEach((chunk, index) => {
    // Before it is cut: "KaraFun" is one name.
    const label = ALWAYS.has(foldWord(chunk))
    for (const text of chunk.split(CAPITALS)) {
      const folded = foldWord(text)
      if (folded === '') continue
      found.push({ text, folded, joined: from + index, label })
    }
  })
  const filler = fillerAnywhere(found, part)
  for (let i = found.length - 1; i >= 0; i--) {
    const { text, folded } = found[i]
    const said = filler[i] || AT_THE_END.has(folded)
    const key =
      KEY_NAME.test(text) &&
      (part.aside || filler.includes(true) || (i === 0 && /[b#♭♯]/.test(text)))
    // "320" and "2" beside filler belong to it: "-2 key", "128 kbps".
    const count = /^\d{1,3}$/.test(text) && filler[i + 1] === true
    // "Remastered 2011".
    const year =
      /^(?:19|20)\d\d$/.test(text) && i > 0 && ALWAYS.has(found[i - 1].folded)
    if (!said && !key && !count && !year) break
    filler[i] = true
  }
  const doubtful = doubtfulIn(found, filler, part)
  return found.map(({ text, folded, joined }, i) => ({
    text,
    folded,
    joined,
    filler: filler[i],
    doubtful: doubtful.has(i),
  }))
}

/** Whether most of the words that name the song are several in one. */
function mostlyJoined(parts: readonly NamePart[]): boolean {
  const pieces = new Map<number, number>()
  for (const part of parts) {
    if (part.aside) continue
    for (const word of part.words) {
      if (word.filler) continue
      pieces.set(word.joined, (pieces.get(word.joined) ?? 0) + 1)
    }
  }
  const counts = [...pieces.values()]
  return counts.filter((count) => count > 1).length * 2 > counts.length
}

/** A song's name in parts and words. `raw` is a file's name, a tag or what
 *  the singer typed. */
export function readSongName(raw: string): SongName {
  const text = cleaned(raw)
  const pieces: RawPart[] = byBrackets(text)
    .flatMap((part) =>
      part.aside ? [part] : bySeparators(part.text).map(plain),
    )
    .flatMap(withoutGuests)
  const gaps = pieces.some(
    (part) => !part.aside && /\S\s+\S/.test(part.text.trim()),
  )
  const parts: NamePart[] = []
  let joined = 0
  for (const piece of pieces) {
    const found = wordsOf(piece, joined)
    if (found.length === 0) continue
    joined = found[found.length - 1].joined + 1
    const { aside, guests } = piece
    parts.push({ words: found, aside, guests })
  }
  const read = parts
    .map((part) => numbered(part, parts))
    .map((part) => labelled(part, parts))
  return { parts: read, tight: !gaps || mostlyJoined(read) }
}

/** "22 - Taylor Swift", "12 - Wonderwall", "Oasis - 12 - Wonderwall": the song
 *  or a track's place, so filler that song-match.ts still takes for a title.
 *  "Prince - 7" has no other title: that one is the song's. */
function numbered(part: NamePart, parts: readonly NamePart[]): NamePart {
  const [first, ...more] = part.words
  if (more.length > 0 || !/^\d{1,3}$/.test(first.text)) return part
  const others = parts.filter(
    (other) =>
      other !== part &&
      !other.aside &&
      other.words.some((word) => !word.filler),
  )
  const place = part === parts[0] ? others.length > 0 : others.length > 1
  return place ? { ...part, words: [{ ...first, filler: true }] } : part
}

/** A part that starts and ends in filler is a maker's label, whoever it
 *  names: "Karaoke Version from Zoom Karaoke". Not when it is all there is. */
function labelled(part: NamePart, parts: readonly NamePart[]): NamePart {
  const { words: own } = part
  const last = own[own.length - 1]
  const label =
    own[0].filler && !PLACE.test(own[0].text) && last.filler && !last.doubtful
  const others = parts.some(
    (other) => other !== part && other.words.some((word) => !word.filler),
  )
  if (!label || !others) return part
  const filler = own.map((word) => ({ ...word, filler: true, doubtful: false }))
  return { ...part, words: filler }
}

/** Whether `text` is what a program writes where it knows no better:
 *  "Unknown Artist", "Track 1", "Titel 03". */
export function isAPlaceholder(text: string): boolean {
  const said = text.split(/[^\p{L}\p{N}]+/u).filter((word) => word !== '')
  return (
    said.length === 0 ||
    PLACE.test(text.trim()) ||
    (/\p{L}/u.test(text) &&
      said.every(
        (word) =>
          RECORDER.has(foldWord(word).replace(/\d+$/, '')) ||
          /^\d+$/.test(word),
      ))
  )
}

/** Filler whatever stands around it: "karaoke", "lyrics". */
export const isAlwaysFiller = (folded: string): boolean => ALWAYS.has(folded)

/** Whether the name could hold a song: not "Recording (4)", not "AUD-0007". */
export function namesASong(name: SongName): boolean {
  return name.parts.some((part) =>
    part.words.some(
      (word) =>
        !word.filler &&
        !RECORDER.has(word.folded.replace(/\d+$/, '')) &&
        !/^\d+$/.test(word.text) &&
        // One letter alone, or a hash ("a3f9c2d17e"), names nothing.
        word.folded.length > 1 &&
        !/^(?=(?:\D*\d){3})[0-9a-f]{8,}$/.test(word.folded),
    ),
  )
}
