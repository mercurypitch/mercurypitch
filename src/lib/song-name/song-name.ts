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
import { PLUS, withoutPhoneNumbers } from './phone-number'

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

type Extra = 'guests' | 'album' | false

export interface NamePart {
  readonly words: readonly NameWord[]
  /** In brackets, or after "feat.": rarely the song's name. */
  readonly aside: boolean
  /** Neither band nor title: who else sings, after "feat.", or the album. */
  readonly extra: Extra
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
  new Set(list.trim().split(/\s+/).map(foldWord))

/** Filler wherever it stands: no song is looked for by these. */
const ALWAYS = words(`
  karaoke karaoké karoake karaokê instrumental instrumentals playback backing
  lyric lyrics lyrical songtext letra letras tekst tekstom matrica matrice
  official officiel oficial offizielles offizieller offiziell remaster
  remastered remasterizado remasterizada hd hq uhd 4k 8k 8d mv kbps khz mp3 mp4 m4a wav flac
  webm vevo youtube youtubemp3 karafun zoomkaraoke singking y2mate yt5s yt1s
  ytmp3 snapsave savefrom tubidy spotifydown spotdownloader videoplayback
  visualizer visualiser topic vocals paroles testo inst ktv караоке минус
  минусовка текст カラオケ 노래방 伴奏
`)

/** Filler only at the end of a part, or as the whole of one: "(live)" is,
 *  "Live Forever" is not. */
const AT_THE_END = words(`
  cc live video videos clip audio music musik musica song songs version
  versión versao cover acoustic acoustique acustico akustik unplugged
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

/** Filler that titles are made of: "Original Sin", "Higher", "On and On". */
const SMALL_WORDS = words('on in of by from and the no with without sin')
const IN_TITLES = new Set([
  ...SMALL_WORDS,
  ...words(`
    radio music musik musica melody melodie melodia single free original sing
    along higher lower clean live
  `),
])

/** And those that say what kind of file it is once more filler follows:
 *  "radio edit", "music video", "original key". */
const SETTLED_BY_NEXT = words(`
  music musik musica radio single original album male female voice tone
`)

/** Words of a version that is another song to sing: "(English Version)",
 *  "(Part 2)", "(Remix)". Worth a question of their own. */
const VERSION_WORDS = words(`
  part remix reprise english englisch englische inglés anglais engleski
  spanish spanisch spanische español espagnol deutsch deutsche german alemán
  allemand french französisch französische français francés italian italiano
  italienisch japanese japanisch japonés korean koreanisch chinese mandarin
  cantonese portuguese português russian hindi arabic hrvatski
`)

/** Who makes karaoke tracks, beside the word: "(Sing King Karaoke)". */
const MAKERS = words(`
  sing king stingray zoom sunfly party tyme karafun singa
`)

/** Said beside a song's name, they name no other song, wherever they stand.
 *  Short on purpose: see `isHarmless`. */
const HARMLESS = words(`
  video videos clip audio version versión versao cc text texto vocal
  and und y
`)

/** And these when one of those follows: "with lyrics", "no vocals". */
const LEADS_ON = words('with mit con com sa s no without sin ohne bez')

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
  pista piste traccia faixa spur titre titolo artiste inconnu sconosciuto
  desconhecido onbekend onbekende artiest nummer трек дорожка неизвестный
  исполнитель トラック zoom meeting call whatsapp whats app telegram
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
  'com|net|org|cc|io|info|app|tv|co|nu|ru|ws|pw|biz|mobi|xyz|site|online|pro|fm|club|top|link|download'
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
  /[\s_]*\b(?:in[\s_]the[\s_]style[\s_]of|(?:as[\s_])?made[\s_](?:famous|popular)[\s_]by|(?:originally|as)[\s_]performed[\s_]by|im[\s_]stil[\s_]von|al[\s_]estilo[\s_]de|u[\s_]stilu)\b[\s_]*/giu

/** A video's id at the end of a name, as download tools add it: eleven
 *  characters with a digit among the letters, or two runs of capitals. */
const VIDEO_ID =
  /[- [(](?=[\w-]*[a-z])(?=[\w-]{0,9}\d[\w-]|[\w-]*[A-Z]{2}[\w-]*[a-z\d-][\w-]*[A-Z]{2})(?=[\w-]*[A-Z])[\w-]{11}(?=[-.\s\])]|$)/

/**
 * Whether eleven such characters are an id and not words: "Day-21-Guns" and
 * "Remix_1080p" have as many. An id falls into many short pieces, most of
 * them in one stretch. Tried on 20,000 random ids and 54,720 names: four ids
 * in five go, and four names lose a word. An id left in costs a tap; a title
 * taken for one costs the song.
 */
function isAnId(text: string): boolean {
  const pieces = (part: string): number =>
    part.match(/[A-Z]?[a-z]+|[A-Z]+|\d+/g)?.length ?? 0
  const parts = text.split(/[-_]/)
  const last = foldWord(parts[parts.length - 1])
  const ends = isMark(last) || ALWAYS.has(last) || AT_THE_END.has(last)
  // One without a digit: "AIOFwFLDXUI".
  if (/^[A-Za-z]*[A-Z]{2}[a-z]{1,2}[A-Z]{2}[A-Za-z]*$/.test(text)) return true
  return !ends && pieces(text) >= 5 && parts.some((part) => pieces(part) >= 4)
}

/** A date, with the time after it. A time alone may be the title: "12:51". */
const DATE =
  /\b(?:19|20)\d{2}[-_.]\d{1,2}[-_.]\d{1,2}\b(?:[\sT,]+(?:at\s+)?\d{1,2}[.:-]\d{2}(?:[.:-]\d{2})?\b)?/g

/** A number at the start that may be the band's: "50-cent-in-da-club". */
const OPENS_WITH_NUMBER = /^\s*[1-9]\d{0,2}-\p{L}/u

/** A track's place on its record: "07 ", "1-03 ", "04.", "A2.". Not "22 - ",
 *  which may be Taylor Swift's: that one is a part of its own. Nor the first
 *  word of a name that is all hyphens. */
const TRACK_NUMBER =
  /^\s*(?![1-9]\d{0,2}(?:\s+-\s|-\p{L}[^\s]*\s*(?:[([].*)?$))(?:\d{1,2}-\d{2}(?=[\s._-])|0\d{1,2}(?=[\s._-])|\d{1,3}(?=\s*[.)_-]\s*\D)|[A-D]\d{1,2}(?=\.))[\s._)-]*/u

/** `left` of a text, unless that is nothing. */
const orAll = (left: string, text: string): string =>
  /[\p{L}\p{N}]/u.test(left) ? left : text

/** Text with `pattern` taken out, unless that takes out everything. */
const without = (text: string, pattern: RegExp): string =>
  orAll(text.replace(pattern, ' '), text)

const withoutId = (text: string): string =>
  orAll(
    text.replace(VIDEO_ID, (id) => (isAnId(id.slice(1)) ? ' ' : id)),
    text,
  )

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
  if (!/\s/.test(text)) text = text.replace(PLUS, ' ')
  // NFKC: a full-width bar is a bar, and a Mac's split accents are joined.
  text = withoutId(text.normalize('NFKC')).replace(/_/g, ' ')
  text = orAll(withoutSites(text), text)
  text = withoutPhoneNumbers(text)
  // Again, for one that stood before a site.
  text = withoutId(text)
  text = without(text, DATE)
  text = without(text, TRACK_NUMBER)
  return text.replace(IN_THE_STYLE_OF, ' | ').trim()
}

// ── Cutting it up ────────────────────────────────────────────

/** Where a joined word is cut: "LikeAStoneCC", "99Luftballons". */
const CAPITALS =
  /(?<=\p{Ll})(?=\p{Lu})|(?<=\p{Lu})(?=\p{Lu}\p{Ll})|(?<=\d)(?=\p{Lu}\p{Ll})/u

/** The same without the number: "Ghetto-Gospel-2Pac" is not joined words. */
const JOINED = /(?<=\p{Ll})(?=\p{Lu})|(?<=\p{Lu})(?=\p{Lu}\p{Ll})/u

const FEATURING = /[\s(]\(?(?:feat|ft|featuring)\b\.?\s*/i

interface RawPart {
  text: string
  aside: boolean
  extra: Extra
}

const plain = (text: string): RawPart => ({ text, aside: false, extra: false })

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
    parts.push({ text: inside, aside: true, extra: guests && 'guests' })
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
      return dashed.some((piece) => JOINED.test(piece)) || dashed.length === 2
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
      extra: 'guests',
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
  const [first, ...more] = found
  const opens =
    PLACE.test(first.text) ||
    (more.length > 0 && !part.aside && OPENS_WITH_NUMBER.test(part.text))
  return sure.map((filler, i) => filler || counts || (i === 0 && opens))
}

/** Which of the filler at a part's end may be the end of its title. */
function doubtfulIn(
  found: readonly Cut[],
  filler: readonly boolean[],
  part: RawPart,
): ReadonlySet<number> {
  const doubtful = new Set<number>()
  if (part.aside) return doubtful
  if (found.length > 1 && OPENS_WITH_NUMBER.test(part.text)) doubtful.add(0)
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
  if (found.length === 0) return []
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
    const { aside, extra } = piece
    parts.push({ words: found, aside, extra })
  }
  const read = withoutAlbum(parts.map((part) => numbered(part, parts))).map(
    (part, _, all) => labelled(part, all),
  )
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
  // Nothing after it: "Taylor Swift - Red - 22" is the song.
  const ends = part === parts.filter((other) => !other.aside).at(-1)
  if (ends && !BIT_RATE.test(first.text)) return part
  const place = part === parts[0] ? others.length > 0 : others.length > 1
  return place ? { ...part, words: [{ ...first, filler: true }] } : part
}

/** One word that is not filler everywhere: a title, if there is no other. */
const isAWord = (own: readonly NameWord[]): boolean =>
  own.length === 1 && !ALWAYS.has(own[0].folded) && !isMark(own[0].text)

/** "Band - Album - 01 - Title": what stands between the band and a track's
 *  place is the album. */
function withoutAlbum(parts: readonly NamePart[]): readonly NamePart[] {
  const main = parts.filter((part) => !part.aside)
  const title = main.findIndex(({ words: [first, ...more] }, i) => {
    const place = first.filler && /^\d{1,3}$/.test(first.text)
    // Not "320 kbps" or "2 key lower": a title has to follow. After the
    // number alone it may be a word like "No".
    const next = more.length > 0 ? [] : (main.at(i + 1)?.words ?? [])
    const follows =
      [...more, ...next].some((word) => !word.filler) || isAWord(next)
    return place && i > 1 && follows
  })
  if (title < 0) return parts
  const album = new Set(main.slice(1, title))
  const named = main.at(title + 1)
  return parts.map((part) => {
    if (album.has(part)) return { ...part, aside: true, extra: 'album' }
    if (part !== named || !isAWord(part.words)) return part
    return { ...part, words: [{ ...part.words[0], filler: false }] }
  })
}

const CREDIT = words('by from von od par por')

/** Filler in a label, but not at the end of a title: "(duet karaoke)",
 *  "(playback com letra)". */
const IN_A_LABEL = words(`
  duet duett dueto com avec color colour coded performance vietsub cdg clipe
  videoclip videoclipe
`)

/** With one of these a label says which key it is in: "Lower Key -2", "in A
 *  minor". */
const KEYS = words('key tone tonart minor major moll dur')

/** Known filler, or two of it run together: "Versionfrom". */
function isFillerInALabel(folded: string): boolean {
  const known = (word: string): boolean =>
    AT_THE_END.has(word) || ALWAYS.has(word) || IN_A_LABEL.has(word)
  if (known(folded)) return true
  for (let at = 4; at <= folded.length - 4; at++) {
    if (known(folded.slice(0, at)) && known(folded.slice(at))) return true
  }
  return false
}

const VERSION = words('version versión versao')

/** The words of a guests' part, an album or a label that tell no version from
 *  another: filler, wherever it stands in one, and who sings along or made
 *  it, or when. "Karaoke by Sing King", "Official Video 2019". Any other word
 *  may: "ft. Bo Reed Swedish Version", "Turkish Cover". */
export function detailsIn(part: NamePart): ReadonlySet<NameWord> {
  const { words: own, extra } = part
  const has = (list: ReadonlySet<string>, from = 0): boolean =>
    own.slice(from).some((word) => list.has(word.folded))
  const by = extra === false ? own.findIndex((w) => CREDIT.has(w.folded)) : 0
  const credit = by >= 0 && !has(VERSION, by) ? by : own.length
  const karaoke = own.some((word) => word.folded === 'karaoke')
  // "Lower Key -2", "in A minor", but not "Major Lazer Remix".
  const keys =
    has(KEYS) && (karaoke || own.some(({ text }) => KEY_NAME.test(text)))
  return new Set(
    own.filter(({ text, folded }, i) => {
      if (VERSION_WORDS.has(folded)) return false
      if (i >= credit || isFillerInALabel(folded)) return true
      if (karaoke && MAKERS.has(folded)) return true
      if (keys) {
        const step = /^\d{1,2}$/.test(text) || KEY_NAME.test(text)
        if (step || KEYS.has(folded)) return true
      }
      return /^(?:19|20)\d\d$/.test(text)
    }),
  )
}

/** A part that starts and ends in filler is a maker's label, whoever it
 *  names: "Karaoke Version from Zoom Karaoke". Not when it is all there is. */
function labelled(part: NamePart, parts: readonly NamePart[]): NamePart {
  const { words: own } = part
  const last = own[own.length - 1]
  const [first] = own
  const label =
    first.filler &&
    !first.doubtful &&
    !PLACE.test(first.text) &&
    last.filler &&
    !last.doubtful
  const others = parts.some(
    (other) => other !== part && other.words.some((word) => !word.filler),
  )
  if (!label || !others) return part
  // "(Official Swedish Version)" is a label that says which song it is.
  const details = detailsIn(part)
  const filler = own.map((word) =>
    word.filler || details.has(word)
      ? { ...word, filler: true, doubtful: false }
      : word,
  )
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

/**
 * Whether a word left over beside a band and a title can name no other song.
 *
 * Lyrics go on unasked only when all that is left is this, so the list says
 * what is known to be harmless and everything else is not: a word missing
 * here costs the singer one tap, one too many puts on another song.
 */
export function isHarmless(text: string, next?: string): boolean {
  const known = (word: string): boolean =>
    isMark(word) || ALWAYS.has(foldWord(word)) || HARMLESS.has(foldWord(word))
  if (known(text)) return true
  return next !== undefined && LEADS_ON.has(foldWord(text)) && known(next)
}

/** What an aside says about which of two songs it is: "(Part 2)", "(English
 *  Version)", "(Taylor's Version)". Empty when it says nothing of the kind. */
export function versionIn(part: NamePart): readonly NameWord[] {
  if (!part.aside || part.extra === 'album') return []
  const details = detailsIn(part)
  const said = part.words.filter((word) => !word.filler && !details.has(word))
  const tells =
    part.words.some((word) => VERSION.has(word.folded)) ||
    said.some((w) => /^\d+$/.test(w.text) || VERSION_WORDS.has(w.folded))
  return tells ? said : []
}

/** Filler that is a title: "Y.M.C.A.", "Radio", "On and On". */
function isATitleItself(own: readonly NameWord[]): boolean {
  const told = own.filter(
    ({ folded }) => !ALWAYS.has(folded) && !AT_THE_END.has(folded),
  )
  if (told.length > 2 && told.every(({ text }) => /^\p{L}$/u.test(text))) {
    return true
  }
  const rest = own.filter(({ folded }) => !ALWAYS.has(folded))
  return (
    rest.length > 0 &&
    rest.every(({ folded }) => IN_TITLES.has(folded)) &&
    // "With lyrics" is no title.
    (rest.length === own.length ||
      rest.some((word) => !SMALL_WORDS.has(word.folded)))
  )
}

/** Whether the name could hold a song: not "Recording (4)", not "AUD-0007". */
export function namesASong(name: SongName): boolean {
  const all = name.parts.flatMap((part) => part.words)
  const isRecorders = ({ folded }: NameWord): boolean =>
    RECORDER.has(folded.replace(/\d+$/, ''))
  const own = all.some(
    (word) =>
      !word.filler &&
      !isRecorders(word) &&
      !/^\d+$/.test(word.text) &&
      // One letter alone, or a hash ("a3f9c2d17e"), names nothing.
      word.folded.length > 1 &&
      !/^(?=(?:\D*\d){3})[0-9a-f]{8,}$/.test(word.folded),
  )
  if (own) return true
  if (all.some(isRecorders)) return false
  // "505 (Official Video)", but not "555-0100".
  const told = name.parts
    .flatMap((part) => (part.aside ? [] : part.words))
    .filter(({ folded }) => !ALWAYS.has(folded) && !AT_THE_END.has(folded))
  if (told.length === 1 && /^[1-9]\d{2,3}$/.test(told[0].text)) return true
  // Titles of nothing else, whatever stands beside: "Higher - Official Video".
  return name.parts.some((part) => !part.aside && isATitleItself(part.words))
}

/** A name of one part whose end is filler, and may be the title after all:
 *  "INXS Original Sin", "Ed Sheeran Sing". */
export function mayEndInATitle(name: SongName): NamePart | null {
  const [part, ...more] = name.parts.filter((other) => !other.aside)
  if ((part as NamePart | undefined) === undefined || more.length > 0) {
    return null
  }
  const from = part.words.findLastIndex((word) => !word.filler) + 1
  const end = part.words.slice(from)
  const may =
    from > 0 &&
    end.length > 0 &&
    end.every(({ folded }) => IN_TITLES.has(folded))
  return may ? part : null
}
