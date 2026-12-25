// ============================================================
// Is this record the song the file is named after?
// ============================================================
//
// A search of LRCLIB answers with up to twenty records, and any of them may
// be another song: "Metalica - Enter Sandman karaoke" has one hit, by
// "Karaoke Box". So a record counts only when its band and its title both
// stand in the file's name, side by side or apart, and how much of the name
// the two explain says how sure that is.
//
//   sure     both stand there word for word, and neither side has a word
//            left over that could make it another song
//   close    one of them is spelled a little differently ("Metalica"), or
//            there is such a word, a "2" or a "(Part 1)": worth offering,
//            never worth using without asking
//
// Tests: song-match.test.ts, file-names.test.ts.

import type { LyricsSearchMatch } from '../lrclib-record'
import type { NameWord, SongName } from './song-name'
import { foldWord, isAlwaysFiller, readSongName } from './song-name'

export interface SongMatch {
  readonly record: LyricsSearchMatch
  /** The band and the title that stand in the name, as the record has them. */
  readonly artist: string
  readonly title: string
  readonly sure: boolean
  /** The share of the name's own letters the two explain, 0 to 1. */
  readonly explained: number
  /** By the record's own band, not one its title names as well. */
  readonly direct: boolean
}

/** How much of the name must be explained to be sure, and to be offered. */
const SURE = 0.8
const CLOSE = 0.5

/** The shortest name found inside a word that has no capitals to cut it at. */
const INSIDE_FROM = 4
const JOINED_FROM = 10

// ── The name, laid out as one string ─────────────────────────

interface Laid {
  readonly text: string
  readonly words: ReadonlyArray<{
    word: NameWord
    start: number
    end: number
    /** The word's part, and whether that part stands aside. */
    part: number
    aside: boolean
    /** Guests, or a label in brackets: no part of the title. */
    apart: boolean
  }>
}

function layOut(name: SongName): Laid {
  const laid: Laid['words'][number][] = []
  let text = ''
  name.parts.forEach((part, index) => {
    // "(Karaoke by Sing King)", "(Leonard Cohen cover)".
    const label =
      part.aside &&
      part.words.some(
        ({ folded }) => isAlwaysFiller(folded) || folded === 'cover',
      )
    for (const word of part.words) {
      const start = text.length
      text += word.folded
      laid.push({
        word,
        start,
        end: text.length,
        part: index,
        aside: part.aside,
        apart: part.guests || label,
      })
    }
  })
  return { text, words: laid }
}

interface Place {
  readonly start: number
  readonly end: number
  readonly exact: boolean
}

/** Edits (one letter more, less, other or swapped) between two words, or
 *  `most + 1` as soon as it is more than `most`. */
export function editsApart(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1
  let before: number[] = []
  let above = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    let least = i
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1
      let edits = Math.min(above[j] + 1, row[j - 1] + 1, above[j - 1] + same)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        edits = Math.min(edits, before[j - 2] + 1)
      }
      row.push(edits)
      least = Math.min(least, edits)
    }
    if (least > most) return most + 1
    before = above
    above = row
  }
  return above[b.length]
}

/** Every place `wanted` (folded, no gaps) stands in the name. */
function placesOf(laid: Laid, wanted: string): Place[] {
  if (wanted === '') return []
  const places: Place[] = []
  const starts = new Set(laid.words.map((w) => w.start))
  const ends = new Set(laid.words.map((w) => w.end))
  for (
    let at = laid.text.indexOf(wanted);
    at >= 0;
    at = laid.text.indexOf(wanted, at + 1)
  ) {
    const end = at + wanted.length
    const whole = starts.has(at) && ends.has(end)
    const inside =
      wanted.length >= INSIDE_FROM &&
      laid.words.some(
        (w) => w.start <= at && w.end >= end && w.end - w.start >= JOINED_FROM,
      )
    if (whole || inside) places.push({ start: at, end, exact: true })
  }
  const most = Math.min(3, Math.floor(wanted.length / 5))
  if (places.length > 0 || most === 0) return places
  let best = most
  laid.words.forEach((first, i) => {
    for (let j = i; j < laid.words.length; j++) {
      const { end } = laid.words[j]
      const length = end - first.start
      if (length > wanted.length + most) break
      if (length < wanted.length - most) continue
      const text = laid.text.slice(first.start, end)
      const edits = editsApart(text, wanted, best)
      if (edits > best) continue
      if (edits < best) places.length = 0
      best = edits
      places.push({ start: first.start, end, exact: false })
    }
  })
  return places
}

// ── What a record says ───────────────────────────────────────

