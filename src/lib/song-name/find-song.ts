// ============================================================
// The questions a song's name asks LRCLIB, and what the answers mean
// ============================================================
//
// LRCLIB finds a record only when every word of a question is in it, so the
// order is: the name's own words without its filler, then fewer of them. It
// is a free service somebody else pays for: at most four questions a song,
// one after the other, and none after the first sure answer or the first
// one that did not come.
//
// Tests: find-song.test.ts, file-names.test.ts.

import type { LyricsSearchMatch } from '../lrclib-record'
import { extractTitle } from '../lyrics-service'
import { PLUS, withoutPhoneNumbers } from './phone-number'
import type { SongMatch } from './song-match'
import { hasTheTitle, matchesIn, matchRecord, namesNoOther } from './song-match'
import type { NamePart, NameWord, SongName } from './song-name'
import { isAlwaysFiller, mayEndInATitle, namesASong, readSongName, versionIn, } from './song-name'

export const MOST_QUESTIONS = 4

/** Asks LRCLIB one question: its records, or null when no answer came. */
export type AskLrclib = (
  question: string,
) => Promise<readonly LyricsSearchMatch[] | null>

export interface ClosestSong {
  readonly artist: string
  readonly title: string
}

export interface FoundSong {
  /** The records to choose from, the likeliest first. */
  readonly matches: readonly LyricsSearchMatch[]
  /** The first of `matches` is the song the name says, by band and title. */
  readonly sure: boolean
  /** Sure, the only answer, and no word of the name speaks against it: its
   *  lyrics may go on unasked. */
  readonly certain: boolean
  /** Not sure, and this is the closest: offered, never used unasked. */
  readonly closest: ClosestSong | null
  /** The band and title, or what is left of the name, for the field. */
  readonly query: string
  /** Every question was answered: nothing found means there is nothing. */
  readonly answered: boolean
}

const own = (part: NamePart): NameWord[] =>
  part.words.filter((word) => !word.filler)

/** Words as a question. A joined word is asked whole unless `cut`. */
function said(words: readonly NameWord[], cut: boolean): string {
  let text = ''
  let joined = -1
  for (const word of words) {
    text += (!cut && word.joined === joined ? '' : ' ') + word.text
    joined = word.joined
  }
  return text.trim()
}

/** "Aerzte" is "Arzte" to LRCLIB, which reads "Ä" as "A". */
const UMLAUT_IN_TWO = /(?<![gq])([aou])e(?=[bcdfghkmnprstvwxz]\p{L})/giu

interface Question {
  readonly text: string
  /** It has all of the name's own words. */
  readonly whole: boolean
  /** The name with nothing read into it. */
  readonly asItStands?: boolean
}

/** Whether a part of nothing but filler could be a title: "Karaoke" and
 *  "Radio", not "Official Video". */
const mayBeATitle = ({ words }: NamePart): boolean =>
  words.length === 1 || !words.some((word) => isAlwaysFiller(word.folded))

/** Every word but the certain filler: "Love Song", not "Love". */
const withDoubtful = (part: NamePart): NameWord[] =>
  part.words.filter((word) => !word.filler || word.doubtful)

/** The questions a name asks, the likeliest first. */
export function questionsOf(name: SongName): Question[] {
  const main = name.parts.filter((part) => !part.aside)
  const parts = main.filter((part) => own(part).length > 0)
  const asides = name.parts.filter((part) => part.aside && own(part).length > 0)
  // A part of nothing but filler may be the song's name after all: "Karaoke"
  // by Drake, "Radio", "22 - Taylor Swift".
  const [held] =
    parts.length < 2
      ? main.filter((part) => !own(part).length && mayBeATitle(part))
      : []

  const lead = parts.slice(0, 2)
  if (lead.length < 2 && asides.length > 0) lead.push(asides[0])
  const leads = lead.map(own)
  const all = leads.flat()
  const cut = name.tight

  const asked: Question[] = []
  const ask = (
    words: readonly NameWord[],
    whole = false,
    cutUp = cut,
  ): void => {
    const text = said(words, cutUp)
    if (text !== '' && !asked.some((question) => question.text === text)) {
      asked.push({ text, whole })
    }
  }

  // "(Part 2)" and "(English Version)" say which of two songs it is.
  const version = name.parts.flatMap(versionIn)
  if (version.length > 0) {
    ask([...all, ...version.filter((word) => !all.includes(word))], true)
  }
  const wordy = mayEndInATitle(name)
  if (wordy !== null) ask(wordy.words, true)
  const heldFirst =
    held !== undefined &&
    (all.length < 2 ||
      held.words.some((word) => word.doubtful) ||
      (held.words.length === 1 && /^[1-9]\d{0,2}$/.test(held.words[0].text)))
  if (heldFirst) ask([...all, ...held.words], true)
  ask(lead.flatMap(withDoubtful), true)
  ask(all, true)
  if (held !== undefined) ask([...all, ...held.words], true)
  const umlauts = said(all, cut).replace(UMLAUT_IN_TWO, '$1')
  if (all.length > 0 && !asked.some((question) => question.text === umlauts)) {
    asked.push({ text: umlauts, whole: true })
  }
  if (all.some((word, i) => i > 0 && word.joined === all[i - 1].joined)) {
    ask(all, true, !cut)
  }
  for (const words of fewer(parts.map(own), leads, cut)) ask(words)
  return asked
}

