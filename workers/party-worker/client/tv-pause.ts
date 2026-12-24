// ============================================================
// Party TV pause — who stopped the song, and when it goes on
// ============================================================
//
// A phone can pause the party, and so can somebody at the TV, with the remote
// or on the player's own buttons. The TV page does it too while it is behind
// another one, because YouTube's terms allow no play nobody can see, and lets
// the party go on when it is in front again.
//
// The room and the player answer late. So an older word of theirs never undoes
// what this page asked for since.

import type { ClientMessage, PublicState } from '../src/protocol'
import type { StagePlayer } from './tv-player'

/** The player's answer to a quick pause and play has come by then. */
const BY_HAND_MS = 500
/** Even an old TV's player has answered this page by then. */
const ANSWER_MS = 2000

export interface TvPause {
  isPaused(): boolean
  /** This page is behind another one, as far as the browser said. */
  isBehind(): boolean
  /** Pauses the song on stage, or lets it go on. False when there is none. */
  ask(paused: boolean): boolean
  /** The room's word, or null once another page has the party. */
  follow(party: PublicState | null): void
  /** This page went behind another one, or is in front again. */
  turn(isHidden: boolean): void
  /** Somebody pressed something here. */
  seen(): void
  /** A player has the song on stage now. */
  began(player: StagePlayer, itemId: string): void
  /** That song is over, or off the stage. */
  ended(): void
  /** The player said that it plays, or that it stands still. */
  onPlayer(standsStill: boolean): void
}

export function createPause(
  send: (message: ClientMessage) => void,
  isHidden: boolean,
): TvPause {
  let party: PublicState | null = null
  let player: StagePlayer | null = null
  let loadedId: string | null = null
  let behind = isHidden
  /** The page paused because of that, and lets the party go on afterwards. */
  let holdsPause = false
  /** What this page asked for, until the room says so too. */
  let asked: { paused: boolean; itemId: string } | null = null
  /** What the player was last told. */
  let told = false
  let toldAt = 0
  let byHandTimer = 0

  function onStage(): string | null {
    if (party === null || party.status !== 'open') return null
    return party.current === null ? null : party.current.id
  }

  function isPaused(): boolean {
    if (asked !== null) return asked.paused
    return party !== null && party.paused
  }

  function tellPlayer(paused: boolean): void {
    told = paused
    toldAt = Date.now()
    window.clearTimeout(byHandTimer)
    if (paused) player?.pause()
    else player?.play()
  }

  function tellRoom(paused: boolean, itemId: string): void {
    send({ t: paused ? 'pause' : 'resume', itemId })
  }

  function askRoom(paused: boolean, itemId: string): void {
    holdsPause = false
    asked = { paused, itemId }
    tellRoom(paused, itemId)
  }

  function ask(paused: boolean): boolean {
    const itemId = onStage()
    if (itemId === null) return false
    if (loadedId === itemId) tellPlayer(paused)
    askRoom(paused, itemId)
    return true
  }

  /** The room's word counts again once it says what this page asked for, or has
   * another song on. Until then the page asks again each time: the connection
   * may have been dead when it asked. */
  function settle(now: PublicState): void {
    if (asked === null) return
    if (onStage() !== asked.itemId || now.paused === asked.paused) asked = null
    else tellRoom(asked.paused, asked.itemId)
  }

  /** In front again, the party goes on, unless somebody had paused it before. */
  function letGoOn(): void {
    if (holdsPause && !behind) ask(false)
  }

  /** Somebody may have used the player's own buttons, with a TV's pointer on
   * YouTube say. But the player also answers this page, and late: only what it
   * still does a moment later was somebody's press. */
  function noticeHand(standsStill: boolean): void {
    const itemId = onStage()
    if (player === null || itemId === null) return
    // It may be loading by now, after a click into the timeline.
    if (player.isPaused() !== standsStill || standsStill === isPaused()) return
    // The player does it already.
    told = standsStill
    askRoom(standsStill, itemId)
  }

  return {
    isPaused,
    isBehind: () => behind,
    ask,
    follow(now) {
      party = now
      if (now === null) {
        holdsPause = false
        asked = null
        return
      }
      settle(now)
      letGoOn()
      if (loadedId === null || loadedId !== onStage()) return
      // A phone's Resume starts nothing that nobody sees.
      if (behind && !isPaused()) holdsPause = ask(true)
      else if (isPaused() !== told) tellPlayer(isPaused())
    },
    turn(isNowHidden) {
      behind = isNowHidden
      if (!behind) letGoOn()
      else if (!isPaused()) holdsPause = ask(true)
      // A hand may have started it a moment ago.
      else tellPlayer(true)
      send({ t: 'behind', is: behind })
    },
    seen() {
      if (!behind) return
      // Whoever presses something sees this page, whatever the browser says.
      behind = false
      send({ t: 'behind', is: false })
    },
    began(next, itemId) {
      player = next
      loadedId = itemId
      told = false
    },
    ended() {
      window.clearTimeout(byHandTimer)
      player = null
      loadedId = null
    },
    onPlayer(standsStill) {
      window.clearTimeout(byHandTimer)
      // Nothing plays that nobody sees.
      if (behind) {
        if (!standsStill) tellPlayer(true)
        return
      }
      byHandTimer = window.setTimeout(
        () => noticeHand(standsStill),
        Math.max(BY_HAND_MS, toldAt + ANSWER_MS - Date.now()),
      )
    },
  }
}
