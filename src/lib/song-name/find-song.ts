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
import type { SongMatch } from './song-match'
import { hasTheTitle, matchesIn } from './song-match'
import type { NamePart, NameWord, SongName } from './song-name'
import { namesASong, readSongName } from './song-name'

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
  /** Not sure, and this is the closest: offered, never used unasked. */
  readonly closest: ClosestSong | null
  /** The band and title, or what is left of the name, for the field. */
  readonly query: string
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
}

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
    parts.length < 2 ? main.filter((part) => !own(part).length) : []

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

  const numbered = asides.filter(
    (part) => !part.guests && own(part).some((word) => /^\d+$/.test(word.text)),
  )
  // "(Part 2)" says which of two songs it is.
  if (numbered.length > 0) ask([...all, ...own(numbered[0])], true)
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

const isOneTitle = (name: SongName): boolean =>
  name.parts.filter((part) => own(part).length > 0).length === 1

/** The name with its filler out, for the field when nothing was found. */
function tidied(name: SongName, raw: string): string {
  const parts = name.parts
    .filter((part) => !part.aside)
    .map(withDoubtful)
    .filter((words) => words.length > 0)
    .map((words) => said(words, name.tight))
  return parts.length === 0 ? raw.trim() : parts.join(' - ')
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

  let so: Unsure = { close: null, byAll: [], byTitle: [] }
  for (const { text: question, whole } of questionsFor(read, typed)) {
    const records = await ask(question)
    if (records === null) break
    const sure = read
      .flatMap((name) => matchesIn(name, records))
      .filter((match) => match.sure)
    if (sure.length > 0) return surely(sure, records)
    if (question === typed && records.length > 0) return listed(records, typed)
    so = weighed(so, read, records, whole)
    // The title is all the name says: nothing more to ask it.
    if (so.byTitle.length > 0 && read.length === 1 && isOneTitle(read[0])) break
  }
  const { close, byAll, byTitle } = so
  if (close === null) return listed(byAll.length > 0 ? byAll : byTitle, field)
  const { artist, title } = close
  return { ...listed(byAll, field), closest: { artist, title } }
}

function questionsFor(read: readonly SongName[], typed?: string): Question[] {
  // In turns: the tags' best question, the name's, the tags' next.
  const own = interleaved(read.map(questionsOf))
  const all = typed === undefined ? own : [{ text: typed, whole: true }, ...own]
  return all
    .filter(({ text }, i) => all.findIndex((q) => q.text === text) === i)
    .slice(0, MOST_QUESTIONS)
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

function weighed(
  so: Unsure,
  read: readonly SongName[],
  records: readonly LyricsSearchMatch[],
  whole: boolean,
): Unsure {
  const titled = records.filter((record) =>
    read.some((name) => hasTheTitle(name, record)),
  )
  const matches = read.flatMap((name) => matchesIn(name, records))
  return {
    close: matches.reduce<SongMatch | null>(
      (best, match) =>
        best === null || match.explained > best.explained ? match : best,
      so.close,
    ),
    byAll: so.byAll.length === 0 && whole ? firstOf(titled, records) : so.byAll,
    byTitle: so.byTitle.length === 0 ? titled : so.byTitle,
  }
}

const listed = (
  matches: readonly LyricsSearchMatch[],
  query: string,
): FoundSong => ({ matches, sure: false, closest: null, query })

/** `first`, then the rest of `records`. */
function firstOf(
  first: readonly LyricsSearchMatch[],
  records: readonly LyricsSearchMatch[],
): LyricsSearchMatch[] {
  const taken = new Set(first)
  return [...taken, ...records.filter((record) => !taken.has(record))]
}

function surely(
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
    closest: null,
    query: `${artist} - ${title}`,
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
