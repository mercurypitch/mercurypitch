// ============================================================
// Party tally — what a karaoke party counts of its own play
// ============================================================
//
// One party is one session. Play is on while a song is on stage, not paused,
// and a TV that has had its OK press shows it: the waits between two songs and
// a TV that was switched off count no time. Its players are the guests who
// joined, as a phone sleeps while its owner sings.

import type { PartySessionReport } from '../../../src/lib/party-game-analytics'
import type { TallyMoment } from '../../party-shared/src/play-tally'
import { newsOf, openTally, passTime } from '../../party-shared/src/play-tally'
import type { PartyState } from './party-core'

/** Takes one look at the party. What it returns is worth sending. */
export function tallyParty(
  party: PartyState,
  tvPlays: boolean,
  now: number,
  moment: Exclude<TallyMoment, 'start'> = 'look',
): PartySessionReport | null {
  if (moment === 'close') {
    // The hours before a party is deleted were not play. This is the last
    // chance for whatever did not arrive.
    return party.tally === undefined ? null : { ...party.tally.report }
  }
  const isNew = party.tally === undefined
  const tally = (party.tally ??= openTally('karaoke', party.createdAt))
  const { report } = tally
  const before = isNew ? null : { ...report }
  const isOn = party.current !== null && !party.paused && tvPlays
  report.started ||= isOn
  report.songs = Math.max(report.songs, party.played)
  if (party.status === 'ended' && report.songs > 0) report.completed = true
  passTime(tally, now, { on: isOn, players: party.guests.length })
  return newsOf(tally, before)
}
