// ============================================================
// Scoreboard — everybody who sang tonight, and how it went
// ============================================================
//
// The Played list keeps 20 songs, each once per singer, so it can't say how
// many songs somebody sang. Each singer has a tally instead, counted as a song
// leaves the stage sung to its end. A party from before tallies gets them from
// its Played list the first time they are needed.
//
// A song from a playlist whose singer hasn't joined is counted under that name,
// and becomes theirs, added to what they have, when somebody of that name joins
// or takes it. A song nobody was given counts for nobody.

import type { Guest, PartyState, PlayedItem, QueueItem } from './party-core'
import type { PublicSinger } from './protocol'

/** One singer's night so far. */
export interface SingerTally {
  /** The name from a playlist, while nobody of that name has joined. */
  label?: string
  songs: number
  cheers: number
  /** The best percentage, null while none of their songs had one. */
  score: number | null
  /** The song of that percentage; without one, the last song they sang. */
  itemId: string
  title: string
  /** When they first sang, and last sang, counted in songs of the night. */
  first: number
  last: number
  /** When they reached their percentage, counted the same way. */
  scoredAt?: number
}

type Tallies = Record<string, SingerTally>

const LABEL = 'label:'

const labelKey = (name: string): string =>
  `${LABEL}${name.trim().toLowerCase()}`

/** Whose tally a song counts for, or null for a song nobody was given. */
function keyOf(item: QueueItem): string | null {
  if (item.unassigned === true) return null
  if (item.singerLabel !== undefined) return labelKey(item.singerLabel)
  return item.guestId
}

// Object.keys, not Object.values: the TV's pages bundle this for browsers
// older than ES2017 (client/tsconfig.json).
function cheersOf(item: QueueItem): number {
  const cheers = item.cheers ?? {}
  let sum = 0
  for (const guestId of Object.keys(cheers)) sum += cheers[guestId] ?? 0
  return sum
}

/** Songs counted so far in these tallies. */
function counted(tallies: Tallies): number {
  let sum = 0
  for (const key of Object.keys(tallies)) sum += tallies[key]?.songs ?? 0
  return sum
}

/** Adds one song sung to its end to its singer's tally. */
function addSong(
  tallies: Tallies,
  item: QueueItem,
  score: number | null,
  cheers: number,
): void {
  const key = keyOf(item)
  if (key === null) return
  const mark = counted(tallies) + 1
  const had = tallies[key]
  const tally: SingerTally = had ?? {
    ...(item.singerLabel === undefined ? {} : { label: item.singerLabel }),
    songs: 0,
    cheers: 0,
    score: null,
    itemId: item.id,
    title: item.title,
    first: mark,
    last: mark,
  }
  tally.songs += 1
  tally.cheers += cheers
  tally.last = mark
  if (score !== null && (tally.score === null || score > tally.score)) {
    tally.score = score
    tally.scoredAt = mark
    tally.itemId = item.id
    tally.title = item.title
  } else if (tally.score === null) {
    tally.itemId = item.id
    tally.title = item.title
  }
  tallies[key] = tally
}

/** The tallies a party from before them would have had: from its Played list,
 * oldest first. */
export function talliesFromHistory(history: readonly PlayedItem[]): Tallies {
  const tallies: Tallies = {}
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const item = history[i]
    if (item?.ended === 'sung') {
      addSong(tallies, item, item.score, cheersOf(item))
    }
  }
  return tallies
}

/** The party's tallies, read only. */
export function talliesOf(state: PartyState): Tallies {
  return state.tallies ?? talliesFromHistory(state.history)
}

/** The party's tallies, kept from now on. */
function ensureTallies(state: PartyState): Tallies {
  state.tallies ??= talliesFromHistory(state.history)
  return state.tallies
}

/** A song leaves the stage sung to its end, before it goes on the Played list. */
export function tallySung(
  state: PartyState,
  item: QueueItem,
  score: number | null,
): void {
  addSong(ensureTallies(state), item, score, cheersOf(item))
}

/** Cheers for a song that has left the stage: they go to its singer too. Those
 * for the song on stage are counted as it leaves. */
export function tallyLateCheers(
  state: PartyState,
  item: QueueItem,
  n: number,
): void {
  if (item === state.current) return
  const tallies = ensureTallies(state)
  const key = keyOf(item)
  if (key === null) return
  const own = tallies[key]
  if (own !== undefined) {
    own.cheers += n
    return
  }
  // The name from the playlist has joined since.
  const label = item.singerLabel?.trim().toLowerCase()
  const joined = state.guests.find((g) => g.name.toLowerCase() === label)
  const theirs = joined === undefined ? undefined : tallies[joined.id]
  if (theirs !== undefined) theirs.cheers += n
}

function better(a: SingerTally, b: SingerTally): SingerTally {
  if (a.score === null) return b
  if (b.score === null) return a
  if (a.score !== b.score) return a.score > b.score ? a : b
  return (a.scoredAt ?? 0) <= (b.scoredAt ?? 0) ? a : b
}

/** Joins two tallies of the same singer. */
function merge(a: SingerTally, b: SingerTally): SingerTally {
  const best = better(a, b)
  const latest = a.last >= b.last ? a : b
  const shown = best.score === null ? latest : best
  return {
    songs: a.songs + b.songs,
    cheers: a.cheers + b.cheers,
    score: best.score,
    itemId: shown.itemId,
    title: shown.title,
    first: Math.min(a.first, b.first),
    last: Math.max(a.last, b.last),
    ...(best.scoredAt === undefined ? {} : { scoredAt: best.scoredAt }),
  }
}

/** Somebody joins under a name from a playlist, or takes it: what was sung
 * under that name is theirs now. */
export function claimTally(state: PartyState, guest: Guest): void {
  const key = labelKey(guest.name)
  const tallies = ensureTallies(state)
  const named = tallies[key]
  if (named === undefined) return
  const own = tallies[guest.id]
  const { label: _label, ...rest } = named
  tallies[guest.id] = own === undefined ? rest : merge(own, rest)
  delete tallies[key]
}

/** How many people have sung a song to its end. */
export function singerCount(state: PartyState): number {
  return Object.keys(talliesOf(state)).length
}

/** Those with a percentage, high to low, the first to reach it first. Then the
 * others: cheers, songs, who sang first. */
export function bySinging(a: SingerTally, b: SingerTally): number {
  if (a.score !== null && b.score !== null) {
    return b.score - a.score || (a.scoredAt ?? 0) - (b.scoredAt ?? 0)
  }
  if (a.score !== null) return -1
  if (b.score !== null) return 1
  return b.cheers - a.cheers || b.songs - a.songs || a.first - b.first
}

/** Everybody who sang tonight, in order. */
export function publicScoreboard(state: PartyState): PublicSinger[] {
  const names = new Map(state.guests.map((g) => [g.id, g.name]))
  const tallies = talliesOf(state)
  const entries: [string, SingerTally][] = []
  for (const key of Object.keys(tallies)) {
    const tally = tallies[key]
    if (tally !== undefined) entries.push([key, tally])
  }
  return entries
    .sort(([, a], [, b]) => bySinging(a, b))
    .map(([guestId, tally]) => ({
      guestId,
      name: tally.label ?? names.get(guestId) ?? 'Guest',
      songs: tally.songs,
      cheers: tally.cheers,
      score: tally.score,
      itemId: tally.itemId,
      title: tally.title,
    }))
}
