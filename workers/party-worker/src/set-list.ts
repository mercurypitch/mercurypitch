// ============================================================
// Party set list — who sang what, for the screens of a party that is over
// ============================================================

import type { PublicPlayed, PublicState } from './protocol'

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

function count(n: number, one: string): string {
  return n === 1 ? `1 ${one}` : `${n} ${one}s`
}

/** "9 songs, 4 singers" */
export function setListLine(songs: readonly PublicPlayed[]): string {
  if (songs.length === 0) return ''
  const singers = new Set(songs.map((song) => song.guestId)).size
  return `${count(songs.length, 'song')}, ${count(singers, 'singer')}`
}