/** What to ask with fewer of the name's words. */
function fewer(
  parts: readonly NameWord[][],
  lead: readonly NameWord[][],
  cut: boolean,
): NameWord[][] {
  const out: NameWord[][] = []
  if (parts.length > 2) {
    // An album between the two, or an uploader before them.
    out.push([...parts[0], ...parts[2]], [...parts[1], ...parts[2]])
  }
  if (lead.length === 2) {
    // The longer part says more about which song it is.
    const [short, long] = [...lead].sort(
      (a, b) => said(a, cut).length - said(b, cut).length,
    )
    out.push(long, [...lead[0], ...lead[1].slice(0, 1)], short)
    return out
  }
  const all = lead.flat()
  const count = all.length
  if (count > 2) {
    out.push(
      all.slice(0, count - Math.max(1, Math.floor(count / 3))),
      all.slice(1),
      all.slice(0, Math.max(2, Math.ceil(count / 2))),
    )
  }
  return out
}

/** Whether there is no more to the name than one title. A part that is filler
 *  may be the title and the other the band: "Ed Sheeran - Sing". */
const isOneTitle = (name: SongName): boolean =>
  name.parts.filter(
    (part) =>
      own(part).length > 0 ||
      (!part.aside && !part.words.some((word) => isAlwaysFiller(word.folded))),
  ).length === 1

/** The name with its filler out, for the field when nothing was found. */
function tidied(name: SongName, raw: string): string {
  const wordy = mayEndInATitle(name)
  if (wordy !== null) return said(wordy.words, name.tight)
  const main = name.parts.filter((part) => !part.aside)
  const parts = main.map(withDoubtful).filter((words) => words.length > 0)
  // "Higher.mp3" is all filler, and the title.
  if (parts.length === 0) parts.push(main.flatMap((part) => part.words))
  const text = parts.map((words) => said(words, name.tight)).join(' - ')
  return text === '' ? raw.trim() : text
}

/**
 * Finds the song `raw` is the name of.
 *
 * `names` are read in order (the file's own tags, then its name), and a
 * record counts when it stands in any of them. `typed` is a question asked
 * as it is, before the name is read: what the singer wrote is not a file's
 * name, and whatever it finds is theirs to choose from.
 */
export async function findSong(
  names: readonly string[],
  ask: AskLrclib,
  typed?: string,
): Promise<FoundSong> {
  const read = names.map(readSongName).filter(namesASong)
  const raw = names[names.length - 1] ?? ''
  const field = read.length > 0 ? tidied(read[0], raw) : raw.trim()

  const own = questionsFor(read, typed)
  const isTitleAlone = read.length === 1 && isOneTitle(read[0])
  const asked: Asked[] = []
  let answered = true
  let so: Unsure = { close: null, byAll: [], byTitle: [] }
  let next = nextQuestion(own, raw, asked, so)
  while (next !== null) {
    const records = await ask(next.text)
    if (records === null) {
      answered = false
      break
    }
    const sure = read
      .flatMap((name) => matchesIn(name, records))
      .filter((match) => match.sure)
    if (sure.length > 0) return surely(read, sure, records)
    if (next.text === typed && records.length > 0) return listed(records, typed)
    asked.push({ text: next.text, found: records.length })
    so = weighed(so, read, records, next)
    // The title is all the name says: nothing more to ask it.
    if (isTitleAlone && so.byTitle.length > 0) break
    next = nextQuestion(own, raw, asked, so)
  }
  return { ...unsurely(so, field), answered }
}

function questionsFor(read: readonly SongName[], typed?: string): Question[] {
  // In turns: the tags' best question, the name's, the tags' next.
  const own = interleaved(read.map(questionsOf))
  const all = typed === undefined ? own : [{ text: typed, whole: true }, ...own]
  return all.filter(
    ({ text }, i) => all.findIndex((q) => q.text === text) === i,
  )
}

const wordsIn = (text: string): string[] =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== '')

/** The name as it was asked before any of it was read, without what is in
 *  brackets: "L'Arc~en~Ciel - HONEY (Karaoke Version)". */
function asItStood(raw: string): string {
  const text = withoutPhoneNumbers(
    extractTitle(raw).replace(/_/g, ' ').replace(PLUS, ' '),
  )
  const bare = text.replace(/[([{【][^)\]}】]*[)\]}】]/g, ' ')
  return (wordsIn(bare).length > 0 ? bare : text).replace(/\s+/g, ' ').trim()
}