const foldAll = (text: string): string =>
  text
    .split(/[^\p{L}\p{N}\p{M}'’]+/u)
    .map(foldWord)
    .join('')

const ARTICLE = /^(?:the|die|der|das|los|las|la|el|les)\s+/i
const AND =
  /\s*(?:[&,;/+]|\s(?:and|und|y|i|et|x|vs\.?|with|feat\.?|ft\.?|featuring)\s)\s*/i

/** The ways a band may stand in a name: whole, without its article, and
 *  each of several on their own. */
function bandForms(artist: string): string[] {
  const named = artist
    .replace(/\s*[-–]\s*topic$/i, '')
    .replace(/vevo$/i, '')
    .trim()
  const all = [named, ...named.split(AND)]
  return [
    ...new Set(
      all
        .flatMap((form) => [form, form.replace(ARTICLE, '')])
        .map(foldAll)
        .filter((form) => form !== ''),
    ),
  ]
}

/** A title without what uploads add: "(Official Video)", "[HD]", "- Live". */
export function plainTitle(title: string): string {
  const bare = title
    .replace(/\s*[([{【][^)\]}】]*[)\]}】]?/g, ' ')
    .replace(
      /\s+-\s+(?:[^-]*\b(?:remaster(?:ed)?|live|version|edit|mix|mono|stereo|acoustic|instrumental|karaoke|lyrics?|video|audio)\b[^-]*)$/i,
      '',
    )
    .replace(/\s+(?:feat|ft)\b.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
  return bare === '' ? title.trim() : bare
}

/** What a title says beside its name that may make it another song: the
 *  words of "(Part 1)" and "(Spanish Version)", none of "(Official Video)",
 *  "[HD]", "(feat. Rob Thomas)" or "- Remastered 2011". */
function besides(title: string): string[] {
  const inBrackets = title.match(/[([{【][^)\]}】]*/g) ?? []
  const [, ...afterDash] = title.replace(/[([{【][^)\]}】]*/g, '').split(' - ')
  const cut = afterDash.filter((text) => plainTitle(`a - ${text}`) === 'a')
  return [...inBrackets.map((text) => text.slice(1)), ...cut]
    .filter((text) => !/^\s*(?:feat|ft|featuring|with)\b/i.test(text))
    .flatMap((text) => readSongName(text).parts)
    .flatMap((part) => part.words)
    .filter((word) => !word.filler && !/^(?:19|20)\d\d$/.test(word.text))
    .map((word) => word.folded)
}

type Reading = Pick<SongMatch, 'artist' | 'title' | 'direct'>

/** The band and title a record may mean: its own, and the two its title
 *  holds when a video's name was uploaded as the title. */
function readings(record: LyricsSearchMatch): Reading[] {
  const title = plainTitle(record.title)
  const found = [{ artist: record.artist, title, direct: true }]
  const [left, right, ...more] = title.split(/\s+[-–—|]\s+/)
  if (right !== undefined && more.length === 0) {
    // "Queen - Somebody to Love" by Queen is its own band's, named twice.
    const direct = foldAll(left) === foldAll(record.artist)
    found.push(
      { artist: left, title: right, direct },
      { artist: right, title: left, direct: false },
    )
  }
  return found
}

// ── Judging ──────────────────────────────────────────────────

/** Filler names a song only as a whole part: "Live - Lightning Crashes". A
 *  number that may be the title does anywhere: "Arctic Monkeys 505 lyrics". */
function onlyFiller(laid: Laid, place: Place): boolean {
  const held = laid.words.filter(
    (w) => w.start < place.end && w.end > place.start,
  )
  const filler = held.every(
    ({ word }) => word.filler && !(word.doubtful && /^\d+$/.test(word.text)),
  )
  if (!filler) return false
  const [first] = held
  const last = held[held.length - 1]
  const part = laid.words.filter((w) => w.part === first.part)
  return !(
    first.part === last.part &&
    !first.aside &&
    part[0] === first &&
    part[part.length - 1] === last
  )
}

const apart = (a: Place, b: Place): boolean =>
  a.end <= b.start || b.end <= a.start

/** The share of the name's own letters that `places` cover. What stands
 *  aside, and filler, count only where they are covered. */
function shareOf(laid: Laid, places: readonly Place[]): number {
  let covered = 0
  let all = 0
  for (const { word, start, end, aside } of laid.words) {
    const inside = places.reduce(
      (sum, p) =>
        sum + Math.max(0, Math.min(end, p.end) - Math.max(start, p.start)),
      0,
    )
    covered += inside
    const counts = !aside && (!word.filler || word.doubtful)
    all += counts ? end - start : inside
  }
  return all === 0 ? 0 : covered / all
}

