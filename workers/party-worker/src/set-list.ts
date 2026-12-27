// ============================================================
// Party set list — who sang what, for the screens of a party that is over
// ============================================================

import type { PublicGuest, PublicItem, PublicPlayed, PublicState, } from './protocol'

/** The songs that were sung, first one first. A skipped song isn't on it. */
export function setList(party: PublicState | null): PublicPlayed[] {
  if (party === null) return []
  return party.history.filter((item) => item.ended === 'sung').reverse()
}

/** The best score of some songs, the first of equals; null without any. */
export function bestOf(
  songs: readonly PublicPlayed[],
): (PublicPlayed & { score: number }) | null {
  let best: (PublicPlayed & { score: number }) | null = null
  for (const song of songs) {
    if (song.score === null || (best !== null && song.score <= best.score))
      continue
    best = { ...song, score: song.score }
  }
  return best
}

type Cheered = Pick<PublicItem, 'cheers'>

export function cheersOf({ cheers = {} }: Cheered): number {
  return Object.keys(cheers).reduce((sum, id) => sum + (cheers[id] ?? 0), 0)
}

/** The song that was cheered for most, the first of equals; null without any. */
export function favouriteOf(
  songs: readonly PublicPlayed[],
): PublicPlayed | null {
  let favourite: PublicPlayed | null = null
  for (const song of songs)
    if (cheersOf(song) > (favourite === null ? 0 : cheersOf(favourite)))
      favourite = song
  return favourite
}

export interface Fan {
  guestId: string
  guestName: string
  count: number
}

/** Who cheered for these songs, and how often: the most first. */
export function fansOf(
  songs: readonly Cheered[],
  guests: readonly PublicGuest[],
): Fan[] {
  return guests
    .map(({ id, name }) => ({
      guestId: id,
      guestName: name,
      count: songs.reduce((sum, { cheers }) => sum + (cheers?.[id] ?? 0), 0),
    }))
    .filter(({ count }) => count > 0)
    .sort((one, other) => other.count - one.count)
}

/** So many lights at most, shared out among whoever cheered: everybody has one,
 * and whoever cheered more has more. They go up in this order. */
export function sharesOf(
  fans: readonly Pick<Fan, 'guestId' | 'count'>[],
  most: number,
): string[] {
  const all = fans.reduce((sum, { count: theirs }) => sum + theirs, 0)
  const given = fans.map(() => 0)
  const share = (n: number): number => fans[n].count / given[n]
  const line: string[] = []
  while (line.length < Math.min(all, most)) {
    const next = given.reduce(
      (best, _, n) => (share(n) > share(best) ? n : best),
      0,
    )
    given[next] += 1
    line.push(fans[next].guestId)
  }
  return line
}

/** A number and its noun never part at the end of a line. */
function count(n: number, one: string): string {
  return n === 1 ? `1\u00a0${one}` : `${n}\u00a0${one}s`
}

/** "23 cheers" */
export const cheersLine = (n: number): string => count(n, 'cheer')

/** "9 songs, 4 singers, 212 cheers" */
export function setListLine(songs: readonly PublicPlayed[]): string {
  if (songs.length === 0) return ''
  const singers = new Set(songs.map((song) => song.guestId)).size
  const cheers = songs.reduce((sum, song) => sum + cheersOf(song), 0)
  const line = `${count(songs.length, 'song')}, ${count(singers, 'singer')}`
  return cheers === 0 ? line : `${line}, ${cheersLine(cheers)}`
}

/** What stands beside the singer's name in a phone's Played or set list. */
export function playedNote(item: PublicPlayed): string {
  if (item.ended === 'skipped') return ' · Skipped'
  if (item.ended === 'failed') return ' · Couldn’t play here'
  let score = ''
  if (item.score !== null) score = ` · ${item.score}% of the notes`
  else if (item.media.kind !== 'youtube') score = ' · Not scored'
  const cheers = cheersOf(item)
  // A comma may end a line, and a dot may not.
  if (cheers === 0) return score
  const join = score === '' ? ' ·' : ','
  return `${score}${join} ${cheersLine(cheers)}`
}
