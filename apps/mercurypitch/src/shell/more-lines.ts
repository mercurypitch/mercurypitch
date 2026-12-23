// ============================================================
// More lines — the one line of state under each row of the More sheet
// ============================================================
//
// Pure: each function takes what the stores hold and returns the words, so
// the sheet reads its stores and the wording is tested here. The sheet reads
// those stores synchronously, as it opens. Nothing here may need the network:
// a line that waited on a fetch would be a line that is wrong, or empty, on
// the first frame of every open (MISTAKES.md, "Do not gate account UI on a
// fetch").
//
// A line says what is true now, or failing that what the room is for. It
// never carries a count that asks nothing of the reader, and it never says
// a percentage.
//
// The words are the sheet's messages (more.messages.ts), and Community's
// its own (more-community.messages.ts), which only its row reads, so a
// build without Community carries none of them.

import type { LeagueMe } from '@/db/services/league-service'
import { closesShortLine } from './legend/legend-close'
import { MORE } from './more.messages'
import { MORE_COMMUNITY } from './more-community.messages'
import { ACCOUNT } from './settings/account.messages'

export interface KaraokeFacts {
  /** Songs in the room's library: the examples and the singer's own. */
  ready: number
  /** The singer's own songs still being separated (a build with Import). */
  separating: number
  /** The singer's own songs ready and not yet sung (a build with Import). */
  unsung: number
}

/**
 * Karaoke: what is on its way, then what is new, then what is ready. No
 * library yet (the bundled examples are read at boot) is said without a
 * number rather than as "0 songs ready".
 */
export function karaokeLine(facts: KaraokeFacts): string {
  if (facts.separating > 0) return MORE.karaokeOnTheirWay(facts.separating)
  if (facts.unsung > 0) return MORE.karaokeNew(facts.unsung)
  if (facts.ready > 0) return MORE.karaokeReady(facts.ready)
  return MORE.karaokeIdle
}

/**
 * Piano: the song left paused, which the room picks up again; otherwise
 * what the room is. A loaded song that is not paused is not named: the room
 * loads its first scale on a first visit, which nobody chose.
 */
export function pianoLine(paused: boolean, song: string): string {
  const name = song.trim()
  return paused && name !== ''
    ? MORE.pianoPaused({ song: name })
    : MORE.pianoIdle
}

/** Guitar: the songs the singer brought, else what the room is. */
export function guitarLine(ownSongs: number): string {
  return ownSongs > 0 ? MORE.guitarSongs(ownSongs) : MORE.guitarIdle
}

export interface AccountFacts {
  signedIn: boolean
  /** The kept card's display name, '' when there is none (yet). */
  name: string
  /** "Signed in with Apple": the line when the card has no name. */
  provider: string
}

/** Account: who is signed in, or why to sign in. */
export function accountLine(facts: AccountFacts): string {
  if (!facts.signedIn) return ACCOUNT.moreSignedOut
  const name = facts.name.trim()
  return name !== '' ? MORE.accountSignedIn({ name }) : facts.provider
}

export interface LeagueFacts {
  signedIn: boolean
  /** The league the phone kept for this account (league-store.ts). */
  me: LeagueMe | null
  /** Whether that league is this week's: the cut moves people each Monday. */
  thisWeek: boolean
}

/**
 * Leagues: the rung and the place this week, from the league the phone
 * kept. A league kept from an earlier week is not named: the Monday cut may
 * have moved the singer since, and the next read says where to.
 */
export function leaguesLine(facts: LeagueFacts): string {
  if (!facts.signedIn) return MORE.leaguesSignedOut
  const me = facts.me
  if (
    me === null ||
    !me.eligible ||
    me.league === undefined ||
    !facts.thisWeek
  ) {
    return MORE.leaguesIdle
  }
  const rung = me.league.name
  if (
    me.rank === null ||
    me.rank === undefined ||
    me.cohortSize === undefined
  ) {
    return MORE.leaguesNoPoints({ rung })
  }
  return MORE.leaguesPlace(me.rank, { rung, size: me.cohortSize })
}

export interface LegendRowFacts {
  /**
   * The running Legend as the phone kept it (legend-store.ts): undefined
   * before any read, null when nothing is running.
   */
  challenge: { endsAt: string } | null | undefined
  /** The account's own best on it, or null with no take yet. */
  best: number | null
  /** Now, on this phone's clock. */
  nowMs: number
}

/**
 * Legend: the singer's best once they have sung it, else when it closes, in
 * words. Never a period ("this week", "weekly"): a Legend runs one to eight
 * weeks (challenge-period-neutral.test.ts), and the countdown is the honest
 * answer whatever the period is.
 */
export function legendLine(facts: LegendRowFacts): string {
  const challenge = facts.challenge
  if (challenge === undefined) return MORE.legendIdle
  if (challenge === null) return MORE.legendClosed
  if (facts.best !== null) return MORE.legendBest({ best: facts.best })
  // The Sing room's card says the close by the same rule (legend-close.ts).
  return closesShortLine(challenge.endsAt, facts.nowMs) ?? MORE.legendIdle
}

/** How many shares the Community screen found on its last load. */
export interface CommunityCounts {
  melodies: number
  results: number
}

/**
 * Community: what the screen found when it last loaded, counted and never
 * named, since the phone keeps no singer's name or share for the row
 * (community-store.ts): "4 melodies, 12 results", short enough for a 320 px
 * phone. Before that first load, what the screen is for.
 */
export function communityLine(counts: CommunityCounts | null): string {
  if (counts === null) return MORE_COMMUNITY.idle
  const { melodies, results } = counts
  if (melodies > 0 && results > 0) {
    return MORE_COMMUNITY.both({
      melodies: MORE_COMMUNITY.melodies(melodies),
      results: MORE_COMMUNITY.results(results),
    })
  }
  if (melodies > 0) return MORE_COMMUNITY.melodies(melodies)
  if (results > 0) return MORE_COMMUNITY.results(results)
  return MORE_COMMUNITY.nothing
}

/** Settings: a microphone the phone refused is the one thing to say. */
export function settingsLine(microphoneRefused: boolean): string {
  return microphoneRefused ? MORE.settingsMicOff : MORE.settingsIdle
}

const SERVERS: Readonly<Record<string, string>> = {
  'api-dev.mercurypitch.com': 'dev server',
  'api.mercurypitch.com': 'production server',
}

/** The worker a build asks: ours by its role, any other by its host. */
function serverOf(apiBase: string | undefined): string {
  let host = ''
  try {
    host = apiBase === undefined || apiBase === '' ? '' : new URL(apiBase).host
  } catch {
    host = apiBase ?? ''
  }
  return SERVERS[host] ?? (host === '' ? 'no server' : host)
}

/** Developer (test builds): which build this is, and which worker it asks. */
export function developerLine(
  sha: string,
  apiBase: string | undefined,
): string {
  return `Build ${sha}, ${serverOf(apiBase)}`
}

/** About (test builds): that this is one, and which worker it asks. */
export function testBuildLine(apiBase: string | undefined): string {
  return `Test build, ${serverOf(apiBase)}`
}