/** Left over beside a band's name, they make no other song. */
const SMALL = new Set(
  ['the', 'die', 'and', 'und', 'y', 'by', 'von'].map(foldWord),
)

/** Whether the name has a word that `places` and the record's other words
 *  leave out: the 2 of "North Road 2", the "Song" of "Love Song". */
function leavesOut(
  laid: Laid,
  places: readonly Place[],
  others: ReadonlySet<string>,
): boolean {
  return laid.words.some(({ word, start, end, apart }) => {
    if (apart || (word.filler && !word.doubtful)) return false
    if (SMALL.has(word.folded) || others.has(word.folded)) return false
    let left = laid.text.slice(start, end)
    for (const place of places) {
      const from = Math.max(start, place.start) - start
      const to = Math.min(end, place.end) - start
      if (to > from) {
        left = left.slice(0, from) + ' '.repeat(to - from) + left.slice(to)
      }
    }
    return left
      .split(/\s+/)
      .some((rest) => rest !== '' && !isAlwaysFiller(rest))
  })
}

/** One reading of a record against the name, at its best place there. */
function matchReading(
  laid: Laid,
  record: LyricsSearchMatch,
  reading: Reading,
): SongMatch | null {
  const standing = (wanted: string): Place[] =>
    placesOf(laid, wanted).filter((place) => !onlyFiller(laid, place))
  const bands = bandForms(reading.artist).map(standing)
  const others = besides(record.title)
  const strange = others.some((word) => !laid.text.includes(word))
  let best: SongMatch | null = null
  for (const title of standing(foldAll(reading.title))) {
    // Every band of "Santana, Rob Thomas" that stands there explains more.
    const held = bands.flatMap((places) => {
      const free = places.find((place) => apart(place, title))
      return free === undefined ? [] : [free]
    })
    if (held.length === 0) continue
    const places = merged([title, ...held])
    const explained = shareOf(laid, places)
    if (explained < CLOSE) continue
    const sure =
      title.exact &&
      held.some((place) => place.exact) &&
      explained >= SURE &&
      !strange &&
      !leavesOut(laid, places, new Set(others))
    const match = { record, ...reading, sure, explained }
    if (best === null || surer(match, best) < 0) best = match
  }
  return best
}

/** Orders matches, the surest first. */
const surer = (a: SongMatch, b: SongMatch): number =>
  Number(b.sure) - Number(a.sure) || b.explained - a.explained

/** One record against the name, or null when band and title do not both
 *  stand in it. */
export function matchRecord(
  name: SongName,
  record: LyricsSearchMatch,
): SongMatch | null {
  const laid = layOut(name)
  const [best = null] = readings(record)
    .flatMap((reading) => matchReading(laid, record, reading) ?? [])
    .sort(surer)
  return best
}

/** Places that overlap ("The Smiths" and "Smiths"), as one. */
function merged(places: readonly Place[]): Place[] {
  const out: Place[] = []
  for (const place of [...places].sort((a, b) => a.start - b.start)) {
    const last = out[out.length - 1] as Place | undefined
    if (last !== undefined && place.start < last.end) {
      out[out.length - 1] = {
        ...last,
        end: Math.max(last.end, place.end),
      }
    } else {
      out.push(place)
    }
  }
  return out
}

/** Whether the record's title is one whole part of the name, whoever sings
 *  it: "Wonderwall.mp3", or a cover's "Our Choir - Zombie". */
export function hasTheTitle(
  name: SongName,
  record: LyricsSearchMatch,
): boolean {
  return name.parts.some((part) => {
    if (part.aside) return false
    const laid = layOut({ ...name, parts: [part] })
    return readings(record).some(({ title }) =>
      placesOf(laid, foldAll(title)).some(
        (place) =>
          place.exact &&
          !onlyFiller(laid, place) &&
          shareOf(laid, [place]) >= SURE,
      ),
    )
  })
}

/** The records that are the song, the surest first, and of two alike the one
 *  whose lyrics have their times, or that has lyrics at all. */
export function matchesIn(
  name: SongName,
  records: readonly LyricsSearchMatch[],
): SongMatch[] {
  const timed = ({ record }: SongMatch): number =>
    (record.syncedLyrics ?? '') !== ''
      ? 2
      : (record.plainLyrics ?? '') !== ''
        ? 1
        : 0
  return records
    .flatMap((record) => {
      const match = matchRecord(name, record)
      return match === null ? [] : [match]
    })
    .sort(
      (a, b) =>
        Number(b.sure) - Number(a.sure) ||
        Math.round((b.explained - a.explained) * 20) ||
        Number(b.direct) - Number(a.direct) ||
        timed(b) - timed(a),
    )
}