interface Asked {
  readonly text: string
  /** How many records it brought. */
  readonly found: number
}

/** The next of a name's own questions, and at the end the name as it stands. */
function nextQuestion(
  own: readonly Question[],
  raw: string,
  asked: readonly Asked[],
  so: Unsure,
): Question | null {
  const at = asked.length
  // No question of its own: the name has no song in it.
  if (own.length === 0 || at >= MOST_QUESTIONS) return null
  const isLast = at >= Math.min(own.length, MOST_QUESTIONS - 1)
  const plain = asItStood(raw)
  if (isLast && mayFindMore(plain, asked, so)) {
    return { text: plain, whole: true, asItStands: true }
  }
  return own.at(at) ?? null
}

/**
 * Whether the name as it stands is worth the last question.
 *
 * Nothing in it was taken for filler or cut, so it still finds a song whose
 * name was read wrongly: "L'Arc~en~Ciel - HONEY". It can't find one when some
 * of its words alone found nothing, because LRCLIB wants all of them.
 */
function mayFindMore(
  plain: string,
  asked: readonly Asked[],
  so: Unsure,
): boolean {
  if (so.close !== null || so.byTitle.length > 0) return false
  const words = wordsIn(plain)
  return asked.every(({ text, found }) => {
    const some = wordsIn(text)
    if (found === 0) return !some.every((word) => words.includes(word))
    return some.join(' ') !== words.join(' ')
  })
}

/** What the answers so far came to, none of them sure. */
interface Unsure {
  /** The match that explains the most of its name. */
  readonly close: SongMatch | null
  /** What all of a name's words found is listed, whoever's it is; what fewer
   *  found, only where the title is the name's. */
  readonly byAll: readonly LyricsSearchMatch[]
  readonly byTitle: readonly LyricsSearchMatch[]
}

/** Of two that are not sure, the likelier: by where its title stands, then by
 *  how much of the name it explains. */
const closer = (a: SongMatch, b: SongMatch): boolean =>
  a.last === b.last ? a.explained > b.explained : a.last

function weighed(
  so: Unsure,
  read: readonly SongName[],
  records: readonly LyricsSearchMatch[],
  { whole, asItStands }: Question,
): Unsure {
  const titled = records.filter((record) =>
    read.some((name) => hasTheTitle(name, record)),
  )
  const matches = read.flatMap((name) => matchesIn(name, records))
  // The whole name says more than a part of it that found something.
  const isBetter =
    whole &&
    (so.byAll.length === 0 || (asItStands === true && records.length > 0))
  return {
    close: matches.reduce<SongMatch | null>(
      (best, match) => (best === null || closer(match, best) ? match : best),
      so.close,
    ),
    byAll: isBetter ? firstOf(titled, records) : so.byAll,
    byTitle: so.byTitle.length === 0 ? titled : so.byTitle,
  }
}

const listed = (
  matches: readonly LyricsSearchMatch[],
  query: string,
): FoundSong => ({
  matches,
  sure: false,
  certain: false,
  closest: null,
  query,
  answered: true,
})

/** `first`, then the rest of `records`. */
function firstOf(
  first: readonly LyricsSearchMatch[],
  records: readonly LyricsSearchMatch[],
): LyricsSearchMatch[] {
  const taken = new Set(first)
  return [...taken, ...records.filter((record) => !taken.has(record))]
}

/** One of the names says this song and no more, and no other says anything
 *  else: the tags may be "Ada Lane, Sea" and the file "Sea (Swedish Version)",
 *  or another song's altogether. */
function isCertain(
  read: readonly SongName[],
  record: LyricsSearchMatch,
): boolean {
  const matches = read.map((name) => matchRecord(name, record))
  return (
    matches.some((match) => match?.certain === true) &&
    matches.every((match, i) => match?.sure ?? namesNoOther(read[i], record))
  )
}

function unsurely({ close, byAll, byTitle }: Unsure, field: string): FoundSong {
  if (close === null) return listed(byAll.length > 0 ? byAll : byTitle, field)
  const { artist, title } = close
  return { ...listed(byAll, field), closest: { artist, title } }
}

function surely(
  read: readonly SongName[],
  sure: readonly SongMatch[],
  records: readonly LyricsSearchMatch[],
): FoundSong {
  const [{ artist, title }] = sure
  return {
    matches: firstOf(
      sure.map((match) => match.record),
      records,
    ),
    sure: true,
    certain: records.length === 1 && isCertain(read, records[0]),
    closest: null,
    query: `${artist} - ${title}`,
    answered: true,
  }
}

function interleaved<T>(lists: ReadonlyArray<readonly T[]>): T[] {
  const out: T[] = []
  const longest = Math.max(0, ...lists.map((list) => list.length))
  for (let i = 0; i < longest; i++) {
    for (const list of lists) if (i < list.length) out.push(list[i])
  }
  return out
}
